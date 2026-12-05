---
layout: post
title: "A retry is not a recovery strategy"
description: "Idempotency and durable state in distributed job processing."
---

Imagine a worker receives a job, calls an external service and crashes before acknowledging the message. The queue delivers the job again. Did the first call succeed?

The queue cannot answer that question. Neither can a database transaction that only covers local state.

One approach is to give the operation a stable identifier and use it as an idempotency key when calling the external service. If the service supports this contract, a repeated request can return the previous result instead of performing the operation again.

A transactional outbox addresses a related problem. When a business operation changes local state and needs to publish an event, both the state change and the outbox record can be committed in the same database transaction. A separate publisher reads the outbox and delivers events. Delivery can still happen more than once, so consumers need to handle duplicates.

A job record might distinguish pending, running, completed and failed states. A lease can allow another worker to recover abandoned work, but a lease expiring does not guarantee the previous worker has stopped. Where concurrent execution would be dangerous, fencing tokens or another mechanism for rejecting stale writers may be necessary.

I would test the boundaries by terminating a worker immediately before and after each durable write and external call. The important question is not simply whether the job eventually finishes. It is whether recovery preserves the intended business outcome.

These problems recur in printing systems, payment workflows, communications and long-running computation. The details differ, but the uncertainty around external side effects remains.
