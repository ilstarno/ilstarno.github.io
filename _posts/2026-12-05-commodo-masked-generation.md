---
layout: post
title: "Numerical evidence for native masked generation"
description: "Bidirectional attention, checked text framing and reference comparisons."
archive_order: 20
---

## A different execution schedule

Masked generation scores selected positions in a bidirectional canvas. Unlike causal decoding, a position may attend to later positions. Reusing a causal KV cache without proving the necessary invariants would change the computation.

The native Commodo A2D reference binds model geometry and BF16 weight roles, uses F32 activations, checks tokenizer assets and applies known local chat framing. A literal control-marker spelling in user text is encoded as content rather than automatically acquiring the renderer's control role.

## Recorded numerical results

The project documents comparisons against an independent F64 oracle:

| Comparison | Recorded result |
|---|---|
| Layer output on two three-position inputs | Maximum absolute difference 9.54e-7 |
| 24 selected vocabulary scores | Maximum absolute difference 3.96e-6 |
| 455,808 vocabulary scores across three positions | Maximum absolute difference 6.41e-6 |
| Top 12 token IDs | Matched at each tested position |

A short native CLI generation fixture recorded the output Hello! using eight slots and four passes.

These results concern the documented checkpoint and F32 activation policy. They do not establish equivalence to every BF16 kernel, arbitrary model compatibility, or inference throughput. The measurements are project-reported regression evidence.

## Scratch and output

The generation path reserves forward scratch for the admitted schedule and reuses it across scoring passes. Each pass uses its checked active prefix. Output is validated as UTF-8 before delivery, and the held source is checked before the terminal event is published.

The distinction between a numerical reference, a generation fixture and a performance benchmark is essential: each answers a different question.


<figure class="technical-figure"><img src="/assets/diagrams/commodo-masked-generation.svg" alt="Masked generation uses a checked bidirectional canvas rather than assuming causal cache reuse." width="720" height="130"><figcaption>Masked generation uses a checked bidirectional canvas rather than assuming causal cache reuse.</figcaption></figure>

Related research: [Commodo AI](/projects/commodo-ai/).
