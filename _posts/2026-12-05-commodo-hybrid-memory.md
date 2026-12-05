---
layout: post
title: "Memory accounting for hybrid attention"
description: "Separating occupied cache rows, reserved capacity and repeated execution visits."
archive_order: 17
---

## The accounting boundary

A uniform transformer estimate multiplies retained tokens by layers and key/value geometry. Hybrid models require a different accounting rule. Full-attention visits retain the requested history; local-attention visits retain at most their window. Repeated visits can share weights while retaining distinct execution state.

Commodo's planner distinguishes occupied KV payload from reserved KV payload and includes convolution reservations separately. It also requires explicit weights, metadata and alignment, peak workspace, headroom and budget. Unknown inputs and arithmetic overflow produce typed refusals.

## Worked example

Take eight full-attention visits and sixteen local visits, each with a combined key/value row of 4096 bytes. At 8192 retained tokens and a local window of 512, occupied payload is:

    full = 8 × 8192 × 4096 = 256 MiB
    local = 16 × 512 × 4096 = 32 MiB
    total = 288 MiB

If local visits reserve 1024 rows each, reserved local payload is 64 MiB and the combined reserved payload is 320 MiB. The budget must charge the reservation rather than the occupied 288 MiB. These are synthetic dimensions, not a specific model's measured allocation.

## Admission versus reservation

An estimate within a stated budget does not allocate memory. Host observations may change before execution. A separate reservation and verification boundary is required, particularly when several jobs share a physical pool.

The planner's checked arithmetic and explicit unknown-input handling make this distinction visible. A caller cannot silently substitute a smaller context or a different precision for the requested workload.

## References

- [Grouped-query attention](https://arxiv.org/abs/2305.13245)
- [PagedAttention](https://arxiv.org/abs/2309.06180)


<figure class="technical-figure"><img src="/assets/diagrams/commodo-hybrid-memory.svg" alt="Charge reserved capacity, not only occupied rows." width="720" height="130"><figcaption>Charge reserved capacity, not only occupied rows.</figcaption></figure>

Related research: [Commodo AI](/projects/commodo-ai/).
