---
layout: post
title: "Apache Kafka: ordering is a partition property"
description: "Partition keys, consumer offsets, replay and the limits of exactly-once processing."
category: personal
topic: "Distributed systems"
archive_order: 63
---

Apache Kafka stores records in partitioned logs. Each partition has an ordered sequence of offsets. A topic containing several partitions does not provide a single global order across those partitions.

## Choosing a key

Consider a payment workflow with events keyed by account identifier. Routing the same account consistently to one partition can preserve its partition order. Different accounts may be processed independently. Changing the partitioning strategy or partition count can alter routing, so key stability must be considered explicitly.

## Offsets and external effects

Suppose a consumer reads a record, writes to Oracle and crashes before committing its offset. After restart the record may be delivered again. If the database operation is not idempotent, the external effect can occur twice.

Committing the offset before the database write creates the opposite risk: a crash can leave the effect missing. Neither ordering alone solves the atomicity problem across two independent systems.

A durable event identifier with a unique constraint, recorded in the same database transaction as the business change, is one possible solution. Its retention and concurrency behavior must match the replay requirements.

## Transactions and scope

Kafka transactions can atomically publish records and commit consumed offsets within Kafka, when configured and used correctly. This does not automatically make arbitrary external database writes exactly once.

Sources: [Apache Kafka documentation](https://kafka.apache.org/documentation/), design sections on message delivery semantics and transactions.
