---
layout: default
title: Indrit Zeqiri — Software Engineer and Architect
description: Staff engineer and software architect with experience leading enterprise projects across Europe and the United States.
---
# Software and notes

Software architecture, operational systems, optimization and independent research. A collection of projects and technical notes drawn from engineering work since 2012.

## Engineering work

### Replacing fragmented enterprise systems

When enrollment, customer records, payments and communications live in separate applications, the difficult part is often keeping their state consistent. A customer may exist in several systems, each with a different idea of what has happened.

A modular application brought these operations together, replacing external CRM dependencies and providing the infrastructure needed to run them. The interesting architectural question is where to draw boundaries between business capabilities without introducing unnecessary network calls and distributed transactions.

### Planning under constraints

A routing and tracking platform was developed from concept to production across multiple branches, with a team of ten engineers under my technical direction. A delivery plan must account for more than distance: vehicles, working hours, service requirements and changing conditions all matter.

This experience informs Orchestrata, which addresses a broader class of optimization problems, from staffing and resource allocation to infrastructure and operational planning.

### Digital identity and document integrity

In regulated workflows, a signature alone is insufficient. The identity of the signer, the bytes covered by the signature, certificate validation and the evidence retained for later verification are all part of the problem.

The resulting architecture combined electronic signatures, identity federation, document processing and tamper-evident audit records. pdfShield is a separate reusable document engine.

### Real-time communications

Connecting browser-based communication with existing telephony infrastructure involves several independent systems: signaling, media transport, session state and the business application. An enterprise contact center platform integrated WebRTC, SIP and existing telephony components.

### Distributed processing and infrastructure

Transactional printing requires scheduling and queue-based processing. Later work involved cloud infrastructure, application security, backup systems and services that need to remain operational while individual components fail.

A recurring concern is how to recover work safely after interruption. Retrying an operation is easy; knowing whether it is safe to retry is harder.

[More on these problems and solutions](/work/)

## Architecture and implementation

Business boundaries, state consistency, failure recovery and operational maintenance are recurring concerns across these systems. Technical direction includes implementation, migration and production delivery, not just architecture diagrams.

The implementation languages vary with the workload: Java and Go for enterprise services, Rust, Zig and C++ for systems and document processing.

## Independent work

[Orchestrata](/projects/orchestrata/) — constraint optimization for business operations.

[Commodo AI](/projects/commodo-ai/) — useful AI running locally.

[pdfShield](/projects/pdfshield/) — reusable document processing.

[ZarkWAF](/projects/zarkwaf/) — web application security.

[pgShield](/projects/pgshield/) — PostgreSQL security.

## Writing

Technical notes on architecture, algorithms, document formats and systems programming.

{% assign papers = site.posts | sort: 'archive_order' | reverse %}{% for post in papers limit:6 %}<div class="entry"><a href="{{ post.url }}">{{ post.title | escape }}</a></div>{% endfor %}

[All writing](/blog/)
