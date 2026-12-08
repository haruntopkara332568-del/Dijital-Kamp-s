#!/usr/bin/env python3
"""Ziraat Mühendisi repliklerini Seslen TTS'in Ayşe kadın sesiyle bilgisayarda üretir.

Metinler src/data/agriculturalEngineerContent.ts dosyasından okunur. Gerekenler:
pip install "seslen-tts[hepsi]==0.3.16" ve PATH üzerinde ffmpeg.

Kullanım: python scripts/generate_ziraat_voice.py [model-klasörü]
Klasör verilmezse model Hugging Face'ten indirilir (CC BY-SA 4.0).
"""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from seslen_tts import Seslen, wav_yaz

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "src" / "data" / "agriculturalEngineerContent.ts"
OUTPUT = ROOT / "public" / "assets" / "walkable" / "ziraat-voice"
VOICE = "ayse"
SPEED = 0.95
# Baş ve sondaki sessizlik kırpılır, ses düzeyi eşitlenir.
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB"
FILTERS = f"{TRIM},areverse,{TRIM},areverse,loudnorm=I=-18:TP=-2:LRA=11,apad=pad_dur=0.12"

STRING = r"""('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")"""


def read_lines():
    source = CONTENT.read_text(encoding="utf-8")
    pattern = r"line\(\s*'([a-z0-9-]+)',\s*" + STRING + r"(?:,\s*" + STRING + r")?\)"
    lines = [(name, (say or text)[1:-1]) for name, text, say in re.findall(pattern, source)]
    if len(lines) != 22:
        raise SystemExit(f"22 replik beklenirken {len(lines)} bulundu")
    return lines


def main():
    model = Seslen(klasor=sys.argv[1] if len(sys.argv) > 1 else None)
    print("özdenetim:", "açık" if model.denetim else "kapalı")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        for name, text in read_lines():
            raw = Path(temp) / f"{name}.wav"
            wav_yaz(raw, model.tum(text, ses=VOICE, ton="notr", hiz=SPEED))
            target = OUTPUT / f"{name}.mp3"
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", FILTERS,
                 "-ar", "24000", "-ac", "1", "-b:a", "64k", str(target)],
                check=True,
            )
            print(f"{target.name}: {target.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
