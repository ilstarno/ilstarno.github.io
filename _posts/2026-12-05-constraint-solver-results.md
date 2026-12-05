---
layout: post
title: "A result contract for constraint optimization"
description: "A solver result contract separating feasibility, objective bounds and termination."
archive_order: 12
---

## Abstract

Optimization APIs often return an assignment and a score without establishing what either means. This note defines a result contract applicable to exact and bounded search, with independent verification and explicit termination semantics. The examples are illustrative, not Orchestrata benchmark results.

## 1. Problem

An operational planner may accept a feasible schedule after two seconds. A capacity study may require a proof of optimality. Returning the same success flag for both makes downstream decisions ambiguous. A timeout with no incumbent is also different from a proof of infeasibility.

## 2. Model

Consider employees E, shifts S, eligibility a(e,s) and required coverage r(s). Define binary x(e,s). A simplified model is:

```text
x(e,s) in {0,1}
x(e,s) <= a(e,s)
sum_e x(e,s) = r(s)
x(e,s1) + x(e,s2) <= 1   for overlapping shifts
sum_s duration(s)*x(e,s) <= limit(e)
minimize sum_e,s cost(e,s)*x(e,s)
```

Overtime, fairness and preferences can extend the objective. If a requirement is legally mandatory, it belongs in the hard constraints rather than a penalty that can be traded away. A business may explicitly authorize understaffing as a separate relaxation; the resulting assignment must not be described as feasible under the original model.

## 3. Worked example

Two employees A and B can each work at most one of two overlapping shifts. Both are eligible for both shifts.

| Employee | Shift 1 cost | Shift 2 cost |
|---|---:|---:|
| A | 2 | 4 |
| B | 3 | 9 |

Assigning A to shift 1 and B to shift 2 costs 11. Assigning B to shift 1 and A to shift 2 costs 7. Both are feasible. Enumeration establishes that 7 is optimal. A heuristic returning 11 has produced a usable assignment, but not an optimum.

For larger instances, a relaxation may supply a lower bound. If a feasible incumbent costs 120 and a valid lower bound is 100, the absolute gap is 20. Under the convention gap = (U-L)/max(1,abs(U)), the relative gap is approximately 16.67%. Other conventions exist; the API must identify its convention.

<figure class="technical-figure">
  <img src="/assets/diagrams/constraint-solver-results.svg" alt="Bounds and incumbent" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. The optimum lies in the interval bounded by a valid lower bound and a feasible incumbent.</figcaption>
</figure>

## 4. Result schema

```json
{
  "model_id": "example-v1",
  "termination": "time_limit",
  "status": "feasible",
  "objective": 120,
  "lower_bound": 100,
  "absolute_gap": 20,
  "assignment": {"shift_1": "B", "shift_2": "A"},
  "verification": "passed"
}
```

The assignment above is schematic; the objective and bound illustrate a larger instance, not the two-shift example. A real result must contain a consistent assignment and objective.

Statuses should distinguish optimal, feasible, infeasible, unbounded, unknown and invalid model where applicable. Termination reasons are independent: time limit, cancellation, completed proof, resource limit or internal error. An incumbent is optional. A bound is optional and must not be fabricated from a heuristic score.

## 5. Search strategies

Exact enumeration is useful for small test instances. Branch-and-bound can prune subproblems using valid bounds. Constraint propagation can remove impossible assignments before branching. Local search can improve an incumbent under a fixed budget, but its failure to improve is not an optimality certificate.

A hybrid approach can use a heuristic to obtain an incumbent and an exact procedure to improve the bound. Bounds must apply to the same model and objective as the incumbent.

## 6. Independent verification

```text
validate model and assignment identifiers
check domain membership and assignment completeness
evaluate every hard constraint
recompute objective from original input
compare recomputed and reported values
return violations and objective breakdown
```

Incremental scoring accelerates search but can accumulate errors if a move updates only part of the affected state. The verifier should recompute from scratch, without relying on the search cache. Verification of feasibility does not itself prove optimality.

Use checked arithmetic for integer costs. Floating-point objectives require a documented tolerance. Lexicographic objectives must preserve their ordering; a weighted scalar approximation can change the intended preference relation.

## 7. Evaluation

Generate small instances for which exhaustive enumeration is practical. Compare exact solver output against the enumerated optimum. Test contradictory constraints, cancellation before the first incumbent, cancellation after an incumbent, duplicate identifiers, overflow and deliberately corrupted assignments.

For larger workloads, report instance size, constraint counts, seed, budget, hardware, objective and feasibility. Report distributions across runs rather than only the best result.

## 8. Scope

The contract applies to staffing, hospital resources, warehouse allocation, routing and infrastructure placement. Domain-specific constraints belong in the model; the semantics of a solver result should remain stable.

Related project: [Orchestrata](/projects/orchestrata/).

## Reproducible reference enumeration

The two-shift example can be verified without an optimization library:

```python
from itertools import permutations
cost = ((2, 4), (3, 9))
for assignment in permutations(range(2)):
    print(assignment, sum(cost[e][s] for s, e in enumerate(assignment)))
```

Expected output is `(0, 1) 11` followed by `(1, 0) 7`.  Enumeration grows factorially in this simplified assignment problem; it is useful as a small-instance oracle, not a general production strategy.

## Reproducing the numerical example

The [reference checks](https://github.com/ilstarno/ilstarno.github.io/blob/main/examples/reference_checks.py) use Python 3 and the standard library. Run `python3 examples/reference_checks.py` from a checkout of the website repository. These checks reproduce the arithmetic in the papers; they do not benchmark the engines or validate real PDF signatures.

## A constraint that changes the answer

Return to the two-shift example. Suppose employee B loses eligibility for shift 1. The assignment with cost 7 is no longer feasible. The remaining assignment costs 11. The objective did not change; the feasible region did. This is why comparing scores across different versions of a model without recording the input is misleading.

Now remove B's eligibility for shift 2 as well. No assignment satisfies both coverage and overlap. A useful diagnostic identifies the conflicting requirements rather than merely returning an empty schedule. One can test a subset of constraints for infeasibility, remove constraints one at a time and retain a smaller conflicting set. The resulting irreducible set need not be the smallest possible conflict, and the cost of finding it can be substantial.

For operational use, the distinction matters: an unavailable employee is a different problem from insufficient staffing. Relaxing either constraint requires a different decision. A solver should expose the conflict in domain terms rather than suggest that an arbitrary penalty is equivalent to authorization.

## Incremental scoring and verification

Consider moving one assignment from employee A to B. Coverage may remain unchanged, while working hours, consecutive shifts and preference costs change for both employees. An incremental evaluator can maintain per-employee aggregates and update only affected constraints. Its dependency index must include every constraint that reads the modified assignment. A full evaluator provides an independent oracle. Comparing the two after randomly generated moves is a practical way to detect stale scores before they contaminate search decisions.
