"""Rain on the window of film B: beads, runners, and streaks that light up as a waveform and then spell a word.
Everything lives on the glass plane, in metres: x -0.57..0.57, z 0.16..1.20. A height map bends what is behind it; a second map is light in the water."""
import numpy as np, cv2, numba as nb
from PIL import Image, ImageDraw, ImageFont
X0, X1, Z0, Z1, PX = -.57, .57, .16, 1.20, 1900.             # pixels per metre
GW, GH = int((X1 - X0) * PX), int((Z1 - Z0) * PX)



def _noise(seed, soft):
    a = np.fft.irfft(np.fft.rfft(np.random.default_rng(seed).normal(0, 1, 6000)) * np.exp(-(np.arange(3001) * soft / 1100.) ** 2), 6000)
    return (a / a.std()).clip(-2, 2).astype(np.float32)


NOISE, NOISE2 = _noise(1, 9), _noise(2, 34)


@nb.njit(cache=True, fastmath=True)
def splat(H, xs, ys, rs, sy):
    h, w = H.shape
    for i in range(len(xs)):
        r = rs[i]; ry = r * sy[i]
        if r < .6: continue
        for y in range(max(0, int(ys[i] - ry)), min(h, int(ys[i] + ry) + 2)):
            for x in range(max(0, int(xs[i] - r)), min(w, int(xs[i] + r) + 2)):
                dx = (x - xs[i]) / r; dy = (y - ys[i]) / ry
                if dy < 0: dx *= 1 - .35 * dy                 # pointed at the top, heavy at the bottom
                q = 1 - dx * dx - dy * dy
                if q > 0:
                    v = r * .75 * np.sqrt(q)
                    if v > H[y, x]: H[y, x] = v


def smooth(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)


class Rain:
    def __init__(self, seed=7, beads=15000, runners=80, stop=1e9):
        r = np.random.default_rng(seed); self.stop = stop
        self.bx, self.by = r.uniform(0, GW, beads), r.uniform(0, GH, beads)
        self.br = np.minimum(2.0 + r.pareto(2.3, beads) * 3.0, 13); self.b0 = r.uniform(-30, 22, beads); self.bs = r.uniform(.95, 1.25, beads)
        self.runs = []                                       # each runner: a stick-slip path, tabulated at 60 Hz
        for i in range(runners):
            t0 = r.uniform(-7, 27); x = r.uniform(0, GW); n = 60 * 9; v = np.zeros(n); k = 0
            while k < n:
                a, b = int(r.uniform(5, 40)), int(r.uniform(8, 45)); v[k + a:k + a + b] = r.uniform(180, 900); k += a + b
            v = np.convolve(v, np.ones(7) / 7, "same"); y = np.cumsum(v) / 60 + r.uniform(-60, GH * .4)
            wob = np.convolve(r.normal(0, 1, n + 60), np.ones(60) / 60, "valid")[:n] * 34
            self.runs.append((t0, x + wob, y, r.uniform(7.5, 12.5), r.uniform(0, 1, 400), r.uniform(-1, 1, 400)))

    def clock(self, t):                                      # after `stop` the rain slows and stands still
        return t if t < self.stop else self.stop + .35 * (1 - np.exp(-(t - self.stop) / .35))

    def height(self, t, share=1.):
        t = self.clock(t); H = np.zeros((GH, GW), np.float32)
        age = np.clip((t - self.b0) / 1.2, 0, 1); rs = self.br * age ** .5; alive = np.arange(len(rs)) < share * len(rs); ex = []
        for t0, x, y, rad, u, s in self.runs:
            k = (t - t0) * 60
            if k < 1: continue
            i = int(min(k, len(y) - 2)); f = min(k - i, 1); yy = y[i] * (1 - f) + y[i + 1] * f; xx = x[i] * (1 - f) + x[i + 1] * f
            seg = y[:i + 1]; near = (self.by > y[0]) & (self.by < yy) ; xi = np.interp(self.by, seg, x[:i + 1])
            hit = near & (np.abs(self.bx - xi) < rad + self.br * .6); hit &= self.b0 < t; gone = k / 60 - np.interp(self.by, seg, np.arange(i + 1)) / 60
            rs = np.where(hit, rs * np.clip(1 - gone / .16, 0, 1), rs)     # swallowed, not switched off
            if yy < GH + 20: ex.append((xx, yy, rad, 1.5))
            for q in range(400):                             # small beads it leaves behind
                yb = y[0] + q * 13.
                if yb > yy - rad * 1.6: break
                ta = np.searchsorted(seg, yb) / 60; ag = (k / 60 - ta)
                rr = rad * (.16 + .40 * u[q] ** 2) * np.exp(-ag / 9)
                ex.append((np.interp(yb, seg, x[:i + 1]) + s[q] * 1.6, yb + s[q] * 4, rr, 1 + .8 * u[q]))
        a = np.array(ex) if ex else np.zeros((0, 4))
        splat(H, np.r_[self.bx[alive], a[:, 0]], np.r_[self.by[alive], a[:, 1]], np.r_[rs[alive], a[:, 2]], np.r_[self.bs[alive], a[:, 3]])
        return H


def word_segments(word, font, x0, x1, z0, z1, columns, min_len=.012):
    """slice a word into vertical streaks: [(column centre x, top z, bottom z)]"""
    f = ImageFont.truetype(str(font), 400); b = f.getbbox(word); im = Image.new("L", (b[2] - b[0], b[3] - b[1])); ImageDraw.Draw(im).text((-b[0], -b[1]), word, 255, f)
    a = np.asarray(im) / 255.; h, w = a.shape; out = []
    for c in range(columns):
        col = a[:, int(c * w / columns):max(int((c + 1) * w / columns), int(c * w / columns) + 1)].mean(1) > .5
        e = np.flatnonzero(np.diff(np.r_[0, col.astype(int), 0]))
        for s, q in zip(e[::2], e[1::2]):
            t, bt = z1 - s / h * (z1 - z0), z1 - q / h * (z1 - z0)
            if t - bt >= min_len: out.append((x0 + (c + .5) / columns * (x1 - x0), t, bt, c))
    return out


def streaks(H, L, segs, width, seed=1):
    """water in the shape of thin columns. segs: (x, top, bottom, rgb, wobble phase). Adds height to H and light to L."""
    rng = np.random.default_rng(seed)
    for x, top, bot, rgb, ph in segs:
        if top - bot < .002: continue
        cx = (x - X0) * PX; a, b = (Z1 - top) * PX, (Z1 - bot) * PX; r = width * PX / 2
        y0, y1 = max(0, int(a - r)), min(GH, int(b + r * 1.5) + 1); x_0, x_1 = max(0, int(cx - r * 2)), min(GW, int(cx + r * 2) + 2)
        if y1 <= y0 or x_1 <= x_0: continue
        yy, xx = np.mgrid[y0:y1, x_0:x_1].astype(np.float32)
        n = NOISE[(np.arange(y0, y1) + int(ph * 977)) % len(NOISE)][:, None]
        rr = r * (.88 + .11 * n); c = cx + r * .16 * NOISE2[(np.arange(y0, y1) + int(ph * 613)) % len(NOISE2)][:, None]
        end = np.minimum(b - r * .2, np.maximum(yy, a + r * .4)); foot = 1 + .22 * np.exp(-((yy - (b - r)) / (r * 1.3)) ** 2)
        q = 1 - ((xx - c) / (rr * foot)) ** 2 - ((yy - end) / (r * .9)) ** 2
        h = r * .85 * np.sqrt(np.maximum(q, 0)); H[y0:y1, x_0:x_1] = np.maximum(H[y0:y1, x_0:x_1], h)
        body = smooth(0, .55, q); L[y0:y1, x_0:x_1] = np.maximum(L[y0:y1, x_0:x_1], body[..., None] * np.asarray(rgb, np.float32) * (.78 + .22 * n)[..., None])
    return H, L


def glass(img, gx, gz, mask, H, L, sky=(.5, .6, .9), fog=.55, sharp=None, k=1.0):
    """img: linear picture without water; gx, gz: where each pixel meets the glass; mask: seen through the pane.
    What lies behind is soft through wet, misted glass and turned upside down, small and clear, inside every drop."""
    h, w = mask.shape; mu = ((gx - X0) * PX).astype(np.float32); mv = ((Z1 - gz) * PX).astype(np.float32)
    step = max(np.nanmedian(np.abs(np.diff(mu, axis=1))[mask[:, 1:]]) if mask.any() else 1, .3)
    Hs = cv2.GaussianBlur(H, (0, 0), max(.8, step * .5)); nx = cv2.Sobel(Hs, cv2.CV_32F, 1, 0, scale=.125); ny = cv2.Sobel(Hs, cv2.CV_32F, 0, 1, scale=.125)
    rm = lambda a: cv2.remap(a, mu, mv, cv2.INTER_LINEAR, borderValue=0)
    hh, nx, ny = rm(Hs), rm(nx), rm(ny); lit = rm(cv2.GaussianBlur(L, (0, 0), max(.8, step * .5)))
    halo = rm(cv2.resize(cv2.GaussianBlur(cv2.resize(L, (GW // 4, GH // 4), interpolation=cv2.INTER_AREA), (0, 0), 9), (GW, GH)))
    m3 = mask.astype(np.float32); wt = cv2.GaussianBlur(m3, (0, 0), 14 / 1)[..., None] + 1e-4
    soft = cv2.GaussianBlur(img * m3[..., None], (0, 0), 14) / wt
    back = img * (1 - fog) + soft * fog
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); amp = 150 / step * 1.0
    ref = cv2.remap(cv2.GaussianBlur(img, (0, 0), 2.0) * m3[..., None] + soft * (1 - m3[..., None]), np.clip(xx - nx * amp, 0, w - 1), np.clip(yy - ny * amp, 0, h - 1), cv2.INTER_LINEAR)
    wet = smooth(.25, 1.4, hh)[..., None]; sl = np.sqrt(nx * nx + ny * ny)
    edge = (1 - .62 * smooth(.45, 1.5, sl))[..., None]; hi = smooth(.55, .95, -ny * .8 - nx * .45)[..., None]
    drop = ref * edge * 1.12 + hi * np.asarray(sky, np.float32) * .30
    out = back * (1 - wet) + drop * wet
    # light carried by the water: bright rim, clear heart
    core = lit * (.30 + 1.25 * smooth(.25, 1.3, sl))[..., None] + lit * hi * 1.4
    out = out + (core + halo * .22) * k
    return np.where(mask[..., None], out, img)
