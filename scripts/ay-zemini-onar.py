"""Ay fotoğrafının bulanık sağ alt köşesini aynı fotoğrafın sağlam zemininden örer.

Kullanım: python3 scripts/ay-zemini-onar.py <özgün.webp> <çıktı.webp>

Özgün fotoğrafta sağ alt köşe düşük çözünürlüklü lekelerle doluydu. Bu köşe, fotoğrafın kendi
zemininden alınan küçük parçalarla doldurulur (parçalar en az fark eden çizgiden birleştirilir).
Tepenin ortasındaki dik ışık basamakları da yumuşatılır. Fotoğrafın geri kalanı değişmez.
"""
import sys
import cv2
import numpy as np

UST, SOL = 384, 484          # Bulanık köşenin başladığı satır ve sütun
PARCA, BINDIRME = 60, 22
KAYNAKLAR = [(150, 452, 484, 571), (530, 196, 1024, 380)]  # x0, y0, x1, y1: lekesiz zemin
DIKISLER = [464, 515]        # Özgün fotoğraftaki dik ışık basamakları


def basamagi_yumusat(im, dikis):
    sol = im[:UST, dikis - 8:dikis - 2].mean(1)
    sag = im[:UST, dikis + 2:dikis + 8].mean(1)
    fark = cv2.GaussianBlur((sol - sag)[:, None], (1, 9), 0).reshape(UST, 3)
    fark[180:] *= np.linspace(1, 0, UST - 180)[:, None]
    n = 110
    rampa = (np.cos(np.linspace(0, np.pi, n)) + 1) / 2
    im[:UST, dikis:dikis + n] += fark[:, None] * rampa[None, :, None]


def yol(hata):
    """Üstten alta en az fark eden kesim çizgisi."""
    e = hata.copy()
    for y in range(1, len(e)):
        o = np.pad(e[y - 1], 1, constant_values=np.inf)
        e[y] += np.minimum(np.minimum(o[:-2], o[1:-1]), o[2:])
    x = int(e[-1].argmin()); cizgi = [x]
    for y in range(len(e) - 2, -1, -1):
        a = max(0, x - 1); x = a + int(e[y, a:x + 2].argmin()); cizgi.append(x)
    return cizgi[::-1]


def main(girdi, cikti):
    im = cv2.imread(girdi).astype(np.float32)
    h, w = im.shape[:2]
    for dikis in DIKISLER:
        basamagi_yumusat(im, dikis)
    kaynaklar = []
    for x0, y0, x1, y1 in KAYNAKLAR:
        k = im[y0:y1, x0:x1].copy()
        genis = cv2.GaussianBlur(k, (0, 0), 45)
        kaynaklar.append(k - 0.8 * (genis - genis.mean((0, 1))))
    # Işık: soldaki ve üstteki sağlam zeminin ortalamasına göre
    hedef = (im[UST:, SOL - 120:SOL].mean((0, 1)) + im[UST - 80:UST, SOL:].mean((0, 1))) / 2
    kaynaklar = [k - k.mean((0, 1)) + hedef for k in kaynaklar]
    rng = np.random.default_rng(4)
    adim = PARCA - BINDIRME
    for y in range(UST - BINDIRME, h, adim):
        for x in range(SOL - BINDIRME, w, adim):
            ph, pw = min(PARCA, h - y), min(PARCA, w - x)
            eski = im[y:y + ph, x:x + pw]
            maske = np.zeros((ph, pw), np.float32)
            maske[:BINDIRME] = 1; maske[:, :BINDIRME] = 1
            adaylar = []
            # Üst satırlarda uzak (ince), alt satırlarda yakın (iri) zemin kullanılır.
            for k in (kaynaklar if y < UST + 30 else kaynaklar[:1]):
                f = np.maximum(cv2.matchTemplate(k, eski, cv2.TM_SQDIFF, mask=cv2.merge([maske] * 3)), 1)
                for i in np.argpartition(f.ravel(), 12)[:12]:
                    adaylar.append((float(f.ravel()[i]), k, *divmod(int(i), f.shape[1])))
            adaylar.sort(key=lambda a: a[0])
            sinir = adaylar[0][0] * 1.25
            uygun = [a for a in adaylar if a[0] <= sinir]
            _, k, ky, kx = uygun[rng.integers(len(uygun))]
            yeni = k[ky:ky + ph, kx:kx + pw]
            fark = ((yeni - eski) ** 2).sum(2)
            al = np.ones((ph, pw), np.float32)
            if pw > BINDIRME:
                for r, c in enumerate(yol(fark[:, :BINDIRME])): al[r, :c] = 0
            if ph > BINDIRME:
                for c, r in enumerate(yol(fark[:BINDIRME].T)): al[:r, c] = 0
            al = cv2.GaussianBlur(al, (0, 0), 1.2)[..., None]
            im[y:y + ph, x:x + pw] = eski * (1 - al) + yeni * al
    cv2.imwrite(cikti, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])


main(*sys.argv[1:3])
