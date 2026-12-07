"""Make the website photos: rotate, crop, blur plates, strip camera data, save WebP sizes.

Run:  python -E -P scripts/photos.py
Reads originals from Downloads (and later Desktop/GSR/Website photos) and writes src/img/.
Saving through Pillow without passing exif drops all camera and GPS data.
"""
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "img"
DL = Path.home() / Path(r"Downloads")

# crop is (left, top, right, bottom) as fractions of the rotated photo.
# blur is a list of pixel boxes on the rotated, uncropped photo (plates, house numbers).
GSR = Path.home() / Path(r"Desktop/GSR/Website photos")

PHOTOS = [
    # 2026 rodeo, April 10, Cross Roads Cowboy Church. Photos by Creative Images by Jennifer (copyright tag in the files).
    dict(src=GSR / "1D4A0688-2.jpg", slug="flag-rider", widths=[640, 1280, 1920], card=(0.5, 0.45)),
    dict(src=GSR / "IMG_0677.jpg", slug="barrel-racing", widths=[480, 960]),
    dict(src=GSR / "IMG_0873.jpg", slug="bull-riding", widths=[480, 960, 1400]),
    dict(src=GSR / "IMG_0066.jpg", slug="bronc-riding", widths=[480, 960]),
    dict(src=GSR / "IMG_0308.jpg", slug="team-roping", widths=[480, 960], crop=(0, 0.12, 1, 1)),
    dict(src=GSR / "IMG_0248.jpg", slug="calf-chase", widths=[480, 960]),
    dict(src=GSR / "1D4A0779-2.jpg", slug="rodeo-queens", widths=[480, 960], crop=(0, 0.04, 1, 0.96)),
    dict(src=GSR / "1D4A0718.jpg", slug="young-riders", widths=[480, 960]),
    dict(src=GSR / "1D4A0645-2.jpg", slug="sponsor-flag", widths=[480, 960]),
    dict(src=GSR / "IMG_0049.jpg", slug="bronc-bw", widths=[640, 1280, 1920]),
    dict(src=GSR / "IMG_0174.jpg", slug="cowboys-bw", widths=[480, 960]),
    dict(src=GSR / "IMG_0206.jpg", slug="bull-chute", widths=[480, 960]),
    dict(src=GSR / "IMG_0891.jpg", slug="bull-arena", widths=[480, 960]),
    # 2026 rodeo, phone photos shared on Facebook (photographer not tagged)
    dict(src=GSR / "FB_IMG_1776114875759.jpg", slug="flag-unfold", widths=[480, 960]),
    dict(src=GSR / "FB_IMG_1776114878023.jpg", slug="flag-spread", widths=[480, 960]),
    dict(src=GSR / "FB_IMG_1776114880804.jpg", slug="flag-edge", widths=[480, 960]),
    dict(src=GSR / "FB_IMG_1776114885999.jpg", slug="flag-line", widths=[480, 960]),
    dict(src=GSR / "FB_IMG_1776114890606.jpg", slug="flag-wide", widths=[480, 960]),
    dict(src=GSR / "FB_IMG_1776114908732.jpg", slug="horse-pen", widths=[480, 960]),
    dict(src=GSR / "FB_IMG_1776114912682.jpg", slug="announcer-stand", widths=[480, 960]),
    # Centerville Christmas parade, December 5, 2026
    dict(src=DL / "20261205_175314.jpg", slug="parade-float", widths=[480, 960, 1280],
         blur=[(3340, 1090, 3450, 1150)]),
    dict(src=DL / "20261205_175349.jpg", slug="cowgirl-lights", widths=[480, 960], crop=(0, 0.05, 1, 0.9)),
    dict(src=DL / "20261205_175531.jpg", slug="float-banner", widths=[480, 960], crop=(0, 0.02, 1, 0.6)),
    dict(src=DL / "IMG_20261205_212921 (7).jpg", slug="elf-rider", widths=[480, 960], crop=(0, 0.05, 1, 0.9)),
    # First scholarship recipient, from the rodeo's own Facebook post (December 1, 2026).
    # scholarship_photo.py crops it to just her (no other people, no sign) and writes this file.
    dict(src=GSR / "Scholarship" / "2026 scholarship winner Rhyleigh Vaine - cropped.jpg", slug="scholarship-2026",
         widths=[400, 600]),
    # 2027 rodeo flyer with the round logo (made by flyer_logo.py; 1024 x 1536, so no size above that).
    # Also saved whole as a JPEG to download and print.
    dict(src=Path.home() / Path(r"Desktop/GSR/Flyers/2027 Grinders Switch Rodeo flyer - new logo.jpg"), slug="flyer-2027",
         widths=[480, 1024], download="grinders-switch-rodeo-flyer-2027.jpg"),
]


def load(p):
    im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
    for box in p_blur.get(str(p), []):
        region = im.crop(box).filter(ImageFilter.GaussianBlur(18))
        im.paste(region, box)
    return im


p_blur = {}


def main():
    import json
    OUT.mkdir(parents=True, exist_ok=True)
    slugs = {ph["slug"] for ph in PHOTOS}
    for old in OUT.glob("*.webp"):
        if old.stem.rsplit("-", 1)[0] in slugs:  # leave the logo files from icons.py alone
            old.unlink()
    ratios = {}
    for ph in PHOTOS:
        p_blur[str(ph["src"])] = ph.get("blur", [])
        im = load(ph["src"])
        if "crop" in ph:
            l, t, r, b = ph["crop"]
            im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
        for w in ph["widths"]:
            h = round(im.height * w / im.width)
            im.resize((w, h), Image.LANCZOS).save(OUT / f"{ph['slug']}-{w}.webp", "WEBP", quality=72, method=6)
        ratios[ph["slug"]] = round(im.height / im.width, 4)
        print(ph["slug"], im.size)
        if "download" in ph:
            (ROOT / "src" / "files").mkdir(exist_ok=True)
            im.save(ROOT / "src" / "files" / ph["download"], "JPEG", quality=90, optimize=True, progressive=True)
        if "card" in ph:
            # 1200x630 share card for Facebook and other link previews
            s = 1200 / im.width
            card = im.resize((1200, round(im.height * s)), Image.LANCZOS)
            top = round((card.height - 630) * ph["card"][1])
            card.crop((0, top, 1200, top + 630)).save(OUT / "share-card.jpg", "JPEG", quality=80, optimize=True, progressive=True)
    (OUT / "ratios.json").write_text(json.dumps(ratios, indent=2))


if __name__ == "__main__":
    main()
