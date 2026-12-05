---
layout: post
title: "Storage capacity is not GPU residency"
description: "A cross-platform research framework for bounded weight paging."
archive_order: 22
---

## Addressability and residency

An SSD can hold more model weights than a GPU can address at once. A virtual weight directory maps immutable blocks to storage ranges and a bounded set of GPU-accessible slots. A compute operation may start only after its required block is ready.

The important accounting distinction is between disk backing, physical residency and staging. Unified CPU/GPU backing is charged once; actual copies and padding are charged separately. A file mapping or GPU destination address does not establish the absence of hidden copies.

## Transport experiments

| Platform | Transport comparison | Evidence |
|---|---|---|
| macOS | Positional reads into shared Metal buffers versus Metal I/O | Completion status, physical reads and compute idle time |
| Linux NVIDIA | cuFile / GPUDirect Storage | Direct-mode diagnostics, topology and actual transfer counters |
| Linux Vulkan | Bounded reads into GPU-accessible allocations | Allocation type, residency and explicit fallback |
| Windows | DirectStorage into D3D12 buffers versus ordinary reads | Internal staging, completion fences and measured traffic |

A transport that cannot satisfy a strict no-staging policy must expose that fact. A destination buffer alone is insufficient evidence.

## Capacity and deadlines

At 120 committed tokens per second, sustained storage bandwidth of 5 GB/s allows approximately 41.7 MB per token; 20 GB/s allows 166.7 MB. Padding, unused prefetch, retries and repeated reads all consume this allowance. Lookahead can hide latency only if the block arrives before its consumer needs it. It cannot increase sustained bandwidth.

A slot transitions from free to loading, ready, in use and free again. A failed or stale completion must not publish readiness. A timeout does not release a consumer's lease. For routed models, measure complete expert readiness by deadline rather than cache hit count alone.

## Evaluation

Qualify each transport using exact packed bytes and negative alignment, timeout and stale-completion cases. Calibrate block size and queue depth with and without concurrent compute. Separate physical reads from warm page-cache reads. Compare fully resident, capped demand-only and capped read-ahead execution on the same checkpoint and machine.

The research defines two independent gates: expanded capacity with at least 95% of resident decode speed and at most 110% of its p99 output gap, and the separate 120-token-per-second acceptance target. Neither is a measured result.

## References

- [LLM in a Flash](https://arxiv.org/abs/2312.11514)
- [Metal resource loading](https://developer.apple.com/documentation/metal/resource-loading)
- [NVIDIA GPUDirect Storage architecture](https://docs.nvidia.com/gpudirect-storage/overview-guide/software-architecture.html)
- [DirectStorage developer guidance](https://github.com/microsoft/DirectStorage/blob/main/Docs/DeveloperGuidance.md)


<figure class="technical-figure"><img src="/assets/diagrams/commodo-storage-residency.svg" alt="Storage block; Loading slot; Ready / pinned; Consumer done" width="720" height="125"><figcaption>A cross-platform research framework for bounded weight paging.</figcaption></figure>

[Commodo AI research collection](/projects/commodo-ai/).
