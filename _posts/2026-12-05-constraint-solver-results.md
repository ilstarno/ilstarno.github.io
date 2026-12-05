---
layout: post
title: "What does a solver result actually mean?"
description: "Feasibility, objective bounds and the limits of heuristic search."
---

Suppose a workforce planner has 40 employees and 100 shifts. Each shift needs a particular skill, employees have availability restrictions and there are limits on working hours. Among feasible schedules, the business wants to reduce overtime and distribute undesirable shifts fairly.

One possible formulation uses a binary variable x(i,j) indicating whether employee i works shift j. Coverage constraints require the appropriate number of employees for each shift. Availability can fix some variables to zero. Overlapping shifts introduce mutual exclusion constraints.

The objective might combine overtime and preference penalties. Choosing the weights is a business decision: a solver cannot decide how much an undesirable shift should cost relative to an hour of overtime.

A feasible solution satisfies the hard constraints. An optimal solution additionally has a proof that no feasible solution has a better objective value. A heuristic can find an excellent schedule without supplying such a proof.

For a minimization problem, if the best known feasible objective is 120 and a valid lower bound is 100, the optimum lies between those values. Without a valid bound, reporting an optimality gap would be misleading.

There is another distinction worth making. Failing to find a feasible solution within a time budget does not prove infeasibility.

These distinctions affect the API of a solver. I would expose the termination reason, feasibility status, objective value and any valid bound separately. An independent verifier should recompute constraints and objective values from the returned assignment.

The same reasoning applies to warehouse allocation, hospital resources, routing and infrastructure placement. The variables and constraints change; the meaning of the result does not.

This is a central concern in [Orchestrata](/projects/orchestrata/).
