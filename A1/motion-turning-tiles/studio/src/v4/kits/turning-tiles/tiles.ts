/** The tile set: what is painted on a square and which of its edges are open. Turn 0; a turn is a quarter clockwise. Edges N E S W = 0 1 2 3. */
export type Side = "N" | "E" | "S" | "W";
export const SIDES: Side[] = ["N", "E", "S", "W"];
export type Kind = "flat" | "bar" | "bend" | "corner" | "twin" | "tee" | "fork" | "cross" | "bridge" | "end" | "dot" | "stop" | "spur" | "tail" | "vee" | "vane" | "slant" | "nick" | "nock"
  | "quarter" | "leaf" | "tri" | "half" | "ring" | "rings" | "solid";
/** `lid`: a closed cover in the ink colour; the way goes on under it */
export type Tile = { kind: Kind; turn: number; ink?: string; paper?: string; lid?: boolean };

/** pairs of open edges; a runner that comes in at one leaves at the other */
export const WAYS: Partial<Record<Kind, [number, number][]>> = {
  bar: [[0, 2]], bend: [[0, 1]], corner: [[0, 1]], twin: [[0, 1], [2, 3]], tee: [[0, 2], [0, 1], [1, 2]], fork: [[0, 1], [1, 2]],
  cross: [[0, 2], [1, 3]], bridge: [[0, 2], [1, 3]],
};
const PORTS: Partial<Record<Kind, number[]>> = { bar: [0, 2], bend: [0, 1], corner: [0, 1], twin: [0, 1, 2, 3], tee: [0, 1, 2], fork: [0, 1, 2], cross: [0, 1, 2, 3], bridge: [0, 1, 2, 3], end: [0], spur: [2], tail: [0, 3], slant: [0, 2], nick: [2], nock: [0, 2] };
/** after how many quarters it looks the same again */
export const SAME: Partial<Record<Kind, number>> = { flat: 1, solid: 1, cross: 1, dot: 1, bar: 2, bridge: 2, twin: 2, leaf: 2 };
export const KINDS: Kind[] = ["flat", "bar", "bend", "corner", "twin", "tee", "fork", "cross", "bridge", "end", "dot", "stop", "spur", "tail", "vee", "vane", "slant", "nick", "nock", "quarter", "leaf", "tri", "half", "ring", "rings", "solid"];

export const mod = (n: number, m = 4) => ((n % m) + m) % m;
/** open edges as they lie now */
export const ports = (t: Tile) => (PORTS[t.kind] ?? []).map((p) => mod(p + t.turn));
export const isTube = (t: Tile) => !!PORTS[t.kind];

/** "bend1:tomato/cream" is kind, quarters, ink/paper; "!" at the end closes a lid over it; "." is flat; ".:/sand" flat in sand */
export const tile = (token: string | Tile): Tile => {
  if (typeof token !== "string") return token;
  const m = /^(\.|[a-z]+)(\d?)(?::([^/!]*)(?:\/([^!]*))?)?(!?)$/.exec(token.trim());
  if (!m) throw new Error(`"${token}" is no tile. Write kind, quarters, colours: "bend1", "bar0:tomato/cream", "." for a plain one`);
  const kind = (m[1] === "." ? "flat" : m[1]) as Kind;
  if (!KINDS.includes(kind)) throw new Error(`no tile kind "${m[1]}" in "${token}". There are: ${KINDS.join(" ")}`);
  if (Number(m[2] || 0) > 3) throw new Error(`"${token}": quarters are 0 to 3`);
  return { kind, turn: Number(m[2] || 0), ink: m[3] || undefined, paper: m[4] || undefined, lid: m[5] === "!" || undefined };
};

const r2 = (v: number) => Math.round(v * 1000) / 1000;
/** All outlines run clockwise, so that several in one path add up and never cut holes. `b` lets the mark reach over the edge by a hair where tiles lie still. */
const rect = (x0: number, y0: number, x1: number, y1: number) => `M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y0)}L${r2(x1)} ${r2(y1)}L${r2(x0)} ${r2(y1)}Z`;
const disc = (x: number, y: number, r: number) => `M${r2(x - r)} ${r2(y)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x + r)} ${r2(y)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x - r)} ${r2(y)}Z`;
/** quarter band from N to E round the corner right above, in tile pixels */
const band = (s: number, ri: number, ro: number, b: number) =>
  `M${r2(s - ro)} ${-b}L${r2(s - ri)} ${-b}L${r2(s - ri)} 0A${r2(ri)} ${r2(ri)} 0 0 0 ${s} ${r2(ri)}L${s + b} ${r2(ri)}L${s + b} ${r2(ro)}L${s} ${r2(ro)}A${r2(ro)} ${r2(ro)} 0 0 1 ${r2(s - ro)} 0Z`;
export type Part = { d: string; turn: number; paper?: boolean };
/** The mark as paths for turn 0; `turn` turns a part further. `paper: true` is painted in the paper colour. s size, w width of the tube in px. */
export const mark = (kind: Kind, s: number, w: number, b = 0): Part[] => {
  const h = s / 2, a = h - w / 2, z = h + w / 2;
  const bend = (turn: number): Part => ({ d: band(s, h - w / 2, h + w / 2, b), turn });
  const arm = (turn: number): Part => ({ d: rect(a, -b, z, z), turn });
  switch (kind) {
    case "flat": return [];
    case "solid": return [{ d: rect(-b, -b, s + b, s + b), turn: 0 }];
    case "bar": return [{ d: rect(a, -b, z, s + b), turn: 0 }];
    case "bend": return [bend(0)];
    case "twin": return [bend(0), bend(2)];
    case "fork": return [bend(0), bend(1)];
    case "corner": return [arm(0), arm(1)];
    case "tee": return [{ d: rect(a, -b, z, s + b), turn: 0 }, arm(1)];
    case "cross": return [{ d: rect(a, -b, z, s + b), turn: 0 }, { d: rect(a, -b, z, s + b), turn: 1 }];
    case "bridge": return [{ d: rect(a, -b, z, s + b), turn: 1 }, { d: rect(a - w * 0.22, a - 1, z + w * 0.22, z + 1), turn: 0, paper: true }, { d: rect(a, -b, z, s + b), turn: 0 }];
    case "end": return [arm(0)];
    case "dot": return [{ d: disc(h, h, w * 0.62), turn: 0 }];
    case "stop": return [{ d: disc(h, z - w * 0.6, w * 0.6), turn: 0 }];
    case "spur": return [{ d: rect(a, a, z, s + b), turn: 0 }, { d: rect(a - w * 0.55, a, z, z - w * 0.12), turn: 0 }];
    case "tail": return [bend(3), { d: `M${r2(h)} ${r2(h - w * 0.5)}L${r2(h + w * 0.95)} ${r2(h + w * 0.5)}L${r2(h - w * 0.1)} ${r2(h + w * 0.5)}L${r2(h - w * 0.55)} ${r2(h)}Z`, turn: 0 }];
    case "vee": return [{ d: `M${a} ${-b}L${z} ${-b}L${r2(s + b)} ${r2(z - w * 0.95)}L${r2(s + b)} ${z}L${r2(s - w * 0.32)} ${z}Z`, turn: 0 }];
    case "vane": return [{ d: `M${a} ${-b}L${z} ${-b}L${r2(w * 0.32)} ${z}L${-b} ${z}L${-b} ${r2(z - w * 0.95)}Z`, turn: 0 }];
    case "slant": { const t = w * 0.58; return [{ d: rect(a, -b, z, s + b), turn: 0 }, { d: `M${h} 0L${r2(h + t)} 0L${s + b} ${r2(h - t + b)}L${s + b} ${r2(h + t + b)}L${h} ${r2(t)}Z`, turn: 0 }]; }
    case "nick": return [{ d: rect(a, a, z, s + b), turn: 0 }, { d: `M${h} ${a}L${r2(s * 0.7)} ${a}L${s} ${s}L${s} ${s + b}L${h} ${s + b}Z`, turn: 0 }];
    case "nock": return [{ d: rect(a, -b, z, s + b), turn: 0 }, { d: `M${r2(s * 0.6)} ${-b}L${s + b} ${-b}L${s + b} ${s}L${s} ${s}L${r2(s * 0.6)} 0Z`, turn: 0 }];
    case "quarter": return [{ d: `M${-b} 0L0 0A${s} ${s} 0 0 1 ${s} ${s}L${s} ${s + b}L${-b} ${s + b}Z`, turn: 0 }];
    case "leaf": return [{ d: `M0 0A${s} ${s} 0 0 1 ${s} ${s}A${s} ${s} 0 0 1 0 0Z`, turn: 0 }];
    case "tri": return [{ d: `M${-b} ${-b}L${s + b} ${s + b}L${-b} ${s + b}Z`, turn: 0 }];
    case "half": return [{ d: rect(-b, h, s + b, s + b), turn: 0 }];
    case "ring": return [{ d: band(s, h, s, b), turn: 2 }];
    case "rings": return [0, 1, 2].map((i) => ({ d: band(s, (s * (2 * i + 1)) / 6, (s * (2 * i + 2)) / 6, b), turn: 2 }));
  }
};

/** A point on the middle line of a way from edge a to edge b, both for turn 0. u in px from a. */
export const wayLength = (kind: Kind, a: number, b: number, s: number) => (kind === "corner" || mod(a - b) === 2 || kind === "tee" || kind === "cross" ? s : (Math.PI * s) / 4);
const EDGE = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]] as const;
export const onWay = (kind: Kind, a: number, b: number, u: number, s: number): { x: number; y: number; rot: number } => {
  const A = EDGE[a]!, B = EDGE[b]!, inward = [90, 180, 270, 0][a]!;
  if (mod(a - b) === 2) { const t = u / s; return { x: (A[0] + (B[0] - A[0]) * t) * s, y: (A[1] + (B[1] - A[1]) * t) * s, rot: inward }; }
  if (kind === "corner" || kind === "tee" || kind === "cross") {
    const t = u / s;
    return t < 0.5 ? { x: (A[0] + (0.5 - A[0]) * 2 * t) * s, y: (A[1] + (0.5 - A[1]) * 2 * t) * s, rot: inward }
      : { x: (0.5 + (B[0] - 0.5) * (2 * t - 1)) * s, y: (0.5 + (B[1] - 0.5) * (2 * t - 1)) * s, rot: [270, 0, 90, 180][b]! };
  }
  const cx = A[0] + B[0] - 0.5, cy = A[1] + B[1] - 0.5; // the shared corner
  const a0 = Math.atan2(A[1] - cy, A[0] - cx), a1 = Math.atan2(B[1] - cy, B[0] - cx);
  let da = a1 - a0;
  if (da > Math.PI) da -= 2 * Math.PI;
  if (da < -Math.PI) da += 2 * Math.PI;
  const q = a0 + (da * u) / ((Math.PI * s) / 4);
  return { x: (cx + 0.5 * Math.cos(q)) * s, y: (cy + 0.5 * Math.sin(q)) * s, rot: (q * 180) / Math.PI + (da > 0 ? 90 : -90) };
};
/** middle line from 0 to u as an open path, for trails */
export const wayPath = (kind: Kind, a: number, b: number, u0: number, u1: number, s: number) => {
  const n = Math.max(2, Math.ceil(Math.abs(u1 - u0) / (s / 24)));
  return Array.from({ length: n + 1 }, (_, i) => { const p = onWay(kind, a, b, u0 + ((u1 - u0) * i) / n, s); return `${i ? "L" : "M"}${r2(p.x)} ${r2(p.y)}`; }).join("");
};
