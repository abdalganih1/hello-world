"""Derived assets from the captured screens: scroll tiles of the long home page, section cards, QR card, logo."""
import json
from PIL import Image, ImageOps
D = "assets/shots/"
meta = json.load(open("assets/shots.json"))
full = Image.open(D + "h_full.jpg")
W, H = full.size
TILE = 2000
n = 0
for y in range(0, H, TILE):
    full.crop((0, y, W, min(H, y + TILE))).save(f"assets/tile{n:02d}.jpg", quality=86); n += 1
meta["tiles"] = {"n": n, "h": TILE, "total": H}
# section cards (2x pixels): start a little below the section top so the heading is in frame
cards = {"overview": 40, "about": 40, "domains": 30, "projects": 30, "numbers": 30, "stories": 30}
for k, off in cards.items():
    y = (meta["sections"][k][0] + off) * 2
    full.crop((0, y, W, y + 820)).resize((520, 547), Image.LANCZOS).save(f"assets/sec_{k}.jpg", quality=88)
qr = Image.open(D + "h_qr.jpg").crop((70, 70, 710, 1110)).resize((400, 650), Image.LANCZOS); qr.save("assets/qr_card.jpg", quality=90)
# logo medallion: trimmed logo on white
L = Image.open("../khuzama-start/public/logo.png").convert("RGBA")
bg = Image.new("RGBA", L.size, (255, 255, 255, 255)); bg.alpha_composite(L)
inner = bg.crop((6, 6, L.width - 6, L.height - 6))
bb = ImageOps.invert(inner.convert("L")).point(lambda v: 255 if v > 40 else 0).getbbox()
logo = inner.crop(bb).convert("RGB")
# transparent version (white -> alpha) for drawing on light medallion
rgba = logo.convert("RGBA"); px = rgba.load()
for yy in range(rgba.height):
    for xx in range(rgba.width):
        r, g, b, a = px[xx, yy]; m = min(r, g, b)
        if m > 235: px[xx, yy] = (r, g, b, 0)
        elif m > 200: px[xx, yy] = (r, g, b, int(255 * (235 - m) / 35))
rgba = rgba.resize((rgba.width * 2, rgba.height * 2), Image.LANCZOS); rgba.save("assets/logo_t.png")
json.dump(meta, open("assets/shots.json", "w"), ensure_ascii=False, indent=1)
print("tiles", n, "logo", rgba.size)
