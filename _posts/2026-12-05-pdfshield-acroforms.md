---
layout: post
title: "AcroForms: the document as an interactive data model"
description: "Why field identity and widget appearance must be managed independently."
archive_order: 67
---

A form is not a collection of rectangles into which text can be painted. Its field hierarchy represents data; widget annotations represent the locations and appearances through which that data becomes visible. Treating those two structures as interchangeable creates documents that look correct while carrying incorrect field values.

## Identity before appearance

A field can have multiple widgets, including widgets on different pages. Updating its value must therefore account for every associated appearance. Conversely, two fields with similar visible labels need not share an identity. Fully qualified field names and inherited attributes matter more than coordinates.

Consider an agreement with the customer name on its first and final pages. A single logical field with two widgets allows both appearances to reflect the same value. Two unrelated fields require explicit synchronization. The distinction affects extraction, editing and validation.

## Appearance is part of interoperability

A viewer may generate an appearance for a field, but relying on that behavior delegates document presentation to software outside the generating system. An enterprise document pipeline benefits from producing appearances that agree with the stored values, including font resources and selected states for checkboxes and radio buttons.

Flattening is a separate operation. It transfers the visible presentation into page content and removes the corresponding interactive behavior. That is appropriate for some completed workflows but not for a document that must remain editable.

The architectural principle behind pdfShield's AcroForm capabilities is that field data and presentation belong to the same document contract without being the same object.

[ISO 32000 resources](https://pdfa.org/resource/iso-32000-pdf/).

[More about pdfShield](/projects/pdfshield/).
