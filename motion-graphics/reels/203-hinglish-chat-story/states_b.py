"""Which pictures Blender has to make, and which of them every film frame uses."""
import numpy as np

import plan_b as B

STEP = 1                                     # every frame of the dolly is traced: moving pictures by depth (3) leaves ghosts round the phones
SUNNY = {v: "" for v in ("main", "ticks", "brand", "offer", "end")}
LEAVES = 3                                   # leaf shadow pictures per sunny view


def frames():
    return int(round(B.DUR * B.FPS))


def corners(pose, grow=1.0):
    c, R = pose
    p = np.array([[x * B.PW / 2, y * B.PH / 2, z * B.PT / 2] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * grow
    return c + p @ R.T


def bounds(cam, ps, pad=.07):
    q = np.concatenate([B.project(cam, corners(p))[0] for p in ps]) / [1080, 1920]
    a, b = q.min(0), q.max(0)
    x0, y0, x1, y1 = a[0] - pad, a[1] - pad * .45, b[0] + pad, b[1] + pad * .8
    return tuple(float(np.clip(v, 0, 1)) for v in (x0, y0, x1, y1))


def same(p, q):
    return all(np.abs(p[n][0] - q[n][0]).max() < 2e-5 and np.abs(p[n][1] - q[n][1]).max() < 3e-4 for n in p)


def table():
    """for each film frame: (shot, base key, own key or None); and all states"""
    out, st, seen, still = [], [], set(), []

    def add(key, view, t, blur, box, room):
        if key not in seen:
            seen.add(key)
            st.append((key, view, t, blur, box, room))
    ends = [s[1] for s in B.SHOTS[1:]] + [B.DUR]
    for i in range(frames()):
        t = i / B.FPS
        k, (view, t0, room) = B.shot_at(t)
        if view == "row":
            n0, n1 = int(np.ceil(t0 * B.FPS - 1e-6)), int(np.ceil(B.PATH[1] * B.FPS))
            a = min(i, n1)
            lo = n0 + (a - n0) // STEP * STEP
            hi = min(lo + STEP, n1)
            for q in (lo, hi):
                add(f"row_{q:04d}", view, q / B.FPS, False, None, room)
            out.append((k, f"row_{lo:04d}", f"row_{hi:04d}"))
            continue
        te = int(np.ceil(ends[k] * B.FPS - 1e-6)) / B.FPS - 1 / B.FPS
        rest = B.poses(room, te)                                     # the picture everything else is laid on: where it ends
        now = B.poses(room, t)
        if view == "fall":
            q = B.poses(room, B.T_TIP)
            if t < B.T_TIP:
                add("fall_base", view, B.T_TIP - .001, False, None, room)
                out.append((k, "fall_base", None))
            else:
                add(f"fall_{i:04d}", view, t, True, None, room)
                out.append((k, f"fall_{i:04d}", None))
            continue
        add(view, view, te, False, None, room)
        if same(rest, now):
            out.append((k, view, None))
        else:
            n = "phone"
            twin = next((q for q in still if q[0] == k and same(q[1], now)), None)
            if twin:                                                 # it stands still between two buzzes
                out.append((k, view, twin[2]))
                continue
            still.append((k, now, f"{view}_{i:04d}"))
            add(f"{view}_{i:04d}", view, t, True, bounds(B.camera(view, t, now), [rest[n], now[n]]), room)
            out.append((k, view, f"{view}_{i:04d}"))
    for view, room in SUNNY.items():                                 # the same picture with the branches moved, sun only
        s = next(s for s in st if s[0] == view)
        for j in range(1, LEAVES):
            st.append((f"{view}~{j}",) + s[1:])
    return out, st


def states(room, views=()):
    if views and views[0] == "+rest":
        return [s[:5] for s in table()[1] if s[5] == room and ("_" not in s[0] or s[0] in ("row_0359", "row_0398", "row_0410", "row_0413", "row_0422") or s[0].startswith("fall") and int(s[0][5:] if s[0][5:].isdigit() else 0) % 6 == 0)]
    return [s[:5] for s in table()[1] if s[5] == room and (not views or s[1] in views)]


if __name__ == "__main__":
    import collections
    o, st = table()
    print(len(o), "frames,", len(st), "states")
    print(collections.Counter(s[1] for s in st))
