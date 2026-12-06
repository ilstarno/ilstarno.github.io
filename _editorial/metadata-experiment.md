# Metadata reconciliation and historical retention experiment

Run `python _editorial/metadata-experiment.py` using PyMuPDF 1.26.7 and pypdf 5.9.0. Executed with temporary, synthetic, unencrypted PDFs; assertions passed. The literal markers are invented test data, not personal information.

Observed standard output:

```text
original 'PRIVATE_INFO_7Q' {'x-default': 'PRIVATE_XMP_7Q', 'de': 'Beispiel'} (True, True)
info-only 'PUBLIC_TITLE' {'x-default': 'PRIVATE_XMP_7Q', 'de': 'Beispiel'} (True, True)
both-current 'PUBLIC_TITLE' {'x-default': 'PUBLIC_TITLE', 'de': 'Beispiel'} (True, True)
cleared-incremental None None (True, True)
cleared-rewrite None None (False, False)
Versions: 1.26.7 5.9.0
All assertions passed
```

pypdf printed six instances of "Xref table not zero-indexed. ID numbers for objects will be corrected." despite strict mode. All incremental saves preserved the immediately preceding byte sequence; all five variants had identical page text in both libraries and identical raster samples in PyMuPDF. Boolean pairs record literal ASCII marker presence. Not a general sanitization, XMP schema, conformance, signature, accessibility, multi-renderer or pdfShield test.
