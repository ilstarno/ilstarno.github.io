---
layout: post
title: "PDF/A and the economics of long-term readability"
description: "Archival documents as a dependency-management problem."
archive_order: 71
---

Archival PDF is an attempt to make a document less dependent on the environment in which it was created. The economic value becomes apparent when a document must remain readable long after its originating application, operating system or supplier has disappeared.

## The profiles are different contracts

PDF/A-1 builds on PDF 1.4. PDF/A-2 and PDF/A-3 build on PDF 1.7, with PDF/A-3 permitting arbitrary embedded file types under its requirements. PDF/A-4 builds on PDF 2.0. These are distinct archival profiles, not successive quality settings.

Embedded fonts, color information and metadata help make the visual representation reproducible. Restrictions on encryption and external dependencies address the availability of archived content.

## Conversion is not a metadata edit

Adding an archival identification entry cannot turn an arbitrary PDF into a conforming archival document. The document's resources, features and relationships must satisfy the selected profile.

A useful conversion pipeline first identifies the target profile, then examines dependencies and transforms incompatible content. Validation belongs after generation as well as before it.

For enterprise document infrastructure, archival support matters because retention is a business requirement rather than a rendering preference. pdfShield includes archival document capabilities alongside its native processing and generation core.

References: [PDF Association standards resources](https://pdfa.org/resource/), ISO 19005 series.

[More about pdfShield](/projects/pdfshield/).
