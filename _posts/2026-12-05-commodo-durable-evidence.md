---
layout: post
title: "Durable computation and the last verified state"
description: "Separating job evidence from disposable model execution state."
archive_order: 19
---

## Two lifetimes

A model context is a computational artifact. A job's verified progress is a durable business artifact. Losing a context cache must not erase the evidence that a task has already completed a step.

Commodo separates an in-memory task controller from a bounded local job store. The controller accepts planning, admission, execution, verification and recording receipts. The store records already verified evidence; it does not independently establish the truth of arbitrary work.

## Commit protocol

The local store serializes a complete record, writes a pending file, synchronizes it, renames it over the committed record and synchronizes the directory. A pending file is never interpreted as committed progress.

If rename or directory synchronization produces an ambiguous outcome, the store requires reopening and checking the committed record. Retrying blindly would conflate a failed operation with an unknown outcome.

The inspected implementation supports bounded ordered evidence on Linux x86-64 and assumes cooperating writers in an owner-controlled directory. Its checksum detects damage, not malicious replacement. The progress check rejects stale expected step counts under that ownership contract; it is not a distributed compare-and-swap.

## Recovery example

Suppose a job has verified steps A and B. Step C completes, but recording is interrupted. On restart, inspect the committed record. If C is present and its evidence is valid, continue. If only A and B are present, re-establish C's outcome before advancing. External side effects require their own reconciliation contract.

The existing source-review integration rechecks recorded evidence against observed source bytes. This is separate from model-generated review and from attention-cache persistence.

## References

- [Linux fsync semantics](https://man7.org/linux/man-pages/man2/fsync.2.html)
- [Linux rename semantics](https://man7.org/linux/man-pages/man2/rename.2.html)


<figure class="technical-figure"><img src="/assets/diagrams/commodo-durable-evidence.svg" alt="An ambiguous commit requires reopening the committed record." width="720" height="130"><figcaption>An ambiguous commit requires reopening the committed record.</figcaption></figure>

Related research: [Commodo AI](/projects/commodo-ai/).
