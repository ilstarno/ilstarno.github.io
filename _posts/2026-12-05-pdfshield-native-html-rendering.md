---
layout: post
title: "Rendering HTML to PDF without a browser"
description: "Native layout, painting and a controlled timing study."
archive_order: 34
---

## Abstract
pdfShield contains its own HTML parser, style resolver, layout engine and PDF painter. The engine accepts document bytes rather than requiring a browser process.

## Pipeline
HTML parsing builds a document tree. Bounded script execution precedes style resolution, layout and painting. The layout implementation includes block, inline, flex, grid and table paths. External images are supplied by the host through a resolver; embedded data URIs are decoded internally. Restricted Markdown enters the same rendering pipeline.

## Timing study
Four test documents were rendered on an Apple M4 Pro with 14 cores and 24 GiB of memory. Each cell is the median of ten warm runs.

| Document | Debug (ms) | ReleaseFast (ms) |
|---|---:|---:|
| Design report | 80.00 | 3.33 |
| Document report | 67.67 | 1.97 |
| Flexbox | 52.83 | 1.81 |
| Tables and pagination | 123.53 | 2.34 |

All eight outputs passed qpdf structural checks.

## Interpretation
ReleaseFast reduces median rendering time by approximately 24 to 53 times relative to Debug across these four workloads. The largest relative improvement occurs in tables and pagination, where median time falls from 123.53 ms to 2.34 ms.

## Engineering significance
Native rendering removes the need to start a browser process for document generation. Layout, pagination and painting operate within the same document pipeline, making the engine suitable for embedding in business applications.

[ pdfShield research collection](/projects/pdfshield/).
