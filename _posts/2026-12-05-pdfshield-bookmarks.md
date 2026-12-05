---
layout: post
title: "Bookmarks and the topology of a PDF"
description: "Preserving navigation when documents are assembled or modified."
archive_order: 68
---

A hundred-page agreement with accurate bookmarks is a different working instrument from the same agreement without navigation. The distinction becomes especially important when documents are assembled from independent sources.

## Navigation is a graph

PDF outlines form a hierarchy of items with destinations or actions. A destination can refer to a page and a viewing position. Named destinations add another level of indirection. Consequently, merging documents involves more than copying page content: references must remain meaningful in the resulting object graph.

Consider two source documents whose named destinations both use the name introduction. Copying both names without resolving the collision can redirect one document's navigation into the other. A correct assembly operation needs a mapping from source identities to destination identities.

## Page numbers are presentation

A destination should follow its intended page when pages are inserted or reordered. Storing a visible page number as the sole identity loses that relationship. Page labels introduce further complexity because the number printed in a document may differ from its physical position.

The useful invariant is that navigation continues to identify the intended content after a structural operation. That invariant can be checked by traversing the outline and resolving every internal destination.

pdfShield's bookmark and navigation capabilities make this part of document processing rather than a cosmetic operation performed after generation.

[ISO 32000 resources](https://pdfa.org/resource/iso-32000-pdf/).

[More about pdfShield](/projects/pdfshield/).
