"""PNG/JPG -> WebP dönüştürücü (piksel ölçüsü değişmez, alfa korunur). Kullanım:
python scripts/gorsel-webp.py <dosya> <kalite> [alpha_kalite]   (kayıpsız için kalite = lossless)
Pillow gerektirir; depoya bağımlılık eklenmez."""
import os, sys
from PIL import Image
src, q = sys.argv[1], sys.argv[2]
aq = int(sys.argv[3]) if len(sys.argv) > 3 else 90
im = Image.open(src)
out = os.path.splitext(src)[0] + '.webp'
if q == 'lossless':
    im.save(out, 'WEBP', lossless=True, quality=100, method=6)
else:
    im.save(out, 'WEBP', quality=int(q), alpha_quality=aq, method=6)
a, b = Image.open(src), Image.open(out)
assert a.size == b.size, (a.size, b.size)
print(f"{src}: {os.path.getsize(src)//1000} KB -> {os.path.getsize(out)//1000} KB  {a.size} {a.mode}->{b.mode}")
