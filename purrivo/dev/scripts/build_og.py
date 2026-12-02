"""Build theme/assets/purrivo-og.jpg (1200x630 Open Graph image).
Usage: python3 -I purrivo/dev/scripts/build_og.py <BricolageGrotesque variable .ttf>"""
import pathlib, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
CREAM, INK, MUTED = (241, 238, 232), (17, 17, 17), (95, 93, 89)

def font(path, size, weight, opsz):
    f = ImageFont.truetype(path, size)
    axes = {a["name"].decode() if isinstance(a["name"], bytes) else a["name"]: a for a in f.get_variation_axes()}
    values = []
    for a in f.get_variation_axes():
        name = a["name"].decode() if isinstance(a["name"], bytes) else a["name"]
        values.append({"Weight": weight, "Optical size": opsz, "Width": 100}.get(name, a["default"]))
    f.set_variation_by_axes(values)
    return f

def main(ttf):
    canvas = Image.new("RGB", (1200, 630), CREAM)
    ball = Image.open(ROOT / "docs/product-images/purrivo-ball-hero.jpg").convert("RGB")
    ball = ball.resize((520, round(520 * ball.height / ball.width)), Image.LANCZOS)
    region = canvas.crop((660, 60, 660 + ball.width, 60 + ball.height))
    canvas.paste(ImageChops.multiply(region, ball), (660, 60))
    d = ImageDraw.Draw(canvas)
    d.text((80, 96), "P U R R I V O", font=font(ttf, 30, 700, 24), fill=INK)
    big = font(ttf, 104, 640, 96)
    d.text((76, 210), "Play more.", font=big, fill=INK)
    d.text((76, 310), "Purr more.", font=big, fill=INK)
    d.text((80, 470), "Interaktywna piłka dla kota", font=font(ttf, 28, 450, 18), fill=MUTED)
    canvas.save(ROOT / "theme/assets/purrivo-og.jpg", "JPEG", quality=86, optimize=True, progressive=True)

if __name__ == "__main__":
    main(sys.argv[1])
