---
layout: post
title: "Apache Kafka: ordering is a partition property"
description: "Partition keys, consumer offsets, replay and the limits of exactly-once processing."
category: personal
topic: "Distributed systems"
archive_order: 63
---

The most interesting failure in a partitioned event log occurs when every component does what it was designed to do. The broker accepts a record, a consumer retrieves it, a worker finishes its computation, and the consumer saves a position from which another worker can resume. Nothing has necessarily malfunctioned. Yet the application may have permanently passed over work that it was supposed to perform.

Consider three records in the same partition, at offsets 42, 43 and 44. The consumer hands all three to independent workers. The worker handling 44 completes first. The application records 45 as its next position, then the process stops. On restart, the group resumes from 45. The two earlier operations may never be applied.

The log still contains the records. Their order has not changed. The error belongs to the application, which has interpreted the greatest completed offset as evidence that all preceding work has completed.

This is a useful starting point for examining Apache Kafka because it exposes the difference between the properties of an ordered log and those of a computation performed over that log. Ordering, durability and atomicity have precise meanings within Kafka. Their consequences beyond the log depend on what the application preserves.

## A partition is a coordinate system

The address of a record is not merely an integer. It consists of a topic, a partition and an offset, within the lifetime of the relevant log. Offset 42 in partition zero and offset 42 in partition one do not stand in any necessary temporal or causal relationship. Neither is intrinsically earlier than the other.

An offset is also not a business identifier. A single logical instruction can appear in several records, whether because an upstream service has retried its operation or because historical data has been imported into a new topic. The inverse can happen as well: one record can represent several logical changes that must be applied together.

The design of an event schema should therefore distinguish three identities: the location from which a record was read, the logical operation represented by the record and the entity whose state that operation changes. They answer different questions. A location allows a reader to resume. An operation identifier allows a destination to recognize a repetition. An entity identifier can determine which changes require mutual ordering.

These distinctions are obscured when the same opaque identifier is used for all three. For a service that consumes an inventory adjustment, a product key may define the ordering domain, an adjustment identifier may define the deduplication domain and the topic-partition-offset may identify the particular observation of the adjustment. None can replace the other in every circumstance.

Kafka's [consumer API documentation](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html) makes a further distinction between the position advanced by fetching and the position saved for recovery. This is the distinction on which a safe processing protocol must be constructed.

## When does the order of operations matter?

An ordered partition is valuable when the transformations performed by its consumer do not commute. Suppose a computational state contains the number 10. One instruction adds three and another doubles the value. If the addition happens first, the result is 26. If the multiplication happens first, the result is 23.

These are abstract state transformations, but the same issue appears in document revision, inventory reservation, the lifecycle of a service request and the processing of an authorization decision. A later instruction can depend on a condition established by an earlier one.

For two state transformations f and g, order is immaterial on a given state s only when f(g(s)) equals g(f(s)). The qualification concerning the state matters: transformations may commute for some inputs but not others. Two operations that both increase an unconstrained counter can commute; two increments subject to a capacity limit and associated acceptance responses may not commute at all.

There is consequently no architectural obligation to serialize every operation within an organization. The appropriate unit of serialization is the invariant that must survive concurrent execution. Independent documents can usually be revised independently. Operations on the same revision history may require a prescribed sequence. A transfer between two accounts, or an allocation drawn from a common capacity pool, involves a constraint that cannot be protected merely by ordering each account's individual stream.

Partition keys express a design hypothesis about these dependencies. Choosing a key because it gives an even distribution of records across machines is a performance decision. Choosing it because all dependent operations share that key is a correctness decision. The two decisions can conflict.

A single partition for every operation would provide a common append order but would concentrate work unnecessarily and still would not make downstream execution atomic. At the other extreme, distributing every record independently can improve concurrency at the expense of the information needed to reconstruct a coherent state. A useful partitioning scheme begins with the semantics of the workload.

## The completed prefix

Let the delivered sequence in one partition consist of the three records at offsets 42, 43 and 44. The durable completion set can contain any subset of these records. The safe recovery position is determined by the earliest unfinished record, not by the largest element in that set.

The following table examines one possible completion sequence.

| Durable completions | Maximum completed plus one | Safe next position |
| --- | ---: | ---: |
| None | 42 | 42 |
| 44 | 45 | 42 |
| 42 and 44 | 45 | 43 |
| 42, 43 and 44 | 45 | 45 |

The first strategy loses the ability to resume unfinished work as soon as the highest-numbered record completes out of order. The second advances only when a prefix of the delivered sequence is known to have completed.

There are six permutations of the three completion events. Including the initial state and each subsequent completion produces 24 interruption cases. A finite executable model enumerates all of them and checks whether saving a candidate position would exclude any incomplete record from recovery.

| Commit policy | Interruption cases with skipped work | Cases examined |
| --- | ---: | ---: |
| Largest completed offset plus one | 8 | 24 |
| Completed prefix | 0 | 24 |

These are exhaustive counts for the small model, not estimates of the probability of data loss in a production system. The model assumes each completion is durable, recovery starts at the committed position, and all three original records remain available. It does not model a real Kafka broker.

The prefix policy prevents loss by premature advancement under these assumptions. It deliberately permits some completed records to be revisited after an interruption. Deduplication at the destination is the complementary mechanism that makes that revisit harmless.

There is another subtlety in translating this model into implementation. Offsets visible to a real consumer need not be consecutive. Transactional control records, aborted transactions and compaction can produce gaps. The production data structure must track the ordered sequence actually delivered and the corresponding next positions, rather than treating every absent integer as unfinished work. The test uses consecutive values to isolate the prefix property.

## Why a prefix is not an execution order

Even a perfectly implemented completion tracker does not ensure that effects occurred in the correct sequence. In the arithmetic example, a worker may apply multiplication before addition while the tracker waits patiently for both completions. It will eventually advance its position, yet the result will still be 23 rather than 26.

The distinction is between a recovery invariant and a state-transition invariant. The first says that no unfinished required record has been excluded from normal replay. The second says that the sequence of applied operations satisfies the business rules.

When operations are independent, parallel execution with a shared completion tracker can be entirely appropriate. When operations depend on an entity's previous state, the worker must either serialize by that entity, or enforce a version precondition at the destination. A version conflict then requires a deliberate policy: defer the instruction until the predecessor is available, reject it as invalid, or reconcile it through an authoritative source.

A per-key executor is one possible implementation. It allows separate keys from a single partition to run concurrently while keeping work for each key sequential. However, the partition still has a single recovery position for the consumer group. A slow key can therefore prevent the committed prefix from advancing even while other keys complete.

This creates a real memory and recovery cost. Suppose an unfinished record remains at the start of an outstanding window. Every later completion must be represented in that window until the gap closes. If the application continues to fetch and dispatch without a limit, its tracking state and replay exposure increase. An explicit bound on outstanding records, together with partition-level backpressure, converts that unbounded exposure into a controlled scheduling constraint.

The consumer API describes the trade-off between independent consumers and separating polling from execution. The latter does not remove the obligation to coordinate progress. A single polling owner can manage assignment, pause and resume operations, while worker threads return completion evidence without independently manipulating the consumer.

## What a producer retry means

An acknowledgment can be lost after a broker has accepted a write. The producer then has an information problem rather than a simple failed operation: the absence of a response does not distinguish a rejected request from a successful write whose response was lost.

The historical design of Kafka's idempotent producer, documented in [KIP-98](https://cwiki.apache.org/confluence/spaces/KAFKA/pages/66854913/KIP-98%2B-%2BExactly%2BOnce%2BDelivery%2Band%2BTransactional%2BMessaging), addresses that problem with producer identities and sequencing. The protocol associates retries with the original production attempt, allowing the broker to distinguish them from new work.

That protocol-level identity is not the identifier of an inventory adjustment, a contract revision or a service request. If application code constructs a new send operation for a logically identical event, it cannot assume that Kafka will interpret it as a retry of the earlier send. The application must still establish a stable operation identifier and preserve it across the boundaries where uncertainty occurs.

Producer ordering also depends on configuration. The [Kafka 4.1 producer configuration reference](https://kafka.apache.org/41/configuration/producer-configs/) describes the interaction between idempotence, acknowledgments, retries and concurrent unacknowledged requests. In particular, allowing several requests in flight while idempotence is disabled can permit a retried earlier batch to appear after a later one. A design that depends on send order should examine these settings together rather than treat them as independent throughput controls.

The original KIP is useful for understanding the mechanism, but its proposed configuration limits are historical. The versioned configuration reference is the appropriate source for operating a particular client release.

## Transactions and the boundary of their authority

A consume-transform-produce application may need to write output records to several Kafka partitions and update its input recovery position. If these changes are made independently, an interruption between them can cause duplicate output or missing output.

Kafka transactions permit the output writes and the consumer's recovery positions to be committed as a unit. The [producer API](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html) provides the transactional offset operation and the transaction commit operation. The consumer must not separately advance the same position through ordinary offset commits.

The important consequence is not that code runs once. Code may run again after an aborted attempt. Instead, a downstream consumer configured for committed transactional data observes the effects of successful transactions rather than the abandoned attempts.

That distinction also prevents an exaggerated interpretation of cross-partition atomicity. A transactional producer can commit records destined for several partitions, but a reader of one partition does not thereby receive a simultaneous snapshot of every other partition. It may subscribe to only a subset. Its individual reads and subsequent application effects remain separate events.

An unresolved transaction can also delay the visibility of subsequent records to consumers that require committed data. The choice of transaction size and duration consequently affects more than transaction overhead. It changes the interval during which independent downstream work may have to wait for a decision on earlier data. These costs belong in latency analysis, not merely in configuration documentation.

If the output is a database update, a filesystem operation or a request to another service, that resource does not automatically participate in Kafka's transaction. Its own transaction manager and failure semantics determine whether the effect can be recovered. A transaction spanning Kafka records is a powerful solution to a specific atomicity problem; treating it as a distributed transaction over every operation invoked by the application expands the claim beyond its mechanism.

## The external destination

A durable destination can implement an inbox. The operation identifier is recorded under a unique constraint, alongside a representation of the accepted payload, in the same local transaction as the state change. A repeated observation of that identifier returns the earlier outcome rather than performing a new change.

This construction depends on more than the existence of a unique index. The record and the state change must commit or roll back together. A concurrent arrival with the same identifier must encounter the same uniqueness rule. If the payload differs, the destination should surface the conflict rather than silently assume the new instruction is equivalent.

The recovery cases follow from the transaction boundary.

| Interruption point | Destination state | Recovery behavior |
| --- | --- | --- |
| Before local commit | Neither effect nor inbox entry committed | Reapply |
| After local commit, before position commit | Effect and inbox entry committed | Recognize replay |
| After both commits | Effect and position committed | Resume later |

The retention period for inbox records is part of the correctness contract. If records can be replayed for a longer interval than their deduplication entries remain available, an old operation may once again become eligible to modify state. Recovering a destination from an earlier backup while retaining a newer consumer position presents the opposite problem: the recorded progress can exceed the durable destination state.

A practical recovery procedure must therefore define which system is authoritative, which recovery points may be combined and how discrepancies are reconciled. Kafka offsets are useful recovery metadata, but they cannot describe the entire state of a separate database.

Some effects cannot be included in a database transaction at all. In those cases, a durable outbox can preserve the intention to act, while the eventual recipient must supply a suitable idempotency or reconciliation interface. Without one, a crash between external execution and local recording can leave an outcome genuinely uncertain. Repeated delivery cannot resolve uncertainty that the destination itself provides no means to investigate.

## Changing the partition topology

Adding partitions is an operational change with semantic consequences. The [Kafka operations documentation](https://kafka.apache.org/41/operations/basic-kafka-operations/) explicitly discusses how changing partition count can alter key routing without redistributing existing records.

Consider an illustrative routing function that takes a nonnegative hash h and returns h modulo the partition count. For four partitions, hash 5 maps to partition 1. For six partitions, it maps to partition 5. The earlier records for that key remain where they were originally written.

How much of the routing space changes? For uniform residues over a common period of the two partition counts, the period is their least common multiple. In the four-to-six example, it is 12. The unchanged residues are 0, 1, 2 and 3 within each period. Thus one third stay at the same numeric partition and two thirds move. The executable model checks two full periods, finding 16 changes among 24 residues.

More generally, for old and new positive partition counts m and n, the unchanged fraction under this particular modulo model is min(m,n) divided by lcm(m,n). This is equivalent to gcd(m,n) divided by max(m,n). It is not a measurement of the distribution of real Kafka keys, and does not apply unchanged to a custom routing scheme.

The significance is not that every moved key will be processed incorrectly. The problem is that its history can now occupy two independent ordering domains. A new update can be read before an older update that remains in the previous partition. Neither log violates its own ordering property.

One migration strategy uses a barrier: halt or fence old publishers, establish a known boundary in the old log, drain the required histories, activate new routing and permit publication again. This can simplify the proof of correctness but requires a controlled transition interval. Another strategy embeds authoritative per-entity sequence numbers and allows the destination to reconstruct order across routes. It reduces the need for a global pause at the cost of more complicated gap detection and recovery.

A stable virtual-shard routing scheme can reduce the number of keys moved during an expansion. It still needs a protocol for transferring shard ownership and deciding when a new owner may act. Routing arithmetic alone does not provide that protocol.

## Ownership changes and outstanding work

Consumer group assignment is a statement about who may consume a partition under a particular group membership. It does not cancel a database request already issued by a departing worker.

A rebalance can therefore create an overlap between the work previously dispatched and the work newly dispatched after reassignment. The former owner may no longer be permitted to commit its Kafka position, but an external request initiated under the old assignment may still succeed.

A reliable design makes ownership changes part of its state machine. On revocation, it stops dispatching new work for the affected partition, attempts to settle outstanding work within a bounded interval and commits only the supported completed prefix while it still has the authority to do so. Work whose outcome is uncertain must remain recoverable. Completions from a former assignment must not update a new assignment's tracker.

For destinations that require exclusive ownership rather than merely duplicate suppression, a monotonically advancing ownership generation can be useful. The destination must itself reject stale generations. An in-memory check in the worker is not sufficient because ownership can change immediately after the check and before the request reaches the destination.

The details vary with the selected consumer protocol and client release, but the underlying requirement is independent of both: ownership and the right to publish an effect must be coordinated at the resource where the effect occurs.

## Measuring the correct backlog

A partition's lag is frequently treated as the number of unfinished operations. That interpretation is too broad. A fetched position may be ahead of durable completions; a saved position may remain behind completed work because an earlier gap has not closed. Log positions can also include records that the application never sees.

A more informative operational view distinguishes the broker's relevant visible end, the fetched position, the oldest unresolved operation, the committed position and the destination's record of accepted operations. Each describes a different stage of progress. For transactional consumers, the visible end can differ from the physical end while transactions remain unresolved.

This matters when investigating latency. If a single slow record prevents advancement of the prefix, a group may report a large recovery backlog even though most later operations are complete. Conversely, a consumer that commits before processing can report negligible lag while losing work. Monitoring should make those two situations distinguishable.

The number of partitions sets an upper bound on simultaneously assigned consumers in a conventional consumer group for a single topic. It does not establish the capacity of a database, the rate at which a constrained entity can be updated, or the cost of retaining unresolved work. Scaling consumers without examining those limits can convert a broker backlog into a destination backlog rather than eliminate it.

## Establishing the contract

A meaningful test suite interrupts production and consumption at each durable boundary. It changes the partition assignment during outstanding work, replays an already accepted operation, tries the same identity with different content, and checks whether out-of-order completion can advance the recovery position beyond unfinished work. It includes records with offset gaps and a routing transition between partition counts. Transactional workloads also need integration tests for aborted writes and recovery after uncertain transaction completion.

The small model included with this essay establishes only the prefix and routing properties under its stated assumptions. Real broker tests must exercise the selected client, broker configuration, retention rules and destination transaction implementation together. A throughput benchmark cannot substitute for these tests, because the most damaging failure may occur during an interruption rather than during steady-state execution.

The reason to use a partitioned log is not that it removes the need to reason about time and authority. It gives that reasoning a durable structure: an ordered sequence within a defined domain, a position from which to resume and, where applicable, a transaction covering several writes. The application must decide which state changes depend on each other and which evidence establishes their completion.

The measure of a successful design is whether an interrupted computation can resume without silently violating those dependencies. Partition order is a starting point for that proof, not its conclusion.

## References and reproducibility

- Apache Kafka 4.1, [Design: message delivery, replication and compaction](https://kafka.apache.org/41/design/design/).
- Apache Kafka 4.1, [Producer configuration](https://kafka.apache.org/41/configuration/producer-configs/) and [consumer configuration](https://kafka.apache.org/41/configuration/consumer-configs/).
- Apache Kafka 4.1.2, [KafkaConsumer API](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html) and [KafkaProducer API](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html).
- Apache Kafka, [KIP-98: Exactly Once Delivery and Transactional Messaging](https://cwiki.apache.org/confluence/spaces/KAFKA/pages/66854913/KIP-98%2B-%2BExactly%2BOnce%2BDelivery%2Band%2BTransactional%2BMessaging), historical design proposal.
- Apache Kafka 4.1, [Basic Kafka Operations: modifying topics](https://kafka.apache.org/41/operations/basic-kafka-operations/).
- [Executable finite model](https://github.com/ilstarno/ilstarno.github.io/blob/main/_editorial/kafka-ordering-model.cjs) (run with Node.js).

Related reading: [Recovery semantics for distributed jobs](/blog/retrying-distributed-work/) and [Why databases write the log before the data](/blog/database-write-ahead-log/).
