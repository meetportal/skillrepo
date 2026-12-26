"""What the phones show: our own dark chat with voice notes, drawn new for every moment. film.json "phone" is the script of it:
{"at": t, "kind": "voice", "from": "them", "span": [t0, t1], "until": t1}   a voice note that plays, its bars are the real loudness of that stretch
{"at": t, "kind": "text", "from": "me", "text": "..."}                     a typed message
{"at": t, "kind": "note", "title": "...", "text": "...", "color": "green"}  a banner that drops in from the top
{"at": t, "kind": "off"} / {"kind": "on"}                                   dark screen
Each may name a "phone" (default "main"). Colours are written as light: the screen shines."""
import functools
import pathlib
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import vnote_core as vc  # noqa: E402

UW, UH = 560, 1200
BG, ME, THEM, INK, SOFT = (13, 15, 20), (22, 74, 66), (38, 42, 52), (240, 240, 236), (140, 148, 160)


@functools.lru_cache(40)
def font(size, bold=False):
    return ImageFont.truetype(str(vc.CACHE / "fonts" / ("archivo-700.ttf" if bold else "archivo-600.ttf")), size)


def wrap(d, s, f, w):
    out, cur = [], ""
    for x in s.split():
        if d.textlength((cur + " " + x).strip(), font=f) > w and cur:
            out.append(cur)
            cur = x
        else:
            cur = (cur + " " + x).strip()
    return out + [cur]


class Phone:
    def __init__(self, spec):
        self.spec = spec
        self.items = sorted(spec.get("phone", []), key=lambda e: e["_at"])
        for e in self.items:
            if "span" in e:
                e["_span"] = [vc.when(spec, x) for x in e["span"]]
        self.look = {k: tuple(v) if isinstance(v, list) else v for k, v in spec.get("chat", {}).items()}
        self.last = {}

    def on(self, name, t):
        on = True
        for e in self.items:
            if e.get("phone", "main") == name and e["_at"] <= t and e["kind"] in ("on", "off"):
                on = e["kind"] == "on"
        return on

    def light(self, t):
        return (0.6 + 0.8 * float(vc.loud(self.spec, t))) if self.on("main", t) else 0.0

    def gain(self, name, t):
        return self.look.get("gain", 1.5)

    def picture(self, name, t):
        """(h, w, 4) linear light and coverage, or None when dark"""
        if not self.on(name, t) or not self.items:
            return None
        key = (name, int(round(t * 60)))
        if self.last.get("key") == key:
            return self.last["im"]
        im = Image.new("RGB", (UW, UH), BG)
        d = ImageDraw.Draw(im)
        its = [e for e in self.items if e.get("phone", "main") == name and e["_at"] <= t and e["kind"] in ("voice", "text")]
        y = UH - 150
        # newest at the bottom, a new one pushes the others up
        blocks = []
        for e in its[::-1]:
            p = float(vc.ease((t - e["_at"]) / 0.28, "out"))
            blocks.append((e, p))
        for e, p in blocks:
            h = self.height(d, e)
            y -= (h + 26) * p
            if y < 60:
                break
            self.bubble(d, e, y, h, t)
        # header and input bar over the messages
        d.rectangle((0, 0, UW, 168), fill=(20, 23, 30))
        d.text((UW / 2, 34), "", font=font(20))
        d.ellipse((34, 76, 106, 148), fill=self.look.get("avatar", (232, 150, 62)))
        who = self.look.get("name", "Kabir")
        d.text((70, 112), who[0], font=font(40, True), fill=(30, 18, 8), anchor="mm")
        d.text((128, 94), who, font=font(38, True), fill=INK, anchor="lm")
        talk = any(e["kind"] == "voice" and e.get("from", "them") == "them" and e["_span"][0] <= t <= e["_span"][1] for e in its)
        d.text((128, 132), self.look.get("talking", "voice note") if talk else self.look.get("idle", "online"), font=font(27), fill=(110, 214, 150) if talk else SOFT, anchor="lm")
        d.rectangle((0, UH - 132, UW, UH), fill=(20, 23, 30))
        d.rounded_rectangle((28, UH - 112, UW - 128, UH - 40), 36, fill=(40, 44, 54))
        d.text((60, UH - 76), "Message", font=font(30), fill=SOFT, anchor="lm")
        d.ellipse((UW - 108, UH - 112, UW - 36, UH - 40), fill=self.look.get("accent", (240, 160, 60)))
        self.mic(d, UW - 72, UH - 76, (30, 18, 8))
        for e in self.items:
            if e.get("phone", "main") == name and e["kind"] == "note" and e["_at"] <= t <= e.get("_until", 1e9):
                self.banner(d, e, t)
        a = np.asarray(im, np.float32) / 255
        lin = a ** 2.2
        out = np.dstack([lin, np.ones((UH, UW), np.float32)]).astype(np.float32)
        self.last = {"key": key, "im": out}
        return out

    def mic(self, d, x, y, c):
        d.rounded_rectangle((x - 7, y - 19, x + 7, y + 5), 7, fill=c)
        d.arc((x - 14, y - 12, x + 14, y + 13), 0, 180, fill=c, width=4)
        d.line((x, y + 13, x, y + 21), fill=c, width=4)

    def height(self, d, e):
        if e["kind"] == "voice":
            return 132
        return 44 + 46 * len(wrap(d, e["text"], font(37), 380))

    def bubble(self, d, e, y, h, t):
        me = e.get("from", "them") == "me"
        if e["kind"] == "text":
            L = wrap(d, e["text"], font(37), 380)
            w = max(d.textlength(x, font=font(37)) for x in L) + 56
            x0 = UW - 24 - w if me else 24
            d.rounded_rectangle((x0, y, x0 + w, y + h), 30, fill=ME if me else THEM)
            for i, x in enumerate(L):
                d.text((x0 + 28, y + 22 + 46 * i + 22), x, font=font(37), fill=INK, anchor="lm")
            return
        w = 480
        x0 = UW - 24 - w if me else 24
        d.rounded_rectangle((x0, y, x0 + w, y + h), 34, fill=ME if me else THEM)
        a, b = e["_span"]
        p = (t - a) / max(0.1, b - a)
        play = 0 <= p <= 1
        acc = self.look.get("accent", (240, 160, 60))
        cx, cy = x0 + 62, y + h / 2
        d.ellipse((cx - 36, cy - 36, cx + 36, cy + 36), fill=acc)
        if play:
            d.rounded_rectangle((cx - 13, cy - 15, cx - 4, cy + 15), 3, fill=(30, 18, 8))
            d.rounded_rectangle((cx + 4, cy - 15, cx + 13, cy + 15), 3, fill=(30, 18, 8))
        else:
            d.polygon([(cx - 10, cy - 17), (cx - 10, cy + 17), (cx + 19, cy)], fill=(30, 18, 8))
        n = 30
        v = vc.loud(self.spec, a + (np.arange(n) + 0.5) / n * (b - a))
        for i in range(n):
            q = (i + 0.5) / n
            live = 1 + 0.5 * np.exp(-((q - p) * 14) ** 2) if play else 1
            hh = max(5, 40 * min(1.15, float(v[i]) * live))
            xx = x0 + 122 + i * 11.2
            d.rounded_rectangle((xx - 3, cy - hh, xx + 3, cy + hh), 3, fill=acc if q <= p else (112, 118, 130))

    def banner(self, d, e, t):
        p = float(vc.ease((t - e["_at"]) / 0.35, "outquint"))
        y = -230 + 262 * p
        c = tuple(int(255 * min(1, x) ** (1 / 2.2)) for x in vc.color(e.get("color", "green")))
        d.rounded_rectangle((20, y, UW - 20, y + 206), 40, fill=(238, 240, 236))
        d.rounded_rectangle((44, y + 42, 158, y + 126), 14, fill=c)
        d.line([(50, y + 50), (101, y + 92), (152, y + 50)], fill=(238, 240, 236), width=9, joint="curve")
        if not e.get("text"):                            # one line alone may be large
            size = 78
            while size > 40 and d.textlength(e.get("title", ""), font=font(size, True)) > UW - 230:
                size -= 2
            d.text((182, y + 86), e.get("title", ""), font=font(size, True), fill=(8, 10, 11), anchor="lm")
            return
        d.text((184, y + 62), e.get("title", ""), font=font(52, True), fill=(18, 22, 24), anchor="lm")
        for i, x in enumerate(wrap(d, e.get("text", ""), font(33), 330)[:2]):
            d.text((184, y + 114 + 40 * i), x, font=font(33), fill=(66, 74, 78), anchor="lm")
