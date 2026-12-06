"""
Göbeklitepe Arkeolog Deneyimi — Tek Seferlik Görsel Hazırlama Betiği

yeni-gorseller/ klasöründeki pembe arka planlı (yaklaşık #FF2E97) Deniz ve Selin
arkeolog şeritlerini şeffaflaştırır, kenar renk bulaşmasını (despill) temizler,
tüm pozları aynı taban çizgisi ve yatay gövde merkezine hizalayarak
public/assets/walkable/gobeklitepe/ altına WebP olarak kaydeder.

Kullanım:
    python scripts/prepare_gobeklitepe_assets.py
"""

from __future__ import annotations

import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "yeni-gorseller"
OUT_DIR = ROOT / "public" / "assets" / "walkable" / "gobeklitepe"
SCRATCH_DIR = Path(
    r"C:\Users\PC\.gemini\antigravity\brain\4bfa9948-7625-429a-a45b-ae203d9b0976\scratch"
)

# Normalize edilen tüm karakter poz tuvali (ayak tabanı her karede y = FOOT_BASELINE_Y)
CANVAS_W = 280
CANVAS_H = 340
TARGET_CHAR_H = 316
FOOT_BASELINE_Y = 330


def remove_magenta_bg(img: Image.Image) -> Image.Image:
    """
    Macenta arka planı (#FF2E97) şeffaflaştırır; sıcak ten, kahverengi yelek/bot,
    haki pantolon ve krem taş tonlarını koruyarak pembe kenar halkasını ve
    yansıma bulaşmasını temizler.
    """
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    # 1. Geçiş: Macenta chroma-key (min(R-G, B-G) belirgin biçimde yüksek pikseller)
    alpha_map = [[255] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            # Gerçek pembe/macenta: hem R hem B, G'den belirgin yüksek ve R > B*0.85
            magenta_excess = min(r - g, b - g)
            if magenta_excess > 72 and r > 150 and b > 85:
                alpha_map[y][x] = 0
            elif magenta_excess > 24 and r > 110 and b > 65:
                # Yumuşak kenar alfa geçişi
                t = (magenta_excess - 24) / (72 - 24)
                alpha_map[y][x] = max(0, min(255, int(round(255 * (1.0 - t)))))

    # 2. Geçiş: Yarı şeffaf kenarlarda ve 3 px çevresinde pembe renk bulaşmasını (despill) temizle
    near_edge = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if alpha_map[y][x] < 245:
                for dy in range(-3, 4):
                    ny = y + dy
                    if 0 <= ny < h:
                        for dx in range(-3, 4):
                            nx = x + dx
                            if 0 <= nx < w:
                                near_edge[ny][nx] = True

    for y in range(h):
        for x in range(w):
            a = alpha_map[y][x]
            if a == 0:
                px[x, y] = (0, 0, 0, 0)
                continue
            r, g, b, _ = px[x, y]

            # Kenar piksellerinde macenta spill bastırma
            if near_edge[y][x]:
                # Macenta fazlasını (R ve B'nin G üzerindeki ortak fazlasını) bastır
                if b > g and r > g:
                    # Sıcak ten/kahverengi tonlarda R > G > B olur; burada B > G yalnızca macenta bulaşmasıdır
                    spill = min(r - g, b - g)
                    if spill > 0:
                        b = max(0, b - int(spill * 1.15))
                        r = max(g, r - int(spill * 0.65))
                if a < 220 and b > g - 6:
                    # Yarı şeffaf saçaklarda pembe tonu nötrleştir
                    b = min(b, g)
                    if r > g + 45:
                        r = int(r * 0.8 + g * 0.2)
            else:
                # İç gölgelerde (ör. pantolon/bot kenarı) hafif pembe stüdyo yansımasını bastır
                spill = min(r - g, b - g)
                if spill > 10 and b > g + 8:
                    b = max(g, b - int(spill * 0.85))
                    r = max(g, r - int(spill * 0.45))

            # Çok zayıf artık pikselleri temizle
            if a < 24:
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = (max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b)), a)

    return rgba


def normalize_pose(cell: Image.Image) -> Image.Image:
    """
    Hücreyi sınır kutusundan keser, hedef karakter yüksekliğine ölçekler,
    ayak tabanlarını FOOT_BASELINE_Y hizasına ve gövde ağırlık merkezini
    (alt %55 gövde/bacak pikselleri) CANVAS_W/2'ye yerleştirir.
    """
    clean = remove_magenta_bg(cell)
    bbox = clean.getbbox()
    if not bbox:
        return Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))

    cropped = clean.crop(bbox)
    cw, ch = cropped.size
    scale = TARGET_CHAR_H / ch
    nw = max(1, int(round(cw * scale)))
    nh = TARGET_CHAR_H
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    # Yatay hizalama: uzatılmış kolun karakteri kaydırmaması için bacak/ayak bandının (alt %45)
    # ağırlık merkezini CANVAS_W // 2'ye hizala.
    px = resized.load()
    sum_x = 0
    count = 0
    for y in range(int(nh * 0.55), nh):
        for x in range(nw):
            if px[x, y][3] > 128:
                sum_x += x
                count += 1
    anchor_x = (sum_x / count) if count > 0 else (nw / 2)

    canvas = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    paste_x = int(round(CANVAS_W / 2 - anchor_x))
    paste_y = FOOT_BASELINE_Y - nh
    canvas.paste(resized, (paste_x, paste_y), resized)
    return canvas


def split_three_cells(path: Path) -> list[Image.Image]:
    img = Image.open(path).convert("RGBA")
    w, h = img.size
    third = w / 3.0
    cells = []
    for i in range(3):
        x0 = int(round(i * third))
        x1 = int(round((i + 1) * third))
        cells.append(img.crop((x0, 0, x1, h)))
    return cells


def build_verification_sheet(poses: list[tuple[str, Image.Image]]) -> None:
    cols = len(poses)
    pad = 16
    w = cols * (CANVAS_W + pad) + pad
    h = 2 * (CANVAS_H + 36) + pad * 2
    sheet = Image.new("RGB", (w, h), (18, 22, 32))
    draw = ImageDraw.Draw(sheet)

    bgs = [(18, 24, 38), (235, 225, 206)]
    for row, bg_col in enumerate(bgs):
        y_off = pad + row * (CANVAS_H + 36)
        draw.rectangle([0, y_off - 4, w, y_off + CANVAS_H + 30], fill=bg_col)
        for col, (label, spr) in enumerate(poses):
            x_off = pad + col * (CANVAS_W + pad)
            sheet.paste(spr, (x_off, y_off), spr)
            # Taban ve dikey merkez kılavuz çizgisi
            draw.line(
                [(x_off, y_off + FOOT_BASELINE_Y), (x_off + CANVAS_W, y_off + FOOT_BASELINE_Y)],
                fill=(0, 210, 170),
                width=1,
            )
            draw.line(
                [(x_off + CANVAS_W // 2, y_off), (x_off + CANVAS_W // 2, y_off + CANVAS_H)],
                fill=(255, 200, 40),
                width=1,
            )
            txt_col = (240, 244, 250) if row == 0 else (30, 24, 18)
            draw.text((x_off + 6, y_off + CANVAS_H + 6), label, fill=txt_col)

    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)
    sheet.save(SCRATCH_DIR / "verify_gobeklitepe_sprites.png")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Arka planı (1536x1024) ve tilki kabartması yakın plan kırpımını kaydet
    bg_src = SRC_DIR / "gobeklitepe-kazi-alani.webp"
    bg = Image.open(bg_src).convert("RGB")
    if bg.size != (1536, 1024):
        bg = bg.resize((1536, 1024), Image.Resampling.LANCZOS)
    bg.save(OUT_DIR / "gobeklitepe-kazi-alani.webp", "WEBP", quality=90)

    # Tilki kabartmalı dikilitaş yakın plan görseli (arka plandan net kırpım)
    fox_crop = bg.crop((292, 376, 444, 566)).resize((380, 475), Image.Resampling.LANCZOS)
    fox_crop = fox_crop.filter(ImageFilter.UnsharpMask(radius=1.2, percent=95, threshold=2))
    fox_crop.save(OUT_DIR / "tilki-kabartmasi-yakin.webp", "WEBP", quality=92)

    # 2. Deniz arkeolog pozları (1: bekleme, 2: karşılama, 3: çalışma)
    deniz_cells = split_three_cells(SRC_DIR / "deniz-arkeolog-sprite.png")
    deniz_names = ["deniz-pose-1.webp", "deniz-pose-2.webp", "deniz-pose-3.webp"]
    deniz_poses: list[tuple[str, Image.Image]] = []
    for name, cell in zip(deniz_names, deniz_cells):
        norm = normalize_pose(cell)
        norm.save(OUT_DIR / name, "WEBP", quality=92, method=6)
        deniz_poses.append((name.replace(".webp", ""), norm))

    # 3. Selin arkeolog pozları (1: bekleme, 2: karşılama — 3. poz Göbeklitepe'ye uygun olmadığı için kullanılmayacak)
    selin_cells = split_three_cells(SRC_DIR / "selin-arkeolog-sprite.png")
    selin_names = ["selin-pose-1.webp", "selin-pose-2.webp"]
    selin_poses: list[tuple[str, Image.Image]] = []
    for name, cell in zip(selin_names, selin_cells[:2]):
        norm = normalize_pose(cell)
        norm.save(OUT_DIR / name, "WEBP", quality=92, method=6)
        selin_poses.append((name.replace(".webp", ""), norm))

    build_verification_sheet(deniz_poses + selin_poses)

    for p in sorted(OUT_DIR.glob("*.webp")):
        im = Image.open(p)
        print(f"  {p.name:34s} {im.size[0]}x{im.size[1]}  {p.stat().st_size / 1024:6.1f} KB")


if __name__ == "__main__":
    main()
