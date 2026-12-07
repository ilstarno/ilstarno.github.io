---
layout: post
title: "Local search on directed tour representations"
description: "An analysis of the 2020 RouteSolver implementation and its move evaluation."
archive_order: 5
project_year: 2020
---

A route is usually displayed as a sequence of places. For a local search algorithm, however, the sequence itself is not necessarily the most convenient representation. The operations that dominate the search are changes to relationships between places: removing a visit, inserting it elsewhere, or reversing a section of a tour. The useful data structure is one that makes those changes inexpensive without losing the ability to establish that the result is still a valid route.

The 2020 C# RouteSolver implementation provides a compact example of this design choice. Its predecessor and successor arrays make relocation a constant-size modification; its treatment of directed distances makes segment reversal more interesting. The implementation also exposes several distinctions that matter when a routing algorithm is taken beyond a closed mathematical model: fast evaluation versus feasible execution, local improvement versus a proof of optimality, and a search budget versus a guarantee about elapsed time.

## The problem being solved

The solver accepts a matrix of distances and seeks a short closed tour visiting each vertex once. For a matrix d and a tour whose successor function is s, the objective is the sum of d(v,s(v)) over all vertices v. This is a version of the travelling salesman problem. The matrix need not be symmetric; travelling from a to b can have a different cost from travelling from b to a.

The closed-tour assumption is substantive. It requires returning to the starting point, does not distinguish a depot from other vertices mathematically, and gives every vertex exactly one visit. A delivery operation with several vehicles, capacities, appointment times or pickup-before-delivery requirements is a different optimization problem. It may use a tour algorithm as a component, but an inexpensive tour is not automatically an executable delivery plan.

Local search has a long history in this setting. [Croes's 1958 paper](https://doi.org/10.1287/opre.6.6.791) describes an improvement method intended to be applicable to both symmetric and asymmetric cases and capable of being interrupted. That historical connection is useful because it places this implementation in a family of methods whose practical purpose is to improve a solution without systematically enumerating every possibility.

The source examined here is the C# implementation in the [RouteSolver repository](https://github.com/ilstarno/RouteSolver/tree/e761feac8d7abc17f2bb8af443b10abd96216359/DotNet%20-%20RouteSolver/RouteSolver/Solver). The analysis concerns the archived implementation, not a claim about the performance of a later routing engine.

## A tour as a pair of functions

The graph stores a jagged array of double-precision numbers. Each row contains the outgoing costs from one vertex. A Way contains two integer arrays, From and To, and a cached objective L. For a valid tour the two arrays are inverse permutations. If To[a] equals b, From[b] must equal a.

This condition is necessary but insufficient. Consider four vertices with successor array [1,0,3,2]. The corresponding predecessor array is identical. Every vertex has a predecessor and a successor, but there are two disjoint cycles. The representation satisfies the inverse relation without representing the required closed tour.

A complete validator must therefore start at one vertex, follow successors, and check that every vertex is encountered exactly once before returning to the start. It must check index bounds before following an edge. The inverse relationship should be tested independently, along with the cached objective. This is an example of a more general distinction between local data consistency and a global structural invariant.

The representation has a storage cost worth quantifying. Two Int32 arrays require eight bytes per vertex in element payload. The dense distance matrix, by contrast, requires eight bytes per ordered vertex pair. For 10,000 vertices the two tour arrays occupy 80,000 bytes of element payload, while the matrix contains 100 million doubles, or 800 MB in decimal units. Jagged-array headers, row references and allocation overhead are additional.

This imbalance explains why reducing the memory footprint of a tour is unlikely to resolve the largest storage problem in a dense implementation. The matrix provides constant-time access to any edge, but its construction and storage are quadratic. An alternative that computes costs on demand would exchange some of that storage requirement for computation and potentially introduce latency or variability. A sparse candidate structure could reduce the search space, at the cost of excluding some otherwise possible moves.

## Relocation: changing three relationships

Suppose a visit j lies between a and b. Another visit i is followed by c. Remove j and insert it immediately after i. Three directed edges disappear and three take their place.

```text
removed: a→j, j→b, i→c
added:   a→b, i→j, j→c

delta = d(a,b) - d(a,j) - d(j,b)
      + d(i,j) + d(j,c) - d(i,c)
```

The formula assumes a valid tour and a nondegenerate move. Inserting a vertex after its current predecessor does not change the tour; inserting it after itself is not meaningful. The implementation avoids these cases by beginning its candidate scan two successors beyond the insertion point and stopping when it returns to that point.

<figure class="technical-figure">
  <img src="/assets/diagrams/routesolver-local-search.svg" alt="Relocation of vertex j from between a and b to between i and c" width="720" height="210" loading="lazy">
  <figcaption>Figure 1. Three old directed edges are replaced by three new edges; the remaining tour is unchanged.</figcaption>
</figure>

The removal contribution depends only on the vertex being moved and its current neighbours. Optimize computes this contribution once per vertex before scanning insertion positions. For a fixed insertion point, the cost of removing the existing outgoing edge is also reusable. The remaining candidate evaluation consists of matrix lookups and additions.

There are n−2 candidate vertices for each insertion point when n is at least three. This gives n(n−2) directed relocation candidates in a complete unsuccessful scan. Some candidates describe the same resulting tour. The quadratic scan is not a quadratic cost for an individual move: its objective evaluation and the accepted array mutation both require constant work.

The distinction matters because a first-improvement algorithm can return early. Its observed number of candidate evaluations depends on the starting tour, the cost matrix and the ordering of vertices. The worst-case cost of an unsuccessful pass is informative, but it is not the elapsed time of every call.

For a concrete example, number a,j,b,i,c as 0,1,2,3,4. The initial tour is 0→1→2→3→4→0. Relocating vertex 1 after vertex 3 produces 0→2→3→1→4→0.

<figure class="technical-figure">
  <img src="/assets/diagrams/routesolver-array-trace.svg" alt="Predecessor and successor arrays before and after moving vertex 1 after vertex 3" width="720" height="265" loading="lazy">
  <figcaption>Figure 2. Exactly six entries change across the two arrays in this example.</figcaption>
</figure>

If d(0,1)=4, d(1,2)=6, d(0,2)=5, d(3,4)=3, d(3,1)=2 and d(1,4)=3, removal contributes −5 and insertion contributes +2. The combined change is −3. With unchanged edges d(2,3)=7 and d(4,0)=8, the objective falls from 28 to 25. These are constructed numerical inputs.

The reason the update preserves connectivity is that it cuts out one vertex and reconnects its former neighbours before inserting it into another edge of the same cycle. The array assignments are not six independent edits: together they implement that graph operation. A reader observing the state halfway through the mutation could see inconsistent inverse links. If a future implementation exposes routes to concurrent readers, publishing a complete new state or synchronizing the operation is necessary; the public arrays in the historical class are not a concurrency contract.

## Reversal: why the direction of a road matters

Consider a tour section i→u→…→j→v. A reversal reconnects i to j and u to v, reversing the order and direction of the internal edges from u through j. If distances are symmetric, the internal edges have the same total cost before and after. The objective difference consists only of the two boundary edges removed and the two added.

That simplification does not apply to directed travel. A one-way street network or directional journey estimate can give quite different values to the two directions. For the segment 1→2→3, let the forward edge costs be 2 and 3 and the reverse costs 8 and 7. The internal reversal alone adds 10 units, independently of the boundary edges.

The directed delta is the boundary change plus the sum of reverse-minus-forward costs over all internal edges.

```text
boundary = d(i,j) + d(u,v) - d(i,u) - d(j,v)
internal = sum(d(next,current) - d(current,next))
delta = boundary + internal
```

The ImproveCross method accumulates the internal contribution as the candidate endpoint advances. For a fixed i, moving j one step farther adds exactly one reverse-minus-forward term. This turns what might otherwise be a repeated linear scan of a segment into a constant amount of additional work per candidate.

For n vertices, the method examines n(n−3) directed endpoint combinations in a complete pass when n is at least four. The exclusion of the endpoint whose successor is i avoids reversing all but the starting vertex. In an asymmetric problem, reversing the orientation of the entire tour may itself change the objective; that move is not included in this particular reversal scan.

The accepted reversal has a different cost from its evaluation. Every internal successor must become the former predecessor, and the inverse links must be adjusted. Consequently the mutation takes time proportional to the number of vertices in the reversed segment. An implementation that reports only the speed of evaluating a candidate may overlook the work of actually accepting it.

This distinction between objective evaluation and state transformation appears throughout optimization. Maintaining cumulative information can make the cost of proposing an action independent of the size of the changed region without making the action itself constant-time.

## An exact counterexample to local optimality

LocalOptimize performs relocation improvements until none is found, attempts a reversal, and repeats if that reversal succeeds. The method stops when neither of these neighbourhoods yields an improvement greater than its tolerance. That conclusion concerns the neighbourhoods inspected, not the set of all possible tours.

Consider this deliberately constructed directed matrix:

| From / to | 0 | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 1 | 14 | 3 | 13 |
| 1 | 3 | 0 | 1 | 11 | 15 |
| 2 | 4 | 2 | 0 | 3 | 5 |
| 3 | 5 | 1 | 10 | 0 | 14 |
| 4 | 19 | 16 | 9 | 16 | 0 |

The tour 0→4→2→3→1→0 has cost 29. None of the fifteen relocation candidates or ten reversal candidates considered by the two scans has a negative delta. There are equal-cost alternatives, but the implementation accepts only strict improvements exceeding its tolerance. It therefore has no move to accept from this particular state.

Yet the tour 0→1→2→4→3→0 costs 28. Fixing vertex zero removes rotational duplicates, leaving 24 directed cycles. Exhaustive evaluation establishes that 28 is the minimum among them.

| Evidence | Value |
| --- | ---: |
| Local tour objective | 29 |
| Smallest candidate delta | 0 |
| Exact optimum | 28 |
| Absolute difference | 1 |

The example is not an assertion that this matrix represents a road network satisfying a triangle inequality, nor a report of the solver's behavior on customer data. Its purpose is narrower: to establish a failure of the inference from no improving move to global optimality for the actual neighbourhood definitions.

One possible response is to admit neutral moves, but this can introduce cycles in the search unless repetition is managed. Another is to admit a larger neighbourhood, which raises the cost of a complete scan. A third is to restart from different tours. There is no universally preferable choice independent of the time budget and required evidence about solution quality.

## The restart policy and what its parameter means

Solve generates a tour, improves it locally, and retains a clone when the objective improves on the incumbent. It resets a counter after each improvement. Otherwise it increments the counter. The loop is controlled by the number of consecutive failures to improve, not by the total number of restarts.

For example, with a limit of three, a sequence of restart outcomes of improvement, failure, failure, improvement, failure, failure, failure terminates after seven attempts. The first two failures no longer count once a better incumbent appears. The argument is therefore a patience parameter, not a deterministic bound on work. A fixed elapsed-time deadline, cancellation, or a global evaluation budget would express a different requirement.

The initial tour generator is another place where the implementation deserves close reading. Random selects an integer modulo the number of positions remaining including the current vertex, marks that vertex as used, then scans the unused successors. For the first step of a five-vertex tour, the residues zero and one both select the first unused vertex, while the remaining three residues each select a different unused vertex. Even with uniformly distributed residues, the selection is not uniform over the four possible successors. The modulo operation can introduce an additional bias. A uniform permutation generator would instead sample directly from the actual remaining set.

This does not prove that the heuristic always returns a poor result. It means that its restart distribution should not be described as uniformly sampling directed cycles. Moreover, the public Solve method constructs its own Random instance; it does not provide an explicit seed argument.

There is a second issue in the unused RandomChange method. The condition r.Next() % 1 == 0 is always true. Its alternative successor-exchange branch is therefore unreachable. Solve does not call this method, so the observation does not establish a defect in the main search path.

## Numerical and structural boundaries

The implementation uses double-precision arithmetic and an absolute improvement threshold of 10⁻¹⁰. The numerical meaning of that threshold depends on the units and scale of the input. Converting a matrix expressed in kilometres into metres multiplies the objective and every exact delta by one thousand without changing the mathematical optimum. A fixed threshold may nevertheless change which tiny improvements the implementation accepts.

Incremental addition also allows rounding error to accumulate in L. The source contains a full recomputation method, but Solve clones an improved candidate before calling that method on the working tour. The recalculation therefore does not independently certify the objective cached in the retained clone. A verifier should recompute that value on the returned structure, using a documented tolerance or exact arithmetic where the input permits it.

Graph initializes absent edges to the finite sentinel 10⁵⁰. DirectWay then copies supplied matrix entries. A large penalty is not the same thing as a forbidden edge: a structurally valid tour containing such an edge can still fail the intended operational feasibility test. The input contract should separately identify unavailable arcs, nonfinite values, dimensions and the admissible objective range. Solve initializes its incumbent threshold to the same finite number; if no candidate is below it, the method can return null. That is not a proof that the problem has no feasible solution.

These concerns are not reasons to abandon incremental search. They identify the assumptions that allow it to be used safely. A small representation with explicit invariants can be easier to verify than a larger one whose internal consistency is implicit.

## Independent verification

For five vertices, direct enumeration is inexpensive enough to serve as a reference. For larger problems the number of directed cycles with one fixed vertex grows as (n−1) factorial. At ten vertices there are 362,880 cycles; at twenty, more than 10¹⁷. Exact enumeration quickly ceases to be a useful general solution.

Dynamic programming offers a different trade-off. [Held and Karp's 1962 paper](https://doi.org/10.1137/0110015), following their [1961 conference account](https://doi.org/10.1145/800029.808532), considers sequencing problems through recursive subproblems. For the tour problem, a state can identify the set of visited vertices and the final vertex; extending such a state by one vertex avoids re-evaluating all orderings that lead to the same state. The conventional subset formulation still requires exponential storage and time, but it can extend the range of small instances for which an exact reference is practical.

For the matrix above, an independent finite model checks all 24 cycles and repeats the move checks with a symmetric matrix formed by adding the directed matrix to its transpose. Across the two matrices it evaluates 720 relocation candidates and 480 reversal candidates. In every case, the calculated delta equals the difference between the independently recomputed tour objectives. The array mutations also agree with the predecessor and successor arrays reconstructed from the new sequence.

The reference implementation is available in the [editorial verification record](https://github.com/ilstarno/ilstarno.github.io/blob/main/_editorial/routesolver-moves.cjs). It establishes these finite mathematical identities and the local-optimum counterexample. It is not a C# integration test, a benchmark or a proof for all floating-point inputs.

For a larger evaluation, the useful measurements are not limited to the final objective. Candidate evaluations, accepted moves, complete restarts, elapsed time, matrix construction cost and objective gaps against known optima or valid lower bounds all answer distinct questions. A sequence of test cases should include directed and symmetric matrices, unreachable arcs represented explicitly, degenerate dimensions and matrices with close objective values.

The broader lesson of this implementation is that an optimization method should be understood at the level of its actual operations. A mathematical tour can be represented with two small arrays; a large search neighbourhood can be evaluated through a small number of changes; and a feasible local optimum can remain inferior to another feasible solution. These are separate properties, each requiring its own evidence.

## References

- [RouteSolver C# source, archived revision](https://github.com/ilstarno/RouteSolver/tree/e761feac8d7abc17f2bb8af443b10abd96216359/DotNet%20-%20RouteSolver/RouteSolver/Solver).
- G. A. Croes, [A Method for Solving Traveling-Salesman Problems](https://doi.org/10.1287/opre.6.6.791), Operations Research 6(6), 1958, 791–812.
- M. Held and R. M. Karp, [A Dynamic Programming Approach to Sequencing Problems](https://doi.org/10.1137/0110015), Journal of the Society for Industrial and Applied Mathematics 10(1), 1962, 196–210.
