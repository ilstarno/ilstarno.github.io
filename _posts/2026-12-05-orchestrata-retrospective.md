---
layout: post
title: "Planning is more than finding a route"
description: "A retrospective on operational planning and the ideas behind Orchestrata."
archive_order: 11
---

My interest in optimization goes back to a logistics problem: how to coordinate vehicles, deliveries and tracking across a distributed network. The resulting routing and tracking platform went into production across multiple branches.

A route on a map is only a small part of the problem. People have working hours, vehicles have limitations, customers have expectations and plans change. A solution that ignores those realities is not particularly useful.

The same problem appears in other industries. A contact center needs to match people to demand. A field service business needs to assign work to people who can actually do it. A schedule needs to respect both operational requirements and the people expected to follow it.

Orchestrata is my attempt to build a reusable foundation for these kinds of planning problems.

One distinction I care about is whether a solver has found a feasible solution or established that it is optimal. Those are different things. A bounded search may be entirely appropriate for an operational decision, provided the application is clear about what the result means.

The engine is open source. It separates exact and bounded search approaches and includes solution verification. The broader project explores how these capabilities can be applied to business operations.

I would rather build something a planner can understand and question than something that produces an impressive score nobody knows how to interpret.

<figure class="technical-figure">
  <img src="/assets/diagrams/orchestrata-retrospective.svg" alt="Constraint optimization pipeline" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. The model and verification stages are distinct from the search procedure.</figcaption>
</figure>

[Orchestrata website](https://ilstarno.github.io/Orchestrata/) · [Engine repository](https://github.com/ilstarno/orchestrata-engine)
