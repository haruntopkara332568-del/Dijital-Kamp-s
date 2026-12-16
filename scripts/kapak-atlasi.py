#!/usr/bin/env python3
"""Hayalden Gerçeğe salonundaki 12 meslek kapağını tek atlasta birleştirir.

Girdi : asset-sources/kapaklar/atlas-onceki.webp  (değişmeyen 7 hücrenin kaynağı)
        asset-sources/kapaklar/<meslek>.png        (1254×1254, yeni kapaklar)
Çıktı : public/assets/walkable/career-portraits.webp (1448×1086, 4 sütun × 3 satır, WebP kalite 82)

Hücre eşlemesi src/data/discoveryCareerConfig.ts CAREER_LIST `portrait` alanıdır:
satır = portrait // 4, sütun = portrait % 4; hücre 362×362 ve çerçevesizdir.
Betik her seferinde atlas-onceki.webp'den başlar; böylece tekrar çalıştırmak kalite kaybı biriktirmez.

Kullanım: python scripts/kapak-atlasi.py
Gereksinim: Pillow, numpy
"""
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "asset-sources" / "kapaklar"
OUT = ROOT / "public" / "assets" / "walkable" / "career-portraits.webp"
COLUMNS, ROWS, CELL = 4, 3, 362
QUALITY = 82

# portrait hücre sırası -> kaynak dosyası (yalnız değişen kapaklar)
NEW_COVERS = {
    4: "mimar.png",
    6: "trafik-polisi.png",
    9: "bilim-insani.png",
    10: "ziraat-muhendisi.png",
    11: "deniz-biyologu.png",
}


def cell_box(index: int) -> tuple[int, int, int, int]:
    x, y = (index % COLUMNS) * CELL, (index // COLUMNS) * CELL
    return (x, y, x + CELL, y + CELL)


def main() -> int:
    base = Image.open(SOURCES / "atlas-onceki.webp").convert("RGB")
    if base.size != (COLUMNS * CELL, ROWS * CELL):
        print(f"Beklenmeyen atlas ölçüsü: {base.size}", file=sys.stderr)
        return 1

    atlas = base.copy()
    for index, name in NEW_COVERS.items():
        cover = Image.open(SOURCES / name).convert("RGB")
        if cover.width != cover.height:
            print(f"{name}: kare değil {cover.size}", file=sys.stderr)
            return 1
        atlas.paste(cover.resize((CELL, CELL), Image.LANCZOS), cell_box(index)[:2])

    buffer = io.BytesIO()
    atlas.save(buffer, "WEBP", quality=QUALITY, method=6)
    OUT.write_bytes(buffer.getvalue())

    # Değişmeyen hücrelerin kayıplı yeniden kodlamadan sonraki farkı (WebP kayıplı olduğu için 0 olamaz).
    buffer.seek(0)
    decoded = Image.open(buffer).convert("RGB")
    kept = [i for i in range(COLUMNS * ROWS) if i not in NEW_COVERS]
    diffs = [
        np.abs(np.asarray(base.crop(cell_box(i))).astype(int) - np.asarray(decoded.crop(cell_box(i))).astype(int))
        for i in kept
    ]
    mse = float(np.mean([(d ** 2).mean() for d in diffs]))
    print(f"Yazıldı: {OUT.relative_to(ROOT)} ({OUT.stat().st_size} bayt, {decoded.size[0]}×{decoded.size[1]})")
    print(f"Değişmeyen hücreler {kept}: en büyük kanal farkı {max(int(d.max()) for d in diffs)}, "
          f"ortalama {np.mean([d.mean() for d in diffs]):.2f}, PSNR {10 * np.log10(255 ** 2 / mse):.1f} dB, "
          f"farklı piksel {sum(int((d.sum(axis=2) > 0).sum()) for d in diffs)}/{len(kept) * CELL * CELL}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
