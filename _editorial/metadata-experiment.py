from pathlib import Path
from tempfile import TemporaryDirectory
from io import BytesIO
import pymupdf as fitz
import pypdf
from pypdf import PdfReader


def packet(title):
    return f'''<x:xmpmeta xmlns:x="adobe:ns:meta/">
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:title><rdf:Alt><rdf:li xml:lang="x-default">{title}</rdf:li><rdf:li xml:lang="de">Beispiel</rdf:li></rdf:Alt></dc:title>
</rdf:Description></rdf:RDF></x:xmpmeta>'''


def inspect(label, data, expected_info, expected_xmp, historical):
    reader = PdfReader(BytesIO(data), strict=True)
    info = reader.metadata.title if reader.metadata else None
    xmp = reader.xmp_metadata.dc_title if reader.xmp_metadata else None
    markers = tuple(s in data for s in (b'PRIVATE_INFO_7Q', b'PRIVATE_XMP_7Q'))
    assert info == expected_info, (label, info)
    assert xmp == expected_xmp, (label, xmp)
    assert markers == historical, (label, markers)
    assert reader.pages[0].extract_text().strip() == 'PUBLIC PAGE'
    with fitz.open(stream=data, filetype='pdf') as doc:
        assert doc[0].get_text().strip() == 'PUBLIC PAGE'
        raster = doc[0].get_pixmap().samples
    print(label, repr(info), repr(xmp), markers)
    return raster


with TemporaryDirectory() as tmp:
    path = Path(tmp) / 'original.pdf'
    with fitz.open() as doc:
        doc.new_page().insert_text((72, 72), 'PUBLIC PAGE')
        doc.set_metadata({'title': 'PRIVATE_INFO_7Q'})
        doc.set_xml_metadata(packet('PRIVATE_XMP_7Q'))
        doc.save(path, deflate=False)
    original = path.read_bytes()
    original_xmp = {'x-default': 'PRIVATE_XMP_7Q', 'de': 'Beispiel'}
    expected_public = {'x-default': 'PUBLIC_TITLE', 'de': 'Beispiel'}
    baseline = inspect('original', original, 'PRIVATE_INFO_7Q', original_xmp, (True, True))
    with fitz.open(path) as doc:
        doc.set_metadata({'title': 'PUBLIC_TITLE'})
        doc.saveIncr()
    partial = path.read_bytes()
    assert partial.startswith(original)
    assert inspect('info-only', partial, 'PUBLIC_TITLE', original_xmp, (True, True)) == baseline
    with fitz.open(path) as doc:
        doc.set_xml_metadata(packet('PUBLIC_TITLE'))
        doc.saveIncr()
    both = path.read_bytes()
    assert both.startswith(partial)
    assert inspect('both-current', both, 'PUBLIC_TITLE', expected_public, (True, True)) == baseline
    with fitz.open(path) as doc:
        doc.set_metadata({})
        doc.del_xml_metadata()
        doc.saveIncr()
    cleared = path.read_bytes()
    assert cleared.startswith(both)
    assert inspect('cleared-incremental', cleared, None, None, (True, True)) == baseline
    with fitz.open(path) as doc:
        rewritten = doc.tobytes(garbage=4, deflate=False)
    assert inspect('cleared-rewrite', rewritten, None, None, (False, False)) == baseline
    print('Versions:', fitz.VersionBind, pypdf.__version__)
    print('All assertions passed')
