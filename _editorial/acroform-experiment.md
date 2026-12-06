# AcroForm field value and presentation experiment

Run: python _editorial/acroform-experiment.py. Python dependencies: PyMuPDF 1.26.7 and pypdf 5.9.0. The script generates four two-page synthetic PDF 1.7 variants, inspects logical values via pypdf strict mode, hashes PyMuPDF raster samples at default resolution and flattens the partial variant. No external inputs or third-party media.

Observed console output:
```
PyMuPDF 1.26.7; pypdf 5.9.0
original: value=ALPHA; renders=AA; widgets=[1, 1]
value-only: value=BRAVO; renders=AA; widgets=[1, 1]
partial: value=BRAVO; renders=BA; widgets=[1, 1]
consistent: value=BRAVO; renders=BB; widgets=[1, 1]
flattened partial: value=None; renders=BA; widgets=[0, 0]
All assertions passed.
```

A and B denote equality with the corresponding reference raster, not OCR. One renderer, one simple text field, no signatures, no non-ASCII text, no pdfShield product testing; not a conformance or performance benchmark. Independent reproduction and broader fixture coverage outstanding.
