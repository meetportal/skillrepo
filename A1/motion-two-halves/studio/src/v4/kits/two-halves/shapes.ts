/** a c e / b d f, like a canvas transform */
export type M = [number, number, number, number, number, number];
export const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export const place = (x: number, y: number, rot = 0, s = 1): M => { const r = (rot * Math.PI) / 180, c = Math.cos(r) * s, q = Math.sin(r) * s; return [c, q, -q, c, x, y]; };
export const apply = (m: M, x: number, y: number) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]] as const;
export type Box = [number, number, number, number];
/** The box of a turned box. */
export const boxIn = (m: M, b: Box): Box => { const c = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([x, y]) => apply(m, x!, y!)); return [Math.min(...c.map((q) => q[0])), Math.min(...c.map((q) => q[1])), Math.max(...c.map((q) => q[0])), Math.max(...c.map((q) => q[1]))]; };

const n = (v: number) => (Math.abs(v) < 1e-4 ? "0" : v.toFixed(2));
export const boxPath = (x: number, y: number, w: number, h: number, r = 0) => {
  const q = Math.min(r, w / 2, h / 2), k = q * 0.4477;
  if (w <= 0 || h <= 0) return "";
  if (q <= 0) return `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w)} ${n(y + h)}L${n(x)} ${n(y + h)}Z`;
  const X = x + w, Y = y + h;
  return `M${n(x + q)} ${n(y)}L${n(X - q)} ${n(y)}C${n(X - k)} ${n(y)} ${n(X)} ${n(y + k)} ${n(X)} ${n(y + q)}L${n(X)} ${n(Y - q)}C${n(X)} ${n(Y - k)} ${n(X - k)} ${n(Y)} ${n(X - q)} ${n(Y)}L${n(x + q)} ${n(Y)}C${n(x + k)} ${n(Y)} ${n(x)} ${n(Y - k)} ${n(x)} ${n(Y - q)}L${n(x)} ${n(y + q)}C${n(x)} ${n(y + k)} ${n(x + k)} ${n(y)} ${n(x + q)} ${n(y)}Z`;
};
/** A disc or a slice of one, from angle a to b in degrees, clockwise from the right. `back` runs the other way round and makes a hole. */
export const arc = (r: number, a = 0, b = 360, back = false) => {
  const m = Math.max(1, Math.ceil(Math.abs(b - a) / 45)), step = (((b - a) / m) * Math.PI) / 180, k = (4 / 3) * Math.tan(step / 4) * r;
  const at = Array.from({ length: m + 1 }, (_, i) => (a * Math.PI) / 180 + step * i), P = (t: number, u = 0) => `${n(r * Math.cos(t) - u * k * Math.sin(t))} ${n(r * Math.sin(t) + u * k * Math.cos(t))}`;
  if (back) at.reverse();
  const e = back ? -1 : 1;
  return `M${P(at[0]!)}` + at.slice(1).map((t, i) => `C${P(at[i]!, e)} ${P(t, -e)} ${P(t)}`).join("");
};
/** Moves the numbers of an outline. */
export const shiftPath = (d: string, x: number, y: number) => { let k = 0; return d.replace(/-?\d+(?:\.\d+)?/g, (q) => n(Number(q) + (k++ % 2 ? y : x))); };

const flat = new Map<string, number[][]>(), boxes = new WeakMap<number[][], number[]>();
/** An outline as polygons, for the checks. */
export const outlinesOf = (d: string) => {
  const hit = flat.get(d); if (hit) return hit;
  const out: number[][] = []; let cur: number[] = [], x = 0, y = 0;
  for (const [, op, body] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const q = (body!.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (op === "M") { cur = [q[0]!, q[1]!]; out.push(cur); [x, y] = [q[0]!, q[1]!]; }
    else if (op === "L") { cur.push(q[0]!, q[1]!); [x, y] = [q[0]!, q[1]!]; }
    else if (op === "Q") { for (let i = 1; i <= 6; i++) { const t = i / 6, u = 1 - t; cur.push(u * u * x + 2 * u * t * q[0]! + t * t * q[2]!, u * u * y + 2 * u * t * q[1]! + t * t * q[3]!); } [x, y] = [q[2]!, q[3]!]; }
    else if (op === "C") { for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; cur.push(u * u * u * x + 3 * u * u * t * q[0]! + 3 * u * t * t * q[2]! + t * t * t * q[4]!, u * u * u * y + 3 * u * u * t * q[1]! + 3 * u * t * t * q[3]! + t * t * t * q[5]!); } [x, y] = [q[4]!, q[5]!]; }
  }
  if (flat.size > 3000) flat.clear();
  flat.set(d, out);
  return out;
};
/** Does the outline, placed by m, cover this point of the frame? */
export const covers = (d: string, m: M, px: number, py: number) => {
  if (!d) return false;
  const det = m[0] * m[3] - m[1] * m[2]; if (Math.abs(det) < 1e-9) return false;
  const X = ((px - m[4]) * m[3] - (py - m[5]) * m[2]) / det, Y = ((py - m[5]) * m[0] - (px - m[4]) * m[1]) / det;
  const all = outlinesOf(d); let b = boxes.get(all);
  if (!b) { b = [Infinity, Infinity, -Infinity, -Infinity]; for (const q of all) for (let i = 0; i < q.length; i += 2) { b[0] = Math.min(b[0]!, q[i]!); b[1] = Math.min(b[1]!, q[i + 1]!); b[2] = Math.max(b[2]!, q[i]!); b[3] = Math.max(b[3]!, q[i + 1]!); } boxes.set(all, b); }
  if (X < b[0]! || X > b[2]! || Y < b[1]! || Y > b[3]!) return false;
  let w = 0;
  for (const q of all) for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { const y0 = q[j + 1]!, y1 = q[i + 1]!; if (y0 <= Y !== y1 <= Y) { const x = q[j]! + ((Y - y0) / (y1 - y0)) * (q[i]! - q[j]!); if (x > X) w += y1 > y0 ? 1 : -1; } }
  return w !== 0;
};
