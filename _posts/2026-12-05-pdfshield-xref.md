---
layout: post
title: "XRef tables, streams and the cost of finding an object"
description: "Why object resolution determines the reliability of every PDF operation."
archive_order: 72
---

PDF object resolution is an indexing problem with historical state. The latest cross-reference section describes active objects, while earlier sections can remain physically present in the file.

## Resolving the current document

Traditional cross-reference tables record offsets and generation information. Cross-reference streams encode equivalent indexing information in stream form and can identify objects stored inside object streams. Hybrid documents combine mechanisms.

A reader must interpret the newest applicable entry before falling back to older revisions. A free entry can supersede an older in-use entry; blindly searching for the first object declaration can resurrect an object that is no longer active.

## Bounded traversal

A cross-reference chain is a graph of offsets supplied by the document. Invalid offsets, cycles and inconsistent object references need explicit handling. pdfShield's parsing design follows revision links with bounded traversal and typed structural errors.

The cost of object lookup affects every higher-level operation: extracting a form, finding a font, reading an annotation or preparing a signature. An index that is fast but resolves the wrong revision is worse than a slow index.

The central invariant is that every consumer sees the same active object graph for a given document revision.

[Strict PDF parsing](/blog/pdfshield-strict-parsing/) · [Incremental updates](/blog/pdfshield-incremental-invariants/) · [ISO 32000](https://pdfa.org/resource/iso-32000-pdf/).

[More about pdfShield](/projects/pdfshield/).
