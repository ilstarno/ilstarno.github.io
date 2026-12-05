---
layout: post
title: "The bandwidth cost of a generated token"
description: "An analytical treatment of weight traffic and single-stream inference."
archive_order: 21
---

## The physical limit

A dense model with 27 billion parameters at exactly four bits per weight occupies 13.5 GB before scales, alignment and higher-precision tensors. If every generated token requires one complete sweep through those weights, the traffic required for 120 tokens per second is 1,620 GB/s.

Consider a nominal memory interface of 153 GB/s. The ideal ceiling for that particular execution schedule is 153/13.5, or 11.33 tokens per second. At 120 tokens per second the total traffic allowance is 1.275 GB per committed token. A verification pass that reads the complete weights would therefore need to commit at least 10.59 tokens on average, before accounting for any other traffic.

These calculations rule out a specific dataflow, not every possible inference architecture. The bandwidth is a nominal analytical input, not a measurement of Commodo.

## Changing the dataflow

Three mechanisms deserve separate experiments. Packed tiles may be reused across verification positions; exact speculative decoding may commit several tokens per target pass; a trained sparse-expert model may read only the experts selected by its original router. None permits skipping arbitrary dense weights.

For a pass committing eight tokens, a full weight sweep costs 1.6875 GB per token. Even at perfect acceptance this exceeds the nominal allowance. At eleven tokens the weight-only cost is about 1.227 GB, leaving only 48 MB per token for all other traffic. Real sustained bandwidth is lower than the nominal interface rate.

## Measurement

Pin the checkpoint, encoding, cache precision, prompts and sampling policy. Compare one stream at 1K and 8K input tokens. Include drafting, rejected work, synchronization and transfers in decode wall time. Report prefill, time to first token, tail latency, peak memory and swap growth separately. A batch API is not evidence of physical tile reuse; hardware counters or explicitly labeled logical byte estimates are needed.

The 120-token target is an acceptance criterion. It is not a recorded throughput result.

## References

- [Leviathan et al., Fast Inference from Transformers via Speculative Decoding](https://proceedings.mlr.press/v202/leviathan23a.html)
- [Shazeer et al., Outrageously Large Neural Networks](https://arxiv.org/abs/1701.06538)


<figure class="technical-figure"><img src="/assets/diagrams/commodo-bandwidth-budget.svg" alt="13.5 GB / sweep; 153 GB/s; 11.33 tokens/s; Change dataflow" width="720" height="125"><figcaption>An analytical treatment of weight traffic and single-stream inference.</figcaption></figure>

[Commodo AI research collection](/projects/commodo-ai/).
