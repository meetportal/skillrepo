import block from "./faces/block.json";
import round from "./faces/round.json";
import tight from "./faces/tight.json";

// A new face: tools/add_face.py writes faces/<name>.json; add its import and its name here.
export const FACES = { block, tight, round } as unknown as Record<string, Face>;
export type FaceName = "block" | "tight" | "round" | (string & {});
export type Face = { name: string; upm: number; cap: number; x: number; glyphs: Record<string, [number, string, number, number, number, number]>; kern: Record<string, number> };
/** One word as outline: units of one capital height, base line at 0, y down, left edge of the ink at 0. */
export type Outline = { say: string; w: number; top: number; bottom: number; cmd: [string, number[]][]; d: string };

export const faceOf = (name: string): Face => { const v = FACES[name]; if (!v) throw new Error(`face "${name}" does not exist. Use ${Object.keys(FACES).join(", ")}`); return v; };
export const missing = (say: string, face: string) => [...new Set([...say])].filter((c) => !faceOf(face).glyphs[c]);
const store = new Map<string, Outline>();
/** `track` in thousandths of an em. Real outline, kerned; `justify` opens the tracking until the word is exactly that many capital heights wide. */
export const outline = (say: string, face: string, track = 0, justify?: number): Outline => {
  const key = [say, face, track, justify?.toFixed(3)].join("|"), old = store.get(key); if (old) return old;
  const f = faceOf(face), list = [...say].map((c) => { const g = f.glyphs[c]; if (!g) throw new Error(`"${say}": face "${face}" has no "${c}"`); return g; });
  const lay = (tr: number) => { let x = 0; const at = list.map((g, i) => { const p = x; x += g[0] + (f.kern[say.slice(i, i + 2)] ?? 0) + tr; return p; }); const ink = list.map((g, i) => [at[i]! + g[2], at[i]! + g[4], g[4] - g[2]] as const).filter((q) => q[2] > 0); const l = Math.min(...ink.map((q) => q[0])), r = Math.max(...ink.map((q) => q[1])); return { at, l, w: r - l }; };
  let tr = (track * f.upm) / 1000, p = lay(tr);
  if (justify && list.length > 1) { tr += (justify * f.cap - p.w) / (list.length - 1); p = lay(tr); }
  const s = 1 / f.cap, cmd: [string, number[]][] = [];
  list.forEach((g, i) => { let cx = 0, cy = 0; for (const m of g[1].matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) { const c = m[1]!, n = (m[2]!.match(/-?[\d.]+/g) ?? []).map(Number); const X = (v: number) => (v + p.at[i]! - p.l) * s;
    if (c === "H") { cx = n[0]!; cmd.push(["L", [X(cx), -cy * s]]); } else if (c === "V") { cy = n[0]!; cmd.push(["L", [X(cx), -cy * s]]); }
    else if (c === "Z") cmd.push(["Z", []]); else { const step = c === "Q" ? 4 : c === "C" ? 6 : 2; for (let k = 0; k < n.length; k += step) { const q = n.slice(k, k + step); cmd.push([c === "M" && k ? "L" : c, q.map((v, j) => (j % 2 ? -v * s : X(v)))]); cx = q[step - 2]!; cy = q[step - 1]!; } } } });
  const o = { say, w: p.w * s, top: -Math.max(...list.map((g) => g[5])) * s, bottom: -Math.min(...list.map((g) => g[3])) * s, cmd, d: "" }; o.d = pathOf(o, 1, 1, 4); store.set(key, o); return o;
};
export const pathOf = (o: Outline, sx: number, sy: number, digits = 2) => { const k = 10 ** digits, r = (v: number) => Math.round(v * k) / k; return o.cmd.map(([c, n]) => c + n.map((v, j) => r(v * (j % 2 ? sy : sx))).join(" ")).join(""); };
/** Height of a capital at which the word is `width` px wide. */
export const sizeFor = (say: string, width: number, face = "block", track = 0) => width / outline(say, face, track).w;
export const widthOf = (say: string, size: number, face = "block", track = 0) => size * outline(say, face, track).w;
