"""The airport of the skill with one addition: a lit gate corridor far on the left, so the view from the right has depth under the
board. The desk with the warm lamp stands where the hall view and the hook can see it (theme: hall.place.desk)."""
import flap_places as fp


class Hall(fp.Set):
    def tube(self, a, b, r, mat, n=14, r2=None):
        if (a[0], a[1]) == (7.2, -5):        # this column would stand right in front of the lens of the view from the right
            return
        super().tube(a, b, r, mat, n, r2)


def build(spec, tools):
    old, fp.Set = fp.Set, Hall
    try:
        s = fp.airport(spec, spec["theme"])
    finally:
        fp.Set = old
    steel = next(m for (n, _), (m, _, _) in s.parts.items() if n.split(".")[0] == "steel")
    dark = next(m for (n, _), (m, _, _) in s.parts.items() if n.split(".")[0] == "dark")
    gate = s.emit("gate", (0.55, 0.80, 1.0), 0.32)
    # the open gate: a pale wall seen through a dark frame, with door bars in front
    x0, x1, y = -14.6, -10.8, 11.2
    s.quad([(x0, y + 0.5, 0.05), (x1, y + 0.5, 0.05), (x1, y + 0.5, 2.5), (x0, y + 0.5, 2.5)], gate)
    s.box(((x0 + x1) / 2, y, 2.75), (x1 - x0 + 0.5, 0.5, 0.5), dark)
    for x in (x0 - 0.12, x1 + 0.12):
        s.box((x, y, 1.3), (0.24, 0.5, 2.6), dark)
    for x in (x0 + 0.92, x0 + 1.85, x0 + 2.78):
        s.box((x, y, 1.25), (0.07, 0.07, 2.5), steel)
    # the desk gets its joints, a steel foot, a switched-off screen and two barrier posts with a belt
    lx, ly = spec["theme"]["hall"]["place"]["desk"]
    for k in (-0.48, 0.0, 0.48):
        s.box((lx + k, ly - 0.352, 0.58), (0.012, 0.006, 0.90), dark)
    s.box((lx - 0.952, ly, 0.58), (0.006, 0.012, 0.90), dark)
    s.box((lx, ly, 0.06), (1.92, 0.72, 0.12), steel)
    s.box((lx, ly - 0.354, 0.80), (1.90, 0.006, 0.014), steel)
    s.box((lx + 0.35, ly + 0.05, 1.34), (0.52, 0.04, 0.32), dark)
    s.box((lx + 0.35, ly + 0.07, 1.15), (0.05, 0.05, 0.12), dark)
    for x in (lx - 1.7, lx - 0.1):
        s.tube((x, ly - 1.5, 0.0), (x, ly - 1.5, 0.03), 0.17, steel, 28)
        s.tube((x, ly - 1.5, 0.03), (x, ly - 1.5, 0.98), 0.032, steel, 20)
    s.box((lx - 0.9, ly - 1.5, 0.92), (1.6, 0.012, 0.05), dark)
    return s
