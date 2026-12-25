"""Draws prints/send.png and prints/invoice.png (colour with alpha)."""
import pathlib, zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = pathlib.Path(__file__).resolve().parent
FONT = str(next((HERE.parents[1] / "out/tower/cache").rglob("*lfa*.ttf")))


def worn(a, name, wear):
    r, (h, w) = np.random.default_rng(zlib.crc32(name.encode())), a.shape
    n = [np.asarray(Image.fromarray((r.random((h // p + 2, w // q + 2)) * 255).astype(np.uint8)).resize((w, h), 3), float) / 255 for p, q in ((40, 10), (3, 3))]
    k = np.clip((n[0] * .6 + n[1] * .4 - .18 * wear - .12) * 9, 0, 1)
    return (a * (.55 * wear * k + 1 - .55 * wear)).astype(np.uint8)


def save(name, im, ink, wear):
    a = worn(np.asarray(im), name, wear)
    out = np.zeros(a.shape + (4,), np.uint8)
    out[..., :3], out[..., 3] = ink, a
    (HERE / "prints").mkdir(exist_ok=True)
    Image.fromarray(out).save(HERE / "prints" / f"{name}.png", optimize=True)


def text(s, w, h):
    f = ImageFont.truetype(FONT, 400)
    b = f.getbbox(s)
    t = Image.new("L", (b[2] - b[0], b[3] - b[1]))
    ImageDraw.Draw(t).text((-b[0], -b[1]), s, font=f, fill=255)
    return t.resize((w, h), 3)


a = Image.new("L", (900, 1800))
a.paste(text("SEND", 850, 370), (25, 130))
d = ImageDraw.Draw(a)
d.rounded_rectangle([170, 800, 730, 1190], 34, outline=255, width=42)
d.line([(192, 830), (450, 1030), (708, 830)], fill=255, width=42, joint="curve")
save("send", a, (246, 234, 210), .3)
a = Image.new("L", (1000, 1000))
d = ImageDraw.Draw(a)
d.rounded_rectangle([30, 30, 970, 970], 30, outline=255, width=20)
a.paste(text("INVOICE", 820, 185), (90, 95))
d.rectangle([90, 320, 910, 336], fill=255)
for i, w in enumerate((560, 430, 500)):
    d.rounded_rectangle([90, 400 + i * 110, 90 + w, 440 + i * 110], 20, fill=255)
    d.rounded_rectangle([770, 400 + i * 110, 910, 440 + i * 110], 20, fill=255)
d.rectangle([90, 740, 910, 752], fill=255)
d.rounded_rectangle([540, 805, 910, 900], 20, fill=255)
save("invoice", a, (40, 34, 36), .3)
