"""Developer step of film 203: lamps mixed, chat drawn through the lens onto every glass, bloom, grade.
usage: dev_b.py STATES FONTS OUT [frames a-b,c,...] [--png] [--part i/n]"""
import functools
import pathlib
import sys

import cv2
import numpy as np

import plan_b as B
import states_b as S
import ui_b as U

cv2.setNumThreads(1)
SRC, FONTS, OUT = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3])
U.setup(FONTS)
TABLE, STATES = S.table()
BOX = {s[0]: s[4] for s in STATES}
W0, H0 = 1080, 1920


@functools.lru_cache(maxsize=9)
def load(key):
    z = np.load(SRC / f"{key}.npz")
    return {k: (z[k] if k == "box" else z[k].astype(np.float32)) for k in z.files}


def lin(c):
    c = np.asarray(c, np.float32) / 255
    return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


LUT = lin(np.arange(256)).astype(np.float32)


# ---------------------------------------------------------------- light over time
def ramp(t, *k):
    """k = (time, value), ... eased between"""
    if t <= k[0][0]:
        return k[0][1]
    for (a, x), (b, y) in zip(k, k[1:]):
        if t < b:
            return x + (y - x) * B.ease((t - a) / (b - a))
    return k[-1][1]


def lamps(view, room, t):
    w = B.w
    if room == "dawn":
        die = ramp(t, (w(17) + .02, 1), (w(17) + .20, .30), (w(17) + .34, .55), (w(17) + .60, .0))
        if view in ("fall", "rug"):
            die = 0
        d = {"dawn": 1.15, "sky": .9, "fill": .9, "lamp": .95 * die, "screen": 40.0 if view == "fall" else 8.0}
        if view == "rug":                                                       # the sun finds the dead phone
            u = ramp(t, (B.T_LAND + .72, 0), (B.SHOTS[7][1], 1))
            d.update(dawn=np.array([1.15 + 1.6 * u, 1.15 + .35 * u, 1.15 - .55 * u]), fill=np.array([.9 + .9 * u, .9 + .2 * u, .9 - .4 * u]))
        return d
    if room == "gold":
        u = ramp(t, (B.SHOTS[10][1], .55), (B.SHOTS[10][1] + 1.0, 1))
        return {"gold": 2.6 * u, "goldsky": 1.8 * u, "sky": np.array([3.2, 1.7, .75]) * u, "fill": np.array([1.5, 1.05, .7]) * .9, "screen": 3.0}
    return {"sun": 1.0 + .06 * np.sin(t * 1.1), "day": 1.15, "back": 1.0, "sky": 1.0, "screen": 3.5, "row": 4.0}


EXPO = {"dawn": 2.5, "gold": 2.7, "office": 1.35, "flat": 1.3}
PANEL = {"dawn": 1.15, "gold": 1.35, "office": 1.45, "flat": 1.4}         # brightness of a white screen before the grade


# ---------------------------------------------------------------- lens
@functools.lru_cache(maxsize=64)
def disc(r10):
    r = r10 / 10
    n = int(np.ceil(r)) + 1
    y, x = np.mgrid[-n:n + 1, -n:n + 1]
    k = np.clip(r + .5 - np.hypot(x, y), 0, 1).astype(np.float32)
    return k / k.sum()


def blur(im, d):
    r = d / 2
    if r < .35:
        return im
    return cv2.filter2D(im, -1, disc(int(round(r * 10))), borderType=cv2.BORDER_CONSTANT)


def glass(pose):
    c, R = pose
    q = np.array([[-U.B.PW * 0 - .0353, .0771], [.0353, .0771], [.0353, -.0771], [-.0353, -.0771]])
    return np.array([c + R @ np.array([x, y, B.PT / 2 + .00012]) for x, y in q])


@functools.lru_cache(maxsize=4)
def round_mask(w, h):
    m = np.zeros((h * 2, w * 2), np.uint8)
    r = int(2 * w * .0080 / .0706)
    cv2.rectangle(m, (r, 0), (2 * w - r, 2 * h), 255, -1)
    cv2.rectangle(m, (0, r), (2 * w, 2 * h - r), 255, -1)
    for x in (r, 2 * w - r):
        for y in (r, 2 * h - r):
            cv2.circle(m, (x, y), r, 255, -1)
    return cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def polygon(p, W, H):
    """soft-edged mask of the outline round some points"""
    m = np.zeros((H, W), np.uint8)
    h = cv2.convexHull(((p - .5) * 16).round().astype(np.int32))
    cv2.fillConvexPoly(m, h, 255, cv2.LINE_AA, 4)
    return m.astype(np.float32) / 255


CALM = {"call": .12, "client": .6, "fall": .35}                       # polarising filter: how much of the reflections stays on the glass


def draw_panel(img, cam, posef, t, ui, gain, W, H, moving):
    """adds the shining picture; returns nothing if the glass looks away"""
    at = np.array(cam["at"], float)
    n = 32 if "fall_pose" in getattr(posef, "__name__", "") else 12
    times = [t] if not moving else [t + (k / (n - 1) - .5) * .32 / B.FPS for k in range(n)]
    k0 = W / W0
    src = None
    acc = None
    for tt in times:
        pose = posef(tt)
        G = glass(pose)
        if np.dot(pose[1][:, 2], at - pose[0]) <= .001:
            continue
        p, d = B.project(cam, G)
        if d.min() < .02:
            continue
        p = p * k0
        ww = max(np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[2] - p[3]))
        hh = max(np.linalg.norm(p[3] - p[0]), np.linalg.norm(p[2] - p[1]))
        if src is None:
            sw = int(np.clip(ww * 1.15, 24, U.W))
            sh = int(np.clip(hh * 1.15, 24, U.H))
            a = cv2.resize(LUT[ui] * round_mask(U.W, U.H)[..., None], (sw, sh), interpolation=cv2.INTER_AREA)
            a = cv2.copyMakeBorder(a, 2, 2, 2, 2, cv2.BORDER_CONSTANT)
            src = np.array([[2, 2], [sw + 2, 2], [sw + 2, sh + 2], [2, sh + 2]], np.float32) - .5
            acc = np.zeros((H, W, 3), np.float32)
            blurs = B.coc(cam, d, H)
            pd = p
        M = cv2.getPerspectiveTransform(src, (p - .5).astype(np.float32))
        acc += cv2.warpPerspective(a, M, (W, H), flags=cv2.INTER_LINEAR if moving else cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    if acc is None:
        return
    acc = np.maximum(acc, 0) / len(times)
    lo, hi = float(blurs.min()), float(blurs.max())
    # the focus plane may cut through the glass, then the smallest blur is zero
    at_, R_, _ = B.matrices(cam)
    s = float(((np.array(cam["focus"]) - at_) @ R_.T)[2])
    x0, y0 = np.maximum(np.floor(pd.min(0) - hi - 40), 0).astype(int)
    x1, y1 = np.ceil(pd.max(0) + hi + 40).astype(int)
    x1, y1 = min(x1, W), min(y1, H)
    if x1 <= x0 or y1 <= y0:
        return
    roi = acc[y0:y1, x0:x1]
    if hi < .8:
        img[y0:y1, x0:x1] += roi * gain
        return
    # blur diameter for every pixel from the plane of the glass
    c, R = posef(t)
    f = B.matrices(cam, W, H)[2]
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    ray = np.stack([(xx + .5 - W / 2) / f, (yy + .5 - H / 2) / f, np.ones_like(xx)], -1)
    n = R_ @ R[:, 2]
    q = R_ @ (c + R[:, 2] * B.PT / 2 - at_)
    z = float(n @ q) / np.minimum(ray @ n.astype(np.float32), -1e-4) if n @ q < 0 else float(n @ q) / np.maximum(ray @ n.astype(np.float32), 1e-4)
    z = np.clip(z, .02, 5)
    F = .012 / np.tan(np.radians(cam["fov"]) / 2)
    cc = np.clip(F * F / cam["stop"] / (s - F) * np.abs(z - s) / z / .024 * H, 0, hi * 1.15 + 1).astype(np.float32)
    lv = [0.] + [v for v in (1.2, 2.2, 3.6, 5.5, 8, 11.5, 16, 22, 30, 41, 56, 76, 100) if v < hi * 1.15 + 1]
    lv.append(max(lv[-1] * 1.35, 1.2))
    out = np.zeros_like(roi)
    for i, v in enumerate(lv):
        a_ = np.clip((cc - lv[i - 1]) / (v - lv[i - 1]), 0, 1) if i else np.ones_like(cc)
        b_ = np.clip((lv[i + 1] - cc) / (lv[i + 1] - v), 0, 1) if i + 1 < len(lv) else np.ones_like(cc)
        k = np.minimum(a_, b_)
        if k.max() > 0:
            out += blur(roi, v) * k[..., None]
    img[y0:y1, x0:x1] += out * gain


# ---------------------------------------------------------------- plates
def mix(P, L):
    out = None
    for g, a in P.items():
        if g in ("z", "box"):
            continue
        v = L.get(g, 0)
        x = a * np.asarray(v, np.float32)
        out = x if out is None else out + x
    return out


def reproject(P, src_cam, dst_cam, W, H):
    """a traced picture seen from a camera close by, moved by its depth"""
    f1, f2 = B.matrices(src_cam, W, H), B.matrices(dst_cam, W, H)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    z = np.minimum(P["z"], 20)
    rx, ry = (xx + .5 - W / 2) / f2[2], (yy + .5 - H / 2) / f2[2]
    A = f1[1] @ f2[1].T
    o = f1[1] @ (f2[0] - f1[0])
    mx, my = xx.copy(), yy.copy()
    for _ in range(6):
        d = cv2.remap(z, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        q = [(A[i, 0] * rx + A[i, 1] * ry + A[i, 2]) * d + o[i] for i in range(3)]
        mx, my = (W / 2 + f1[2] * q[0] / q[2] - .5).astype(np.float32), (H / 2 + f1[2] * q[1] / q[2] - .5).astype(np.float32)
    return mx, my


# ---------------------------------------------------------------- film
AGX_IN = np.array([[.842479062253094, .0784335999999992, .0792237451477643], [.0423282422610123, .878468636469772, .0791661274605434], [.0423756549057051, .0784336, .879142973793104]], np.float32)
AGX_OUT = np.linalg.inv(AGX_IN).astype(np.float32)


def tone(x, look):
    x = np.maximum(x, 0) @ AGX_IN.T
    x = np.clip((np.log2(np.maximum(x, 1e-10)) + 12.47393) / 16.5, 0, 1)
    x2 = x * x
    x4 = x2 * x2
    y = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232
    y = np.maximum(y, 0)
    y = y ** look.get("power", 1.18) * np.array(look.get("slope", (1, 1, 1)), np.float32)
    lum = (y @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    y = lum + look.get("sat", 1.32) * (y - lum)
    y = np.maximum(y @ AGX_OUT.T, 0) ** 2.2                    # linear display light
    return np.clip(np.where(y < .0031308, y * 12.92, 1.055 * np.maximum(y, 1e-9) ** (1 / 2.4) - .055), 0, 1)


LOOK = {"dawn": {"power": 1.32, "slope": (1.08, 1.09, 1.12), "sat": 1.30}, "gold": {"power": 1.34, "slope": (1.11, 1.08, 1.03), "sat": 1.28},
        "office": {"power": 1.42, "slope": (1.13, 1.115, 1.09), "sat": 1.26}, "flat": {"power": 1.42, "slope": (1.13, 1.115, 1.09), "sat": 1.26}}


def wobble(t, k):
    """a hand on the camera: tiny, slow, different in every shot"""
    a = 17.3 * k
    return np.array([np.sin(1.9 * t + a) + .6 * np.sin(3.7 * t + 2 * a), np.sin(2.3 * t + 1.7 * a) + .5 * np.sin(4.3 * t + a)]) * 2.2


ENDS = [s[1] for s in B.SHOTS[1:]] + [B.DUR]
PUSH = {"hook": .045, "sender": .06, "side": .03, "over": .03, "client": .07, "rug": .05, "main": -.04, "ticks": .05, "morning": .05, "again": .04, "call": .06, "brand": .05, "offer": .015, "end": .09, "row": 0, "fall": 0}
THUD = [(B.w(9), 10), (B.w(10), 7), (B.w(11), 14), (B.w(12), 7), (B.w(14), 7), (B.T_LAND, 26), (B.w(36), 6), (B.w(37), 9), (B.w(43), 6)]


DRAFT = '--draft' in sys.argv


def view_(k):
    return B.SHOTS[k][0]


def frame(i):
    t = i / B.FPS
    k, base, own = TABLE[i]
    if DRAFT and own and view_(k) != 'row' and not (SRC / f'{own}.npz').exists():
        own = None
    view, t0, room = B.SHOTS[k]
    ps = B.poses(room, t)
    cam = B.camera(view, t, ps)
    L = lamps(view, room, t)
    P = load(base)
    H, W = P["z"].shape
    uis = {}
    for n in ps:
        ui, lit = U.draw(view, n, t)
        uis[n] = (ui, lit)
    if view in S.SUNNY and (SRC / f"{view}~1.npz").exists():
        # the shadows of the leaves wander between three traced positions
        q = (1 - np.cos(t * 1.7 + k)) / 2 * (S.LEAVES - 1)
        P = dict(P)
        sun = [P["sun"]] + [load(f"{view}~{j}")["sun"] for j in range(1, S.LEAVES)]
        j = min(int(q), S.LEAVES - 2)
        P["sun"] = sun[j] * (1 - (q - j)) + sun[j + 1] * (q - j)
    main = "phone" if "phone" in ps else "hero"
    if view != "row":
        ui, lit = uis[main]
        L["screen"] = L.get("screen", 1) * lit * LUT[ui[::16, ::16]].mean((0, 1))
    if "row" in L:
        L["row"] = L["row"] * sum(l * LUT[u[::16, ::16]].mean((0, 1)) for n, (u, l) in uis.items() if n != "hero") / 4
        if view == "row":
            L["screen"] = 0
    if view == "row":
        c1 = B.camera(view, int(base[4:]) / B.FPS, ps)
        img = 0
        a, b = int(base[4:]), int(own[4:])
        q = min(max((min(i, b) - a) / max(1, b - a), 0), 1)
        for key, wt in ((base, 1 - q), (own, q)):
            if wt < 1e-6:
                continue
            Q = load(key)
            m = mix(Q, L)
            c1 = B.camera(view, int(key[4:]) / B.FPS, ps)
            if int(key[4:]) != i and i < b:
                mx, my = reproject(Q, c1, cam, W, H)
                m = cv2.remap(m, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
            img = img + wt * m
    else:
        img = mix(P, L)
        if own:
            Q = load(own)
            b_ = BOX[own]                                                     # Blender rounds the border down, counted from the lower left
            x, y = int(np.floor(np.float32(b_[0]) * W)), H - int(np.floor(np.float32(1 - b_[1]) * H))
            m = mix(Q, L)
            h, w_ = m.shape[:2]
            fe = np.ones((h, w_), np.float32)
            r = max(4, int(.03 * W))
            for e in range(r):
                v = (e + .5) / r
                if y > 0:
                    fe[e] = np.minimum(fe[e], v)
                if y + h < H:
                    fe[h - 1 - e] = np.minimum(fe[h - 1 - e], v)
                if x > 0:
                    fe[:, e] = np.minimum(fe[:, e], v)
                if x + w_ < W:
                    fe[:, w_ - 1 - e] = np.minimum(fe[:, w_ - 1 - e], v)
            fe = fe[..., None]
            img[y:y + h, x:x + w_] = img[y:y + h, x:x + w_] * (1 - fe) + m * fe
    img = np.maximum(img, 0) * EXPO[room] * (2.3 if view == 'fall' else 1)
    if view in CALM and np.dot(ps["phone"][1][:, 2], np.array(cam["at"]) - ps["phone"][0]) > .004:
        q, _ = B.project(cam, glass(ps["phone"]))
        m = cv2.GaussianBlur(polygon(q * W / W0, W, H), (0, 0), (5 if view == "fall" else 2.5) * W / W0)[..., None]
        img *= 1 - m * (1 - CALM[view])
    order = sorted(ps, key=lambda n: -np.linalg.norm(ps[n][0] - np.array(cam["at"])))
    for n in order:
        ui, lit = uis[n]
        if n == "hero" and view == "row" or lit <= 0:
            continue
        gone = bool(own) or view == "fall"
        if room == "office" and n != "hero":                                   # the phone in front hides them
            hold = np.zeros_like(img)
            draw_panel(hold, cam, lambda tt, n=n: B.poses(room, tt)[n], t, ui, PANEL[room] * lit, W, H, False)
            a = np.linspace(0, 2 * np.pi, 64, endpoint=False)
            sx, sy = np.sign(np.cos(a)), np.sign(np.sin(a))
            ring = np.stack([sx * (B.PW / 2 - .0105) + .0105 * np.cos(a), sy * (B.PH / 2 - .0105) + .0105 * np.sin(a)], 1)
            c0, R0 = ps["hero"]
            q, d = B.project(cam, np.concatenate([c0 + np.c_[ring, np.full(64, z)] @ R0.T for z in (-B.PT / 2, B.PT / 2)]))
            cover = polygon(q * W / W0, W, H)
            img += hold * (1 - cv2.GaussianBlur(cover, (0, 0), max(.6, W / W0 * 1.2)))[..., None]
        else:
            def at_pose(tt, n=n):
                return B.poses(room, tt)[n]
            if view == "fall":
                at_pose.__name__ = "fall_pose"
            draw_panel(img, cam, at_pose, t, ui, PANEL[room] * lit, W, H, gone)
    # light that spreads in the glass of the lens
    s = W / W0
    small = cv2.resize(img, (max(2, W // 4), max(2, H // 4)), interpolation=cv2.INTER_AREA)
    hot = np.minimum(np.maximum(small - .35, 0), 4)
    b = .55 * cv2.GaussianBlur(hot, (0, 0), 5 * s) + .30 * cv2.GaussianBlur(hot, (0, 0), 17 * s) + .15 * cv2.GaussianBlur(hot, (0, 0), 50 * s)
    img = img + .16 * cv2.resize(b, (W, H), interpolation=cv2.INTER_LINEAR)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    img *= (1 - .30 * np.clip(((xx / W - .5) ** 2 * 1.2 + (yy / H - .5) ** 2 * 1.1) * 2, 0, 1))[..., None]
    if room == "flat" or room == "office":
        img[..., :] = img
    # hand, slow push, thud
    u = (t - t0) / (ENDS[k] - t0)
    z = 1.018 + (PUSH[view] * u if PUSH[view] >= 0 else -PUSH[view] * (1 - u))
    dx, dy = wobble(t, k) * s
    dy += 12 * s if view == "offer" else 0
    for tt, a in THUD:
        if 0 <= t - tt < .4 and t0 <= tt + .001:
            e = np.exp(-(t - tt) * 13) * a * s
            dy += e * np.cos((t - tt) * 62)
            dx += .4 * e * np.sin((t - tt) * 75)
            z += abs(e) / H
    fx, fy = B.project(cam, np.array(cam["focus"]))[0][0] * s
    M = np.array([[z, 0, fx * (1 - z) + dx], [0, z, fy * (1 - z) + dy]], np.float32)
    img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    img = tone(img, LOOK[room])
    rnd = np.random.default_rng(i)
    g = cv2.GaussianBlur(rnd.standard_normal((H, W)).astype(np.float32), (0, 0), .7 * max(s, .5))
    lum = img.mean(-1)
    img = img + (g * (.012 * (1 - lum) + .004) * min(1.5, .4 + s))[..., None] * np.array([1, .96, 1.05], np.float32)
    return (np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    fr = range(S.frames())
    args = [a for a in sys.argv[4:] if a != '--draft']
    part = (0, 1)
    if "--part" in args:
        j = args.index("--part")
        part = tuple(int(v) for v in args[j + 1].split("/"))
        del args[j:j + 2]
    if args:
        fr = []
        for a in args[0].split(","):
            q = [int(v) for v in a.split("-")]
            fr += range(q[0], q[-1] + 1)
    for i in fr:
        if (i // 12) % part[1] != part[0]:
            continue
        dst = OUT / f"f{i:04d}.jpg"
        if dst.exists() and not args:
            continue
        cv2.imwrite(str(dst), frame(i)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 97, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
