"""Make the header logo and the icons from the rodeo's round logo (Desktop/GSR/Grinders Switch Rodeo logo.png).

Run:  python -E -P scripts/icons.py
Saving through Pillow drops any camera data.
"""
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))  # python -P leaves the script folder off the path
from flyer_logo import round_logo  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent

# Header logo, shown about 56 px across (see-through corners so the background photo shows around it)
for w in (140, 360):
    round_logo(w).save(ROOT / f"src/img/logo-badge-{w}.webp", "WEBP", quality=90, method=6)
# Logo for Google (Organization logo)
round_logo(512).save(ROOT / "src/img/logo.png", optimize=True)
# Phone home screen icon: iOS fills see-through corners with black anyway, so put it on black
icon = Image.new("RGBA", (180, 180), (0, 0, 0, 255))
icon.alpha_composite(round_logo(180))
icon.convert("RGB").save(ROOT / "src/static/apple-touch-icon.png", optimize=True)
round_logo(192).save(ROOT / "src/static/icon-192.png", optimize=True)
# Browser tab icon
round_logo(64).save(ROOT / "src/static/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("icons done")
