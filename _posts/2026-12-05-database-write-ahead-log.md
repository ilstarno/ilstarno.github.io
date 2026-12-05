---
layout: post
title: "Why databases write the log before the data"
description: "Write-ahead logging, durability boundaries and crash recovery."
category: personal
topic: "Databases"
archive_order: 65
---

A database transaction can modify several pages that reach storage at different times. A crash may interrupt those writes. Write-ahead logging establishes an ordering rule: the relevant log records must reach durable storage before modified data pages that depend on them.

## Recovery

A committed transaction can be acknowledged before every changed data page has been written, provided the required log is durable under the configured guarantee. Recovery can replay changes that are not yet reflected in data files. Different engines use different mechanisms for undoing or hiding uncommitted changes.

A checkpoint limits recovery work by establishing a known recovery position. It does not mean that all subsequent transactions have already been written to their final page locations.

## The cost of durability

If each transaction requires a separate durable flush, latency can limit throughput. Group commit allows several transactions to share a flush while preserving their individual commit semantics.

For illustration, a serialized 2 ms flush would permit at most 500 such flushes per second, ignoring all other work. Batching ten commits per flush could increase the theoretical commit rate, but queueing and contention change the actual result. This is arithmetic, not a benchmark.

## Testing the guarantee

A meaningful durability test must interrupt the process or machine at different persistence boundaries and compare recovered state with acknowledged transactions. Storage caches and filesystem semantics are part of the contract.

Sources: [PostgreSQL WAL introduction](https://www.postgresql.org/docs/current/wal-intro.html); Mohan et al., ARIES, ACM TODS 17(1), 1992, [DOI](https://doi.org/10.1145/128765.128770).
