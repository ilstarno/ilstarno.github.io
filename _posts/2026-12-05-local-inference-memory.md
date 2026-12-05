---
layout: post
title: "Memory admission and bandwidth limits in local inference"
description: "A memory admission procedure with worked transformer cache and bandwidth calculations."
archive_order: 14
---

## Abstract

Model file size is insufficient to determine whether an inference job fits on a device. This note derives memory requirements for a conventional dense transformer and proposes an admission procedure that accounts for weights, cache, temporary allocations and device limits. All numerical examples are theoretical.

## 1. Problem

A runtime can load quantized weights successfully and still fail during prefill or decoding. Context growth, attention workspaces, allocator overhead and concurrent jobs compete for memory. On unified-memory hardware, CPU and GPU allocations may draw from the same physical pool.

An admission decision should precede execution rather than rely on allocation failure as a scheduling mechanism.

## 2. Weight storage

For N parameters at b bits per parameter, the ideal packed weight size is N*b/8. A hypothetical 27-billion-parameter model at four bits requires 13.5 GB, approximately 12.57 GiB, before block scales, metadata, alignment and tensors stored at higher precision.

A real planner should sum tensor storage using the format's block layout and alignment rules. It must distinguish mapped file size from resident pages and from device allocations. A memory-mapped file does not guarantee that the working set is resident.

## 3. KV cache

For a conventional transformer with uniform grouped-query attention:

```text
cache_bytes = 2 * L * T * Hkv * D * B
L   number of layers
T   cached tokens
Hkv key/value heads
D   head dimension
B   bytes per cache element
```

The factor of two accounts for keys and values. For 32 layers, eight KV heads, dimension 128 and a two-byte cache element, the per-token cost is 131072 bytes.

| Tokens | Cache |
|---:|---:|
| 8192 | 1 GiB |
| 32768 | 4 GiB |
| 131072 | 16 GiB |
| 262144 | 32 GiB |

At 32768 tokens the ideal weights and cache alone require about 16.57 GiB. This already exceeds a 16 GiB physical memory budget, before the operating system or temporary allocations.

For heterogeneous layers, sum each layer's cache separately. Sliding windows, compressed attention and quantized caches change the formula. Multiple sequences add their own cache requirements unless sharing is explicitly supported.

<figure class="technical-figure">
  <img src="/assets/diagrams/local-inference-memory.svg" alt="Memory budget" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. At 32,768 tokens, ideal weights and cache already exceed 16 GiB.</figcaption>
</figure>

## 4. Admission procedure

```text
read model metadata and validate tensor extents
calculate weight residency by device
calculate maximum cache for requested context and batch
estimate peak prefill and decode workspace
reserve runtime and operating-system headroom
check each physical memory pool
if request exceeds budget:
    return required bytes and limiting pool
else:
    reserve capacity and admit job
```

Peak workspace should come from kernel-specific estimates or measured high-water marks. The reservation must be coordinated across concurrent jobs. Unified memory must not be counted twice as separate available CPU and GPU capacity.

The planner should expose alternative configurations explicitly. Reducing context length or changing cache precision without consent changes the requested execution contract.

## 5. Bandwidth ceiling

In a simplified single-sequence dense decode path, if most weights are read once per token, effective bandwidth divided by weight bytes gives a rough ceiling. At 100 GB/s and 13.5 GB per token, the estimate is 7.4 tokens/s. Cache traffic, dequantization and computation can reduce throughput. Weight reuse across batches or cache residency can change the estimate.

This is not a measured speed or a universal upper bound for every architecture. Prefill has different arithmetic intensity and must be measured separately.

## 6. Storage-backed execution

Memory mapping and explicit streaming can make larger models addressable. If each generated token requires reading 13.5 GB from storage delivering 3 GB/s, weight transfer alone takes approximately 4.5 seconds per token. Overlap may hide part of the transfer, but cannot remove sustained bandwidth demand.

Cold tensors and inactive jobs are better candidates for storage than a repeatedly accessed hot working set. A runtime should expose when a request requires streaming and what that implies for latency.

## 7. Measurement protocol

Record model identity, tensor quantization, context length, batch size, device, backend, thread count and cache precision. Measure cold load, time to first token, prefill throughput, decode throughput, peak resident memory and device allocations separately.

For correctness, compare logits or token distributions against a reference implementation with a documented tolerance. Performance without output validation is incomplete evidence.

Test context boundaries, simultaneous admissions, cancellation, malformed tensor metadata and allocator failures. Report unsuccessful runs rather than dropping them from the dataset.

## 8. References

- [Attention Is All You Need](https://arxiv.org/abs/1706.03762).
- [GQA: Training Generalized Multi-Query Transformer Models](https://arxiv.org/abs/2305.13245).
- [GGUF format documentation](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md).

Related project: [Commodo AI](/projects/commodo-ai/). 

## Relation to grouped-query attention research

Ainslie et al. (2023) describe grouped-query attention as an intermediate configuration between multi-head and multi-query attention. Their reported experiments concern uptraining and the quality/speed trade-off of the resulting models. The cache arithmetic in this note follows from the number of key/value heads, not the number of query heads. For example, replacing 32 KV heads with eight reduces the ideal cache allocation by a factor of four, holding the remaining dimensions constant. This arithmetic does not imply a fourfold end-to-end throughput improvement.

Reference: [Ainslie et al., GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints (2023)](https://arxiv.org/abs/2305.13245).


## Cache addressing and admission trace

<figure class="technical-figure"><img src="/assets/diagrams/inference-kv-layout.svg" alt="Illustrative contiguous KV cache layout" width="720" height="245" loading="lazy"><figcaption>Figure 2. One possible token-major layout for separate K and V buffers in a layer.</figcaption></figure>

For this illustrative layout, the byte offset within either buffer is ((t × Hkv + h) × D + d) × B. At token 7, head 3, dimension 5, the offset is 15,114 bytes. This is a layout example, not an assertion about the current Commodo allocator.

| Admission step | Cumulative ideal allocation |
|---|---:|
| Packed weights | 12.57 GiB |
| Add 32,768-token cache | 16.57 GiB |
| Compare against 16 GiB pool | Reject before workspace reservation |

The decision follows from the arithmetic without allocating the model. Actual admission also needs runtime overhead and physical-pool accounting.

## Reproducing the numerical example

The [reference checks](https://github.com/ilstarno/ilstarno.github.io/blob/main/examples/reference_checks.py) use Python 3 and the standard library. Run `python3 examples/reference_checks.py` from a checkout of the website repository. These checks reproduce the arithmetic in the papers; they do not benchmark the engines or validate real PDF signatures.

## Context capacity is not a single number

With the illustrative architecture above, a 16 GiB pool minus 12.57 GiB of ideal weights leaves 3.43 GiB. Dividing by 131072 bytes per token yields approximately 28,100 tokens before any other allocations. Reserve 2 GiB for the operating system and runtime, and the arithmetic falls to roughly 11,700 tokens. Neither value is a promise of usable context: workspace requirements and actual tensor storage still matter.

A paged cache changes allocation behavior without changing the logical number of key and value elements. For pages of 16 tokens, the example consumes 2 MiB per page across all layers. A sequence with 17 tokens occupies two pages if pages are allocated exclusively. The final page has 15 unused token slots. Across many short sequences this internal fragmentation can become significant. Sharing prefixes requires reference counting and a clear copy-on-write rule when sequences diverge.

## Measuring the bottleneck

A useful experiment holds the model and sampling configuration constant while varying context length. Measure decode throughput after prefill at several context sizes. If throughput declines as context grows, cache traffic or attention computation may be contributing. Repeat with a different thread count and record effective memory bandwidth where the platform exposes it. The result should include both latency and numerical agreement with a reference. A faster kernel that changes the output beyond the accepted tolerance is a different implementation contract.
