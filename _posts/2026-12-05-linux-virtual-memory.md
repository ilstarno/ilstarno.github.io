---
layout: post
title: "Linux virtual memory is not physical memory"
description: "Page tables, faults, resident sets and the difference between address space and memory pressure."
category: personal
topic: "Operating systems"
archive_order: 62
---

A 64 MiB region of virtual memory can exist without a single resident data page. The same region can then contain 4 MiB of physical data without changing its address range. Two mappings of a 64 MiB file can each report 64 MiB of resident memory while sharing the same physical data. Finally, a modification to one of the mappings can increase physical memory consumption without changing either mapping's resident set size.

These are not contradictory statements. They describe different accounting systems applied to the same computation.

An operating system must answer several questions that application developers have a habit of combining into one. Which addresses may a process access? Which data supports those addresses? Where is that data at this moment? How much physical memory would be recovered if the process stopped? How much additional memory will its next operation require? And how long will it take to make that memory accessible?

The distinction is particularly consequential for inference engines, database systems and scientific applications. An application can possess enough virtual address space to describe an enormous dataset yet lack the physical resources necessary to process it at an acceptable rate. Conversely, counting every byte of every mapping as an independent physical allocation can lead to an unnecessarily pessimistic assessment of the same machine.

## Address space is a description, not a warehouse

A pointer identifies a location within an address space. It does not establish that the corresponding bytes occupy a dedicated physical memory frame. Page tables encode translations and access attributes, allowing the operating system to change the implementation of a mapping without requiring the program to change its pointers.

The distinction is easier to see with a sparse array. Suppose a computation reserves a one-gibibyte address range and writes one byte into each of its first 1,024 distinct 4 KiB pages. The address range contains 262,144 pages, but the operation requires data storage for only 1,024 of them, or four mebibytes, in the simple base-page case.

That calculation deliberately excludes the memory consumed by metadata, page tables and the rest of the program. It also assumes private writable anonymous memory without larger-page allocation. The calculation is nevertheless useful because the virtual size and the number of physical data pages are determined by different events.

A large address space is therefore a useful abstraction for representing information that is not simultaneously in use. The abstraction is not an entitlement to physical memory. When every page of an enormous array must be accessed repeatedly, the sparsity that justified the original reservation disappears.

For a runtime that accepts arbitrary models or user-defined workloads, an address-space check is necessary but insufficient. It verifies that the representation can be described. It says little about the resources needed to execute it.

## A controlled observation of anonymous memory

The following experiment uses Linux 6.18.64 on x86-64, with Python 3.13.5 and 4,096-byte base pages. A private anonymous mapping of 64 MiB is created, transparent huge pages are disabled for that mapping using the available advice interface, and its state is inspected before and after writing to exactly 1,024 pages.

The measurements come from the individual mapping in the process's smaps file and from mincore. The former reports accounting for that virtual memory area; the latter reports page residency at the instant of inspection.

| Stage | Virtual size (KiB) | RSS (KiB) | PSS (KiB) | Private dirty (KiB) | Resident pages reported by mincore |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mapping created | 65,536 | 0 | 0 | 0 | 0 |
| First 1,024 pages written | 65,536 | 4,096 | 4,096 | 4,096 | 1,024 |
| After MADV_DONTNEED | 65,536 | 0 | 0 | 0 | 0 |

The mapping retains its original size throughout the experiment. After the discard operation, reading its first byte returns zero, not the value previously written.

This last observation has an important semantic consequence. Discarding memory is not always equivalent to moving it to a less expensive storage tier. For this private anonymous mapping, MADV_DONTNEED permits the old contents to be lost. An application cannot use it as a transparent eviction mechanism for state it still needs unless that state can be reconstructed.

This suggests a distinction between memory that is *reclaimable by the operating system without changing application-visible contents* and memory that is *disposable according to the application*. A model weight that can be read again from a file and an intermediate result that can be recomputed may both be candidates for release, but the application must understand their different recovery costs.

A generic allocator that sees only byte counts is poorly positioned to make this distinction. An execution engine that knows the identity, origin and future use of its allocations can make much better decisions.

## Residency and translation are separate events

The second experiment maps a temporary 64 MiB file that has just been written and synchronized. Each page contains the same byte value. Before any explicit read through the mapping, mincore reports all 16,384 pages resident, while its RSS and PSS are both zero.

This is the most instructive observation in the experiment. The file data is already in the operating system's cache; the mapping has not yet established the corresponding resident translations. The bytes are physically available without being counted in the mapping's RSS.

A scan reads the first byte of every page. Its checksum is 114,688, as expected from 16,384 pages multiplied by seven. After the scan the mapping reports 65,536 KiB of RSS.

| Scan | Minor faults | Major faults | Elapsed time (ms) |
| --- | ---: | ---: | ---: |
| Mapping A, first scan | 561 | 0 | 1.750391 |
| Mapping A, repeated scan | 0 | 0 | 0.620215 |
| Mapping B, first scan of the same file | 560 | 0 | 1.612878 |

All three scans return the same checksum. These are single observations, not a statistically designed benchmark. They include the cost of the Python loop and measurements taken in a shared execution environment.

The interesting result is not the ratio between the elapsed times. It is the combination of resident file data, a nonzero number of minor faults on first access and zero observed major faults. A first access can incur work even when retrieving the data does not require storage I/O. The observed fault count is also far smaller than the number of pages visited; it would be wrong to assume a one-to-one correspondence between fault events and newly accessible pages. Linux can install translations for neighboring pages during fault handling. The experiment does not isolate the specific internal mechanism responsible for the exact counts.

A useful performance investigation separates at least three questions: whether the data is already cached, whether the mapping has usable translations and whether the processor has those translations in its hardware translation cache. Warming one of these layers does not necessarily warm the others.

This is also why counting page faults alone does not yield a storage bandwidth measurement. A workload can incur many minor faults while reading resident data. It can also issue explicit file reads whose storage costs do not appear as major faults in the reading process.

## Two resident sets, one underlying file

The next stage maps the same file twice, using private copy-on-write mappings. After both mappings have been scanned, each reports 64 MiB RSS and 32 MiB PSS. Their combined RSS is 128 MiB, even though the proportional accounting for the two mappings totals 64 MiB.

Then the first 1,024 pages of mapping B are modified.

| State | A RSS (KiB) | B RSS (KiB) | A PSS (KiB) | B PSS (KiB) | B private dirty (KiB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Both mappings scanned | 65,536 | 65,536 | 32,768 | 32,768 | 0 |
| After B writes 1,024 pages | 65,536 | 65,536 | 34,816 | 34,816 | 4,096 |

Mapping A still returns the original byte, mapping B returns the modified byte and the underlying file retains its original contents.

The arithmetic explains the change. Before the writes, every one of the 16,384 data pages has two mappings. After the writes, 1,024 original pages belong only to A, 1,024 new pages belong only to B, and the remaining 15,360 pages are still shared.

For each mapping, the resulting proportional share is 4 MiB plus half of 60 MiB, or 34 MiB. The combined proportional share grows from 64 MiB to 68 MiB. The RSS of neither mapping changes because neither gains a larger accessible resident range.

This is a small example of a much larger architectural problem. A service may initially share a substantial immutable model or index among workers. If those workers progressively modify their private views, the physical sharing benefit can diminish without a corresponding change in each worker's RSS. A dashboard showing only RSS would miss the change in the composition of physical memory.

A related accounting error is to assume that a private mapping necessarily consists entirely of private physical pages. The word private in the mapping contract concerns visibility of writes. Until such writes require separate copies, multiple private mappings may refer to the same data. The Linux proc documentation also distinguishes mapping multiplicity from the choice between MAP_PRIVATE and MAP_SHARED.

The implication for capacity planning is that the cost of running the next worker depends on what it will share and what it will modify, not simply on how much address space it will map.

## Page tables also occupy memory

A virtual memory model that counts only application data excludes the structures needed to make that data addressable.

Consider a simplified x86-64 page-table calculation using eight-byte leaf entries and 4 KiB pages. A fully populated 16 GiB range needs 4,194,304 base-page translations. The leaf entries alone consume 32 MiB, before higher levels and other kernel structures. With 2 MiB mappings, the equivalent range requires only 8,192 large-page entries, or 64 KiB of entries at the corresponding level.

These calculations are idealized. Alignment, mapping boundaries, partially occupied tables, page size support and the actual implementation determine the real allocation. They show why page-table memory cannot be inferred solely from the amount of useful data that an application expects to process.

The more immediate performance concern may be translation locality. A processor's translation lookaside buffer is finite. In a simplified model with T usable entries for pages of size P, its nominal reach is T multiplied by P. Increasing the page size from 4 KiB to 2 MiB increases the reach of each entry by a factor of 512, although actual processors have separate capacities, associativities and translation structures for different page sizes.

Huge pages therefore present a trade-off rather than a universal optimization. A workload that densely accesses a large region may benefit from fewer translation misses. One that touches only small pieces of widely separated regions may gain less, while paying allocation, fragmentation or compaction costs. A runtime needs to test the access pattern it actually executes instead of treating the mapping's nominal page size as a performance result.

## Working sets are time-dependent

Peter Denning's working-set model, published in 1968, provides a particularly useful way of looking at this problem. Instead of treating the memory requirement of a program as one constant number, it characterizes memory demand through the information used over an interval of execution.

A simple mathematical representation is the set W(t, d) of distinct pages referenced during the previous d units of logical execution at time t. The size of that set depends on the computation and on the selected interval.

Imagine a program that alternates between three phases. The first repeatedly accesses a 200 MiB index, the second walks a 2 GiB input once and the third constructs a 1 GiB result that must remain alive until it is persisted. The virtual footprint might include all three regions at once. Their future reuse, their eviction costs and the consequences of losing their contents differ substantially.

A recency-based policy has only the history of accesses to work with. The application, on the other hand, may know that the index will become hot again in the next phase or that the input will not be used again for hours. This knowledge is not always expressible through a general-purpose memory manager.

For an inference engine, the distinction becomes especially sharp. Model parameters, attention state, temporary activation storage and saved checkpoints do not have the same lifetime or access frequency. Their placement should depend on the planned execution and not merely on whether they can be represented by a file-backed mapping.

A runtime with access to the execution graph can calculate the liveness of temporary storage, reuse buffers after their final consumer and reserve room for operations that will expand the state. These optimizations reduce actual demand instead of disguising it behind a more permissive virtual memory policy.

## The bandwidth constraint of storage-backed execution

Suppose a dense decoding step must obtain 12 GB of weight data from storage, and sustained usable transfer bandwidth is 3 GB per second. If every byte must be transferred for that step, the transfer alone requires at least four seconds. Under a strictly serial one-token-per-step execution assumption, that amounts to at most one quarter of a token per second before accounting for computation.

This is a conditional bound, not a measured inference result. It assumes decimal units, no reusable resident fraction and no compression or computation that reduces the number of bytes actually required.

The general form is straightforward. Let M be the bytes required by a step, r the fraction that remains accessible in a faster tier, and B the sustained usable bandwidth of the slower tier. The bytes that must cross the slower interface are at least M times (1 minus r), under this simplified model. Consequently, the transfer time cannot be smaller than that quantity divided by B.

For a latency target of 100 milliseconds and a 3 GB/s interface, at most 300 MB can be moved during the interval. If the step requires 12 GB, at least 11.7 GB, or 97.5%, must already be available without crossing that interface, or the computation must reduce its transfer requirements. Even that is an optimistic threshold because there are other sources of latency.

Pipelining can overlap transfers with computation. Batching can amortize a weight read over several useful outputs. Compression can reduce the bytes moved at the cost of decoding work. Sparse execution can change which weights are needed. None of these mechanisms changes the bandwidth constraint for the bytes that actually cross the interface.

There is a substantial difference between a storage tier that holds inactive models or recoverable checkpoints and a tier that must supply the same enormous parameter set for every token. The former may be an excellent use of storage. The latter can become dominated by data movement.

## A successful allocation is not an admission decision

Linux has configurable policies for accounting for potential future memory commitments. The system's commit limit and committed address-space accounting do not measure the current resident working set. Nor does a permissive allocation policy guarantee that subsequent accesses can be satisfied within a specific container's resource budget.

The distinction matters because an application generally knows more about its upcoming demand than the allocator. It may know that a new operation needs an additional large temporary buffer, or that two operations must coexist for a period before either releases its memory.

A conservative admission model can distinguish the following components:

| Component | Question to answer |
| --- | --- |
| Baseline live memory | What must remain available throughout the operation? |
| Additional working set | Which previously inactive data becomes necessary? |
| Temporary buffers | Which allocations overlap in lifetime? |
| Sharing | Which resident data can be reused without making private copies? |
| External consumers | What other workloads compete for the same resource boundary? |
| Reserve | How much margin is needed for uncertainty and accounting overhead? |

These are incremental, non-overlapping categories in a proposed budget, not numbers that should be blindly added from unrelated diagnostic tools. In particular, an estimate must not charge shared pages twice or add a future allocation already included in the baseline.

On a Linux cgroup v2 system, the controller's current usage and applicable ancestor limits are relevant to the decision. Exceeding memory.high can cause reclaim and throttling; an unrecoverable charge near memory.max can result in cgroup-local out-of-memory handling. The limits are not equivalent to a private reservation made exclusively for an application.

An admission controller can reserve resources within its own scheduling policy, but it cannot promise immunity from other consumers or an external reduction of the operating system's limits. This distinction should be reflected in the guarantees exposed by the runtime. A failed admission is a controlled result; a promise that a process will never experience an out-of-memory event in any environment is not an enforceable contract.

## Measuring pressure rather than celebrating utilization

The most useful signal for an interactive service is not necessarily the proportion of RAM reported as occupied. A machine can make productive use of otherwise idle memory by retaining file data. High utilization may coexist with excellent latency. Conversely, a smaller resident set may be the result of aggressive reclaim that makes a service slow.

Linux pressure stall information provides a view of the time workloads lose when resource contention prevents progress. Together with cgroup counters, page-fault observations and application latency, this makes it possible to distinguish beneficial caching from harmful memory pressure.

The interpretation must remain connected to the operation being measured. If an inference engine spends most of its wall time waiting for data, a high CPU utilization reading from another process does not explain its throughput. If a database experiences delayed writes because reclaim repeatedly competes with dirty-page writeback, a process-wide RSS number provides little guidance about the immediate cause.

A meaningful test therefore records the shape of demand over time: which phase runs, which pages become active, which caches survive between iterations and which resource boundaries begin to interfere. A cold-start measurement, a warm steady-state measurement and a concurrent workload measurement answer different questions.

The experiments above deliberately did not evict system-wide caches, impose artificial memory pressure or assert physical storage performance. They isolate accounting, translation and copy-on-write behavior under a small controlled workload. Establishing the latency of a storage-backed inference engine would require a different experiment, with a known storage device, explicit residency observations, reproducible model access patterns and concurrent resource accounting.

## The abstraction and its contract

Virtual memory is successful because programs do not have to manage physical addresses directly. That success can encourage a mistaken extension of the abstraction: assuming that physical resource constraints have disappeared because the addresses are available.

A system that reasons correctly about memory preserves both levels of description. It uses virtual memory to describe and protect information, while explicitly managing the physical working set and the time required to make that information usable.

The decisive question is not whether a dataset can be mapped. It is whether the data needed by the next computation can be made accessible, within the actual resource boundary, at the rate the computation requires.

## References

- Peter J. Denning, [The working set model for program behavior](https://doi.org/10.1145/363095.363141), Communications of the ACM 11(5), 1968, 323–333; [MIT technical report catalogue and abstract](https://dspace.mit.edu/entities/publication/976400ee-41ef-4736-b3be-2484b5c0941b).
- Linux kernel documentation: [memory management concepts](https://docs.kernel.org/admin-guide/mm/concepts.html), [page tables](https://docs.kernel.org/mm/page_tables.html), [/proc accounting](https://docs.kernel.org/filesystems/proc.html), [overcommit accounting](https://docs.kernel.org/mm/overcommit-accounting.html), [cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html), and [pressure stall information](https://docs.kernel.org/accounting/psi.html).
- Linux man-pages: [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html), [mincore(2)](https://man7.org/linux/man-pages/man2/mincore.2.html), [madvise(2)](https://man7.org/linux/man-pages/man2/madvise.2.html), and [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html).
