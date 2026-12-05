---
layout: post
title: "Speculative decoding and committed state"
description: "Verification, rejection and the cost of speculative work."
archive_order: 23
---

## The mechanism

A cheaper proposer supplies candidate tokens and a target model verifies them together. The opportunity is to advance several committed tokens per verification pass. This changes decode, not prompt prefill.

The research treats speculation as opt-in because drafting and verification add work. Low acceptance can make the strategy slower than ordinary decoding. The target checkpoint, context, backend and sampling policy remain fixed.

## State after rejection

Consider a committed prefix P and three proposed tokens a, b and c. If verification accepts a but rejects b, the committed state may retain a and the algorithm's correction token; it must not retain rejected b or unverified c as committed cache entries. The precise correction and bonus-token rules depend on the chosen algorithm.

Greedy verification requires token agreement with ordinary decoding. For stochastic decoding, exactness concerns the target distribution; identical random draws at a fixed seed are a separate property. The numerical contract must cover attention, logits and committed cache state.

## Cost accounting

Let a pass take total time t, including proposal, verification, transfers and synchronization, and commit k tokens. Its contribution to throughput is k/t, not the number of proposed tokens divided by target kernel time. Across passes use total committed tokens divided by total elapsed time.

Budget draft weights and cache separately. Test rejection at the first and a later candidate, end-of-generation and memory refusal. Include a low-acceptance workload. Report prefill independently and never count rejected candidates as output.

This is an investigation of a decode strategy, not a claim that Commodo executes speculative decoding.

## Reference

[Leviathan, Kalman and Matias, Fast Inference from Transformers via Speculative Decoding](https://proceedings.mlr.press/v202/leviathan23a.html).


<figure class="technical-figure"><img src="/assets/diagrams/commodo-speculation.svg" alt="Committed prefix; Draft candidates; Target verifies; Commit / discard" width="720" height="125"><figcaption>Verification, rejection and the cost of speculative work.</figcaption></figure>

[Commodo AI research collection](/projects/commodo-ai/).
