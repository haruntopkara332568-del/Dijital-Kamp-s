"""İngilizce sınıfı eşya görsellerinin altında kalan stüdyo zemini artığını temizler (D-046).

Görseller üretilirken eşyanın altındaki açık gri/beyaz zemin saydam yapılmamış; sınıfın ahşap
zemininde beyaz leke gibi görünüyordu. Betik, görselin alt bölümünde zemin rengine yakın, düşük
doygunluklu pikselleri bulur, yerine yumuşak koyu bir gölge koyar. Masa bacakları (zeminden
daha açık beyaz) korunur.

Kullanım (özgün görsel git geçmişindedir, ör. `git show 3063547:public/assets/walkable/classroom_desk.webp > desk.webp`):
    python scripts/sinif-gorsel-zemin-temizle.py girdi.webp cikti.webp          (masa, kürsü)
    python scripts/sinif-gorsel-zemin-temizle.py girdi.webp cikti.webp --gri    (kitaplık)
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage


def temizle(src: str, dst: str, shadow_alpha: float = 70, neutral_grey: bool = False) -> int:
    a = np.array(Image.open(src).convert('RGBA')).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = mx - mn
    h, _ = al.shape
    lowband = np.zeros_like(al, bool)
    lowband[int(h * 0.35):, :] = True

    # Zemin rengi: alt bölümde saydam alana komşu, opak, doygunluğu düşük açık piksellerin ortancası.
    near_trans = ndimage.binary_dilation(al < 8, iterations=6)
    floor = np.median(rgb[(al > 250) & (sat < 20) & (mx > 180) & lowband & near_trans], axis=0)
    dist = np.sqrt(((rgb - floor) ** 2).sum(-1))
    cand = ((al > 0) & (dist < 30) & (sat < 22)) | ((al > 0) & (al < 250) & (mx > 140) & (sat < 45))
    if neutral_grey:
        # Beyaz bacağı olmayan eşyalarda (kitaplık) gri-beyaz zemin lekesinin tamamı da alınır.
        cand |= (al > 0) & (sat < 14) & (mx > 185)

    # Saydamlığa bağlı zemin parçaları…
    trans = al < 8
    lab, _ = ndimage.label(cand | trans)
    keep = set(np.unique(lab[trans])) - {0}
    rm = cand & np.isin(lab, list(keep)) & lowband
    # …ve bacakların arasında kalan büyük parçalar.
    lab2, n2 = ndimage.label(cand & lowband & ~rm)
    if n2:
        sizes = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
        rm |= np.isin(lab2, [i + 1 for i, size in enumerate(sizes) if size > 1500])

    shadow = ndimage.gaussian_filter(rm.astype(np.float32), 6) * shadow_alpha
    a[rm, 0], a[rm, 1], a[rm, 2] = 38, 24, 14
    a[rm, 3] = shadow[rm]
    Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(dst, 'WEBP', quality=88, method=6)
    return int(rm.sum())


if __name__ == '__main__':
    print(temizle(sys.argv[1], sys.argv[2], neutral_grey='--gri' in sys.argv[3:]), 'piksel temizlendi')
