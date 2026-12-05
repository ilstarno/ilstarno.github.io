---
layout: post
title: "PDF metadata and the identity of a document"
description: "Why metadata consistency matters in enterprise document pipelines."
archive_order: 73
---

A document can contain a title in its information dictionary, another in its XMP metadata and a third in the business record that generated it. Each may be syntactically valid. Together they can describe an inconsistent document.

## Metadata is a contract

Document information dictionaries and XMP packets serve overlapping purposes. XMP also provides extensible namespaces for structured metadata. Updating one representation without considering the other can leave contradictory information for downstream systems.

An enterprise pipeline needs a policy for authoritative values, preservation of unfamiliar namespaces and synchronization of overlapping fields. Metadata extraction should not silently discard information simply because the receiving application has no corresponding field.

## Privacy and history

Metadata can expose author names, software identifiers and internal workflow information. Incremental updates can preserve older metadata physically even when the current object graph no longer exposes it.

Consequently, removing a visible metadata field and removing its historical bytes are different operations. A privacy-sensitive export needs to consider both.

pdfShield's metadata capabilities belong to the same document model as object resolution and revision management. That relationship is essential when documents become records in other business systems.

[ISO 32000 resources](https://pdfa.org/resource/iso-32000-pdf/).

[More about pdfShield](/projects/pdfshield/).
