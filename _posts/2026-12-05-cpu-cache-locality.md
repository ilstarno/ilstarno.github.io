---
layout: post
title: "The mathematics of CPU cache locality"
description: "Why memory layout can dominate the cost of an otherwise simple loop."
category: personal
topic: "Computer architecture"
archive_order: 66
---

Two loops can contain the same arithmetic, consume the same logical values and produce the same answer, yet put remarkably different demands on a processor. The difference is not necessarily visible in a source-level count of operations. It appears in the addresses that the instructions reference, the organization of those addresses into cache lines, the instructions available to the compiler and the capacity of the memory hierarchy to satisfy outstanding requests.

Consider a planning system whose records contain eight 64-bit quantities. One phase repeatedly evaluates the first quantity across a large population of records; another phase inspects all eight. The representation convenient for the second phase is not automatically the representation appropriate for the first. A useful investigation of locality must account for both, because optimizing the first by moving costs into the second may accomplish very little at the level of the application.

There is a deeper architectural question here: should the physical arrangement of data follow the identity of an object, or the sequence of operations performed on a collection of objects? These are different organizing principles. Neither can be chosen intelligently without a model of the work.

## Counting lines rather than values

For a read-only sequential traversal, assume a machine with 64-byte cache lines, a line-aligned array and records exactly 64 bytes wide. Each record consists of eight consecutive unsigned 64-bit values. If a loop consumes only the first field, the useful quantity is eight bytes per record, but the distinct line footprint is 64 bytes per record.

For N records, a structure-of-arrays representation places the first field into a dense array of 8N bytes. The same traversal requires approximately N/8 distinct lines, with a partially occupied final line if necessary. The record-oriented layout requires N distinct lines.

| Representation | Lines for N = 1,048,576 | Line footprint | Useful bytes |
| --- | ---: | ---: | ---: |
| Array of records, first field | 1,048,576 | 64 MiB | 8 MiB |
| Dense field array | 131,072 | 8 MiB | 8 MiB |

These are derived quantities, not hardware-counter measurements. They describe the distinct cache-line addresses touched in an idealized traversal. They do not assert that every referenced line must be fetched from main memory on every pass. A previously loaded line can already be resident; a prefetcher can load lines that are never referenced; cache eviction can cause the same line to be fetched more than once.

A general form of the calculation is to define the line number of a byte address a as floor(a/L), where L is the line size. For each field access beginning at a and spanning w bytes, include every integer line number between floor(a/L) and floor((a+w−1)/L). The cardinality of the union across the entire access sequence gives the distinct line count.

That formulation deals with misalignment, fields crossing line boundaries and different record strides. It also demonstrates why merely multiplying the number of loads by line size is incorrect: several loads can reference the same line. The order of accesses does not change the union, but it can change how often its members are fetched.

This is a convenient point to distinguish spatial locality from temporal locality. The former is valuable when nearby addresses are useful together. The latter concerns whether an already referenced address is revisited soon enough to remain accessible from a faster level. A compact layout can improve both by reducing the amount of competing data that must reside in the cache during repeated traversals.

## An explicit address model

The first four logical records can be represented schematically as follows. Each bracket denotes a complete 64-byte line; the letters denote eight-byte fields.

```text
Record-oriented layout:
[A0 B0 C0 D0 E0 F0 G0 H0]
[A1 B1 C1 D1 E1 F1 G1 H1]
[A2 B2 C2 D2 E2 F2 G2 H2]
[A3 B3 C3 D3 E3 F3 G3 H3]

Field-oriented layout:
[A0 A1 A2 A3 A4 A5 A6 A7]
[B0 B1 B2 B3 B4 B5 B6 B7]
[C0 C1 C2 C3 C4 C5 C6 C7]
...
```

In the first representation, a scan of A consumes one eighth of each illustrated line. In the second, a complete line supplies eight adjacent elements of the desired sequence. If all fields are needed, both layouts have essentially the same distinct line footprint, but they expose different access patterns to the processor.

The distinction becomes more consequential when the task is not a sequential reduction. If a randomly selected record must be read in its entirety, the record layout can serve the request with one line, while a dense column layout may require eight independent line accesses. If the task selects a random record but needs only its first field, both may require one line for that record, although the column layout has a smaller aggregate working set. Locality is a relationship between data and a workload, not a property of a structure in isolation.

There is also a middle ground. Partition records into blocks of B elements, then store each field contiguously within a block. The resulting array of structures of arrays offers dense field vectors without separating every related field by the length of the entire population. Choosing B to match vector widths and the working set of a computational phase can be useful, but a particular block size is a tuning decision rather than a mathematical consequence of the cache-line size alone.

## Capacity is not the only constraint

A cache has a finite number of lines and a mapping from memory addresses into sets. In a simplified cache of capacity C bytes, line size L and associativity W, the number of sets is C/(LW). If the mapping is the conventional simple modulo mapping, the set for line number q is q modulo that number.

Consider a hypothetical 32 KiB cache with 64-byte lines and eight ways. There are 64 sets. Addresses spaced 4 KiB apart map to the same set under that model. A repeatedly accessed collection of nine distinct lines at that stride can exceed the capacity of that set even though the total useful footprint is far smaller than 32 KiB.

This is not a complete model of every cache in a contemporary processor. Address hashing, replacement policies, indexing mechanisms and sharing differ between architectures and cache levels. It is nevertheless a demonstration that the shape of an access pattern matters independently of its total size.

Capacity alone is also inadequate because the processor must translate virtual addresses. A 4 KiB page contains 64 lines of 64 bytes. A densely packed sequence of eight-byte values can access 512 such values before moving to the next page. With a record stride of 64 bytes, the first-field scan reaches the next page after only 64 values. The number of page translations needed over a large range consequently differs even if the logical count is identical.

Translation caches have their own capacity and access costs. Larger pages can change this relationship, but they do not make an inefficient cache-line layout efficient. Nor does a reduction in distinct page addresses establish the number of translation misses: that depends on residency, page mapping and the actual memory access stream.

The important implication for design is that reducing the width of a computational representation can relieve pressure on several resources simultaneously. A measurement that attributes all improvement to the last-level cache without inspecting those other resources may be assigning a precise explanation to an imprecisely observed effect.

## A bound on useful work

The Roofline model introduced by Samuel Williams, Andrew Waterman and David Patterson in 2009 relates attainable computation rate to the throughput of computation units and the rate at which operands can be supplied by memory. Its operational intensity is defined with respect to traffic reaching DRAM, after filtering by the cache hierarchy.

A related bound is useful for the integer scans discussed here. If a workload requires Q bytes to cross a particular memory boundary, that boundary can sustain at most B bytes per second, and the work requires U operations at an attainable peak rate P, then elapsed execution time cannot be less than the larger of Q/B and U/P under those assumptions. This does not mean that the two costs overlap perfectly, or that the result of the calculation predicts execution time. It identifies limits rather than supplying a cycle-accurate simulation.

Suppose, purely as an analytical example, that a memory boundary supplies 20 GB/s and the first-field traversal requires fresh lines from beyond that boundary. The record-oriented layout would then require at least 3.2 nanoseconds of transfer time per record, compared with 0.4 nanoseconds for the dense field. The eightfold ratio follows from the model's assumptions, not from a timing experiment.

If both arrays fit in a faster cache, the applicable bandwidth and traffic may change. If the loop has a long dependence chain, computation can become the principal limitation even with abundant bandwidth. If the compiler produces more instructions for extracting strided elements, the achievable rates of the two kernels may differ independently of their data footprints.

This is why an eightfold line-footprint reduction is neither a promise of eightfold acceleration nor an upper bound on the total observed acceleration. Layout can influence instructions and memory behavior at the same time.

## A controlled experiment

A small C experiment makes those distinctions testable without relying on an application-specific benchmark. It constructs two equivalent representations: a 64-byte record containing eight unsigned 64-bit fields, and a contiguous allocation divided into eight dense field arrays. Every logical field receives the same deterministic value in both.

Four kernels then perform two operations:

- A reduction of the first field, using each representation.
- A reduction of all eight fields, using each representation.

The sums have identical unsigned integer semantics within each pair. The largest mathematical checksum fits within 64 bits. The benchmark checks results before and after timed batches, initializes both representations before timing, uses 64-byte-aligned allocations and keeps the observable result of each scan in a volatile sink. Compiler barriers and separate non-interprocedurally optimized functions prevent replacement of the repeated scans with a previously computed value.

Three population sizes were tested: 512, 65,536 and 4,194,304 records. Their record-oriented footprints are 32 KiB, 4 MiB and 256 MiB; the corresponding first-field arrays occupy 4 KiB, 512 KiB and 32 MiB.

The execution environment reported an AMD EPYC 9V74 processor, 64-byte lines and a 32 MiB L3 cache instance. These are the properties exposed to the virtualized environment, not a reconstruction of its host's physical topology. GCC 14.2.0 compiled the same source twice, once with native-target optimization at O3 and once with tree vectorization disabled. The process was pinned to logical CPU 0. Each reported result is the median of seven batches of repeated scans, with a rotated kernel order between batches. Each batch processes 16,777,216 logical records in total.

The resulting measurements are elapsed nanoseconds per logical record, not per field, and not processor cycles.

| Records | AoS: first field | SoA: first field | AoS: all fields | SoA: all fields |
| ---: | ---: | ---: | ---: | ---: |
| 512 | 0.316 | 0.044 | 0.878 | 0.313 |
| 65,536 | 0.706 | 0.071 | 0.913 | 0.762 |
| 4,194,304 | 2.005 | 0.190 | 2.039 | 2.210 |

The second build, with GCC tree vectorization disabled, produced these medians:

| Records | AoS: first field | SoA: first field | AoS: all fields | SoA: all fields |
| ---: | ---: | ---: | ---: | ---: |
| 512 | 0.297 | 0.310 | 0.872 | 0.956 |
| 65,536 | 0.724 | 0.296 | 1.147 | 1.170 |
| 4,194,304 | 2.003 | 0.306 | 2.113 | 3.492 |

Both builds returned the same expected checksums for all cases. The source, exact commands, ranges and compiler diagnostics are retained in the [experiment record](https://github.com/ilstarno/ilstarno.github.io/blob/main/_editorial/locality-experiment.md).

These timings characterize a particular synthetic workload on one environment. They exclude construction and conversion costs, do not control all competing activity on the host, and cannot be treated as a measurement of physical DRAM bandwidth. No performance-counter readings were collected. Repeated passes, particularly those over the smaller field arrays, intentionally admit reuse.

## Reading the result that contradicts the simple story

The first table might encourage an overly broad conclusion: dense field arrays are faster. The second table is a useful corrective.

For the smallest first-field workload, the scalar-oriented build produced almost indistinguishable median times for the two representations. Enabling tree vectorization made the dense loop substantially faster, while the record scan changed comparatively little. GCC's optimization report identifies vectorization of the dense first-field loop with 64-byte vectors; it does not report vectorization of the strided first-field loop. The optimization report therefore supplies direct evidence of a code-generation difference. The timing alone would not establish that difference.

At 4,194,304 records, the first-field scan of the dense representation also retains a substantial advantage without tree vectorization. The change in working-set size and access pattern provides plausible explanations. But the experiment does not isolate cache misses from translation overhead, prefetch behavior or other memory-system effects. A causal decomposition requires additional instrumentation.

The all-field workloads make the limitation of a universal rule even clearer. In the largest vectorized case, the record-oriented arrangement took 2.039 nanoseconds per record, compared with 2.210 for the dense field arrangement. The scalar-oriented build widened this difference. Each consumes all eight fields; the dense arrangement now traverses eight widely separated sequences. It no longer enjoys the eightfold reduction in distinct line footprint.

There are qualifications. The all-field reduction is associative under unsigned modular arithmetic, so a different loop organization could traverse each field in its own sequential pass and produce the same answer. That would be a different kernel, and potentially a better match to the representation. Conversely, an application evaluating a non-separable function of eight fields for each record cannot necessarily reorganize its calculation that way. The right comparison must respect the operation's semantics rather than insist on identical syntax.

This is the reason to publish the source and the unsuccessful as well as the successful cases. The result supports a narrower and more valuable proposition: layout and kernel organization should be designed together. It does not support a universal ordering of data structures.

## The costs that a read-only scan conceals

Real systems frequently update the same data that they later analyze. Stores introduce issues that the reduction does not exercise.

On a common write-allocate, write-back cache, writing a field that is not resident may first require acquiring the corresponding line; modified lines must eventually be written back. Multiple cores updating independent fields within one line can also contend through the cache-coherence mechanism. The objects are logically independent, but the granularity of coherence can create an artificial relationship between them. This is the familiar problem of false sharing.

Separating fields can help when ownership follows field boundaries, but it can make matters worse when ownership follows adjacent record identifiers. Two threads updating adjacent entries of a dense array may now share the same coherence line. The remedy is not indiscriminate padding: padding increases the footprint of the working set and can undo the benefits of compact storage. Partitioning work into chunks aligned with the relevant granularity can be more effective.

Mutations also affect the economics of maintaining multiple representations. A read-optimized projection may become stale. Synchronous maintenance makes writes more expensive; asynchronous maintenance requires a consistency contract. A derived layout used by a solver must be associated with the correct input version, or a beautifully vectorized kernel may compute the wrong solution.

The architectural design must therefore specify which representation owns the data and which representations are derived. A copy is not free merely because it is in memory. Its creation consumes bandwidth and capacity; keeping it coherent consumes implementation effort. The benefit of the copy is a property of the complete workload.

## When does a conversion pay for itself?

Let C be the total cost of constructing a dense projection, including any required reconciliation at the end. Let A be the elapsed time of a single pass through the original arrangement and S the time of the corresponding pass through the projection. If K identical passes are required and no other costs change, conversion is beneficial when

```text
C + K × S < K × A
K > C / (A − S), provided A > S
```

For example, if a hypothetical transformation costs 12 milliseconds and reduces each pass from 5 to 2 milliseconds, four passes recover the conversion cost and five yield a net improvement. These are illustrative quantities rather than the preceding experiment's measurements; conversion was not timed there.

The inequality becomes more interesting if the application has several phases. For each phase i, assign its number of executions k_i and its time difference A_i − S_i. Conversion pays if the weighted sum of these differences exceeds C. A phase made slower by the new arrangement contributes a negative term. The cost of peak memory consumption and maintaining consistency must also be considered, even when they cannot naturally be expressed in the same unit.

A solver that evaluates thousands of candidate solutions against largely immutable input is a plausible beneficiary of a compact computational projection. An API that loads one object, validates it and writes it back once may have little opportunity to amortize conversion. In an inference system, weights are often already stored in a layout selected for the relevant matrix kernel; a conversion on every invocation would be a very different decision from a conversion at model preparation.

These examples are not recommendations for a particular product. They illustrate how the same analytical framework leads to different decisions when the lifetime of a representation changes.

## Turning a benchmark into engineering evidence

A robust evaluation begins with the operation whose outcome must remain invariant. In this example it is a checksum, but in an application it may be a constraint score, an ordered result or a set of updates. Establish equivalence before comparing speed.

The next step is to measure the end-to-end phase and identify the kernels that actually dominate it. A synthetic loop is useful because it makes variables easier to separate; it becomes misleading when it is treated as a substitute for the application. Real inputs may have irregular indices, different field-access frequencies, branches, variable-length payloads or concurrent readers and writers.

The machine must also be part of the experimental description. Record the target architecture, compiler, optimization options, cache and page properties, thread placement and allocation strategy. Inspect the generated code for unexpected vectorization failures or transformations. Where permissions and hardware support permit, collect relevant performance events and distinguish actual memory-controller traffic from cache-reference counts. Event names and meanings are not interchangeable across processor models.

Measure a range rather than one convenient input size. A small workload may fit in a cache that a realistic workload overwhelms. Report repeated measurements and dispersion, rather than selecting the fastest run. Compare the cost of data preparation and mutations as well as the kernel itself. In a shared environment, treat small differences with particular caution.

The conceptual gain is larger than a faster reduction. Object-oriented domain design, serialization format and computational storage need not share the same physical structure. Their respective obligations are different: expressing identity and invariants, representing data for exchange, and supplying operands efficiently to an execution engine.

A well-defined conversion boundary permits each representation to serve its own purpose, while the amortization calculation tells us whether maintaining the distinction is worthwhile.

The lesson of locality is consequently not that every record should be divided into columns. It is that the physical organization of an algorithm's inputs is part of the algorithm. Counting arithmetic while ignoring that organization leaves out a substantial portion of the work that the machine actually performs.

## Sources and reproducibility

- Samuel Williams, Andrew Waterman and David Patterson, [Roofline: An Insightful Visual Performance Model for Multicore Architectures](https://doi.org/10.1145/1498765.1498785), Communications of the ACM 52(4), 2009, pp. 65–76. [University of California technical-report version](https://escholarship.org/uc/item/5tz795vq).
- Intel, [Memory Layout Transformations](https://www.intel.com/content/www/us/en/developer/articles/technical/memory-layout-transformations.html) and [Data Alignment to Assist Vectorization](https://www.intel.com/content/www/us/en/developer/articles/technical/data-alignment-to-assist-vectorization.html).
- GCC 14.2, [Optimization Options](https://gcc.gnu.org/onlinedocs/gcc-14.2.0/gcc/Optimize-Options.html), tree vectorization and cost-model options.
- [Executable C benchmark](https://github.com/ilstarno/ilstarno.github.io/blob/main/_editorial/locality-experiment.c) and [experimental protocol and results](https://github.com/ilstarno/ilstarno.github.io/blob/main/_editorial/locality-experiment.md).
