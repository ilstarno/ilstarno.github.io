---
layout: default
title: Orchestrata
description: Independent constraint optimization project for operational planning.
---

# Orchestrata

Orchestrata is an independent constraint optimization project. It provides a Rust engine for expressing decisions as finite-domain assignments, distinguishing mandatory rules from preferences, and verifying returned solutions.

The same modelling approach can be applied to workforce scheduling, field service, resource allocation and logistics. Each application remains responsible for supplying accurate data, operational policies and domain-specific constraints.

## What the engine provides

| Component | Result |
| --- | --- |
| Reference enumeration | Exhaustive optimum or proof of infeasibility for accepted finite models within the evaluation allowance |
| Bounded local search | Verified feasible incumbent, when found, with a stop reason |
| Solution verification | Checks assignment domains, hard conditions and the reported score |
| Plan comparison | Records changes between verified assignments, distinguishing removed domain values from changes whose causes are not established |
| Specialized methods | Capacity matching, weighted matching, matching with explicit omission costs, and bounded pickup-and-delivery route construction |

For independent unit-demand jobs, the [weighted matcher](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/capacity_matching/weighted/solve.rs) maximizes coverage before minimizing service cost. The [penalized matcher](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/capacity_matching/weighted/penalized/solve.rs) instead minimizes service and omission costs together, so an eligible job may remain unassigned. These are different policy choices. Both count jobs rather than hours and are limited to 200 jobs and 200 workers; neither models calendars or travel. For a worked example, see [Planning is more than finding a route](/blog/orchestrata-retrospective/).

The routing constructor uses caller-supplied travel times. It is not a mapping or traffic service. The engine's [README](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/README.md) documents its interfaces and current input limits, along with its native C ABI and language bindings.

For a small example of the difference between a feasible plan and an optimum, see [A result contract for constraint optimization](/blog/constraint-solver-results/). The design rationale is discussed in [Planning is more than finding a route](/blog/orchestrata-retrospective/).

[Project website](https://ilstarno.github.io/Orchestrata/) · [Engine source](https://github.com/ilstarno/orchestrata-engine)
