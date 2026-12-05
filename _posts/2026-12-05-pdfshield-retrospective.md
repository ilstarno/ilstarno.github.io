---
layout: post
title: "Why I wanted to understand PDF"
description: "A retrospective on the document processing problems behind pdfShield."
archive_order: 9
---

PDF is one of those formats that looks simple from the outside. You open a document, read it, perhaps sign it, and move on. Building software that handles those documents is a different matter.

What interests me is the relationship between the document itself and the business process around it. Generating a document is only one part of the job. It may need to be filled in, signed, stored securely or passed to another application. A business should be able to change that workflow without having to replace everything underneath it.

That is the motivation behind pdfShield, a PDF processing engine I developed in Zig with SDKs for integration into other applications.

I wanted a reusable foundation rather than another application tied to a single workflow. There is a considerable difference between making a PDF look right on screen and handling its internal structure correctly. Fonts, objects, document updates and signatures all deserve careful treatment.

I don't think every company should build its own document engine. The decision depends on the requirements, the maintenance burden and how important control over document processing is to the business.

For me, the interesting part is taking a complicated standard and making it useful to other software.

<figure class="technical-figure">
  <img src="/assets/diagrams/pdfshield-retrospective.svg" alt="Document processing boundaries" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. A reusable document engine separates parsing from application workflows.</figcaption>
</figure>

[More about pdfShield](/projects/pdfshield/)
