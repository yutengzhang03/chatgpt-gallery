"""Generate the static viewing copies. Run with Python 3 and Pillow."""
from pathlib import Path
import sys
from PIL import Image

ROOT = Path(__file__).resolve().parent
out = ROOT / "images"
out.mkdir(exist_ok=True)

for slug, filename in [
    ("doro", "清明上河Doro图-全卷.png"),
    ("duo", "Qingming-DeepSeek-Claude.png"),
    ("gusu-dora", "Gusu-Doro.png"),
    ("gusu-rice", "Gusu-DeepSeek.png"),
]:
    if sys.argv[1:] and slug not in sys.argv[1:]:
        continue
    with Image.open(ROOT / "originals" / filename) as source:
        w, h = source.size
        source.resize((2560, round(2560*h/w)), Image.Resampling.LANCZOS).save(
            out / f"{slug}-map.webp", quality=85
        )
        for i in range(8):
            tile = source.crop((round(w*i/8), 0, round(w*(i+1)/8), h))
            tile.save(out / f"{slug}-{i}.webp", quality=91, method=5)
            print(slug, i, tile.size)
