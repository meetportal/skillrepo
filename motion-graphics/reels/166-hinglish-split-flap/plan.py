"""The plan of reel 166: theme, light states, cameras (real metres, board centre at 0, 0, 3.25)."""
THEME = {
    "frame": {"color": [0.020, 0.015, 0.012], "rough": 0.36, "metal": 0.0, "dust": 0.3},
    "flap": {"color": [0.0135, 0.0125, 0.0120], "ink": [0.84, 0.74, 0.56], "rough": 0.46, "font": "league-gothic-400", "cap": 0.875, "wear": 0.5, "stretch": 1.25, "widest": 0.88},
    "grade": {"exposure": -2.1, "temp": 0.0, "contrast": 1.12, "sat": 1.02, "black": 0.001, "grain": 0.010, "vignette": 0.22},
}
RED, GREEN, CREAM = [0.98, 0.022, 0.008], [0.62, 0.86, 0.05], [0.84, 0.74, 0.56]
NAMES = {f"name{i}": 1 for i in range(12)}
BULBS = {f"bulb{i}": 1 for i in range(3)}
BASE = {"always": 1, "key": .85, "house": .50, "lens": .8, "strip_w": .8, **BULBS, "dome_r": 0.03, "dome_g": 0.03}
BAD = {"always": 1, "key": 0.16, "bulb0": .12, "bulb1": .12, "bulb2": .12, "dome_r": 1, "red": .8}
GOOD = {"always": 1, "key": .62, "house": 0.20, "lens": 1, **BULBS, "clap": 1, "dome_g": 1, "green": .85, "gold": .55, **NAMES}
HUSH = {"always": 1, "key": .46, "house": 0.05, "lens": .25, "strip_w": .16, "bulb0": .22, "bulb1": .22, "bulb2": .22, "dome_r": 0.03, "dome_g": 0.03}
LIGHTS = {"base": BASE, "bad": BAD, "good": GOOD, "hush": HUSH}
B = (0, -0.05, 3.25)
VIEWS = {
    # name: camera
    "hook": {"pos": (-0.9, -12.9, 1.55), "to": B, "fov": 29, "px": [540, 560]},
    "hall": {"pos": (-2.9, -13.6, 3.3), "to": (0, -1, 3.0), "fov": 40, "px": [540, 760]},
    "push": {"pos": (0.9, -6.9, 2.0), "to": B, "fov": 50, "px": [540, 700]},
    "rake_r": {"pos": (4.7, -4.1, 2.35), "to": (-0.05, 0, 3.2), "fov": 41, "px": [540, 760], "focus": (0.2, 0, 3.25), "ap": 40},
    "macro": {"pos": (2.0, -2.0, 2.85), "to": (0.62, -0.1, 3.25), "fov": 48, "px": [540, 780], "focus": (0.6, -0.15, 3.25), "ap": 45},
    "slam": {"pos": (-0.85, -6.5, 1.55), "to": B, "fov": 53, "px": [540, 760]},
    "seats": {"pos": (-1.9, -1.2, 2.3), "to": (1.0, -9.0, 1.9), "fov": 58, "px": [540, 900], "focus": (1.5, -8, 1)},
    "rake_l": {"pos": (-4.4, -4.6, 3.6), "to": (0.0, 0, 3.2), "fov": 40, "px": [540, 800], "focus": (-0.4, 0, 3.25), "ap": 40},
    "crane": {"pos": (1.4, -7.4, 7.0), "to": (0, 0, 3.1), "fov": 40, "px": [540, 640]},
    "over_cam": {"pos": (4.3, -10.6, 2.25), "to": B, "fov": 31, "px": [500, 640]},
    "fact": {"pos": (0.15, -7.3, 0.85), "to": B, "fov": 49, "px": [540, 800]},
    "dome": {"pos": (2.9, -5.6, 1.70), "to": (0.0, -0.1, 3.2), "fov": 46, "px": [540, 620]},
    "track_a": {"pos": (-2.6, -2.6, 2.75), "to": (-1.05, 0, 3.25), "fov": 44, "px": [540, 780], "focus": (-1.1, 0, 3.25), "ap": 40},
    "track_b": {"pos": (0.9, -4.6, 2.75), "to": (-0.1, 0, 3.25), "fov": 62, "px": [540, 780], "focus": (0, 0, 3.25), "ap": 40},
    "sign": {"pos": (1.9, -5.0, 1.15), "to": (0, -0.1, 2.75), "fov": 57, "px": [540, 760], "focus": (0, -0.1, 2.3)},
    "end": {"pos": (0.5, -7.6, 2.4), "to": (0, -0.1, 3.0), "fov": 47, "px": [540, 700]},
    "end_b": {"pos": (-0.5, -11.8, 2.9), "to": (0, -0.1, 2.75), "fov": 38, "px": [540, 760]},
}
