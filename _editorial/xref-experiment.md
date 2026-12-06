# Cross-reference experiment

Run `python _editorial/xref-experiment.py` with PyMuPDF 1.26.7 and pypdf 5.9.0. Fixtures are synthetic, temporary and contain no personal information. Observed combined output:

    Xref table not zero-indexed. ID numbers for objects will be corrected.
    PyMuPDF 1.26.7 pypdf 5.9.0
    base bytes= 749 startxref= 517 kind= table compressed_objects= 0 title= Original
    packed bytes= 711 startxref= 520 kind= stream compressed_objects= 4 title= Original
    updated bytes= 960 startxref= 786 kind= table compressed_objects= 0 title= Revised
    original prefix bytes= 749 startxref= 517 kind= table compressed_objects= 0 title= Original
    prefix preserved; Prev matches original startxref; rendered pixels equal; assertions passed

The warning was emitted despite strict=True; no repair was reported by PyMuPDF. Neither observation certifies full conformance. Rendering comparison was within one engine; both libraries checked metadata, page count and text. Deflation was also enabled in the packed case, so size differences cannot isolate the effect of object streams. No timings, hybrid conflict fixtures, encryption, signatures, pdfShield code, independent reruns or full conformance testing. The regex is only for the generated fixtures, not a production parser. Sources: ISO 32000-2 clause 7 published errata; PDF Association glossary and open issue 237; qpdf implementation notes; PyMuPDF save API. No imported artwork.
