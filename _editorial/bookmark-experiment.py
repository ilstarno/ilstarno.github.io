from io import BytesIO
import pymupdf as fitz
import pypdf
from pypdf import PdfReader, PdfWriter


def source(prefix):
    writer = PdfWriter()
    with fitz.open() as doc:
        for label in ('INTRO', 'DETAIL'):
            page = doc.new_page(width=300, height=200)
            page.insert_text((30, 60), f'{prefix} {label}', fontsize=16)
        writer.append(PdfReader(BytesIO(doc.tobytes())))
    parent = writer.add_outline_item(f'{prefix} introduction', 0)
    writer.add_outline_item(f'{prefix} detail', 1, parent=parent)
    writer.add_named_destination('intro', 0)
    output = BytesIO()
    writer.write(output)
    return output.getvalue()


def inspect(data):
    reader = PdfReader(BytesIO(data), strict=True)
    texts = [page.extract_text().strip() for page in reader.pages]
    def walk(items, level=1):
        for item in items:
            if isinstance(item, list):
                yield from walk(item, level + 1)
            else:
                index = reader.get_destination_page_number(item)
                yield (level, item.title, index, texts[index])
    return texts, list(walk(reader.outline)), {
        name: (reader.get_destination_page_number(dest), texts[reader.get_destination_page_number(dest)])
        for name, dest in reader.named_destinations.items()}, reader.page_labels


def save(writer):
    buf = BytesIO()
    writer.write(buf)
    return buf.getvalue()


a, b = source('A'), source('B')
writer = PdfWriter()
writer.append(PdfReader(BytesIO(a)))
writer.append(PdfReader(BytesIO(b)))
merged = save(writer)
print('versions', fitz.VersionBind, pypdf.__version__)
for name, data in [('A', a), ('B', b), ('merged', merged)]:
    print(name, inspect(data))
with fitz.open(stream=merged, filetype='pdf') as doc:
    before = doc.get_toc()
    doc.move_page(0, -1)
    moved = doc.tobytes()
    print('before TOC', before)
    print('after TOC', doc.get_toc())
    doc.set_page_labels([{'startpage':0,'prefix':'X-'},{'startpage':2,'prefix':'Y-','style':'D','firstpagenum':1}])
    labeled = doc.tobytes()
print('moved', inspect(moved))
print('labeled', inspect(labeled))
assert inspect(a)[2] == {'intro': (0, 'A INTRO')}
assert inspect(b)[2] == {'intro': (0, 'B INTRO')}
assert inspect(merged)[2] == {'intro': (0, 'A INTRO')}
assert [x[3] for x in inspect(merged)[1]] == ['A INTRO', 'A DETAIL', 'B INTRO', 'B DETAIL']
assert [x[2] for x in inspect(moved)[1]] == [3, 0, 1, 2]
assert [x[3] for x in inspect(moved)[1]] == [x[3] for x in inspect(merged)[1]]
assert inspect(moved)[2] == {'intro': (3, 'A INTRO')}
assert inspect(labeled)[3] == ['X-', 'X-', 'Y-1', 'Y-2']
assert inspect(labeled)[:3] == inspect(moved)[:3]
control = PdfWriter()
control.append(PdfReader(BytesIO(a)), excluded_fields=['/Annots'])
control.append(PdfReader(BytesIO(b)), excluded_fields=['/Annots'])
control.add_named_destination('B:intro', 2)
# Explicitly qualified additional destination; existing unqualified name remains.
qualified = save(control)
print('qualified', inspect(qualified))
assert inspect(qualified)[2] == {'intro': (0, 'A INTRO'), 'B:intro': (2, 'B INTRO')}
print('all assertions passed')
