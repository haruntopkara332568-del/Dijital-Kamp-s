"""
Öğrenci atlaslarının arka satırını (satır 1: yukarı) pembe zeminli 4 karelik şeritlerle yeniler.

Kullanım (proje kökünden):  python scripts/prepare_student_back_rows.py [--dry]
Gerekenler: Pillow, numpy, scipy.

Her şerit: 4 eşit parça (duruş, sol ayak önde, geçiş, sağ ayak önde) -> atlas sütunları 0..3.
Yalnızca atlasın satır 1 bölgesi (y 180-359) değişir; atlas boyutu (560x720) ve dosya adı aynı kalır.
Boy ve zemin hizası, aynı atlasın 0. satır 0. sütunundaki (aşağı, duruş) kareden alınır.
"""
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
STRIPS = ROOT / "fotograflar"
ATLASES = ROOT / "public" / "assets" / "walkable"
CELL_W, CELL_H = 140, 180
BACK_ROW = 1
# (şerit adı, atlas dosyası)
CHARACTERS = {
    "ece": "character_student_atlas.png",
    "deniz": "character_deniz_atlas.png",
    "elif": "character_elif_atlas.png",
    "mert": "character_mert_atlas.png",
    "zeynep": "character_zeynep_atlas.png",
    "arda": "character_arda_atlas.png",
}


def key_out_background(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Pembe zemini şeffaflaştırır; kenar piksellerinin rengini içerideki karakter renginden alır."""
    h, w, _ = rgb.shape
    corners = np.concatenate([rgb[:8, :8].reshape(-1, 3), rgb[:8, -8:].reshape(-1, 3),
                              rgb[-8:, :8].reshape(-1, 3), rgb[-8:, -8:].reshape(-1, 3)])
    background = np.median(corners, axis=0)
    distance = np.linalg.norm(rgb.astype(np.float32) - background, axis=2)
    alpha = np.clip((distance - 34.0) / (84.0 - 34.0), 0.0, 1.0)

    # Küçük lekeleri at: yalnızca her karenin ana gövdesi kalır.
    labels, count = ndimage.label(alpha > 0.5)
    if count:
        sizes = ndimage.sum(np.ones_like(alpha), labels, range(1, count + 1))
        keep = np.zeros(count + 1, dtype=bool)
        keep[1:] = sizes >= 400
        alpha[~keep[labels]] = 0.0
    # İç boşlukları (ör. kol arası pembe) koru; yalnızca dış kenar yumuşar.

    # Kenar rengi: tam opak ve 2 piksel içerideki en yakın karakter pikseli.
    core = ndimage.binary_erosion(alpha >= 0.999, iterations=2)
    _, (iy, ix) = ndimage.distance_transform_edt(~core, return_indices=True)
    cleaned = rgb[iy, ix]
    out = np.where(core[..., None], rgb, cleaned)
    return out.astype(np.uint8), alpha


def bbox(alpha: np.ndarray, threshold: float = 0.3):
    ys, xs = np.where(alpha > threshold)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def build(name: str, dry: bool) -> None:
    atlas_path = ATLASES / CHARACTERS[name]
    atlas = Image.open(atlas_path).convert("RGBA")
    assert atlas.size == (560, 720), atlas.size

    # Hedef ölçüler: aynı atlasın 0. satır 0. sütunu (aşağı bakan duruş).
    a0 = np.array(atlas)[0:CELL_H, 0:CELL_W, 3] / 255.0
    tx0, ty0, tx1, ty1 = bbox(a0)
    target_h = ty1 - ty0
    ground = ty1
    center_x = (tx0 + tx1) / 2

    strip = Image.open(STRIPS / f"arka-{name}.png").convert("RGB")
    rgb, alpha = key_out_background(np.array(strip))
    sw = strip.width / 4

    frames = []
    for i in range(4):
        x0, x1 = round(i * sw), round((i + 1) * sw)
        frame_alpha = alpha[:, x0:x1]
        bx0, by0, bx1, by1 = bbox(frame_alpha)
        frames.append((x0, bx0, by0, bx1, by1))

    # Tek ölçek: duruş karesinin boyu hedef boya eşitlenir; tüm kareler aynı ölçekte kalır.
    scale = target_h / (frames[0][4] - frames[0][2])

    new_row = Image.new("RGBA", (CELL_W * 4, CELL_H), (0, 0, 0, 0))
    report = []
    for i, (x0, bx0, by0, bx1, by1) in enumerate(frames):
        crop_rgb = rgb[by0:by1, x0 + bx0:x0 + bx1]
        crop_a = (alpha[by0:by1, x0 + bx0:x0 + bx1] * 255).round().astype(np.uint8)
        sprite = Image.fromarray(np.dstack([crop_rgb, crop_a]), "RGBA")
        size = (max(1, round(sprite.width * scale)), max(1, round(sprite.height * scale)))
        sprite = sprite.resize(size, Image.LANCZOS)

        # Yatay hizalama: baş, omuz ve sırt çantası bölgesinin (üst %45) ağırlık merkezi hücre merkezine gelir.
        sa = np.array(sprite)[..., 3].astype(np.float32)
        upper = sa[: int(sa.shape[0] * 0.45)]
        cols = np.arange(sa.shape[1])
        centroid = (upper.sum(axis=0) * cols).sum() / max(upper.sum(), 1.0)
        px = round(center_x - centroid)
        py = ground - sprite.height
        cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        cell.alpha_composite(sprite, (max(px, 0), max(py, 0)), (max(-px, 0), max(-py, 0)))
        new_row.paste(cell, (i * CELL_W, 0))
        report.append((i, sprite.size, (px, py)))

    result = atlas.copy()
    result.paste((0, 0, 0, 0), (0, CELL_H * BACK_ROW, 560, CELL_H * (BACK_ROW + 1)))
    result.alpha_composite(new_row, (0, CELL_H * BACK_ROW))
    assert result.size == (560, 720)
    print(f"{name}: hedef boy {target_h}, zemin y={ground}, merkez x={center_x:.1f}, ölçek {scale:.4f}", report)
    if not dry:
        result.save(atlas_path, optimize=True)


if __name__ == "__main__":
    dry = "--dry" in sys.argv
    for character in CHARACTERS:
        build(character, dry)
