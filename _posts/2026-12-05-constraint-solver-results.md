---
layout: post
title: "A result contract for constraint optimization"
description: "A solver result contract separating feasibility, objective bounds and termination."
archive_order: 12
---

A schedule can be perfectly usable without being optimal. It can also be mathematically optimal without being usable. The apparent contradiction disappears once we distinguish the mathematical problem supplied to a solver from the operational decision for which its answer is intended.

A hospital may need an assignment of personnel before the next shift begins. A transport company may need a defensible estimate of the smallest fleet capable of serving a proposed territory. Both problems involve optimization, but the evidence needed to act on an answer is different. The first organization may prefer a satisfactory assignment returned promptly; the second may require a credible bound on the cost of improving it. An interface that reports only success and a score conceals the distinction.

The difficulty is not primarily one of naming the fields in an API. It is deciding what assertions a computational procedure is entitled to make, how another component can check them, and when those assertions cease to apply. These questions are particularly important when mathematical optimization becomes part of a larger information system, where the data may change while a solver is working and the people responsible for executing the result may not be familiar with the algorithm.

## The mathematical problem is a contract

Consider a staffing problem with employees E and shifts S. Let the binary variable x(e,s) indicate whether employee e is assigned to shift s. Eligibility a(e,s) is zero or one, required staffing r(s) is a nonnegative integer, duration and working-time limits use the same time unit, and c(e,s) represents a preference penalty. A simplified minimization problem is:

```text
x(e,s) in {0,1}
x(e,s) <= a(e,s)
sum_e x(e,s) = r(s)
x(e,s1) + x(e,s2) <= 1    for overlapping shifts
sum_s duration(s)*x(e,s) <= limit(e)
minimize sum_e,s c(e,s)*x(e,s)
```

Exact coverage is a modelling decision in this example. A different institution might permit additional staff, distinguish minimum from target coverage, or require particular combinations of skills. The solver cannot infer those meanings from a number called coverage. The mathematical constraints must express them.

A legally mandatory rest requirement is not equivalent to a preference for a particular shift. If both appear in one additive penalty, the optimizer may discover that breaching the rest requirement reduces the total score. The resulting answer would be correct for the encoded objective but inappropriate for the intended policy. Conversely, if coverage can genuinely be reduced in an emergency, it may be appropriate to formulate a separate problem with explicit shortage variables and an authorized relaxation policy.

The two formulations describe different feasible regions. A solution to the relaxed formulation should not be reported as satisfying the original one. It might be the most useful operational response to an emergency, but its usefulness is a reason to identify the relaxation accurately rather than to conceal it.

A good result therefore refers to an immutable representation of the model, including its data, units, objective priorities and relevant policy version. An identifier without that association is insufficient. If an employee's availability changes while search is in progress, the result may still be a valid mathematical answer to the earlier problem. It is not automatically a valid answer to the new one.

## What a feasible assignment establishes

Take two employees, A and B, and two overlapping shifts. Each shift requires one employee; each employee can work at most one shift. Both employees are eligible for both shifts.

| Employee | Shift 1 penalty | Shift 2 penalty |
| --- | ---: | ---: |
| A | 2 | 4 |
| B | 3 | 9 |

There are four possible complete assignments before imposing the overlap rule. Their feasibility and objective values are:

| Shift 1 | Shift 2 | Feasible? | Penalty |
| --- | --- | --- | ---: |
| A | A | No | 6 |
| A | B | Yes | 11 |
| B | A | Yes | 7 |
| B | B | No | 12 |

The assignment with penalty 6 is not a better schedule than the assignment with penalty 7. It violates a mandatory condition. Among feasible assignments, 7 is the minimum.

An algorithm returning the assignment (A, B) has established feasibility if that assignment passes the constraints. It has not established optimality merely because it stopped searching. In fact, an independent enumeration of this model establishes that its solution is four penalty units worse than the optimum.

The example also illustrates why objective comparisons across model versions can be deceptive. If B becomes ineligible for shift 1, the assignment with penalty 7 disappears from the feasible region. The assignment with penalty 11 is now optimal. Nothing in the objective function changed, and no degradation in the solver is needed to explain the increase in score.

If B becomes ineligible for both shifts, the problem has no feasible solution. A result that simply returns the last feasible schedule from the previous version risks concealing a material difference in the input. Historical solutions remain useful as starting points, but not as evidence of current feasibility.

## An interval rather than a single number

For a minimization problem with a finite optimum z*, the objective U of a verified feasible incumbent is an upper bound on z*. A valid lower bound L supplies the other side of the interval:

```text
L <= z* <= U
absolute gap = U - L
```

A lower bound can be obtained by solving a relaxation whose feasible region includes every feasible solution of the original problem, with the same objective. In the two-shift example, dropping the overlap constraint allows us to select the least expensive employee for each shift independently. That gives 2 + 4 = 6. The relaxation produces an infeasible schedule for the original problem, but its value is a legitimate lower bound.

Suppose the search has only found the assignment with penalty 11. The optimum lies somewhere between 6 and 11. Finding the assignment with penalty 7 narrows the interval to [6, 7]. It is possible to improve the lower bound independently of the incumbent; exhaustive enumeration closes the interval at [7, 7].

| Evidence available | Lower bound | Incumbent | Absolute gap |
| --- | ---: | ---: | ---: |
| First feasible schedule and relaxed problem | 6 | 11 | 5 |
| Improved feasible schedule | 6 | 7 | 1 |
| Complete enumeration | 7 | 7 | 0 |

A lower bound need not correspond to any feasible assignment. Its value lies precisely in excluding better objective values from consideration. A heuristic estimate or the score of a partially constructed schedule is not automatically a bound. The direction of the inequality must be justified.

For a larger hypothetical problem, suppose the incumbent is 120 and a valid lower bound is 100. The incumbent could already be optimal, or the optimum could be anywhere in the interval. Reporting the midpoint as an estimate without further evidence would add an assertion the solver has not established.

<figure class="technical-figure">
  <img src="/assets/diagrams/constraint-solver-results.svg" alt="A continuous interval from lower bound 100 to feasible incumbent 120, with no particular optimum marked" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. An interval of possible optimal values, not a probability distribution or an estimate of the midpoint.</figcaption>
</figure>

The absolute gap is 20. A relative convention such as (U - L) / max(1, abs(U)) gives approximately 16.67%. Other interfaces use different denominators and special handling for zero incumbents. For example, the [Gurobi parameter reference](https://docs.gurobi.com/projects/optimizer/en/current/reference/parameters.html#parameter:MIPGap) defines its relative MIP gap using the absolute incumbent value, with distinct zero cases.

An additive shift in the objective can change the relative gap while leaving the ranking of all feasible solutions intact. Subtracting 100 from the larger example produces an interval [0, 20], an identical absolute uncertainty of 20, and a relative gap of 100% under the convention above. Relative gaps should therefore be interpreted in the context of the model's objective origin and units rather than treated as universally comparable percentages.

For integral objectives a rational bound can sometimes provide a stronger conclusion: a lower bound of 6.2 implies that an integer optimum is at least 7. With a verified incumbent of 7, optimality follows. Such rounding is justified only if integrality of the original objective is established; an approximate floating-point value near an integer is not an exact rational certificate.

## Termination is not the same as knowledge

The public [CP-SAT documentation](https://developers.google.com/optimization/cp/cp_solver) distinguishes a proven optimum, a feasible solution without an optimality conclusion, proven infeasibility, an invalid model and an unresolved outcome. The [Gurobi status reference](https://docs.gurobi.com/projects/optimizer/en/current/reference/numericcodes/statuscodes.html) exposes additional resource, numerical and termination conditions.

These interfaces motivate a distinction between what a search established and why it ceased execution. A resource limit might be reached with an excellent incumbent, a poor incumbent, or none at all. An application should not decide whether to discard the result solely from the fact that a time limit occurred.

| Evidence after search | Conclusion the application can use |
| --- | --- |
| Verified incumbent; no proven global bound | Feasible; objective known, optimality unresolved |
| Verified incumbent and valid matching bound | Optimal for the recorded model and arithmetic assumptions |
| Completed exhaustive search with no feasible assignment | Infeasible |
| Interrupted search with no verified incumbent | Unresolved |
| Input fails model validation | Invalid model; no mathematical conclusion |

Unboundedness is relevant in models permitting an objective to improve indefinitely. It cannot occur for a finite nonempty assignment domain with finite objective values. The distinction should remain explicit when an interface serves several model classes; it is not necessary to manufacture statuses that a particular model class cannot produce.

For the interrupted two-shift search, a consistent result representation could be:

```json
{
  "model_id": "two-shift-v1",
  "objective_sense": "minimize",
  "termination": "evaluation_limit",
  "status": "feasible",
  "incumbent": {
    "assignment": {"shift_1": "A", "shift_2": "B"},
    "objective": 11,
    "verification": "passed"
  },
  "bound": {"lower": 6, "method": "drop_overlap"},
  "absolute_gap": 5
}
```

This is an illustrative interface, not a quotation of the Orchestrata API. An actual implementation would also identify the objective convention, model fingerprint and verifier version. If no bound is available, it should be absent rather than zero unless zero has independently been established as valid. If no incumbent exists, the assignment and objective must not be invented.

The distinction also matters for numerical solvers. A solver can report optimality according to its configured numerical or gap tolerances. That statement is not interchangeable with an exact proof about an ideal real-valued or rational model. The consumer of a result needs to know which form of assurance was obtained.

## Why the search method matters to the claim

Enumeration provides a transparent proof for finite domains: inspect every assignment, reject the infeasible ones and retain the best feasible objective. Its usefulness as a reference does not imply that it is a reasonable production algorithm for every instance. With n binary decisions there are 2^n candidate vectors before pruning. Structure, not merely hardware capacity, determines whether a useful search is possible.

Branch-and-bound avoids enumeration of individual assignments when an entire subproblem can be excluded by a valid bound or contradiction. If a subproblem's lower bound is no smaller than the objective of an already verified incumbent, it cannot improve that incumbent. The global bound during interrupted search must account for every unresolved portion of the original feasible region.

Local search follows a different principle. It inspects neighbouring assignments in the hope of finding improvements. In the two-shift example, the assignment (A, B) cannot be transformed to (B, A) by changing one shift while preserving the overlap constraint. The intermediate assignments violate feasibility. A simultaneous exchange makes the improvement accessible. An algorithm restricted to feasible one-variable moves can stop at 11 even though the optimum is 7.

That stopping point is a property of the neighbourhood and search rule, not a proof that the feasible region contains nothing better. Changing the neighbourhood can help, but even a more powerful neighbourhood does not generally establish global optimality.

Hybrid algorithms can combine complementary strengths. A heuristic may supply a feasible incumbent early, while an exact search improves a bound. Hooker's [2007 planning and scheduling study](https://doi.org/10.1287/opre.1060.0371) illustrates a different form of combination: allocation and scheduling are handled by complementary mathematical techniques linked through logic-based Benders decomposition. The [author's October 2005 revised manuscript, section 1](https://johnhooker.tepper.cmu.edu/planning2.pdf), also makes the interface between the methods significant: deductions from a scheduling subproblem must justify restrictions or bounds that remain valid for other allocations. A scheduler's timeout cannot serve as a proof that an allocation is impossible. A conflict involving tasks on one facility might exclude many allocations if the same contradiction applies to them; an exclusion inferred merely from a failed heuristic would risk removing feasible solutions. Results on the studied problems do not establish that a hybrid architecture will always outperform a simpler one.

## Verifying an answer without trusting the search cache

A useful verification boundary exists between the procedure that constructs an assignment and the procedure that checks it. For staffing, a verifier should read the original model and the proposed assignment, verify identifiers and completeness, check eligibility and coverage, examine overlap and working-time constraints, and recompute the objective.

Consider an incremental evaluator that moves a shift from A to B. Coverage is unchanged, but both employees' hours, preferences and neighbouring shifts may be affected. If its dependency index omits a condition that reads B's new assignment, the cached score can drift away from the score defined by the model.

A full recomputation using a separate path provides evidence against this failure. The result is not automatically independent merely because it is called a verifier: if both implementations share a mistaken interpretation of overtime, their agreement does not detect the semantic error. Small hand-calculated instances and deliberately corrupted assignments are useful additional checks.

Arithmetic needs the same care. Overflow in an integer penalty accumulator can invert the apparent ordering of solutions. Floating-point calculations require explicit error handling and tolerances. Lexicographic priorities require preserving the ordering of objective tuples. For instance, with objectives (shortage, preference penalty), the tuple (0, 100) is better than (1, 0) if shortage has absolute priority. A weighted sum with shortage weight 50 reverses that ordering. No such scalarization is safe without an adequate bound on the possible secondary variation.

A feasible assignment can usually be checked by evaluating the model on that assignment. The assertion that no better assignment exists is a different kind of claim. Cheung, Gleixner and Steffy's [Verifying Integer Programming Results (2017)](https://doi.org/10.1007/978-3-319-59250-3_13) motivated the [VIPR certificate format and checker](https://github.com/scipopt/vipr), which permit arithmetic verification of recorded derivations. The [SCIP exact-solving documentation](https://scipopt.org/doc-10.0.0/html/EXACT.php) identifies requirements for exact computation and proof logging, including circumstances in which a certificate must be completed before verification. A claim about an independently checked proof requires such evidence; checking the final assignment alone does not supply it.

## The evidence that survives a solver

There is a practical difference between saving a search log and saving a proof. A log may explain why a program chose a particular branch or when it stopped. A proof must justify the conclusion even to a reader who does not reproduce those decisions. In their [2017 conference paper, sections 2–5](https://desteffy.github.io/papers/VerifyingIPResults.pdf), Cheung, Gleixner and Steffy develop a certificate method based on exact arithmetic and successive mathematical deductions. The checker can establish whether the deductions support the result without having to implement the solver's search heuristics.

Consider a maintenance organization with three optional crews. Crew A can cover sites 1 and 3, B can cover sites 1 and 2, and C can cover sites 2 and 3. Each site needs at least one available crew during a planning period; assume that within this simplified model a crew can cover both of its sites. The decision is how many crews to activate, not how to schedule their visits. Let a, b and c denote binary activation decisions and minimize their sum.

```text
a + b >= 1    site 1
b + c >= 1    site 2
c + a >= 1    site 3
```

Allowing fractional activation gives a feasible point (1/2, 1/2, 1/2). Adding half of each of the three inequalities gives a + b + c >= 3/2. These two observations establish the optimum of the continuous relaxation. In the original problem the sum is integral, so the lower bound can be rounded upwards to 2. Activating A and B covers all three sites and attains 2. We have therefore established the optimum without needing to know how a search algorithm arrived at its assignment.

| Statement | Evidence required |
| --- | --- |
| Lower bound of 3/2 | Sum of three original inequalities with multiplier 1/2 |
| Lower bound of 2 | Previous deduction and integrality of the sum |
| Upper bound of 2 | Feasibility and objective of activation (1, 1, 0) |
| Optimum of 2 | Agreement between the verified bounds |

This proof is elementary, but its scope matters. If site 2 no longer requires coverage, A alone suffices. The old deduction may remain arithmetically flawless while being inapplicable to the amended model. If crews instead represent fractions of shared staffing capacity, rounding the sum is invalid. A certificate must identify its premises, including variable domains; storing just the final inequality strips away the very information needed for verification.

When branching is necessary, assumptions introduce another boundary. Suppose a search fixes one binary decision to zero and proves an objective bound in that branch. The bound cannot be applied to the full problem unless the complementary branch has been accounted for as well. The authors' certificate method explicitly tracks the conditions under which conclusions were obtained and removes branch assumptions through valid case analysis. This offers a useful principle for software design: a mathematical conclusion should carry its scope until a justified operation enlarges it.

The authors' computational study also makes clear that producing and storing evidence has a cost. Their comparison involves differences in the bounding algorithms as well as the work of recording deductions; the reported overhead cannot be assigned solely to file output. Proof reduction and compression address storage and checking costs, but neither an ordinary execution log nor a smaller compressed file is by itself evidence of a correct optimum. A service which promises checkable results must budget for proof generation, retention and checking separately from the time allowed to find an incumbent.

There is no requirement that every operational decision wait for this degree of mathematical assurance. A verified feasible maintenance plan can be executed before the proof of optimality is ready, if the responsible institution accepts that uncertainty. Conversely, when a result is used to justify a change in required resources, the difference between a claimed bound and an independently supported bound can be decisive. The important architectural choice is to preserve the distinction so that an application cannot silently promote one form of evidence into another.

## Infeasibility is information, not an empty schedule

An infeasible model can be operationally more revealing than an expensive feasible one. If only A is eligible for the two overlapping shifts, the coverage requirements and the prohibition on overlapping assignments cannot all be satisfied. This is not a reason to conceal the contradiction by returning an empty plan.

To see the structure of the contradiction, represent the simplified model using two binary variables, x1 and x2, for A's participation. The relevant constraints are x1 = 1, x2 = 1 and x1 + x2 <= 1. Every pair is satisfiable; all three together are not. Removing any one constraint restores feasibility.

This is a small example of an irreducible inconsistent subsystem. As the [Gurobi IIS documentation](https://docs.gurobi.com/projects/optimizer/en/current/reference/c/solving.html) makes clear, irreducibility does not imply minimum cardinality. A large model may contain several different conflicts. A bounded diagnostic algorithm may also stop before establishing irreducibility. A useful result identifies the actual strength of the diagnostic rather than treating every reported conflict as a complete explanation of the model.

There is a further distinction between explanation and authorization. Discovering that a rest constraint contributes to a conflict does not authorize an application to relax it. The organization may have other responses: obtain another employee, change demand, reschedule work, or acknowledge an inability to provide the planned service. The diagnostic informs that decision; it does not replace it.

## Evaluating a result-producing system

A reference model with known optima can reveal incorrect bounds, invalid assignments and inconsistent statuses. It cannot establish performance on operational workloads. Evaluation needs multiple complementary questions: does the result respect the model, how quickly does a verified incumbent appear, how does the objective improve, and how much uncertainty remains when the budget is exhausted?

Gleixner and colleagues' [MIPLIB 2017 study](https://doi.org/10.1007/s12532-020-00194-3) describes the systematic selection of a mixed-integer benchmark collection from a substantially larger candidate pool. Its methodological significance is that representativeness is itself a problem requiring explicit decisions. A collection dominated by instances favourable to a particular formulation may provide little evidence about other structures.

For an operational planning system, test instances should vary not only in size but also in tightness of eligibility, resource scarcity, density of conflicts and the distribution of objective penalties. An easy assignment with many interchangeable employees may have a much larger nominal variable count than a smaller but tightly constrained instance while remaining easier to solve.

Reproducibility requires recording model versions, random seeds when applicable, solver configurations, hardware, work and time limits, and the criteria for accepting results. A comparison based only on final scores excludes failures to return an incumbent; a comparison based only on execution time can reward an algorithm for abandoning a difficult instance without useful evidence.

The two-shift examples are reproducible with the existing [reference checks](https://github.com/ilstarno/ilstarno.github.io/blob/main/examples/reference_checks.py). They establish arithmetic and finite-model properties, not performance or coverage of an industrial engine. Small exact checks are a useful foundation precisely because their claims are narrower than a benchmark.

Ultimately an optimization result is a piece of evidence presented to an institution making a decision. Its most important qualities are not captured by a single score: it must identify the problem answered, demonstrate what is feasible, distinguish established conclusions from unresolved questions, and preserve enough context for the result to be challenged or repeated. The search algorithm is indispensable, but the contract is what makes its work accountable.

Related: [Orchestrata](/projects/orchestrata/) and [Planning is more than finding a route](/blog/orchestrata-retrospective/).
