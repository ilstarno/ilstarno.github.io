---
layout: post
title: "Local search on directed tour representations"
description: "An analysis of the 2020 RouteSolver implementation and its move evaluation."
---

## Abstract

The C# implementation in RouteSolver (repository created September 2020) represents a closed tour with predecessor and successor arrays and improves it by relocation and segment reversal. This representation permits incremental objective evaluation without rebuilding the entire tour after each move.

## 1. Representation

Graph.cs stores a dense directed distance matrix. Way.cs maintains arrays From and To and a cached length L. For a valid tour, From[To[i]] = i, To[From[i]] = i, and following successors from any vertex visits all vertices before returning to the start. The first two conditions alone permit disconnected cycles, so connectivity must be checked separately.

The objective is the sum of d(i, To[i]) over all vertices. Matrix storage is quadratic in vertex count; tour storage is linear. A matrix of 10,000 vertices contains 100 million doubles, approximately 800 MB before array overhead.

## 2. Relocation

Let j have predecessor a and successor b. Insert j after i, whose current successor is c. For distinct, nondegenerate edges the cost change is

```text
delta = d(a,b) - d(a,j) - d(j,b)
      + d(i,j) + d(j,c) - d(i,c)
```

Optimize computes the removal term for each vertex in advance, scans insertion positions and accepts the first improvement below -1e-10. A candidate costs constant time to evaluate; a full scan is quadratic. Updating both predecessor and successor arrays preserves the bidirectional representation.

For example, if removing j saves 5 units and inserting it elsewhere costs 2, the objective decreases by 3. No complete tour traversal is required to evaluate that move.

<figure class="technical-figure">
  <img src="/assets/diagrams/routesolver-local-search.svg" alt="Relocation of vertex j" width="720" height="210" loading="lazy">
  <figcaption>Figure 1. Remove j from between a and b; insert it between i and c.</figcaption>
</figure>

## 3. Segment reversal

For symmetric distances, reversing a segment changes only its boundary-edge costs. For directed distances, every internal edge changes direction. ImproveCross accumulates the differences between reverse and forward costs as it scans the segment. This is important for travel matrices where one-way roads or directional travel times make d(a,b) different from d(b,a).

The implementation alternates relocation and reversal until neither neighborhood yields an improvement. A local optimum under these moves need not be a global optimum.

## 4. Restart policy

Solve creates random tours, applies local optimization and clones improved incumbents. Its counter resets on improvement. Consequently the iterations argument limits consecutive unsuccessful restarts, not total restarts. The README's description of brute force is less precise than the actual implementation: this is randomized multi-start local search.

## 5. Verification

A reference checker can traverse successors, count visited vertices, validate predecessor links and recompute L from the matrix. Test symmetric and asymmetric matrices separately. For small instances enumerate permutations with one fixed starting vertex and compare the heuristic result with the exact optimum.

The fixed absolute tolerance is scale-dependent. A reproducible experiment should also control the random seed. RandomChange contains a branch conditioned on r.Next() % 1 == 0, which is always true; the alternative branch is unreachable. This observation follows directly from the source, although Solve does not invoke that method.

## 6. Source

[RouteSolver repository](https://github.com/ilstarno/RouteSolver), C# Solver/Graph.cs, Solver/Way.cs and Solver/RouteSolver.cs. Repository creation date is historical evidence, not the publication date of this analysis. No runtime measurements were taken.
