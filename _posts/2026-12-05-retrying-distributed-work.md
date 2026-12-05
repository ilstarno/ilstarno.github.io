---
layout: post
title: "Recovery semantics for distributed jobs"
description: "A durable execution protocol for retries, external effects and worker failure."
archive_order: 8
---

## Abstract

At-least-once delivery does not imply exactly-once business effects. This note describes a recovery protocol based on durable operation identity, explicit uncertainty and conditional state transitions. It does not assume that arbitrary external services support idempotency.

## 1. Failure model

A worker receives a job, calls an external service and crashes before recording the response. On redelivery, the system cannot determine from the queue alone whether the external effect occurred.

Assume processes can stop between any two instructions, messages can be duplicated or delayed, and network requests can succeed remotely while their responses are lost. Durable storage is assumed to provide the documented transaction and durability guarantees.

## 2. State model

```text
pending -> running -> completed
              |
              +----> uncertain -> reconciled -> completed
              |                  |
              |                  +-----------> failed
              +----> retryable -> pending
```

A job record includes job_id, operation_id, payload fingerprint, attempt, lease expiry, fencing token, state and durable result. The operation identifier is stable across retries. An attempt identifier is not.

The uncertain state represents an external effect whose outcome is not known. Treating it as an ordinary failure can cause duplicate effects.

<figure class="technical-figure">
  <img src="/assets/diagrams/retrying-distributed-work.svg" alt="Durable execution and recovery" width="720" height="205" loading="lazy">
  <figcaption>Figure 1. A lost response leads to reconciliation, not an unconditional retry.</figcaption>
</figure>

## 3. Execution protocol

Claim a job using a conditional update that increments its fencing token. Persist the operation identity before invoking an external service. Where the service supports idempotency, send the same operation key and equivalent payload on every retry.

```text
claim job with conditional update
persist operation intent
invoke external service using stable operation key
if definitive success:
    conditionally persist result and completed state
else if definitive non-execution:
    record retryable or failed state
else:
    record uncertain state
acknowledge delivery after durable state transition
```

A crash before recording uncertainty still leaves a durable intent that recovery must inspect. A replacement worker should query the external service or repeat the request only under a documented idempotency contract.

## 4. Failure matrix

| Failure point | Recovery |
|---|---|
| Before durable intent | Claim again; no external call should have occurred |
| After intent, before call | Reconcile or invoke under stable key |
| After remote success, before response | Outcome uncertain; query or idempotent retry |
| After durable completion, before queue acknowledgement | Redelivery reads completed state |
| After lease expiry, old worker resumes | Reject stale local writes using fencing token |

Fencing protects only resources that enforce it. An external service that ignores the token can still accept a stale worker's request. Stable operation identity or external coordination is necessary there.

## 5. Transactional outbox

When a local business update must emit an event, write both the update and an outbox row in the same transaction. A publisher sends the row and marks it delivered. A crash between send and mark can produce duplicate delivery.

Consumers can use an inbox table keyed by event identity, committing the deduplication record and local business update together. This does not make arbitrary external side effects transactional.

## 6. Example

A print job is submitted with operation identifier P42. The printer gateway accepts it, but the worker loses the response. Sending a new job identifier may print the document twice. Reusing P42 is safe only if the gateway guarantees deduplication for that key and retains the record long enough.

If the gateway has neither deduplication nor a status query, the system cannot guarantee both automatic completion and absence of duplicates after an ambiguous failure. Escalation or a domain-specific reconciliation procedure is required.

## 7. Operational considerations

Use bounded exponential backoff with jitter for transient failures. Respect service rate limits. Keep retry budgets separate from reconciliation deadlines. Persist the last error and expose uncertain operations to operators.

Idempotency records need retention policies that cover the maximum redelivery and recovery window. Reject reuse of an operation key with a different payload. Avoid logging sensitive request bodies merely to diagnose duplicates.

## 8. Verification

Inject process termination before and after every durable write, remote invocation and acknowledgement. Simulate lost responses, duplicated messages, expired leases and stale workers. Verify that the intended local state is preserved and that external effects obey the service's documented contract.

Measure recovery latency and duplicate attempts separately from duplicate business effects. A test that merely observes eventual job completion is insufficient.

## 9. Scope and references

This protocol applies to transactional printing, payments, communications and long-running computation. It cannot manufacture exactly-once semantics across an external system that offers no suitable coordination mechanism.

- [RFC 9110, section 9.2.2 — Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2).
- [RFC 9562 — UUIDs](https://www.rfc-editor.org/rfc/rfc9562), for one possible operation identifier format.

## Related work and limits of the protocol

Lamport's 1978 paper establishes a causal partial order over distributed events. A logical clock can extend that order, but cannot establish whether an unobserved external side effect occurred. This is why the protocol requires evidence from the external system rather than inferring success from a timestamp or lease expiry.

RFC 9110 (2022), section 9.2.2, distinguishes idempotent HTTP methods by their intended effects. It does not guarantee identical responses or prohibit incidental effects such as logging. The operation-key contract proposed here is an application-level requirement, not a property automatically supplied by HTTP.

References: [Lamport, Time, Clocks, and the Ordering of Events in a Distributed System (1978)](https://lamport.azurewebsites.net/pubs/time-clocks.pdf); [Fielding et al., RFC 9110 (2022), section 9.2.2](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2).


## Sequence trace: lost response

<figure class="technical-figure"><img src="/assets/diagrams/distributed-recovery-sequence.svg" alt="Lost response and reconciliation sequence" width="720" height="365" loading="lazy"><figcaption>Figure 2. The replacement worker reads the durable intent and queries the remote operation before recording completion.</figcaption></figure>

| Step | Durable state | External state |
|---|---|---|
| 1 | Intent P42 | Not observed |
| 2 | Intent P42 | Accepted |
| 3 | Intent P42; worker stopped | Accepted, response lost |
| 4 | Replacement worker claims | Query returns accepted |
| 5 | Completed | Accepted |

The trace assumes a remote status query with a definitive result. Without that contract, step 4 may remain uncertain. This is an illustrative execution trace.

## The indistinguishability problem

Consider two executions with identical local durable state. In the first, a request never reaches the remote service. In the second, the service commits the operation and its response is lost. A recovery worker sees the same intent record in both executions. Without additional evidence it cannot distinguish them. Retrying may duplicate the second operation; declining to retry may leave the first unfinished.

This is not solved by a longer timeout or a stronger local transaction. The remote system must participate through a status query, a durable idempotency contract or another coordination mechanism. If none exists, the application must choose an explicit business policy for uncertainty.

## Retention and identity

Suppose a remote service retains idempotency keys for 24 hours, but an abandoned job may be recovered after 72 hours. Reusing the key is no longer sufficient evidence that the operation will be deduplicated. The recovery deadline must be compatible with the remote retention window. Beyond that window, reconciliation is required before resubmission. This illustrates why the operation contract includes time as well as identity.
