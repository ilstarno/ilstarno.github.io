---
layout: post
title: "Why databases write the log before the data"
description: "Write-ahead logging, durability boundaries and crash recovery."
category: personal
topic: "Databases"
archive_order: 65
---

A database can acknowledge a transaction while the disk blocks containing its final table rows still hold their previous values. This is not an exception to durability. It is the reason that modern database engines can offer durability without requiring every transaction to synchronously rewrite all the data structures it has changed.

To understand the distinction, consider the following experiment. Create a small SQLite database, checkpoint its schema, disable automatic checkpoints and insert two records in two separate committed transactions. End the writer process without closing its connection. Preserve the database file and the write-ahead log separately. The log contains two complete frames, each describing a new version of the same database page.

If the log is truncated immediately before the second frame is complete, recovery finds only the first record. If the last byte is restored, both records become visible. The schema is identical in both cases. The difference is not the contents of the original database file but the boundary of valid information in the log.

This is an experiment on file copies, not a claim that a real disk loses its writes in this particular order. Its value is to expose the distinction between an intended change, the evidence required to recognize it as committed, and the later materialization of that change into the main data file.

Database durability is fundamentally a problem of preserving enough information to reconstruct a valid history.

## The price of writing the database directly

Suppose a transaction changes a row on one page, adds an entry to an index on another page and updates allocation information on a third. These three changes belong to one operation from the application's perspective. To the storage subsystem they are separate writes.

Without a recovery mechanism, a crash between them can leave the row present but unreachable through the index, or leave an allocation structure inconsistent with the data it is supposed to describe. Ordering the page writes differently does not solve the general problem. There is still an interval in which some changes have persisted and others have not.

One alternative is to avoid overwriting the old versions: construct new pages and publish a reference to a new consistent state only after the new pages are durable. This is the intuition behind shadow paging and copy-on-write designs. The publication of the reference itself must be recoverable. The technique shifts costs toward allocating and retaining page versions, publishing roots, managing free space and, in some workloads, rewriting paths through tree structures.

Logging offers a different trade. Instead of requiring the physical representation to pass atomically from one complete state to another, the engine preserves information that makes intermediate physical states recoverable.

There are two distinct ordering requirements in a conventional logged engine. Evidence sufficient to recover a page modification must reach durable storage before the corresponding modified page can be allowed to overwrite its previous durable contents. Evidence that the transaction committed must also be durable before a synchronous local commit is acknowledged. The first protects the database against an unsafe page eviction; the second protects the client's expectation that a reported success survives the defined failure.

This is an order of persistence, not merely an order of function calls. An implementation that invokes a write on the log and subsequently invokes a write on a data file has not necessarily met either requirement. Those operations may still reside in volatile buffers and the storage stack can complete them in different orders.

## Two independent decisions in buffer management

The appeal of logging becomes clearer if we examine the buffer manager. It has two decisions to make, and these decisions are frequently conflated.

The first is whether it may evict a page containing changes belonging to an uncommitted transaction. The second is whether the completion of a transaction requires its modified pages to be written to their final storage locations.

The customary terms are steal and no-steal for the first decision, force and no-force for the second. The choices are independent.

| Buffer policy | Consequence for ordinary crash recovery |
| --- | --- |
| No-steal, force | Neither uncommitted page eviction nor delayed committed page writes is permitted by the policy |
| No-steal, no-force | Committed modifications may require redo |
| Steal, force | Uncommitted modifications may require undo |
| Steal, no-force | Both forms of recovery may be required |

This table describes the main consequences of idealized buffer policies; it does not imply that force plus no-steal eliminates every recovery requirement. In particular, atomic installation of a multi-page commit, torn writes and metadata persistence remain separate issues.

No-steal restricts the buffer manager when a large transaction touches more data than memory can conveniently retain. Force makes the commit wait for data pages that may be distributed across many storage locations. Steal and no-force remove those constraints at the expense of recovery machinery.

The 1992 ARIES paper by C. Mohan and colleagues treats this machinery as part of an overall database architecture, rather than an isolated file format. Its significance is that recovery must cooperate with fine-grained concurrency, partial rollback and the changing physical organization of pages.

This is a useful distinction when comparing engines. Two databases may both implement write-ahead logging but have different representations of old versions, different eviction rules and different restart procedures. The name of the mechanism does not establish the detailed semantics of its implementation.

## Why a sequence number belongs on a page

Imagine a small counter stored on a page. It begins at 10. Transaction A increases it by 3 and transaction B subsequently increases it by 5. Both commit. The durable page contains 13 when the system fails.

The required result after restart is 18. Blindly repeating both additions produces 21. Skipping both leaves 13. The recovery mechanism needs a way to determine which part of the history the page already reflects.

A log sequence number gives a page version a position in the history of modifications. In an ARIES-style design, a page records the sequence number associated with its latest applied logged change. A recoverable page version can therefore be compared with the relevant log record to decide whether the recorded operation still needs to be applied.

Use the following simplified history, in which sequence numbers are logical labels rather than actual byte addresses.

| LSN | Record | Counter if applied |
| ---: | --- | ---: |
| 10 | A adds 3 | 13 |
| 20 | A commits | 13 |
| 30 | B adds 5 | 18 |
| 40 | B commits | 18 |

If the page has persisted with value 13 and page LSN 10, the update at 10 is already represented and the update at 30 must be applied. If the page has persisted with value 18 and page LSN 30, neither addition should be applied again.

This reasoning assumes a valid page image and that the page LSN truthfully describes the contents of that image. A partially written page can invalidate those assumptions. Sequence numbers solve the problem of tracking a valid version; they do not themselves guarantee that a valid version has survived.

A similar distinction exists between logical and physical operations. The logical operation of inserting a record can alter several structures, and its physical effects may depend on which page holds the record at a particular moment. Replaying the original SQL statement is not generally equivalent to recovering its logged effects. The statement may depend on a clock, a sequence, a concurrent read or an external function whose original result cannot simply be obtained again.

The recovery representation must preserve the information appropriate to the operation that is being reconstructed. That is different from retaining a transcript of the queries submitted by the client.

## A crash can occur during recovery

One of the most instructive problems in ARIES is not the initial failure but the possibility of another failure while the engine is attempting to recover.

Suppose transaction C changes two pages and then begins to roll back. The engine reverses the first modification and crashes before reversing the second. On the next restart, the database must not mistake the completed reversal for an original change that still needs to be undone.

This requires evidence of rollback progress. ARIES logs compensating actions and retains the position from which undo should continue. Its restart algorithm first determines the relevant transaction and page state, then reconstructs missing logged modifications, then reverses the incomplete transactions that require rollback. A compensation record participates in redo; it is not itself an operation that must be reversed again during undo.

The intellectual value of the approach is that recovery is treated as a stateful operation that can itself fail. There is no privileged interval in which the engine is assumed to become immune to interruption.

This is a useful standard for other persistent software. A durable job processor that records every forward step but keeps its rollback cursor only in memory has not designed a complete recovery protocol. After a second failure, it may repeat an operation that was already compensated. The problem is the same even though the application does not store B-trees.

Of course, not every business action has a valid inverse. Sending a notification cannot be made physically unobserved by sending a compensating notification. Database undo operates within an engine's defined recoverable state; a distributed workflow must define its own semantics for compensating effects.

## Reading an actual log

SQLite is particularly useful for studying WAL because its file format is documented and its standard Python interface makes experiments easy to reproduce. Its page-oriented WAL should not be mistaken for a miniature implementation of ARIES.

A WAL file begins with a 32-byte header. Each subsequent frame occupies a 24-byte header followed by one database page. For a database using 4096-byte pages, the frame size is therefore 4120 bytes.

The first two fields of the frame header identify the target page and the database size at a commit boundary. A nonzero database-size field marks the final frame of a transaction. The remaining header fields support validation of the log generation and its cumulative checksum. A frame's mere physical presence does not make it a valid committed modification.

The experiment at the beginning of this article used SQLite 3.46.1. The writer set WAL mode, FULL synchronous behavior and disabled automatic checkpointing. It created a table, checkpointed the schema, committed record 1, then inserted record 2. In one process run the second insertion was left uncommitted; in the other it was committed. Both processes exited through Python's os._exit rather than a normal connection close.

| Writer exit state | WAL bytes | Recovered record identifiers | Integrity check |
| --- | ---: | --- | --- |
| Second insertion uncommitted | 4,152 | 1 | ok |
| Second insertion committed | 8,272 | 1, 2 | ok |

Both complete frames in the second case described page 2; each carried a database-size field of 2. The byte counts follow directly from the format: 32 + 4120 for one frame and 32 + 2 × 4120 for two frames.

The complete main database and WAL were then copied before reopening. New independent copies were created with selected WAL lengths, without copying the shared-memory index.

| Preserved WAL prefix | Recovered identifiers | Integrity check |
| ---: | --- | --- |
| 32 bytes | None | ok |
| 4,152 bytes | 1 | ok |
| 8,271 bytes | 1 | ok |
| 8,272 bytes | 1, 2 | ok |

Removing one byte from the second complete frame was enough to exclude the second transaction. This does not imply that all corruptions of a WAL produce harmless truncation, nor that intentionally removing an acknowledged commit is an acceptable recovery outcome. The experiment deliberately damages copies to examine the consequences of an incomplete suffix.

The distinction between a process exit and a storage failure is especially important here. The operating system survives os._exit; its caches remain available. FULL was configured, but this experiment does not independently establish that every layer of the underlying device stack honors flushes across sudden power loss. A successful integrity check establishes the structural result of this particular test, not a comprehensive durability certification.

## Checkpointing and the lifetime of a reader

If every modification can be reconstructed from an append-only history, why bother writing the modified pages into the main database? Because the retained history is itself a resource. Recovery time, log storage consumption and read cost must remain manageable.

A checkpoint makes progress toward a state in which older log information is no longer necessary for a specified recovery purpose. This is not a universal promise that every page is immediately clean or that the log can be deleted. The precise meaning depends on the engine, the active transactions and the other consumers of log records.

SQLite offers a small experiment demonstrating why a reader affects that process. Establish a reader transaction after record 1 has committed. A separate writer commits record 2. The reader continues to see only record 1 because its snapshot is still active.

A passive checkpoint was requested in this situation. Its result, interpreted as busy indicator, log frame count and checkpointed frame count, was (0, 2, 1). After the reader committed, another passive checkpoint returned (0, 2, 2), and the reader's next query saw both records.

The zero in the first position does not mean the first checkpoint completed all possible work. The counts show that one frame remained outside the backfilled portion.

This behavior matters when estimating the cost of a long-running analytical query. A reader can consume few CPU resources while retaining a state that prevents the engine from recycling part of its history. Monitoring only query execution time misses the resource held by the snapshot.

In PostgreSQL the mechanisms are different: retained WAL can also be needed by replication slots or archiving, and long transactions affect tuple cleanup through MVCC. The operational lesson is to identify the specific retention dependency rather than apply one engine's checkpoint rules to another.

## The physical boundary of the contract

A successful write may mean that an operating system has accepted a buffer. A successful synchronization request is intended to mean something stronger. But the guarantee still depends on the behavior of the filesystem, hypervisor, controller and storage device.

A system that advertises persistent writes while retaining data only in an unprotected volatile cache breaks assumptions above it. No refinement to a database's ordering algorithm can repair a false acknowledgment from a lower layer.

There is also a difference between losing the most recent write and partially overwriting an older page. A database page can occupy multiple independently written storage units. If the system loses power during the update, a mixture of old and new contents may remain. The old page is then not available in its entirety, and an incremental change record may be insufficient to reconstruct it.

PostgreSQL's full-page-write policy addresses this problem by logging a complete page image on the first qualifying modification after a checkpoint. The design incurs additional log volume to preserve a recoverable base. The configuration therefore affects both the amount of generated WAL and the consequences of a storage failure.

A checksum is valuable for detecting a damaged representation, but detecting that a page is invalid is not the same as possessing the information needed to repair it. Detection, ordering, redundancy and recovery are separate responsibilities.

The same distinction explains why a local WAL cannot substitute for a backup. If the storage containing both the data and the log is destroyed, the engine cannot reconstruct either from information that no longer exists. Recovery from media loss needs independently retained data and log history appropriate to the desired recovery point.

## The economics of a durable flush

The most useful way to discuss group commit is to separate fixed synchronization cost from the amount of information being synchronized.

Assume, purely as an arithmetic model, a storage system that can complete one serialized durable flush every two milliseconds. With one transaction per flush, the ideal flush-limited rate is 500 transactions per second. If ten transactions can share the same flush, that rate becomes 5,000 transactions per second. The ten transactions still generate their own information; they do not each require a distinct synchronization barrier.

Neither number is a measurement. Both exclude the time required to construct the log records, acquire locks, write buffers, transport responses and apply other work. They also assume the physical flush time is independent of group size. That assumption is only a useful approximation over a limited range.

If the log generates L bytes per transaction, the storage can sustain B bytes per second and the average group contains g transactions with a serialized flush time F seconds, an idealized ceiling on transaction rate is the smaller of B/L and g/F. Increasing g eventually stops helping if log bandwidth or another resource becomes the limiting factor.

Batch formation also changes latency. A quiet system might delay its only pending transaction while waiting for peers that do not arrive. A busy system can have multiple transactions ready during an already outstanding flush. PostgreSQL documents precisely why group effects can occur even without an explicit commit delay.

Throughput is therefore insufficient as the only evaluation criterion. Record acknowledgment latency percentiles, log generation rate, checkpoint behavior, queueing under different arrival patterns and recovery time after a controlled interruption. A high throughput result achieved by silently weakening the acknowledgment boundary is not comparable to one achieved under a stronger boundary.

## Durability is not a single configuration switch

The distinction between consistency after a crash and preservation of every acknowledged transaction deserves explicit attention.

PostgreSQL permits asynchronous commit for selected transactions. With its normal persistence mechanisms intact, that mode can acknowledge work before its log has been synchronized; recent successes may be lost after a crash. This is materially different from disabling fsync, which can undermine the ordering on which safe recovery depends.

SQLite's NORMAL synchronous setting in WAL mode likewise allows the most recent transactions to be lost after an operating system crash or power interruption while retaining its documented consistency guarantees under the supported storage assumptions. FULL adds commit synchronization. Neither product's option names should be interpreted without reading their engine-specific contracts.

Remote durability adds another dimension. PostgreSQL can wait for a synchronous standby to receive WAL, make it persistent, or replay it, depending on the configured mode. Those are distinct boundaries: a record that has reached the remote operating system is not necessarily persistent there, and a persistent record is not necessarily reflected in a query on the standby.

A system that requires a successful update to be immediately visible through a read replica needs an explicit visibility strategy. Merely saying that replication is synchronous omits the crucial detail of what synchronization means.

These choices are legitimate when they express the application's actual requirements. A disposable reconstruction of derived data need not have the same durability policy as the source of that data. The error is to weaken a boundary without changing the expectations of the clients that depend on it.

## What the client can know

A durable commit and a delivered acknowledgment are also separate events. The database may synchronize the commit record and then lose the network connection before the application receives the response.

The result is not an aborted transaction. It is an unknown outcome from the client's perspective.

Stable operation identifiers resolve that uncertainty within the application contract. A transaction can record an operation identifier under a uniqueness constraint together with the business change it represents. After a timeout, the client can query the result or repeat the same identified operation without applying a second independent change. The identifier must refer to the same intended request; treating conflicting payloads as interchangeable creates a different correctness problem.

A fault-injection test should therefore distinguish three classes of operations: acknowledged, known rejected and uncertain. Under the selected durable mode, acknowledged operations must survive the covered failure. Known rejected operations must not become successful merely because recovery runs. Uncertain operations may need reconciliation.

The test oracle should be external to the process under examination. If a database writes its own assertion that a transaction succeeded, and that assertion disappears with the transaction, a test based solely on surviving database state cannot detect the lost success.

Finally, the failure model must be stated. Killing a client tests a different boundary from killing the server process; terminating the server tests a different boundary from removing power; deleting a storage volume tests a different boundary from all three. A test suite gains credibility by identifying which of those it actually exercises.

## The architectural consequence

Write-ahead logging is often presented as an optimization that turns scattered page updates into sequential log writes. That is an important consequence, but it is not the underlying idea.

Its deeper contribution is the separation of durable evidence from the final physical representation. The engine may postpone materialization, reorganize pages, permit concurrent work and recover interrupted operations because it preserves the information required to explain and reconstruct those changes.

The price is a more sophisticated recovery protocol, a dependency on truthful storage acknowledgments and an obligation to manage the lifetime of historical information. These costs are not eliminated by faster devices. They become more visible as databases distribute the work of persistence, replication and recovery across more components.

The correct question at commit is consequently not whether a row has already been written to its final page. It is what must now remain true after the failures that the system claims to tolerate, and what durable information makes that claim defensible.

## Sources and reproducibility

- C. Mohan et al., *ARIES: A Transaction Recovery Method Supporting Fine-Granularity Locking and Partial Rollbacks Using Write-Ahead Logging*, ACM Transactions on Database Systems 17(1), 1992, pp. 94–162; especially pp. 96–97 and 111–112. [DOI](https://doi.org/10.1145/128765.128770), [paper](https://people.csail.mit.edu/tdanford/6830papers/mohan-aries.pdf).
- PostgreSQL 17 documentation: [WAL introduction](https://www.postgresql.org/docs/17/wal-intro.html), [storage reliability](https://www.postgresql.org/docs/17/wal-reliability.html), [WAL configuration](https://www.postgresql.org/docs/17/wal-configuration.html), [WAL parameters](https://www.postgresql.org/docs/17/runtime-config-wal.html).
- SQLite documentation: [Write-Ahead Logging](https://www.sqlite.org/wal.html), [database file format](https://www.sqlite.org/fileformat2.html), [WAL-mode file format](https://www.sqlite.org/walformat.html), [synchronous pragma](https://www.sqlite.org/pragma.html#pragma_synchronous).
- [Reproducible SQLite experiment](https://github.com/ilstarno/ilstarno.github.io/blob/main/_editorial/wal-experiment.py). Uses temporary databases only. The results above describe a specific process-exit and file-prefix experiment; the arithmetic examples are models, not benchmarks.
