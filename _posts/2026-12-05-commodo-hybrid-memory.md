---
layout: post
title: "Memory accounting for hybrid attention"
description: "Separating occupied cache rows, reserved capacity and repeated execution visits."
archive_order: 17
---

A long context window describes a capability of a model, not a quantity of memory that a computer has agreed to provide. The distinction becomes particularly important when an inference engine supports several attention architectures. Two models with the same advertised context length can require substantially different amounts of persistent state, even when their parameter counts and weight representations are similar. Conversely, two implementations of the same model can have identical logical cache contents and very different allocation requirements.

Memory accounting is therefore part of the execution contract. Its purpose is not to produce an attractive estimate of the largest model a device might load. It is to establish which representation of the model, which computation, and which state transitions can be supported under an explicitly stated resource constraint.

The difficulty is that several quantities usually presented as one number are different in kind. There are bytes required by the mathematical state of a sequence, bytes committed to retaining that state, bytes needed while a kernel executes, and bytes that must remain available for work elsewhere in the system. An inference engine that confuses them can appear economical precisely because it has left some of its obligations outside the calculation.

## What a cache row represents

In ordinary causal transformer decoding, a token is processed through a sequence of attention and feed-forward operations. The new token provides a query, a key and a value at each attention layer. Previously computed keys and values can be retained rather than generated anew on every decoding step. The query for the current position reads the retained state according to the attention mask.

For memory accounting, the distinction between query heads and key/value heads matters. A model may provide many query heads without storing an independent key and value for each one. [Ainslie and colleagues, EMNLP 2023](https://aclanthology.org/2023.emnlp-main.298/) describe grouped-query attention as an intermediate architecture between multi-head attention and multi-query attention. Their study involves training the corresponding model; it is not a justification for collapsing independently trained key/value heads at runtime.

Consider a cache row with K key/value heads, key dimension Dk, value dimension Dv, and stored element sizes Ek and Ev in bytes. Under a densely packed, byte-addressable representation, the payload per token per attention visit is:

    row_bytes = K × (Dk × Ek + Dv × Ev)

It is legitimate for the two planes to have different widths or representations. If a model has eight key/value heads and each plane has a head dimension of 128 with two bytes per element, a row costs 4096 bytes. The row costs the same whether the architecture has eight query heads or thirty-two, provided the eight stored key/value heads and their representations remain unchanged.

The expression does not account for quantization scales, group boundaries, row padding, block headers, tensor descriptors or allocator alignment. A cache using a packed sub-byte encoding requires a storage formula for its actual blocks rather than a fractional byte count passed into this equation. Those differences become material when one tries to translate a published architecture into a physical allocation.

The cache is also not the model itself. Weights are persistent across independent requests; cache rows depend on the sequence being processed. A reduction in weight memory does not necessarily reduce the memory of every generated token. A model advertised with quantized weights might still store its attention cache in a wider numeric representation.

## When the slope changes

A conventional full-attention visit needs the retained prefix within the model's supported context. A local sliding-window visit needs only the positions included in its mask. The [Mistral 7B technical report, section 2](https://arxiv.org/html/2310.06825#S2) describes using a rolling cache to bound stored attention state. The [Gemma 2 technical report, section 2](https://arxiv.org/html/2408.00118#S2) describes alternating local and global attention. These are examples of architectural choices that change the accounting; they are not interchangeable settings for every checkpoint.

Let T denote the number of retained tokens after a decoding step, G the number of full-attention visits, L the number of local visits, W the local retention limit, and R the row size for either group. For the particular case of a uniform row representation:

    occupied(T) = R × (G × T + L × min(T, W))

For T below W, each new token adds R times the number of visits. Once the local window fills, only the full-attention group continues to grow. The transition is not a gradual compression of the cache. It is a change in the number of rows that must be retained by the local visits.

The expression assumes T does not exceed the supported global span, and that W denotes the count of cached positions under the runtime's convention. Whether the current token is included in the window or processed beside it must be resolved in the actual attention implementation. An off-by-one difference is small as a memory quantity but significant as a statement of which keys are available.

Consider eight global visits and sixteen local visits, with a 512-token window and a 4096-byte row.

| Retained tokens | Global payload | Local payload | Total occupied payload |
| ---: | ---: | ---: | ---: |
| 128 | 4 MiB | 8 MiB | 12 MiB |
| 512 | 16 MiB | 32 MiB | 48 MiB |
| 1024 | 32 MiB | 32 MiB | 64 MiB |
| 4096 | 128 MiB | 32 MiB | 160 MiB |
| 8192 | 256 MiB | 32 MiB | 288 MiB |

The equivalent full-attention allocation across all twenty-four visits would occupy 768 MiB at 8192 tokens. The difference of 480 MiB is a consequence of the assumed attention topology, not of a faster allocator or a more efficient memory copy. Both calculations exclude workspace and weights. They also describe hypothetical dimensions rather than a benchmark of a real model.

<figure class="technical-figure">
  <img src="/assets/diagrams/commodo-hybrid-memory.svg" alt="At 8192 tokens, full visits occupy 256 MiB and local visits occupy 32 MiB, but the local reservation adds 32 MiB, resulting in 320 MiB of reserved KV payload." width="720" height="236" loading="lazy">
  <figcaption>Occupied rows and reserved rows at the same logical context length. The additional reservation is a real budget charge.</figcaption>
</figure>

There is a subtle distinction between the history that is explicitly accessible at a particular visit and the history whose influence is already encoded in its input. A local attention layer can receive representations that carry information from positions outside its immediate window, because previous layers have propagated information. The Mistral report discusses this effect. It does not mean that a local cache should reconstruct distant keys, nor that a stack of local layers is semantically equivalent to an unrestricted attention layer. Cache retention follows the actual mask and state dependency of the visit.

## A model configuration is not an allocation trace

The Gemma 2 report provides a useful example with published dimensions. Its 9B configuration has 42 layers, eight key/value heads of dimension 256, an 8192-token global span and a 4096-token local window. With two-byte key and value elements and one execution visit per layer, the row is 8192 bytes. Twenty-one global layers and twenty-one local layers give the following theoretical payload at the end of the supported context:

    global = 21 × 8192 × 8192 = 1344 MiB
    local  = 21 × 4096 × 8192 = 672 MiB
    total  = 2016 MiB

An implementation that reserves the global span for every layer instead would charge 2688 MiB for the same nominal row representation. The distinction is 672 MiB. Neither result is a measured allocation in a particular Gemma runtime. A backend can have additional padding, temporary state, or an alternative encoding, and an allocator can reserve more memory than a cache occupies.

The same report includes an inference-window ablation in section 5. An observed effect on perplexity for a particular trained model is evidence about that experiment, not authorization for an unrelated engine to change the requested window to make a model fit. Whether a reduced context is acceptable is a separate choice about inference semantics and the workload. A truthful memory admission mechanism should expose that choice instead of making it silently.

## Weight sharing does not imply state sharing

The word layer becomes ambiguous when a model contains repeated execution of a shared block. There may be one collection of weights but several visits through it. For a simple recurrent execution schedule, the input to the second visit differs from the input to the first. The key and value projections can therefore differ despite using the same matrices.

Let F denote the shared projection and h1 and h2 the two hidden representations. The equality of the weight identity does not establish F(h1) = F(h2). Unless the architecture or a verified computation establishes an equivalence between the resulting states, the engine must retain them as distinct.

A planner that counts unique weight objects when it intends to count cache state can understate the allocation by the repeat factor. Four shared blocks visited three times do not necessarily have the cache requirements of a four-layer model. They can have twelve distinct visit states while retaining only four sets of weights. Conversely, an architecture explicitly defining cross-layer cache sharing should not be forced to allocate redundant copies merely because its execution graph has twelve visits. The contract must distinguish independent state from proven aliases.

In the Commodo memory-plan code, this distinction is represented by a visit capacity structure with two fields: the number of equivalent visits and the reserved token count per visit. The hybrid layout describes a common key and value geometry, separate global and local capacities, the local window, and an explicit convolution reservation. The [hybrid layout](https://github.com/ilstarno/commodo-ai/blob/dev/src/core/memory_plan/hybrid_layout.zig) and [cache arithmetic](https://github.com/ilstarno/commodo-ai/blob/dev/src/core/memory_plan/hybrid_kv.zig) express a one-sequence, two-group model. A more heterogeneous execution graph would need a richer representation or separate accounting groups rather than pretending that all visits share one row shape.

## Occupation is not reservation

Return to the twenty-four-visit example. Suppose that every global visit reserves 8192 rows, while every local visit reserves 1024 rows despite retaining at most 512. The memory reserved by the cache is now:

    reserved = R × (G × Cg + L × Cl)
             = 4096 × (8 × 8192 + 16 × 1024)
             = 320 MiB

The occupied payload at the end of the sequence is 288 MiB. The extra 32 MiB is not necessarily waste. It might represent room for an implementation's staging policy, a capacity class or a reservation made in advance of future use. But it is unavailable to another job if the physical memory has already been assigned to this cache.

At the beginning of the sequence, the occupied payload can be zero while the reservation is still 320 MiB. This is why an accounting function that derives capacity exclusively from current token count is unsuitable for a statically provisioned cache.

Conversely, a planner for an incrementally allocated cache should not charge the entire maximum sequence length as physically committed if those blocks have not been reserved. It should describe both the current physical commitment and the conditions under which future growth will be admitted. This distinction is particularly important for a local application that does not have the freedom to terminate unrelated work merely because a user submits a longer prompt.

The source implementation makes an explicit choice for the hybrid case. [The planner](https://github.com/ilstarno/commodo-ai/blob/dev/src/core/memory_plan/planner.zig) adds reserved rather than occupied cache bytes to its total. It requires separately provided weight, metadata and alignment, workspace, headroom and budget values. It does not probe the operating system, allocate device memory or load weights. In the uniform branch, by contrast, the payload is calculated from the supplied retained-token count; an independent reservation beyond that count is not represented by that branch. This asymmetry matters if a caller interprets both result variants as allocation commitments.

## Checking the arithmetic against the implementation contract

The [memory-plan tests](https://github.com/ilstarno/commodo-ai/blob/dev/tests/memory_plan.zig) contain a particularly informative fixture. There are eight global visits reserving 4096 tokens each, forty local visits reserving 1536 tokens each, a 1024-token local window and a 4096-byte row. Convolution state is separately reserved at 3,833,856 bytes. The remaining stated charges sum to 160 bytes.

The following values are calculated from the fixture, independently of the Zig implementation:

| Quantity | Bytes |
| --- | ---: |
| Global occupied payload | 134,217,728 |
| Local occupied payload | 167,772,160 |
| Combined occupied payload | 301,989,888 |
| Combined reserved payload | 385,875,968 |
| Convolution reservation | 3,833,856 |
| Other stated charges | 160 |
| Total required budget | 389,709,984 |

The source test expects the same total. An exact budget is accepted by the accounting function; one byte less produces an exceeds-budget result. A separate arithmetic model reproduces those values and tests the retention boundaries, an empty cache with a nonzero reservation, insufficient capacities, asymmetric key and value widths, and unsigned 64-bit overflow. It also checks the published Gemma dimensions used above.

An interesting feature of this fixture is how little the non-cache components contribute. That is appropriate for a unit test intended to isolate accounting, but it is not a realistic estimate of a complete neural-network runtime. Substituting the fixture total for actual device requirements would turn a valid test into an invalid deployment claim.

Checked arithmetic is more than defensive programming here. A size calculation often crosses several multiplication and addition boundaries before it reaches an allocator. If a large dimension wraps around to a small positive number, the later budget comparison can succeed. A precise error should distinguish unsupported geometry, unknown costs, insufficient cache capacity, overflow and an honestly calculated total that exceeds the budget. These conditions imply different responses from a caller.

The independent calculation establishes agreement with the stated fixture, not numerical equivalence of the attention kernels. It also does not establish that the Zig tests have been executed on a target device.

## Fixed capacity, paged capacity and the price of flexibility

The reservation model is intentionally conservative for fixed buffers. An alternative is to allocate storage in blocks as the sequence grows. [Kwon and colleagues, SOSP 2023](https://arxiv.org/html/2309.06180#S4), describe PagedAttention and the associated vLLM cache manager. The physical blocks can be noncontiguous while the attention kernel follows a logical block mapping. Their work addresses the inefficient reservation and fragmentation of serving many variable-length sequences.

The useful connection to a local runtime is not that every cache should adopt the same block manager. It is that a logical sequence need not own a contiguous, maximally sized allocation. A fixed ring for local attention and a dynamically provisioned global cache can be reasonable components of one execution strategy.

Consider a global visit whose row is 4096 bytes and whose block holds 16 rows. At 513 tokens, 33 blocks reserve 528 rows. The occupied payload is 2,101,248 bytes and the reserved payload is 2,162,688 bytes, a difference of 61,440 bytes. For a 64-row block, nine blocks reserve 576 rows; the difference grows to 258,048 bytes. These are simple rounding costs, before block metadata or any allocator-level fragmentation.

Small blocks reduce unused capacity at the tail of a sequence. Larger blocks can offer more favorable memory access and less bookkeeping. The PagedAttention paper examines that tradeoff experimentally in section 7.2; the appropriate size for its workloads is not necessarily the right size for a single stream on a consumer device.

A fixed buffer avoids some of this indirection and can be particularly attractive for a local window that remains constant. Yet a ring introduces its own state transition obligations. Its physical index can be computed modulo the capacity, but its semantic position is the original token position. A cache operation must preserve that distinction for positional encodings, masks, checkpoint restoration and subsequent kernel reads.

For an implementation processing several proposed tokens at once, a rejected suffix must not destroy history required by the accepted prefix. A ring that overwrites old rows during a speculative pass can make rollback impossible unless it uses staging, a reversible write scheme or sufficient additional capacity. The temporary memory belongs to the peak execution budget, not to the steady-state occupied count.

## The admission boundary and the next state

The practical question is whether an engine can continue from the current state to the next valid state without invalidating either its own assumptions or the application's resource limits.

Suppose two independent jobs each report a need for 320 MiB against a pool with 512 MiB available. Both individual comparisons succeed. Their combined reservation does not. A correct system requires an operation that checks and claims capacity together, or a central resource authority that serializes admission. A recent measurement of available memory is not an exclusive claim to that memory.

On a device with separate host and accelerator pools, the same argument applies to each pool. Host memory cannot automatically satisfy a device allocation, and adding nominal host and accelerator capacities can double-count a shared physical pool on an integrated architecture. Storage-backed weights introduce another distinction: a mapped file can provide an address range without guaranteeing residency or a useful rate of access. These are placement questions, not changes to the cache equation.

A defensible execution plan needs a lifecycle: derive the state requirements, reserve the appropriate physical resources, prepare the kernel workspace, verify the reservation, and publish the new sequence state only after successful computation. Release of resources should follow the completion of the relevant device operations, not merely the return of a host function that scheduled them.

The maximum simultaneous workspace also depends on that lifecycle. If two scratch allocations cannot overlap in execution, charging their sum is conservative but unnecessarily restrictive. If asynchronous kernels overlap, using only the maximum of their individual sizes can be wrong. The plan needs to describe which allocations coexist, including transfers, staging and recovery buffers. Without that information, a precise-looking total is merely an assumption about scheduling.

There are legitimate choices between reserving a complete maximum context upfront and admitting growth incrementally. The former can make execution more predictable and failures earlier; the latter can support more useful work under variable demand. Neither strategy can promise an unlimited context. What matters is that its obligation is intelligible and that the caller knows what happens when the next transition cannot be admitted.

## The evidence a memory claim should carry

A practical validation of this design would compare the analytical payload against allocator records and device observations at empty, partially filled, saturated and maximum supported contexts. It would distinguish logical cache rows from reserved block capacity, include failed admission and rollback, and check that cache eviction does not alter the model's defined attention semantics. Prefill should be measured separately from decoding because their temporary working sets can differ substantially.

For shared-weight architectures, the validation should also compare visit-specific cache contents against a straightforward reference implementation, not just compare memory totals. Two allocations of identical size can contain different state. Conversely, two different physical layouts can represent the same correct state. The decisive evidence is therefore both structural and numerical.

The merit of a memory planner lies in making such tests possible. Instead of accepting a model name and a context length as sufficient description of the work, it asks for the geometry of the state and the reservation policy. Instead of treating an arithmetic estimate as a successful allocation, it returns a result whose scope is explicitly limited.

That distinction is useful far beyond inference. A capacity estimate is a statement about a model of a system. A reservation is a commitment by the system. A successful transition is evidence that the commitment was sufficient for a particular operation. Keeping these statements separate makes a runtime easier to reason about precisely when its resources are most constrained.

## References

- Joshua Ainslie et al., [GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints](https://aclanthology.org/2023.emnlp-main.298/), EMNLP 2023, pp. 4895–4901.
- Albert Q. Jiang et al., [Mistral 7B](https://arxiv.org/html/2310.06825), section 2, 2023.
- Gemma Team, [Gemma 2: Improving Open Language Models at a Practical Size](https://arxiv.org/html/2408.00118), sections 2 and 5, 2024.
- Woosuk Kwon et al., [Efficient Memory Management for Large Language Model Serving with PagedAttention](https://arxiv.org/html/2309.06180), sections 4 and 7, SOSP 2023.
- Commodo AI, [memory planner and layout implementation](https://github.com/ilstarno/commodo-ai/tree/dev/src/core/memory_plan), [memory-plan test fixtures](https://github.com/ilstarno/commodo-ai/blob/dev/tests/memory_plan.zig).

Related research: [Commodo AI](/projects/commodo-ai/).
