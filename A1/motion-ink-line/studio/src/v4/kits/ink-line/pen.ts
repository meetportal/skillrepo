import { Line } from "./curve";
import { clamp, mix } from "./ease";

export type PenName = "point" | "broad" | "brush" | "round" | "line";
export const PENS: Record<PenName, { hair: number; angle?: number; dry: number; press: number }> = {
  /** pointed nib: hair line up, full weight down */ point: { hair: 0.24, dry: 0, press: 1.25 },
  /** edged nib held at 40 degrees */ broad: { hair: 0.16, angle: 40, dry: 0.1, press: 1 },
  /** soft round brush: heavy, thins and runs dry when it is quick */ brush: { hair: 0.42, dry: 0.75, press: 0.9 },
  /** the pointed nib as one draws with it: every direction has body; forms take it by themselves when the film writes with point or broad */ line: { hair: 0.46, dry: 0, press: 1 },
  /** even line with a little life */ round: { hair: 0.8, dry: 0, press: 1 },
};
/** A line with everything a pen adds. `t`: time from 0 to 1, `w`: width in px, `slow`: 0 quick to 1 standing, `dry`: 0 full brush to 1 empty. */
export type Stroke = Line & { w: number[]; t: number[]; slow: number[]; dry: number[]; h: number[]; len: number; cost: number };

const both = (v: number[], up: boolean[], step: number[], reach: number) => {
  // exponential smoothing forwards and backwards inside each stroke
  const a = v.slice(), b = v.slice();
  for (let i = 1; i < v.length; i++) if (!up[i]) a[i] = mix(a[i - 1]!, v[i]!, 1 - Math.exp(-step[i]! / reach));
  for (let i = v.length - 2; i >= 0; i--) if (!up[i + 1]) b[i] = mix(b[i + 1]!, v[i]!, 1 - Math.exp(-step[i + 1]! / reach));
  return a.map((q, i) => (q + b[i]!) / 2);
};
/**
 * @param unit about the height of a small letter in px, or a sixth of a form: the measure for how far pressure and speed reach
 */
export const stroke = (l: Line, pen: PenName, weight: number, unit: number, dryBrush?: number, blunt?: "start" | "end" | "both"): Stroke => {
  const P = PENS[pen], n = l.x.length;
  if (!P) throw new Error(`pen "${pen}" does not exist. Use ${Object.keys(PENS).join(", ")}.`);
  const step = new Array<number>(n).fill(0), h = new Array<number>(n).fill(0);
  for (let i = 1; i < n; i++) step[i] = Math.hypot(l.x[i]! - l.x[i - 1]!, l.y[i]! - l.y[i - 1]!);
  for (let i = 0; i < n; i++) {
    let a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    if (l.up[i]) a = i; if (b > i && l.up[b]) b = i;
    h[i] = a === b ? (h[i - 1] ?? 0) : Math.atan2(l.y[b]! - l.y[a]!, l.x[b]! - l.x[a]!);
  }
  const turn = h.map((v, i) => { if (!i || l.up[i]) return 0; let d = v - h[i - 1]!; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d) / Math.max(step[i]!, 0.5); });
  const bend = both(turn, l.up, step, unit * 0.12);
  // distance to the nearer end of the stroke it belongs to
  const ends = new Array<number>(n).fill(1e9), run = new Array<number>(n).fill(0);
  let d = 0; for (let i = 0; i < n; i++) { d = l.up[i] || !i ? 0 : d + step[i]!; ends[i] = d; run[i] = d; }
  d = 0; for (let i = n - 1; i >= 0; i--) { d = i === n - 1 || l.up[i + 1] ? 0 : d + step[i + 1]!; ends[i] = Math.min(ends[i]!, d); }
  const whole = run.slice(); for (let i = n - 2; i >= 0; i--) if (!l.up[i + 1]) whole[i] = whole[i + 1]!;
  let first = n - 1, last = 0; for (let i = 1; i < n; i++) if (l.up[i]) { first = Math.min(first, i - 1); last = i; } // samples of the first and the last stroke
  // the hand: slow in curves (one third power law), slow at the ends of a stroke
  const speed = both(bend.map((k, i) => clamp(Math.pow(1.6 / (k * unit + 0.55), 1 / 3), 0.35, 1.5) * (0.4 + 0.6 * clamp(ends[i]! / (unit * 0.5)))), l.up, step, unit * 0.08);
  const press = both(h.map((a) => P.angle === undefined ? Math.pow(clamp(Math.sin(a) * 1.08), P.press) : Math.abs(Math.sin(a + (P.angle * Math.PI) / 180))), l.up, step, unit * (P.angle === undefined ? 0.13 : 0.03));
  const w = press.map((p, i) => {
    let v = P.hair + (1 - P.hair) * p;
    if (pen === "brush") v *= 1.12 - 0.24 * clamp(speed[i]! - 0.4);
    if (pen === "line") v *= 0.86 + 0.34 * clamp(1.25 - speed[i]!);
    if (pen === "round") v = 0.92 + 0.16 * p - 0.1 * clamp(speed[i]! - 0.6);
    // blunt ends do not taper, so that two marks join without a waist
    const free = blunt === undefined ? ends[i]! : Math.min(blunt === "end" || i > first ? run[i]! : 1e9, blunt === "start" || i < last ? (whole[i]! - run[i]!) : 1e9);
    const e = clamp(free / (weight * 0.9) + 0.02);
    // a dot: set down, not drawn
    if (whole[i]! < weight * 0.9) return weight * 1.12;
    return Math.max(1.2, weight * v * (0.5 + 0.5 * Math.sqrt(e)));
  });
  const t = new Array<number>(n).fill(0);
  let mean = 0; for (const s of speed) mean += s / n;
  for (let i = 1; i < n; i++) t[i] = t[i - 1]! + (l.up[i] ? step[i]! * 0.42 / mean + unit * 0.28 : step[i]! / speed[i]!);
  const cost = t[n - 1] || 1, amount = dryBrush ?? P.dry;
  const dry = speed.map((s, i) => clamp(amount * clamp((whole[i]! / weight - 3) / 5) * (clamp((s - 0.72) / 0.6) * 0.75 + 0.25 * clamp(run[i]! / (unit * 9)))));
  return { ...l, w, h, dry, slow: speed.map((s) => clamp(1.25 - s)), t: t.map((v) => v / cost), len: step.reduce((a, b) => a + b, 0), cost };
};
