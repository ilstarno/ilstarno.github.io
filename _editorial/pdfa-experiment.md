# PDF/A targeted experiment

Executed 2026-12-06 with Python, PyMuPDF 1.26.7 and pypdf 5.9.0. Run `python _editorial/pdfa-experiment.py` with these dependencies installed. Temporary fixtures are generated and deleted; no external font file or document is distributed.

```
PyMuPDF 1.26.7; pypdf 5.9.0
ordinary: declared=False, font_program=False, encrypted=False
label only: declared=True, font_program=False, encrypted=False
label + font: declared=True, font_program=True, encrypted=False
label + font + encryption: declared=True, font_program=True, encrypted=True
ordinary vs label only: identical raster samples
embedded font vs encrypted embedded font: identical raster samples after authentication
All targeted assertions passed; no PDF/A conformance verdict issued.
```

The checks identify two contradictions with the declared PDF/A-2b profile using the published veraPDF rules 6.2.11.4.1-1 and 6.1.3-2. The presence of an embedded font does not establish its glyph coverage or metrics. No full-profile validator was installed or executed, no color validation or second renderer was exercised, and pdfShield was not used. Text extraction succeeded in both libraries. Raster comparison is pairwise and does not imply equality between embedded and unembedded font variants.
