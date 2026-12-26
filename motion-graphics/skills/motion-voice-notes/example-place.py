"""A workshop bench at night: one hanging lamp, a window with a little blue behind it."""
import math


def build(T, spec):
    hide = set(spec.get("hide", []))
    wood = T.mirrors(T.surface("wood_table_worn", 0.95, 0.45))
    dark = T.surface("dark_wooden_planks", 1.1, 0.5, tint=(0.6, 0.5, 0.42))
    board = T.surface("brown_planks_09", 1.3, 0.6)
    steel = T.mat("steel", (0.55, 0.55, 0.56), 0.28, 1.0, 0.3)
    black = T.mat("black iron", (0.03, 0.03, 0.035), 0.42, 0.8, 0.3)
    enamel = T.mat("enamel", (0.02, 0.09, 0.07), 0.25)
    white = T.mat("shade inside", (0.75, 0.70, 0.60), 0.5)
    red = T.mat("red handle", (0.42, 0.03, 0.015), 0.35)
    yellow = T.mat("yellow handle", (0.55, 0.26, 0.02), 0.35)
    ash = T.surface("wood_table_001", 0.4, 0.4)

    # bench, drawers under it, wall, floor
    T.quad([(-1.1, -0.42, 0), (1.1, -0.42, 0), (1.1, 0.52, 0), (-1.1, 0.52, 0)], wood)      # only the top mirrors
    T.box((0, 0.05, -0.0255), (2.2, 0.94, 0.049), dark)
    T.box((0, 0.56, -0.02), (2.6, 0.10, 0.04), dark)
    T.box((-1.32, -0.2, 0.45), (0.05, 1.7, 2.8), board)
    T.table = [(-1.1, 1.1, -0.42, 0.52)]
    T.box((0, 0.12, -0.50), (2.1, 0.76, 0.88), dark)
    for x in (-0.70, 0.0, 0.70):
        T.box((x, -0.275, -0.18), (0.64, 0.03, 0.20), board)
        T.tube((x - 0.07, -0.315, -0.18), (x + 0.07, -0.315, -0.18), 0.007, steel)
    T.floor(-3, 3, -3, 0.62, T.surface("old_wood_floor", 1.4, 0.6), -0.94)
    T.box((0.55, 0.62, 0.45), (1.9, 0.05, 2.8), board)
    T.box((-1.55, 0.62, 0.45), (1.0, 0.05, 2.8), board)
    T.box((-0.725, 0.62, 1.35), (0.65, 0.05, 1.0), board)
    T.box((-0.725, 0.62, -0.25), (0.65, 0.05, 1.3), board)
    # window: frame bars and the night behind
    for x in (-1.04, -0.72, -0.41):
        T.box((x, 0.60, 0.62), (0.03, 0.06, 0.50), dark)
    for z in (0.39, 0.62, 0.86):
        T.box((-0.725, 0.60, z), (0.66, 0.06, 0.03), dark)
    T.box((-0.725, 0.95, 0.62), (0.9, 0.01, 0.8), T.emit("night", (0.10, 0.22, 0.60), 0.5, "night"))
    T.lamp("night", (-0.70, 0.75, 0.80), (-0.1, -0.2, 0), 5, (0.35, 0.55, 1.0), (0.5, 0.4))

    # the one lamp
    lx, ly, lz = 0.30, 0.24, 0.56
    T.lathe((lx, ly, lz), [(0.150, 0.0), (0.146, 0.012), (0.060, 0.090), (0.030, 0.105), (0.026, 0.150), (0.0005, 0.152)], enamel, 64)
    T.lathe((lx, ly, lz), [(0.149, 0.001), (0.143, 0.010), (0.058, 0.086), (0.0005, 0.088)], white, 64)
    T.ball((lx, ly, lz + 0.022), 0.030, T.emit("bulb", (1.0, 0.52, 0.20), 45, "lamp"))
    T.lamp("lamp", (lx, ly, lz - 0.02), (lx - 0.12, ly - 0.10, 0), 9, (1.0, 0.58, 0.27), (0.16, 0.16), spread=150)
    T.curve([(lx, ly, lz + 0.15), (lx + 0.01, ly, 1.0), (lx, ly, 1.8)], 0.004, black)

    # shelf with jars, tools on the wall
    T.box((0.50, 0.53, 0.70), (1.25, 0.15, 0.025), dark)
    glass = T.glass("jar", (0.85, 0.95, 0.92))
    for x, r, h, m in ((-0.03, 0.036, 0.10, steel), (0.07, 0.042, 0.13, yellow), (0.60, 0.040, 0.12, red), (0.71, 0.036, 0.09, steel)):
        T.lathe((x, 0.52, 0.7135), [(r, 0), (r, h), (r * 0.85, h + 0.008), (r * 0.85, h + 0.012)], glass, 40)
        T.lathe((x, 0.52, 0.7255 + h), [(r * 0.9, 0), (r * 0.9, 0.018), (0.0005, 0.019)], black, 40)
        for k in range(60):                              # screws, washers and bits in the jar
            a, q, z = k * 2.4, r * 0.78 * ((k * 0.37) % 1) ** 0.5, 0.72 + h * 0.6 * k / 60
            c = (x + q * math.cos(a), 0.52 + q * math.sin(a), z)
            T.tube(c, (c[0] + 0.010 * math.cos(a * 3), c[1] + 0.010 * math.sin(a * 3), z + 0.008), 0.004, m, 8)
    if "tools" not in hide:
        # hammer
        T.tube((-0.22, 0.575, 0.34), (-0.22, 0.575, 0.61), 0.012, ash)
        T.box((-0.22, 0.570, 0.62), (0.12, 0.032, 0.034), black)
        # screwdrivers in a row
        for i, m in enumerate((red, yellow, red)):
            x = -0.08 + i * 0.075
            T.tube((x, 0.575, 0.51), (x, 0.575, 0.61), 0.013, m)
            T.tube((x, 0.575, 0.38), (x, 0.575, 0.51), 0.004, steel)
        # saw
        T.prism([(0.20, 0.58), (0.62, 0.50), (0.62, 0.44), (0.20, 0.45)], 0.572, 0.575, steel)
        T.prism([(0.10, 0.60), (0.21, 0.60), (0.21, 0.44), (0.12, 0.44)], 0.562, 0.585, ash, bevel=0.004)
    # on the bench
    T.model("oil_tin", (-0.46, 0.27, 0), 70, 1.0)
    T.model("metal_jug", (0.62, 0.36, 0), 30, 0.75)
    T.model("wooden_crate_01", (-0.72, 0.36, 0), 6, 0.55)
    if "mug" not in hide:
        mx, my = 0.36, -0.20
        T.lathe((mx, my, 0), [(0.036, 0), (0.040, 0.004), (0.041, 0.088), (0.038, 0.088), (0.037, 0.070), (0.0005, 0.069)], enamel, 64)
        T.curve([(mx + 0.038, my, 0.075), (mx + 0.068, my, 0.066), (mx + 0.066, my, 0.030), (mx + 0.038, my, 0.020)], 0.0045, enamel)
    if "near" not in hide:
        # chisel and screws close to the usual camera
        T.tube((0.10, -0.335, 0.014), (0.20, -0.30, 0.014), 0.014, yellow)
        T.tube((0.20, -0.30, 0.014), (0.33, -0.255, 0.006), 0.005, steel)
        for x, y, a in ((-0.02, -0.27, 0.4), (0.03, -0.32, 1.7), (-0.05, -0.34, 2.6), (0.06, -0.25, 3.0)):
            T.tube((x, y, 0.003), (x + 0.026 * math.cos(a), y + 0.026 * math.sin(a), 0.003), 0.0022, steel)
            T.tube((x, y, 0.004), (x - 0.002 * math.cos(a), y - 0.002 * math.sin(a), 0.004), 0.005, steel)
    if "main" not in hide:
        T.phone("main", (-0.21, -0.25, 0.0015), 0, 66)
        T.box((-0.21, -0.20, 0.03), (0.09, 0.035, 0.06), ash)
    T.sky = {"hdri": "qwantani_dusk_2_puresky", "strength": 0.05, "tint": (0.5, 0.66, 1.3), "rot": 0}
