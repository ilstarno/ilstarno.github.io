---
layout: post
title: "The identity of an attention checkpoint"
description: "Exact prefix reuse and the separation of cache state from durable progress."
archive_order: 26
---

## What makes a cache reusable

Attention state is derived from a model, tokenizer, ordered token prefix, positions, layout and numerical precision. Matching the number of tokens is insufficient. A changed token at the beginning can change every subsequent contextual representation.

Commodo's live attention regression checks the ordered committed token IDs. The disk checkpoint research extends the question to serialization and restoration, which requires a separate correctness experiment.

## Activation boundary

A checkpoint reader must establish identity, geometry, completeness and integrity before exposing restored state. A partial restore must never replace a valid live cache. Continuing stochastic sampling also requires a separately defined sampling-state contract.

Consider a live prefix [10, 20, 30] and a request [10, 21, 30]. The common prefix has length one, not three. A reuse policy may retain only state whose dependency contract proves it remains valid. For bidirectional attention even this simple causal-prefix intuition requires additional care.

## Memory during replacement

If an old cache occupies 4 GiB, a replacement occupies 4 GiB and validation needs 256 MiB, a transactional replacement that holds both requires 8.25 GiB before other allocations. This is an illustrative peak, not a measured Commodo allocation. In-place restoration requires a different failure contract.

## Experiment

Compare fresh execution, exact live-prefix reuse and save/reopen. Verify attention, cache rows and next-token logits. Include changed prefixes, mismatched layouts, truncated records, interrupted saves and a budget one byte below the requirement. Measure restore latency, write size and peak memory separately.

[ PagedAttention](https://arxiv.org/abs/2309.06180) motivates cache layout research but does not establish disk checkpoint correctness.


[Commodo AI research collection](/projects/commodo-ai/).
