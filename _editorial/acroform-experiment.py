"""Synthetic two-widget field: logical value vs persisted appearance.
Run with Python, pypdf and PyMuPDF; no external files required.
"""
import io
import hashlib
import tempfile
from pathlib import Path
import pymupdf
import pypdf


def stream(data, extra=''):
    data = data.encode('ascii')
    return f'<< /Length {len(data)} {extra} >>\nstream\n'.encode() + data + b'\nendstream'


def appearance(label):
    return stream(f'q 0 0 0 RG 0.5 0.5 179 29 re S BT /F1 12 Tf 5 10 Td ({label}) Tj ET Q',
                  '/Type /XObject /Subtype /Form /BBox [0 0 180 30] /Resources << /Font << /F1 7 0 R >> >>')


def fixture(value, first, second):
    objects = [
        b'<< /Type /Catalog /Pages 2 0 R /AcroForm 3 0 R >>',
        b'<< /Type /Pages /Count 2 /Kids [4 0 R 5 0 R] >>',
        b'<< /Fields [6 0 R] /NeedAppearances false /DR << /Font << /F1 7 0 R >> >> /DA (/F1 12 Tf 0 g) >>',
        b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 100] /Resources << >> /Contents 8 0 R /Annots [9 0 R] >>',
        b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 100] /Resources << >> /Contents 8 0 R /Annots [10 0 R] >>',
        f'<< /FT /Tx /T (reference) /TU (Reference code) /V ({value}) /Kids [9 0 R 10 0 R] >>'.encode(),
        b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        stream(''),
        b'<< /Type /Annot /Subtype /Widget /Parent 6 0 R /P 4 0 R /Rect [30 35 210 65] /F 4 /AP << /N 11 0 R >> >>',
        b'<< /Type /Annot /Subtype /Widget /Parent 6 0 R /P 5 0 R /Rect [30 35 210 65] /F 4 /AP << /N 12 0 R >> >>',
        appearance(first), appearance(second),
    ]
    out = bytearray(b'%PDF-1.7\n%\xe2\xe3\xcf\xd3\n')
    offsets = [0]
    for i, obj in enumerate(objects, 1):
        offsets.append(len(out))
        out.extend(f'{i} 0 obj\n'.encode() + obj + b'\nendobj\n')
    xref = len(out)
    out.extend(f'xref\n0 {len(offsets)}\n0000000000 65535 f \n'.encode())
    for pos in offsets[1:]:
        out.extend(f'{pos:010d} 00000 n \n'.encode())
    out.extend(f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode())
    return bytes(out)


def inspect(data):
    reader = pypdf.PdfReader(io.BytesIO(data), strict=True)
    fields = reader.get_fields() or {}
    value = fields['reference']['/V'] if fields else None
    with pymupdf.open(stream=data, filetype='pdf') as doc:
        hashes = [hashlib.sha256(p.get_pixmap().samples).hexdigest() for p in doc]
        widgets = [sum(1 for _ in p.widgets()) for p in doc]
    return value, hashes, widgets


def main():
    print(f'PyMuPDF {pymupdf.__version__}; pypdf {pypdf.__version__}')
    variants = {
        'original': fixture('ALPHA', 'ALPHA', 'ALPHA'),
        'value-only': fixture('BRAVO', 'ALPHA', 'ALPHA'),
        'partial': fixture('BRAVO', 'BRAVO', 'ALPHA'),
        'consistent': fixture('BRAVO', 'BRAVO', 'BRAVO'),
    }
    baseline = inspect(variants['original'])
    updated = inspect(variants['consistent'])
    assert baseline[1][0] == baseline[1][1]
    assert updated[1][0] == updated[1][1] != baseline[1][0]
    expected = {'original': 'AA', 'value-only': 'AA', 'partial': 'BA', 'consistent': 'BB'}
    with tempfile.TemporaryDirectory() as directory:
        for name, data in variants.items():
            Path(directory, name + '.pdf').write_bytes(data)
            value, hashes, widgets = inspect(data)
            labels = ''.join('A' if h == baseline[1][i] else 'B' if h == updated[1][i] else '?' for i, h in enumerate(hashes))
            assert labels == expected[name] and widgets == [1, 1]
            assert value == ('ALPHA' if name == 'original' else 'BRAVO')
            print(f'{name}: value={value}; renders={labels}; widgets={widgets}')
        with pymupdf.open(stream=variants['partial'], filetype='pdf') as doc:
            doc.bake(annots=False, widgets=True)
            flattened = doc.tobytes(garbage=4)
        value, hashes, widgets = inspect(flattened)
        assert value is None and widgets == [0, 0]
        assert hashes == inspect(variants['partial'])[1]
        print(f'flattened partial: value={value}; renders=BA; widgets={widgets}')
    print('All assertions passed.')


if __name__ == '__main__':
    main()
