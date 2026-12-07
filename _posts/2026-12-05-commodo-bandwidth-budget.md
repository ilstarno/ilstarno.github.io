---
layout: post
title: "The bandwidth cost of a generated token"
description: "An analytical treatment of weight traffic and single-stream inference."
archive_order: 21
---

A language model can fit in the memory of a computer and still be painfully slow on that computer. The two observations are not contradictory. Capacity describes how much information can remain available; bandwidth describes how quickly information can be brought to the place where it is used. The difference matters particularly in autoregressive generation, where a long succession of small calculations repeatedly draws on an enormous body of learned parameters.

Consider the engineering ambition of producing 120 tokens per second from a dense model containing 27 billion parameters. It is tempting to begin by counting the arithmetic units of a prospective accelerator. But before selecting an instruction set or designing a kernel, it is worth asking a less glamorous question: what has to travel through the machine for each token that actually reaches the reader?

That question gives us a way to discriminate between promising optimizations and improvements that merely move the bottleneck. It also forces us to define exactly what a token per second means. A token accepted by the final sampling policy is not the same thing as a candidate computed by an intermediate layer, nor is the combined throughput of a busy server the same thing as the progress of one conversation on a laptop.

## Counting weights without mistaking them for traffic

An idealized dense 27-billion-parameter model represented by exactly four bits per parameter contains 13.5 billion bytes of weight codes. In this essay, GB denotes a decimal billion bytes; GiB denotes 2^30 bytes. The distinction is important when comparing checkpoint sizes, physical memory and reported memory-controller rates.

If a schedule transfers those 13.5 GB from main memory once for every emitted token, then producing 120 tokens per second requires 1,620 GB/s for weights alone. On an illustrative interface rated at 153 GB/s, that particular schedule cannot exceed 11.33 tokens per second. Even this ceiling assumes perfect use of the interface and ignores all other work.

The qualification about the schedule is essential. Parameter count is not a theorem about DRAM traffic. Input embedding tables may be indexed rather than scanned; output projections may share storage with them; small tensors may remain in cache; a tensor may be read several times because of an inefficient layout; several positions may share the same fetch. A model can also contain a mixture of tensor encodings. A real estimate begins with the tensors actually traversed and the number of times they cross the chosen memory boundary.

The distinction between the representation and its traffic is familiar from the Roofline model of Williams, Waterman and Patterson [1]. Its useful measure of intensity relates operations to transfers beyond the cache, rather than to every load instruction issued by a program. A load that finds its operand in an on-chip cache has a different consequence from a load that triggers an external transaction. It is therefore possible for two implementations with the same number of mathematical operations to have different bandwidth requirements, just as two files of identical size may cause radically different storage activity.

Quantization introduces a further accounting problem. Four-bit weights often require information with which to interpret the four-bit values. The public GGML Q4_0 definition, for example, groups 32 codes with a half-precision scale [2]. Sixteen bytes hold the codes and two more hold the scale. In the idealized case in which every one of our 27 billion parameters is stored in such complete blocks, the payload becomes 15.1875 GB, equivalent to 4.5 bits per weight. Actual checkpoints additionally contain tensors with other encodings, metadata and padding.

At the same assumed interface rate, the complete-sweep ceiling for this second example is approximately 10.07 tokens per second. No change in the neural network's parameter count caused that reduction. The difference comes entirely from describing the physical representation more accurately.

| Weight representation (illustrative) | Payload | One sweep per token at 153 GB/s |
| --- | ---: | ---: |
| Four-bit codes only | 13.5 GB | 11.33 tokens/s |
| 32 codes plus a two-byte scale | 15.1875 GB | 10.07 tokens/s |

Neither row describes a measured checkpoint or a named device. Their purpose is to establish what follows from explicit assumptions, so that a better execution schedule can be judged against them.

## The resource boundary is a part of the algorithm

An inference engine does not have a single kind of memory. There are registers, caches, device memory, host memory and storage. Some systems expose a shared address space to the processor and accelerator, whereas others require a transfer across an interconnect. In either case, a pointer that is meaningful to two processors does not establish how many physical transactions will occur.

Consider weights mapped into a process from a model file. After a warm-up pass, those weights may reside in the operating system's page cache. Reading them again may involve no disk access. Yet the arithmetic unit may still require a complete movement through the main-memory interface for every pass. A measurement of file reads would suggest that the storage bottleneck had vanished; a measurement of DRAM transactions might reveal that the original generation bottleneck remained.

The opposite error is also possible. An engine can have sufficient address space to map the entire model while lacking enough resident memory to keep its working set. In that case, the same logical read may repeatedly trigger physical page migration. A low reported allocation inside a runtime does not mean that its activity is inexpensive for the machine as a whole.

This is why there are several distinct quantities worth recording: the model's encoded extent, the unique physical working set, the peak reservation required for execution, and the bytes transferred during a defined interval. The Commodo memory planner at revision 52bcfbb (see reference 7) deliberately answers a narrower question. Its estimate takes supplied resident-weight bytes, metadata, workspace, headroom and cache geometry, and compares their checked sum with a supplied budget. It performs neither a weight read nor an allocation. That separation is valuable precisely because a successful capacity estimate is not a bandwidth measurement. The companion essay on [hybrid attention memory](/blog/commodo-hybrid-memory/) considers the reservation side in detail.

When different interfaces are involved, the calculation must be performed for each interface. If a pass requires a certain amount of host-to-device traffic and a certain amount of device-memory traffic, the elapsed time cannot be less than either transfer time. Perfect overlap would make the greater of the two the controlling lower bound; serialized transfers would add their times. Which relation is useful depends on the actual dependency graph, not on the language in which the application is implemented.

A capacity solution based on storage is consequently not an automatic performance solution. It may make an otherwise impossible job executable, an important achievement in itself. The appropriate question is whether the active data can be retained or prefetched at a rate that keeps the selected computation productive.

## A matrix can be fetched once and used more than once

The common decoder calculation has a structural disadvantage. With one new input position, a dense projection resembles a matrix-vector multiplication. A weight contributes to a dot product, and the next opportunity to use that weight for another position may arrive only after the entire network has processed the current position. Unless the working set survives at the relevant level of memory, the next position initiates another sweep.

A different schedule processes several independent inputs to the same matrix while its tiles are available. In abstract terms, instead of computing W times x for a single column, it computes W times X, where X contains several columns. Each weight can contribute to several results before eviction. The operation count increases with the number of columns, but the number of transfers need not increase proportionately.

For a projection with R output rows and D input elements, processing P positions requires RDP products and approximately as many additions. If the encoded weight occupies w bytes per element and the full matrix is fetched once from main memory, its contribution to the arithmetic intensity is approximately 2P/w operations per byte, counting a multiply and an addition separately. This omits activations, output traffic, scales not included in w, and all other layers. It is not a throughput formula; it explains why increasing reuse can turn an inefficient memory schedule into a more compute-intensive one.

The same distinction informs [parallel projection without reassociating floating-point sums](/blog/commodo-ordered-projection/). Sharing a weight among independent output calculations need not change the order of additions within each calculation. A vectorized implementation that accumulates across the coordinates of one dot product may change numerical rounding; vectorizing across independent positions can instead preserve the scalar order. The latter choice trades some flexibility in layout and scheduling for a stronger numerical contract.

There is a competing interpretation of the optimum implementation. A relaxed floating-point contract may permit a faster kernel that reorders reductions or uses fused operations. For some workloads that is an entirely reasonable engineering choice. But if a system advertises a reference path whose result must remain identical, speed obtained by changing the contract cannot be counted as an improvement to that path. The two approaches should have separate names, tests and performance records.

Reuse is also at the heart of FlashAttention [3], although that work addresses attention's own data movement rather than guaranteeing reuse of all dense model weights. The shared principle is to organize computation around the lifetime of data in fast memory. It is important not to turn the success of a particular attention algorithm into a claim about the traffic of unrelated feed-forward projections.

## Why speculative decoding changes the denominator

There is a fundamental obstacle to simply processing a large number of successive positions of one autoregressive conversation: the input token at each new position depends on the preceding result. Ordinary batching solves this problem by using unrelated sequences, which improves aggregate throughput without necessarily helping the individual user.

Speculative decoding takes another approach. A cheaper model generates a short candidate continuation. A target model evaluates the proposed positions, and a verification rule determines how much of that continuation becomes part of the actual sequence. In the algorithm published by Leviathan, Kalman and Matias [4], proposals are accepted or corrected according to the target and draft distributions. Chen and colleagues independently describe a related sampling method [5]. The distributional guarantee concerns the verified generation procedure; it is not a claim that arbitrary candidate tokens can be published or that all hardware implementations produce identical floating-point values.

The bandwidth advantage is possible when one target verification pass reuses enough weight tiles across the candidate positions. The relevant denominator is the number of committed tokens, not the number of evaluated positions.

At the original target of 120 tokens per second, the 153 GB/s interface provides only 1.275 GB of total traffic allowance per committed token. If a complete 13.5 GB weight sweep is made for each verification iteration, the average number of committed tokens per iteration must be at least 10.588. At eight committed tokens the weight-only cost is 1.6875 GB per token; at eleven it is approximately 1.2273 GB, leaving just 47.7 MB per token for everything else. The 15.1875 GB block representation raises the required average to approximately 11.912.

The word average deserves attention. It is the ratio of total committed tokens to total verification iterations over a sufficiently long interval. A single impressive iteration in which every proposed token was accepted is not a sustainable rate.

For an illustrative calculation, let gamma be the number of draft proposals and alpha the common independent probability of accepting each successive proposal. In the algorithm of Leviathan and colleagues, each iteration emits an accepted prefix and one additional token (unless generation terminates earlier). Its expected output length under those assumptions is the finite sum

    E[K] = 1 + alpha + alpha^2 + ... + alpha^gamma.

The closed form is (1 - alpha^(gamma+1))/(1 - alpha) when alpha is less than one, and gamma+1 when alpha equals one. This is the capped geometric model presented in their section 3.1 [4], not an empirical acceptance law for every model.

The following table evaluates this model for sixteen proposals, assumes one complete weight sweep per iteration and divides the nominal interface rate by the resulting traffic per emitted token. It excludes drafting, cache transfers, computation and overhead.

| Assumed alpha | Expected committed tokens | Ideal four-bit codes (tokens/s) | Block representation (tokens/s) |
| ---: | ---: | ---: | ---: |
| 0.8 | 4.887 | 55.39 | 49.24 |
| 0.9 | 8.332 | 94.43 | 83.94 |
| 0.95 | 11.638 | 131.89 | 117.24 |
| 0.99 | 15.706 | 178.00 | 158.22 |
| 1 | 17.000 | 192.67 | 171.26 |

<figure class="technical-figure">
  <img src="/assets/diagrams/commodo-bandwidth-budget.svg" alt="Weight-only throughput ceilings for sixteen proposals at five hypothetical acceptance probabilities, with the 120 tokens per second threshold." width="720" height="310" loading="lazy">
  <figcaption>Figure 1. Analytical ceilings under a single weight sweep per iteration and an independent acceptance model. The horizontal reference is a target, not an observed performance result.</figcaption>
</figure>

The table reveals an uncomfortable feature of the target. At an acceptance probability of 0.9, even arbitrarily long speculative blocks approach only ten committed tokens per iteration in this model. That is insufficient for the idealized 13.5 GB sweep. At 0.95, fourteen proposals are sufficient to exceed the weight-only threshold in the four-bit-code case; with sixteen proposals, the more realistic block payload still falls short. Increasing the block length is not free: the extra draft evaluations and target work have to be paid for whether or not the proposed suffix survives.

Even the assumption of independent acceptance is consequential. Imagine a deliberately extreme alternative model in which all sixteen proposals are accepted together with probability 0.9 and all are rejected otherwise. Each position has the same marginal success probability as in the independent example. Yet the expected number of emitted tokens is now 15.4, rather than approximately 8.33. This is a mathematical contrast, not a claim that real language models behave in either manner.

The general identity is that expected committed length equals one plus the sum of the probabilities that each successive prefix survives. The distribution of those prefix lengths is therefore a better scheduling input than a single global acceptance percentage. Code generation, repetitive text and ambiguous conversation may have substantially different distributions. An adaptive drafting policy ought to respond to the observed economics of the current workload rather than treating a maximum block size as a performance guarantee.

## The cache that competes with the weights

The weight-only model becomes increasingly optimistic as the context grows. Attention consults the stored keys and values of previous positions. The amount of cache consulted depends on the architecture, the window, the head geometry and the implementation's traversal of those tensors.

Consider an independent synthetic configuration with 32 full-attention layers, eight key/value heads per layer, a key width and value width of 128, two bytes per element and 8,192 retained positions. Its raw KV payload is

    32 * 8 * 128 * (2 + 2) * 8192
      = 1,073,741,824 bytes
      = 1 GiB.

A schedule that reads this entire payload across the measured interface for each emitted token would require about 128.85 GB/s at 120 tokens per second, before weight traffic. That conditional calculation is enough to show why an apparently sufficient weight-traffic budget may collapse at long context. It is not a claim that every implementation must read one GiB per token from DRAM. Query positions can share cache tiles; local attention can legitimately consult a smaller history; cache encodings and physical placement affect traffic. Nor does it say that cache capacity is traffic: the formula gives the size of the payload, and the scheduling assumption gives the transfer count.

An architecture that alternates local and global attention must be evaluated layer by layer. A short local window changes the amount of history that should be consulted, whereas a global layer may still need the full permitted span. Arbitrarily discarding history in a global layer would change the computation. More memory-efficient execution should not be confused with changing the model's attention rule.

This interaction suggests a more useful performance objective than a single maximum token rate. The desired result is an operating region defined by context length, model encoding, committed throughput, response latency and peak memory pressure. A kernel that improves short-context generation but regresses sharply after the cache exceeds a residency threshold may still be useful, provided its region of advantage is understood.

## Conditional computation and architectural alternatives

There is another way to reduce weight traffic: use a network whose computation is genuinely sparse. Shazeer and colleagues' sparsely gated mixture-of-experts architecture [6] illustrates the distinction between total parameter capacity and the parameters active for an individual input. A trained router selects a subset of experts. A large total checkpoint may therefore give rise to a much smaller active parameter payload for some positions.

This is different from assuming that an arbitrary dense checkpoint can be evaluated by ignoring most of its weights. The selection is part of the model's definition. Even for a sparse architecture, the active fraction does not translate mechanically into an equal reduction of DRAM traffic. Different positions may select different experts; dispatch and intermediate buffers add overhead; small expert batches may be inefficient; an expert retained in cache may have a very different transfer cost from one fetched from storage.

An engine designed for both dense and sparse models needs a description of tensor ownership and activation that is independent of the generic parameter count. The scheduler can then estimate a range of likely traffic and refine it with observations. The model importer must not advertise sparse execution simply because it recognizes the container or can load the tensors.

Other alternatives include smaller checkpoints, more compact weight or cache representations and architectures with different recurrent or attention states. These alter different parts of the performance equation. Comparing them fairly requires identifying the quality or numerical contract being held fixed. The strongest performance improvement is the one that reduces unnecessary work while preserving that declared contract; a different model can be valuable, but it answers a different comparison.

## From a ceiling to a reproducible measurement

The preceding arithmetic is useful for rejecting impossible schedules. It cannot certify a working engine. A physical measurement should begin with an immutable checkpoint identity, tensor encoding, context length, attention policy and sampling configuration. The device and runtime versions, power settings, thread placement and memory configuration should be recorded alongside the result. Otherwise a change in the environment may masquerade as a change in the execution engine.

A credible experiment distinguishes prefill from decode. It measures time to the first committed token separately from the subsequent inter-token intervals. For speculation it records the distribution of accepted prefix lengths and time spent drafting, verifying, correcting and updating execution state. When work overlaps, trace intervals are more informative than adding independently timed kernels.

A practical comparison would include a single-stream baseline with no speculation, a verification path that processes positions independently, and a path that attempts physical tile reuse. All three must implement the same target generation contract. For a deterministic policy, committed output and relevant state can be compared directly. For stochastic sampling, the test must establish the intended distributional and numerical guarantees instead of assuming that the same random seed will force two algorithms to consume random numbers in the same order.

The experiment should cover both a warm, short context and progressively longer contexts, while retaining the same model and output accounting. Warm runs reduce storage initialization effects; cold runs reveal the cost of initial placement and page faults. The report should give the median and spread over repeated trials, not only the best observation. If physical traffic counters are available, they should be associated with a documented interface and measurement scope. In their absence, the logical traffic estimate should retain that name.

Finally, the result needs a failure contract. A canceled job, rejected draft suffix or exhausted memory reservation must not produce misleading output counters. An implementation that counts speculative positions before they have passed verification can report spectacular throughput while delivering very little. One that silently shortens context or lowers precision has changed the workload. These are not merely reporting defects: they undermine the evidence needed to optimize the system.

The 120-token objective is useful because it imposes a demanding quantitative test on an execution architecture. Its value lies in the questions it makes unavoidable: how often are weights transferred, how many verified results emerge from each transfer, how large is the active attention state, and what cost has been introduced elsewhere? Those questions remain applicable whether a particular target is eventually reached on a particular computer or not. An inference engine becomes faster by improving the answers, not by redefining the number it reports.

## References

1. Williams, S., Waterman, A., and Patterson, D. (2009). [Roofline: An Insightful Visual Performance Model for Floating-Point Programs and Multicore Architectures](https://escholarship.org/uc/item/5tz795vq), especially section 3.
2. GGML. [Quantized block definitions in ggml-common.h](https://github.com/ggml-org/ggml/blob/master/src/ggml-common.h), Q4_0 structure and size assertion.
3. Dao, T., Fu, D., Ermon, S., Rudra, A., and Ré, C. (2022). [FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness](https://proceedings.neurips.cc/paper/2022/hash/67d57c32e20fd0a7a302cb81d36e40d5-Abstract.html).
4. Leviathan, Y., Kalman, M., and Matias, Y. (2023). [Fast Inference from Transformers via Speculative Decoding](https://proceedings.mlr.press/v202/leviathan23a.html), ICML, algorithm 1 and section 3.1.
5. Chen, C., Borgeaud, S., Irving, G., Lespiau, J.-B., Sifre, L., and Jumper, J. (2023). [Accelerating Large Language Model Decoding with Speculative Sampling](https://arxiv.org/abs/2302.01318).
6. Shazeer, N., et al. (2017). [Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer](https://arxiv.org/abs/1701.06538).
7. Commodo AI. [Memory planning implementation at revision 52bcfbb](https://github.com/ilstarno/commodo-ai/blob/52bcfbb3007a2dbc48e03392191142439e7486a8/src/core/memory_plan/planner.zig).

[Commodo AI research collection](/projects/commodo-ai/).
