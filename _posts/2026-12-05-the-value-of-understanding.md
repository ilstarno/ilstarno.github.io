---
layout: post
title: "The value of understanding"
description: "What changes when producing software becomes easier than evaluating it?"
category: personal
topic: "Technology"
archive_order: 37
---

Automatic code generation changes the economics of software development, but it does not remove the cost of establishing correctness. In some circumstances it makes that cost more visible: implementations can be produced faster than their assumptions can be examined.

## The timeout that syntax cannot explain

A payment request times out. There are at least two plausible histories: the remote service never processed it, or it processed it and the response was lost. The client observes the same timeout in both cases.

A generated retry loop cannot distinguish these histories merely by being well typed. The protocol needs a stable operation identity and a means of reconciling its outcome. The important engineering work is identifying the ambiguity and deciding which guarantee the application needs.

This is why library evaluation should examine failure semantics, not just feature lists. A retry mechanism is useful only when the operation being retried has a suitable contract.

## The evaluation bottleneck

Imagine an illustrative team that can produce ten candidate implementations per day but can rigorously evaluate only two. Increasing generation to twenty does not double the number of evaluated implementations. It increases the inventory of candidates, unless selection and verification improve as well.

The numbers are hypothetical, but the constraint is real in principle: a process cannot deliver more verified work than its verification capacity permits. Tests, executable specifications, independent checkers and operational feedback can increase that capacity. They are not merely obstacles placed after implementation.

## Education and delegation

A sorting exercise teaches more than the mechanics of sorting. It teaches the relationship between an invariant, an input and a proof of correctness. Delegating the entire exercise can produce a correct program without developing that ability.

An assistant can instead generate counterexamples, challenge a proposed invariant or compare two implementations. In that role it expands the student's opportunities to reason rather than replacing the reasoning.

The distinction is the purpose of the task. Production work can legitimately delegate implementation. Learning must preserve the intellectual activity being learned.

## What should be automated next

The most interesting opportunity is not simply generating more code. It is making evidence about code cheaper to obtain: reproducing failures, checking invariants, exploring boundary cases and recording why a decision was accepted.

A system that generates an implementation and independently tests the properties that matter is more useful than one that merely generates a convincing explanation of its own output. Understanding remains valuable because it determines which properties matter in the first place.

Further reading: [Dijkstra, The Humble Programmer](https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html).
