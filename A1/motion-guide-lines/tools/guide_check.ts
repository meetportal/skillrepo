// bun ../tools/guide_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks names and values, guides, words, whether solids are truly made from their guides; writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CURVES, Film, groundAt, Item, KINDS, kindOf, live, matrixOf, onScreen, P, pen, put, ready, roundOf, seenAt, Shape, sizeOf, stage, toneOf, typeOf, varsAt, wordStarts } from "../studio/src/v4/kits/guide-lines/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/guide_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film0 = (await import(path.resolve(file)).catch((e: Error) => { console.log(`FAULT ${e.message}`); process.exit(1); })).film as Film, fault: string[] = [], note: string[] = [];
if (!film0) { console.error("FAULT the file has no `export const film`"); process.exit(1); }
const stop = () => { console.log([...new Set(note)].map((q) => "NOTE " + q).concat([...new Set(fault)].map((q) => "FAULT " + q)).join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const near = (k: string, all: string[]) => { const s = all.map((a) => [a, [...a].filter((c) => k.includes(c)).length / Math.max(a.length, k.length)] as const).sort((a, b) => b[1] - a[1])[0]; return s && s[1] > 0.55 ? `, did you mean "${s[0]}"` : ""; };
const num = (v: unknown, n: number) => Array.isArray(v) && v.length === n && v.every((q) => typeof q === "number" && Number.isFinite(q));

// 1. the list itself
const BASE = "id at len curve out move along pivot with tone weight set".split(" "), OWN: Record<string, string[]> = { line: ["line", "over", "grow", "trim"], circle: ["circle", "start", "compass", "turn"], arc: ["arc", "compass"], path: ["path"], point: ["point", "size"], measure: ["measure", "label", "off", "size"], solid: ["solid", "fill", "from", "to", "about"], say: ["say", "x", "y", "size", "align", "how", "font", "track", "lead", "beats", "rule", "last"], group: ["group"] };
const FILLS = ["grow", "sweep", "flood", "rise", "wipe", "cut"], HOWS = ["rise", "cut", "wipe", "trace"], curves = Object.keys(CURVES), ids = film0.items.map((i) => i.id);
ids.forEach((n, k) => { if (ids.indexOf(n) !== k) fault.push(`two items are called "${n}"`); });
for (const k of ["ground", "line", "ink", "solid", "accent"] as const) if (film0.look[k] !== undefined && !/^#[0-9a-f]{6}$/i.test(film0.look[k]!)) fault.push(`look.${k} "${film0.look[k]}" is not a colour like #E6E2D9`);
const curve = (w: string, c?: string) => { if (c !== undefined && !curves.includes(c)) fault.push(`${w}: curve "${c}" does not exist. Use ${curves.join(", ")}`); };
for (const [k, l] of Object.entries(film0.vars ?? {})) for (const q of l) { curve(`vars.${k}`, q.curve); if (typeof q.v !== "number" || typeof q.at !== "number") fault.push(`vars.${k}: every key is { at, v, len }, got ${JSON.stringify(q)}`); }
if (fault.length) stop();
const vars0 = new Proxy(varsAt(film0, 0), { get: (o, k) => { if (typeof k === "string" && !(k in o)) throw new Error(`vars has no "${k}"${near(k, Object.keys(o))}. It has ${Object.keys(o).join(", ") || "none"}`); return Reflect.get(o, k); } });
for (const i of film0.items) {
  const w = `item "${i.id}"`, kind = kindOf(i);
  if (!i.id) fault.push(`an item has no id: ${JSON.stringify(i).slice(0, 80)}`);
  if (!kind) { fault.push(`${w}: nothing to draw. Give one of ${KINDS.join(", ")}`); continue; }
  const keys = [...BASE, ...OWN[kind]!]; for (const k of Object.keys(i)) if ((i as Record<string, unknown>)[k] !== undefined && !keys.includes(k)) fault.push(`${w} is a ${kind}: "${k}" is not one of its keys${near(k, keys)}. Keys: ${keys.join(" ")}`);
  if (i.at === undefined && kind !== "group") fault.push(`${w}: "at" (frame it starts) is missing`);
  for (const [k, v] of [["at", i.at], ["len", i.len], ["size", i.size], ["x", i.x], ["y", i.y], ["weight", i.weight], ["over", i.over]] as const) if (v !== undefined && !Number.isFinite(v)) fault.push(`${w}: ${k} must be a number, got ${v}`);
  curve(w, i.curve); for (const q of i.move ?? []) { curve(`${w}, move at ${q.at}`, q.curve); for (const k of Object.keys(q)) if (!["at", "len", "curve", "x", "y", "rot", "s"].includes(k)) fault.push(`${w}, move: "${k}" is not a key. Keys: at len curve x y rot s`); }
  for (const q of [i.along ?? []].flat()) { curve(`${w}, along at ${q.at}`, q.curve); if (!q.path === !q.arc) fault.push(`${w}, along: give path: [[x, y], ...] or arc: [x, y, r, from, to]`); }
  if (i.trim && typeof i.trim.at !== "number") fault.push(`${w}, trim: "at" is missing`);
  if (i.out && typeof i.out.at !== "number") fault.push(`${w}: out needs a frame, out: { at: 90 }`);
  if (i.grow && !["start", "mid", "end"].includes(i.grow)) fault.push(`${w}: grow "${i.grow}" does not exist. Use start, mid, end`);
  if (i.align && !["l", "c", "r"].includes(i.align)) fault.push(`${w}: align "${i.align}" does not exist. Use l, c, r`);
  if (i.turn && !["left", "right"].includes(i.turn)) fault.push(`${w}: turn "${i.turn}" does not exist. Use left, right`);
  if (i.beats && i.say && i.beats.length !== i.say.split(/\s+/).length) fault.push(`${w}: ${i.beats.length} beats for ${i.say.split(/\s+/).length} words; give one frame of the film for each word`);
  if (i.fill && !FILLS.includes(i.fill)) fault.push(`${w}: fill "${i.fill}" does not exist. Use ${FILLS.join(", ")}`);
  if (i.how && !HOWS.includes(i.how)) fault.push(`${w}: how "${i.how}" does not exist. Use ${HOWS.join(", ")}`);
  if (i.with && !ids.includes(i.with)) fault.push(`${w}: with "${i.with}" is not an item`);
  try { if (i.tone) toneOf(film0.look, i.tone, "line"); } catch (e) { fault.push(`${w}: ${(e as Error).message}`); }
  try {
    const v = vars0;
    if (kind === "line" && !(live(i.line!, v, 0).length === 2 && live(i.line!, v, 0).every((p) => num(p, 2)))) fault.push(`${w}: line is [[x, y], [x, y]]`);
    if (kind === "measure" && !(live(i.measure!, v, 0).length === 2 && live(i.measure!, v, 0).every((p) => num(p, 2)))) fault.push(`${w}: measure is [[x, y], [x, y]]`);
    if (kind === "circle" && !num(live(i.circle!, v, 0), 3)) fault.push(`${w}: circle is [x, y, r]; if it comes from tangents or meet, the forms do not touch`);
    if (kind === "arc" && !num(live(i.arc!, v, 0), 5)) fault.push(`${w}: arc is [x, y, r, from, to]`);
    if (kind === "point" && !num(live(i.point!, v, 0), 2)) fault.push(`${w}: point is [x, y]`);
    if (kind === "solid" || kind === "path") { const s = live((i.solid ?? i.path)!, v, 0); if (!s?.polys) fault.push(`${w}: ${kind} is a shape: disc, ring, arcband, bar, box, poly, join, cut, common`); else if (!s.polys.length) fault.push(`${w}: the region is empty at frame 0; cut or common left nothing`); }
    if (kind === "say") typeOf(film0, i);
  } catch (e) { fault.push(`${w}: ${(e as Error).message}`); }
}
for (const k of film0.camera ?? []) { if (!num(k.v, 3)) fault.push(`camera at ${k.at}: v is [x, y, zoom]`); curve(`camera at ${k.at}`, k.curve); }
if (fault.length) stop();

const film = ready(film0), N = film.frames, hair = film.look.hair ?? 3;
try { for (const i of film.items) matrixOf(film, i, 0); } catch (e) { fault.push((e as Error).message); stop(); }
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const END: Record<string, number> = { line: 12, circle: 16, arc: 14, path: 20, point: 5, measure: 12, solid: 10, say: 10, group: 0 };
const done = (i: Item) => (i.say !== undefined ? Math.max(...wordStarts(i)) : i.at ?? 0) + (i.how === "cut" || i.fill === "cut" ? 0 : i.len ?? END[kindOf(i)!]!);

// 2. guides: weight, contrast, number
if (hair < 2) fault.push(`look.hair ${hair}: hairlines under 2 px get lost, usual is 3`);
if (ratio(film.look.line, film.look.ground) < 1.7) fault.push(`guides have a contrast of ${ratio(film.look.line, film.look.ground).toFixed(1)} to the ground, needs 1.7, better 2.5`);
else if (ratio(film.look.line, film.look.ground) < 2.2) note.push(`guides have a contrast of ${ratio(film.look.line, film.look.ground).toFixed(1)}, 2.5 is safer on a phone`);
for (const i of film.items) { if (i.weight !== undefined && !i.solid && i.weight < 2) fault.push(`item "${i.id}": weight ${i.weight}, a guide needs at least 2 px`); if ((i.at ?? 0) >= N) fault.push(`item "${i.id}" starts at ${i.at}, after the end`); if (i.out && i.out.at < (i.at ?? 0)) fault.push(`item "${i.id}" leaves at ${i.out.at} before it comes at ${i.at}`); }
let most = [0, 0]; for (let f = 0; f < N; f += 5) { const n = seenAt(film, f).filter((s) => s.t >= 1 && !s.i.solid && s.i.say === undefined && !s.i.point && !(s.i.line && live(s.i.line, s.v, f).map((p) => put(s.m, p)[0]).every((x, _, l) => (x < 0 && Math.max(...l) < 0) || (x > 1080 && Math.min(...l) > 1080)))).length; if (n > most[0]!) most = [n, f]; }
if (most[0]! > 40) note.push(`${most[0]} guides stand at frame ${most[1]}: more than 40 is a net, not a construction`);

// 3. is it true? each edge of a solid must lie on a guide that stands while it fills, or beside one at half the stroke
type Seg = { a: P; b: P } | { c: P; r: number };
const guidesAt = (f: number): Seg[] => seenAt(film, f).flatMap(({ i, v, m }): Seg[] => { const k = sizeOf(m); if (i.line) { const [a, b] = live(i.line, v, f); return [{ a: put(m, a), b: put(m, b) }]; } if (i.circle || i.arc) { const [x, y, r] = roundOf(i, v, f); return [{ c: put(m, [x, y]), r: r * k }]; } if (i.path) return live(i.path, v, f).polys.flat().flatMap((r) => r.map((p, n) => ({ a: put(m, p), b: put(m, r[(n + 1) % r.length]!) }))); return []; });
const away = (p: P, s: Seg) => { if ("c" in s) return Math.abs(Math.hypot(p[0] - s.c[0], p[1] - s.c[1]) - s.r); const d = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1; return Math.abs((p[0] - s.a[0]) * (s.b[1] - s.a[1]) - (p[1] - s.a[1]) * (s.b[0] - s.a[0])) / d; };
const cover = (s: Shape, f: number, i: Item) => { const g = guidesAt(f), m = onScreen(film, i, f), v = sizeOf(m), pts: P[] = []; for (const r of s.polys.flat()) r.forEach((p, n) => { const q = r[(n + 1) % r.length]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 0; d < l; d += Math.max(4, l / 20)) pts.push(put(m, [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l])); }); return pts.filter((p) => g.some((q) => { const d = away(p, q); return d < 2.5 || s.w.some((w) => Math.abs(d - (w * v) / 2) < 2.5); })).length / Math.max(1, pts.length); };
const loose: string[] = []; let solids = 0;
for (const i of film.items) if (i.solid && !i.set && i.fill !== "cut") { solids++; const f = Math.min(N - 1, Math.round(((i.at ?? 0) + done(i)) / 2)), c = cover(live(i.solid, varsAt(film, f), f), f, i); if (c < 0.6) loose.push(`${i.id} (${Math.round(c * 100)} %)`); }
if (loose.length) note.push(`${loose.length} of ${solids} solids fill without guides along their edges, so they are decoration, not construction: ${loose.slice(0, 8).join(", ")}${loose.length > 8 ? " ..." : ""}. Draw their circles and lines first (scaffold), or say set: true if they arrive finished on purpose`);

// 4. words
const inside = (p: P, s: Shape) => s.polys.some((q) => q.reduce((n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i]!, b = r[j]!; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return n !== c; }, false));
const back = ([a, b, c, d, e, g]: ReturnType<typeof onScreen>, [x, y]: P): P => { const det = a * d - b * c || 1e-9; return [(d * (x - e) - c * (y - g)) / det, (a * (y - g) - b * (x - e)) / det]; };
type Text = { say: string; in: number; out: number; box: number[]; size: number; last?: number; set?: boolean };
const texts: Text[] = [], all = (b: number[][]) => [Math.min(...b.map((q) => q[0]!)), Math.min(...b.map((q) => q[1]!)), Math.max(...b.map((q) => q[2]!)), Math.max(...b.map((q) => q[3]!))].map(Math.round);
const boxOf = (m: ReturnType<typeof onScreen>, b: number[]) => { const c = [[b[0]!, b[1]!], [b[2]!, b[1]!], [b[2]!, b[3]!], [b[0]!, b[3]!]].map((p) => put(m, p as P)); return [Math.min(...c.map((q) => q[0])), Math.min(...c.map((q) => q[1])), Math.max(...c.map((q) => q[0])), Math.max(...c.map((q) => q[1]))]; };
const zone = (b: number[]) => b[0]! >= 70 && b[2]! <= 1010 && b[1]! >= 270 && b[3]! <= 1300, whole = (b: number[]) => b[0]! >= 0 && b[2]! <= 1080 && b[1]! >= 0 && b[3]! <= 1920;
const add = (say: string, from: number, to: number, at: (f: number) => { box: number[]; size: number }, set?: boolean, last?: number) => {
  let a = -1, b = -1, box: number[] = [], size = 0; for (let f = Math.max(0, from); f < to; f++) { const q = at(f); if (!whole(q.box)) { if (a >= 0) break; continue; } if (a < 0) a = f; b = f + 1; if (!box.length || (!zone(box) && zone(q.box))) box = q.box; size = Math.max(size, q.size); }
  if (a < 0) { if (!set) fault.push(`"${say}" is never whole in the picture after it has arrived (frames ${from} to ${to})`); return; }
  box = box.map(Math.round);
  if (!set && !zone(box)) fault.push(`"${say}" at ${a} leaves the reading zone x 70 to 1010, y 270 to 1300: it covers x ${box[0]} to ${box[2]}, y ${box[1]} to ${box[3]}`);
  texts.push({ say, in: a, out: b, box, size: Math.round(size), ...(set ? { set: true } : {}), ...(last !== undefined ? { last } : {}) });
};
const leaves = (i: Item): number => { let e = i.out?.at ?? N, p = i.with ? film.items.find((q) => q.id === i.with) : undefined; while (p) { e = Math.min(e, p.out?.at ?? N); const q = p.with; p = q ? film.items.find((z) => z.id === q) : undefined; } return e; };
for (const i of film.items) if (i.say !== undefined) {
  const t = typeOf(film, i), b = all(t.lines.map((l) => [l.x + l.t.box[0], l.y + l.t.box[1], l.x + l.t.box[2], l.y + l.t.box[3]])), from = done(i), to = leaves(i), say = i.say.replace(/\s+/g, " ");
  if (to <= from) { fault.push(`"${say}" leaves at ${to} before it has arrived at ${from}`); continue; }
  add(say, from - (i.how === "cut" ? 0 : 4), to, (f) => { const m = onScreen(film, i, f); return { box: boxOf(m, b), size: t.size * sizeOf(m) }; }, i.set, i.last ?? (i.beats && i.beats.length > 1 ? Math.max(...i.beats) : undefined));
  // what lies under the middle of the word: the last solid that holds it, or the ground; the best of a few frames, for a word may ride on a form that is still growing
  const me = film.items.indexOf(i), need = t.size * sizeOf(onScreen(film, i, Math.min(N - 1, from))) < 80 ? 4.5 : 3, looks = [from, from + 8, Math.round((from + to) / 2)].map((q0) => { const q = Math.min(N - 1, to - 1, q0), bx = boxOf(onScreen(film, i, q), b), mid: P = [(bx[0]! + bx[2]!) / 2, (bx[1]! + bx[3]!) / 2];
    const under = seenAt(film, q).filter((s) => s.i.solid && film.items.indexOf(s.i) < me && inside(back(s.m, mid), live(s.i.solid, s.v, q))).at(-1);
    return { under, c: ratio(toneOf(film.look, i.tone, "ink"), under ? toneOf(film.look, under.i.tone, "solid") : groundAt(film, q)) }; }).sort((x, y) => y.c - x.c), { under, c } = looks[0]!;
  if (c < 3 && !i.set) fault.push(`"${say}" has a contrast of ${c.toFixed(1)} to what lies under it (${under ? `"${under.i.id}"` : "the ground"}), needs ${need}`); else if (c < need && !i.set) note.push(`"${say}" is small and has a contrast of ${c.toFixed(1)}, better ${need}`);
}
for (const r of film.reads ?? []) { const p = film.items.filter((i) => i.id.startsWith(r.ids) && i.solid); if (!p.length) { fault.push(`reads "${r.say}": no solid whose id begins with "${r.ids}"`); continue; }
  add(r.say, r.from, r.to, (f) => { const v = varsAt(film, f), b = all(p.filter((i) => stage(film, i, f).on).map((i) => { const m = onScreen(film, i, f), q = live(i.solid!, v, f).polys.flatMap((a) => a[0]!); return boxOf(m, [Math.min(...q.map((z) => z[0])), Math.min(...q.map((z) => z[1])), Math.max(...q.map((z) => z[0])), Math.max(...q.map((z) => z[1]))]); })); return { box: b, size: b[3]! - b[1]! }; }, r.set); }
texts.sort((a, b) => a.in - b.in);
for (const [k, a] of texts.entries()) for (const b of texts.slice(k + 1)) { const f = Math.max(a.in, b.in) < Math.min(a.out, b.out), w = Math.min(a.box[2]!, b.box[2]!) - Math.max(a.box[0]!, b.box[0]!), h = Math.min(a.box[3]!, b.box[3]!) - Math.max(a.box[1]!, b.box[1]!); if (f && w > 4 && h > 4) note.push(`"${a.say}" and "${b.say}" touch: look at frame ${Math.max(a.in, b.in)}`); }
// words that a solid of the same tone or a heavy form covers
for (const t of texts) if (!t.set && !(film.reads ?? []).some((r) => r.say === t.say)) { const f = Math.min(N - 1, Math.round((t.in + Math.min(t.out, t.in + 40)) / 2)); for (const s of seenAt(film, f)) if (s.i.solid && s.t >= 1) { const shape = live(s.i.solid, s.v, f), [a, b, c, d, e, g] = s.m, det = a * d - b * c; if (Math.abs(det) < 1e-9) continue; let n = 0, k = 0; for (let x = t.box[0]!; x <= t.box[2]!; x += 12) for (let y = t.box[1]!; y <= t.box[3]!; y += 12) { k++; const u = x - e, v = y - g; if (inside([(d * u - c * v) / det, (a * v - b * u) / det], shape)) n++; } if (n / k > 0.02 && n / k < 0.97) note.push(`"${t.say}" and the solid "${s.i.id}" lie on each other (${Math.round((100 * n) / k)} % of the word): look at frame ${f}`); } }
const SOUNDS = "tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat dot lift swish sheet crease land pat stamp tear ink".split(" ");
for (const s of film.sounds ?? []) if (!SOUNDS.includes(s.s)) fault.push(`sound "${s.s}" at ${s.f} does not exist${near(s.s, SOUNDS)}. Use ${SOUNDS.join(" ")}`);
for (const s of [...(film.sounds ?? []).flatMap((q) => [q.note, q.to]), ...(film.bed ?? []).flatMap((q) => q.chord)]) if (s !== undefined && !/^[A-G][#b]?\d$/.test(s)) fault.push(`note "${s}" is not a note like D4 or F#3`);
for (const s of film.sounds ?? []) if (!(s.f >= 0 && s.f < N)) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
const act = new Set<number>(); for (const i of film.items) { for (let f = i.at ?? 0; f < done(i); f++) act.add(f); for (const m of [...(i.move ?? []), ...[i.along ?? []].flat()]) for (let f = m.at; f < m.at + (m.len ?? 22); f++) act.add(f); for (const q of [i.trim, i.out]) if (q) for (let f = q.at; f < q.at + (q.len ?? 12); f++) act.add(f); }
for (const k of [...(film.camera ?? []), ...Object.values(film.vars ?? {}).flat()]) for (let f = k.at; f < k.at + (k.len ?? 0); f++) act.add(f);
for (let f = 0, n = 0; f < N; f++) { n = act.has(f) ? 0 : n + 1; if (n === 45) note.push(`nothing moves from ${f - 44} on for more than 1.5 s`); }

const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const { id, frames, rest_from } = film, top = Math.max(1, ...Array.from({ length: N }, (_, f) => pen(film, f)));
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds: [[film.look.ground, 0], ...(film.grounds ?? []).map((g) => [g.v, g.at])], texts: texts.filter((t) => !t.set), bed: film.bed ?? [], sounds: film.sounds ?? [], scratch: film.pencil ?? -32, ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}), pen: Array.from({ length: N }, (_, f) => [Math.round(60 * Math.sqrt(pen(film, f) / top) * 10) / 10, 0.6, 0.5]) }).replace(/"texts":|"bed":|"sounds":|"pen":/g, "\n$&"));
console.log("when each text stands and can be read:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}${t.set ? "  (set)" : ""}`);

stop();
