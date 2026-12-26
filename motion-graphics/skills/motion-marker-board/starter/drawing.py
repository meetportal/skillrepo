"""What is drawn. Metres on the surface: x right, z up, 0 at eye height. Every entry of the returned dict is a layer the film file can start, move, wipe."""
import board_ink as I


def layers(place, spec):
    L = {}
    # a real window of the house across the street, seen from the eye (0, -2.6, 0), so the drawing lies on it
    eye, wins = (0.0, -2.6, 0.0), place["marks"]["main"]
    k = 2.6 / (23.4 + 2.6)
    x0, x1, z0, z1 = (v * k for v in wins[17])            # the window in the middle: x from, x to, z from, z to
    L["frame"] = I.box(x0 - 0.02, z0 - 0.02, x1 + 0.02, z1 + 0.02, 0.012)
    L["ring"] = [I.ring((x0 + x1) / 2, (z0 + z1) / 2, 0.24, 0.24, 0.018)]
    L["arrow"] = [I.pen([(0.80, -0.55), (0.62, -0.30), (0.30, -0.12)], 0.020), I.pen([(0.42, -0.02), (0.29, -0.115), (0.43, -0.22)], 0.020, False)]
    L["panel"] = I.hatch([(-0.92, 0.48), (0.92, 0.50), (0.92, 1.06), (-0.92, 1.04)], 0.06, 0.6, 3, speed=20)
    L["word"] = I.write("LOOK", 0, 0.56, 0.42, 0.070, "centre", speed=9)
    return L
