---
layout: post
title: "Science and the uncomfortable result"
description: "Why a failed experiment can be more useful than a convincing demonstration."
category: personal
topic: "Science"
archive_order: 42
---

A demonstration answers the question of whether something can happen under a chosen set of conditions. An experiment tries to determine what those conditions mean. The distinction is particularly important when a result is intended to support a general claim.

A program that processes one document quickly may be an impressive demonstration. To establish that its parser is faster than another parser, one must define the documents, hardware, operations and measurement procedure. To establish that it is correct requires a different set of tests.

## The importance of a negative result

Suppose an optimization reduces execution time on a small input but increases it on a large one. Reporting only the small input creates a simple story. Reporting both results creates a more useful question: which property of the input changes the outcome?

Perhaps the optimization improves locality until a working set exceeds a cache. Perhaps an allocation cost becomes dominant. The negative result helps locate the boundary of the explanation.

An experiment that contradicts an expectation is not automatically a good experiment. It may contain a measurement error. But it is an opportunity to inspect the assumptions that produced the expectation.

## Measurement changes the object

Measuring a system can change its behavior. Logging adds work, instrumentation consumes memory and timing a cold process measures something different from timing a warmed process. Even the choice of a statistic matters: a median describes a typical observation, while a high percentile may better represent the experience of a user encountering an occasional delay.

A responsible report describes what was measured and what was not. This is not a ceremonial disclaimer. It allows another person to decide whether the result applies to a different situation.

## Scientific habits outside laboratories

The same habits are useful in public discussion. A policy followed by an improvement does not by itself establish that the policy caused the improvement. Other conditions may have changed. A comparison group, a plausible mechanism and alternative explanations matter.

Not every decision can wait for a controlled experiment. Governments, businesses and individuals often act with incomplete information. The useful scientific habit is to distinguish what is observed from what is inferred, and to remain willing to revise the inference.

Certainty is pleasant. A result that survives an attempt to disprove it is more valuable.

Further reading: [NIST/SEMATECH e-Handbook of Statistical Methods](https://www.itl.nist.gov/div898/handbook/).
