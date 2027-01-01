import { Knot } from "./curve";

/** Forms as the way of a pen. All start at 0,0 or left of it, y down, in px. Each returns an SVG path or knots for `draw`. */
export type Form = string | Knot[] | [number, number][];
const k = (x: number, y: number, dir?: number, corner?: boolean, lift?: boolean): Knot => ({ x, y, dir, corner, lift });
const n1 = (v: number) => Math.round(v * 10) / 10;

/** A letter in one go: round the sheet from the top left corner, then the flap; `flap`: how deep it reaches, 1 the whole sheet, negative stands open like a roof. Middle at 0,0. */
export const envelope = (w: number, h: number, flap = 0.6): Form => { const a = w / 2, b = h / 2; return `M ${-a} ${-b} L ${-a} ${b} L ${a} ${b} L ${a} ${-b} L ${-a} ${-b} L 0 ${n1(h * (flap - 0.5))} L ${a} ${-b}`; };
/** A gate is two strokes: left post, right post. Foot of the gate at y 0, middle at x 0. */
export const gate = (w: number, h: number): Form => `M ${-w / 2} ${-h} L ${-w / 2} 0 M ${w / 2} ${-h} L ${w / 2} 0`;
/** What makes an N of it. */
export const bar = (w: number, h: number): Form => `M ${-w / 2} ${-h} L ${w / 2} 0`;
/** One house on the road, without lifting: comes from the left on the ground, wall, roof, wall, goes on. Starts at 0,0 and ends at `w`+2*`lead`, 0. */
export const house = (w: number, h: number, lead = 40): Form => `M 0 0 L ${lead} 0 L ${lead} ${-h * 0.56} L ${lead + w / 2} ${-h} L ${lead + w} ${-h * 0.56} L ${lead + w} 0 L ${2 * lead + w} 0`;
/** A street of houses in one line: `[[w, h], ...]` with `lead` px of road between them. */
export const street = (houses: [number, number][], lead = 70): Form => { let x = lead, d = "M 0 0"; for (const [w, h] of houses) { d += ` L ${x} 0 L ${x} ${-h * 0.56} L ${x + w / 2} ${-h} L ${x + w} ${-h * 0.56} L ${x + w} 0`; x += w + lead; } return `${d} L ${x} 0`; };
/** A house as an open letter: the same way of the pen as `envelope`, with the flap up. `becomes` the envelope of the same size: the roof folds down. */
export const openLetter = (w: number, h: number, roof = 0.65): Form => envelope(w, h, -roof);
/** Any smooth way through points: a road, a string, a hill. */
export const road = (points: [number, number][]): Form => points.map(([x, y]) => k(x, y));
/** A row of loops, as one tries a new pen. */
export const loops = (n: number, w: number, h: number): Form => { const o: Knot[] = [k(0, 0, -30)], s = w / n; for (let i = 0; i < n; i++) o.push(k(s * (i + 0.9), -h * 0.6, -90), k(s * (i + 0.55), -h, 180), k(s * (i + 0.25), -h * 0.5, 90), k(s * (i + 0.75), 0, 0)); o.push(k(w + s * 0.5, -h * 0.35, -45)); return o; };
/** The sweep under a name: out to the right, back under itself, and away. */
export const flourish = (w: number): Form => [k(0, 0, 25), k(w * 0.35, -w * 0.02, -6), k(w * 0.9, -w * 0.045, -20), k(w * 0.985, -w * 0.1, -100), k(w * 0.9, -w * 0.125, 178), k(w * 0.5, w * 0.03, 160), k(w * 0.2, w * 0.1, 178), k(w * 0.13, w * 0.075, -80), k(w * 0.24, w * 0.05, 12), k(w * 0.78, w * 0.085, -10)];
export const underline = (w: number): Form => [k(0, 0, -3), k(w * 0.5, w * 0.008, 2), k(w, -w * 0.015, -6)];
/** Crossing out: one line, or there and back. */
export const strike = (w: number, twice = false): Form => (twice ? [k(0, 0, -4), k(w, -w * 0.03, undefined, true), k(w * 0.04, w * 0.075, undefined, true), k(w * 1.02, w * 0.035)] : [k(0, 0, -5), k(w * 0.55, -w * 0.02, 0), k(w, -w * 0.04, -4)]);
export const cross = (w: number, h: number): Form => `M ${-w / 2} ${-h / 2} L ${w / 2} ${h / 2} M ${w / 2} ${-h / 2} L ${-w / 2} ${h / 2}`;
/** A knot of lines that gets denser: too much, too fast. Middle at 0,0; the same every time. */
export const scribble = (w: number, h: number, n: number, seed = 1): Form => { const r = (i: number) => { const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); }; const o: Knot[] = []; for (let i = 0; i < n; i++) { const a = i * 2.25 + r(i) * 0.9, q = 0.62 + 0.38 * r(i + 50); o.push(k(n1((Math.cos(a) * w * q) / 2), n1((Math.sin(a) * h * q) / 2))); } return o; };
export const wave = (w: number, h: number, n: number): Form => { const o: Knot[] = []; for (let i = 0; i <= n * 2; i++) o.push(k((w * i) / (n * 2), i % 2 ? -h / 2 : h / 2, 0)); return o; };
export const spiral = (r: number, n: number): Form => { const o: Knot[] = []; for (let i = 0; i <= n * 8; i++) { const a = (i * Math.PI) / 4, q = (r * i) / (n * 8); o.push(k(n1(Math.cos(a) * q), n1(Math.sin(a) * q))); } return o; };
/** A circle by hand: closes a little past its beginning. Middle at 0,0. */
export const circle = (rx: number, ry = rx): Form => [k(rx * 0.3, -ry * 0.9, 172), k(-rx, 0, 90), k(0, ry, 0), k(rx, 0, -90), k(rx * 0.08, -ry, 182), k(-rx * 0.5, -ry * 0.8, 150)];
export const tick = (w: number): Form => [k(0, 0), k(w * 0.34, w * 0.36, 60, true), k(w, -w * 0.55, -42)];
export const arrow = (w: number): Form => [k(0, 0, -8), k(w, 0, 8, true), k(w * 0.86, -w * 0.09, undefined, false, true), k(w, 0, undefined, true), k(w * 0.85, w * 0.08)];
/** A ladder: up one side, down the other, then the rungs from the bottom. Foot at y 0, middle at x 0. */
export const ladder = (w: number, h: number, n: number): Form => { let d = `M ${-w / 2} 0 L ${-w / 2} ${-h} M ${w / 2} ${-h} L ${w / 2} 0`; for (let i = 0; i < n; i++) { const y = n1((-h * (i + 0.7)) / (n + 0.4)); d += ` M ${-w / 2} ${y} L ${w / 2} ${y}`; } return d; };
/** Waves that die out to the right: a snake, a voice, a doubt that ends. */
export const calm = (w: number, h: number, n: number): Form => { const o: Knot[] = []; for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2); o.push(k(w * u, ((i % 2 ? -1 : 1) * h * Math.pow(1 - u, 1.3)) / 2, i ? 0 : -58)); } return o; };
