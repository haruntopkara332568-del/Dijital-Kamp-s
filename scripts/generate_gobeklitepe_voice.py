"""
Göbeklitepe Arkeolog Rehber Selin — Onaylı 7 Metin için Doğal Türkçe Kadın Sesi (tr-TR-EmelNeural)

Her dosya adı adım kimliğiyle (intro-0..closing-1) birebir eşleşir ve
src/data/gobeklitepeConfig.ts içindeki GOBEKLI_DIALOGUES metinlerini
kelimesi kelimesine okur.
"""

import asyncio
from pathlib import Path
import edge_tts

VOICE = "tr-TR-EmelNeural"
RATE = "-4%"

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "assets" / "walkable" / "gobeklitepe-voice"

LINES = {
    "intro-0.mp3": "Şanlıurfa'daki Göbeklitepe'ye hoş geldin! Buranın en eski yapıları yaklaşık 12 bin yıllık.",
    "intro-1.mp3": "O dönemde insanlar avlanarak ve doğadan yiyecek toplayarak yaşıyordu. Burada birlikte büyük taş yapılar inşa ettiler.",
    "intro-2.mp3": "Gel, ahşap yoldan yürüyelim. Bakalım taşa işlenmiş tilkiyi görebilecek misin?",
    "excavation-intro.mp3": "Önce beni izle. Sonra toprağı fırçayla yavaşça süpür.",
    "record-prompt.mp3": "Taşı kaldırmadan önce yerini kaydedelim.",
    "closing-0.mp3": "Burada yaşayan insanlar tilki gibi hayvanları taşlara işlemişti.",
    "closing-1.mp3": "Senin bulduğun eğitim örneği de bunu gösteriyor.",
}


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for filename, text in LINES.items():
        out_path = OUT_DIR / filename
        communicate = edge_tts.Communicate(text=text, voice=VOICE, rate=RATE)
        await communicate.save(str(out_path))
        print(f"  {filename:24s} {out_path.stat().st_size / 1024:6.1f} KB")


if __name__ == "__main__":
    asyncio.run(main())
