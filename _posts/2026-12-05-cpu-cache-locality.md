---
layout: post
title: "The mathematics of CPU cache locality"
description: "Why memory layout can dominate the cost of an otherwise simple loop."
category: personal
topic: "Computer architecture"
archive_order: 66
---

Two algorithms performing the same number of arithmetic operations can have very different execution times because their memory access patterns differ.

Consider an illustrative 64-byte cache line and 8-byte values. A sequential scan can use eight values from each fetched line. A traversal that accesses only one value per distinct line may use just one eighth of the transferred data, assuming no useful reuse.

## Layout and access patterns

An array of structures places the fields of each record together. A structure of arrays places each field in a separate contiguous array. When a loop needs only one field from many records, the second representation may reduce unnecessary memory traffic. When it needs all fields of one record, the first can be advantageous.

Neither layout is universally superior. Alignment, prefetching, vectorization, working-set size and concurrency all affect the outcome.

## Measuring instead of guessing

A useful experiment fixes the data size, operation and compiler settings, then compares layouts across working sets that fit in different cache levels and exceed them. Record elapsed time, instructions and available hardware cache counters. Report the processor and measurement conditions.

Sources: [Linux perf documentation](https://perf.wiki.kernel.org/); Ulrich Drepper, What Every Programmer Should Know About Memory, 2007, [paper](https://www.akkadia.org/drepper/cpumemory.pdf).
