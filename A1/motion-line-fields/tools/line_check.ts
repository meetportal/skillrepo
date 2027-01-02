// bun ../tools/line_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks names, lines, speeds and words, says when each word can be read, writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CURVES, contrast } from "../studio/src/v4/kits/line-fields/ease";
import { beat, bandSpeed, boxOfSay, Field, FieldAt, fieldAt, FH, Film, Form, formPath, full, FW, groundAt, inkOf } from "../studio/src/v4/kits/line-fields/film";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/line_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = ((await import(path.resolve(file))) as { film: Film }).film;
if (!film?.fields) { console.error("FAULT the file has no `export const film` with fields"); process.exit(1); }
const bad: string[] = [], note: string[] = [], N = film.frames;
const once = (l: string[], s: string) => { if (!l.includes(s)) l.push(s); };
const stop = () => { console.log([...note.map((s) => "NOTE " + s), ...bad.map((s) => "FAULT " + s)].join("\n") || "clean"); process.exit(bad.length ? 1 : 0); };
const K = (o: object, ok: string, where: string) => { const l = ok.split(" "); for (const k of Object.keys(o)) if (!l.includes(k)) once(bad, `${where}: "${k}" is not a name the kit knows; it knows ${ok}`); };
const timed = (ks: { at: number; len?: number; curve?: string }[] | undefined, ok: string, where: string) => { let last = -1e9; for (const k of ks ?? []) { K(k, `at len curve ${ok}`, `${where}, key at ${k.at}`); if (typeof k.at !== "number") bad.push(`${where}: a key has no at: <frame>`); if (k.curve && !CURVES[k.curve as keyof typeof CURVES]) once(bad, `${where}: no curve "${k.curve}"; there are ${Object.keys(CURVES).join(" ")}`); if (k.at < last) once(bad, `${where}: keys must stand in the order of their frames (${k.at} after ${last})`); last = k.at; for (const [n, v] of Object.entries(k)) if (typeof v === "number" && !Number.isFinite(v)) bad.push(`${where}, key at ${k.at}: ${n} is not a number`); } };
const FORM = "word size align font wght track disc rect round path s x y rot soft";
const form = (q: Form, where: string) => { try { formPath(film.look, q); } catch (e) { once(bad, `${where}: ${(e as Error).message}`); } if (q.word && /\d/.test(q.word)) bad.push(`digit in "${q.word}"`); };
const ink = (n: string, where: string) => { try { inkOf(film, n); } catch (e) { once(bad, `${where}: ${(e as Error).message}`); } };

// 1. names and values of the file
K(film, "id frames look fields says blocks grounds rest_from bed sounds fx_db bed_db", "film");
K(film.look, "ground inks type font wght track", "look");
for (const [n, c] of [["ground", film.look.ground], ...Object.entries(film.look.inks)] as [string, string][]) if (!/^#[0-9a-f]{6}$/i.test(c)) bad.push(`colour ${n}: "${c}" must look like #0E4A55`);
ink(film.look.type, "look.type");
if (typeof film.rest_from !== "number") bad.push("film needs rest_from: the frame of the last information");
const ids = film.fields.map((q) => q.id); ids.filter((v, i) => ids.indexOf(v) !== i).forEach((v) => bad.push(`two fields are called "${v}"`));
for (const q of film.fields) {
  const w = `field "${q.id}"`;
  K(q, "id ink like pitch line angle x y slide drift at out box disc inside outside keys relief swell bend unrest loose", w); ink(q.ink, w);
  timed(q.keys, "slide pitch line angle x y box disc", w);
  if (q.keys?.some((k) => k.disc) && !q.disc) bad.push(`${w}: a key moves disc, but the field has none: disc: [x, y, r]`);
  for (const r of q.relief ?? []) { K(r, `${FORM} by keys set`, `${w}, relief`); form(r, `${w}, relief`); timed(r.keys, "by x y", `${w}, relief`); if (!r.by && !r.keys?.some((k) => k.by)) bad.push(`${w}: relief "${r.word ?? "form"}" never gets a by: keys: [{ at: 60, len: 40, by: 0.5 }]`); for (const v of [r.by, ...(r.keys ?? []).map((k) => k.by)]) if (v !== undefined && Math.abs(v) > 1) bad.push(`${w}: relief by ${v} is a share of the pitch, 0.5 is half a line step`); }
  for (const r of q.swell ?? []) { K(r, `${FORM} to amount keys set`, `${w}, swell`); form(r, `${w}, swell`); timed(r.keys, "amount to x y", `${w}, swell`); if (typeof r.to !== "number") bad.push(`${w}: swell needs to: <px thickness inside the form>`); }
  for (const b of q.bend ?? []) { K(b, "kind x y r by long run keys", `${w}, bend`); timed(b.keys, "by x y r long", `${w}, bend`); if (!["bump", "wave", "ring", "round"].includes(b.kind)) bad.push(`${w}: no bend "${b.kind}"; there are bump wave ring round`); if (!b.by && !b.keys?.some((k) => k.by)) bad.push(`${w}: bend ${b.kind} never gets a by`); if (b.kind === "round" && [b.by, ...(b.keys ?? []).map((k) => k.by)].some((v) => v !== undefined && (v < 0 || v > 1))) bad.push(`${w}: bend round takes by 0 to 1 (1: the disc of radius r is free)`); }
  timed(q.unrest, "to how spread from", `${w}, unrest`);
  for (const u of q.unrest ?? []) { if (u.how && !["tilt", "torn"].includes(u.how)) bad.push(`${w}: no unrest "${u.how}"; there are tilt torn`); if (u.to < 0 || u.to > 1) bad.push(`${w}: unrest to ${u.to}, 0 to 1`); }
  for (const l of q.loose ?? []) { K(l, "line ink keys", `${w}, loose`); if (l.ink) ink(l.ink, `${w}, loose`); timed(l.keys, "shift line a b turn", `${w}, loose line ${l.line}`); if (!Number.isInteger(l.line)) bad.push(`${w}: loose line ${l.line} must be a whole number; use lineNear(pitch, origin, place)`); }
  try { const g = full(film, q); if (g.pitch === undefined) bad.push(`${w} has no pitch (px from line to line), and no field to be like`); } catch (e) { bad.push((e as Error).message); }
}
for (const q of film.says ?? []) { const w = `say "${q.say}"`; K(q, "say x y size align ink in out how leave len font wght track pairs lead words keys set last", w); if (q.ink) ink(q.ink, w); timed(q.keys, "x y s", w); if (typeof q.in !== "number") bad.push(`${w} needs in: <frame>`); if (q.out !== undefined && q.out <= q.in) bad.push(`${w}: out ${q.out} is not after in ${q.in}`); for (const h of [q.how, q.leave]) if (h && !["lines", "rise", "cut"].includes(h)) bad.push(`${w}: no way "${h}"; there are lines rise cut`); if (q.words && q.words.length !== q.say.split(/\s+/).length) bad.push(`${w}: words has ${q.words.length} frames for ${q.say.split(/\s+/).length} words`); }
for (const b of film.blocks ?? []) { K(b, "id ink box round at out over keys", `block "${b.id}"`); ink(b.ink, `block "${b.id}"`); timed(b.keys, "box round", `block "${b.id}"`); }
for (const g of film.grounds ?? []) ink(g.ink, "grounds");
for (const s of film.sounds ?? []) if (!(s.f >= 0 && s.f < N)) bad.push(`sound ${s.s} at ${s.f} lies outside the film`);
if (bad.length) stop();

// 2. frame by frame: thickness, speed, bands
const area = (q: FieldAt) => { const [x, y, w, h] = q.box, a = Math.max(0, Math.min(FW, x + w) - Math.max(0, x)) * Math.max(0, Math.min(FH, y + h) - Math.max(0, y)); return (q.disc ? Math.min(a, Math.PI * q.disc[2] ** 2) : a) / (FW * FH); };
const shared = (a: FieldAt, b: FieldAt) => { const w = Math.min(FW, a.box[0] + a.box[2], b.box[0] + b.box[2]) - Math.max(0, a.box[0], b.box[0]), h = Math.min(FH, a.box[1] + a.box[3], b.box[1] + b.box[3]) - Math.max(0, a.box[1], b.box[1]); return Math.min(area(a), area(b), (Math.max(0, w) * Math.max(0, h)) / (FW * FH)); };
const thin = new Map<string, number>(), quick = new Map<string, { f: number; v: number; n: number }>(), pulse = new Map<string, { f: number; v: number; n: number }>();
const phase = (q: FieldAt, x: number, y: number) => { const t = (q.angle * Math.PI) / 180; return (-(x - q.x) * Math.sin(t) + (y - q.y) * Math.cos(t) - q.slide) / q.pitch; };
const spots: [number, number][] = [[200, 300], [880, 300], [540, 960], [200, 1600], [880, 1600]];
let was: FieldAt[] = [];
const bands = new Map<string, string>();
for (let f = 0; f < N; f++) {
  const now = film.fields.map((q) => fieldAt(film, q, f)).filter((q) => q !== undefined);
  for (const q of now) {
    const old = was.find((p) => p.id === q.id), seenArea = area(q); if (seenArea < 0.01 || q.line <= 0.5) continue;
    const gap = q.pitch - q.line, rest = old && Math.abs(old.line - q.line) + Math.abs(old.pitch - q.pitch) < 0.01;
    if (rest && (q.line < 5.99 || (gap < 5.99 && gap > 0.5))) thin.set(q.id, (thin.get(q.id) ?? 0) + 1);
    if (!old || old.line <= 0.5) continue;
    // share of a pitch that the lines travel in one frame, at the worst of five places
    const v = Math.max(...spots.filter(([x, y]) => x >= q.box[0] && x <= q.box[0] + q.box[2] && y >= q.box[1] && y <= q.box[1] + q.box[3]).map(([x, y]) => Math.abs(phase(q, x, y) - phase(old, x, y))), 0);
    if (v > 0.25) { const s = quick.get(q.id) ?? { f, v: 0, n: 0 }; s.n++; if (v > s.v) { s.v = v; s.f = f; } quick.set(q.id, s); }
  }
  for (const [i, a] of now.entries()) for (const b of now.slice(i + 1)) {
    const oa = was.find((p) => p.id === a.id), ob = was.find((p) => p.id === b.id); if (!oa || !ob || shared(a, b) < 0.15 || a.line < 1 || b.line < 1) continue;
    // the broad picture turns from light to dark once for every step of the difference of the two phases
    const v = Math.max(...spots.map(([x, y]) => Math.abs(phase(a, x, y) - phase(b, x, y) - phase(oa, x, y) + phase(ob, x, y)))), id = `${a.id} over ${b.id}`;
    if (v > 0.1) { const s = pulse.get(id) ?? { f, v: 0, n: 0 }; s.n++; if (v > s.v) { s.v = v; s.f = f; } pulse.set(id, s); }
    if (a.angle === b.angle && a.pitch !== b.pitch && !bands.has(id) && f % 10 === 5) { const d = (a.slide - oa.slide) - (b.slide - ob.slide); bands.set(id, `${id} at ${f}: bands of ${beat(a.pitch, b.pitch).toFixed(0)} px${Math.abs(d) > 1e-3 ? `, run ${Math.abs(bandSpeed(a.pitch, b.pitch, d)).toFixed(1)} px a frame` : ""}`); if (beat(a.pitch, b.pitch) < 200) note.push(`${id} at ${f}: bands only ${beat(a.pitch, b.pitch).toFixed(0)} px wide look like op art; bring the pitches nearer (${(a.pitch * 1.06).toFixed(1)} beside ${a.pitch.toFixed(1)})`); }
  }
  was = now;
}
for (const [id, n] of thin) if (n > 8) bad.push(`field "${id}": line or gap under 6 px for ${n} frames; they vanish on a phone. Make the pitch wider, or line 0 or the whole pitch`);
for (const [id, s] of quick) (s.n > 20 ? bad : note).push(`field "${id}": its lines move ${s.v.toFixed(2)} of a pitch in a frame near ${s.f} (${s.n} frames over 0.25): above a quarter they seem to stand or run back. ${s.n > 20 ? "Slower, a wider pitch, or under 20 frames" : "Short enough"}`);
for (const [id, s] of pulse) (s.n > 30 ? bad : note).push(`${id}: every place turns light and dark ${(s.v * 30).toFixed(1)} times a second near ${s.f} (${s.n} frames over 3 a second). ${s.n > 30 ? "Slower: keep it under 3, or under 30 frames" : "Short enough"}`);

// 3. words: solid ones and those in the lines
type Text = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean; last?: number; lines?: boolean };
const texts: Text[] = [];
for (const q of film.says ?? []) {
  const len = q.how === "cut" ? 0 : Math.round((q.len ?? (q.how === "rise" ? 12 : 10)) * 0.6), out = q.out ?? N, f = Math.min(out - 1, q.in + len + 14), box = boxOfSay(film, q, f).map(Math.round);
  const last = q.last ?? (q.words && q.words.length > 1 ? q.words.at(-1)! + len : undefined);
  texts.push({ say: q.say.replace(/\n/g, " "), in: q.in + len, out: out - ((q.leave ?? q.how) === "cut" ? 0 : 5), box, size: q.size, set: q.set, last });
  const c = contrast(inkOf(film, q.ink ?? film.look.type), groundAt(film, f)), on = (film.blocks ?? []).some((b) => f >= (b.at ?? 0) && f < (b.out ?? N));
  if (c < 3.5 && !on) bad.push(`"${q.say}" has a contrast of ${c.toFixed(1)} on the ground, needs 3.5`);
  // solid words and lines do not mix
  for (const k of film.fields) { const a = fieldAt(film, k, f); if (!a || a.line < 1) continue; const w = Math.min(box[2]!, a.box[0] + a.box[2]) - Math.max(box[0]!, a.box[0]), h = Math.min(box[3]!, a.box[1] + a.box[3]) - Math.max(box[1]!, a.box[1]); if (w > 4 && h > 4 && !a.outside && !a.disc && !a.inside && !a.bend.some((b) => b.kind === "round") && !(film.blocks ?? []).some((b) => b.over)) once(note, `"${q.say}" stands on the lines of "${k.id}" at ${f}: end the box of the field before it, or give the field outside: { rect: [w, h], x, y }`); }
}
for (const q of film.fields) for (const [i, r] of (q.relief ?? []).entries()) if (r.word) {
  const from: number[] = []; let size = r.size!;
  for (let f = 0; f < N; f++) { const a = fieldAt(film, q, f); if (!a || a.line < 1) continue; const e = Math.abs(a.relief[i]!.weight) * a.pitch, free = Math.min(a.line, a.pitch - a.line); if (e >= free * 0.55 && e <= a.pitch - free * 0.45 && !a.restless) from.push(f); }
  if (!from.length) { if (!r.set) bad.push(`field "${q.id}": "${r.word}" in the lines never stands clear; by must reach ${(0.5).toFixed(1)} while the field is there and at rest`); continue; }
  const a = fieldAt(film, q, from.at(-1)!)!, b = formPath(film.look, r).box, at = a.relief[i]!;
  if (size < 200 && !r.set) note.push(`"${r.word}" in the lines is ${size} px; under 200 it falls apart. At least 7 lines in the height of a small letter: pitch ${a.pitch.toFixed(0)} wants a size of ${Math.ceil((a.pitch * 7) / 0.5)}`);
  texts.push({ say: r.word, in: from[0]!, out: from.at(-1)! + 1, box: [b[0] + at.x, b[1] + at.y, b[2] + at.x, b[3] + at.y].map(Math.round), size, set: r.set, lines: true });
}
for (const q of film.fields) for (const r of q.swell ?? []) if (r.word && !r.set) { const f = [...Array(N).keys()].filter((f) => { const a = fieldAt(film, q, f), s = a?.swell.find((v) => v.word === r.word); return a && s && s.weight > 0.6; }); if (f.length) { const b = formPath(film.look, r).box; texts.push({ say: r.word, in: f[0]!, out: f.at(-1)! + 1, box: [b[0] + r.x, b[1] + r.y, b[2] + r.x, b[3] + r.y].map(Math.round), size: r.size!, lines: true }); } }
texts.sort((a, b) => a.in - b.in);
console.log("when each word can be read:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${String(t.size).padStart(4)} px  ${t.say}${t.lines ? "   (in the lines)" : ""}${t.set ? "   (set piece)" : ""}`);
for (const b of bands.values()) console.log("  " + b);
const g: [string, number][] = [[groundAt(film, 0), 0]]; for (const k of film.grounds ?? []) g.push([inkOf(film, k.ink), k.at]);
const dir = path.resolve(import.meta.dir, "..", "reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ frames: N, rest_from: film.rest_from, grounds: g, texts: texts.map(({ lines: _, ...t }) => t), bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
stop();
