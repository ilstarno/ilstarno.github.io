---
layout: post
title: "Parallel projection without reassociating floating-point sums"
description: "Sharing weight rows across independent positions while retaining numerical order."
archive_order: 15
---

## The numerical problem

A matrix projection computes one dot product for each output row and input position. Floating-point addition is not associative. A horizontal SIMD reduction can therefore change the result even when every multiplication is identical.

Commodo's reference projection instead groups independent input positions. Each lane accumulates its own dot product in the original order. The weight row is read once, checked for finite values, and reused across positions. The AVX path groups four positions; the scalar path handles the remainder.

## Layout and arithmetic

For a weight matrix with R rows and width D, and P input positions, the logical input and output arrays are position-major. Input (p,d) has index pD+d; output (p,r) has index pR+r. The shared row has D elements.

At each coordinate d, broadcast the weight and multiply it by the four independent activation values. Each lane adds its product to its own F64 accumulator. No cross-lane reduction is required. The arithmetic contract excludes fused operations and reassociation in this reference path.

Consider products 10^16, 1, and -10^16 in binary64. Sequential addition gives zero; grouping the first and last terms gives one. This is a simple illustration of why arithmetic order matters, not a model accuracy measurement.

## Publication boundary

The projection checks shapes, work limits and buffer overlap before reading weights. Scores are staged separately and copied to the caller only after successful completion. A nonfinite final weight must not leave partially published scores.

For R=4096, D=4096 and P=4, the logical BF16 weight payload is 32 MiB. Four independent complete reads would request 128 MiB, whereas sharing rows requests 32 MiB. These are logical payload counts, not measured memory-bus traffic. The arithmetic still requires 67,108,864 products.

## Numerical evidence

The project's regression documentation records exact comparisons of the batch reference against the scalar reference for BF16 and F32 inputs, including scalar tails and order-sensitive sums. This establishes the tested arithmetic boundary, not GPU throughput.

## References

- [IEEE 754 floating-point arithmetic](https://standards.ieee.org/ieee/754/6210/)
- [Goldberg, What Every Computer Scientist Should Know About Floating-Point Arithmetic](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)


<figure class="technical-figure"><img src="/assets/diagrams/commodo-ordered-projection.svg" alt="One weight row feeds independent ordered accumulators." width="720" height="130"><figcaption>One weight row feeds independent ordered accumulators.</figcaption></figure>

Related research: [Commodo AI](/projects/commodo-ai/).
