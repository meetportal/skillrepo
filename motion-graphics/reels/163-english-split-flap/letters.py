"""Prints for words whose thin strokes would fall into the gap between two modules: every letter is moved a few millimetres until its
strokes lie on flaps. Writes pictures/<name>.png (needs the font cache of `flap.sh setup`)."""
import pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = pathlib.Path(__file__).resolve().parent
FONT = HERE.parents[1] / "out/flap/cache/fonts/league-gothic-400.ttf"
PX = 300                                    # one module


def srgb(c):
    return tuple(int(round(255 * (12.92 * x if x < .0031308 else 1.055 * x ** (1 / 2.4) - .055))) for x in c)


def word(name, text, cols, rows, cap, ink, wide=0.90, margin=0.10):
    f = ImageFont.truetype(str(FONT), 1000)
    h = f.getbbox("H", anchor="ls")
    f = ImageFont.truetype(str(FONT), int(1000 * cap * PX / (h[3] - h[1])))
    W, H = cols * PX, rows * PX
    box = [f.getbbox(c, anchor="ls") if c != " " else (0, 0, int(0.22 * cap * PX), 0) for c in text]
    w = np.array([b[2] - b[0] for b in box], float)
    margin = margin * PX
    squeeze = min(1.0, (W - 2 * margin) * wide / w.sum())
    w *= squeeze
    gap = (W - 2 * margin - w.sum()) / (len(text) - 1)
    if gap > 0.40 * PX:                     # short words stay together in the middle
        gap = 0.40 * PX
        margin = (W - w.sum() - gap * (len(text) - 1)) / 2
    ims = []
    for c, b, ww in zip(text, box, w):
        g = Image.new("L", (b[2] - b[0], H), 0)
        ImageDraw.Draw(g).text((-b[0], H / 2 + cap * PX / 2), c, font=f, fill=255, anchor="ls")
        ims.append(np.asarray(g.resize((max(1, round(ww)), H), Image.LANCZOS), np.float32) / 255)
    seam = np.zeros(W)
    for k in range(1, cols):                # the gap is about four millimetres, a little air on both sides
        seam[int(k * PX - 0.034 * PX):int(k * PX + 0.034 * PX)] = 1
    x0 = margin + np.concatenate([[0], np.cumsum(w + gap)[:-1]])
    shifts = np.arange(-0.13 * PX, 0.13 * PX + 1, 3)
    cost = np.full((len(text), len(shifts)), 1e9)
    back = np.zeros(cost.shape, int)
    for i, a in enumerate(ims):
        col = a.mean(0) / (cap / rows)
        for j, s in enumerate(shifts):
            p = int(round(x0[i] + s))
            if p < 0.03 * PX or p + len(col) > W - 0.03 * PX:
                continue
            hit = float((col ** 2 * seam[p:p + len(col)]).sum()) / (0.068 * PX)
            if i == 0:
                cost[i, j] = hit * 4
            else:                           # keep the spaces between the letters alike
                q = cost[i - 1] + 5 * ((s - shifts) / (0.10 * PX)) ** 2 * (gap / PX < 0.5)
                back[i, j] = int(q.argmin())
                cost[i, j] = q.min() + hit * 4
    j = int(cost[-1].argmin())
    out = np.zeros((H, W), np.float32)
    for i in range(len(text) - 1, -1, -1):
        p = int(round(x0[i] + shifts[j]))
        out[:, p:p + ims[i].shape[1]] = np.maximum(out[:, p:p + ims[i].shape[1]], ims[i])
        j = back[i, j]
    im = np.zeros((H, W, 4), np.uint8)
    im[..., :3] = srgb(ink)
    im[..., 3] = (out * 255).round()
    (HERE / "pictures").mkdir(exist_ok=True)
    Image.fromarray(im).save(HERE / "pictures" / f"{name}.png", optimize=True)


WHITE, CREAM, DARK, AMBER, GREEN = (.78, .77, .72), (.78, .74, .64), (.012, .011, .010), (.66, .29, .012), None
word("domain-red", "DOMAIN", 8, 6, 2.75, CREAM)
word("domains", "DOMAINS", 8, 3, 2.55, DARK)
word("main", "MAIN", 4, 2, 1.40, WHITE, 0.86, 0.34)
word("cold", "COLD", 4, 2, 1.40, DARK, 0.86, 0.34)
word("pay", "PAY", 8, 2, 1.70, WHITE)
word("once", "ONCE IT WORKS", 8, 2, 1.70, WHITE, 0.90)
word("suspect", "SUSPECT", 8, 3, 2.55, WHITE)
word("address", "MAILINFRA.CO", 8, 2, 1.70, AMBER, 0.88)
word("list", "LIST", 8, 3, 2.55, WHITE)
word("copy", "COPY", 8, 3, 2.55, WHITE)
word("replies", "REPLIES", 8, 3, 2.55, WHITE)
word("cleared", "CLEARED", 8, 3, 2.55, WHITE)
word("clean", "CLEAN", 8, 3, 2.55, WHITE)
word("reply-night", "REPLY", 8, 3, 2.55, WHITE)
word("start", "START FREE", 8, 4, 1.80, WHITE)
word("reply", "REPLY", 8, 6, 3.9, WHITE)
word("own", "OWN", 8, 3, 2.55, DARK)
