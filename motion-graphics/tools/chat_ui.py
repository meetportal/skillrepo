"""The phone interface, our own design, drawn as vectors (skia) in interface units: 390 across, about 832 down.
draw() paints one phone at one moment onto any canvas; the developer step gives it a canvas that already looks through the camera,
so letters stay sharp when the lens is a few centimetres above the glass. Try it: python tools/chat_ui.py <id> <phone> <seconds>"""
import math
import pathlib
import sys

import numpy as np
import skia

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import chat_core as cc  # noqa: E402

UW, UH = cc.UI_W, cc.UI_H
FONTS = cc.ROOT / "studio/public/fonts"
SIZES = {"xs": 17, "s": 24, "m": 34, "l": 52, "xl": 84, "xxl": 122}
LOOKS = {
    "night": {"bg": "#0C1016", "bg2": "#151C27", "line": "#232D3B", "other": "#273242", "ink": "#F4F6F9", "dim": "#8795A8", "me": "#FFC53A", "me_ink": "#16130A", "field": "#1A222E"},
    "day": {"bg": "#F3F0EA", "bg2": "#FBFAF7", "line": "#DDD7CC", "other": "#FFFFFF", "ink": "#17191D", "dim": "#827C72", "me": "#1F5EFF", "me_ink": "#FFFFFF", "field": "#FFFFFF"},
}
ACCENT = {"red": ("#FF2B24", "#FFFFFF"), "green": ("#19C871", "#04160C"), "yellow": ("#FFC53A", "#16130A"), "blue": ("#1F5EFF", "#FFFFFF"), "white": ("#FFFFFF", "#14171C"),
          "black": ("#05070A", "#FFFFFF"), "teal": ("#16C7BE", "#03201E"), "violet": ("#8C6BFF", "#FFFFFF"), "orange": ("#FF7A1A", "#1B0B00"), "ghost": ("#1A222E", "#8795A8")}
_tf, _paint = {}, {}


def rgb(h):
    h = h.lstrip("#")
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


def lin(c):
    c = np.asarray(c, float)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def face(weight=650, family="Geist"):
    """a fixed weight cut from the variable font, kept in the cache"""
    k = (family, weight)
    if k not in _tf:
        p = cc.CACHE / "fonts" / f"{family}-{weight}.ttf"
        if not p.exists():
            from fontTools.ttLib import TTFont
            from fontTools.varLib import instancer
            p.parent.mkdir(parents=True, exist_ok=True)
            f = TTFont(FONTS / f"r6-{family}-Variable.ttf")
            ax = {a.axisTag: a.defaultValue for a in f["fvar"].axes}
            ax["wght"] = weight
            instancer.instantiateVariableFont(f, ax).save(p)
        _tf[k] = skia.Typeface.MakeFromFile(str(p))
    return _tf[k]


def font(size, weight=650, family="Geist"):
    f = skia.Font(face(weight, family), size)
    f.setSubpixel(True)
    f.setLinearMetrics(True)
    f.setHinting(skia.FontHinting.kNone)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    return f


def paint(c, a=1.0, stroke=0.0, blur=0.0):
    r, g, b = rgb(c) if isinstance(c, str) else c
    p = skia.Paint(AntiAlias=True, Color4f=skia.Color4f(r, g, b, max(0, min(1, a))))
    if stroke:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(stroke)
        p.setStrokeCap(skia.Paint.kRound_Cap)
        p.setStrokeJoin(skia.Paint.kRound_Join)
    if blur:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    return p


def track(size):
    return -0.035 * size if size >= 48 else -0.015 * size if size >= 28 else 0


def width(s, size, weight=650, family="Geist"):
    return font(size, weight, family).measureText(s) + track(size) * max(0, len(s) - 1)


def text(cv, s, x, y, size, color, a=1.0, weight=650, align="left", family="Geist", tr=None):
    """one line, letter by letter with our own tracking; y is the baseline"""
    f, k = font(size, weight, family), track(size) if tr is None else tr
    if align != "left":
        w = f.measureText(s) + k * max(0, len(s) - 1)
        x -= w if align == "right" else w / 2
    p = paint(color, a)
    if k == 0:
        cv.drawString(s, x, y, f, p)
        return
    for i, ch in enumerate(s):
        cv.drawString(ch, x + f.measureText(s[:i]) + k * i, y, f, p)


def wrap(s, size, room, weight=650):
    out = []
    for para in s.split("\n"):
        line = ""
        for w in para.split(" "):
            q = f"{line} {w}".strip()
            if line and width(q, size, weight) > room:
                out.append(line)
                line = w
            else:
                line = q
        out.append(line)
    return out


def spring(x):
    """0 to 1 with one small overshoot"""
    if x <= 0:
        return 0.0
    if x >= 1:
        return 1.0
    return 1 - math.exp(-6.5 * x) * math.cos(8.5 * x)


# ---------------------------------------------------------------- pictures inside a chat
def pic_envelope(cv, x, y, w, col="#FFF6E4", seal="#FF7A1A", ink="#CDB68E", face_up=False):
    h = w * 0.68
    cv.drawRoundRect(skia.Rect.MakeXYWH(x, y, w, h), w * 0.05, w * 0.05, paint(col))
    p = skia.Path()
    p.moveTo(x + w * 0.03, y + h * 0.04)
    p.lineTo(x + w / 2, y + h * 0.60)
    p.lineTo(x + w * 0.97, y + h * 0.04)
    cv.drawPath(p, paint(ink, 1, w * 0.022))
    for s in (0.03, 0.97):
        cv.drawLine(x + w * s, y + h * 0.95, x + w * (0.36 if s < 0.5 else 0.64), y + h * 0.48, paint(ink, 0.7, w * 0.016))
    cv.drawCircle(x + w / 2, y + h * 0.56, w * 0.105, paint(seal))


def icon(cv, k, x, y, s, c, a=1.0):
    """small line drawings, centre x y, size s"""
    p = paint(c, a, s * 0.11)
    if k == "tick":
        q = skia.Path()
        q.moveTo(x - s * 0.36, y + s * 0.02)
        q.lineTo(x - s * 0.08, y + s * 0.30)
        q.lineTo(x + s * 0.40, y - s * 0.30)
        cv.drawPath(q, p)
    elif k == "cross":
        cv.drawLine(x - s * 0.3, y - s * 0.3, x + s * 0.3, y + s * 0.3, p)
        cv.drawLine(x - s * 0.3, y + s * 0.3, x + s * 0.3, y - s * 0.3, p)
    elif k == "send":
        q = skia.Path()
        q.moveTo(x, y + s * 0.36)
        q.lineTo(x, y - s * 0.34)
        q.moveTo(x - s * 0.28, y - s * 0.06)
        q.lineTo(x, y - s * 0.36)
        q.lineTo(x + s * 0.28, y - s * 0.06)
        cv.drawPath(q, p)
    elif k == "plus":
        cv.drawLine(x - s * 0.32, y, x + s * 0.32, y, p)
        cv.drawLine(x, y - s * 0.32, x, y + s * 0.32, p)
    elif k == "phone":
        q = skia.Path()
        q.addArc(skia.Rect.MakeXYWH(x - s * 0.5, y - s * 0.2, s, s * 0.8), 200, 140)
        cv.drawPath(q, paint(c, a, s * 0.24))
    elif k == "shield":
        q = skia.Path()
        q.moveTo(x, y - s * 0.45)
        q.lineTo(x + s * 0.38, y - s * 0.28)
        q.cubicTo(x + s * 0.38, y + s * 0.15, x + s * 0.2, y + s * 0.35, x, y + s * 0.47)
        q.cubicTo(x - s * 0.2, y + s * 0.35, x - s * 0.38, y + s * 0.15, x - s * 0.38, y - s * 0.28)
        q.close()
        cv.drawPath(q, p)
    elif k == "car":
        q = skia.Path()
        q.moveTo(x - s * 0.5, y + s * 0.2)
        q.lineTo(x - s * 0.5, y)
        q.cubicTo(x - s * 0.3, y - s * 0.05, x - s * 0.3, y - s * 0.3, x - s * 0.1, y - s * 0.3)
        q.cubicTo(x + s * 0.2, y - s * 0.3, x + s * 0.2, y - s * 0.05, x + s * 0.5, y)
        q.lineTo(x + s * 0.5, y + s * 0.2)
        q.close()
        cv.drawPath(q, p)
        for d in (-0.27, 0.27):
            cv.drawCircle(x + s * d, y + s * 0.22, s * 0.11, paint(c, a))


def avatar(cv, who, m, x, y, r, a=1.0):
    c = m.get("color", "#8795A8")
    cv.drawCircle(x, y, r, paint(c, a))
    if m.get("icon"):
        icon(cv, m["icon"], x, y, r * 1.05, m.get("ink", "#10141B"), a)
    else:
        n = m.get("name", who)[:1].upper()
        text(cv, n, x, y + r * 0.40, r * 1.15, m.get("ink", "#10141B"), a, 700, "center", tr=0)


# ---------------------------------------------------------------- the chat
PADX, GAP, SIDE = 20, 12, 14


def measure(e, me):
    """size of one message: lines, width, height"""
    k = e.get("kind", "text")
    if k == "text":
        fs = SIZES.get(e.get("size", "m"), e.get("size")) if not isinstance(e.get("size"), (int, float)) else e["size"]
        px = max(PADX, fs * 0.34)
        if "\n" in e["text"] or " " not in e["text"]:      # lines set by hand stay as they are: the letters shrink until they fit
            big = max(width(q, fs) for q in e["text"].split("\n"))
            fs *= min(1.0, (UW - 2 * SIDE) / (big + 2 * px + 1))
            px = max(PADX, fs * 0.34) if fs > 40 else px
        ls = wrap(e["text"], fs, UW - 2 * SIDE - 2 * px)
        lh = fs * (0.98 if fs >= 60 else 1.12 if fs > 30 else 1.28)
        w = max(width(q, fs) for q in ls) + 2 * px
        h = lh * len(ls) + fs * 0.52
        return {"fs": fs, "lines": ls, "lh": lh, "px": px, "w": w, "h": h}
    if k == "typing":
        return {"w": 96, "h": 58}
    if k == "photo":
        return {"w": e.get("w", 300), "h": e.get("h", 210)}
    if k == "card":
        return {"w": UW - 2 * SIDE, "h": e.get("h", 250)}
    if k in ("system", "missed"):
        return {"w": UW, "h": 40 if k == "system" else 64}
    return {"w": 0, "h": 0}


STACK = ("text", "typing", "photo", "card", "system", "missed")


def state(spec, chat, t):
    """what is on the screen: every message with its place, how far it has arrived, who has read it, what is being typed"""
    me, ev = chat.get("me", "me"), chat["events"]
    comp = chat.get("composer", 74)
    items = []
    for i, e in enumerate(ev):
        k = e.get("kind", "text")
        if k not in STACK:
            continue
        a = cc.when(spec, e["at"])
        x = (t - a) / e.get("in", 0.28)
        if x <= 0:
            continue
        if k == "typing":
            z = (t - a - e.get("secs", 1.0)) / 0.12
            if z >= 1:
                continue
            x = min(x, 1 - max(0, z))
        gone = 0.0
        if "until" in e:
            gone = cc.smooth((t - cc.when(spec, e["until"])) / 0.18)
        items.append({"e": e, "i": i, "k": k, "x": min(1, x), "a": a, "gone": gone, **measure(e, me)})
    floor = UH - comp - 14 - sum(34 * cc.smooth((t - cc.when(spec, e["at"])) / 0.25) for e in ev if e.get("kind") == "read" and "y" not in e and cc.when(spec, e["at"]) <= t)
    y = floor
    for m in reversed(items):
        grow = spring(m["x"]) if m["k"] != "typing" else cc.smooth(m["x"])
        first = m["k"] == "text" and m["e"].get("name")
        m["y"] = y - m["h"] * min(1, grow) if "y" not in m["e"] else m["e"]["y"]
        if "y" not in m["e"]:
            y = m["y"] - (GAP + (24 if first else 0)) * min(1, grow)
        m["grow"] = grow
    typed = None
    for e in ev:
        if e.get("kind") == "typed":
            a = cc.when(spec, e["at"])
            if a <= t < a + e["secs"] + e.get("hold", 0):
                typed = {"text": typed_text(e, (t - a) / e["secs"]), "e": e, "t": t - a}
    return items, typed


def typed_text(e, x):
    """a person types: uneven, stops, sometimes takes a word back. `script`: list of [share of the time, text]; else plain typing"""
    if "script" in e:
        out = ""
        for k, s in e["script"]:
            if x >= k:
                out = s
        return out
    s = e["text"]
    n = len(s)
    at = np.cumsum([0.4 + 1.2 * cc.h01(s, i) + (0.8 if s[i] == " " else 0) for i in range(n)])
    return s[: int(np.searchsorted(at / at[-1], x - e.get("lead", 0) + 1e-9, "right"))] if x < 1 else s


def bubble(cv, x, y, w, h, c, right, a=1.0, r=None):
    r = r or min(30, h * 0.42)
    q = skia.RRect()
    s = min(8, r)
    rr = [(r, r), (r, r), (s, s), (r, r)] if right else [(r, r), (r, r), (r, r), (s, s)]
    q.setRectRadii(skia.Rect.MakeXYWH(x, y, w, h), [skia.Point(*p) for p in rr])
    cv.drawRRect(q, paint(c, a))
    return q


def chat_of(spec, P, t):
    """a phone may show another chat later: "chat": name or [{"at", "chat"}, ...]"""
    c = P["chat"]
    if isinstance(c, str):
        return c
    return next((x["chat"] for x in reversed(c) if cc.when(spec, x["at"]) <= t + 1e-6), c[0]["chat"])


def draw(cv, spec, phone, t):
    """the whole screen of a phone"""
    P = spec["phones"][phone]
    cv.save()
    cv.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeWH(UW, UH), 43, 43), True)
    wake = 1.0
    if "wakes" in P:
        wake = max([cc.smooth((t - cc.when(spec, a)) / 0.16) for a in P["wakes"]] + [0])
    if "sleeps" in P:
        wake *= 1 - cc.smooth((t - cc.when(spec, P["sleeps"])) / 0.25)
    if wake <= 0 or "chat" not in P:
        cv.drawPaint(paint("#000000"))
        cv.restore()
        return
    chat = spec["chats"][chat_of(spec, P, t)]
    L = LOOKS[chat.get("look", "night")]
    who, me = spec.get("people", {}), chat.get("me", "me")
    g = skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(UW * 0.4, UH)], [skia.Color4f(*rgb(L["bg2"]), 1).toColor(), skia.Color4f(*rgb(L["bg"]), 1).toColor()]))
    cv.drawPaint(g)
    for e in chat["events"]:
        if e.get("kind") == "tint":  # the whole screen takes a colour: a verdict
            k = cc.smooth((t - cc.when(spec, e["at"])) / e.get("secs", 0.2)) * (1 - cc.smooth((t - cc.when(spec, e["until"])) / 0.3) if "until" in e else 1)
            cv.drawPaint(paint(ACCENT.get(e["color"], (e["color"],))[0], k * e.get("amount", 0.8)))
    items, typed = state(spec, chat, t)
    comp, head = chat.get("composer", 74), chat.get("head", 96)
    cv.save()
    cv.clipRect(skia.Rect.MakeLTRB(0, head, UW, UH - comp), True)
    for m in items:
        e, k = m["e"], m["k"]
        x01 = min(1.0, m["x"] * 6)
        a = x01 * (1 - m["gone"])
        mine = e.get("from", "") == me
        if a <= 0.004 or m["y"] > UH or m["y"] + m["h"] < head - 60:
            continue
        w, h, y = m["w"], m["h"], m["y"]
        x = UW - SIDE - w if mine else SIDE
        if e.get("align") == "center":
            x = (UW - w) / 2
        cv.save()
        s = 0.86 + 0.14 * min(1.06, m["grow"])
        px, py = (x + w if mine else x), y + h
        cv.translate(px, py)
        cv.scale(s, s)
        cv.translate(-px, -py)
        bg, ink = (L["me"], L["me_ink"]) if mine else (L["other"], L["ink"])
        if e.get("accent"):
            bg, ink = ACCENT[e["accent"]]
        if k == "text":
            if e.get("name"):
                n = who.get(e["from"], {})
                text(cv, n.get("name", e["from"]), x + (w if mine else 6), y - 9, 17, n.get("color", L["dim"]), a, 650, "right" if mine else "left", tr=0)
            if not e.get("bare"):
                bubble(cv, x, y, w, h, bg, mine, a)
            by = y + m["fs"] * 0.26 + m["lh"] * 0.5 + m["fs"] * 0.345
            for ln in m["lines"]:
                text(cv, ln, x + m["px"], by, m["fs"], ink, a)
                by += m["lh"]
            if e.get("strike"):
                q = cc.smooth((t - cc.when(spec, e["strike"])) / 0.22)
                if q > 0:
                    cv.drawLine(x + m["px"] * 0.6, y + h * 0.54, x + m["px"] * 0.6 + (w - 1.2 * m["px"]) * q, y + h * 0.50, paint("#FF2B24", a, max(5, m["fs"] * 0.10)))
        elif k == "typing":
            bubble(cv, x, y, w, h, bg, mine, a)
            for j in range(3):
                u = math.sin((t * 1.9 - j * 0.16) * 2 * math.pi)
                cv.drawCircle(x + 26 + j * 22, y + h / 2 - 4.5 * max(0, u), 7.2, paint(ink, a * (0.45 + 0.5 * max(0, u))))
        elif k == "photo":
            bubble(cv, x, y, w, h, bg, mine, a)
            up = h * 0.13 if e.get("label") else 0
            pic_envelope(cv, x + w * 0.18, y + h * 0.5 - w * 0.64 * 0.34 - up, w * 0.64, seal=e.get("seal", "#FF7A1A"))
            for j, q in enumerate(e.get("label", "").split("\n")):
                text(cv, q, x + w / 2, y + h * 0.5 + w * 0.36 + j * 76 - up * 0.4, 80, ink, a, 680, "center")
            if e.get("brackets"):
                q = 1 - cc.smooth((t - m["a"] - 0.15) / 0.35)
                d = 16 + 30 * q
                x0, y0, x1, y1 = x + w * 0.18 - d, y + h * 0.5 - w * 0.218 - d, x + w * 0.82 + d, y + h * 0.5 + w * 0.218 + d
                for (cx, cy, sx, sy) in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x1, y1, -1, -1), (x0, y1, 1, -1)):
                    cv.drawLine(cx, cy, cx + sx * 34, cy, paint(e["brackets"], a, 7))
                    cv.drawLine(cx, cy, cx, cy + sy * 34, paint(e["brackets"], a, 7))
        elif k == "system":
            text(cv, e["text"], UW / 2, y + 27, e.get("size", 19), e.get("ink", L["dim"]), a, 560, "center", "Inter", tr=0)
        elif k == "missed":
            bubble(cv, SIDE + 20, y, UW - 2 * SIDE - 40, h, "#3A1518", False, a, 18)
            text(cv, e["text"], UW / 2, y + 41, 26, "#FF8A80", a, 620, "center")
        for j, b in enumerate(e.get("ticks", [])):
            q = spring((t - cc.when(spec, b)) / 0.3)
            if q > 0:
                icon(cv, "tick", x + w - 24 + j * 9 - 9 * (len(e["ticks"]) - 1), y + h + 14, 20 * q, ink if False else ("#6FD3FF" if j else L["dim"]), 1)
        cv.restore()
    # who has read it: small faces that drop in under the last message and then say nothing
    for e in chat["events"]:
        if e.get("kind") == "read":
            last = items[-1] if items else None
            y = e.get("y", (last["y"] + last["h"] + 8) if last else UH - comp - 40)
            r = e.get("r", 15)
            n = 0
            for j, b in enumerate(e["by"]):
                q = spring((t - cc.when(spec, e["at"]) - j * e.get("step", 0.16)) / 0.3)
                if q > 0:
                    avatar(cv, b, who.get(b, {}), UW - SIDE - r - 4 - j * (r * 1.7), y + r, r * q)
                    n += 1
            if n and e.get("text"):
                q = cc.smooth((t - cc.when(spec, e["at"])) / 0.3)
                text(cv, e["text"], UW - SIDE - 14 - n * r * 1.7 - 10, y + r * 1.45, r * 1.35, L["dim"], q, 560, "right", tr=0)
    cv.restore()
    # head
    cv.drawRect(skia.Rect.MakeWH(UW, head), paint(L["bg2"], chat.get("head_solid", 1)))
    cv.drawRect(skia.Rect.MakeXYWH(0, head - 1, UW, 1.2), paint(L["line"]))
    cv.drawRoundRect(skia.Rect.MakeXYWH(UW / 2 - 40, 11, 80, 21), 10.5, 10.5, paint("#000000"))
    mem = chat.get("members", [])
    if chat.get("title"):
        x = 22
        for j, b in enumerate(mem[:4]):
            at = who.get(b, {}).get("joins")
            q = 1 if at is None else spring((t - cc.when(spec, at)) / 0.35)
            if q > 0:
                cv.drawCircle(x + 14, 66, 18 * q, paint(L["bg2"]))
                avatar(cv, b, who.get(b, {}), x + 14, 66, 15.5 * q)
                x += 20 * min(1, q)
        text(cv, chat["title"], x + 16, 74, 24, L["ink"], 1, 680)
    if comp > 20:
        cy = UH - comp
        cv.drawRect(skia.Rect.MakeXYWH(0, cy, UW, comp), paint(L["bg2"]))
        cv.drawRect(skia.Rect.MakeXYWH(0, cy, UW, 1.2), paint(L["line"]))
        fh = comp - 30
        cv.drawRoundRect(skia.Rect.MakeXYWH(SIDE, cy + 10, UW - 2 * SIDE - fh - 10, fh), min(24, fh / 2), min(24, fh / 2), paint(L["field"]))
        cv.drawRoundRect(skia.Rect.MakeXYWH(SIDE, cy + 10, UW - 2 * SIDE - fh - 10, fh), min(24, fh / 2), min(24, fh / 2), paint(L["line"], 1, 1.5))
        fs = fh * (0.46 if fh < 70 else 0.62)
        s, blink = "", True
        if typed:
            s = typed["text"]
            blink = True
        else:
            blink = (t * 1.1) % 1 < 0.55
        text(cv, s, SIDE + 18, cy + 10 + fh * 0.5 + fs * 0.35, fs, L["ink"])
        if blink:
            x = SIDE + 20 + (width(s, fs) if s else 0)
            cv.drawRoundRect(skia.Rect.MakeXYWH(x, cy + 10 + fh * 0.2, max(2.5, fs * 0.06), fh * 0.6), 1.5, 1.5, paint(L["me"]))
        press = 0
        for e in chat["events"]:
            if e.get("from") == me and e.get("kind", "text") == "text":
                d = t - cc.when(spec, e["at"])
                press = max(press, 1 - abs(d) / 0.12) if abs(d) < 0.12 else press
        r = fh / 2 * (1 - 0.14 * press)
        cv.drawCircle(UW - SIDE - fh / 2, cy + 10 + fh / 2, r, paint(L["me"], 1 if s or press else 0.45))
        icon(cv, "send", UW - SIDE - fh / 2, cy + 10 + fh / 2, r * 1.05, L["me_ink"])
    if wake < 1:
        cv.drawPaint(paint("#000000", 1 - wake))
    cv.restore()


def mean_light(spec, phone, t):
    """linear colour of the light a screen gives into the room"""
    s = skia.Surface(39, 84)
    c = s.getCanvas()
    c.scale(39 / UW, 84 / UH)
    draw(c, spec, phone, t)
    a = s.toarray(colorType=skia.kRGBA_8888_ColorType)[..., :3] / 255.0
    return lin(a).mean((0, 1))


def slab_texture(path, s, w, h, bg, ink, size=0.62, ppm=16, sub=None, weight=700):
    """the face of a message that became a thing: w x h in millimetres"""
    W_, H_ = int(w * ppm), int(h * ppm)
    sf = skia.Surface(W_, H_)
    cv = sf.getCanvas()
    cv.clear(skia.Color4f(*rgb(bg), 1).toColor())
    ls = s.split("\n")
    fs = H_ * size / len(ls)
    fs = min([fs] + [fs * (W_ * 0.90) / width(q, fs, weight) for q in ls if q])
    y = H_ / 2 - (len(ls) - 1) * fs * 0.5 + fs * 0.355
    for q in ls:
        text(cv, q, W_ / 2, y, fs, ink, 1, weight, "center")
        y += fs
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.makeImageSnapshot().save(str(path), skia.kPNG)
    return path


if __name__ == "__main__":
    sp = cc.load(sys.argv[1])
    k = 2
    ts = [float(x) for x in sys.argv[3].split(",")]
    sf = skia.Surface(int(UW * k * len(ts)), int(UH * k))
    c = sf.getCanvas()
    for i, tt in enumerate(ts):
        c.save()
        c.scale(k, k)
        c.translate(UW * i, 0)
        draw(c, sp, sys.argv[2], tt)
        c.restore()
    out = cc.OUT / sp["id"] / f"ui-{sys.argv[2]}.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.makeImageSnapshot().save(str(out), skia.kPNG)
    print(out)
