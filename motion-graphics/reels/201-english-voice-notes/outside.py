"""Paints what lies outside the window: the same hill of roofs at night and at sunrise. Float pictures, linear light."""
import pathlib, sys
import cv2, numpy as np
W, H = 2400, 1600


def paint(out):
    rng = np.random.default_rng(12)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = yy / H
    night = np.stack([.010 + .030 * v, .020 + .042 * v, .055 + .060 * v], -1)
    glow = np.exp(-((xx - 1650) / 700) ** 2 - ((v - .62) / .16) ** 2)[..., None]
    night += glow * [.10, .055, .035]
    a = np.clip(v / .62, 0, 1)[..., None] ** 1.6
    dawn = (1 - a) * np.array([.10, .19, .46]) + a * np.array([1.55, .58, .22])
    dawn += np.exp(-((xx - 1330) / 520) ** 2 - ((v - .60) / .13) ** 2)[..., None] * [2.6, 1.05, .28]
    d = np.hypot(xx - 1330, (yy - .57 * H))
    dawn += (1 / (1 + np.exp(np.clip((d - 62) / 5, -50, 50))))[..., None] * np.array([34., 22., 11.])
    clouds = cv2.resize(rng.random((18, 9)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    clouds = np.clip(cv2.GaussianBlur(clouds, (0, 0), 30) * 2.2 - 1.0, 0, 1)[..., None] * np.clip(1.4 - v * 2.2, 0, 1)[..., None]
    dawn = dawn * (1 - .35 * clouds) + clouds * [.62, .20, .17]
    lights = np.zeros((H, W, 3), np.float32)
    cols = np.array([[1., .55, .18], [1., .66, .30], [1., .42, .12], [.55, .75, 1.], [1., .80, .55]])
    for layer in range(7):                                   # far to near
        k = layer / 6
        base = H * (.60 + .26 * k ** 1.2)
        x = -60.
        while x < W + 60:
            w = rng.uniform(70, 150) * (.55 + 1.5 * k); h = rng.uniform(40, 110) * (.6 + 1.5 * k)
            y0 = base - h + 26 * np.sin(x / 260 + layer)
            r = w * rng.uniform(.28, .45)
            body = np.array([[x, H], [x, y0], [x + w / 2, y0 - r], [x + w, y0], [x + w, H]], np.int32)
            if rng.random() < .3: body = np.array([[x, H], [x, y0], [x + w, y0], [x + w, H]], np.int32)
            shade = rng.uniform(.8, 1.2)
            n = np.array([.020, .026, .045]) * (1.25 - k) * shade + (1 - k) * np.array([.030, .024, .030])
            m = np.array([.10, .085, .10]) * shade * (1.1 - .75 * k) + (1 - k) ** 1.5 * np.array([.80, .30, .17])
            cv2.fillPoly(night, [body], n.tolist()); cv2.fillPoly(dawn, [body], m.tolist()); cv2.fillPoly(lights, [body], (0, 0, 0))
            if rng.random() < .6:
                cx = x + w * rng.uniform(.2, .7); cw = 9 + 10 * k
                q = (int(cx), int(y0 - r * .9)), (int(cx + cw), int(y0))
                cv2.rectangle(night, *q, n.tolist(), -1); cv2.rectangle(dawn, *q, m.tolist(), -1)
            s = 7 + 13 * k
            for wx in np.arange(x + s, x + w - s * 1.6, s * 2.3):
                for wy in np.arange(y0 + s, min(H, y0 + h * 1.4), s * 2.6):
                    if rng.random() < .20:
                        c = cols[rng.choice(5, p=[.3, .3, .15, .08, .17])] * rng.uniform(1.0, 6)
                        cv2.rectangle(lights, (int(wx), int(wy)), (int(wx + s), int(wy + s * 1.4)), c.tolist(), -1)
            x += w * rng.uniform(.8, 1.25)
    for _ in range(26):                                      # street lamps
        p = int(rng.uniform(0, W)), int(rng.uniform(.68, .95) * H)
        cv2.circle(lights, p, 9, (cols[2] * 26).tolist(), -1)
    night = night.astype(np.float32) + lights
    dawn = dawn.astype(np.float32) + lights * .12
    for n, im in (("night", night), ("dawn", dawn)):
        cv2.imwrite(str(out / f"outside_{n}.hdr"), cv2.GaussianBlur(im, (0, 0), 1.2)[..., ::-1].astype(np.float32))


if __name__ == "__main__":
    o = pathlib.Path(sys.argv[1]); o.mkdir(parents=True, exist_ok=True); paint(o)
