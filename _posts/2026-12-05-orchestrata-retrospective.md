---
layout: post
title: "Planning is more than finding a route"
description: "A retrospective on operational planning and the ideas behind Orchestrata."
archive_order: 11
---

A map can make a planning problem look deceptively simple. A line connects a warehouse to a customer, a vehicle moves along that line, and the shortest path seems to provide a natural definition of success. Yet the operational decision takes place before the vehicle begins moving. Someone has to decide which vehicle can carry the shipment, when it should arrive, whether the driver has time to complete the work, and what happens to the remaining deliveries when one of those assumptions changes.

The distinction between finding a path and making a plan is the reason for Orchestrata. Routing is one application of a larger class of problems: choosing a collection of decisions whose consequences must be evaluated together. In a hospital, the corresponding decisions concern rooms, equipment and personnel. In a contact centre, they concern the people available to answer a particular kind of request. In a warehouse, they concern the location and timing of work. The institutions are different; the mathematical structure can sometimes be shared.

That qualification matters. Reusable software should preserve the distinctions between these institutions instead of forcing their policies into a universal numerical score. An engine can provide mechanisms for representing choices and checking their consequences. It cannot determine, merely by calculating, which operational commitments an institution is entitled to abandon.

## From geographical distance to a system of decisions

The mathematical history of vehicle routing illustrates how much is hidden in the apparent simplicity of a map. In their 1959 paper [The Truck Dispatching Problem](https://doi.org/10.1287/mnsc.6.1.80), George Dantzig and John Ramser considered the distribution of fuel from a terminal to service stations. They treated the distances between locations as given, incorporated demand and vehicle capacity, and sought a reduction in the total distance travelled. Their procedure aimed at a near-optimal solution and was illustrated with trial calculations rather than a reported operational deployment.

The distinction between their question and that of computing a shortest path is fundamental. A shortest-path calculation can answer how a vehicle should travel between two specified locations. A dispatching problem must first decide which locations the vehicle will visit and which other vehicle will serve the remaining demand. The decisions are interdependent because a vehicle assigned to one task has less capacity to perform another.

Consider three jobs, each requiring one worker, and three workers, each with capacity for one job. The following table is a hypothetical eligibility matrix, not an observation of an actual workforce.

| Job | Worker A | Worker B | Worker C |
| --- | --- | --- | --- |
| 1 | Eligible | Eligible | — |
| 2 | Eligible | — | — |
| 3 | — | Eligible | Eligible |

Assigning job 1 to worker A appears reasonable when the job is examined independently. It immediately makes job 2 impossible to assign under the current decisions. Moving job 1 to B makes A available for job 2, and C can complete job 3. All three jobs can be served.

Nothing in this example requires prediction, machine learning or a geographical map. The difficulty arises from a relationship between choices. In the mathematical language of bipartite matching, a set of jobs can be assigned only if its neighbourhood contains enough distinct workers. A collection of individually plausible decisions can violate that condition.

The capacity version of this problem is represented in the public engine by the capacity-matching module. That narrower structure deserves its own algorithm rather than treating every possible assignment as a candidate for general-purpose enumeration. The distinction between a specialized solver and a reusable modelling interface is not a contradiction: a useful interface can expose the structure that makes a specialized method applicable.

## When the delivery date is a decision

The final section of Dantzig and Ramser's [original paper, page 91](https://fenix.iseg.ulisboa.pt/downloadFile/281608120768830/DAntzig_Ramser%20MS%281959%29%20The%20Truck%20Dispaching%20Problem.pdf#page=13), contains a departure from the problem they had just solved. Rather than treating every requested quantity as an indivisible order, they consider varying delivery quantities and using the avoidance of stock depletion as the operating requirement. They also recognize that irregular consumption and the burden of additional unloading complicate such an arrangement. The later literature on inventory routing, surveyed by [Coelho, Cordeau and Laporte in 2014](https://doi.org/10.1287/trsc.2013.0472), treats replenishment, visit timing and routing as coupled decisions.

The distinction changes the meaning of a request. A quantity required for consumption on Thursday is not necessarily a quantity that must be transported on Thursday. To bring the delivery forward, however, the supplier needs to know that the recipient has enough storage and has authorized early receipt. A route planner given only a list of daily orders has neither the information nor the authority to make that change.

Consider two stations on the same straight road, six and ten kilometres from the depot. Each starts with no stock, consumes three units per day and can hold six units. Deliveries precede consumption. One truck can carry ten units per trip and make one round trip per day. Over two days, twelve units must be delivered in total; no stock is required beyond the second day.

| Delivery policy | Day 1: near, far | Day 2: near, far | Total distance |
| --- | --- | --- | ---: |
| Deliver exactly daily consumption | 3, 3 | 3, 3 | 40 km |
| Replenish the nearer station early | 6, 3 | 0, 3 | 40 km |
| Replenish the farther station early | 3, 6 | 3, 0 | 32 km |

Every plan in the table satisfies the same consumption, truck capacity and storage conditions. The third carries three units of the second day's demand on the first journey. Since the truck must pass the nearer station to reach the farther one, the subsequent journey can be shorter. Both locations must be visited on the first day, requiring at least twenty kilometres, and the truck cannot carry the whole two-day demand in that trip. The shortest possible second journey is twelve kilometres. The third plan attains this lower bound.

The eight-kilometre difference is a consequence of changing the permitted delivery dates, not improving a route through a fixed set of stops. These distances are calculated for the stated example; they are not field observations or estimates of typical savings.

A model that allows early replenishment must also account for the inventory remaining after each day's consumption. It must distinguish between space available when the truck arrives and space expected to become available later. If the farther station consumes more than anticipated, its six units may no longer suffice for two days. A new visit might be required. Repeatedly solving a deterministic two-day model does not, by itself, provide protection against that uncertainty.

There is an institutional question beneath the mathematics. Early delivery transfers part of the responsibility for holding goods from the transport operation to the recipient. The route may be shorter while storage pressure, handling requirements or exposure to spoilage increases elsewhere. A model that measures only travel distance cannot settle whether the transfer is desirable. Nor should a solver silently infer that an order can be rescheduled just because doing so yields a better numerical result.

This example describes a broader problem than the bounded pickup-and-delivery constructor discussed later in this essay. It does not establish inventory-routing support in the current engine. Rather, it shows why deciding which variables belong in a model can be more consequential than choosing the algorithm that searches it.

## Two different meanings of serving as much demand as possible

The three-job example above asks how many jobs can be assigned. That is an important question when a service has more requests than available capacity. But maximizing the number of assignments and minimizing the consequences of leaving requests unserved are not necessarily the same problem.

Consider a small batch of service requests. Worker A can carry out an urgent inspection, and worker B can carry out a routine visit. Each has capacity for one job. The inspection has a service cost of two units and an omission cost of twenty; the routine visit has a service cost of seven and an omission cost of three. These are hypothetical units of operational preference, not monetary amounts or measured outcomes.

| Plan | Jobs served | Service cost | Omission cost | Combined cost |
| --- | ---: | ---: | ---: | ---: |
| Both jobs | 2 | 9 | 0 | 9 |
| Inspection only | 1 | 2 | 3 | 5 |
| Routine visit only | 1 | 7 | 20 | 27 |
| Neither | 0 | 0 | 23 | 23 |

A policy that first maximizes coverage selects the first plan. A policy that minimizes the sum of service and omission costs selects the second. Both satisfy the eligibility and capacity constraints. The second leaves a job unassigned even though a qualified worker has spare capacity. This is a consequence of the objective, not an error in the allocation.

The engine makes this distinction explicit in two related implementations. Its [weighted capacity matcher](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/capacity_matching/weighted/solve.rs) builds a directed network in which each job supplies at most one unit of flow, eligible job-to-worker edges carry the stated service costs, and worker-to-sink edges impose count capacities. It augments the flow until no additional assignment can be made. The stated objective is maximum cardinality followed by minimum service cost among those maximum-cardinality assignments.

The [penalized matcher](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/capacity_matching/weighted/penalized/solve.rs) introduces an additional edge directly from each job to the sink, carrying the cost of not serving that job. Every job can therefore contribute one unit of flow, either through an eligible worker or through its omission edge. The objective becomes minimizing combined cost. There is no secondary rule that prefers greater coverage when combined costs are equal.

Both implementations share a [residual network](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/capacity_matching/weighted/network.rs) that records reverse edges with the opposite cost. An augmentation can undo an earlier allocation as part of finding a better one. This is why a successive shortest-path method is not merely a greedy policy that commits permanently to the cheapest visible assignment. The implementation maintains node potentials for its shortest-path calculations.

The distinction has consequences for the application interface. A dispatcher must know whether leaving work unassigned is an authorized option or a last resort when the available resources cannot serve every request. A penalty is a representation of an operational judgment, not evidence that the judgment is appropriate. In the example, raising the routine omission cost above seven makes serving it preferable; setting it to seven makes the two plans equally costly under the combined objective. If an inspection must occur regardless of relative cost, the application should enforce that requirement rather than relying on a large but finite penalty.

The two matchers are deliberately narrower than general scheduling: their capacities count independent unit-demand jobs, not working hours, and neither represents overlapping appointments or travel between visits. Two tasks that fit a worker's count capacity can still be impossible to perform in the same afternoon. A contact-centre application may find count-based allocation useful for a small batch of requests; a shift scheduler needs a different representation of time, continuity and skill coverage.

An important part of the contract is therefore not only the returned assignment but the objective that produced it, the meaning of capacity and the policy governing omitted work. The [weighted assignment result](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/capacity_matching/weighted/assignment.rs) reports assigned count and service cost; the [penalized result](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/capacity_matching/weighted/penalized/assignment.rs) separately reports service, omission and combined cost. Preserving that distinction at the application boundary allows an operator to ask a more useful question than whether the solver succeeded: what exactly did the chosen policy ask it to achieve?

## The model is an interpretation of the operation

An operational model is more than a collection of data. Its variables and domains identify the choices that the planner is authorized to make. Its constraints identify the relationships that must hold between those choices. Its objective describes how one acceptable result is preferred to another.

A worker's identifier, for example, is not a numerical measure of skill. It is a member of a domain representing alternatives. If an employee cannot perform a particular job, the corresponding choice should ordinarily be absent from that domain or excluded by a mandatory condition. Assigning the employee a low preference score would express a different policy: that the assignment is permitted but undesirable.

It is tempting to turn all constraints into weighted penalties. This makes a broad range of problems appear to have the same mathematical form, but it also introduces a question of authority. A sufficiently large preference for completing deliveries should not automatically make a prohibited assignment acceptable. A legal restriction or a physical capacity does not become optional because many customers would benefit from violating it.

There are circumstances in which an institution explicitly authorizes a departure from an ordinary target. A hospital may have a normal staffing preference and a separately authorized emergency staffing policy. Those are different sets of admissible decisions, not simply two values of an opaque penalty. A result should identify which policy it satisfies.

The public Orchestrata engine represents integer-valued variables and includes rules for distinct assignments, precedence, non-overlapping intervals, resource capacity, counts of particular values and preferences. Its [solution verifier](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/solution_validation.rs) distinguishes mandatory rules from preference penalties and checks domain membership before evaluating the assignment. These are concrete modelling mechanisms, rather than claims that every regulation or every hospital policy is already encoded.

One of the challenges of reusable optimization is to resist the temptation to make the mathematical model appear more comprehensive than it is. A rule for preventing overlapping reservations is a useful building block for scheduling a room. It does not establish that the room is clinically appropriate, that cleaning has been completed or that a qualified team is available. The application constructing the model remains responsible for representing those conditions.

## Feasibility is not an inferior form of optimality

For a planner, the first question is whether a proposed assignment can be used. For a mathematician, a further question is whether any better admissible assignment exists. The distinction becomes especially important when a result must be produced within a limited amount of computation.

The finite-domain search problem grows by multiplication. If ten independent variables each have three allowed values, the Cartesian product contains 59,049 assignments. With twenty such variables it contains 3,486,784,401. These counts describe the unconstrained product, not the number of feasible solutions and not a measured runtime. Constraints can substantially reduce the search, and algorithms can exploit that reduction. They can also create complicated interactions that make it difficult to establish which choices can be discarded.

A general-purpose solver cannot promise a useful proof of optimality for every large input within an arbitrary deadline. Some classes of models admit efficient exact algorithms, whereas more expressive combinations can contain computationally difficult problems. Treating all of them as interchangeable is as misleading as describing every database query by the number of records in the database.

The engine's [reference solver](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/reference_solver.rs) takes an explicit approach. It validates the model, computes the size of the finite product using checked multiplication, and rejects a request if that product exceeds the evaluation allowance. If it accepts the request, it enumerates the product in declared order. The result is the best feasible assignment found by exhaustive enumeration, or an indication that no feasible assignment exists. A returned solution is also passed through verification.

This makes the reference solver particularly useful for small models, tests and comparisons with other methods. It does not imply that exhaustive search is an appropriate execution strategy for large operations. Its value is partly that the meaning of its result is unambiguous.

The [bounded local search implementation](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/local_search.rs) takes a different approach. It begins with the first value of each domain, examines single-variable replacements, and accepts strictly improving moves. Hard violations are ranked before soft penalties. Each accepted move restarts the scan; the search stops at the evaluation allowance or when the neighbourhood is exhausted. If the final assignment is feasible, the verifier is invoked before it is returned.

The important point is what follows from such an outcome and what does not. An exhausted neighbourhood establishes that the chosen move operator cannot improve the current assignment. It does not establish that no better assignment exists elsewhere. If the search stops without a feasible assignment, that is not a proof of infeasibility. The distinction is not unique to this project: the [documented CP-SAT status contract](https://developers.google.com/optimization/cp/cp_solver/) similarly separates feasible, optimal, infeasible and unknown results.

<figure class="technical-figure">
  <img src="/assets/diagrams/orchestrata-retrospective.svg" alt="Four stages: operational model, constraints and cost, search, and result verification" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. The model and verification stages are distinct from the search procedure.</figcaption>
</figure>

## Why a different search move can change the result

The separation is easier to understand through a small example. Suppose two overlapping jobs must be assigned to different workers. Both workers can perform both jobs. The preferred worker for job 1 is B, and the preferred worker for job 2 is A. Penalize each missed preference by one unit.

| Assignment (job 1, job 2) | Hard condition | Preference penalty |
| --- | --- | ---: |
| A, A | Violated | 1 |
| A, B | Satisfied | 2 |
| B, A | Satisfied | 0 |
| B, B | Violated | 1 |

Starting at A, B, a search that changes one variable at a time can reach only A, A or B, B on its first step. Both introduce a hard violation. If hard feasibility takes priority over preferences, neither is an improvement. The search may stop at a feasible assignment with a penalty of two even though a better solution exists.

Allowing a simultaneous swap creates a direct transition to B, A. The objective has not changed. The definition of a permissible assignment has not changed. The only change is the set of candidate moves the search can examine.

This four-state calculation is an analytical example of neighbourhood design, not a benchmark of the engine. It explains why a planning architecture needs to distinguish the domain model, the move operators and the result contract. A search can be correct about the properties of the assignment it returns while remaining deliberately incomplete as a method for exploring alternatives.

There is a practical reason to maintain a simple exhaustive reference alongside more scalable techniques. A small instance with a known optimum can reveal weaknesses in a search policy without requiring a real operational failure. The larger algorithm can be compared against that reference on a family of instances. The comparison should identify which property is being checked: feasibility, the value of the best solution, the quality of an approximation, the reproducibility of a result or the computation required to obtain it.

## The cost of changing a plan

Operational optimization rarely takes place in an empty system. A schedule has usually been published, workers have made arrangements, and customers may already have been informed about arrival times. The previous plan is part of the current state of the operation.

Suppose a route can be shortened by five minutes by reassigning four deliveries, while another alternative saves three minutes and changes only one. If the model minimizes travel time alone, the first alternative is preferred. If each reassignment carries a substantial coordination cost, the second may be preferable. Neither choice is universally correct. The institution must decide whether, and how, to express the disruption in the objective.

A particularly important distinction is between a decision forced by a change in admissibility and one selected as part of a broader rearrangement. If a driver becomes unavailable, the previous assignment to that driver must change. The other deliveries on the route may need to move as well, but their individual changes are not necessarily forced in the same sense. It would be misleading to assign all of them the explanation that the original driver became unavailable without examining the dependencies.

Orchestrata's [plan comparison function](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/compare_solutions.rs) provides a narrower and more defensible form of explanation. It verifies each plan against its respective model, requires corresponding variables to have the same identities and order, and identifies changes in assigned values. When the previous value is no longer in the updated domain, it records that fact. When the previous value remains eligible, the function does not claim to have established the reason for the change. The caller must preserve the meaning of the numerical values across revisions.

That last limitation is not a defect in the idea of explanation. It is an important boundary. A change log is evidence of what changed. A domain-membership check can establish that an earlier choice is no longer eligible. A causal explanation of the complete reorganization can require a counterfactual solve: fix the old assignment, keep the updated conditions, and determine whether the other requirements can still be met. Even then, the conclusion depends on the quality of the search and the model.

The distinction should shape how a planning application communicates results. A planner who sees that an earlier assignment is prohibited has a different decision to make from one who sees that the earlier assignment is still permitted but produces an inferior score. Explaining both as an unspecified improvement hides precisely the information needed for intervention.

## The operational limits of a travel model

The routing problem introduces another layer of uncertainty: travel times are observations or estimates about the world, not properties of an abstract graph that remain permanently correct.

The engine's [documented routing constructor](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/README.md) uses a caller-provided static travel-time function. It attempts pickup and delivery insertion for bounded instances, with documented limits of sixteen couriers, thirty-two shipments and twenty thousand candidate insertions. It does not obtain traffic data or calculate street routes. The result can contain assigned routes and unassigned shipments, together with a stop reason. Neither an unassigned shipment nor a completed insertion pass is, on its own, a proof about the global routing problem.

These boundaries are significant. A logistics system must distinguish a missing travel-time estimate from a physically impossible journey. It must determine whether a late arrival is prohibited or permitted under an exceptional policy. It must also account for the fact that the time needed for a particular journey can change with departure time and external conditions.

A static input can be entirely suitable for a particular planning horizon. It is less suitable if the intended decision depends on rapidly changing traffic. A reusable routing component should therefore make its assumptions explicit so that a caller can decide when the model must be rebuilt or when another method is required.

Planning under uncertainty does not necessarily require adding more constraints. It may require evaluating a plan under different plausible conditions and identifying which commitments remain achievable. A schedule that uses every available minute under a single travel-time estimate can be fragile. Reserving time for contingencies can make it less efficient according to the nominal objective while increasing its operational usefulness. The appropriate margin depends on the consequence of failure, not on the preferences of the optimization algorithm.

## What belongs inside an engine

The engine is an [Apache-2.0 licensed Rust library](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/LICENSE). Its [public interface](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/crates/solver/src/lib.rs) exposes validation, scoring, incremental scoring, reference enumeration, bounded search, verification and solution comparison, alongside routing and capacity-matching modules. Its [workspace](https://github.com/ilstarno/orchestrata-engine/blob/cdb2a8d2f321e912d3a88697630d84f15b488a42/Cargo.toml) also includes an FFI crate and recipe-related crates. The README describes bindings for C#, Java, Python, Node.js, PHP and Go.

Those boundaries support an architectural distinction between a mathematical library and the application operating it. An application may receive records from a scheduling system, convert dates and units, resolve identities, determine the policy in force and submit a model. After a solve, it still needs to check whether the input remains current and whether the decisions can be applied to the operation. A library does not make the surrounding transaction safe merely by returning a valid solution.

Consider a planner that receives an assignment at the same moment that a resource becomes unavailable. The result can be mathematically valid for the submitted model and operationally invalid for the new state. Publishing it without checking the version of the input creates a problem that no improvement to the mathematical search can resolve. The application must decide whether to reject the result, revalidate it against updated conditions or request a new solve.

The same separation applies to performance. An evaluation count describes a property of a search procedure; it is not a duration. The time required for each evaluation depends on the model, its representation, the implementation and the execution environment. A reproducible performance claim would identify those conditions, provide the result quality and report whether feasibility was independently checked. Counting supported rule types or demonstrating that an API accepts an input does not establish performance for a specific operational workload.

## A decision that someone can examine

The ambition behind Orchestrata is not to turn every decision into a route, nor to replace operational judgement with a score. It is to make the parts of a decision that can be expressed computationally reusable, while preserving enough information for someone to examine the result.

That requires a disciplined distinction between what is mandatory and what is preferred, between a candidate and a verified assignment, between a feasible plan and a proof of optimality, and between a recorded change and an established explanation. It also means choosing specialized methods when the structure of a problem warrants them instead of assuming that generality is itself a measure of quality.

A successful planning system should make the consequences of a policy visible. If an institution changes a working-hours rule, it should be possible to identify the resulting constraints and see how the assignments differ. If a plan cannot satisfy demand, the institution should be able to distinguish a demonstrated shortage from a search that simply ran out of time. If the previous plan remains valid, the value of changing it should be assessed against the disruption that change introduces.

The most interesting part of planning is therefore not the route drawn at the end. It is the relationship between the decision, the assumptions under which it was made, and the evidence that allows another person to question it.

[Orchestrata website](https://ilstarno.github.io/Orchestrata/) · [Engine repository](https://github.com/ilstarno/orchestrata-engine) · [A result contract for constraint optimization](/blog/constraint-solver-results/)
