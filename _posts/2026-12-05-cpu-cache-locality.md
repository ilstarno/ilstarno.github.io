---
layout: post
title: "The mathematics of CPU cache locality"
description: "Why memory layout can dominate the cost of an otherwise simple loop."
category: personal
topic: "Computer architecture"
archive_order: 66
---

Counting arithmetic operations is an inadequate way to compare implementations once the working set exceeds the processor's cache. The missing quantity is the amount of transferred data that actually contributes to the result.

## A layout decision expressed in bytes

Suppose a record occupies 64 bytes, including one eight-byte field used by a reporting loop. With one million records, a sequential traversal of those records may fetch 64 MB to consume 8 MB of useful values. A contiguous array containing only that field requires 8 MB of useful data and, assuming aligned 64-byte lines and no other traffic, one eighth as many cache lines.

This is a traffic model, not a speedup prediction. Hardware prefetching, cache reuse, vectorization, translation lookaside buffers and memory bandwidth all influence elapsed time. If the next operation needs every field of the same record, splitting the fields may instead increase the number of independent streams.

The important question is not whether structure of arrays is fashionable. It is whether the layout matches the operations that dominate the workload.

## A falsifiable comparison

Use two representations of the same million records and compute the same sum with identical numerical semantics. Vary the working set from a few kilobytes to hundreds of megabytes. Prevent dead-code elimination by consuming the result. Record elapsed time, instructions and available hardware cache counters, using repeated runs and reporting the compiler and processor.

Then repeat with a loop that consumes every field. The hypothesis is that the first workload benefits from separating the hot field, while the second may not. A result that contradicts the hypothesis is useful: it directs attention to the actual generated code and memory behavior.

## The architectural consequence

A business object is often designed for convenient mutation and serialization, not repeated analytical scans. It need not also be the representation used by a solver or inference kernel. A conversion at a well-defined boundary can be worthwhile when its cost is amortized over many passes. For a single pass, conversion may cost more than it saves.

The correct comparison includes conversion, execution and memory overhead. Optimizing a loop while excluding the work needed to prepare its inputs is an incomplete accounting exercise.

Sources: [Linux perf documentation](https://perf.wiki.kernel.org/); Ulrich Drepper, [What Every Programmer Should Know About Memory](https://www.akkadia.org/drepper/cpumemory.pdf), 2007. All numerical examples are analytical, not measured results.
