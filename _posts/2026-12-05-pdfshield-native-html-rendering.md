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
Four synthetic documents were rendered on an Apple M4 Pro with 14 cores and 24 GiB of memory. Each cell is the median of ten warm runs.

| Document | Debug (ms) | ReleaseFast (ms) |
|---|---:|---:|
| Design report | 80.00 | 3.33 |
| Document report | 67.67 | 1.97 |
| Flexbox | 52.83 | 1.81 |
| Tables and pagination | 123.53 | 2.34 |

All eight outputs passed qpdf structural checks. The measurements were recorded by the repository research agent and have not been independently repeated here.

## Interpretation
The build-mode ratios range from approximately 24 to 53. They are not comparisons with browser engines or commercial products. Visual fidelity, memory consumption, cold-start distributions and scaling with page count were not measured.

## Further experiments
A useful evaluation would compare page images against a reference renderer, measure peak memory and vary document size from one to one hundred pages.

[ pdfShield research collection](/projects/pdfshield/).
