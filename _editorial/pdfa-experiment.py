"""Targeted PDF/A declaration, font and encryption probes; not a validator."""
from pathlib import Path
from tempfile import TemporaryDirectory
from hashlib import sha256
from xml.etree import ElementTree as ET
import fitz
import pypdf
from pypdf import PdfReader

TEXT = 'ARCHIVE CONTROL 2026'
NS = 'http://www.aiim.org/pdfa/ns/id/'
XMP = '''<x:xmpmeta xmlns:x="adobe:ns:meta/">
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/">
<pdfaid:part>2</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance>
</rdf:Description></rdf:RDF></x:xmpmeta>'''


def generate(path, embedded=False, declared=False, encrypted=False):
    with fitz.open() as doc:
        page = doc.new_page(width=300, height=120)
        # MuPDF ships a font program accessible via its public Font API.
        if embedded:
            page.insert_font(fontname='ArchiveFont', fontbuffer=fitz.Font('helv').buffer)
        page.insert_text((20, 60), TEXT, fontname='ArchiveFont' if embedded else 'helv')
        if declared:
            doc.set_xml_metadata(XMP)
        if encrypted:
            doc.save(path, encryption=fitz.PDF_ENCRYPT_AES_256,
                     owner_pw='fixture-owner', user_pw='fixture-reader')
        else:
            doc.save(path)


def examine(path):
    reader = PdfReader(path, strict=True)
    encrypted = reader.is_encrypted
    if encrypted:
        assert reader.decrypt('fixture-reader')
    root = reader.trailer['/Root']
    declared = False
    if '/Metadata' in root:
        xmp = ET.fromstring(root['/Metadata'].get_data())
        declared = (xmp.findtext(f'.//{{{NS}}}part') == '2' and
                    xmp.findtext(f'.//{{{NS}}}conformance') == 'B')
    fonts = reader.pages[0]['/Resources']['/Font'].get_object()
    assert len(fonts) == 1
    font = next(iter(fonts.values())).get_object()
    if '/DescendantFonts' in font:
        font = font['/DescendantFonts'][0].get_object()
    descriptor = font.get('/FontDescriptor')
    descriptor = descriptor.get_object() if descriptor else {}
    embedded = any(key in descriptor for key in ('/FontFile', '/FontFile2', '/FontFile3'))
    assert reader.pages[0].extract_text().strip() == TEXT
    with fitz.open(path) as doc:
        if encrypted:
            assert doc.authenticate('fixture-reader')
        pixels = doc[0].get_pixmap(alpha=False).samples
        assert doc[0].get_text().strip() == TEXT
    return declared, embedded, encrypted, sha256(pixels).hexdigest()


def main():
    cases = {
        'ordinary': (False, False, False),
        'label only': (False, True, False),
        'label + font': (True, True, False),
        'label + font + encryption': (True, True, True),
    }
    print(f'PyMuPDF {fitz.VersionBind}; pypdf {pypdf.__version__}')
    with TemporaryDirectory() as folder:
        results = {}
        for i, (name, (embedded, declared, encrypted)) in enumerate(cases.items()):
            path = Path(folder) / f'{i}.pdf'
            generate(path, embedded, declared, encrypted)
            result = examine(path)
            assert result[:3] == (declared, embedded, encrypted)
            results[name] = result
            print(f'{name}: declared={result[0]}, font_program={result[1]}, encrypted={result[2]}')
        assert results['ordinary'][3] == results['label only'][3]
        assert results['label + font'][3] == results['label + font + encryption'][3]
        print('ordinary vs label only: identical raster samples')
        print('embedded font vs encrypted embedded font: identical raster samples after authentication')
        print('All targeted assertions passed; no PDF/A conformance verdict issued.')


if __name__ == '__main__':
    main()
