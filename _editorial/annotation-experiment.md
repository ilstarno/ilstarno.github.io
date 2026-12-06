# Annotation preservation and flattening experiment

Run with Python and PyMuPDF 1.26.7 / pypdf 5.9.0 installed: `python _editorial/annotation-experiment.py`. Synthetic one-page fixture, default 72 dpi RGB render. No customer data. The original execution additionally exported PNG previews into a temporary directory for visual inspection; that export is omitted from the checked-in script. All final structural assertions passed. Initial assumption of two array entries was corrected after inspection found an automatic popup as a third entry. Initial equality assumption for deletion was rejected after raster comparison; pixel differences are reported rather than suppressed.

Observed output:

```text
subtypes ['/Highlight', '/Text', '/Popup']
subtypes []
subtypes []
PyMuPDF 1.26.7 pypdf 5.9.0
preserved 3 1 True False False True
flattened 0 0 False False True True
deleted 0 0 False False True True
All assertions passed
flattened vs shown (351, (27, 45, 148, 63))
deleted vs hidden (298, (31, 49, 145, 60))
flattened vs deleted (2830, (26, 44, 238, 118))
rewrite vs original (0, None)
rewrite hidden vs original hidden (0, None)
```

State columns: annotation count, /IRT edge count, equality with original shown raster, equality with original hidden raster, equality with own hidden raster, target text extractable. Difference coordinates are inclusive pixel extrema. PNGs visually inspected: original and flattened retain highlight and icon; deleted shows plain text. No second renderer or signed, tagged, rotated or multi-page fixture tested. Raster differences are observed, not attributed to a particular renderer mechanism. Not a pdfShield benchmark.
