---
layout: post
title: "Embedded OCR and the transition from pages to data"
description: "Recognition, coordinates and structured extraction in document infrastructure."
archive_order: 74
---

Recognizing text in a scanned page does not establish what that text means. An invoice total, a contract date and a customer identifier may all be recognized correctly while being assigned to the wrong business fields.

## Recognition and interpretation

OCR produces text associated with locations in an image. Document extraction must then relate those locations to page geometry, reading order and business structure. A rotated scan or a multi-column page makes the distinction visible.

For a scanned agreement, the useful output includes the recognized value, its location and its relationship to the original page. That allows a downstream application to inspect the evidence rather than trust an isolated string.

## Native integration

pdfShield includes embedded OCR in its document core. Bringing recognition into the document pipeline reduces the need to coordinate independent document conversion and recognition services. The architectural benefit is the ability to preserve a relationship between recognized content and the source document.

A searchable PDF and a structured business record are different outputs. The first supports finding text; the second requires a schema, field interpretation and validation. A reliable document-to-data workflow must account for both.

The most valuable extraction system is not the one that returns the most text, but the one that preserves enough evidence for the receiving application to make a correct decision.

[More about pdfShield](/projects/pdfshield/).
