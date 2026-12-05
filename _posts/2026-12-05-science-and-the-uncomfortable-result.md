---
layout: post
title: "Science and the uncomfortable result"
description: "Why a failed experiment can be more useful than a convincing demonstration."
category: personal
topic: "Science"
archive_order: 42
---

An experiment becomes particularly valuable when it can distinguish between explanations that would otherwise produce the same attractive demonstration. This is a stronger standard than asking whether an experiment confirms an expectation.

## Two explanations for one result

Suppose a parser processes a document in half the time after a change. One explanation is that the parsing algorithm improved. Another is that the new implementation reused cached data while the old implementation read from storage. Both explanations are consistent with the observed timing.

To distinguish them, compare cold and warm runs separately, control the input and verify that both implementations perform equivalent work. If the advantage disappears in cold runs, that is not automatically a failed optimization. It is evidence that the original explanation was incomplete.

A benchmark should specify in advance which observations would contradict its claim. Otherwise, an unexpected result can always be explained away after the event.

## The median can hide the user

Consider an illustrative set of 100 requests: 99 take 10 ms and one takes 2,000 ms. The median is 10 ms, while the mean is 29.9 ms. Neither statistic alone describes the experience of the unlucky request.

A performance report should choose statistics according to the question being asked. Typical throughput, interactive responsiveness and worst-case resource consumption are distinct concerns. Instrumentation itself may alter timing and memory behavior, so its cost should also be considered.

## From engineering to public reasoning

The same distinction between observation and explanation matters outside software. If an economic indicator improves after a policy change, the temporal sequence is evidence of sequence, not sufficient evidence of causation. Other policies, demographic changes and external economic conditions may also contribute.

Controlled experiments are not always possible. Historical and observational evidence can still support useful conclusions when competing explanations are examined and uncertainty is acknowledged.

The intellectual value of a negative result is that it can reduce the space of plausible explanations. A culture that rewards only successful demonstrations loses precisely that information.

Further reading: [NIST/SEMATECH e-Handbook of Statistical Methods](https://www.itl.nist.gov/div898/handbook/). The parser and latency examples are hypothetical.
