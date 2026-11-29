"""Render PWA icons + favicon from the skater sprite (mirrors lib/sprites.ts)."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

PAL = {
    "k": "#000000", "w": "#FCFCFC", "s": "#F8B888", "h": "#503000", "c": "#F83800",
    "b": "#0058F8", "n": "#0000BC", "o": "#FCFCFC", "d": "#AC7C00", "g": "#7C7C7C",
}
SPRITE = [
    "......kkkkkk....", ".....kccccccck..", ".....kcccccccckk", ".....khhsssskkk.",
    ".....khsskssk...", ".....kssssssk...", "......ksssssk...", ".......kkskk....",
    ".....kkbbbbkk...", "....kbbbwwbbbk..", "...ksbbbwwbbbsk.", "...ks.kbbbbk.sk.",
    "...kk.kbbbbk.kk.", "......kkkkkk....", "......knnnnk....", ".....knnkknnk...",
    ".....knk..knk...", "....knk....knk..", "...kook....kook.", "..kddddddddddddk",
    "...kgk......kgk.", "................",
]


def scene(size: int, safe: float) -> Image.Image:
    img = Image.new("RGB", (size, size), "#3CBCFC")
    d = ImageDraw.Draw(img)
    d.rectangle([0, int(size * 0.30), size, int(size * 0.42)], fill="#68D0FC")
    d.rectangle([0, int(size * 0.42), size, size], fill="#A4E4FC")
    deck = int(size * 0.78)
    d.rectangle([0, deck, size, size], fill="#AC7C00")
    d.rectangle([0, deck, size, deck + max(2, size // 64)], fill="#F8D878")
    px = int(size * safe / 22)
    w, h = 16 * px, 22 * px
    ox, oy = (size - w) // 2, deck - h + px * 2
    for y, row in enumerate(SPRITE):
        for x, ch in enumerate(row):
            if ch in PAL:
                d.rectangle([ox + x * px, oy + y * px, ox + (x + 1) * px - 1, oy + (y + 1) * px - 1], fill=PAL[ch])
    return img


scene(192, 0.78).save(OUT / "icon-192.png")
scene(512, 0.78).save(OUT / "icon-512.png")
scene(512, 0.56).save(OUT / "icon-maskable-512.png")
scene(180, 0.74).save(OUT / "apple-touch-icon.png")

# Favicon: head + cap only, as crisp SVG rects
head = SPRITE[:8]
rects = []
for y, row in enumerate(head):
    for x, ch in enumerate(row):
        if ch in PAL:
            rects.append(f'<rect x="{x}" y="{y + 4}" width="1" height="1" fill="{PAL[ch]}"/>')
svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 0 16 16" shape-rendering="crispEdges">'
    '<rect x="2" width="16" height="16" fill="#3CBCFC"/>' + "".join(rects) + "</svg>"
)
(OUT / "favicon.svg").write_text(svg)
print("icons written to", OUT)
