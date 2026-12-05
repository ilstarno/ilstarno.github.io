---
layout: post
title: "Why databases write the log before the data"
description: "Write-ahead logging, durability boundaries and crash recovery."
category: personal
topic: "Databases"
archive_order: 65
---

The most important question about a database commit is what the application is entitled to believe after receiving its acknowledgment. A fast response is not valuable if its meaning changes when the machine loses power.

## The acknowledgment boundary

Consider a transaction that changes two pages. Writing one page and then crashing can leave a state that never existed as a committed transaction. Write-ahead logging avoids relying on the atomic persistence of all affected pages: the relevant log records must become durable before dependent page writes.

Under a durable commit configuration, acknowledgment requires the necessary commit information to be persistent, not every modified page to have reached its final location. Recovery reconstructs the appropriate state using the engine's recovery mechanism. Checkpoints bound or organize recovery work; their precise semantics vary between engines.

A successful write system call is not necessarily a durable flush. The filesystem, device cache and storage configuration are part of the guarantee.

## Throughput and the price of waiting

Assume a serialized durable flush takes 2 ms. Without batching, the arithmetic ceiling is 500 flushes per second. Ten commits sharing each flush could raise the ideal ceiling to 5,000 commits per second, excluding all other costs.

But waiting for a batch introduces latency. Under low load, a fixed batching delay can make an otherwise fast transaction slower. Under high load, group commit can amortize the flush without much additional waiting. A throughput figure without the load distribution and latency percentiles conceals this trade-off.

## Recovery must be tested from outside the database

A useful fault-injection harness records acknowledged transaction identifiers independently, interrupts the system at controlled persistence boundaries, restarts it and compares recovered state with those identifiers.

An acknowledged durable transaction must survive. An unacknowledged transaction may nevertheless have committed: the client must reconcile that uncertainty rather than blindly repeating a non-idempotent operation. This is where database recovery meets distributed application design.

Process termination alone does not establish power-loss durability. A stronger test needs a controlled environment that exercises the relevant storage failure model.

The architectural conclusion is that durability is an externally observable contract. Measure it alongside throughput rather than treating it as a configuration detail.

Sources: [PostgreSQL WAL introduction](https://www.postgresql.org/docs/current/wal-intro.html); Mohan et al., ARIES, ACM TODS 17(1), 1992, [DOI](https://doi.org/10.1145/128765.128770). The throughput calculation is illustrative.
