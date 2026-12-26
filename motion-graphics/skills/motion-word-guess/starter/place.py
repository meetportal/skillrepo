"""Starter set: a five slot board on a workshop wall, wrong letters drop into a tray. Replace the world, keep the pattern:
build(S) makes things once, plan(F) names the moments, act(A, t) says where moving things are at t, sounds(F) adds their sounds."""
import math

import word_core as wc
from word_board import Board
from word_core import R, T

HW, FRONT, BACK = 0.46, -0.10, 0.30


def build(S):
    S.mat("oak", (0.80, 0.72, 0.62), 0.8, scan="american_walnut_veneer", scale=0.8, turn=True)
    S.mat("wall", (0.55, 0.60, 0.62), 0.9, scan="painted_plaster_wall", scale=1.8); S.mat("floor", (0.7, 0.7, 0.7), 0.8, scan="concrete_floor_worn_001", scale=2.0)
    S.mat("cream", (0.78, 0.68, 0.48), 0.3, wear=0.15); S.mat("dark", (0.03, 0.03, 0.035), 0.4, wear=0.3)
    # tiles leave through the floor of their slot and tumble into the tray; walls are only for the physics
    walls = [dict(at=(0, BACK + 0.05, 0.9), size=(1.2, 0.1, 1.6)), dict(at=(0, FRONT - 0.01, 1.05), size=(1.2, 0.03, 0.5)), dict(at=(-HW - 0.05, 0.1, 0.8), size=(0.1, 1, 1.8)), dict(at=(HW + 0.05, 0.1, 0.8), size=(0.1, 1, 1.8)),
             dict(at=(0, 0.1, 0.36), size=(1.2, 0.6, 0.08), rot=-6), dict(at=(0, FRONT - 0.01, 0.46), size=(1.2, 0.03, 0.16))]
    B = Board(S, "board", at=(0, 0, 1.45), answer="LIGHT", drop=0.7, pit=dict(walls=walls, old=5, room=(-HW, HW, FRONT, BACK, 0.42, 0.8)))

    def bar(x0, x1, z0, z1, mat, y0=FRONT, y1=BACK, r=0.006):
        S.box(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), mat, r)
    for s in (-1, 1):
        bar(*sorted((s * HW, s * (HW + 0.09))), 0.0, 2.3, "oak", FRONT - 0.02)
    bar(-HW, HW, 1.58, 1.634, "oak", FRONT, FRONT + 0.03); bar(-HW, HW, 1.886, 2.3, "oak", FRONT, FRONT + 0.03); bar(-HW, HW, 1.26, 1.312, "brass", FRONT, -0.05); bar(-HW, HW, 0.80, 1.26, "oak", FRONT, FRONT + 0.03)
    bar(-HW, HW, 0.0, 0.52, "oak", FRONT - 0.02, FRONT); bar(-HW, HW, 0, 2.3, "dark", BACK, BACK + 0.02, 0); S.box((0, 0.1, 0.36), (2 * HW, 0.6, 0.08), "dark", 0.003, m=wc.about((0, 0.1, 0.36), R("x", -6)))
    for k in range(6):
        x = (k - 2.5) * (B.tile[0] + B.gap); bar(x - 0.005, x + 0.005, 1.30, 1.59, "brass", FRONT - 0.004, 0.11, 0.003)
    bar(-HW, HW, 1.3, 1.6, "dark", 0.11, 0.12, 0)
    sign = S.mover("sign"); sign.box((0, 0, 0), (0.86, 0.04, 0.24), "dark", 0.006); sign.text("WHAT IS MISSING?", (0, -0.02, 0), 0.115, "cream", width=0.78); sign.text("THERE IT IS", (0, -0.02, 0), 0.13, "cream", width=0.78, m=R("x", 180))
    S.box((0, 0.36, 1.6), (8, 0.02, 4), "wall", 0); S.box((0, -2, -0.01), (8, 6, 0.02), "floor", 0)
    S.model("wooden_stool_01", (0.95, -0.35, 0), 30); S.model("wall_clock", (-1.15, 0.33, 2.0), 0)
    S.light("key", (-1.5, -1.8, 2.8), (0, 0, 1.3), (0.6, 0.5), 60, (1.0, 0.82, 0.60), cone=0.5); S.light("fill", (1.2, -3, 1.6), (0, 0, 1.3), (1.5, 1.6), 14, (0.65, 0.8, 1.0), seen=0.3)
    S.light("slot", (0, FRONT - 0.13, 1.66), (0, 0.02, 1.41), (0.86, 0.03), 3.5, (1.0, 0.86, 0.66), seen=0); S.light("tray", (0, 0.1, 0.80), (0, 0.05, 0.4), (0.7, 0.12), 6, (1.0, 0.05, 0.02), seen=0)


def plan(F):
    F.m = dict(sign=max(x for x in F.S.boards["board"].guesses[-1]["turn"] if x) + 0.6)


def act(A, t):
    m = A.film.m
    A.move("sign", lambda q: T(0, FRONT - 0.035, 1.76) @ R("x", -180 * wc.smooth(wc.ramp(q, m["sign"], m["sign"] + 0.42))))


def sounds(F):
    return [(F.m["sign"], "sign", -17, 0, 1.0)]
