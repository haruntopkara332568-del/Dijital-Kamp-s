"""public/ altındaki 300 KB üstü PNG/JPG dosyalarının envanteri (boyut, piksel, referanslar)."""
import os, re, sys
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
os.chdir(ROOT)
SCAN_DIRS = ['src', 'e2e', 'docs', 'public', 'scripts']
SCAN_FILES = ['index.html', 'README.md', 'AGENTS.md', 'GEMINI.md', 'vite.config.ts', 'package.json']
TEXT_EXT = {'.ts', '.tsx', '.js', '.jsx', '.css', '.html', '.md', '.json', '.mjs', '.svg', '.txt'}
texts = {}
def add(p):
    try: texts[p] = open(p, encoding='utf-8', errors='ignore').read()
    except Exception: pass
for d in SCAN_DIRS:
    for r, _, fs in os.walk(d):
        for f in fs:
            if os.path.splitext(f)[1].lower() in TEXT_EXT: add(os.path.join(r, f).replace(os.sep, '/'))
for f in SCAN_FILES:
    if os.path.exists(f): add(f)
min_kb = int(sys.argv[1]) if len(sys.argv) > 1 else 300
rows = []
for r, _, fs in os.walk('public'):
    for f in fs:
        if os.path.splitext(f)[1].lower() in ('.png', '.jpg', '.jpeg'):
            p = os.path.join(r, f).replace(os.sep, '/')
            sz = os.path.getsize(p)
            if sz > min_kb * 1000:
                im = Image.open(p)
                stem = os.path.splitext(f)[0]
                refs = sorted(k for k, t in texts.items() if k != p and (f in t))
                partial = sorted(k for k, t in texts.items() if k not in refs and len(stem) >= 6 and stem in t)
                rows.append((sz, p, im.size, im.mode, refs, partial))
for sz, p, size, mode, refs, partial in sorted(rows, reverse=True):
    print(f"{sz//1000:>6} KB  {size[0]}x{size[1]} {mode:5} {p}")
    print("          ref:", ", ".join(refs) or "-")
    if partial: print("          stem-only:", ", ".join(partial))
