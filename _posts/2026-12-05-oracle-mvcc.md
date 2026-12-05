---
layout: post
title: "Oracle Database and the cost of consistent reads"
description: "SCNs, undo, statement snapshots and the limits of historical visibility."
category: personal
topic: "Databases"
archive_order: 64
---

Oracle Database provides multiversion read consistency. Under the default READ COMMITTED isolation level, a query sees a consistent view of committed data as of the beginning of that statement. A later statement in the same transaction may see newer committed changes.

## An example with two sessions

Session A starts a query. Session B updates a row and commits while A is still reading. A must not simply combine old and new versions of rows in a way that violates its statement snapshot. Oracle can use undo information to reconstruct an appropriate earlier version.

System change numbers (SCNs) provide a logical ordering mechanism for database changes. They should not be confused with ordinary wall-clock timestamps.

## Undo is a finite resource

A long-running query may need old versions while concurrent transactions generate new undo. If required undo is no longer available, a query can fail with ORA-01555, snapshot too old. The appropriate remedy depends on workload, undo configuration and query behavior.

Increasing retention is not a substitute for understanding how long queries run and how much undo concurrent transactions generate.

## Isolation is not business correctness

Statement consistency does not guarantee that a multi-statement business decision remains valid under concurrent updates. Constraints, locking, transaction design and retry behavior still matter.

Sources: [Oracle Database Concepts: Data Concurrency and Consistency](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/data-concurrency-and-consistency.html).
