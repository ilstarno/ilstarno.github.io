---
layout: post
title: "Oracle Database and the cost of consistent reads"
description: "SCNs, undo, statement snapshots and the limits of historical visibility."
category: personal
topic: "Databases"
archive_order: 64
---

A consistent database query can still lead to an inconsistent business decision. This distinction matters more than the familiar description of Oracle's multiversion concurrency control.

## Two correct reads, one incorrect outcome

Consider a service with capacity for ten reservations. Nine already exist. Two sessions independently count the reservations and each observes nine. Both insert a different reservation and commit. The final count is eleven.

Under READ COMMITTED, each count can be a perfectly consistent statement snapshot. The failure is not a corrupted read. It is an invariant that the application never protected.

A possible design is to maintain a capacity row and atomically update it only when remaining capacity is positive, then insert the reservation in the same transaction. Alternatively, serialize decisions through a suitable lock. The exact design depends on the data model and contention. A unique constraint on reservation IDs alone cannot enforce a maximum count.

## Historical visibility has a cost

Oracle uses undo to reconstruct versions consistent with a statement's snapshot. SCNs provide logical ordering; they are not ordinary wall-clock timestamps. Long queries may require undo generated much earlier than their current read position.

For a hypothetical workload generating 8 MiB of undo per second, a thirty-minute query overlaps 14,400 MiB of undo generation. This is not a sizing formula: actual retention requirements depend on which blocks are changed, reuse, configuration and concurrent activity. It does demonstrate why a retention setting cannot be evaluated independently of workload.

ORA-01555 is therefore worth investigating as a relationship between query duration and historical-version availability, rather than treating it as an isolated error code.

## What should be tested

Run concurrent transactions against the actual business invariant. Record the isolation level, statement order, commit outcomes and final state. Repeat with the proposed locking or atomic-update design. Separately measure undo generation and long-query behavior.

A database provides mechanisms for consistency. The application must specify what consistency means for its business operations.

Source: [Oracle Database Concepts: Data Concurrency and Consistency](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/data-concurrency-and-consistency.html). The reservation and undo examples are analytical fixtures.
