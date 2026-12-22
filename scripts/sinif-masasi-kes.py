"""İngilizce sınıfındaki masa görselini zeminden tam ayırır (D-046'nın devamı).

`sinif-gorsel-zemin-temizle.py` rengi zemine yakın pikselleri sildiği için masanın altında gri lekeler
kalıyor, beyaz metal çubuklar ile kitap sayfaları da deliniyordu. Bu betik özgün görseldeki (820 × 761)
beyaz parçaları elle çizilmiş çokgenlerle korur, renkli ve koyu parçaları renginden tanır, gerisini siler
ve ayakların altına yumuşak bir gölge koyar.

Kullanım (özgün görsel: git show 3063547:public/assets/walkable/classroom_desk.webp > desk.webp):
    python scripts/sinif-masasi-kes.py desk.webp public/assets/walkable/classroom_desk.webp \
        public/assets/walkable/classroom_desk_mirrored.webp
"""
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage

# Beyaz ve gri metal parçalar: ayaklar, alınlıklar, çubuklar, çekmece ve sandalye mili.
PARCALAR = [
    [(27, 262), (50, 268), (50, 546), (46, 553), (31, 553), (26, 546)],
    [(50, 270), (172, 336), (172, 378), (50, 312)],
    [(41, 314), (52, 312), (172, 378), (172, 395), (41, 324)],
    [(40, 490), (52, 488), (172, 552), (172, 569), (41, 501)],
    [(170, 338), (194, 338), (194, 622), (189, 631), (175, 631), (170, 624)],
    [(194, 338), (215, 352), (222, 367), (194, 381)],
    [(194, 549), (222, 537), (222, 553), (194, 565)],
    [(222, 366), (246, 378), (246, 650), (240, 658), (227, 658), (222, 650)],
    [(246, 379), (392, 452), (392, 490), (246, 412)],
    [(237, 420), (246, 417), (392, 491), (392, 508), (237, 427)],
    [(237, 596), (246, 592), (392, 668), (392, 690), (237, 604)],
    [(390, 452), (416, 452), (415, 738), (410, 746), (395, 746), (390, 740)],
    [(246, 526), (330, 480), (350, 486), (246, 541)],
    [(246, 569), (374, 498), (389, 507), (246, 584)],
    [(416, 455), (470, 430), (500, 370), (600, 310), (740, 270), (748, 278), (748, 314), (700, 328), (650, 340),
     (600, 358), (570, 370), (540, 384), (500, 402), (470, 430), (440, 458), (418, 484), (415, 494)],
    [(416, 493), (456, 455), (528, 416), (574, 387), (590, 392), (598, 392), (629, 406), (620, 414), (600, 413),
     (576, 403), (545, 418), (520, 431), (470, 458), (430, 482)],
    [(528, 395), (551, 384), (551, 435), (546, 440), (532, 440), (528, 434)],
    [(574, 366), (598, 358), (598, 415), (575, 415)],
    [(749, 275), (773, 268), (773, 545), (768, 551), (753, 551), (749, 545)],
    [(612, 552), (640, 552), (640, 570), (612, 570)],
]
# Sayfaları delinmiş kitaplar ve kâğıt renkleri; üstlerindeki yazı ve çizim korunur.
KITAPLAR = [
    ([(389, 290), (398, 272), (445, 250), (520, 222), (592, 264), (590, 276), (475, 335), (462, 335)], (252, 245, 226)),
    ([(528, 95), (612, 88), (622, 180), (536, 188)], (226, 236, 246)),
]
GOLGE = [(34, 548), (180, 628), (234, 655), (402, 742), (590, 735), (735, 708), (765, 552), (600, 440), (180, 420)]


def cokgenler(size, noktalar):
    buyuk = Image.new('L', (size[0] * 4, size[1] * 4), 0)
    cizim = ImageDraw.Draw(buyuk)
    for parca in noktalar:
        cizim.polygon([(x * 4, y * 4) for x, y in parca], fill=255)
    return np.array(buyuk.resize(size, Image.LANCZOS)).astype(np.float32) / 255


def kes(kaynak: str) -> Image.Image:
    im = Image.open(kaynak).convert('RGBA')
    a = np.array(im).astype(np.float32)
    rgb, alfa = a[..., :3], a[..., 3] / 255
    en, az = rgb.max(-1), rgb.min(-1)
    renkli = (alfa > 0.5) & ((en - az > 38) | (en < 138))
    renkli = ndimage.binary_opening(ndimage.binary_closing(renkli, iterations=1), iterations=1)
    etiket, sayi = ndimage.label(renkli)
    alan = ndimage.sum(renkli, etiket, range(1, sayi + 1))
    renkli = np.isin(etiket, [i + 1 for i, n in enumerate(alan) if n > 250])
    metal = cokgenler(im.size, PARCALAR)
    esya = np.maximum(ndimage.gaussian_filter(renkli.astype(np.float32), 0.6), metal)
    # Masanın üstünde zemin yoktur; özgün saydamlık korunur.
    esya[:250] = np.maximum(alfa[:250], metal[:250])
    # Özgün görselde delinmiş metal ve sayfa yüzeyleri çevresindeki renkle doldurulur.
    delik = ndimage.binary_dilation((alfa < 0.98) & (metal > 0.02), iterations=2) & (metal > 0.02)
    rgb = cv2.inpaint(rgb.astype(np.uint8), delik.astype(np.uint8), 4, cv2.INPAINT_TELEA).astype(np.float32)

    golge = Image.fromarray((cokgenler(im.size, [GOLGE]) * 78).astype(np.uint8)).filter(ImageFilter.GaussianBlur(16))
    ga = np.array(golge).astype(np.float32) / 255
    for noktalar, kagit in KITAPLAR:
        kitap = cokgenler(im.size, [noktalar])
        dolgu = a[..., :3] * alfa[..., None] + np.array(kagit) * (1 - alfa)[..., None]
        rgb = rgb * (1 - kitap[..., None]) + dolgu * kitap[..., None]
        esya = np.maximum(esya, kitap)
    toplam = esya + ga * (1 - esya)
    karisik = (rgb * esya[..., None] + np.array([38, 24, 14]) * (ga * (1 - esya))[..., None]) / np.maximum(toplam, 1e-4)[..., None]
    return Image.fromarray(np.dstack([karisik, toplam * 255]).clip(0, 255).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    sonuc = kes(sys.argv[1])
    sonuc.save(sys.argv[2], 'WEBP', quality=88, method=6)
    ImageOps.mirror(sonuc).save(sys.argv[3], 'WEBP', quality=88, method=6)
