---
layout: post
title: "Learned state mixing in repeated-layer models"
description: "Low-rank controls, normalization and transactional numerical output."
archive_order: 29
---

## Mixing two states

A repeated layer may receive both its current representation and a message recalled from an earlier pass. A learned controller determines how to combine them. This is different from simply executing the same layer twice.

The inspected Commodo reference independently RMS-normalizes the current vector and recalled message, concatenates the normalized vectors, and projects them into a lower-dimensional space. Separate learned projections produce gain and forget controls through tanh.

For hidden width H and rank R, let c and m denote the current and recalled vectors. Define z = D concat(RMS(c), RMS(m)), g = tanh(Gz), f = tanh(Fz). The output is computed in the order:

    retained = c − f ⊙ c
    output = retained + g ⊙ m

The subtract-then-add order is intentional under finite-precision arithmetic. Since tanh permits negative controls, this is not a convex interpolation or a probability gate.

## Workspace and parameters

The reference requires 3H + R F32 scratch values: two normalized vectors, a rank-sized intermediate, and a staged output. The three matrices contain 4HR BF16 weights in total.

For H=4096 and R=64, this corresponds to 49,408 bytes of scratch and 2,097,152 bytes of stored weights, excluding caller-owned input and output. These are calculated dimensions, not a measured model allocation.

## Failure boundary

The implementation checks shape, arithmetic size, buffer overlap and finite values. It publishes output only after every element succeeds. Scratch may change on failure, but the caller's output remains unchanged.

This reference operates on an already-recalled message. Selecting the message, resolving prior-pass dependencies and running a complete trained model are separate operations.

## Further reading

- [Root Mean Square Layer Normalization](https://arxiv.org/abs/1910.07467)
- [IEEE 754](https://standards.ieee.org/ieee/754/6210/)


[Commodo AI research collection](/projects/commodo-ai/).
