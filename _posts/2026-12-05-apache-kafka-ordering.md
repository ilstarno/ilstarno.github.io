---
layout: post
title: "Apache Kafka: ordering is a partition property"
description: "Partition keys, consumer offsets, replay and the limits of exactly-once processing."
category: personal
topic: "Distributed systems"
archive_order: 63
---

The most dangerous interpretation of exactly-once processing is that it describes a business outcome. It describes a guarantee within a specified transactional boundary. Confusing the two can turn a perfectly functioning messaging system into a source of duplicate financial transactions.

## A payment is not an offset

Suppose an account has a balance of 100 and an event credits it by 20. Kafka delivers the event at offset 42. The consumer commits the Oracle transaction but dies before committing its offset. On replay, the balance becomes 140 instead of 120 if the operation is repeated blindly.

The broker has not violated its contract. The consumer has failed to define the identity of the business operation independently of its transport.

A stronger design gives each payment a stable identifier and records it under a unique constraint in the same transaction as the balance change. The consumer acknowledges the offset only after that transaction commits. Replaying the event must then produce the same durable business state, not another credit.

| Failure boundary | Expected outcome |
|---|---|
| Before database commit | Replay applies the credit |
| After database commit, before offset commit | Replay detects the existing payment |
| After both commits | Normal continuation |

This design assumes the event identifier remains stable across retries and that deduplication records survive the relevant replay horizon. A duplicate identifier with a different payload should be treated as a conflict, not silently accepted.

## Ordering is a business decision

Kafka guarantees ordering within a partition, not across a topic. Keying records by account may be appropriate for account-level operations, but a transfer involving two accounts exposes the limits of that model. Partition ordering cannot replace the database transaction that preserves the transfer invariant.

Increasing partition count can also change key routing. A migration needs an explicit boundary between the old and new routing arrangements if uninterrupted per-key ordering matters.

## Where exactly-once belongs

Kafka transactions can combine consumed offsets and produced Kafka records within Kafka's transactional mechanism. External effects require their own coordination or idempotency contract.

The architecture should therefore begin with the invariant that must survive a crash, not with a broker feature checklist. Test the failure boundaries above before discussing throughput. A system that processes a million messages quickly but cannot establish whether a payment happened once has optimized the wrong quantity.

Sources: [Apache Kafka documentation](https://kafka.apache.org/documentation/), message delivery semantics and transactions. The payment scenario and failure matrix are illustrative engineering analysis, not measured production results.
