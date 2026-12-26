"""Everything printed or painted in the film: envelopes, invoice, reply, dial, hoarding, labels."""
import pathlib, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = pathlib.Path(__file__).resolve().parent; OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
FONTS = H.parents[1] / "studio/public/fonts"
def F(n, s): return ImageFont.truetype(str({"big": H / "fonts/BigShoulders-Bold.ttf", "fat": H / "fonts/EricaOne-Regular.ttf", "hand": FONTS / "r6-Kalam-Bold.ttf"}[n]), s)
rng = np.random.default_rng(4)
def paper(w, h, c, amt=5, seed=1):
    r = np.random.default_rng(seed); n = r.normal(0, 1, (h, w)).astype("f4"); import cv2
    n = cv2.GaussianBlur(n, (0, 0), 1.2) * 1.6 + cv2.resize(r.normal(0, 1, (h // 60 + 2, w // 60 + 2)).astype("f4"), (w, h), interpolation=cv2.INTER_CUBIC) * .7
    return Image.fromarray(np.clip(np.array(c)[None, None] + n[..., None] * amt, 0, 255).astype("u1"))
def word(im, s, box, col, font="big", stretch=True, shade=None):
    """a word fitted into a box, height and width both filled like a sign painter would"""
    f = F(font, 600); b = f.getbbox(s); t = Image.new("L", (b[2] - b[0] + 20, b[3] - b[1] + 20)); ImageDraw.Draw(t).text((10 - b[0], 10 - b[1]), s, font=f, fill=255)
    x0, y0, x1, y1 = box; W, Hh = x1 - x0, y1 - y0
    if not stretch:
        k = min(W / t.width, Hh / t.height); w, h = int(t.width * k), int(t.height * k); x0 += (W - w) // 2; y0 += (Hh - h) // 2; W, Hh = w, h
    m = t.resize((int(W), int(Hh)), Image.LANCZOS)
    if shade:
        for q in range(shade[1], 0, -1): im.paste(Image.new("RGB", m.size, shade[0]), (int(x0 + q), int(y0 + q)), m)
    im.paste(Image.new("RGB", m.size, col), (int(x0), int(y0)), m)
INK = (22, 26, 40)
def envelope(i, base, stripe):
    im = paper(850, 1200, base, 4, i); d = ImageDraw.Draw(im)          # top half: front, bottom half: back
    d.rectangle((690, 40, 805, 180), fill=stripe); d.rectangle((702, 52, 793, 168), outline=(255, 250, 235), width=5); d.ellipse((722, 82, 773, 133), fill=(255, 245, 220))
    for k, w in enumerate((330, 400, 250)): d.rounded_rectangle((250, 290 + k * 58, 250 + w, 312 + k * 58), 11, fill=(70, 74, 92))
    for x in range(-40, 900, 80): d.polygon([(x, 600), (x + 40, 600), (x + 58, 578), (x + 18, 578)], fill=stripe if (x // 80) % 2 else (50, 84, 150))
    o = 600; dark = tuple(int(c * .74) for c in base)
    d.line([(0, o + 598), (330, o + 330)], fill=dark, width=5); d.line([(850, o + 598), (520, o + 330)], fill=dark, width=5)
    d.polygon([(0, o), (850, o), (425, o + 390)], fill=tuple(int(c * .95) for c in base)); d.line([(0, o + 2), (425, o + 390), (850, o + 2)], fill=dark, width=8, joint="curve")
    im.save(OUT / f"env{i}.png")
for i, (b, s) in enumerate([((238, 226, 200), (196, 52, 44)), ((222, 196, 150), (196, 52, 44)), ((246, 240, 226), (40, 110, 120)), ((228, 210, 178), (214, 140, 30))]): envelope(i, b, s)
def lines(d, y, n, x=110, w=1000, c=(150, 152, 165), step=74, h=18):
    for k in range(n): d.rounded_rectangle((x, y + k * step, x + w * (.62 + .38 * rng.random()), y + k * step + h), 9, fill=c)
im = paper(1200, 1560, (248, 245, 236), 3, 9); d = ImageDraw.Draw(im); d.rectangle((0, 0, 1200, 470), fill=(26, 58, 128)); word(im, "INVOICE", (90, 80, 1110, 400), (255, 250, 236))
lines(d, 580, 5); d.line((110, 1010, 1090, 1010), fill=INK, width=8)
for k in range(3): d.rounded_rectangle((110, 1070 + k * 90, 520 + 60 * k, 1100 + k * 90), 12, fill=(90, 94, 112)); d.rounded_rectangle((860, 1070 + k * 90, 1090, 1100 + k * 90), 12, fill=(90, 94, 112))
d.rounded_rectangle((740, 1370, 1090, 1470), 16, fill=(196, 52, 44)); im.save(OUT / "invoice.png")
im = paper(1500, 1100, (252, 247, 234), 3, 12); d = ImageDraw.Draw(im); d.rectangle((0, 0, 1500, 1100), outline=(16, 120, 84), width=26)
word(im, "REPLY", (110, 110, 1390, 730), (12, 118, 80)); f = F("hand", 116); s = "Haan, baat karte hain!"; d.text(((1500 - d.textlength(s, font=f)) / 2, 840), s, font=f, fill=(28, 44, 110)); im.save(OUT / "reply.png")
# hoarding: board 7.2 x 5.76 m
W, Hh = 2880, 2304
def sunburst(c1, c2, cx, cy, n=36):
    y, x = np.mgrid[0:Hh, 0:W]; a = (np.arctan2(y - cy, x - cx) / np.pi * n / 2 + .25) % 1 < .5
    r = np.random.default_rng(3).normal(0, 3, (Hh, W, 1)); return Image.fromarray(np.clip(np.where(a[..., None], np.array(c1), np.array(c2)) + r, 0, 255).astype("u1"))
def frame(im, c): d = ImageDraw.Draw(im); d.rounded_rectangle((50, 50, W - 50, Hh - 50), 90, outline=c, width=22); return d
im = sunburst((10, 74, 84), (13, 88, 98), W / 2, Hh * .95); d = frame(im, (250, 190, 60))
cx, cy = W / 2, 620; d.rounded_rectangle((cx - 430, cy - 290, cx + 430, cy + 290), 60, fill=(255, 246, 222)); d.line([(cx - 400, cy - 262), (cx, cy + 60), (cx + 400, cy - 262)], fill=(222, 74, 40), width=56, joint="curve")
word(im, "MAILINFRA", (170, 1130, W - 170, 1960), (255, 246, 222), shade=((222, 74, 40), 34)); im.save(OUT / "board0.png")
im = sunburst((250, 184, 46), (253, 196, 70), W / 2, Hh * .5); d = frame(im, (150, 30, 40))
word(im, "FREE MEIN", (190, 190, W - 190, 860), (150, 24, 40), shade=((255, 236, 180), 20)); word(im, "START KARO", (190, 960, W - 190, 1630), (150, 24, 40), shade=((255, 236, 180), 20))
d.rounded_rectangle((190, 1750, W - 190, 2140), 70, fill=(150, 24, 40)); word(im, "mailinfra.co", (330, 1800, W - 330, 2090), (255, 246, 222), stretch=False); im.save(OUT / "board1.png")
im = sunburst((12, 104, 78), (15, 118, 88), W / 2, Hh * .5); d = frame(im, (255, 214, 110))
word(im, "FREE MEIN START KARO", (330, 150, W - 330, 400), (255, 214, 110), stretch=False)
word(im, "PAISE TAB,", (190, 500, W - 190, 1090), (255, 248, 226), shade=((6, 58, 44), 22)); word(im, "JAB KAAM KARE", (190, 1190, W - 190, 1680), (255, 248, 226), shade=((6, 58, 44), 22))
d.rounded_rectangle((190, 1790, W - 190, 2150), 70, fill=(255, 214, 110)); word(im, "mailinfra.co", (330, 1835, W - 330, 2105), (12, 70, 54), stretch=False); im.save(OUT / "board2.png")
# dial face, drawn from the angles the needle uses
S = 2000; im = paper(S, S, (240, 226, 192), 4, 21); d = ImageDraw.Draw(im); c = S / 2, 1340
for r, w in ((960, 26), (610, 10)): d.arc((c[0] - r, c[1] - r, c[0] + r, c[1] + r), 178, 362, fill=(30, 28, 32), width=w)
cols = [(204, 40, 34), (176, 92, 40), (90, 90, 96), (60, 90, 110), (40, 110, 96), (206, 142, 20)]
for k, (l, q) in enumerate(zip("FDCBAS", cols)):
    a = np.pi * (1 - (k + .5) / 6); f = F("fat", 300 if l in "FS" else 215); t = Image.new("RGBA", (460, 460)); ImageDraw.Draw(t).text((230, 230), l, font=f, fill=q + (255,), anchor="mm")
    t = t.rotate(np.degrees(a) - 90, Image.BICUBIC); p = c[0] + 785 * np.cos(a), c[1] - 785 * np.sin(a); im.paste(t, (int(p[0] - 230), int(p[1] - 230)), t)
    if k:
        a = np.pi * (1 - k / 6); d.line([(c[0] + r * np.cos(a), c[1] - r * np.sin(a)) for r in (640, 940)], fill=(30, 28, 32), width=8)
im.save(OUT / "dial.png")
