// Plain parts: for `draw` in a pose. Middle at 0,0 in px unless the line says otherwise.
import { Line, Pt, rounded } from "./letters";
/** A level stroke. */ export const bar = (w: number): Line[] => [{ p: [[-w / 2, 0], [w / 2, 0]] }];
/** An upright stroke, foot at 0,0. */ export const post = (h: number): Line[] => [{ p: [[0, -h], [0, 0]] }];
/** A dot as large as the weight. */ export const dot = (): Line[] => [{ p: [[0, 0], [0, 0]] }];
/** A ring, or an ellipse. */ export const ring = (rx: number, ry = rx): Line[] => [{ ring: true, p: Array.from({ length: 97 }, (_, i): Pt => [Math.cos((i / 48) * Math.PI) * rx, -Math.sin((i / 48) * Math.PI) * ry]) }];
/** A bowl, open at the top; negative h is a bridge, open at the bottom. */ export const bow = (w: number, h: number): Line[] => [{ p: Array.from({ length: 49 }, (_, i): Pt => [-Math.cos((i / 48) * Math.PI) * (w / 2), Math.sin((i / 48) * Math.PI) * h]) }];
/** n waves, w wide, h high. */ export const wave = (w: number, h: number, n = 2): Line[] => [{ p: Array.from({ length: 121 }, (_, i): Pt => [(i / 120 - 0.5) * w, -Math.sin((i / 120) * n * 2 * Math.PI) * (h / 2)]) }];
/** A line over corners; `r` rounds them. */ export const way = (p: Pt[], r = 0): Line[] => [{ p: rounded(p.map(([x, y]) => [x, y] as [number, number]), r || 0) }];
/** n dots in a row. */ export const dots = (n: number, gap: number): Line[] => Array.from({ length: n }, (_, i) => ({ p: [[(i - (n - 1) / 2) * gap, 0], [(i - (n - 1) / 2) * gap, 0]] as Pt[] }));
/** Several parts as one form, each moved by [dx, dy]. */ export const join = (...q: [Line[], number, number][]): Line[] => q.flatMap(([l, dx, dy]) => l.map((s) => ({ ...s, p: s.p.map(([x, y]): Pt => [x + dx, y + dy]) })));
