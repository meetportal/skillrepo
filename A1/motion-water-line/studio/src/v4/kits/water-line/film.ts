import { CURVES, Curve } from "./ease";
import { layout, Line, startX, Style } from "./type";

export type P2 = [number, number];
/** Everything about a level is a share of its vessel: 0 empty, 1 the rim. */
export type VesselAct = { at: number; len?: number; curve?: Curve; level?: number; x?: number; y?: number; tilt?: number; slosh?: number; swell?: number; spill?: string };
export type Form = "frame" | "glass" | "bowl" | "bottle" | "flask";
export type Vessel = {
  id: string; form?: Form;
  /** right side from the foot to the rim: [half width, height above the foot], instead of form */
  points?: P2[];
  /** middle and foot */
  x?: number; y?: number; w?: number; h?: number;
  /** glass: px each side gets narrower to the foot. bottle and flask: width of the neck */
  taper?: number; neck?: number; r?: number;
  /** thickness of the outline, 0 for none */
  line?: number; outline?: string; color?: string;
  level?: number; tilt?: number; swell?: number;
  in?: number; out?: number; arrive?: "cut" | "draw"; len?: number;
  /** where the overflow goes: the id of another vessel; without it, out of the picture */
  spill?: string; over?: "both" | "l" | "r";
  /** 1 normal, 2 calms down twice as fast */
  calm?: number;
  acts?: VesselAct[];
};
export type Pour = { into: string; at: number; len: number; to: number; x?: number; w?: number; from?: number; say?: string; run?: number; size?: number; color?: string; sound?: false };
export type Drop = { into?: string; x: number; at: number; r?: number; y?: number; from?: number; color?: string; sound?: false };
export type Pipe = { a: string; b: string; at: number; len?: number; y?: number; w?: number; in?: number };
export type Mark = { in: string; level: number; never?: boolean; color?: string; weight?: number; from?: number; to?: number; at?: number; len?: number; out?: number };
export type Be = "still" | "float" | "ride" | "sink";
export type WordAct = { at: number; len?: number; curve?: Curve; be?: Be; up?: number; weight?: number; x?: number; y?: number; tip?: number; /** world y it may sink to from now on */ floor?: number };
export type Word = {
  id?: string; say: string; x: number; y: number; align?: "c" | "l" | "r";
  size?: number; width?: number; lead?: number; font?: Style["font"]; wght?: number; wdth?: number; track?: number; pairs?: Record<string, number>;
  color?: string; wet?: string;
  in?: number; out?: number; arrive?: "cut" | "fill" | "drop" | "surface"; leave?: "cut" | "drain"; len?: number; beats?: number[];
  be?: Be; water?: string; up?: number; weight?: number; tip?: number; deep?: number; floor?: number;
  /** how much liquid it pushes up: 1 its own ink, 3 three times as much */
  bulk?: number;
  with?: string; over?: boolean; set?: boolean; acts?: WordAct[]; sound?: false;
};
export type Look = { ground: string; water: string; ink: string; wet: string; accent: string; line?: number; font?: Style["font"]; wght?: number; wdth?: number; track?: number; [name: string]: string | number | undefined };
export type Sound = { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number; pitch?: number[]; amp?: number[] };
export type Film = {
  id: string; frames: number; look: Look; gravity?: number;
  vessels?: Vessel[]; pours?: Pour[]; drops?: Drop[]; pipes?: Pipe[]; marks?: Mark[]; words?: Word[];
  lens?: { at: number; v: [number, number, number]; len?: number; curve?: Curve }[];
  grounds?: [string, number, number?][];
  bed?: { from: number; to: number; chord: string[]; db?: number; fade?: number; fall?: number; bright?: number }[];
  sounds?: Sound[];
  /** lowest to highest: drops and landings take their notes from it */
  notes?: string[];
  /** dB of the sounds the kit makes from level and flow; false for none */
  flow_db?: number | false; hits_db?: number; fx_db?: number; bed_db?: number;
  rest_from: number;
};

const KEYS: Record<string, string> = {
  vessels: "id form points x y w h taper neck r line outline color level tilt swell in out arrive len spill over calm acts",
  pours: "into at len to x w from say run size color sound", drops: "into x at r y from color sound", pipes: "a b at len y w in",
  marks: "in level never color weight from to at len out",
  words: "id say x y align size width lead font wght wdth track pairs color wet in out arrive leave len beats be water up weight tip deep floor bulk with over set acts sound",
  lens: "at v len curve", sounds: "f s note db len to pan pitch amp", bed: "from to chord db fade fall bright",
};
const ACT = { vessels: "at len curve level x y tilt slosh swell spill", words: "at len curve be up weight x y tip floor" };
const TOP = "id frames look gravity vessels pours drops pipes marks words lens grounds bed sounds notes flow_db hits_db fx_db bed_db rest_from";
const ONE: [string, string, string[]][] = [
  ["vessels", "form", ["frame", "glass", "bowl", "bottle", "flask"]], ["vessels", "arrive", ["cut", "draw"]], ["vessels", "over", ["both", "l", "r"]],
  ["words", "arrive", ["cut", "fill", "drop", "surface"]], ["words", "leave", ["cut", "drain"]], ["words", "be", ["still", "float", "ride", "sink"]], ["words", "align", ["c", "l", "r"]],
];
/** every wrong name or value in plain words; an empty list is a film that can be rendered */
export const faultsOf = (film: Film): string[] => {
  const bad: string[] = [], any = film as unknown as Record<string, unknown>;
  const names = (o: object, ok: string, where: string) => Object.keys(o).forEach((k) => { if (!ok.split(" ").includes(k)) bad.push(`${where}: there is no "${k}"; possible are ${ok.split(" ").join(", ")}`); });
  const num = (v: unknown, where: string) => { if (v !== undefined && (typeof v !== "number" || Number.isNaN(v))) bad.push(`${where} must be a number, not ${JSON.stringify(v)}`); };
  names(film, TOP, "film");
  for (const k of ["ground", "water", "ink", "wet", "accent"]) if (!/^#[0-9a-f]{6}$/i.test(String(film.look?.[k]))) bad.push(`look.${k} must be a colour like "#1E2A5A"`);
  const ids = new Set((film.vessels ?? []).map((v) => v.id)), words = new Set((film.words ?? []).flatMap((w) => (w.id ? [w.id] : [])));
  const vessel = (id: string | undefined, where: string) => { if (id !== undefined && !ids.has(id)) bad.push(`${where}: no vessel is called "${id}"; there are ${[...ids].join(", ") || "none"}`); };
  const color = (c: unknown, where: string) => { if (typeof c === "string" && !/^#[0-9a-f]{6}$/i.test(c) && typeof film.look?.[c] !== "string") bad.push(`${where}: "${c}" is no colour of look and no hex like "#1E2A5A"`); };
  if (ids.size !== (film.vessels ?? []).length) bad.push("two vessels have the same id");
  for (const part of Object.keys(KEYS)) {
    const list = any[part];
    if (list === undefined) continue;
    if (!Array.isArray(list)) { bad.push(`${part} must be a list [ ]`); continue; }
    list.forEach((o: Record<string, unknown>, i) => {
      const where = `${part}[${i}]${o.id ? ` "${o.id}"` : o.say ? ` "${o.say}"` : ""}`;
      names(o, KEYS[part]!, where);
      for (const k of ["at", "len", "level", "to", "x", "w", "h", "size", "width", "in", "out", "r", "up"]) if (!(part === "marks" && k === "in") && !(part === "sounds" && k === "to")) num(o[k], `${where}.${k}`);
      for (const k of ["color", "wet", "outline"]) color(o[k], `${where}.${k}`);
      ONE.forEach(([p, k, ok]) => { if (p === part && o[k] !== undefined && !ok.includes(String(o[k]))) bad.push(`${where}.${k}: "${o[k]}" is not one of ${ok.join(", ")}`); });
      if (o.curve !== undefined && !(String(o.curve) in CURVES)) bad.push(`${where}.curve: "${o.curve}" is not one of ${Object.keys(CURVES).join(", ")}`);
      const lev = part === "pours" ? o.to : o.level;
      if (typeof lev === "number" && (lev < 0 || lev > 3)) bad.push(`${where}: a level is a share of the vessel, 0 empty to 1 rim (1.3 runs over), not ${lev}`);
      if (Array.isArray(o.acts)) o.acts.forEach((a: Record<string, unknown>, j) => {
        names(a, ACT[part as "words"], `${where}.acts[${j}]`); num(a.at, `${where}.acts[${j}].at`);
        if (a.at === undefined) bad.push(`${where}.acts[${j}] needs "at", the frame it begins`);
        if (typeof a.level === "number" && (a.level < 0 || a.level > 3)) bad.push(`${where}.acts[${j}]: level is a share, 0 to 1 (1.3 runs over), not ${a.level}`);
        if (a.curve !== undefined && !(String(a.curve) in CURVES)) bad.push(`${where}.acts[${j}].curve: "${a.curve}" is not one of ${Object.keys(CURVES).join(", ")}`);
        if (a.be !== undefined && !["still", "float", "ride", "sink"].includes(String(a.be))) bad.push(`${where}.acts[${j}].be: "${a.be}" is not one of still, float, ride, sink`);
        vessel(a.spill as string, `${where}.acts[${j}].spill`);
      });
    });
  }
  const need = (o: object, ks: string[], where: string) => ks.forEach((k) => { if ((o as Record<string, unknown>)[k] === undefined) bad.push(`${where} needs "${k}"`); });
  film.vessels?.forEach((v) => { vessel(v.spill, `vessel "${v.id}".spill`); if (v.form !== "frame") need(v, v.points ? ["x", "y"] : ["x", "y", "w", "h"], `vessel "${v.id}"`); });
  film.pours?.forEach((p, i) => { need(p, ["into", "at", "len", "to"], `pours[${i}]`); vessel(p.into, `pours[${i}].into`); });
  film.drops?.forEach((p, i) => { need(p, ["x", "at"], `drops[${i}]`); vessel(p.into, `drops[${i}].into`); if (!p.into && p.y === undefined) bad.push(`drops[${i}] needs "into" (a vessel) or "y" (where it lands)`); });
  film.pipes?.forEach((p, i) => { need(p, ["a", "b", "at"], `pipes[${i}]`); vessel(p.a, `pipes[${i}].a`); vessel(p.b, `pipes[${i}].b`); });
  film.marks?.forEach((p, i) => { need(p, ["in", "level"], `marks[${i}]`); vessel(p.in, `marks[${i}].in`); });
  film.words?.forEach((w) => {
    const where = `word "${w.say}"`;
    need(w, ["say", "x", "y"], where);
    if (w.size === undefined && w.width === undefined) bad.push(`${where} needs "size" or "width"`);
    vessel(w.water, `${where}.water`);
    if (w.with !== undefined && !ids.has(w.with)) bad.push(`${where}.with: no vessel is called "${w.with}"`);
    if ((w.be === "float" || w.be === "ride" || w.be === "sink" || w.acts?.some((a) => a.be && a.be !== "still")) && !w.water) bad.push(`${where} floats, rides or sinks: say in which vessel with "water"`);
    if (w.up !== undefined && (w.up < 0 || w.up > 1)) bad.push(`${where}.up is the share of its height above the surface, 0 to 1, not ${w.up}`);
    if (w.be === "ride" && w.say.includes("\n")) bad.push(`${where} rides: one line only`);
    if (w.arrive === "drop" && w.in === undefined) bad.push(`${where} drops: "in" is the frame it lands`);
  });
  if (!film.frames) bad.push('film needs "frames"');
  if (film.rest_from === undefined) bad.push('film needs "rest_from", the frame of the last new information');
  if (words.size !== (film.words ?? []).filter((w) => w.id).length) bad.push("two words have the same id");
  return bad;
};

/** right side of a vessel, foot to rim, in its own pixels: [half width, height] */
export const profileOf = (v: Vessel): P2[] => {
  if (v.points) return v.points;
  const form = v.form ?? "glass", w = v.w ?? 1080, h = v.h ?? 1920;
  if (form === "frame") return [[0, 0], [w / 2, 0], [w / 2, h]];
  const arc = (cx: number, cy: number, r: number, a: number, b: number, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
  if (form === "bowl") return Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * (Math.PI / 2); return [(w / 2) * Math.pow(Math.sin(t), 0.8), h * (1 - Math.pow(Math.cos(t), 0.9))] as P2; });
  const foot = form === "glass" ? w / 2 - (v.taper ?? 0) : w / 2, r = Math.min(v.r ?? 28, foot, h / 2);
  const base: P2[] = [[0, 0], ...arc(foot - r, r, r, -Math.PI / 2, 0)];
  if (form === "glass") return [...base, [w / 2, h]];
  const neck = (v.neck ?? w * 0.34) / 2, curve = (y0: number, y1: number): P2[] => Array.from({ length: 21 }, (_, i) => { const u = i / 20, s = u * u * (3 - 2 * u); return [w / 2 + (neck - w / 2) * s, y0 + (y1 - y0) * u]; });
  return form === "bottle" ? [...base, ...curve(h * 0.52, h * 0.76), [neck, h]] : [...base, ...Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [w / 2 + (neck - w / 2) * u - Math.sin(u * Math.PI) * 0.03 * w, r + (h * 0.72 - r) * u] as P2; }), [neck, h]];
};
/** closed inside of a vessel, foot in the middle at 0,0, up is negative */
export const insideOf = (v: Vessel, grow = 0, raise = 0): P2[] => {
  const right = profileOf(v), n = right.length;
  const out = right.map((p, i): P2 => {
    const a = right[Math.max(0, i - 1)]!, b = right[Math.min(n - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    if (v.form === "frame" && i === 1) { nx = 1; ny = -1; }
    if (i === n - 1) ny = 0;
    return [i ? p[0] + nx * grow : 0, p[1] + ny * grow];
  });
  if (raise) out.push([out[n - 1]![0], out[n - 1]![1] + raise]);
  return [...out.slice().reverse().map((p): P2 => [-p[0], -p[1]]), ...out.slice(1).map((p): P2 => [p[0], -p[1]])];
};

export type Shape = { d: string; letters: { d: string; x: number; x0: number; x1: number; line: number }[]; x0: number; x1: number; top: number; bottom: number; cap: number; size: number; w: number };
const shapes = new Map<string, Shape>();
export const styleOf = (film: Film, w: Word, size: number): Style => ({ size, font: w.font ?? film.look.font, wght: w.wght ?? film.look.wght, wdth: w.wdth ?? film.look.wdth, track: w.track ?? film.look.track ?? -0.02, pairs: w.pairs });
/** outline of a word about its own middle on its first base line; letters apart, so that each can ride on its own */
export const shapeOf = (film: Film, w: Word): Shape => {
  const key = JSON.stringify([w.say, w.size, w.width, w.lead, w.align, styleOf(film, w, 100)]);
  const hit = shapes.get(key);
  if (hit) return hit;
  const rows = w.say.split("\n");
  let size = w.size ?? 100;
  if (w.size === undefined) { const ls = rows.map((r) => layout(r, styleOf(film, w, 100))); size = (100 * w.width!) / Math.max(...ls.map((l) => l.x1 - l.x0)); }
  const ls: Line[] = rows.map((r) => layout(r, styleOf(film, w, size))), lead = (w.lead ?? 0.92) * size;
  const wide = Math.max(...ls.map((l) => l.x1 - l.x0)), al = w.align ?? "c", letters: Shape["letters"] = [];
  let x0 = Infinity, x1 = -Infinity, top = Infinity, bottom = -Infinity;
  ls.forEach((l, k) => {
    const sx = startX(l, al === "l" ? -wide / 2 : al === "r" ? wide / 2 : 0, al), dy = (k - (ls.length - 1)) * lead;
    l.glyphs.forEach((g) => letters.push({ d: shift(g.d, 0, dy), x: sx + g.x, x0: sx + g.x0, x1: sx + g.x1, line: k }));
    x0 = Math.min(x0, sx + l.x0); x1 = Math.max(x1, sx + l.x1); top = Math.min(top, dy + l.top); bottom = Math.max(bottom, dy + l.bottom);
  });
  const s: Shape = { d: letters.map((g) => shift(g.d, g.x, 0)).join(""), letters, x0, x1, top, bottom, cap: ls[0]!.cap + (ls.length - 1) * lead, size, w: wide };
  shapes.set(key, s);
  return s;
};
export const shift = (d: string, dx: number, dy: number) => { let k = 0; return d.replace(/-?\d+(\.\d+)?/g, (n) => (+n + (k++ % 2 ? dy : dx)).toFixed(2)); };
export const middleOf = (film: Film, w: Word) => { const s = shapeOf(film, w); return w.align === "l" ? w.x + s.w / 2 : w.align === "r" ? w.x - s.w / 2 : w.x; };
