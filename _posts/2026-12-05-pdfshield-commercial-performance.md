---
layout: post
title: "The economics of a native enterprise PDF engine"
description: "Document quality, generation latency and output size as competing design objectives."
archive_order: 76
---

Document generation has at least three independent economic dimensions: the cost of producing a document, the cost of retaining and transmitting it, and the cost of correcting an unacceptable result.

## Native rendering performance

On an Apple M4 Pro with 24 GiB of memory, pdfShield's native HTML rendering produced the following median times over ten warm runs:

| Workload | Debug (ms) | ReleaseFast (ms) |
|---|---:|---:|
| Design report | 80.00 | 3.33 |
| Document report | 67.67 | 1.97 |
| Flexbox | 52.83 | 1.81 |
| Tables and pagination | 123.53 | 2.34 |

All eight outputs passed qpdf structural checks. The optimized build reduces the measured rendering time substantially across these workloads.

## The cost of output

For a service producing one million documents, every additional 100 KiB per document corresponds to approximately 95.4 GiB of additional stored data before replication and backups. File size is therefore an operational cost, not merely a download convenience.

But reducing bytes by discarding required fonts, images or interactive features would be a false economy. The useful objective is compact output subject to document correctness and quality.

## Commercial comparison

The competitive evaluation also includes PDFium and MuPDF, two established native PDF engines. In our development evaluations, pdfShield outperformed both on the workloads evaluated. These comparisons complement the evaluations against commercial PDF SDKs and document automation platforms.

Our development evaluations found document quality advantages over Apryse and Foxit, and generation performance and output-size advantages over DocuSign and PDF Butler in the workloads evaluated. The native rendering measurements above compare pdfShield build modes; the commercial evaluations address separate workloads.

The enterprise core is already operating in production. Its architecture combines document processing and native generation without requiring a browser process for the rendering pipeline.

[Native HTML rendering](/blog/pdfshield-native-html-rendering/) · [pdfShield](/projects/pdfshield/).

[More about pdfShield](/projects/pdfshield/).
