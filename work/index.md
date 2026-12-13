---
layout: default
title: Engineering work
description: Examples of how Indrit Zeqiri designs distributed applications, integrates enterprise systems and keeps operations running through failures and migrations.
---

# Problems and solutions

The engineering work represented here concerns systems in which software coordinates activities that continue outside the application: deliveries, customer services, identity checks, communications and document production. The architecture must account for the people and equipment involved, rather than merely reproduce the organization of an existing database.

## Security across cloud platforms {#production-monitoring}

One example from production is a monitoring system that brings real-time security and compliance alerts from multiple cloud platforms into one place.

The other sections describe engineering problems and the design principles I use to reason about them. Their examples are representative of their domains rather than accounts of individual client deployments.

## Coordinating deliveries {#logistics}

A delivery plan is a commitment made against incomplete information. Vehicles become unavailable, service takes longer than expected and customers change their requirements. The dispatcher needs to know which commitments remain achievable and which assignments have to change.

Planning and execution should therefore have different representations. A plan records assignments, expected times and constraints against a particular version of the operational data. Execution records what has actually happened. When a vehicle is delayed, the planning system can preserve completed visits and respect commitments already communicated to customers while reconsidering the remaining work.

A useful result includes feasible assignments and their assumptions, not merely an objective score. An interruption before optimality has been established can still leave the dispatcher with a valid plan. Conversely, a better numerical objective is of little value if it assumes that a vehicle can carry incompatible cargo.

See [the Orchestrata project](/projects/orchestrata/) and [A result contract for constraint optimization](/blog/constraint-solver-results/) for the mathematical and operational distinction.

## Connecting fragmented business systems {#enterprise}

Enrollment, customer records, communications and payment processing often have separate notions of the same customer or transaction. Integrating their interfaces without reconciling those notions can make errors propagate more efficiently rather than eliminate them.

The first architectural decision is which component is entitled to establish each fact. A customer record, an agreement and a payment confirmation need separate identities and state transitions. A workflow may depend on all three without owning all three. The boundaries between modules should follow those responsibilities, rather than the sequence of screens used to perform the work.

Consider an enrollment that depends on confirmation from an external service. The local application needs to distinguish a request that has been prepared, a request that has been submitted, and a confirmation that has been received. It should not create a second enrollment merely because the confirmation arrives late. Making such states explicit enables a person to investigate an exception without having to reconstruct the entire interaction from application logs.

[Engineering beyond technology](/blog/engineering-beyond-technology/) develops the relationship between business requirements, modular decomposition and evidence of success.

## Establishing trust in digital transactions {#identity}

A signature, an authenticated session and an audit record establish different things. Authentication concerns the identity asserted for a session; a signature concerns particular data and the associated verification conditions; an audit record describes events observed by a system. None automatically establishes every property of the others.

A document workflow should preserve the identity of the document revision, the relationship between the document and the intended operation, and the evidence needed to examine a later dispute. Access to a record and permission to change it are distinct from the ability to verify its integrity. Retention and disclosure requirements also have to be considered before deciding how much evidence to retain.

The [pdfShield project](/projects/pdfshield/) concerns the document-processing layer of this larger problem. Document-format support alone does not determine the legal validity of a particular transaction.

## Connecting communications systems {#communications}

A contact centre brings together people, PBX and VoIP infrastructure, SIP signalling and the applications through which work is assigned and recorded. Signalling, media transport and application events must be treated as distinct concerns. A browser session and a telephone call may survive different interruptions. A communication adapter cannot assume that the disappearance of a user interface means that the corresponding call has ended.

The operational representation should separate session identity, communication state and work ownership. When connectivity is lost, the application must establish which responsibilities can safely be reassigned and which require confirmation from the communication system. A useful interface makes uncertain states visible instead of silently interpreting them as success or failure.

### Where the application and the call diverge

[SIP (RFC 3261), sections 12–14](https://www.rfc-editor.org/rfc/rfc3261.html#section-12), distinguishes ongoing dialogs from the exchanges used to establish and modify them. A dialog is identified by the Call-ID and the two endpoint tags. [The SDP offer/answer model (RFC 3264)](https://www.rfc-editor.org/rfc/rfc3264.html) describes how endpoints negotiate media parameters. These mechanisms do not establish that a customer record has been updated or that speech is reaching both participants.

A representative integration might have a contact centre application that assigns an incoming enquiry to an operator, while the PBX manages the corresponding voice connection. If the operator's application loses its connection to the server, the voice session may continue. If a call is transferred, the telephony system may create or change call legs while the underlying enquiry remains the same business operation.

The application needs its own durable interaction identifier, correlated with the telephony identifiers rather than replaced by one of them. The communication adapter should retain enough information to reconcile the observed state after reconnecting, distinguishing confirmed events from missing evidence. Where the provider supports event identifiers or ordered streams, they can help detect duplicate or missing notifications; otherwise reconciliation must use the available authoritative state.

A useful integration test separates three situations: a signalling failure, a loss of media connectivity and an interrupted application session. The expected business response is different in each case. An operator should not receive a duplicate assignment simply because the application has not yet established whether the previous call is still active.

This is another instance of the distinction between an application event and the external event it is intended to describe, examined in [Framing and transaction boundaries in peripheral protocols](/blog/cctalk-protocol-boundaries/).

## Postal services and distributed fulfilment

Postal workflows coordinate information systems with physical production and fulfilment. One example is distributed document production: a print job may produce a physical document that cannot simply be rolled back. A worker that loses its connection after submitting an instruction may have no immediate evidence of whether the printer accepted it. Resubmitting the job without considering that ambiguity can duplicate the physical output.

Durable execution begins with a stable operation identifier, a recorded intent and a way to reconcile the outcome. A retry policy is useful only when the receiving system can recognize the same operation or provide reliable status evidence. Otherwise an unresolved operation may need explicit reconciliation rather than automatic repetition.

The accompanying article [Recovery semantics for distributed jobs](/blog/retrying-distributed-work/) develops this problem through a reproducible local persistence experiment. [Why databases write the log before the data](/blog/database-write-ahead-log/) examines a related distinction at the storage layer.

## Evaluating the architecture

Across these domains, three questions recur: who establishes the authoritative state, how does the system recover when evidence is incomplete, and how can the people responsible for the operation challenge or correct the result?

Answers to those questions guide the choice of a data model, interfaces and deployment architecture. They also provide a basis for testing the system under interruption and change. The objective is to preserve the meaning of the work as it passes between people, software and infrastructure.

[Independent projects](/projects/) · [Technical writing](/blog/) · [About](/about/)
