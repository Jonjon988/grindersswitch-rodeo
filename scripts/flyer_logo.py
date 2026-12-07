"""Put the round rodeo logo on the 2027 flyer in place of the old horseshoe logo.

Run:  python -E -P scripts/flyer_logo.py
Reads the original flyer and the logo from Desktop/GSR and writes a new flyer file next to the original.
The original flyer is never changed.
"""
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageDraw

GSR = Path.home() / Path(r"Desktop/GSR")
FLYER_IN = GSR / "Flyers" / "2027 Grinders Switch Rodeo flyer.jpg"
FLYER_OUT = GSR / "Flyers" / "2027 Grinders Switch Rodeo flyer - new logo.jpg"
LOGO = GSR / "Grinders Switch Rodeo logo.png"

HORSESHOE_BOX = (18, 52, 392, 356)   # old logo area on the 1024 x 1536 flyer
CENTER, DIAMETER = (205, 203), 330    # where the round logo goes


def round_logo(size):
    """The logo as a circle with see-through corners (the file has white corners)."""
    src = Image.open(LOGO).convert("RGB")
    g = np.array(src.convert("L"))
    ys, xs = np.where(g < 128)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    r = min(xs.max() - xs.min(), ys.max() - ys.min()) / 2 - 3  # a hair inside the black edge, so no white fringe
    box = (round(cx - r), round(cy - r), round(cx + r), round(cy + r))
    disk = src.crop(box)
    big = disk.width * 4
    mask = Image.new("L", (big, big), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, big - 1, big - 1), fill=255)
    out = disk.resize((size, size), Image.LANCZOS).convert("RGBA")
    out.putalpha(mask.resize((size, size), Image.LANCZOS))
    return out


def main():
    flyer = cv2.imread(str(FLYER_IN))
    x0, y0, x1, y1 = HORSESHOE_BOX
    region = flyer[y0:y1, x0:x1]
    hsv = cv2.cvtColor(region, cv2.COLOR_BGR2HSV)
    gray = cv2.cvtColor(region, cv2.COLOR_BGR2GRAY)
    # Old logo pixels: brighter than the dark background, or copper and red colored.
    m = ((gray > 62) | ((hsv[..., 1] > 90) & (hsv[..., 2] > 45))).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((9, 9), np.uint8))
    mask = np.zeros(flyer.shape[:2], np.uint8)
    mask[y0:y1, x0:x1] = m
    clean = cv2.inpaint(flyer, mask, 12, cv2.INPAINT_TELEA)
    # Soften the filled area a little so it matches the blurry night background.
    soft = cv2.GaussianBlur(clean, (0, 0), 3)
    clean[mask > 0] = soft[mask > 0]

    img = Image.fromarray(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB)).convert("RGBA")
    logo = round_logo(DIAMETER)
    # Soft shadow and a thin light ring so the black circle stands off the dark background.
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    cx, cy = CENTER
    r = DIAMETER // 2
    ImageDraw.Draw(shadow).ellipse((cx - r - 4, cy - r + 2, cx + r + 4, cy + r + 10), fill=(0, 0, 0, 150))
    shadow = Image.fromarray(cv2.GaussianBlur(np.array(shadow), (0, 0), 8))
    img = Image.alpha_composite(img, shadow)
    img.alpha_composite(logo, (cx - r, cy - r))
    ring = Image.new("RGBA", (img.width * 2, img.height * 2), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse((2 * (cx - r) - 2, 2 * (cy - r) - 2, 2 * (cx + r) + 2, 2 * (cy + r) + 2),
                                 outline=(235, 235, 235, 200), width=4)
    img = Image.alpha_composite(img, ring.resize(img.size, Image.LANCZOS))
    img.convert("RGB").save(FLYER_OUT, "JPEG", quality=95, optimize=True)
    print("wrote", FLYER_OUT)


if __name__ == "__main__":
    main()
