---
layout: post
title: "PDF specification coverage as an engineering architecture"
description: "Why enterprise PDF engines need a coherent object model across versions."
archive_order: 75
---

Implementing a document format across several generations of its specification is not a matter of adding a version switch. Older and newer features coexist inside documents, and the relationships between them determine interoperability.

## One document model

PDF 1.7 is standardized by ISO 32000-1; PDF 2.0 by ISO 32000-2. Historical PDF versions introduce different combinations of compression, transparency, encryption, interactive content and indexing structures. Specialized profiles add requirements for archiving, accessibility, printing and engineering documents.

A coherent engine should resolve these structures into a document model that retains the information needed by higher-level operations. Otherwise, each feature becomes a separate parser with its own interpretation of the same file.

## Capability composition

A form may use an embedded font, a widget annotation, a compressed object stream and an incremental revision. A signature may protect a document containing all of them. Testing these capabilities in isolation is insufficient to understand their interactions.

A useful coverage matrix therefore includes combinations: forms with incremental updates, annotations with rotated pages, archival documents with embedded resources, and signed documents with later revisions.

pdfShield is a complete enterprise PDF core operating in production. Its value lies in bringing these capabilities into a common document architecture rather than requiring a separate library for every operation.

References: [ISO 32000 resources](https://pdfa.org/resource/iso-32000-pdf/), ISO 19005, ISO 14289 and ISO 15930 series.

[More about pdfShield](/projects/pdfshield/).
