import hashlib
from io import BytesIO

import pymupdf as fitz
from pypdf import PdfReader, __version__ as pypdf_version


def snapshot(data):
    reader = PdfReader(BytesIO(data), strict=True)
    refs = reader.pages[0].get('/Annots', [])
    annotations = [r.get_object() for r in refs]
    print('subtypes', [str(a.get('/Subtype')) for a in annotations])
    reply_edges = sum('/IRT' in a for a in annotations)
    for a in annotations:
        if '/IRT' in a:
            assert a.raw_get('/IRT').idnum in {r.idnum for r in refs}
    with fitz.open(stream=data, filetype='pdf') as doc:
        page = doc[0]
        def pixels(annots):
            return hashlib.sha256(page.get_pixmap(annots=annots).samples).hexdigest()
        return (len(annotations), reply_edges, pixels(True), pixels(False),
                'REVIEW TARGET' in page.get_text())


def derive(data, mode):
    with fitz.open(stream=data, filetype='pdf') as doc:
        if mode == 'bake':
            doc.bake(annots=True, widgets=False)
        elif mode == 'delete':
            page = doc[0]
            while page.first_annot:
                page.delete_annot(page.first_annot)
        return doc.tobytes(garbage=4, deflate=True)


with fitz.open() as doc:
    page = doc.new_page(width=300, height=200)
    page.insert_text((30, 60), 'REVIEW TARGET', fontsize=14)
    highlight = page.add_highlight_annot(page.search_for('REVIEW TARGET', quads=True))
    highlight.set_info(content='Check wording', title='Reviewer A')
    highlight.update()
    parent = highlight.xref
    reply = page.add_text_annot((220, 100), 'Wording reviewed')
    reply.set_irt_xref(parent)
    reply.update()
    original = doc.tobytes()

states = {name: snapshot(data) for name, data in [
    ('preserved', original), ('flattened', derive(original, 'bake')),
    ('deleted', derive(original, 'delete'))]}
base, flat, deleted = states.values()
assert base[:2] == (3, 1)
assert flat[:2] == deleted[:2] == (0, 0)
assert all(state[4] for state in states.values())
assert base[2] != base[3]
assert deleted[2] == deleted[3]
assert flat[2] == flat[3]
assert flat[2] != deleted[2]
print('PyMuPDF', fitz.VersionBind, 'pypdf', pypdf_version)
for name, (count, edges, shown, hidden, text) in states.items():
    print(name, count, edges, shown == base[2], shown == base[3], shown == hidden, text)
print('All assertions passed')


def raster(data, annots=True):
    with fitz.open(stream=data, filetype='pdf') as doc:
        p = doc[0].get_pixmap(annots=annots)
        return p.width, p.height, p.samples


def difference(a, b):
    w, h, x = a
    assert (w, h) == b[:2]
    y = b[2]
    points = [(i // 3 % w, i // 3 // w) for i in range(0, len(x), 3)
              if x[i:i+3] != y[i:i+3]]
    return len(points), (min(p[0] for p in points), min(p[1] for p in points),
                         max(p[0] for p in points), max(p[1] for p in points)) if points else None


print('flattened vs shown', difference(raster(derive(original, 'bake')), raster(original)))
print('deleted vs hidden', difference(raster(derive(original, 'delete')), raster(original, False)))
print('flattened vs deleted', difference(raster(derive(original, 'bake')), raster(derive(original, 'delete'))))
print('rewrite vs original', difference(raster(derive(original, 'rewrite')), raster(original)))
print('rewrite hidden vs original hidden', difference(raster(derive(original, 'rewrite'), False), raster(original, False)))
