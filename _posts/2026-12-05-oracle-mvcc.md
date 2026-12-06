---
layout: post
title: "Oracle Database and the cost of consistent reads"
description: "SCNs, undo, statement snapshots and the limits of historical visibility."
category: personal
topic: "Databases"
archive_order: 64
---

A reservation desk has one place left. Two employees look at the same list, confirm that a place remains and add a different name. Neither employee erases the other's work. The list is perfectly legible throughout the operation, and both additions are recorded. Nevertheless, the desk has promised more places than it possesses.

This is a useful starting point for examining Oracle Database because the error is not fundamentally about broken storage or incomplete transactions. Each employee can be represented by a database session; each inspection can be an internally coherent SQL query; each insertion can belong to a successful transaction. The defect resides in the relationship between those operations. A decision about the permissible future was made from evidence about the past, without any mechanism that reserved the right to make that decision.

Multiversion concurrency control is one of the most consequential answers to the problem of making historical evidence available without unnecessarily obstructing new work. Its benefits are real. But historical visibility, the enforcement of business invariants and the preservation of committed work are three different engineering obligations. Much of the difficulty in designing database applications comes from attributing the properties of one to another.

## A query has a historical boundary

Suppose a report examines the allocation of ten thousand resources. Its execution plan first reads a range of records at one end of an index, then follows another access path into a table. During that interval a different session transfers a resource from one group to another. If the report incorporates the old value for the first group and the new value for the second, it can count the resource twice. The opposite combination can make it disappear. There need not be any instant at which the result corresponds to the committed contents of the database.

The distinction is especially important when the query executes slowly. A report does not become less logically demanding because the execution engine has to visit millions of records. The physical reading order is an implementation detail; the meaning of the query requires a coherent relation.

In Oracle's ordinary READ COMMITTED mode the reference point for a query is established when that statement opens. Subsequent independent statements can have newer reference points. A transaction can also observe its own modifications. Under the SERIALIZABLE and read-only modes the reference point normally belongs to the transaction rather than the individual query. Oracle describes these boundaries in its [19c concurrency documentation](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/data-concurrency-and-consistency.html).

System change numbers, or SCNs, supply a logical coordinate for this reasoning. They are not elapsed seconds, nor should an application interpret the difference between two SCNs as a measure of either the number of rows changed or the amount of work done. The [Oracle transaction documentation](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/transactions.html) describes their role in transaction processing.

A simple way to formalize the reporting problem is to let D(s) denote the committed database state visible at logical boundary s. An ordinary read seeks the result Q(D(s)), with the necessary treatment of the transaction's own changes. The difficulty is that the storage system does not necessarily contain D(s) as an independent physical object. Different parts of the database may have advanced beyond it. A database engine must therefore be able to distinguish changes that belong in the result from changes that do not.

The formal distinction is useful when considering a request that issues several queries. If a service loads a list and then counts its members in a second statement, the two statements can each be correct but refer to different states. Neither a common connection nor a transaction wrapper alone makes their historical boundaries identical under READ COMMITTED. If the count and list constitute one observation, expressing them in one SQL statement may be more appropriate. If several statements really must describe the same historical state, the application needs an appropriate transaction or explicit historical query boundary.

## Reconstructing a state instead of storing every state

An illustrative history for a single record makes the distinction between logical time and physical storage easier to see. Suppose the recorded capacity changes from 12 to 9, then from 9 to 8, at successive committed logical boundaries.

| Logical interval | Value visible | Information needed if current value is 8 |
| --- | ---: | --- |
| Before the first change | 12 | Earlier values 9 and 12 |
| Between the changes | 9 | Earlier value 9 |
| After the second change | 8 | Current value |

The table is a logical model, not a description of the byte layout of an Oracle block. It illustrates why possessing the latest value is insufficient to answer a question about an older state. The historical answer is recoverable only while the necessary information remains available.

Oracle uses undo information in constructing consistent read images. The engine may need to work backwards from a newer block image, applying information about prior changes to reconstruct an appropriate version. This differs from maintaining a permanent complete copy of the database at every SCN. The same physical data can support queries with different historical boundaries.

An attractive consequence is that an ordinary reader of a changing record need not wait for the writer merely to discover the last visible committed version. Yet that observation does not establish that all database reads are free of contention. Reading historical data still consumes computing resources; reconstructing versions may require additional work; locks requested explicitly for modification are a different operation from an ordinary query. The distinction between avoiding a particular lock dependency and avoiding all resource dependencies is crucial.

Undo should also not be confused with redo. Both describe change, but their roles are different. An engine must be able to recover durable committed effects after a crash and must be able to remove the effects of an incomplete transaction. It may additionally have to supply older versions to readers during normal operation. These requirements overlap in the evidence they use, but their retention horizons are not identical. Losing the ability to reconstruct a sufficiently old read does not necessarily mean that a committed transaction has lost its durability.

The [discussion of write-ahead logging](/blog/database-write-ahead-log/) approaches this problem from recovery rather than visibility. Taken together, the two subjects suggest that a database is not merely a collection of records. It is a machine for maintaining enough evidence to justify operations across several different notions of time.

## The reservation problem is a predicate problem

Return to the desk with one free place. Let R be the set of accepted reservations, and let C = 10 be its capacity. The required invariant is that the cardinality of R never exceeds C.

The following decision procedure seems reasonable when viewed in isolation:

1. Read the number of existing reservations.
2. If it is below capacity, insert a reservation with a unique identifier.
3. Commit.

Starting with nine reservations, the procedure maps a valid state to another valid state when executed alone. But the composition of two overlapping executions is not necessarily valid.

| Session A | Session B | Committed count |
| --- | --- | ---: |
| Reads 9 | | 9 |
| | Reads 9 | 9 |
| Inserts a distinct reservation and commits | | 10 |
| | Inserts a distinct reservation and commits | 11 |

Both read results were legitimate. A uniqueness constraint on the individual identifiers can also be satisfied. Neither transaction needs to write the row inserted by the other. The invariant concerns the aggregate, whereas the writes concern distinct members of the aggregate.

This is related to write skew under snapshot isolation. Berenson and colleagues' 1995 paper, [A Critique of ANSI SQL Isolation Levels](https://doi.org/10.1145/223784.223785), argued that the traditional anomaly categories did not adequately describe important isolation mechanisms. Their distinction between snapshot isolation and full serializability is more revealing here than an informal assurance that a transaction has a stable view.

Oracle's mode named SERIALIZABLE should consequently be understood through its documented behavior rather than through the name alone. Oracle documents a stable transaction snapshot and rejection of certain modifications to rows changed since the transaction began, including ORA-08177. This is meaningful protection against conflicting writes, but a conflict on the same row is not equivalent to a conflict over every predicate a transaction previously evaluated. Fekete and colleagues' [Making Snapshot Isolation Serializable](https://doi.org/10.1145/1071610.1071615) examines precisely why snapshot-isolated histories can fail to be serializable and why some workloads nevertheless execute correctly under that mechanism.

Consider the dependency structure of the reservation example. Session A's decision used a state that excluded B's reservation; session B's decision used a state that excluded A's. If A precedes B in an equivalent serial history, B must see the last place already occupied. If B precedes A, A must see it occupied. Neither ordering can account for both acceptances. The problem exists without a dirty read or a lost update in the usual same-record sense.

This is a useful test of a proposed schema: do transactions that compete for the same abstract resource necessarily compete over a common piece of database state? If not, a locking rule that only protects modified records may never discover the conflict that matters.

## Enumerating the possible decisions

The reservation example admits a small exhaustive experiment. Represent each session by two events: R for its read of the current occupancy and C for its conditional acceptance and atomic commit. Preserve the order of events within each session, but otherwise permit every interleaving.

There are six such histories. Two policies can be evaluated against each one. The first bases acceptance exclusively on the occupancy observed at R. The second checks the current occupancy at C, representing a serialized conditional modification of shared capacity.

The following results are from an executed JavaScript finite model. The initial occupancy is nine and the permitted maximum is ten. A and B identify the sessions.

| Event order | Historical check: final occupancy | Shared guard: final occupancy |
| --- | ---: | ---: |
| AR AC BR BC | 10 | 10 |
| AR BR AC BC | 11 | 10 |
| AR BR BC AC | 11 | 10 |
| BR AR AC BC | 11 | 10 |
| BR AR BC AC | 11 | 10 |
| BR BC AR AC | 10 | 10 |

Four histories violate the invariant under the first policy. None violate it under the second. These are counts of exhaustively enumerated histories, not probabilities of overselling in an operational database. Real scheduling is not uniform; the model also omits rollbacks, lock waits and competing workloads.

The experiment establishes a narrow but important proposition. Even with exact reads and atomic commits, a test separated from the state transition does not necessarily enforce an invariant. Rechecking the relevant state within a serialized transition changes the logical outcome. This is a model of the proposed protocol, not a measurement of Oracle execution or a substitute for testing Oracle's transaction behavior.

The result also suggests a way to design more useful concurrency tests. Instead of hoping random load will produce the unwanted interleaving, establish barriers after both sessions have read. Release the two writes in a specified order and inspect the final committed state using a third session. Record which operations succeed, which wait and which fail. The important output is whether the invariant survives, not how many requests the test driver managed to send.

## Giving the predicate a physical representative

One possible data model associates each bounded resource with a row representing its remaining capacity. A conditional modification of that row becomes the point at which a reservation is accepted.

```sql
UPDATE resource_capacity
SET remaining = remaining - 1
WHERE resource_id = :resource_id
  AND remaining > 0;
```

If exactly one row is modified, the application can insert the reservation within the same transaction. If no row is modified, it must not insert the reservation. A failure in the insertion must roll back the capacity modification as well. The identifier of the reservation should independently be protected against duplicate submission.

The crucial feature is not the particular syntax but the creation of a common conflict point. Two requests that compete for the final place no longer modify disjoint logical resources. The capacity row is a physical representative of the predicate. Oracle's [application development guide](https://docs.oracle.com/en/database/oracle/oracle-database/19/adfns/sql-processing-for-application-developers.html) discusses row locking and the different behavior of concurrent modifications in READ COMMITTED and SERIALIZABLE transactions.

For the illustrated protocol, a transaction encountering a serialization failure should generally abandon the decision computed from its obsolete snapshot and repeat the complete business operation using a fresh transaction. Treating the error as a reason to replay only the final insert would preserve the very assumption that failed. A bounded retry policy and a stable request identifier are necessary when the caller may lose the response to a successful commit. That second problem is explored in [recovery semantics for distributed jobs](/blog/retrying-distributed-work/).

There are costs to the capacity-row design. A counter can become a hot row; cancellation, expiry and administrative adjustments must obey the same invariant. A transaction that holds the row while performing unrelated work increases the time during which its competitors wait. If one writer bypasses the protocol, the derived counter can cease to represent the reservation set.

A different design can materialize the ten places as individually claimable slots. The invariant then becomes the uniqueness of an active claim on each slot. This representation distributes some contention and makes it more difficult to create an eleventh place accidentally, but it requires a policy for finding available slots and reconciling lifecycle transitions. For capacity that changes frequently, the relationship between existing claims and disappearing slots must also be defined.

A lock on a parent resource is another reasonable representation. Under READ COMMITTED, a service might acquire the parent row lock before counting current reservations and then retain the lock until completion. Every competing writer must follow the same ordering. Under a transaction-wide historical snapshot, however, merely waiting on a lock does not automatically refresh all earlier reads. The isolation mode and the placement of the lock acquisition therefore belong to the protocol specification.

These approaches illustrate a recurring tension. Materializing an invariant can reduce the complexity of proving its enforcement, yet the materialized representation introduces maintenance and contention costs of its own. Conversely, leaving the invariant implicit can make the schema look simpler while increasing the number of histories the application must reason about.

## The economics of keeping history

The capacity needed to preserve historical evidence depends on more than the configured duration. Let u(t) be the generation rate of undo in bytes per second. The total undo generated across a window of length T ending at time t is the integral of u(x) from t minus T to t.

For a constant rate u, this reduces to u multiplied by T. The arithmetic is elementary, but it is useful for evaluating operational claims.

| Illustrative undo rate | 10-minute window | 30-minute window | 60-minute window |
| --- | ---: | ---: | ---: |
| 2 MiB/s | 1.17 GiB | 3.52 GiB | 7.03 GiB |
| 8 MiB/s | 4.69 GiB | 14.06 GiB | 28.13 GiB |
| 20 MiB/s | 11.72 GiB | 35.16 GiB | 70.31 GiB |

These figures describe generated volume under hypothetical constant rates, not measurements, storage requirements or a prediction of Oracle's undo space allocator. Active transactions, extent allocation, repeated changes, the particular historical images required by a query and the reuse policy complicate the relationship between generated volume and necessary capacity.

Consider two workloads with identical hourly generation totals. The first modifies records uniformly; the second modifies them in a concentrated batch near the end of the hour. A query beginning shortly before the batch can encounter very different pressure on its historical horizon, even if an hourly dashboard makes both workloads look equivalent.

There is also a difference between the age of a historical query and the work needed to reconstruct its inputs. A rarely modified record may remain inexpensive to read across a long interval. A rapidly changing record may demand substantially more reconstruction. It is therefore insufficient to infer query latency merely from the time separating the requested snapshot from the present.

The design question becomes more interesting when space is exhausted. A system that prioritizes admitting new changes may reuse historical evidence needed by an existing reader. A system that prioritizes retaining that evidence may instead refuse a new modification. Neither choice abolishes the capacity problem. It changes which class of work bears the failure.

Oracle's [undo management guide](https://docs.oracle.com/en/database/oracle/oracle-database/19/admin/managing-undo.html) describes retention guarantee as an explicit choice of this kind. The [UNDO_RETENTION parameter reference](https://docs.oracle.com/en/database/oracle/oracle-database/19/refrn/UNDO_RETENTION.html) also identifies a version-sensitive change at 19c Release Update 19.7 affecting fixed-size undo tablespaces. An operational recommendation that treats every 19c installation as identical can therefore be misleading. The exact release update, available space and retention configuration matter.

## Diagnosing an unavailable snapshot

ORA-01555 should prompt an investigation of the relationship between a required historical version and available undo. Simply increasing a parameter without examining the workload can postpone a recurrence rather than explain it.

Oracle exposes relevant measurements in [V$UNDOSTAT](https://docs.oracle.com/en/database/oracle/oracle-database/19/refrn/V-UNDOSTAT.html). An investigation can begin by aligning the intervals of interest with query duration, undo generation and signs of space pressure:

```sql
SELECT begin_time,
       end_time,
       undoblks,
       maxquerylen,
       tuned_undoretention,
       unxpstealcnt,
       ssolderrcnt,
       nospaceerrcnt
FROM v$undostat
ORDER BY begin_time DESC;
```

The block counts need a corresponding block size before they become byte quantities. The first interval can be incomplete, so using a fixed divisor for its rate without checking elapsed time can mislead. Aggregated counters are also not a causal trace for an individual query. They indicate where further investigation is warranted.

The most useful comparison may be between intervals before and after a workload change rather than between one configured setting and a universal recommendation. A scheduled batch, an unexpectedly long cursor lifetime or an application that retrieves data slowly can extend the overlap between readers and writers. A better execution plan can sometimes reduce that overlap without increasing undo capacity. In other cases the history really is a service requirement and must be provisioned accordingly.

Breaking a large report into separate transactions deserves particular caution. It may improve the probability that each individual segment finishes while its undo remains available. But if the segments use different snapshots, the assembled report has changed its semantics. For a historical financial or operational reconciliation, an apparently successful inconsistent report may be worse than an explicit failure.

## Historical query is not historical accountability

Oracle [Flashback Query](https://docs.oracle.com/en/database/oracle/oracle-database/19/adfns/flashback.html) makes the historical boundary available explicitly to applications. This is valuable when several independent queries must inspect the same earlier logical state. It also exposes the distinction between a database retaining sufficient recent evidence and an organization maintaining an accountable record of its decisions.

Undo retention is not an indefinite archive. A requirement to explain why a reservation was rejected, what policy was in force, which actor approved an exception or what information the decision maker possessed cannot generally be reconstructed from old row values alone. Nor does restoring an old row necessarily restore the external state that resulted from its modification.

Such requirements imply different data models. Versioned policies, durable decision records and explicit domain events can complement the database's short-term historical reconstruction. They introduce costs in retention, access control and schema evolution, but they preserve meaning that the physical version history was never intended to capture.

The same distinction applies to a service that returns an historical report and uses it to trigger a present-day operation. Historical accuracy is not authorization to modify the present state. The operation must still validate the relevant current conditions.

## What a correct test must establish

A useful acceptance test for the reservation service would exercise at least two independent dimensions. First, it would establish the intended isolation behavior and the business invariant using controlled concurrent sessions. Second, it would characterize historical visibility as a workload grows, separating query duration, cursor lifetime, modification intensity and undo space.

For the first dimension, the result is categorical: the number of accepted reservations must never exceed capacity, including after cancellations, retries and interrupted requests. Replaying the deterministic two-session history under the intended Oracle release and isolation level is an appropriate beginning. Testing with a shared capacity row, distinct slot claims and parent locks permits the alternative schemas to be compared on the same invariant rather than on unrelated performance figures.

For the second dimension, the result is a service envelope. The longest required historical observation, its tolerance for failure, the expected peak modification rate and the consequences of refusing writes determine which retention trade-off is acceptable. Measurements belong to the actual environment, not to an extrapolation from the finite model.

An internally consistent query is an extraordinary facility. It permits a changing physical system to answer a question about a coherent logical state. The mistake is to assume that the answer carries more authority than it does. It tells us what the database was entitled to show at a particular boundary. A decision about what may happen next requires an additional argument, expressed in the application's transactions and enforced by the representation of its resources.

The reservation desk needs both things: a truthful list and a protocol that prevents two people from promising the same remaining place. Oracle provides machinery for constructing the first and primitives for implementing the second. The architecture must establish the relationship between them.

## References

- Hal Berenson et al., [A Critique of ANSI SQL Isolation Levels](https://arxiv.org/abs/cs/0701157), SIGMOD, 1995; later electronic copy.
- Alan Fekete et al., [Making Snapshot Isolation Serializable](https://doi.org/10.1145/1071610.1071615), ACM Transactions on Database Systems 30(2), 2005, pp. 492–528.
- Oracle Database 19c, [Data Concurrency and Consistency](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/data-concurrency-and-consistency.html) and [Transactions](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/transactions.html).
- Oracle Database 19c, [Managing Undo](https://docs.oracle.com/en/database/oracle/oracle-database/19/admin/managing-undo.html), [UNDO_RETENTION](https://docs.oracle.com/en/database/oracle/oracle-database/19/refrn/UNDO_RETENTION.html) and [V$UNDOSTAT](https://docs.oracle.com/en/database/oracle/oracle-database/19/refrn/V-UNDOSTAT.html).
- Oracle Database 19c, [Using Oracle Flashback Technology](https://docs.oracle.com/en/database/oracle/oracle-database/19/adfns/flashback.html).
