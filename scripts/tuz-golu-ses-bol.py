#!/usr/bin/env python3
"""Tuz Gölü sanal gezisinin bilgi kartı seslerini tek ElevenLabs kaydından cümlelere böler.

Kayıt: ElevenLabs ücretsiz plan, Flash v2.5, Aras sesi; 25 cümle sırayla ve aralarında
1,5 sn duraklamayla (<break time="1.5s" />) tek seferde okunmuştur. Cümle sırası
`tourVoiceLines()` (src/data/recordedVoiceCatalog.ts) ile aynıdır.

Başka kayıtlar için de kullanılır (gökyüzü/teleskop, itfaiye).
Kullanım: python scripts/tuz-golu-ses-bol.py kayit.mp3 cumleler.json [--atla 15,...]
  --atla: cümle olmayan parçaların (ör. kısa bir ses artığı) sıra numaraları, 0'dan sayılır.
  cumleler.json: [{"text": "...", "file": "tuz-xxxxxxxx"}, ...]  (sırayla 25 cümle)
Gerekenler: PATH üzerinde ffmpeg.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'assets' / 'walkable' / 'kayitli-ses'
MIN_SILENCE = 0.9  # saniye; cümle içi duraklamalar bundan kısadır
# Kenar sessizliği kırpılır, ses düzeyi diğer kayıtlarla eşitlenir (24 kHz mono MP3).
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB'
FILTERS = f'{TRIM},areverse,{TRIM},areverse,loudnorm=I=-18:TP=-2:LRA=11,apad=pad_dur=0.12'


def silences(src: str) -> list[tuple[float, float]]:
    log = subprocess.run(
        ['ffmpeg', '-hide_banner', '-i', src, '-af', f'silencedetect=noise=-40dB:d={MIN_SILENCE}', '-f', 'null', '-'],
        capture_output=True, text=True,
    ).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    return list(zip(starts, ends))


def main() -> None:
    src, catalog = sys.argv[1], json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
    skip = set()
    if '--atla' in sys.argv:
        skip = {int(x) for x in sys.argv[sys.argv.index('--atla') + 1].split(',')}
    gaps = silences(src)
    # Baştaki ve sondaki sessizlik konuşma arası sayılmaz.
    inner = [g for g in gaps if g[0] > 0.05]
    cuts = [(a + b) / 2 for a, b in inner]
    duration = float(subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src],
        capture_output=True, text=True,
    ).stdout)
    bounds = [0.0, *[c for c in cuts if c < duration - 0.3], duration]
    pieces = [piece for index, piece in enumerate(zip(bounds, bounds[1:])) if index not in skip]
    if len(pieces) != len(catalog):
        raise SystemExit(f'{len(catalog)} cümle beklenirken {len(pieces)} parça bulundu; MIN_SILENCE ayarını gözden geçir.')
    OUT.mkdir(parents=True, exist_ok=True)
    for (start, end), item in zip(pieces, catalog):
        subprocess.run([
            'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', f'{start:.3f}', '-to', f'{end:.3f}', '-i', src,
            '-af', FILTERS, '-ac', '1', '-ar', '24000', '-b:a', '64k', str(OUT / f"{item['file']}.mp3"),
        ], check=True)
        print(f"{item['file']}  {end - start:5.2f} sn  {item['text']}")


if __name__ == '__main__':
    main()
