---
layout: post
title: "Repeated layers and independent execution state"
description: "A traversal model for shared-layer recurrent depth."
archive_order: 28
---

## Physical layers and logical visits

A fixed-loop transformer can reuse a contiguous interval of trained layers. The physical layer index identifies weights; the traversal ordinal identifies an operation; the state slot identifies mutable execution state. These three indices need not agree.

For L physical layers, a half-open repeated interval [s,e), and P passes, the visit count is L + (P−1)(e−s). Commodo's planner validates this geometry and separately counts full and local attention visits.

## Worked traversal

Consider eight physical layers, a repeated interval [2,6), and three passes. The traversal is:

| Segment | Weight layers | State slots |
|---|---|---|
| Prelude | 0, 1 | 0, 1 |
| First pass | 2, 3, 4, 5 | 2, 3, 4, 5 |
| Second pass | 2, 3, 4, 5 | 8, 9, 10, 11 |
| Third pass | 2, 3, 4, 5 | 12, 13, 14, 15 |
| Tail | 6, 7 | 6, 7 |

There are sixteen visits and eight physical weight layers. Repeated visits append distinct state slots while preserving the original physical slots. This is an illustrative geometry, not a measured model configuration.

## Dependencies

A repeated pass begins from the saved prelude, with the preceding pass tail and selected residual-block outputs represented as separate dependencies. The planner describes these relationships; a consumer must implement the trained model's mixing and attention semantics.

Weight reuse can reduce unique stored parameters relative to an equally deep untied architecture, but it does not remove repeated arithmetic or guarantee lower cache requirements. A cache budget must count execution visits according to the actual architecture.

The inspected planner establishes traversal geometry and dependencies. It does not by itself execute a complete recurrent model.

## Further reading

- [Universal Transformers](https://arxiv.org/abs/1807.03819)
- [Looped Transformers](https://arxiv.org/abs/2311.12424)


[Commodo AI research collection](/projects/commodo-ai/).
