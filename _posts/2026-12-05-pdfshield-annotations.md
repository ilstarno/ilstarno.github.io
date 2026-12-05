---
layout: post
title: "Annotations are not page content"
description: "Document review, appearance streams and the preservation of meaning."
archive_order: 69
---

A highlight drawn into page content may look identical to a highlight annotation, yet the two documents behave differently. One carries review semantics; the other carries only painted marks. A document engine must preserve that distinction.

## Geometry and meaning

Annotations have a page association, subtype, rectangle and subtype-specific attributes. Text markup may also use quadrilateral coordinates. Appearance streams determine presentation independently of the underlying review information.

Rotating or cropping a page introduces a coordinate transformation problem. A highlight must remain attached to the intended text, not merely retain the same numeric rectangle. Geometry, page boxes and appearance transformations need to agree.

## Review and finalization

A contract review can include comments, replies, stamps and markup. Flattening may preserve visible marks while removing interactive review information. Removing annotations may remove evidence that a workflow needs to retain.

A sound document operation should therefore distinguish preserving, flattening and deleting annotations. These are different business decisions, not three names for the same cleanup routine.

The enterprise value of pdfShield's annotation support lies in preserving the relationship between document content and the operations performed around it.

[ISO 32000 resources](https://pdfa.org/resource/iso-32000-pdf/).

[More about pdfShield](/projects/pdfshield/).
