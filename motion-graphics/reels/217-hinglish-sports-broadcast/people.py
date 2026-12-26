"""People on the roofs: the dressed MakeHuman figures of tools/cast_people.py, moved by numbers in every frame."""
import math, sys, pathlib, functools
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
import cast_people as CP
from world import Actor, rot, D

# arms as dicts for cast_people: hand targets from the head joint, x outward, y up, z to the front (dm)
def arms(t, ph, kind, k=1.0):
    w = math.sin(6.3 * t + ph) * k; v = math.sin(5.1 * t + ph * 2.3) * k
    if kind == "cheer": return dict(spine=(-5 + 3 * w, 4 * v, 0), head=(-14, 4 * v, 0), handL=("head", (2.9 + .5 * w, 4.9 + .5 * v, .6)), handR=("head", (2.5 + .6 * v, 5.3 + .5 * w, .7)), elbow=(1, .1, .2), curl=30 + 25 * w)
    if kind == "one": return dict(spine=(-3 + 2 * w, 6 * v, 0), head=(-16, 0, 0), handL=("hip", (2.7, -1.0, .8)), handR=("head", (1.7 + .9 * w, 5.6 + .3 * v, .8)), elbowR=(1, .1, .3), elbow=(1, 0, -.5), curl=75)
    if kind == "point": return dict(spine=(-2, -5, 0), head=(-15, -6, 0), handL=("hip", (2.2, 1.0, .4)), handR=("head", (2.7 + .1 * w, 3.7 + .1 * v, 3.9)), elbowR=(1, -.3, .2), elbow=(1.2, 0, -.8), curl=25)
    if kind == "clap": return dict(spine=(0, 3 * v, 0), head=(-12, 0, 0), hand=("head", (.75 + .55 * abs(w), 1.2, 3.0)), elbow=(1, -.7, 0), curl=6)
def fly_pose(tug=0):
    """Left hand holds the spool, right hand has the string high in front."""
    return dict(spine=(-5 - 7 * tug, 4, 0), head=(-20 + 3 * tug, 3, 0), handR=("head", (1.45 + .2 * tug, 3.1 - 1.2 * tug, 2.3 - 1.1 * tug)), handL=("head", (.9, -4.1, 3.5 - .4 * tug)), elbowR=(1, -.35, .1), elbowL=(1, -.8, -.3), elbow=(1, -.8, 0), curl=88)
def calm_pose(t): return dict(spine=(12, 2 * math.sin(.8 * t), 0), head=(6 - 5 * math.sin(.6 * t), 6 * math.sin(.5 * t), 0), handL=("head", (1.1, -4.2, 3.3)), handR=("head", (1.3, -3.6 + .25 * math.sin(2 * t), 3.6)), elbow=(1, -.8, 0), curl=70)

LOOK = [dict(outfit="male_casualsuit02", hair="short02", skin="young_african_male", dye=(.42, .05, .04)), dict(outfit="female_casualsuit01", hair="ponytail01", skin="young_african_female", dye=(.42, .20, .03)),
        dict(outfit="male_casualsuit05", hair="short04", skin="young_asian_male", dye=(.03, .16, .24)), dict(outfit="male_casualsuit03", hair="short02", skin="middleage_african_male", dye=(.34, .32, .27)),
        dict(outfit="female_casualsuit02", hair="braid01", skin="young_asian_female", dye=(.30, .04, .18)), dict(outfit="male_casualsuit04", hair="short03", skin="young_african_male", dye=(.05, .18, .08))]

def person(name, at, turn=0, pose=None, look=0, tall=.5, size=1.0, hop=None):
    """pose(t) -> pose dict; the figure looks to +y (away from the lens); hop(t) -> metres."""
    P = CP.Person(name, tall=tall, **LOOK[look % len(LOOK)]); P.parts = [q for q in P.parts if q[0] != "eyebrows"]; R = rot(0, 0, math.pi + turn); at = np.array(at, float); at[2] -= size * min(q[:, 2].min() for q in P.pose(stand=1.0))
    fv = P.parts[0][3]["faceVerts"].reshape(-1, 4); S = P.parts[0][1]; nb = [int(k) for q in fv if 0 in q for k in q if k != 0]     # vertex 0 of the pack is torn away by the body targets
    if nb: S = S.copy(); S[0] = S[nb].mean(0); P.parts[0][1] = S
    @functools.lru_cache(4)
    def v(t):
        q = np.concatenate(P.pose(pose(t))); q = q * size @ R.T + at
        if hop: q[:, 2] += hop(t)
        return q
    ob = P.to_blender(P.pose(pose(0.0)))
    for m in ob.data.materials:
        b = m.node_tree.nodes.get("Principled BSDF")
        if b: b.inputs["Subsurface Weight"].default_value = 0
    a = Actor.of(ob, v); a.person = P; a.R, a.at, a.size = R, at, size
    def hand(t, side):
        """middle of the fist in the scene"""
        _, X = P.solve(pose(t)); b = X[f"finger3-1.{side}"] if f"finger3-1.{side}" in X else X[f"wrist.{side}"]; return np.array([b[0], -b[2], b[1]]) * .1 * size @ R.T + at
    a.hand = hand; return a
