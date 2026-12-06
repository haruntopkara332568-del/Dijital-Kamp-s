"""
Tek seferlik Ay görevi görsel hazırlama betiği (Pillow tabanlı, ek bağımlılık yok).
- yeni-gorseller/ altındaki macenta (#FF2E97) arka planlı kaynak görselleri temizler (chroma key + despill).
- İniş aracının 3 durumunu ortak tuvalde 560 px genişlikte WebP (alfa) olarak dışa aktarır ve önemli noktaları ölçer.
- Astronot duruş ve yürüme karelerini aynı boyutlu tuvale, aynı taban çizgisine hizalayarak WebP (alfa) olarak kaydeder.
- Çıktıları public/assets/walkable/moon/ altına yazar; kontrol kartını scratch klasörüne üretir.
"""

from __future__ import annotations

import os
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "yeni-gorseller"
OUT_DIR = ROOT / "public" / "assets" / "walkable" / "moon"
VERIFY_OUT = Path(
    r"C:\Users\PC\.gemini\antigravity\brain\4bfa9948-7625-429a-a45b-ae203d9b0976\scratch\verify_moon_sprites.png"
)

LANDER_TARGET_W = 560
ASTRO_CANVAS_W = 200
ASTRO_CANVAS_H = 240
ASTRO_SPRITE_H = 222
ASTRO_FOOT_Y = 234


def chroma_key_magenta(img_rgb: Image.Image) -> Image.Image:
    """
    Macenta arka planı (#FF2E97 civarı) şeffaflaştırır ve kenar pembe bulaşmasını (despill) temizler.
    Macenta piksellerinde hem R hem B, G'den çok yüksektir (min(R-G, B-G) >> 0).
    Turuncu/altın (B düşük), mavi (R düşük) ve beyaz/gri (R≈G≈B) korunur.
    """
    im = img_rgb.convert("RGBA")
    w, h = im.size
    px = im.load()

    # 1. Geçiş: Belirgin macenta pikselleri doğrudan şeffaf yap (kapalı merdiven/ayak boşlukları dahil)
    #    ve geçiş kenarları için yumuşak alfa hesapla.
    transparent_mask = bytearray(w * h)
    for y in range(h):
        row = y * w
        for x in range(w):
            r, g, b, _ = px[x, y]
            # Macenta ölçütü: B > G ve R > G; özellikle B-G ve (R-G)*0.6 birlikte büyük
            rg = r - g
            bg = b - g
            m = min(rg, bg)
            # Saf macenta: r≈252, g≈55, b≈155 -> rg≈197, bg≈100, m≈100
            if m >= 42 and rg >= 85 and r >= 135:
                px[x, y] = (0, 0, 0, 0)
                transparent_mask[row + x] = 1
            elif m >= 18 and rg >= 42 and r >= 115:
                # Yumuşak geçiş bölgesi (anti-aliased kenar)
                t = (42.0 - m) / 24.0  # 1 (opak sınır) -> 0 (tam şeffaf)
                alpha = max(0, min(255, int(round(t * 255))))
                if alpha < 18:
                    px[x, y] = (0, 0, 0, 0)
                    transparent_mask[row + x] = 1
                else:
                    # Renk bulaşmasını geri al: p = alpha * fg + (1 - alpha) * bg
                    a_f = alpha / 255.0
                    bg_r, bg_g, bg_b = 252.0, 56.0, 154.0
                    fg_r = max(0, min(255, int(round((r - (1.0 - a_f) * bg_r) / a_f))))
                    fg_g = max(0, min(255, int(round((g - (1.0 - a_f) * bg_g) / a_f))))
                    fg_b = max(0, min(255, int(round((b - (1.0 - a_f) * bg_b) / a_f))))
                    # Ek macenta despill
                    dm = min(fg_r - fg_g, fg_b - fg_g)
                    if dm > 0:
                        fg_b = max(0, fg_b - dm)
                        fg_r = max(0, int(fg_r - dm * 0.9))
                    px[x, y] = (fg_r, fg_g, fg_b, alpha)

    # 2. Geçiş: Şeffaf alana 3 piksel mesafedeki opak kenar piksellerinde pembe yansımayı temizle (despill)
    dist = bytearray([255] * (w * h))
    q: deque[tuple[int, int]] = deque()
    for y in range(h):
        row = y * w
        for x in range(w):
            if transparent_mask[row + x]:
                dist[row + x] = 0
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        nd = dist[cy * w + cx] + 1
        if nd > 3:
            continue
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if dist[idx] > nd:
                    dist[idx] = nd
                    q.append((nx, ny))

    for y in range(h):
        row = y * w
        for x in range(w):
            d = dist[row + x]
            if 1 <= d <= 3:
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                rg = r - g
                bg = b - g
                m = min(rg, bg)
                if m > 3:
                    strength = 1.0 if d == 1 else (0.85 if d == 2 else 0.65)
                    # Pembe yansımayı nötr gri/beyaza çek (G'yi hafifçe yükselterek parlaklığı koru)
                    nr = max(0, min(255, int(round(r - m * 0.90 * strength))))
                    nb = max(0, min(255, int(round(b - m * 1.0 * strength))))
                    ng = max(0, min(255, int(round(g + m * 0.25 * strength))))
                    # Dış 1 pikselde çok belirgin pembe kalıntısı varsa alfayı hafif yumuşat
                    na = a
                    if d == 1 and m > 20:
                        na = max(0, int(round(a * 0.55)))
                    px[x, y] = (nr, ng, nb, na)
            elif d > 3:
                # 3. Geçiş: Macenta stüdyo zemininden ayak/gövde altına yansıyan genel pembe tonu nötrleştir
                # (Altın/turuncu piksellerde B < G, mavide R < G olduğu için m <= 0 olur ve dokunulmaz.)
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                m = min(r - g, b - g)
                if m > 4:
                    nr = max(0, min(255, int(round(r - m * 0.85))))
                    nb = max(0, min(255, int(round(b - m * 0.95))))
                    ng = max(0, min(255, int(round(g + m * 0.22))))
                    px[x, y] = (nr, ng, nb, a)

    return im


def get_alpha_bbox(im: Image.Image, thresh: int = 20) -> tuple[int, int, int, int] | None:
    mask = im.getchannel("A").point(lambda v: 255 if v > thresh else 0)
    return mask.getbbox()


def find_connected_components(im: Image.Image, min_area: int = 1200) -> list[tuple[int, int, int, int]]:
    """Alfa > 25 pikseller üzerinde bağlı bileşen sınır kutularını döndürür."""
    w, h = im.size
    a_px = im.getchannel("A").load()
    visited = bytearray(w * h)
    boxes: list[tuple[int, int, int, int]] = []
    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if visited[idx] or a_px[x, y] <= 25:
                continue
            visited[idx] = 1
            q = deque([(x, y)])
            x0 = x1 = x
            y0 = y1 = y
            area = 0
            while q:
                cx, cy = q.popleft()
                area += 1
                if cx < x0: x0 = cx
                if cx > x1: x1 = cx
                if cy < y0: y0 = cy
                if cy > y1: y1 = cy
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        nidx = ny * w + nx
                        if not visited[nidx] and a_px[nx, ny] > 25:
                            visited[nidx] = 1
                            q.append((nx, ny))
            if area >= min_area:
                boxes.append((x0, y0, x1 + 1, y1 + 1))
    return boxes


def normalize_astronaut_frame(sprite_rgba: Image.Image) -> Image.Image:
    """
    Astronot karesini ASTRO_CANVAS_W x ASTRO_CANVAS_H tuvale yerleştirir:
    - Yükseklik ASTRO_SPRITE_H'ye oranlı ölçeklenir (tüm kareler aynı boyda).
    - Ayak tabanı her karede ASTRO_FOOT_Y çizgisine oturur.
    - Gövde (üst %75 ağırlık merkezi) yatayda ortalanır (adım geçişlerinde zıplama olmaz).
    """
    bb = get_alpha_bbox(sprite_rgba, 20)
    out = Image.new("RGBA", (ASTRO_CANVAS_W, ASTRO_CANVAS_H), (0, 0, 0, 0))
    if not bb:
        return out
    crop = sprite_rgba.crop(bb)
    cw, ch = crop.size
    scale = min(ASTRO_SPRITE_H / ch, (ASTRO_CANVAS_W - 12) / cw)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)

    # Gövde ağırlık merkezi X (üst %72: kask + gövde, bacak salınımından bağımsız)
    a_px = resized.getchannel("A").load()
    sum_x = 0.0
    sum_w = 0.0
    torso_h = max(1, int(nh * 0.72))
    for yy in range(torso_h):
        for xx in range(nw):
            a = a_px[xx, yy]
            if a > 30:
                sum_x += xx * a
                sum_w += a
    com_x = (sum_x / sum_w) if sum_w > 0 else (nw / 2.0)

    paste_x = int(round(ASTRO_CANVAS_W / 2.0 - com_x))
    paste_x = max(2, min(ASTRO_CANVAS_W - nw - 2, paste_x))
    paste_y = ASTRO_FOOT_Y - nh
    out.paste(resized, (paste_x, paste_y), resized)
    return out


def measure_lander_features(
    closed: Image.Image, hatch_open: Image.Image, ladder_ext: Image.Image
) -> None:
    """İniş aracındaki kapak, merdiven ve motor çanı oranlarını piksel farkından ölçer."""
    w, h = closed.size
    p_c = closed.load()
    p_h = hatch_open.load()
    p_l = ladder_ext.load()

    # 1. Kapak fark bölgesi (hatch_open vs closed)
    hx0, hy0, hx1, hy1 = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            rc, gc, bc, ac = p_c[x, y]
            rh, gh, bh, ah = p_h[x, y]
            if abs(rc - rh) + abs(gc - gh) + abs(bc - bh) + abs(ac - ah) > 90:
                if x < hx0: hx0 = x
                if y < hy0: hy0 = y
                if x > hx1: hx1 = x
                if y > hy1: hy1 = y

    # 2. Uzayan merdiven bölgesi (ladder_ext vs hatch_open, sağ-alt yarıda x > 0.45*w, y > 0.55*h)
    lx0, ly0, lx1, ly1 = w, h, 0, 0
    for y in range(int(h * 0.50), h):
        for x in range(int(w * 0.45), int(w * 0.80)):
            rh, gh, bh, ah = p_h[x, y]
            rl, gl, bl, al = p_l[x, y]
            if abs(rl - rh) + abs(gl - gh) + abs(bl - bh) + abs(al - ah) > 120:
                if x < lx0: lx0 = x
                if y < ly0: ly0 = y
                if x > lx1: lx1 = x
                if y > ly1: ly1 = y

    # 3. En alt ayak tabanları (closed)
    feet_y = 0
    for y in range(h - 1, -1, -1):
        if any(p_c[x, y][3] > 30 for x in range(w)):
            feet_y = y
            break

    # 4. Orta motor çanı altı (x: 0.40..0.60*w, y: 0.65..0.90*h içinde koyu/opak en alt nokta)
    eng_y = 0
    eng_xs: list[int] = []
    for y in range(int(h * 0.68), int(h * 0.90)):
        row_xs = [x for x in range(int(w * 0.42), int(w * 0.58)) if p_c[x, y][3] > 50]
        if len(row_xs) >= 12:
            eng_y = y
            eng_xs = row_xs

    print(f"Lander canvas: {w}x{h}")
    print(
        f"  Hatch diff bbox: x={hx0}..{hx1} ({hx0/w:.3f}..{hx1/w:.3f}), "
        f"y={hy0}..{hy1} ({hy0/h:.3f}..{hy1/h:.3f}), "
        f"center=({((hx0+hx1)/2)/w:.3f}, {((hy0+hy1)/2)/h:.3f})"
    )
    print(
        f"  Extended ladder diff bbox: x={lx0}..{lx1} ({lx0/w:.3f}..{lx1/w:.3f}), "
        f"y={ly0}..{ly1} ({ly0/h:.3f}..{ly1/h:.3f})"
    )
    print(f"  Feet bottom Y: {feet_y} ({feet_y/h:.3f})")
    if eng_xs:
        eng_cx = sum(eng_xs) / len(eng_xs)
        print(f"  Center engine nozzle bottom: x={eng_cx:.1f} ({eng_cx/w:.3f}), y={eng_y} ({eng_y/h:.3f})")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    VERIFY_OUT.parent.mkdir(parents=True, exist_ok=True)

    # --- 1. İNİŞ ARACI (3 DURUM, ORTAK TUVALDE HİZALI) ---
    lander_files = [
        ("lunar_lander.jpg", "lunar-lander-closed.webp"),
        ("lunar_lander_hatch_open.jpg", "lunar-lander-hatch-open.webp"),
        ("lunar_lander_ladder_extended.jpg", "lunar-lander-ladder-extended.webp"),
    ]
    keyed_landers: list[tuple[str, Image.Image]] = []
    union_box: list[int] = [10**9, 10**9, 0, 0]

    for src_name, out_name in lander_files:
        im = Image.open(SRC_DIR / src_name).convert("RGB")
        rgba = chroma_key_magenta(im)
        bb = get_alpha_bbox(rgba, 20)
        assert bb is not None, f"Empty bbox for {src_name}"
        union_box[0] = min(union_box[0], bb[0])
        union_box[1] = min(union_box[1], bb[1])
        union_box[2] = max(union_box[2], bb[2])
        union_box[3] = max(union_box[3], bb[3])
        keyed_landers.append((out_name, rgba))

    # 8 px kenar boşluğu ile ortak kırpma
    pad = 8
    src_w, src_h = keyed_landers[0][1].size
    ux0 = max(0, union_box[0] - pad)
    uy0 = max(0, union_box[1] - pad)
    ux1 = min(src_w, union_box[2] + pad)
    uy1 = min(src_h, union_box[3] + pad)
    uw, uh = ux1 - ux0, uy1 - uy0
    target_h = int(round(LANDER_TARGET_W * (uh / uw)))

    final_landers: list[Image.Image] = []
    for out_name, rgba in keyed_landers:
        cropped = rgba.crop((ux0, uy0, ux1, uy1))
        resized = cropped.resize((LANDER_TARGET_W, target_h), Image.Resampling.LANCZOS)
        out_path = OUT_DIR / out_name
        resized.save(out_path, "WEBP", quality=90, method=6)
        size_kb = out_path.stat().st_size / 1024
        print(f"Saved {out_name}: {resized.size}, {size_kb:.1f} KB")
        final_landers.append(resized)

    measure_lander_features(final_landers[0], final_landers[1], final_landers[2])

    # --- 2. ASTRONOT DURUŞ (IDLE) ---
    idle_raw = Image.open(SRC_DIR / "astronaut_character.jpg").convert("RGB")
    idle_rgba = chroma_key_magenta(idle_raw)
    idle_norm = normalize_astronaut_frame(idle_rgba)
    idle_path = OUT_DIR / "astronaut-idle.webp"
    idle_norm.save(idle_path, "WEBP", quality=90, method=6)
    print(f"Saved astronaut-idle.webp: {idle_norm.size}, {idle_path.stat().st_size / 1024:.1f} KB")

    # --- 3. ASTRONOT SPRITE SHEET (4 SAĞA, 4 SOLA, 1 MERDİVEN KONTROLÜ) ---
    sheet_raw = Image.open(SRC_DIR / "astronaut_sprite_sheet.jpg").convert("RGB")
    sheet_rgba = chroma_key_magenta(sheet_raw)
    boxes = find_connected_components(sheet_rgba, min_area=2000)
    print(f"Detected {len(boxes)} sprite components in sheet:")

    # Satırlara göre grupla (y merkezine göre)
    rows: list[list[tuple[int, int, int, int]]] = []
    for box in sorted(boxes, key=lambda b: (b[1] + b[3]) / 2):
        cy = (box[1] + box[3]) / 2
        placed = False
        for row in rows:
            rcy = (row[0][1] + row[0][3]) / 2
            if abs(cy - rcy) < 120:
                row.append(box)
                placed = True
                break
        if not placed:
            rows.append([box])

    for i, row in enumerate(rows):
        row.sort(key=lambda b: b[0])
        print(f"  Row {i}: {len(row)} frames -> {row}")

    assert len(rows) >= 2 and len(rows[0]) == 4 and len(rows[1]) == 4, (
        f"Beklenen 4+4 yürüyüş karesi bulunamadı: {[len(r) for r in rows]}"
    )

    walk_right_imgs: list[Image.Image] = []
    for idx, box in enumerate(rows[0]):
        frame = normalize_astronaut_frame(sheet_rgba.crop(box))
        p = OUT_DIR / f"astronaut-walk-right-{idx}.webp"
        frame.save(p, "WEBP", quality=90, method=6)
        print(f"Saved {p.name}: {frame.size}, {p.stat().st_size / 1024:.1f} KB")
        walk_right_imgs.append(frame)

    walk_left_imgs: list[Image.Image] = []
    for idx, box in enumerate(rows[1]):
        frame = normalize_astronaut_frame(sheet_rgba.crop(box))
        p = OUT_DIR / f"astronaut-walk-left-{idx}.webp"
        frame.save(p, "WEBP", quality=90, method=6)
        print(f"Saved {p.name}: {frame.size}, {p.stat().st_size / 1024:.1f} KB")
        walk_left_imgs.append(frame)

    # --- 4. DOĞRULAMA KONTROL KARTI (KOYU UZAY + AÇIK AY GRİSİ ZEMİNDE) ---
    # Üstte koyu uzay (#0b1020), altta açık Ay grisi (#c8ced8) üzerine tüm varlıkları yan yana diz
    cw = 1160
    ch = 1120
    sheet = Image.new("RGBA", (cw, ch), (11, 16, 32, 255))
    draw = ImageDraw.Draw(sheet)
    # Alt yarı açık zemin
    draw.rectangle([0, ch // 2, cw, ch], fill=(214, 220, 230, 255))

    def paste_set(y_offset: int) -> None:
        # 3 lander (küçültülmüş 220px)
        for i, l_img in enumerate(final_landers):
            th = int(round(220 * l_img.height / l_img.width))
            sm = l_img.resize((220, th), Image.Resampling.LANCZOS)
            sheet.alpha_composite(sm, (20 + i * 240, y_offset + 15))
        # Idle + 4 right + 4 left (ölçek 0.5 -> 100x120)
        all_astros = [idle_norm] + walk_right_imgs + walk_left_imgs
        baseline_y = y_offset + 270 + int(ASTRO_FOOT_Y * 0.55)
        draw.line([(10, baseline_y), (cw - 10, baseline_y)], fill=(56, 189, 248, 220), width=1)
        for i, a_img in enumerate(all_astros):
            sm = a_img.resize((int(ASTRO_CANVAS_W * 0.55), int(ASTRO_CANVAS_H * 0.55)), Image.Resampling.LANCZOS)
            sheet.alpha_composite(sm, (16 + i * 124, y_offset + 270))

    paste_set(0)
    paste_set(ch // 2)
    sheet.save(VERIFY_OUT)
    print(f"Saved verification contact sheet: {VERIFY_OUT}")


if __name__ == "__main__":
    main()
