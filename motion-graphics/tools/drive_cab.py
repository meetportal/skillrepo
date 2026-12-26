"""The view from inside the van: the live street outside, rain and wipers on the glass, the path traced interior of
drive_dash.py lit by the lamps that really pass, and a live map on its screen. Used by shots with a "dash" entry:
{"title": word on the screen, "speed": [[t, 0..1]] needle, "interior": gain, "wiper": seconds per stroke, "drops": 0..1}"""
import functools
import json
import math

import cv2
import moderngl
import numpy as np

import drive_core as dc
import drive_gl as gl
from drive_paint import font
from PIL import Image, ImageDraw

DIR = gl.ROOT / "out/drive/dash"
PACK = gl.ROOT / "skills/motion-gps-reroute/dash"
LIGHT = ["sky", "front", "lamp0", "lamp1", "lamp2", "lamp3", "lamp4", "lamp5", "screen", "gauge", "screen_gloss"]
OX, OY = 54, 96
EYE_Y = 1.0        # the eye sits this far ahead of the middle of the van


def ready():
    return (DIR / "alpha.npy").exists() or (PACK / "sky.webp").exists()


def pack():
    """plates as small pictures (square root coded, gain in pack.json) so that they can live in the repo"""
    PACK.mkdir(parents=True, exist_ok=True)
    g = {}
    for n in LIGHT:
        a = np.load(DIR / f"{n}.npy").astype("f4")
        g[n] = float(np.percentile(a, 99.97)) or 1.0
        v = np.sqrt(np.clip(a / g[n], 0, 1)) * 255
        cv2.imwrite(str(PACK / f"{n}.webp"), cv2.resize(v[..., ::-1], (891, 1584), interpolation=cv2.INTER_AREA).round().astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 92])
    for n in ("alpha", "screen_mask", "gauge_mask"):
        cv2.imwrite(str(PACK / f"{n}.webp"), (np.load(DIR / f"{n}.npy") * 255).round().astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 101])
    for n in ("screen_uv", "gauge_uv"):        # exact from a coarse grid
        a = np.nan_to_num(np.load(DIR / f"{n}.npy").astype("f4"), nan=-1)
        np.savez_compressed(PACK / f"{n}.npz", a=(np.clip(a, 0, 1) * 65535).astype("u2")[::4, ::4])
    m = json.loads((DIR / "meta.json").read_text())
    m["pack_gain"] = g
    (PACK / "meta.json").write_text(json.dumps(m, indent=1))


@functools.lru_cache(1)
def plates():
    p = {}
    if (DIR / "alpha.npy").exists():
        for n in LIGHT + ["alpha", "screen_mask", "gauge_mask", "screen_uv", "gauge_uv"]:
            f = DIR / f"{n}.npy"
            p[n] = np.minimum(np.nan_to_num(np.load(f).astype("f4"), nan=-1), 4) if f.exists() else np.zeros((2112, 1188, 3), "f4")
        p["meta"] = json.loads((DIR / "meta.json").read_text())
        return p
    m = p["meta"] = json.loads((PACK / "meta.json").read_text())
    for n in LIGHT:
        a = cv2.resize(cv2.imread(str(PACK / f"{n}.webp"))[..., ::-1].astype("f4") / 255, (1188, 2112), interpolation=cv2.INTER_CUBIC)
        p[n] = np.maximum(a, 0) ** 2 * m["pack_gain"][n]
    for n in ("alpha", "screen_mask", "gauge_mask"):
        p[n] = cv2.imread(str(PACK / f"{n}.webp"), 0).astype("f4") / 255
    y, x = np.mgrid[0:2112, 0:1188].astype("f4")
    for n in ("screen_uv", "gauge_uv"):
        a = np.load(PACK / f"{n}.npz")["a"].astype("f4") / 65535
        p[n] = cv2.remap(a, x / 4, y / 4, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return p


def live_map(st, t, w=1000, h=576):
    """the world drawn as a map from behind and above the vehicle, heading up"""
    G, s = st.G, st.shot
    if not hasattr(G, "f_map"):
        G.t_map = G.ctx.texture((w, h), 4, dtype="f2")
        G.f_map = G.ctx.framebuffer([G.t_map], G.ctx.depth_renderbuffer((w, h)))
    m, v, _, _ = st.actors[s["camera"]["on"]].frame(t)
    f = gl.norm(np.r_[m[:2, 1], 0])
    p = m[:3, 3]
    d = s["dash"]
    eye, to = p - f * d.get("back", 62) + [0, 0, d.get("high", 84)], p + f * 34
    out = np.zeros((h, w, 3), "f4")
    pm = G.pm["main"]
    n = 4
    keep = pm["uMap"].value, pm["uMapFrom"].value
    G.u(pm, uMap=1.0, uMapFrom=-1.0, uCurl0=(0, 0, 0, 0), uCam=tuple(eye), uFog=(0, 1, 0, 0), uLampGlow=0.0)
    for i in range(n):
        vm, *_ = gl.look_mat(eye, to)
        vp = gl.persp(40, w / h, 5, 1200, (gl.halton(i + 1, 2) - .5) * 2 / w, (gl.halton(i + 1, 3) - .5) * 2 / h) @ vm
        G.f_map.use()
        G.f_map.clear(.004, .010, .030)
        pm["uAlpha"].value = (i + .5) / n
        G.draw("main", vp, [{"mesh": "world"}, {"mesh": "land"}], far=(p, 420.0))
        G.draw_routes(vp, G.f_map)
        out += np.frombuffer(G.f_map.read(components=3, dtype="f4"), "f4").reshape(h, w, 3)[::-1] / n
    G.u(pm, uMap=keep[0], uMapFrom=keep[1])
    q = vp @ np.r_[p, 1]
    px, py = (q[0] / q[3] * .5 + .5) * w, (.5 - q[1] / q[3] * .5) * h
    return ui(out, px, py, d.get("title", "INBOX"))


def ui(a, px, py, title):
    """puck and header in the screen's own style"""
    h, w = a.shape[:2]
    k = 2
    im = Image.new("RGBA", (w * k, h * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    s = 36 * k
    x, y = px * k, py * k
    d.ellipse([x - s * 1.25, y - s * 1.25, x + s * 1.25, y + s * 1.25], fill=(30, 110, 255, 90))
    d.polygon([(x, y - s), (x + s * .72, y + s * .75), (x, y + s * .38), (x - s * .72, y + s * .75)], fill=(255, 255, 255, 255))
    bh = 150 * k
    d.rounded_rectangle([22 * k, 20 * k, (w - 22) * k, 20 * k + bh], 26 * k, fill=(14, 60, 200, 245))
    f = font("overpass-800", 128 * k)
    d.text((w * k * .56, 20 * k + bh * .54), title, font=f, fill=(255, 255, 255, 255), anchor="mm", spacing=4)
    ax, ay, r = 118 * k, 20 * k + bh / 2, 50 * k
    d.polygon([(ax, ay - r), (ax + r * .85, ay), (ax + r * .32, ay), (ax + r * .32, ay + r), (ax - r * .32, ay + r), (ax - r * .32, ay), (ax - r * .85, ay)], fill=(255, 255, 255, 255))
    o = np.asarray(im.resize((w, h), Image.LANCZOS)).astype("f4") / 255
    al = o[..., 3:]
    return a * (1 - al) + o[..., :3] ** 2.2 * al * .85


@functools.lru_cache(4)
def drops(n, seed=5):
    r = np.random.default_rng(seed)
    y = r.uniform(0, 1080, n)
    return np.c_[r.uniform(0, 1188, n), y, 2.2 + 8.5 * r.uniform(size=n) ** 3.2, r.uniform(size=n), r.uniform(size=n)]


def wiper(t, T):
    """angle of both blades, 0 lying left to 1 upright and back"""
    x = (t / T) % 2
    x = x if x < 1 else 2 - x
    return (1 - math.cos(math.pi * x)) / 2


def glass(out, t, d):
    """drops on the windscreen: tiny lenses, wiped away and born again"""
    h, w = out.shape[:2]
    T = d.get("wiper", 1.1)
    D = drops(int(1500 * d.get("drops", 1)))
    dx, dy, hi = np.zeros((h, w), "f4"), np.zeros((h, w), "f4"), np.zeros((h, w), "f4")
    for x, y, r, a, b in D:
        # last time a blade ran over this place: once per stroke at a phase given by its angle
        ph = np.clip((x / w * 1.0 + (1 - y / 1080) * .15) % 1, .02, .98)
        ph = math.acos(1 - 2 * ph) / math.pi
        k = math.floor(t / T)
        last = max((j + (ph if j % 2 == 0 else 1 - ph)) * T for j in (k - 2, k - 1, k) if (j + (ph if j % 2 == 0 else 1 - ph)) * T <= t)
        age = t - last
        if age < a * T * 1.1:
            continue
        r = r * min((age - a * T * 1.1) * 14 + .4, 1)
        R = int(r * 1.6 + 2)
        x0, y0 = int(x), int(y)
        if x0 < R or y0 < R or x0 >= w - R - 1 or y0 >= h - R - 1:
            continue
        yy, xx = np.mgrid[-R:R + 1, -R:R + 1].astype("f4")
        xx, yy = xx - (x - x0), (yy - (y - y0)) / 1.15
        q = np.sqrt(xx ** 2 + yy ** 2) / r
        m = np.clip((1 - q) * r * .8, 0, 1)
        sl = (slice(y0 - R, y0 + R + 1), slice(x0 - R, x0 + R + 1))
        dx[sl] += -xx * m * 9 * q
        dy[sl] += -yy * m * 9 * q
        hi[sl] += m * np.clip(1 - np.hypot(xx / r + .35, yy / r + .45) * 3.4, 0, 1) * .10
    y, x = np.mgrid[0:h, 0:w].astype("f4")
    o = cv2.remap(out, x + dx, y + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    o += hi[..., None] * out[:900].mean((0, 1)) * 14
    # blades, blurred by their own speed
    cov = np.zeros((h, w), "f4")
    for j in range(8):
        a = wiper(t + (j / 8 - .5) / 60, T)
        im = np.zeros((h, w), "u1")
        for px, L in ((90, 760), (720, 640)):
            an = math.radians(172 - a * 108)
            p0, p1 = (px, 1190), (px + math.cos(an) * L * 1.15, 1190 - math.sin(an) * L * 1.15)
            q0 = (px + math.cos(an) * L * .28, 1190 - math.sin(an) * L * .28)
            cv2.line(im, (int(p0[0] * 8), int(p0[1] * 8)), (int(p1[0] * 8), int(p1[1] * 8)), 255, 9, cv2.LINE_AA, 3)
            cv2.line(im, (int(q0[0] * 8), int(q0[1] * 8)), (int(p1[0] * 8), int(p1[1] * 8)), 255, 14, cv2.LINE_AA, 3)
        cov += im.astype("f4") / 255 / 8
    cov = cv2.GaussianBlur(cov, (0, 0), 2.2)[..., None]
    return o * (1 - cov * .96)


def compose(st, t):
    P, s = plates(), st.shot
    d = s["dash"]
    hdr, _ = st.render(t)
    L = st.L
    if st.G.w != 1080:
        hdr = cv2.resize(hdr, (1080, 1920), interpolation=cv2.INTER_LINEAR)
    out = cv2.copyMakeBorder(hdr, OY, OY, OX, OX, cv2.BORDER_REFLECT)
    out = cv2.GaussianBlur(out, (0, 0), 1.3)
    if L["rain"] > .02 or d.get("drops"):
        out = glass(out, t + s["t0"], d)
    nav = live_map(st, t)
    A = st.actors[s["camera"]["on"]]
    m, v, _, _ = A.frame(t)
    k = d.get("interior", 1.0)
    rel = (st.lp - m[:3, 3]) @ m[:3, :3] - [0, EYE_Y, 0]
    w = np.zeros((6, 3))
    ys = [19, 11, 6.5, 3.6, 1.5, -.7]
    gain = float(dc.key(s.get("lamps", 1), t)) * L["lamps"]
    for p, c in zip(rel, st.lc):
        if -3 < p[1] < 27 and abs(p[0]) < 11:
            c = c / 80 * gain * (1.0 if abs(p[0]) < 9 else .4)
            y = float(np.clip(p[1], -.7, 19))
            i = max(j for j in range(6) if ys[j] >= y - 1e-6)
            f = np.clip((27 - p[1]) / 8, 0, 1) * np.clip((p[1] + 3) / 2.3, 0, 1)
            if i == 5:
                w[5] += c * f
            else:
                x = (ys[i] - y) / (ys[i] - ys[i + 1])
                w[i] += c * f * (1 - x)
                w[i + 1] += c * f * x
    sky = np.array(st.G.pm["main"]["uSkyAvg"].value) * d.get("sky", 9.0 if L["sun"][0] < .5 and L["win"] > .05 else 3.5)
    scr = nav.mean((0, 1))
    scr = scr * .55 + scr.mean() * .45
    c = P["sky"] * (sky * k).astype("f4") + P["screen"] * (scr * 2.2 * k).astype("f4") + P["gauge"] * np.float32([.75, .85, 1.0]) * k
    c = c + P["front"] * (np.array(dc.key(d.get("front", [0, 0, 0]), t), float) * k).astype("f4")
    for i in range(6):
        if w[i].max() > .003:
            c = c + P[f"lamp{i}"] * (w[i] * [2.6, 2.2, 1.5, 1.1, 1.1, 1.1][i] * k).astype("f4")
    uv = P["screen_uv"]
    q = cv2.remap(nav.astype("f4"), np.clip(uv[..., 0], 0, 1) * (nav.shape[1] - 1), np.clip(uv[..., 1], 0, 1) * (nav.shape[0] - 1), cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
    c = c + P["screen_mask"][..., None] * q * d.get("screen", 1.5) + P["screen_gloss"] * (sky * 1.0).astype("f4")
    # needle
    g = (P["gauge_uv"] - .5) * 2
    sp = float(dc.key(d.get("speed", .7), t)) + dc.wobble(t, 4, 3) * .008
    a = math.radians(225 - 270 * sp)
    u, z = g[..., 0] * math.cos(a) - g[..., 1] * math.sin(a), g[..., 0] * math.sin(a) + g[..., 1] * math.cos(a)
    nd = np.clip((.030 - .014 * u - np.abs(z)) / .014 + .5, 0, 1) * (u > .10) * (u < .82) * P["gauge_mask"]
    c = c * (1 - nd[..., None]) + nd[..., None] * np.float32([2.4, .22, .05])
    c = c + (1 - P["alpha"][..., None]) * out
    # the cab shakes a little against the picture
    sh = min(v / 15, 1.4) * d.get("shake", 1.0)
    M = np.float32([[1, 0, -OX + dc.wobble(t, 2, 2.3) * 5 * sh], [0, 1, -OY + dc.wobble(t, 8, 3.7) * 6 * sh]])
    return cv2.warpAffine(c.astype("f4"), M, (1080, 1920), flags=cv2.INTER_CUBIC)


if __name__ == "__main__":
    pack()
