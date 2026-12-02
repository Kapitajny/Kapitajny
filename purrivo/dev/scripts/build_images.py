"""Prepare PURRIVO product photos for the theme and for Shopify admin.

Usage:  python3 -I purrivo/dev/scripts/build_images.py purrivo/docs/source-images

The source photos supplied for the project are small (225-448 px) marketplace
shots on white backgrounds. This script:
  * writes theme fallback images to purrivo/theme/assets as AVIF + WebP at 1x
    and a Lanczos-resampled 2x (smoother on retina; it cannot add detail),
  * writes upload-ready JPGs for the Shopify product gallery to
    purrivo/docs/product-images.

Replace the source photos with professional packshots (2048 px+) and re-run.
"""

import pathlib
import sys

from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[2]
ASSETS = ROOT / "theme" / "assets"
UPLOAD = ROOT / "docs" / "product-images"

# source file stem -> output name
SOURCES = {
    "4d14f33b-image": "purrivo-ball-hero",  # ball + plush tail, best composition
    "07cd0222-image": "purrivo-ball-detail",  # construction, tail mount, cats
    "fe0586cf-image": "purrivo-ball-cats",  # small composite, two kittens
}


# Marketplace badges to remove: stem -> boxes (x0, y0, x1, y1) painted with the background.
# fe0586cf carries an "AI" marker in the top-left corner (not part of the product).
BADGES = {"fe0586cf-image": [(0, 0, 17, 12)]}


def clean_background(im: Image.Image) -> Image.Image:
    """Push the off-white backdrop (245-253 + JPEG noise) to pure white.

    Values below 224 are untouched; 224-242 are stretched to 224-255; above 242 become 255.
    With pure white, mix-blend-mode: multiply makes the backdrop vanish on cream panels.
    """
    lut = [v if v < 224 else min(255, round(224 + (v - 224) * 31 / 18)) for v in range(256)]
    return im.point(lut * 3)


def trim_white(im: Image.Image, pad: int = 6) -> Image.Image:
    """Crop away the empty white margin around the subject."""
    grey = im.convert("L").point(lambda v: 255 if v < 244 else 0)
    box = grey.getbbox()
    if not box:
        return im
    l, t, r, b = box
    return im.crop((max(l - pad, 0), max(t - pad, 0), min(r + pad, im.width), min(b + pad, im.height)))


def main(src_dir: str) -> None:
    src = pathlib.Path(src_dir)
    ASSETS.mkdir(parents=True, exist_ok=True)
    UPLOAD.mkdir(parents=True, exist_ok=True)
    for stem, name in SOURCES.items():
        path = next(src.glob(stem + ".*"))
        im = Image.open(path).convert("RGB")
        draw = ImageDraw.Draw(im)
        for box in BADGES.get(stem, []):
            draw.rectangle(box, fill=(255, 255, 255))
        im = trim_white(clean_background(im))
        w, h = im.size
        x2 = im.resize((w * 2, h * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
        for suffix, img in (("", im), ("@2x", x2)):
            img.save(ASSETS / f"{name}{suffix}.webp", "WEBP", quality=82, method=6)
            img.save(ASSETS / f"{name}{suffix}.avif", "AVIF", quality=60)
        x2.save(UPLOAD / f"{name}.jpg", "JPEG", quality=90, optimize=True, progressive=True)
        print(f"{name}: {w}x{h} (2x {w * 2}x{h * 2})")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
