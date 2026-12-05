---
layout: post
title: "Strict PDF parsing and the cost of repair"
description: "A document reader must decide whether malformed input is recoverable or whether the entire operation fails."
archive_order: 30
---

## Abstract
A strict reader returns a typed error rather than a partially reconstructed document when structural parsing fails. This is particularly relevant when the next operation changes or signs a document.

## Cross-reference resolution
The reader follows the cross-reference chain from the last startxref marker, merging newer entries before older ones. A visited set and a limit of 64 sections bound traversal. Uncompressed objects are resolved by offset; compressed objects are resolved through their containing object stream.

## Experiment
A synthetic 592-byte PDF declares a content stream of length 48. Replacing the declaration with 10 preserves all cross-reference offsets but invalidates the stream boundary. qpdf 12.4.2 recovered the stream length as 49 and returned warning status 3. A separate short-length fixture exercised pdfShield and returned a typed stream-boundary error. These are separate fixtures, not a controlled head-to-head benchmark.

## Tradeoff
Strict parsing makes failure explicit before a document is passed to an editing pipeline. Repair can improve availability but may change the interpreted object graph. Neither policy alone establishes security or correctness. The rejection rate on real-world documents remains unmeasured.

## References
- [ISO 32000 resources](https://pdfa.org/resource/iso-32000-pdf/)
- [qpdf documentation](https://qpdf.readthedocs.io/)

[ pdfShield research collection](/projects/pdfshield/).
