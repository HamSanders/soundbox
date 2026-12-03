"""Give generated covers the /sfx house grade: muted colour, warm charcoal, never bright.

FLUX schnell drifts towards saturated blue-hour skies, where the house covers
are warm charcoal and slate. This pulls each cover towards them: colour down,
shadows and highlights tinted warm, and covers brighter than dusk darkened
(never lifted, which only turns black into grey). Then a light film grain.
Works in place on the PNGs, before compress-sfx-covers.py.

    python scripts/grade-covers.py site/public/sfx/covers/lib-*.png
"""

import sys
import zlib
from pathlib import Path

import numpy as np
from PIL import Image

MAX_MEAN = 0.30  # mean luminance ceiling, 0..1
SAT = 0.45  # share of the colour kept
SHADOW = np.array([0.16, 0.14, 0.12], dtype=np.float32)  # warm charcoal
HIGH = np.array([1.0, 0.95, 0.88], dtype=np.float32)  # warm paper white
LUMA = np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)


def grade(img: Image.Image, seed: int) -> Image.Image:
    # Trim 2% per side: some renders carry a thin print border.
    w, h = img.size
    m = round(min(w, h) * 0.02)
    img = img.convert("RGB").crop((m, m, w - m, h - m)).resize((w, h), Image.LANCZOS)
    a = np.asarray(img, dtype=np.float32) / 255.0
    mean = float((a @ LUMA).mean())
    if mean > MAX_MEAN:
        a = np.power(np.clip(a, 1e-4, 1), np.log(MAX_MEAN) / np.log(mean))
    lum = a @ LUMA
    a = lum[..., None] + (a - lum[..., None]) * SAT
    tone = SHADOW + (HIGH - SHADOW) * lum[..., None]
    a = a * 0.7 + tone * 0.3
    a = a + np.random.default_rng(seed).normal(0, 0.012, a.shape[:2])[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def main() -> None:
    for p in map(Path, sys.argv[1:]):
        grade(Image.open(p), zlib.crc32(p.name.encode())).save(p)
        print("graded", p.name)


if __name__ == "__main__":
    main()
