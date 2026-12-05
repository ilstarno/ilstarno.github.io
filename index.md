---
layout: default
title: Indrit Zeqiri — Software Engineer and Architect
description: Staff engineer and software architect with experience leading enterprise projects across Europe and the United States.
---
<p class="meta">Software engineering · Architecture · Technical leadership</p>
# Engineering and independent work

<p class="lead">I'm Indrit, a software engineer and architect. I've been building software professionally since 2012, working with companies across Europe and the United States.</p>

Much of my work involves understanding how a business operates, finding what could work better and leading the development of software to address those problems. I still write code.

[Selected work](/work/) · [Independent projects](/projects/) · [About me](/about/)

## Problems I have worked on

### Replacing fragmented enterprise systems

When enrollment, customer records, payments and communications live in separate applications, the difficult part is often keeping their state consistent. A customer may exist in several systems, each with a different idea of what has happened.

I have worked on bringing these operations into a modular application, replacing external CRM dependencies and building the infrastructure needed to run it. The interesting architectural question is where to draw boundaries between business capabilities without introducing unnecessary network calls and distributed transactions.

### Planning under constraints

In logistics, I initiated a routing and tracking platform and led a team of ten engineers through its deployment across multiple branches. A delivery plan must account for more than distance: vehicles, working hours, service requirements and changing conditions all matter.

This experience informs Orchestrata, which addresses a broader class of optimization problems, from staffing and resource allocation to infrastructure and operational planning.

### Digital identity and document integrity

In regulated workflows, a signature alone is insufficient. The identity of the signer, the bytes covered by the signature, certificate validation and the evidence retained for later verification are all part of the problem.

My work has included electronic signature platforms, identity federation, document processing and tamper-evident audit records. I also developed pdfShield as a reusable document engine.

### Real-time communications

Connecting browser-based communication with existing telephony infrastructure involves several independent systems: signaling, media transport, session state and the business application. I have worked on enterprise contact center software integrating WebRTC, SIP and existing telephony components.

### Distributed processing and infrastructure

Transactional printing introduced me to scheduling and queue-based processing. Later work involved cloud infrastructure, application security, backup systems and services that need to remain operational while individual components fail.

A recurring concern is how to recover work safely after interruption. Retrying an operation is easy; knowing whether it is safe to retry is harder.

[More on these problems and solutions](/work/)

## How I approach software

I prefer to understand the workflow before deciding on the architecture. For an enterprise application, that means identifying who owns each decision, which state must be consistent and what happens when a dependency is unavailable.

I have worked as an individual engineer, project lead, architect and technical lead. I enjoy taking an idea far enough that people can actually use it, including the less glamorous parts: deployment, migration, monitoring and maintenance.

My implementation experience spans Java, Go, Rust, Zig and C++. I choose languages according to the problem. A document parser, an inference engine and an enrollment system have quite different requirements.

## Independent work

[Orchestrata](/projects/orchestrata/) — constraint optimization for business operations.

[Commodo AI](/projects/commodo-ai/) — useful AI running locally.

[pdfShield](/projects/pdfshield/) — reusable document processing.

## Writing

I write about engineering, architecture and the decisions that come with building software.

{% for post in site.posts limit:6 %}<div class="entry"><a href="{{ post.url }}">{{ post.title | escape }}</a><p class="meta">{{ post.date | date: "%-d %B %Y" }}</p></div>{% endfor %}

[All writing](/blog/)
