from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
import re
import pymupdf as m
from pypdf import PdfReader, __version__ as pypdf_version


def last_xref(data):
    return int(re.findall(rb'startxref\s+(\d+)\s+%%EOF', data)[-1])


def inspect(label, data, title):
    pos = last_xref(data)
    kind = 'table' if data[pos:pos+4] == b'xref' else 'stream'
    reader = PdfReader(BytesIO(data), strict=True)
    with m.open(stream=data, filetype='pdf') as doc:
        assert reader.metadata.title == doc.metadata['title'] == title
        assert len(reader.pages) == len(doc) == 1
        assert reader.pages[0].extract_text().strip() == doc[0].get_text().strip() == 'Index experiment'
        assert not doc.is_repaired
        pixels = doc[0].get_pixmap().samples
        print(label, 'bytes=', len(data), 'startxref=', pos, 'kind=', kind,
              'compressed_objects=', len(reader.xref_objStm), 'title=', title)
    return pos, kind, pixels


print('PyMuPDF', m.VersionBind, 'pypdf', pypdf_version)
with TemporaryDirectory() as tmp:
    path = Path(tmp) / 'base.pdf'
    with m.open() as doc:
        doc.new_page().insert_text((72, 72), 'Index experiment')
        doc.set_metadata({'title': 'Original'})
        doc.save(path, no_new_id=True, use_objstms=0)
        compressed = doc.tobytes(no_new_id=True, use_objstms=1, deflate=True)
    base = path.read_bytes()
    old, old_kind, pixels = inspect('base', base, 'Original')
    _, packed_kind, packed_pixels = inspect('packed', compressed, 'Original')
    assert old_kind == 'table' and packed_kind == 'stream'
    assert packed_pixels == pixels
    with m.open(path) as doc:
        doc.set_metadata({'title': 'Revised'})
        doc.saveIncr()
    updated = path.read_bytes()
    new, _, revised_pixels = inspect('updated', updated, 'Revised')
    assert updated.startswith(base) and new > len(base)
    with m.open(path) as doc:
        assert int(doc.xref_get_key(-1, 'Prev')[1]) == old
    assert revised_pixels == pixels
    inspect('original prefix', updated[:len(base)], 'Original')
    print('prefix preserved; Prev matches original startxref; rendered pixels equal; assertions passed')
