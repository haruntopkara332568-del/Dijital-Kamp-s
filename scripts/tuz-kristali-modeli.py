"""Artırılmış gerçeklikte masaya konan tuz kristalini üretir.

Çıktılar (public/ar/):
  tuz-kristali.glb        Android (Scene Viewer): glTF 2.0
  tuz-kristali.usdz       iPhone ve iPad (AR Quick Look): sıkıştırılmamış, 64 bayt hizalı zip
  tuz-kristali-yuz.webp   Sayfadaki kristalin ve salondaki kaidenin yüz dokusu

Biçim: sodyum klorür kübik sistemde kristalleşir; model tek bir küptür. Ölçüler ve iç düzlemler
src/data/saltCrystalModel.json dosyasından okunur, sayfadaki çizim de aynı dosyayı kullanır.
Doku yordamla üretilir; dış kaynak görsel yoktur.

Çalıştırma: python3 scripts/tuz-kristali-modeli.py
"""
import io
import json
import struct
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image

KOK = Path(__file__).resolve().parent.parent
CIKTI = KOK / 'public' / 'ar'
MODEL = json.loads((KOK / 'src/data/saltCrystalModel.json').read_text())
KENAR_UZUNLUGU = MODEL['sizeMeters']
PAH = MODEL['chamfer']
AXES = {'x': 0, 'y': 1, 'z': 2}


def yumusak_gurultu(rng, boy, hucre):
    """Karşılıklı kenarları birleşen yumuşak gürültü (0–1)."""
    kaba = rng.random((hucre, hucre))
    t = np.arange(boy) * hucre / boy
    i = t.astype(int)
    f = t - i
    f = f * f * (3 - 2 * f)
    j = (i + 1) % hucre
    ust = kaba[np.ix_(i, i)] * (1 - f)[None, :] + kaba[np.ix_(i, j)] * f[None, :]
    alt = kaba[np.ix_(j, i)] * (1 - f)[None, :] + kaba[np.ix_(j, j)] * f[None, :]
    return ust * (1 - f)[:, None] + alt * f[:, None]


def yuz_dokusu(boy=512):
    rng = np.random.default_rng(11)
    v, u = np.mgrid[0:boy, 0:boy] / (boy - 1)
    bulut = sum(yumusak_gurultu(rng, boy, h) * a for h, a in ((4, .5), (8, .3), (16, .2)))
    bulut = np.clip((bulut - .42) / .3, 0, 1)
    kenara = np.minimum.reduce([u, v, 1 - u, 1 - v])
    alfa = .25 + .20 * bulut + .26 * np.exp(-kenara / .035)
    isik = .90 + .08 * bulut
    # Büyüme basamakları: yüzün kenarlarına koşut, köşeleri dik ince çizgiler.
    for x0, y0, x1, y1, guc in ((.13, .17, .81, .88, .13), (.60, .10, .92, .43, .10)):
        ic = np.minimum.reduce([u - x0, v - y0, x1 - u, y1 - v])
        alfa += guc * np.exp(-(ic / .0045) ** 2) + .05 * (ic > 0)
        isik += .10 * np.exp(-(ic / .0045) ** 2)
    # Dilinim izleri: birkaç kısa, kenara koşut çizgi.
    for _ in range(9):
        yatay = rng.random() < .5
        a, b = (v, u) if yatay else (u, v)
        yer, bas, uzun = rng.uniform(.08, .92), rng.uniform(0, .7), rng.uniform(.12, .32)
        alfa += .13 * np.exp(-((a - yer) / .002) ** 2) * ((b > bas) & (b < bas + uzun))
    alfa = np.round(np.clip(alfa, 0, .92) * 48) / 48
    isik = np.round(np.clip(isik, 0, 1) * 48) / 48
    rgb = np.stack([isik * 236, isik * 246, isik * 252], -1)
    return Image.fromarray(np.dstack([rgb, alfa * 255]).round().astype(np.uint8), 'RGBA')


def kup_parcalari():
    """Küpün geometrisi: taban y=0, merkez x=z=0."""
    h = KENAR_UZUNLUGU / 2
    ic = h - PAH
    yuzler, kenarlar = [], []

    def dortgen(hedef, noktalar, normal, uv):
        p = np.array(noktalar, float)
        n = np.array(normal, float)
        if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), n) < 0:
            p, uv = p[::-1], uv[::-1]
        hedef.append((p, n / np.linalg.norm(n), np.array(uv, float)))

    birim = [(0, 0), (1, 0), (1, 1), (0, 1)]
    for duzlem in MODEL['innerPlanes']:
        k = AXES[duzlem['axis']]
        a, b = (k + 1) % 3, (k + 2) % 3
        (a0, b0), (a1, b1) = duzlem['from'], duzlem['to']
        p = []
        for s, t in birim:
            n = np.zeros(3)
            n[k] = duzlem['at']
            n[a] = a0 + (a1 - a0) * s
            n[b] = b0 + (b1 - b0) * t
            p.append(n * 2 * ic * .985)
        normal = np.zeros(3)
        normal[k] = 1
        dortgen(yuzler, p, normal, [(.1 + .5 * s, .2 + .5 * t) for s, t in birim])
    for sira, (k, yon) in enumerate((k, y) for k in range(3) for y in (-1, 1)):
        a, b = (k + 1) % 3, (k + 2) % 3
        p = []
        for s, t in birim:
            n = np.zeros(3)
            n[k], n[a], n[b] = yon * h, ic * (2 * s - 1), ic * (2 * t - 1)
            p.append(n)
        normal = np.zeros(3)
        normal[k] = yon
        uv = [(1 - s if sira & 1 else s, 1 - t if sira & 2 else t) for s, t in birim]
        dortgen(yuzler, p, normal, uv)
    for k in range(3):
        a, b = (k + 1) % 3, (k + 2) % 3
        for sa in (-1, 1):
            for sb in (-1, 1):
                p = []
                for uc, dis in ((-1, 0), (1, 0), (1, 1), (-1, 1)):
                    n = np.zeros(3)
                    n[k] = uc * ic
                    n[a], n[b] = (sa * h, sb * ic) if dis == 0 else (sa * ic, sb * h)
                    p.append(n)
                normal = np.zeros(3)
                normal[a], normal[b] = sa, sb
                dortgen(kenarlar, p, normal, birim)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                dortgen(kenarlar, [(sx * h, sy * ic, sz * ic), (sx * ic, sy * h, sz * ic), (sx * ic, sy * ic, sz * h)],
                        (sx, sy, sz), birim[:3])
    kaydir = np.array([0, h, 0])
    return {ad: [(p + kaydir, n, uv) for p, n, uv in liste] for ad, liste in (('Yuzler', yuzler), ('Kenarlar', kenarlar))}


def ag(liste):
    konum, normal, uv, ucgen = [], [], [], []
    for p, n, t in liste:
        ilk = len(konum)
        konum += list(p)
        normal += [n] * len(p)
        uv += list(t)
        for i in range(1, len(p) - 1):
            ucgen += [ilk, ilk + i, ilk + i + 1]
    return (np.array(konum, '<f4'), np.array(normal, '<f4'), np.array(uv, '<f4'), np.array(ucgen, '<u2'))


MALZEME = {
    'Yuzler': dict(renk=[1, 1, 1, 1], puruz=.12),
    'Kenarlar': dict(renk=[.93, .97, 1, .78], puruz=.2),
}


def glb_yaz(parcalar, png):
    ikili, gorunumler, erisim = bytearray(), [], []

    def ekle(veri, hedef=None):
        while len(ikili) % 4:
            ikili.append(0)
        g = {'buffer': 0, 'byteOffset': len(ikili), 'byteLength': len(veri)}
        if hedef:
            g['target'] = hedef
        ikili.extend(veri)
        gorunumler.append(g)
        return len(gorunumler) - 1

    def eris(dizi, tur, bilesen, hedef, sinir=False):
        e = {'bufferView': ekle(dizi.tobytes(), hedef), 'componentType': bilesen, 'count': len(dizi), 'type': tur}
        if sinir:
            e['min'], e['max'] = [[float(x) for x in f(dizi, 0)] for f in (np.min, np.max)]
        erisim.append(e)
        return len(erisim) - 1

    meshler, malzemeler = [], []
    for ad, liste in parcalar.items():
        konum, normal, uv, ucgen = ag(liste)
        ozellik = {'POSITION': eris(konum, 'VEC3', 5126, 34962, True), 'NORMAL': eris(normal, 'VEC3', 5126, 34962),
                   'TEXCOORD_0': eris(uv, 'VEC2', 5126, 34962)}
        meshler.append({'name': ad, 'primitives': [{'attributes': ozellik, 'indices': eris(ucgen, 'SCALAR', 5123, 34963),
                                                    'material': len(malzemeler)}]})
        pbr = {'baseColorFactor': MALZEME[ad]['renk'], 'metallicFactor': 0, 'roughnessFactor': MALZEME[ad]['puruz']}
        if ad == 'Yuzler':
            pbr['baseColorTexture'] = {'index': 0}
        malzemeler.append({'name': ad, 'pbrMetallicRoughness': pbr, 'alphaMode': 'BLEND', 'doubleSided': True})
    gorsel = ekle(png)
    ikili.extend(b'\0' * (-len(ikili) % 4))
    belge = {
        'asset': {'version': '2.0', 'generator': 'scripts/tuz-kristali-modeli.py', 'copyright': 'Harun Topkara, Dijital Öğrenme Kampüsü'},
        'scene': 0, 'scenes': [{'name': 'Tuz kristali', 'nodes': [0]}],
        'nodes': [{'name': 'TuzKristali', 'children': [1, 2]}] + [{'name': m['name'], 'mesh': i} for i, m in enumerate(meshler)],
        'meshes': meshler, 'materials': malzemeler, 'textures': [{'sampler': 0, 'source': 0}],
        'images': [{'bufferView': gorsel, 'mimeType': 'image/png'}],
        'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
        'accessors': erisim, 'bufferViews': gorunumler, 'buffers': [{'byteLength': len(ikili)}],
    }
    metin = json.dumps(belge, ensure_ascii=False, separators=(',', ':')).encode()
    metin += b' ' * (-len(metin) % 4)
    belge_boyu = 12 + 8 + len(metin) + 8 + len(ikili)
    return (struct.pack('<4sII', b'glTF', 2, belge_boyu) + struct.pack('<I4s', len(metin), b'JSON') + metin
            + struct.pack('<I4s', len(ikili), b'BIN\0') + bytes(ikili))


def usda_yaz(parcalar):
    def dizi(d):
        return ', '.join('(' + ', '.join(f'{x:.6g}' for x in s) + ')' for s in d)

    govde = ''
    for ad, liste in parcalar.items():
        konum, normal, uv, ucgen = ag(liste)
        uv = np.column_stack([uv[:, 0], 1 - uv[:, 1]])  # USD'de v ekseni aşağıdan yukarı
        govde += f'''
        def Mesh "{ad}" (
            prepend apiSchemas = ["MaterialBindingAPI"]
        )
        {{
            uniform bool doubleSided = 1
            uniform token subdivisionScheme = "none"
            float3[] extent = [{dizi([konum.min(0), konum.max(0)])}]
            int[] faceVertexCounts = [{', '.join(['3'] * (len(ucgen) // 3))}]
            int[] faceVertexIndices = [{', '.join(map(str, ucgen))}]
            point3f[] points = [{dizi(konum)}]
            normal3f[] normals = [{dizi(normal)}] (
                interpolation = "vertex"
            )
            texCoord2f[] primvars:st = [{dizi(uv)}] (
                interpolation = "vertex"
            )
            rel material:binding = </TuzKristali/Malzemeler/{ad}>
        }}
'''
    malzeme = ''
    for ad, m in MALZEME.items():
        r = m['renk']
        if ad == 'Yuzler':
            renk = f'''color3f inputs:diffuseColor.connect = </TuzKristali/Malzemeler/{ad}/Doku.outputs:rgb>
                    float inputs:opacity.connect = </TuzKristali/Malzemeler/{ad}/Doku.outputs:a>'''
            doku = f'''
                def Shader "St"
                {{
                    uniform token info:id = "UsdPrimvarReader_float2"
                    string inputs:varname = "st"
                    float2 outputs:result
                }}

                def Shader "Doku"
                {{
                    uniform token info:id = "UsdUVTexture"
                    asset inputs:file = @dokular/yuz.png@
                    float2 inputs:st.connect = </TuzKristali/Malzemeler/{ad}/St.outputs:result>
                    token inputs:sourceColorSpace = "sRGB"
                    token inputs:wrapS = "clamp"
                    token inputs:wrapT = "clamp"
                    float3 outputs:rgb
                    float outputs:a
                }}
'''
        else:
            renk = f'''color3f inputs:diffuseColor = ({r[0]}, {r[1]}, {r[2]})
                    float inputs:opacity = {r[3]}'''
            doku = ''
        malzeme += f'''
            def Material "{ad}"
            {{
                token outputs:surface.connect = </TuzKristali/Malzemeler/{ad}/Yuzey.outputs:surface>

                def Shader "Yuzey"
                {{
                    uniform token info:id = "UsdPreviewSurface"
                    {renk}
                    float inputs:metallic = 0
                    float inputs:roughness = {m['puruz']}
                    float inputs:ior = 1.544
                    token outputs:surface
                }}
{doku}            }}
'''
    return f'''#usda 1.0
(
    defaultPrim = "TuzKristali"
    doc = "Tuz kristali modeli, Dijital Ogrenme Kampusu"
    metersPerUnit = 1
    upAxis = "Y"
)

def Xform "TuzKristali" (
    kind = "component"
)
{{
    def Xform "Geometri"
    {{{govde}    }}

    def Scope "Malzemeler"
    {{{malzeme}    }}
}}
'''.encode()


def usdz_yaz(yol, dosyalar):
    """USDZ kuralı: dosyalar sıkıştırılmaz ve verileri 64 baytın katında başlar; ilk dosya sahnedir."""
    with zipfile.ZipFile(yol, 'w', zipfile.ZIP_STORED) as z:
        for ad, veri in dosyalar:
            bilgi = zipfile.ZipInfo(ad, (2026, 12, 29, 0, 0, 0))
            baslik = z.fp.tell() + 30 + len(ad)
            dolgu = -baslik % 64
            if 0 < dolgu < 4:
                dolgu += 64
            if dolgu:
                bilgi.extra = struct.pack('<HH', 0x1986, dolgu - 4) + b'\0' * (dolgu - 4)
            z.writestr(bilgi, veri)


def main():
    CIKTI.mkdir(parents=True, exist_ok=True)
    doku = yuz_dokusu()
    tampon = io.BytesIO()
    doku.save(tampon, 'PNG', optimize=True)
    png = tampon.getvalue()
    parcalar = kup_parcalari()
    (CIKTI / 'tuz-kristali.glb').write_bytes(glb_yaz(parcalar, png))
    usdz_yaz(CIKTI / 'tuz-kristali.usdz', [('tuz-kristali.usda', usda_yaz(parcalar)), ('dokular/yuz.png', png)])
    doku.save(CIKTI / 'tuz-kristali-yuz.webp', quality=84, method=6)
    for yol in sorted(CIKTI.iterdir()):
        print(f'{yol.name}: {yol.stat().st_size / 1024:.0f} KB')


if __name__ == '__main__':
    main()
