---
layout: post
title: "Preparing repeated inference work once"
description: "A controlled experiment separating preparation from repeated arithmetic."
archive_order: 18
---

## Repeated work

Tensor lookup, shape validation, kernel selection and scratch allocation are different from the arithmetic of a decode step. When model identity and geometry remain stable, some of this work can be prepared once.

Commodo's synthetic prepared-decode experiment uses one head, two values per vector and three cache positions. Both paths perform the same strict arithmetic. The unprepared comparison deliberately resolves the weight directory and requests scratch on every step; the prepared path binds the fixture once.

| Operation | Unprepared | Prepared setup | Prepared steps |
|---|---:|---:|---:|
| Directory comparisons | 30 | 10 | 0 |
| Scratch requests | 3 | 1 | 0 |
| Logical weight bytes | 192 | 0 | 192 |

The scratch object is 24 bytes in either path. Both paths visit six attention positions. The recorded tests compare outputs and committed cache state at each step. Invalid inputs, a full cache, mismatched identity and late numerical errors must not publish a new row.

## What the numbers establish

The experiment removes twenty directory comparisons and two scratch requests. It does not establish lower peak scratch, reduced physical memory traffic or a throughput improvement. The comparison isolates preparation, rather than modeling every operation of a production inference backend.

## Reuse and invalidation

A prepared execution plan is valid only under its model, shape, precision and device assumptions. Reuse requires those assumptions to remain true. If they change, the runtime must obtain a compatible plan or refuse the request.

A larger experiment should report setup and steady-state latency independently, with allocation counts, command submissions, logical bytes and measured device traffic. Numerical agreement precedes performance comparisons.


<figure class="technical-figure"><img src="/assets/diagrams/commodo-prepared-execution.svg" alt="The prepared path reuses one scratch allocation across the three steps." width="720" height="130"><figcaption>The prepared path reuses one scratch allocation across the three steps.</figcaption></figure>

Related research: [Commodo AI](/projects/commodo-ai/).
