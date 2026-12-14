"""Prepare public derivatives from the supplied references without copying the source PDF."""

import json
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, ByteStringObject, NameObject, TextStringObject


ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / 'references'
PUBLIC = ROOT / 'public'
MEDIA = PUBLIC / 'media'
MEDIA.mkdir(parents=True, exist_ok=True)


def optimize(source, destination, size=(1540, 1180), crop=None):
    with Image.open(source) as photo:
        photo = ImageOps.exif_transpose(photo).convert('RGB')
        if crop:
            photo = photo.crop(crop)
        if destination.stem == 'law-documents':
            draw = ImageDraw.Draw(photo)
            masks = [(.108, .172, .274, .272), (.306, .462, .974, .574), (.306, .691, .974, .871)]
            for left, top, right, bottom in masks:
                draw.rectangle((round(left * photo.width), round(top * photo.height), round(right * photo.width), round(bottom * photo.height)), fill='#2d3045')
        photo.thumbnail(size, Image.Resampling.LANCZOS)
        photo.save(destination, 'WEBP', method=6, quality=87)


optimize(REF / 'profile-photo.jpeg', MEDIA / 'naveen.webp', (660, 790))
variants = {
    'multiagent': {
        'legal_chat.png': ('law-chat', (0, 102, 1920, 1029)),
        'doc-analysis.png': ('law-upload', (0, 102, 1920, 1029)),
        'multi_doc.png': ('law-documents', (0, 102, 1920, 1029)),
    },
    'evently': {
        'evently.jpg': ('evently-catalog', None),
        'booking-dialog.jpg': ('evently-booking', None),
        'confirmation.jpg': ('evently-confirmation', None),
        'mobile.jpg': ('evently-mobile', None),
    },
    'plantx': {
        'detection.png': ('plantx-detection', None),
        'introduction.png': ('plantx-intro', None),
    },
}
for folder, files in variants.items():
    for filename, (name, crop) in files.items():
        optimize(REF / 'project-screenshots' / folder / filename, MEDIA / f'{name}.webp', crop=crop)

reader = PdfReader(next(REF.glob('*.pdf')))
first = reader.pages[0]
stream = first.get_contents()
contact = re.compile(r'([\w.+-]+@[\w.-]+\.[A-Za-z]{2,})\s*\|\s*(\+?[\d -]{10,})')
redacted = []
for args, operator in stream.operations:
    if operator == b'Tj' and args and isinstance(args[0], str):
        match = contact.fullmatch(args[0].strip())
        if match:
            redacted.append(match.groups())
assert len(redacted) == 1, 'Expected a single contact string in the source résumé'
email, phone = redacted[0]
stream.operations = [
    (ArrayObject([TextStringObject(email)]), op)
    if op == b'Tj' and args and isinstance(args[0], str) and contact.fullmatch(args[0].strip())
    else (args, op)
    for args, op in stream.operations
]
first.replace_contents(stream)
writer = PdfWriter()
resume_edits = {
    'linkedin.com/naveenm | github.com/naveen9850': 'linkedin.com/in/naveenm | github.com/naveen9850',
    'Blockchain Intern | Plasmid Innovation Pvt Ltd': 'Unpaid Blockchain Internship | Plasmid Innovation Pvt Ltd',
    'Jan 2026 - Present (as listed in original resume)': 'Program began January 2026',
}
for page in reader.pages:
    page_stream = page.get_contents()
    updated = []
    for args, op in page_stream.operations:
        if op == b'Tj' and args:
            text = args[0]
            if isinstance(text, str) and text in resume_edits:
                args = ArrayObject([TextStringObject(resume_edits[text])])
            if isinstance(text, bytes) and b'partially stressed and stressed crops' in text:
                args = ArrayObject([ByteStringObject(b'\x7f Built a seven-class crop stress image classifier with a web interface for')])
        updated.append((args, op))
    page_stream.operations = updated
    page.replace_contents(page_stream)
    if '/Annots' in page:
        annotations = page['/Annots']
        page[NameObject('/Annots')] = ArrayObject([
            ref for ref in annotations
            if not str(ref.get_object().get('/A', {}).get('/URI', '')).lower().startswith('tel:')
        ])
    writer.add_page(page)
writer.add_metadata({'/Title': 'Naveen Mustipalli — Public Résumé', '/Author': 'Naveen Mustipalli'})
target = PUBLIC / 'naveen-mustipalli-resume.pdf'
with target.open('wb') as output:
    writer.write(output)
test = PdfReader(target)
assert len(test.pages) == len(reader.pages)
assert email in (test.pages[0].extract_text() or '')
assert 'Program began January 2026' in (test.pages[1].extract_text() or '')
assert 'seven-class crop stress' in (test.pages[1].extract_text() or '')
assert all(phone not in (page.extract_text() or '') for page in test.pages)
assert phone.encode() not in target.read_bytes()
for page in test.pages:
    assert phone.encode() not in page.get_contents().get_data()

path = ROOT / 'src' / 'content' / 'public-contact.json'
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text(json.dumps({'email': email}, indent=2) + '\n', encoding='utf-8')
print('Optimized real reference assets and verified a phone-free public résumé.')
