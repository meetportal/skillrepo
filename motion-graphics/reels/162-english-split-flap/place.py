"""The mid-century terminal of flap_places with a deep blue evening behind the towers and calmer windows, so the lens turns them into
discs that keep their colour instead of burning out."""
import flap_places as fp


class Evening(fp.Set):
    def emit(self, name, color, power):
        if name in ("w0", "w1", "w2", "w3"):
            color, k = {"w0": ((1.0, 0.50, 0.16), 0.20), "w1": ((1.0, 0.66, 0.34), 0.17), "w2": ((0.34, 0.58, 1.0), 0.24), "w3": ((1.0, 0.13, 0.06), 0.20)}[name]
            power *= k
        return super().emit(name, color, power)


def build(spec, tools):
    old, fp.Set = fp.Set, Evening
    try:
        S = fp.terminal(spec, spec["theme"])
    finally:
        fp.Set = old
    # dusk: bands of blue, a little lighter and greener towards the roofs
    n = 14
    for i in range(n):
        k = i / (n - 1)
        z0, z1 = -30 + 130 * i / n, -30 + 130 * (i + 1) / n
        c = tuple(a * (1 - k) + b * k for a, b in zip((0.10, 0.20, 0.40), (0.010, 0.030, 0.13)))
        S.quad([(-170, 150, z0), (170, 150, z0), (170, 150, z1), (-170, 150, z1)], S.emit(f"dusk{i}", c, 0.55))
    return S
