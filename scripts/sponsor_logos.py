"""Make the sponsor logos for the /sponsors/ banners.

Run:  python -E -P scripts/sponsor_logos.py
Reads the logos picked by hand from Desktop/GSR/Sponsor logos/use (one file per sponsor, named by its logo key)
and writes src/img/sponsor-logo-<key>.webp plus src/img/sponsor-logos.json with each logo's size.
Each logo is trimmed to its edges and fit inside 560 x 200 px (shown at half that size, so it stays sharp on phones).
Saving through Pillow drops any camera data. The originals are never changed.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

USE = Path.home() / Path(r"Desktop/GSR/Sponsor logos/use")
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "img"
BOX = (560, 200)
DARK = {"crossroads"}   # light logos made for a dark background: shown on a black plate


def trim(im):
    """Cut away the empty edge around a logo: see-through pixels, or the plain color in the corners."""
    a = np.asarray(im.convert("RGBA")).astype(np.int16)
    if (a[..., 3] < 250).any():
        keep = a[..., 3] > 12
    else:
        corner = np.median(np.array([a[0, 0], a[0, -1], a[-1, 0], a[-1, -1]]), axis=0)[:3]
        keep = np.abs(a[..., :3] - corner).sum(axis=2) > 36
    ys, xs = np.where(keep)
    if not len(xs):
        return im
    pad = 4
    return im.crop((max(xs.min() - pad, 0), max(ys.min() - pad, 0),
                    min(xs.max() + pad + 1, im.width), min(ys.max() + pad + 1, im.height)))


def main():
    sizes = {}
    for old in OUT.glob("sponsor-logo-*.webp"):   # only this script's files (sponsor-flag is a photo)
        old.unlink()
    for f in sorted(USE.iterdir()):
        if f.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp"):
            continue
        key = f.stem
        im = trim(Image.open(f).convert("RGBA"))
        im.thumbnail(BOX, Image.LANCZOS)
        im.save(OUT / f"sponsor-logo-{key}.webp", "WEBP", quality=88, method=6)
        sizes[key] = {"w": im.width, "h": im.height, **({"dark": True} if key in DARK else {})}
    (OUT / "sponsor-logos.json").write_text(json.dumps(sizes, indent=2) + "\n", encoding="utf-8")
    print(len(sizes), "sponsor logos")


if __name__ == "__main__":
    main()
