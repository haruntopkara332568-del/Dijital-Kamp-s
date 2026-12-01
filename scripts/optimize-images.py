"""Convert selected public asset filenames to verified WebP copies.

Run manually with Pillow installed: python scripts/optimize-images.py <filename> [...]
"""
import argparse
import io
import json
from pathlib import Path

from PIL import Image, ImageChops, features


ASSETS = Path(__file__).resolve().parents[1] / "public" / "assets"
MINIMUM_BYTES = 150_000
SOURCE_SUFFIXES = {".png", ".jpg", ".jpeg"}
PHOTO_PNGS = {"basin-ve-yayin-kulubu.png"}


def protected(name):
    stem = Path(name).stem.lower()
    return (
        stem.endswith(("_atlas", "-atlas", "_original_backup", "_inscribed"))
        or stem in {"career-portraits", "student_turnaround_4views"}
        or stem.startswith(("favicon", "apple-touch-icon", "icon-", "og-", "manifest-", "pwa-"))
    )


def encode(image, metadata, has_alpha, quality, lossless=False):
    buffer = io.BytesIO()
    image.save(
        buffer, format="WEBP", quality=quality, method=6,
        lossless=lossless, alpha_quality=100, exact=has_alpha, **metadata,
    )
    return buffer.getvalue()


def matches_source(data, size, original_alpha):
    with Image.open(io.BytesIO(data)) as rendered:
        if rendered.size != size:
            return False
        if original_alpha is None:
            return rendered.convert("RGBA").getchannel("A").getextrema() == (255, 255)
        result_alpha = rendered.convert("RGBA").getchannel("A")
        return ImageChops.difference(original_alpha, result_alpha).getbbox() is None


def convert(path):
    target = path.with_suffix(".webp")
    result = {"source": path.relative_to(ASSETS).as_posix(), "target": target.relative_to(ASSETS).as_posix()}
    if target.exists():
        return result | {"status": "existing"}
    original_bytes = path.stat().st_size
    if original_bytes <= MINIMUM_BYTES:
        return result | {"status": "below-threshold"}

    with Image.open(path) as original:
        if getattr(original, "n_frames", 1) != 1:
            return result | {"status": "animated"}
        image = original.convert("RGBA")
        alpha = image.getchannel("A")
        has_alpha = alpha.getextrema()[0] < 255
        if not has_alpha:
            image = image.convert("RGB")
        metadata = {key: original.info[key] for key in ("icc_profile", "exif") if original.info.get(key)}
        quality = 90 if has_alpha or (path.suffix.lower() == ".png" and path.name not in PHOTO_PNGS) else 85
        original_alpha = alpha if has_alpha else None
        encoded = encode(image, metadata, has_alpha, quality)
        lossless = False
        if not matches_source(encoded, original.size, original_alpha):
            encoded = encode(image, metadata, has_alpha, quality, lossless=True)
            lossless = True
            if not matches_source(encoded, original.size, original_alpha):
                return result | {"status": "validation-failed"}
        width, height = original.size

    details = {
        "original_bytes": original_bytes, "webp_bytes": len(encoded),
        "width": width, "height": height, "alpha": has_alpha,
        "quality": quality, "lossless": lossless,
    }
    if len(encoded) >= original_bytes:
        return result | details | {"status": "not-smaller"}
    with target.open("xb") as output:
        output.write(encoded)
    return result | details | {"status": "converted"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("filenames", nargs="+")
    args = parser.parse_args()
    if not features.check("webp"):
        parser.exit(1, "Pillow must have WebP support.\n")

    by_name = {}
    for path in ASSETS.rglob("*"):
        if path.is_file() and path.suffix.lower() in SOURCE_SUFFIXES:
            by_name.setdefault(path.name.casefold(), []).append(path)
    failures = False
    for name in dict.fromkeys(args.filenames):
        matches = by_name.get(name.casefold(), [])
        if Path(name).name != name or not matches or len(matches) != 1:
            result = {"source": name, "status": "name-missing-or-ambiguous"}
            failures = True
        elif protected(name):
            result = {"source": name, "status": "protected"}
        else:
            try:
                result = convert(matches[0])
                failures |= result["status"] == "validation-failed"
            except OSError as error:
                result = {"source": name, "status": "error", "detail": str(error)}
                failures = True
        print(json.dumps(result, ensure_ascii=True))
    return int(failures)


if __name__ == "__main__":
    raise SystemExit(main())
