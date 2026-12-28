#!/usr/bin/env python3
"""Rebuild kb/textbooks.json.gz from the two textbooks in books/.
Givone has a text layer; Hamacher is scanned, so it is OCR'd (needs poppler-utils and tesseract)."""
import gzip, json, os, re, subprocess, sys, tempfile
from pathlib import Path
BOOKS = [('givone', 'Digital Principles and Design', 'Donald D. Givone', 'givone.pdf'),
         ('hamacher', 'Computer Organization, 5th edition', 'Hamacher, Vranesic and Zaky', 'hamacher.pdf')]

def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout

def pages(pdf, cache):
    text = run('pdftotext', str(pdf), '-').split('\f')
    count = int(re.search(r'Pages:\s+(\d+)', run('pdfinfo', str(pdf))).group(1))
    if sum(map(len, text)) > count * 200:
        return text[:count]
    out = []
    with tempfile.TemporaryDirectory() as tmp:
        for n in range(1, count + 1):
            ready = cache / f'{n}.txt' if cache else None
            if ready and ready.exists():
                out.append(ready.read_text()); continue
            run('pdftoppm', '-f', str(n), '-l', str(n), '-r', '150', '-gray', '-png', '-singlefile', str(pdf), f'{tmp}/p')
            out.append(run('tesseract', f'{tmp}/p.png', 'stdout', '-l', 'eng'))
            os.remove(f'{tmp}/p.png')
    return out

def clean(t):
    t = re.sub(r'-\n(?=[a-z])', '', t)
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'(?<![.:?!\n])\n(?=[a-z(])', ' ', t)
    return re.sub(r'\n{2,}', '\n', t).strip()

root = Path(__file__).resolve().parent.parent
books, chunks = [], []
for key, title, author, name in BOOKS:
    pdf = root / 'books' / name
    cache = Path(sys.argv[1]) if key == 'hamacher' and len(sys.argv) > 1 else None
    all_pages = pages(pdf, cache)
    books.append({'id': key, 'title': title, 'author': author, 'file': name, 'pages': len(all_pages)})
    for n, page in enumerate(all_pages, 1):
        body = clean(page)
        # Skip front matter, contents and index pages: they match everything and explain nothing.
        if n < 22 and key == 'givone' or n < 20 and key == 'hamacher' or len(body) < 200:
            continue
        if key == 'givone' and n > 705 or key == 'hamacher' and n > 795:
            continue
        lines, part = body.split('\n'), ''
        for line in lines:
            if len(part) + len(line) > 1400 and part:
                chunks.append([key, n, part]); part = ''
            part += line + '\n'
        if len(part) > 120:
            chunks.append([key, n, part])
(root / 'kb').mkdir(exist_ok=True)
with gzip.open(root / 'kb' / 'textbooks.json.gz', 'wt', encoding='utf-8') as f:
    json.dump({'books': books, 'chunks': chunks}, f, ensure_ascii=False, separators=(',', ':'))
print(len(chunks), 'passages from', len(books), 'books')
