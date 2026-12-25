"""A stage for motion-raw reels: one desk, one light, and the things a hand can do to paper on it.

Nothing here belongs to a particular reel. A reel is reels/<id>/desk.py: its pages, its beats and which word each event lands on.
Every event also notes the sound it makes, so the cue sheet is written from the picture (tools/desk_reel.py <id> --timing).
"""
import json
import math
import os
import pathlib
import random
import time

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageFilter

import desk_scene as d

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / "out/desk/assets"
W, H = 2.10, 2.97  # a letter, in units of 10 cm


class Reel:
    """The reel being made. t(i) is the frame on which word i of the voice starts."""

    def load(self, name: str) -> None:
        self.id = name
        self.home = ROOT / "reels" / name
        self.work = ROOT / "out/desk" / name
        self.words = json.loads((ROOT / f"studio/public/vo/{name}/words.json").read_text())

    def t(self, i: int) -> int:
        return round(self.words[i]["start"] * 30) + 6

    def end(self, hold: float = 2.0) -> int:
        """The last frame: the voice, then `hold` seconds of the final page."""
        return round((self.words[-1]["end"] + hold) * 30) + 6


reel = Reel()


def lerp(a, b, u):
    return a + (b - a) * u


def clamp(v):
    return max(0.0, min(1.0, v))


class Stage:
    def __init__(self, args, wood="wood_table_worn", hdri="hotel_room", room=0.55, turn=120, sun=(4.2, 142, 34), cool=0.45, tint=1.0, sunlight=(1.0, 0.83, 0.62), true_colour=False, exposure=0.0):
        self.light = Vector((math.cos(math.radians(sun[1])), math.sin(math.radians(sun[1])), math.tan(math.radians(sun[2]))))
        self.scene = d.reset(ASSETS, args.size, round(args.size * 16 / 9), args.samples)
        d.room(ASSETS, hdri, room, turn, cool)
        self.sun = d.window(*sun, colour=sunlight)
        d.desk(ASSETS, wood, tint=tint)
        if true_colour:  # brand colours stay what they are; the default is a film curve that lets bright ink go pale
            self.scene.view_settings.view_transform = "Khronos PBR Neutral"
            self.scene.view_settings.look = "None"
        self.scene.view_settings.exposure = exposure
        self.movers = []  # (object, frame -> Matrix or None when out of shot)
        self.each = []  # (object it changes or None for the light, frame -> hashable state), run before a frame
        self.back = d.paper_material("back", None, (0.72, 0.69, 0.61))
        self.sheets = []  # (sheet, height it rests at, heat), to find pages that cut through each other
        self.live = {}  # pages that change while they lie there: name -> (sheet, frame -> picture, frame -> the part that changed)
        self.cues, self.hits, self.fire = [], [], None  # what the reel should sound like, collected while the beat is set up

    def sound(self, frame: int, name: str, db: float) -> None:
        if frame >= 0:
            self.cues.append({"frame": frame, "name": name, "db": db})

    def land(self, frame: int, db: float = -17) -> None:
        if frame > 0:
            self.sound(frame - 1, "07-slap" if len(self.hits) % 2 else "13-slap", db)
            self.hits.append(frame)

    def print(self, page: int, height: int = 1528, comp: str = "DeskArt", top: int = 0):
        """A printed page as a paper material: `height` pixels of it from `top`. 1528 is a letter; strips and envelopes are shorter."""
        return d.paper_material(f"{comp}{page}", reel.work / f"prints/{comp}/f{page:04}.png", crop=(1 - (top + height) / 1920, 1 - top / 1920))

    def cut_out(self, page: int, comp: str, box: tuple[int, int, int, int]):
        """The paper out of a frame of any other reel, without the background it was drawn on. box: x, y, width, height in pixels.
        Give the sheet the same proportions: w=2.1, h=2.1 * height / width."""
        x, y, w, h = box
        return d.paper_material(f"{comp}{page}", reel.work / f"prints/{comp}/f{page:04}.png", crop=(1 - (y + h) / 1920, 1 - y / 1920), across=(x / 1080, (x + w) / 1080))

    def living(self, s, mat, picture, part=lambda f: None):
        """A page that goes on changing: ink that is being written, a drawing that moves. picture(frame) is its print, a file as big as the first one;
        part(frame) is what changed since the frame before, as (u0, v0, u1, v1) on the page, or None when it could be anywhere."""
        tex = next(n for n in mat.node_tree.nodes if n.type == "TEX_IMAGE")
        self.live[s.o.name] = (s, picture, part)

        def show(f):
            new = pathlib.Path(picture(f)).resolve()
            old = tex.image
            if pathlib.Path(bpy.path.abspath(old.filepath)).resolve() != new:
                tex.image = bpy.data.images.load(str(new))
                bpy.data.images.remove(old)

        s.show = show

    def on(self, s, u: float, v: float, f: int, up: float = 0.0) -> Vector:
        """The point of the desk scene that lies at (u, v) of a sheet, 0..1 from its lower left corner."""
        co = np.empty(len(s.flat) * 3, np.float32)
        s.o.data.vertices.foreach_get("co", co)
        co = co.reshape(s.rows + 1, s.cols + 1, 3)
        i, j = np.clip(u, 0, 1) * s.cols, np.clip(v, 0, 1) * s.rows
        a, b = min(int(i), s.cols - 1), min(int(j), s.rows - 1)
        x, y = i - a, j - b
        p = (co[b, a] * (1 - x) + co[b, a + 1] * x) * (1 - y) + (co[b + 1, a] * (1 - x) + co[b + 1, a + 1] * x) * y
        p = next(fn for o, fn in self.movers if o == s.o)(f) @ Vector(p.tolist())
        p.z += up
        return p

    def stamp(self, tool, s, mat, hit: int, before, after, at=(0.5, 0.5), turn=0.0, size=0.5, sound="06-stamp", db=-11):
        """A rubber stamp (desk_props.stamp) comes down on a page on frame `hit` and leaves its mark: the page shows the print `before`, then `after`.
        at: middle of the mark on the sheet, 0..1 from its lower left corner. turn: degrees on the desk. size: half the mark, as a share of the page, to know what to render again."""
        self.living(s, mat, lambda f: after if f >= hit else before, lambda f: (max(0, at[0] - size), max(0, at[1] - size), min(1, at[0] + size), min(1, at[1] + size)))

        def pose(f):
            k = f - hit
            if k < -9 or k > 15:
                return None
            p = self.on(s, *at, f)
            if k < 0:
                u = (-k / 9) ** 1.5
                return Matrix.Translation(p + Vector((2.9 * u, -1.6 * u, 0.004 + 1.5 * u))) @ Euler((math.radians(-26 * u), math.radians(16 * u), math.radians(turn - 24 * u))).to_matrix().to_4x4()
            u = max(0, k - 3) / 12
            return Matrix.Translation(p + Vector((3.6 * u * u, -1.7 * u * u, 0.004 + 1.6 * u**1.3))) @ Euler((math.radians(-20 * u), math.radians(18 * u), math.radians(turn - 20 * u))).to_matrix().to_4x4()

        self.movers.append((tool, pose))
        self.sound(hit - 1, sound, db)

    def props(self, stapler=(0.8, 2.52, 78), tape=(-1.2, -2.12, 10)):
        """Things that live on the desk: (x, y, degrees), half out of frame and clear of where pages land. None leaves one out."""
        if stapler:
            d.prop(ASSETS, "vintage_stapler", *stapler)
        if tape:
            d.prop(ASSETS, "medical_tape", *tape)

    def camera(self, eye=(0.12, -2.1, 5.5), target=(0.02, 0.0, 0), focal=41, fstop=5.0):
        d.phone(eye, target, focal, fstop)

    def burn(self, mat, start: int, stop: int, x: float, y: float, rz: float, z: float, seed: int, speed=0.0125, corner=(0.95, 0.02), at: int = -40):
        """A page that lies there from the first frame, catches fire at `start` and is put out by the page that lands on it at `stop`. at: the frame it is slid in, when it was not there before."""
        fire = d.burnable(mat, corner)
        front = lambda f: 0 if min(f, stop) < start else 0.12 + (min(f, stop) - start) * speed
        s = self.toss(mat, at, x, y, rz, z, seed, covered=stop - 1, heat=lambda f: (*corner, round(front(f) - 0.25, 4)) if front(f) else None)

        def set_fire(f):
            lit = f < stop - 1
            fire(front(f), lit)
            return round(front(f), 4), lit

        self.each.append((s.o, set_fire))
        self.fire = (start, stop + 12)
        self.sound(start + 2, "07-fire", -13)
        return s

    def sunrise(self, at: int, energy: float = 11, frames: int = 26):
        """The cloud moves and the sun comes through the window. Build the stage with sun=(0.0, ...) and a little more room light."""
        self.sun.data.angle = math.radians(1.6)

        def cloud(f):
            u = clamp((f - at) / frames)
            self.sun.data.energy = energy * u * u * (3 - 2 * u)
            return round(self.sun.data.energy, 2)

        self.each.append((None, cloud))

    def toss(self, mat, at: int, x: float, y: float, rz: float, z: float, seed: int, w=W, h=H, dur=10, leave=None, corner=0.1, covered=None, tilt=0.0, heat=None):
        """A page slid onto the desk from the photographer's side: it comes in low and fast, rides on a little air, and friction stops it.
        covered: the frame the next page lands on it and presses it flat. tilt: degrees, when it rests on something at one end.
        heat: frame -> (u, v, front) while it burns."""
        self.sound(at, "07-rustle", -25)
        self.land(at + dur)
        if leave:
            self.sound(leave - 1, "07-sheet", -15)
        r = random.Random(seed)
        s = d.Sheet(f"sheet{seed}", mat, w, h)
        sx, spin, axis = r.uniform(-0.5, 0.5), r.uniform(-15, 15), r.uniform(70, 110)
        which = r.choice([(1, 1), (-1, 1), (1, -1)])
        fold = 0.045 if h > 2 else 0.0

        def pose(f):
            if f < at:
                return None
            u = clamp((f - at) / dur)
            go = 1 - (1 - u) ** 2.2
            m = Matrix.Translation((lerp(x + sx, x, go), lerp(y - 3.1 - h / 2, y, go), z + 0.5 * (1 - u) ** 1.7))
            if leave and f >= leave:
                g = (f - leave) / 9
                m = Matrix.Translation((x + 4.2 * g * g + 0.3 * g, y + 0.9 * g * g, z + 0.35 * g))
                return m @ Euler((math.radians(tilt), math.radians(-14 * min(1, g * 2)), math.radians(rz - 38 * g * g))).to_matrix().to_4x4()
            return m @ Euler((math.radians(tilt + 7 * (1 - u)), math.radians(4 * (1 - u) * (1 if sx > 0 else -1)), math.radians(rz + spin * (1 - go)))).to_matrix().to_4x4()

        def shape(f):
            if f < at:
                return None
            u, k = clamp((f - at) / dur), max(0, f - at - dur)
            air = (1 - u) ** 0.7
            settle = math.exp(-k / 2.2) * math.cos(k * 1.1) if u == 1 and k < 9 else 0
            press = 1 - clamp((f - covered + 10) / 5) if covered else 1  # flat before the next page is over it, not when it lands
            pull = clamp((f - leave) / 5) if leave else 0
            curl = (0.02 + 0.26 * air + 0.03 * settle) * press + 0.28 * pull
            lift = corner * (1 + 1.2 * air + 0.5 * settle) * press + 0.6 * pull
            hot = heat(f) if heat else None
            s.shape(curl, axis, lift, which, fold * press, 0.006 * (0.3 + 0.7 * press), hot, 0.17 * press)
            low = min((pose(f) @ v.co).z for v in s.o.data.vertices)
            s.sink = (z - 0.012 * (tilt != 0)) - low if tilt == 0 or u < 1 else 0.0
            return round(curl, 4), round(lift, 4), round(press, 3), hot

        s.sink = 0
        self.sheets.append((s, z, heat))
        self.each.append((s.o, shape))
        self.movers.append((s.o, lambda f: (Matrix.Translation((0, 0, s.sink)) @ m) if (m := pose(f)) else None))
        return s

    def deal(self, o, at: int, x: float, y: float, rz: float, z: float, seed: int, dur=11):
        """Slid in along the desk and stopped by friction, like dealing a card."""
        self.sound(at + 2, "06-slide", -21)
        r = random.Random(seed)
        sx, spin = r.uniform(-0.7, 0.7), r.uniform(-50, 50)

        def pose(f):
            if f < at:
                return None
            u = 1 - (1 - clamp((f - at) / dur)) ** 2.4
            return Matrix.Translation((lerp(x + sx, x, u), lerp(-4.2, y, u), z)) @ Matrix.Rotation(math.radians(rz + spin * (1 - u)), 4, "Z")

        self.movers.append((o, pose))

    def rain(self, objs, at: int, until: int, floor: float, cx: float, cy: float, gap: int, seed: int, spread=(0.3, 0.34)):
        """Envelopes chucked in low from beside the camera, one after another. Bullet decides how they slide, hit and pile up."""
        r = random.Random(seed)
        s = self.scene
        s.gravity = (0, 0, -42)
        bpy.ops.rigidbody.world_add()
        s.rigidbody_world.substeps_per_frame = 40
        s.rigidbody_world.solver_iterations = 60
        s.rigidbody_world.point_cache.frame_start = at - 1
        s.rigidbody_world.point_cache.frame_end = until

        def body(o, kind):
            bpy.context.view_layer.objects.active = o
            bpy.ops.rigidbody.object_add(type=kind)
            b = o.rigid_body
            b.collision_shape, b.friction, b.restitution, b.use_margin, b.collision_margin = "BOX", 0.6, 0.02, True, 0.003

        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, floor - 0.5), scale=(20, 20, 1))
        slab = bpy.context.object
        body(slab, "PASSIVE")
        go = {}
        for i, o in enumerate(objs):
            side = 1 if i % 2 else -1
            aim = Vector((cx + r.uniform(-1, 1) * spread[0], cy + r.uniform(-1, 1) * spread[1], 0))
            start = Vector((side * 2.6, cy - r.uniform(0.6, 1.4), floor + 0.75))
            v = (aim - start) * r.uniform(0.086, 0.094)
            v.z = 0
            turn, spin = r.uniform(-28, 28), r.uniform(-2.2, 2.2)
            go[o.name] = at + i * gap
            self.sound(go[o.name] + 4, ("13-slap", "07-slap", "06-slide")[i % 3], -21 - i % 2 * 2)
            body(o, "ACTIVE")
            o.rigid_body.mass, o.rigid_body.linear_damping, o.rigid_body.angular_damping = 0.05, 0.12, 0.6
            o.rigid_body.kinematic = True
            o.rigid_body.keyframe_insert("kinematic", frame=at - 1)
            o.rigid_body.keyframe_insert("kinematic", frame=go[o.name] - 1)
            o.rigid_body.kinematic = False
            o.rigid_body.keyframe_insert("kinematic", frame=go[o.name])
            for f in range(at - 1, go[o.name] + 1):
                k = min(0, f - go[o.name])
                o.location = start + v * max(k, -4)
                o.rotation_euler = (math.radians(5), math.radians(-6 * side), math.radians(turn + spin * max(k, -4)))
                o.keyframe_insert("location", frame=f)
                o.keyframe_insert("rotation_euler", frame=f)
        track = {o.name: {} for o in objs}
        for f in range(at - 1, until + 1):
            s.frame_set(f)
            dg = bpy.context.evaluated_depsgraph_get()
            for o in objs:
                m = o.evaluated_get(dg).matrix_world.copy()
                old = track[o.name].get(f - 1)
                still = old and f > go[o.name] + 4 and (m.translation - old.translation).length < 0.0015 and m.to_quaternion().rotation_difference(old.to_quaternion()).angle < 0.002
                track[o.name][f] = old if still else m
        bpy.ops.rigidbody.world_remove()
        bpy.data.objects.remove(slab)
        for o in objs:
            self.movers.append((o, lambda f, k=track[o.name], g=max(at - 1, go[o.name] - 4): None if f < g else k[min(f, until)]))

    def box(self, o, poses) -> list[tuple[float, float]]:
        """Where an object and its shadow land in the picture, for every pose given."""
        pts = []
        for m in poses:
            for c in o.bound_box:
                p = m @ Vector(c)
                p.z = max(p.z, 0)
                for q in (p, p - self.light * (p.z / self.light.z)):
                    v = world_to_camera_view(self.scene, self.scene.camera, q)
                    pts.append((v.x, 1 - v.y))
        return pts

    def pokes(self, frames) -> list[tuple[int, str, str, float]]:
        """Places where something shows through a page that lies above it: (frame, below, above, by how many mm)."""
        out = []
        burning = {s.o.name: heat for s, _, heat in self.sheets if heat}
        for f in frames:
            for _, e in self.each:
                e(f)
            here = {o: m for o, fn in self.movers if (m := fn(f))}
            points = {}
            for o, m in here.items():
                co = np.empty(len(o.data.vertices) * 3, np.float32)
                o.data.vertices.foreach_get("co", co)
                co = co.reshape(-1, 3)
                hot = burning[o.name](f) if o.name in burning else None
                if hot:  # what has burned away cannot show
                    s = next(s for s, _, _ in self.sheets if s.o == o)
                    flat = np.array(s.flat)
                    co = co[np.hypot(flat[:, 0] / s.w + 0.5 - hot[0], flat[:, 1] / s.h + 0.5 - hot[1]) > hot[2] + 0.02]
                points[o] = co @ np.array(m)[:3, :3].T + np.array(m)[:3, 3]
            rest = {s.o: z for s, z, _ in self.sheets}
            for s, z, _ in self.sheets:
                if s.o not in here:
                    continue
                inv = np.array(here[s.o].inverted())
                up = np.empty(len(s.flat) * 3, np.float32)
                s.o.data.vertices.foreach_get("co", up)
                up = up.reshape(s.rows + 1, s.cols + 1, 3)[..., 2]
                for o, p in points.items():
                    if o == s.o or rest.get(o, here[o].translation.z) >= z:
                        continue
                    q = p @ inv[:3, :3].T + inv[:3, 3]
                    i, j = (q[:, 0] / s.w + 0.5) * s.cols, (q[:, 1] / s.h + 0.5) * s.rows
                    on = (i > 0.3) & (i < s.cols - 0.3) & (j > 0.3) & (j < s.rows - 0.3)
                    if not on.any():
                        continue
                    i, j, h = i[on], j[on], q[on, 2]
                    a, b = np.clip(i.astype(int), 0, s.cols - 1), np.clip(j.astype(int), 0, s.rows - 1)
                    u, v = i - a, j - b
                    top = (up[b, a] * (1 - u) + up[b, a + 1] * u) * (1 - v) + (up[b + 1, a] * (1 - u) + up[b + 1, a + 1] * u) * v
                    if (by := float((h - top).max())) > 0.004:
                        out.append((f, o.name, s.o.name, round(by * 100, 1)))
        return out

    def shoot(self, frames, first: int, out: pathlib.Path, force: bool, dry: bool = False, resume: bool = False):
        work = [0, 0.0]
        s, cam_w, cam_h = self.scene, self.scene.render.resolution_x, self.scene.render.resolution_y
        base = s.cycles.samples
        last, last_path, picture, old_pts, was_moving = None, None, None, [], False
        part = out / f"part{os.getpid()}.png"
        for f in frames:
            state = {}
            for o, e in self.each:
                state["light" if o is None else o.name + "~"] = e(f)
            for name, (sheet, shown, _) in self.live.items():
                if not dry:
                    sheet.show(f)
                state[name + "@"] = str(shown(f))
            for o, fn in self.movers:
                now = fn(f)
                o.hide_render = now is None
                state[o.name] = now and tuple(round(v, 4) for row in now for v in row)
            path = out / f"{f:04}.png"
            if path.is_symlink() or not (dry or resume):
                path.unlink(missing_ok=True)
            changed = {k.rstrip("~") for k in state if last is None or state[k] != last[k]}
            if not changed and not was_moving and not force:
                if not dry:
                    path.symlink_to(last_path.name)
                continue
            for o, fn in self.movers:
                o.animation_data_clear()
                o.rotation_mode = "QUATERNION"
                prev = None
                for g in (f - 1, f, f + 1):
                    m = fn(g) or fn(f)
                    if m is None:
                        continue
                    loc, q, _ = m.decompose()
                    if prev:
                        q.make_compatible(prev)
                    prev = q
                    o.location, o.rotation_quaternion = loc, q
                    o.keyframe_insert("location", frame=g)
                    o.keyframe_insert("rotation_quaternion", frame=g)
            s.frame_set(f)
            bpy.context.view_layer.update()
            pts = [p for o, fn in self.movers if o.name in changed and fn(f) for p in self.box(o, filter(None, map(fn, (f - 1, f, f + 1))))]
            for name, (sheet, _, piece) in self.live.items():
                here = next(fn for o, fn in self.movers if o == sheet.o)(f)
                if name + "@" not in changed or name in changed or not here:
                    continue
                if piece(f):
                    u0, v0, u1, v1 = piece(f)
                    pts += [(v.x, 1 - v.y) for v in (world_to_camera_view(self.scene, self.scene.camera, self.on(sheet, a, b, f)) for a in (u0, u1) for b in (v0, v1))]
                else:
                    pts += self.box(sheet.o, [here])
            region = None
            settled = not changed
            if picture is not None and not force and "light" not in changed and not settled:
                xs, ys = zip(*(pts + old_pts or [(0.5, 0.5)]))
                pad = 0.045
                x0, x1, y0, y1 = max(0, min(xs) - pad), min(1, max(xs) + pad), max(0, min(ys) - pad * 0.6), min(1, max(ys) + pad * 0.6)
                if (x1 - x0) * (y1 - y0) < 0.75:
                    left, top = min(round(x0 * cam_w), cam_w - 64), min(round(y0 * cam_h), cam_h - 64)  # never empty, also while a page is still outside the picture
                    region = [left, top, max(round(x1 * cam_w), left + 64), max(round(y1 * cam_h), top + 64)]
            if dry:
                work[0] += 1
                work[1] += (region[2] - region[0]) * (region[3] - region[1]) / cam_w / cam_h if region else 2 if settled else 1
                picture = picture or True
                last, last_path, old_pts, was_moving = state, path, pts, not settled
                continue
            if resume and not force and path.exists():
                picture = Image.open(path).convert("RGB")
                last, last_path, old_pts, was_moving = state, path, pts, not settled
                continue
            s.render.use_border = region is not None
            if region:
                s.render.border_min_x, s.render.border_max_x = region[0] / cam_w, region[2] / cam_w
                s.render.border_min_y, s.render.border_max_y = 1 - region[3] / cam_h, 1 - region[1] / cam_h
            s.cycles.samples = base * 2 if settled else base  # a picture that is held gets a cleaner exposure
            s.cycles.seed = f
            s.render.filepath = str(part)
            t0 = time.time()
            bpy.ops.render.render(write_still=True)
            new = Image.open(part).convert("RGB")
            if region:
                mask = Image.new("L", new.size, 0)
                e = 8
                mask.paste(255, (region[0] + (e if region[0] else 0), region[1] + (e if region[1] else 0), region[2] - (e if region[2] < cam_w else 0), region[3] - (e if region[3] < cam_h else 0)))
                new = Image.composite(new, picture, mask.filter(ImageFilter.GaussianBlur(3)))
            picture = new
            picture.save(part, compress_level=2)
            os.replace(part, path)  # a render that is cut off never leaves half a picture
            print(f"SHOT {f} {time.time() - t0:.1f}s {'part' if region else 'whole'}", flush=True)
            last, last_path, old_pts, was_moving = state, path, pts, not settled
        part.unlink(missing_ok=True)
        if dry:
            print(f"DRY {first}: {len(frames)} frames, {work[0]} to render, worth {work[1]:.0f} whole ones", flush=True)
