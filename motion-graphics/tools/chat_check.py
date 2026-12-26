"""Judges the plan of a chat-story before anything is traced: shots, views, sizes and places of words, digits, timing against the voice.
python tools/chat_check.py <id>; every line with !! is a problem to solve, not advice."""
import math
import pathlib
import re
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import chat_core as cc  # noqa: E402
import chat_ui as ui  # noqa: E402

SAFE = (70, 270, 1010, 1300)
bad = []


def say(ok, text):
    print(("   " if ok else "!! ") + text)
    if not ok:
        bad.append(text)


def on_screen(s, sh, t):
    """every readable text at a moment: (text, letter size in pixels, box in the frame, seconds since it came)"""
    cam, room, out = cc.shot_cam(s, sh, t), s["views"][sh["view"]]["room"], []
    for n, p in s["phones"].items():
        if p["room"] != room or "chat" not in p:
            continue
        m = cc.phone_matrix(p, t)
        if (cam.pos - m[:3, 3]) @ m[:3, 2] <= 0:
            continue
        ch = s["chats"][ui.chat_of(s, p, t)]
        items, _ = ui.state(s, ch, t)
        h = cam.screen_h(m)
        pr = lambda q: (lambda r: r[:2] / r[2])(h @ [*q, 1.0])  # noqa: B023, E731
        for i in items:
            if i["k"] != "text" or i["x"] < 0.6 or i["gone"] > 0.5 or i["y"] + i["h"] < ch.get("head", 96) + 20:
                continue
            x = ui.UW - ui.SIDE - i["w"] if i["e"].get("from") == ch.get("me", "me") else ui.SIDE
            x = (ui.UW - i["w"]) / 2 if i["e"].get("align") == "center" else x
            c = np.array([pr((a, b)) for a, b in ((x + i["px"], i["y"]), (x + i["w"] - i["px"], i["y"]), (x + i["w"] - i["px"], i["y"] + i["h"]), (x + i["px"], i["y"] + i["h"]))])
            mid = (x + i["w"] / 2, i["y"] + i["h"] / 2)
            size = i["fs"] * math.sqrt(abs(np.linalg.det(np.stack([pr((mid[0] + 1, mid[1])) - pr(mid), pr((mid[0], mid[1] + 1)) - pr(mid)]))))
            if any((h @ [*q, 1.0])[2] * h[2, 2] <= 0 or cam.view(cc.glass(p, *q, 0, t))[2] > -0.01 for q in ((x, i["y"]), (x + i["w"], i["y"]), (x, i["y"] + i["h"]), (x + i["w"], i["y"] + i["h"]))):
                continue
            out.append((i["e"]["text"].replace("\n", " "), size, (*c.min(0), *c.max(0)), t - i["a"]))
    for n, a in cc.expand(s).items():
        if a["room"] == room and a["prop"] == "slab" and a.get("text"):
            if "from" in a and t < cc.when(s, a["from"]):
                continue
            w, hh, d = a["size"]
            m = cc.pose_matrix(s, n, a, t)
            if m[2, 3] < -0.001 or (cam.pos - m[:3, 3]) @ m[:3, 2] <= 0:
                continue
            c, _ = cam.project(np.array([(m @ [sx * w * 0.45, sy * hh / 2, d, 1])[:3] for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))]))
            ls = a["text"].split("\n")
            fs = min(hh * a.get("fill", 0.62) / len(ls), min(hh * a.get("fill", 0.62) / len(ls) * 0.9 * w / (ui.width(q, 100, 700) / 100 * hh * a.get("fill", 0.62) / len(ls)) for q in ls))
            out.append((a["text"].replace("\n", " "), fs / hh * np.linalg.norm(c[0] - c[3]), (*c.min(0), *c.max(0)), 9.0))
    return out


def corners(s, n, a, t):
    from chat_sim import shape
    out = []
    for b in shape(a):
        m = cc.pose_matrix(s, n, a, t)
        R = m[:3, :3] @ (cc.quat_mat(b["q"]) if "q" in b else np.eye(3))
        k = np.linalg.norm(R, axis=0)
        out.append((( m @ [*b["at"], 1])[:3], R / k, np.array(b["half"]) * k))
    return out


def cross(A, B, slack=0.0015):
    """how deep two boxes sit in each other, metres (separating axes)"""
    (ca, Ra, ha), (cb, Rb, hb) = A, B
    ax = [*Ra.T, *Rb.T] + [np.cross(u, v) for u in Ra.T for v in Rb.T]
    deep = 1.0
    for x in ax:
        n = np.linalg.norm(x)
        if n < 1e-6:
            continue
        x = x / n
        deep = min(deep, (np.abs(Ra.T @ x) @ ha) + (np.abs(Rb.T @ x) @ hb) - abs((cb - ca) @ x))
        if deep < slack:
            return 0.0
    return deep


def crossings(s, sh):
    """actors that go through each other while the camera sees them"""
    room, seen = s["views"][sh["view"]]["room"], {}
    cast = {n: a for n, a in cc.expand(s).items() if a["room"] == room and a["prop"] in ("slab", "envelope", "vault")}
    for f in range(sh["f0"], sh["f1"], 2):
        t = f / 30
        P = {n: corners(s, n, a, t) for n, a in cast.items() if not ("from" in a and t < cc.when(s, a["from"])) and not ("until" in a and t >= cc.when(s, a["until"]))}
        P = {n: b for n, b in P.items() if b and b[0][0][2] > 0.004}
        N = list(P)
        for i, a in enumerate(N):
            for b in N[i + 1:]:
                if np.linalg.norm(P[a][0][0] - P[b][0][0]) < 0.2:
                    d = max(cross(x, y) for x in P[a] for y in P[b])
                    if d > 0.003:
                        seen.setdefault((a, b), []).append((d, t))
    return seen


def main():
    s = cc.load(sys.argv[1])
    F, sh = s["frames"], s["shots"]
    say(24 * 30 <= F <= 29 * 30, f"length {F / 30:.2f} s")
    if s["words"]:
        e = s["words"][-1]["end"] + s["vo_at"]
        say(e + 0.4 <= F / 30, f"voice ends at {e:.2f}")
    use, room = {}, {}
    for x in sh:
        use[x["view"]] = use.get(x["view"], 0) + x["f1"] - x["f0"]
        room[s["views"][x["view"]]["room"]] = room.get(s["views"][x["view"]]["room"], 0) + x["f1"] - x["f0"]
    say(len(sh) >= 8, f"{len(sh)} shots, {len(use)} views, rooms " + ", ".join(f"{k} {v / F:.0%}" for k, v in room.items()))
    for v, n in use.items():
        if n / F > 0.25:
            say(False, f"view {v} fills {n / F:.0%} of the film")
    cams = {v: cc.path_cam(s, s["views"][v], 0.5) for v in use}
    kinds = []
    for v, c in cams.items():
        if all(math.degrees(math.acos(min(1, float(c.R[:, 2] @ k.R[:, 2])))) > 18 or abs(math.log(c.focus * c.fov / k.focus / k.fov)) > 0.5 or s["views"][v]["room"] != s["views"][w]["room"] for w, k in kinds):
            kinds.append((v, c))
    say(len(kinds) >= 6, f"{len(kinds)} clearly different framings")
    say(any("path" in s["views"][v] for v in use), "a real camera move (a view with path)")
    say(any(s["views"][v].get("run") for v in use), "something leaves the phone (a view with run)")
    first = [cc.when(s, e["at"]) for c in s["chats"].values() for e in c["events"]] + [cc.when(s, a["at"]) - a.get("secs", 0.4) for a in s.get("acts", [])]
    typ = any(e.get("kind") in ("typing", "typed") and cc.when(s, e["at"]) < 0.8 < cc.when(s, e["at"]) + e.get("secs", 1) + 0.8 for c in s["chats"].values() for e in c["events"])
    say(typ or any(0 < a < 0.8 for a in first), "something moves before 0.8 s")
    texts = [e["text"] for c in s["chats"].values() for e in c["events"] if e.get("text")] + [a["text"] for a in s.get("cast", {}).values() if a.get("text")] + [c.get("title", "") for c in s["chats"].values()]
    d = [q for q in texts if re.search(r"\d", q)]
    say(not d, "no digits" if not d else f"digits in {d}")
    print("\nshot  view      seconds         biggest words, size in pixels, box")
    for x in sh:
        best = {}
        for f in range(x["f0"], x["f1"], 3):         # every text at the moment it is biggest and whole
            for q in on_screen(s, x, f / 30):
                c = q[2]
                over = max(0, SAFE[0] - c[0], c[2] - SAFE[2], SAFE[1] - c[1], c[3] - SAFE[3])
                if c[2] < 0 or c[0] > cc.W or c[3] < 0 or c[1] > cc.H:
                    continue
                k = best.setdefault(q[0], [q, 0, 1e9])
                if over <= k[2] + 4:
                    k[0], k[2] = (q[0], q[1], c), min(over, k[2])
                k[1] += 0.1 * (over < 40)
        L = [(*k[0], k[1]) for k in sorted(best.values(), key=lambda k: (k[0][0] != x.get("key", "").replace("\n", " "), -k[0][1]))]
        a, b = x["f0"] / 30, x["f1"] / 30
        print(f"{x['i']:3d}  {x['view']:9s} {a:5.2f}-{b:5.2f} {b - a:4.1f}  {x.get('what', '')}")
        for j, (q, z, c, age) in enumerate(L[:3]):
            print(f"        {q[:34]:34s} {z:4.0f}  {c[0]:.0f},{c[1]:.0f} to {c[2]:.0f},{c[3]:.0f}  whole for {age:.1f} s")
            if j == 0:
                if z < 110 and not x.get("free"):
                    say(False, f"shot {x['i']}: the key word is only {z:.0f} px")
                if (c[0] < SAFE[0] - 25 or c[2] > SAFE[2] + 25 or c[1] < SAFE[1] - 25 or c[3] > SAFE[3] + 25) and not x.get("free"):
                    say(False, f"shot {x['i']}: '{q}' leaves the safe area")
                if age < 0.5 and not x.get("free"):
                    say(False, f"shot {x['i']}: '{q}' can be read only {age:.1f} s")
    print()
    for x in sh:
        if s["views"][x["view"]].get("run"):
            C = crossings(s, x)
            for (a, b), v in sorted(C.items(), key=lambda q: -max(q[1])[0])[:6]:
                d, t = max(v)
                say(False, f"shot {x['i']}: {a} and {b} go {d * 1000:.0f} mm through each other at {t:.2f} s")
            if not C:
                say(True, f"shot {x['i']}: nothing goes through anything")
    x = sh[-1]
    L = on_screen(s, x, (F - 1) / 30)
    if L:
        y = min(q[3] for q in L)
        say(y >= 1.2, f"the whole offer stands {y:.1f} s: " + " / ".join(q[0] for q in L))
        print("   all of it: " + ", ".join(f"{q[0]} {q[1]:.0f} px" for q in L))
    lt = sorted({round(cc.when(s, e["at"]), 2) for e in s.get("light", []) if e.get("secs", 0.4) < 0.3})
    n = max([sum(1 for b in lt if a <= b < a + 1) for a in lt] or [0])
    say(n <= 2, f"at most {n} fast light changes in one second")
    if s["words"]:
        print("\nwhat comes when (nearest spoken word)")
        ev = [(cc.when(s, e["at"]), "chat", e["text"].replace("\n", " ")) for c in s["chats"].values() for e in c["events"] if e.get("text") and cc.when(s, e["at"]) > 0] + \
             [(cc.when(s, a["at"]), a.get("how", "fly"), a["who"]) for a in s.get("acts", []) if not a.get("mute")] + [(cc.when(s, h["at"]), "sound", h["kind"]) for h in s.get("hits", [])]
        for t, k, q in sorted(ev):
            w = min(s["words"], key=lambda w: abs(w["start"] + s["vo_at"] - t))
            print(f"   {t:5.2f} {k:6s} {q[:30]:30s} {w['text']:14s} {t - w['start'] - s['vo_at']:+.2f}")
    print("\nno problems" if not bad else f"\n{len(bad)} problems")


if __name__ == "__main__":
    main()
