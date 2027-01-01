/** A word whose stems are plain, equal bars on one plate and whose curves are all on the other. Alone the bars say nothing; with the second plate they are a word.
 *  const w = barWord("reply", { bar: 84, width: 190, gap: 22, xh: 560 });
 *  bars: w.bars.map((b) => ({ ink: "a", kind: "box", x: b.x, y: b.y, w: b.w, h: b.h }))      rest: { ink: "b", kind: "path", d: w.rest, x, y }
 *  Everything is measured from the left end of the baseline (y up is negative). As width + gap is the same step for every letter, the bars stand at even distances
 *  as long as letters with the stem on the left (b c e h i k l n o p r) come before letters with the stem on the right (a d q u y). */
type P = [number, number];
export type BarOpts = { bar?: number; width?: number; gap?: number; xh?: number; up?: number; down?: number; beam?: number; round?: number };
export type Bar = { x: number; y: number; w: number; h: number; ch: string };
const LEFT = "bcehilnopr", RIGHT = "adquy";
const text = (p: P[]) => { let a = 0; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; a += x * v - u * y; }); return (a < 0 ? [...p].reverse() : p).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("") + "Z"; };
const rect = (x0: number, y0: number, x1: number, y1: number) => text([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const barWord = (say: string, o: BarOpts = {}) => {
  const S = o.bar ?? 84, W = o.width ?? 190, G = o.gap ?? 22, H = o.xh ?? 560, U = o.up ?? 230, D = o.down ?? 230, T = o.beam ?? 78, R = o.round ?? 96, q = Math.max(6, R - Math.min(S, T) + 8);
  /** a bent piece in the corner x y; sx, sy point into the letter */
  const bend = (x: number, y: number, sx: 1 | -1, sy: 1 | -1) => {
    const p: P[] = [[S + q, 0]], n = 18;
    for (let i = 0; i <= n; i++) { const t = (i / n) * (Math.PI / 2); p.push([R - R * Math.sin(t), R - R * Math.cos(t)]); }
    p.push([0, T + q], [S, T + q]);
    for (let i = 0; i <= n; i++) { const t = (1 - i / n) * (Math.PI / 2); p.push([S + q - q * Math.sin(t), T + q - q * Math.cos(t)]); }
    return text(p.map(([a, b]) => [x + sx * a, y + sy * b] as P));
  };
  const bars: Bar[] = [], rest: string[] = [];
  let x = 0;
  for (const ch of say) {
    const one = "il".includes(ch), left = LEFT.includes(ch);
    if (!left && !RIGHT.includes(ch)) throw new Error(`barWord has no "${ch}"; it knows ${LEFT}${RIGHT}`);
    const w = one ? S : W, r = x + w, s = left ? x : r - S, lap = 1;
    bars.push({ x: s + S / 2, y: -H / 2, w: S, h: H, ch });
    /** beam from the bar to the far side; `to` is the frame of the bend */
    const far = left ? r : x, k = left ? -1 : 1, near = left ? x : r;
    const beam = (y: number, turn: 1 | -1 | 0) => { const e = turn ? far + k * (S + q - lap) : far; rest.push(rect(Math.min(near, e), y, Math.max(near, e), y + T)); if (turn) rest.push(bend(far, turn > 0 ? y : y + T, k as 1 | -1, turn)); };
    const side = (y0: number, y1: number) => rest.push(rect(Math.min(far, far + k * S), y0, Math.max(far, far + k * S), y1));
    const in0 = T + q - lap, M = -H * 0.5 - T * 0.36;
    if ("bpo".includes(ch) || "adq".includes(ch)) { beam(-H, 1); beam(-T, -1); side(-H + in0, -in0); }
    if (ch === "r") { beam(-H, 1); side(-H + in0, -H + in0 + S * 0.95); }
    if (ch === "e") { beam(-H, 1); side(-H + in0, M + T); rest.push(rect(near, M, far, M + T)); beam(-T, -1); side(-in0 - Math.max(0, Math.min(S * 0.62, -in0 - M - T - S * 0.32)), -in0); }
    if (ch === "c") { beam(-H, 1); beam(-T, -1); side(-H + in0, -H + in0 + S * 0.7); side(-in0 - S * 0.7, -in0); }
    if ("nh".includes(ch)) { beam(-H, 1); side(-H + in0, 0); }
    if ("uy".includes(ch)) { side(-H, -in0); beam(-T, -1); }
    if ("bhld".includes(ch)) rest.push(rect(s, -H - U, s + S, -H + T));
    if ("pq".includes(ch)) rest.push(rect(s, -T, s + S, D));
    if (ch === "i") rest.push(rect(s, -H - T * 1.55, s + S, -H - T * 0.55));
    if (ch === "y") { rest.push(rect(s, -T, s + S, D - in0), bend(r, D, -1, -1), rect(x, D - T, r - S - q + lap, D)); }
    x += w + G;
  }
  return { bars, rest: rest.join(""), width: x - G, bar: S, beam: T };
};
