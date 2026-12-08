---
layout: default
title: Independent projects
description: Orchestrata, Commodo AI and pdfShield.
---

# Independent projects

The projects collected here examine different layers of software: deciding what work should be done, executing computations, preserving documents and controlling the boundaries between applications and infrastructure. The project pages describe their technical scope. The related essays examine particular architectural decisions in greater depth.

## Current projects

### [Orchestrata](/projects/orchestrata/)

Constraint optimization for planning, scheduling and resource allocation. The central problem is to represent operational rules and distinguish a feasible decision from a claim about its optimality.

Related: [A result contract for constraint optimization](/blog/constraint-solver-results/).

### [Commodo AI](/projects/commodo-ai/)

Local model execution, memory management and numerical computation. The project addresses the relationship between model representation, available resources and the execution of AI workloads.

### [pdfShield](/projects/pdfshield/)

A reusable PDF engine for document processing. Its domain includes document structure, generation, interactive forms, annotations, signatures and archival processing.

### [ZarkWAF](/projects/zarkwaf/)

Web application security, with an emphasis on interpreting HTTP requests and applying security policy at the application boundary.

### [pgShield](/projects/pgshield/)

PostgreSQL security and the relationship between database connections, protocol interpretation and access policy.

## Earlier work

The earlier repositories record a progression from language and protocol design to persistence, optimization and operating-system interfaces. Their associated articles distinguish surviving implementation evidence from questions that arise when considering the designs today.

| Project | Engineering subject | Related analysis |
| --- | --- | --- |
| [Eagle programming language (2016)](https://github.com/ilstarno/Eagle-Programing-Language) | Localized programming syntax and execution | [Localized syntax](/blog/eagle-language-localization/) |
| [ccTalkPlusPlus (2016)](https://github.com/ilstarno/ccTalkPlusPlus) | Serial peripheral communication | [Protocol boundaries](/blog/cctalk-protocol-boundaries/) |
| [fasty (2018)](https://github.com/ilstarno/fasty) | State and resource ownership in a C web runtime | [HTTP boundaries](/blog/fasty-http-boundaries/) |
| [Automix (2019)](https://github.com/ilstarno/automix) | Configuration and file persistence | [Configuration I/O](/blog/automix-configuration-io/) |
| [RouteSolver (2020)](https://github.com/ilstarno/RouteSolver) | Local search for directed tours | [Tour representations](/blog/routesolver-local-search/) |
| [ElevateKit (2024)](https://github.com/ilstarno/ElevateKit) | Windows resource ownership across a Rust interface | [Handle ownership](/blog/elevatekit-resource-ownership/) |

The repository links provide access to the historical material; the essays provide the context needed to interpret it.

[Engineering work](/work/) · [Writing](/blog/)
