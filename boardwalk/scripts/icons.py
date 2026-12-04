"""Render Boardwalk icons from the current game's skater atlas."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "icons"
ATLAS = Image.open(ROOT / "dist" / "art" / "skater.png").convert("RGBA")
SKATER = ATLAS.crop((0, 0, 32, 44))
SKATER = SKATER.crop(SKATER.getbbox())
SKY = "#565480"


def scene(size: int, sprite_fraction: float) -> Image.Image:
    image = Image.new("RGB", (size, size), SKY)
    draw = ImageDraw.Draw(image)
    for start, color in [
        (0.31, "#a47ba4"), (0.46, "#f3ad93"), (0.56, "#4288a1"),
        (0.67, "#245675"), (0.78, "#ffc65c"), (0.80, "#a6654d"),
        (0.91, "#815044"),
    ]:
        draw.rectangle((0, round(size * start), size, size), fill=color)
    scale = max(1, round(size * sprite_fraction / SKATER.height))
    rider = SKATER.resize((SKATER.width * scale, SKATER.height * scale), Image.Resampling.NEAREST)
    image.paste(rider, ((size - rider.width) // 2, round(size * 0.51 - rider.height / 2)), rider)
    return image


for filename, size, fraction in [
    ("icon-192.png", 192, 0.72),
    ("icon-512.png", 512, 0.72),
    ("icon-maskable-512.png", 512, 0.55),
    ("apple-touch-icon.png", 180, 0.68),
]:
    scene(size, fraction).save(OUT / filename, optimize=True)

# Focus the browser tab on the cap and face at 16 pixels.
head = ATLAS.crop((10, 1, 29, 17))
head.thumbnail((15, 14), Image.Resampling.NEAREST)
left = (16 - head.width) // 2
top = (16 - head.height) // 2
rects = []
for y in range(head.height):
    for x in range(head.width):
        red, green, blue, alpha = head.getpixel((x, y))
        if alpha:
            color = f"#{red:02x}{green:02x}{blue:02x}"
            rects.append(f'<rect x="{x + left}" y="{y + top}" width="1" height="1" fill="{color}"/>')
svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">'
    f'<rect width="16" height="16" rx="2" fill="{SKY}"/>' + "".join(rects) + "</svg>\n"
)
(OUT / "favicon.svg").write_text(svg)
