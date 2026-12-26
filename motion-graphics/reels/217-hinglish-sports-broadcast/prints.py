"""Everything printed on paper in the film: kites, lanterns, banner. One PNG each, drawn at 2x and reduced.
Kite sheets are square; the diamond touches the middle of each side."""
import math, os, pathlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HOME = pathlib.Path(os.environ.get("CAST_HOME", "/opt/cast")); OUT = HOME / "prints"; OUT.mkdir(exist_ok=True, parents=True)
F = lambda n, s: ImageFont.truetype(str(HOME / "fonts" / n), s)
ANTON, BOWLBY, BARLOW = "anton-latin-400-normal.ttf", "bowlby-one-latin-400-normal.ttf", "barlow-condensed-latin-900-normal.ttf"
N = 2048
rng = np.random.default_rng(5)

def fit(d, text, font, w, h):
    s = 40
    while True:
        b = d.textbbox((0, 0), text, font=F(font, s + 4))
        if b[2] - b[0] > w or b[3] - b[1] > h: return F(font, s)
        s += 4

def centred(d, text, font, cx, cy, w, h, fill):
    f = fit(d, text, font, w, h); b = d.textbbox((0, 0), text, font=f)
    d.text((cx - (b[0] + b[2]) / 2, cy - (b[1] + b[3]) / 2), text, font=f, fill=fill)
    return (cx - (b[2] - b[0]) / 2, cy - (b[3] - b[1]) / 2, cx + (b[2] - b[0]) / 2, cy + (b[3] - b[1]) / 2)

def paper(im, seed):
    """Tissue paper: fibres, folds from the shop's stack, darker glued hem, uneven dye."""
    a = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    r = np.random.default_rng(seed); h, w = a.shape[:2]
    cloud = cv2.resize(r.normal(size=(9, 9)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    fib = np.zeros((h, w), np.float32)
    for _ in range(900):
        x, y, t, l = r.uniform(0, w), r.uniform(0, h), r.uniform(0, 6.28), r.uniform(20, 90)
        cv2.line(fib, (int(x), int(y)), (int(x + l * math.cos(t)), int(y + l * math.sin(t))), float(r.uniform(-1, 1)), 2, cv2.LINE_AA)
    fold = np.zeros((h, w), np.float32)
    for k in (0.5,):
        cv2.line(fold, (int(w * k), 0), (int(w * k), h), 1, 5, cv2.LINE_AA); cv2.line(fold, (0, int(h * k)), (w, int(h * k)), 1, 5, cv2.LINE_AA)
    fold = cv2.GaussianBlur(fold, (0, 0), 3)
    m = 1 + cloud * 0.035 + cv2.GaussianBlur(fib, (0, 0), 1.2) * 0.06 - fold * 0.12 + r.normal(size=(h, w)).astype(np.float32) * 0.012
    return np.clip(a * m[..., None], 0, 1)

def hem(a, dark=0.72, width=0.022):
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); x = x / w - .5; y = y / h - .5
    e = 0.5 - (np.abs(x) + np.abs(y))
    a = a.copy(); k = np.clip((width - e) / 0.002, 0, 1); a *= (1 - k * (1 - dark))[..., None]; return a

def save(a, name):
    a = cv2.resize((np.clip(a, 0, 1) * 255).astype(np.uint8), None, fx=1, fy=1)
    Image.fromarray(a).save(OUT / f"{name}.png", compress_level=2)

def envelope(d, cx, cy, w, h, sheet, line, lw):
    x0, y0, x1, y1 = cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2
    d.rectangle((x0, y0, x1, y1), fill=sheet)
    m = (cx, cy + h * .10)
    d.line([(x0, y1), (cx - w * .10, cy + h * .02)], fill=line, width=lw); d.line([(x1, y1), (cx + w * .10, cy + h * .02)], fill=line, width=lw)
    d.polygon([(x0, y0), (x1, y0), m], fill=sheet); d.line([(x0, y0), m, (x1, y0)], fill=line, width=lw, joint="curve")
    d.rectangle((x0, y0, x1, y1), outline=line, width=lw)

def kite_mail(name, base, second, sheet=(250, 240, 220), seed=1, style="corners"):
    im = Image.new("RGB", (N, N), base); d = ImageDraw.Draw(im); c = N / 2
    if style == "corners":
        for s in (-1, 1): d.polygon([(c + s * c, c), (c + s * c * .60, c - c * .40), (c + s * c * .60, c + c * .40)], fill=second)
        d.polygon([(c, N), (c - c * .3, N - c * .3), (c + c * .3, N - c * .3)], fill=second)
    if style == "bands":
        d.polygon([(0, c), (N, c), (c, N)], fill=second)
    if style == "sun":
        d.polygon([(c, 0), (c - c * .42, c * .42), (c + c * .42, c * .42)], fill=second)
        d.polygon([(c, N), (c - c * .42, N - c * .42), (c + c * .42, N - c * .42)], fill=second)
    envelope(d, c, c, N * .50, N * .32, sheet, base if style != "bands" else (40, 40, 60), 26)
    save(hem(paper(im, seed)), name)

def kite_plain(name, a, b, kind, seed):
    im = Image.new("RGB", (N // 2, N // 2), a); d = ImageDraw.Draw(im); n = N // 2; c = n / 2
    if kind == 0: d.polygon([(0, c), (c, 0), (c, n)], fill=b)
    if kind == 1: d.polygon([(0, c), (n, c), (c, n)], fill=b)
    if kind == 2: d.ellipse((c - n * .17, c - n * .17, c + n * .17, c + n * .17), fill=b)
    if kind == 3:
        for k in range(-6, 6, 2): d.polygon([(0, c + k * n * .09), (n, c + k * n * .09), (n, c + (k + 1) * n * .09), (0, c + (k + 1) * n * .09)], fill=b)
    if kind == 4:
        d.polygon([(c, n * .22), (n * .78, c), (c, n * .78), (n * .22, c)], fill=b); d.polygon([(c, n * .34), (n * .66, c), (c, n * .66), (n * .34, c)], fill=a)
    save(hem(paper(im, seed)), name)

def spam():
    im = Image.new("RGB", (N, N), (20, 17, 22)); d = ImageDraw.Draw(im); c = N / 2; red, bone = (214, 26, 30), (246, 234, 214)
    for s in (-1, 1):
        d.polygon([(c + s * c, c), (c + s * c * .74, c - c * .26), (c + s * c * .74, c + c * .26)], fill=red)
        d.polygon([(c + s * N * .05, N * .235), (c + s * N * .17, N * .185), (c + s * N * .135, N * .285)], fill=(250, 196, 40))   # slanted eyes
    centred(d, "SPAM", ANTON, c, c * .955, N * .60, N * .235, bone)
    centred(d, "FILTER", ANTON, c, c * 1.40, N * .33, N * .12, red)
    d.polygon([(c, N), (c - c * .2, N - c * .2), (c + c * .2, N - c * .2)], fill=red)
    save(hem(paper(im, 9), .6), "spam")

def reply():
    im = Image.new("RGB", (N, N), (18, 150, 92)); d = ImageDraw.Draw(im); c = N / 2; cream = (255, 247, 224)
    d.polygon([(c, 0), (c - c * .36, c * .36), (c + c * .36, c * .36)], fill=(250, 190, 40)); d.polygon([(c, N), (c - c * .36, N - c * .36), (c + c * .36, N - c * .36)], fill=(250, 190, 40))
    centred(d, "REPLY", ANTON, c, c * .97, N * .70, N * .25, cream)
    y = N * .665; d.line([(c + N * .1, y + N * .05), (c + N * .1, y), (c - N * .06, y)], fill=cream, width=36, joint="curve")
    d.polygon([(c - N * .13, y), (c - N * .05, y - N * .045), (c - N * .05, y + N * .045)], fill=cream)
    save(hem(paper(im, 12), .8), "reply")

def lantern(name, text, base, ink, w=1024, h=1200, font=BOWLBY, fw=.66, fh=.56):
    im = Image.new("RGB", (w, h), base); d = ImageDraw.Draw(im)
    centred(d, text, font, w / 2, h * .5, w * fw, h * fh, ink)
    d.rectangle((0, 0, w, h * .07), fill=ink); d.rectangle((0, h * .93, w, h), fill=ink)
    save(paper(im, hash(text) % 999), name)

def banner(name, text, base, ink, ratio, font=ANTON, fw=.90, fh=.66, stripe=None):
    h = 700; w = int(h * ratio); im = Image.new("RGB", (w, h), base); d = ImageDraw.Draw(im)
    if stripe: d.rectangle((0, 0, w, h * .06), fill=stripe); d.rectangle((0, h * .94, w, h), fill=stripe)
    b = centred(d, text, font, w / 2, h / 2, w * fw, h * fh, ink)
    save(paper(im, len(text)), name); print(name, "ink share", round((b[2] - b[0]) / w, 2), round((b[3] - b[1]) / h, 2))

if __name__ == "__main__":
    kite_mail("mail_red", (206, 30, 34), (247, 176, 36), seed=1)
    kite_mail("mail_orange", (240, 120, 20), (180, 24, 60), seed=2, style="sun")
    kite_mail("mail_teal", (10, 140, 150), (250, 200, 60), seed=3)
    kite_mail("mail_violet", (120, 52, 160), (246, 110, 140), seed=4, style="sun")
    P = [((236, 66, 40), (255, 214, 70)), ((28, 96, 180), (250, 240, 220)), ((240, 170, 30), (170, 26, 90)), ((30, 150, 90), (250, 230, 120)), ((230, 60, 130), (250, 240, 220)),
         ((250, 240, 220), (220, 50, 40)), ((90, 50, 150), (250, 170, 40)), ((250, 200, 50), (30, 110, 160))]
    for i, (a, b) in enumerate(P): kite_plain(f"plain{i}", a, b, i % 5, 20 + i)
    spam(); reply()
    for i, c in enumerate("FREE"): lantern(f"lan_{i}_{c}", c, (255, 206, 120) if i % 2 == 0 else (255, 178, 92), (140, 18, 34))
    banner("ban_start", "MEIN START KARO", (255, 224, 160), (140, 18, 34), 5.0, fw=.92, fh=.70, stripe=(140, 18, 34))
    banner("ban_url", "mailinfra.co", (12, 120, 84), (255, 250, 232), 4.0, fw=.90, fh=.80, stripe=(250, 190, 40))
    banner("ban_name", "MAILINFRA", (12, 120, 84), (255, 250, 232), 3.4, fw=.90, fh=.74, stripe=(250, 190, 40))
    banner("ban_pay1", "PAISE TAB,", (255, 224, 160), (140, 18, 34), 3.6, fw=.90, fh=.72, stripe=(140, 18, 34))
    banner("ban_pay2", "JAB KAAM KARE", (255, 224, 160), (12, 110, 78), 4.4, fw=.92, fh=.72, stripe=(12, 110, 78))
