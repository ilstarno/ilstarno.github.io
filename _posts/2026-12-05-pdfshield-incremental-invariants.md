---
layout: post
title: "Byte preservation in incremental PDF updates"
description: "The relationship between object replacement, cross-reference history and immutable byte prefixes."
archive_order: 31
---

## Abstract
Incremental writing separates the physical history of a PDF from its current logical object graph. An edit can replace the active object without rewriting the original bytes.

## Invariants
For original bytes B and output A, require A[0:len(B)] = B. For unchanged objects, resolution must remain equivalent; changed objects resolve to the appended versions.

The writer copies the original bytes, appends changed objects, records their offsets in a new cross-reference section and links the previous section through Prev. The inspected editing path refuses encrypted documents and documents with applied signatures.

## Worked example
A hand-built 592-byte PDF receives a replacement object at offset 592. The previous cross-reference offset is 409 and the new one is 684. The resulting file is 777 bytes, an increase of 185 bytes. qpdf reports no structural errors and byte comparison confirms that the original prefix is identical. This experiment illustrates the format invariant rather than measuring the engine writer.

## Implications
Preserving bytes is necessary for preserving an earlier signature's covered content, but does not establish permission for subsequent modifications. Old content also remains physically present; incremental writing must not be treated as secure information removal.

## References
- [ISO 32000 resources](https://pdfa.org/resource/iso-32000-pdf/)
- [Revision-aware signature validation](/blog/pdf-incremental-updates/)

[ pdfShield research collection](/projects/pdfshield/).
