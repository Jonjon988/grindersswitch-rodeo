"""Crop the 2026 scholarship photo to just Rhyleigh Vaine: no other people and no sign.

Run:  python -E -P scripts/scholarship_photo.py
Reads the photo saved from the rodeo's Facebook post and writes a new file next to it. The original is never changed.
"""
from pathlib import Path
import numpy as np
import cv2

FOLDER = Path.home() / Path(r"Desktop/GSR/Website photos/Scholarship")
SRC = FOLDER / "2026 scholarship winner Rhyleigh Vaine.jpg"
OUT = FOLDER / "2026 scholarship winner Rhyleigh Vaine - cropped.jpg"

# On the 1536 x 2048 original: the sign lettering ends at about y 668, her hair starts at about y 697,
# and the men are left of x 505 and right of x 1145.
BOX = (520, 674, 1120, 1640)       # left, top, right, bottom
PANEL_ROWS = (0, 90)               # rows of the crop that still hold the sign's glass edge and screws
WALL_ROWS = (130, 190)             # plain wall rows used as the reference color
WALL_SIDE = 110                    # how many columns at each side are plain wall
HAIR_TOP = 15                      # her hair starts around row 23 of the crop
SCREWS = [(75, 57), (522, 55)]     # the glass panel's two mounting screws (x, y in the crop)
EDGE_STUB = (195, 72, 234, 84)     # a short bit of the panel edge right next to her hair


def main():
    im = cv2.imread(str(SRC))
    x0, y0, x1, y1 = BOX
    crop = im[y0:y1, x0:x1].copy()
    h, w = crop.shape[:2]
    f = crop.astype(np.float32)

    # Plain wall color, sampled only from the wall left and right of her (she stands in the middle),
    # then blended across the photo so the light falls off the same way it does on the real wall.
    left = np.median(f[WALL_ROWS[0]:WALL_ROWS[1], :WALL_SIDE].reshape(-1, 3), axis=0)
    right = np.median(f[WALL_ROWS[0]:WALL_ROWS[1], w - WALL_SIDE:].reshape(-1, 3), axis=0)
    t = np.linspace(0, 1, w, dtype=np.float32)[:, None]
    ref = left[None, :] * (1 - t) + right[None, :] * t                     # (width, 3) in B, G, R
    ref_g = ref.mean(axis=1)

    # Her: hair and sweater are darker than the wall; skin and hair are warmer (more red than blue).
    g = f.mean(axis=2)
    dark = np.clip((ref_g[None, :] - g - 60) / 40, 0, 1)   # glass edge is ~40 darker than the wall, hair ~180
    warm = np.clip(((f[..., 2] - f[..., 0]) - (ref[None, :, 2] - ref[None, :, 0]) - 8) / 14, 0, 1)
    keep = np.maximum(dark, warm)
    keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))                  # protect the edges of her hair
    keep = cv2.GaussianBlur(keep, (0, 0), 1.5)
    keep[:HAIR_TOP] = 0                                                  # nothing of her above this row

    # Repaint the wall in the top band (glass panel edge, screws, a hint of lettering) with the plain wall color.
    rows = np.arange(h, dtype=np.float32)[:, None]
    band = np.clip((PANEL_ROWS[1] + 25 - rows) / 25, 0, 1)              # full repaint above the panel edge, fading out below it
    wgt = (band * (1 - keep))[..., None]
    out = f * (1 - wgt) + ref[None, :, :] * wgt
    clean = np.clip(out, 0, 255).astype(np.uint8)
    # Last, fill the screw heads and the short edge stub from the wall around them.
    spots = np.zeros((h, w), np.uint8)
    for x, y in SCREWS:
        cv2.circle(spots, (x, y), 11, 255, -1)
    cv2.rectangle(spots, EDGE_STUB[:2], EDGE_STUB[2:], 255, -1)
    clean = cv2.inpaint(clean, spots, 7, cv2.INPAINT_TELEA)
    painted = int((wgt[..., 0] > 0.5).sum()) + int((spots > 0).sum())
    cv2.imwrite(str(OUT), clean, [cv2.IMWRITE_JPEG_QUALITY, 95])
    print("wrote", OUT, clean.shape[1], "x", clean.shape[0], "| wall pixels repainted:", painted)


if __name__ == "__main__":
    main()
