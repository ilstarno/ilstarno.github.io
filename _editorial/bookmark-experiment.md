# Outline and named-destination experiment

Run `python _editorial/bookmark-experiment.py` with PyMuPDF 1.26.7 and pypdf 5.9.0. Two synthetic two-page PDFs each have a parent and child outline and a named destination "intro". Observed in an actual Python run; final assertions passed. First attempted move_page(0, 4) was rejected; corrected to move_page(0, -1), the API's end-of-document position.

| State | Page text order | Outline target indices (zero-based) | Named destinations |
| --- | --- | --- | --- |
| A | A INTRO, A DETAIL | 0, 1 | intro: 0 |
| B | B INTRO, B DETAIL | 0, 1 | intro: 0 |
| merged | A INTRO, A DETAIL, B INTRO, B DETAIL | 0, 1, 2, 3 | intro: 0 |
| moved | A DETAIL, B INTRO, B DETAIL, A INTRO | 3, 0, 1, 2 | intro: 3 |
| labeled | A DETAIL, B INTRO, B DETAIL, A INTRO | 3, 0, 1, 2 | intro: 3 |
| qualified | A INTRO, A DETAIL, B INTRO, B DETAIL | 0, 1, 2, 3 | B:intro: 2; intro: 0 |

All inspected outlines retain title and nesting levels 1,2 per source; target text agrees with the intended marker. Labeled variant returned page_labels ['X-', 'X-', 'Y-1', 'Y-2']. PyMuPDF get_toc before move returned one-based indices 1,2,3,4; after move 4,1,2,3. The qualified variant explicitly adds B:intro rather than rewriting existing consumers. No links, external references, actual interactive reader, signature or structure destinations tested. No product benchmark or conformance claim.
