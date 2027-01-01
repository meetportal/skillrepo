/** Checks a film of this kit without drawing it, and writes reels/<id>/film.json for flow_check.py and flow_sound.py.
 *  cd studio && bun ../tools/cast_check.ts src/v4/reel<NN>/film.ts        exit code 1 with a line that starts with FAULT */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { apart, behind, boxOf, FACES, Film, findWord, parse, planOf, Sign, signs } from "../studio/src/v4/kits/type-cast/film";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/cast_check.ts src/v4/reel<NN>/film.ts"); process.exit(2); }
const film = ((await import(path.resolve(file))) as { film: Film }).film;
const faults: string[] = [], notes: string[] = [];
const bad = (s: string) => faults.includes(s) || faults.push(s), note = (s: string) => notes.includes(s) || notes.push(s);

// names and value types
const num = "number", str = "string", bool = "boolean", nums = "numbers", any = "any", rows = "list";
const LINE: Record<string, string> = { id: str, role: str, say: str, at: num, out: num, x: num, y: num, align: "l c r", size: num, width: num, block: bool, gap: num, lead: num, rot: num, colour: str, manner: "say shout aside whisper mutter", beats: nums, enter: "cut drop push rise left right grow spell knock", exit: "cut up down left right shrink drain sink topple shoved", enterLen: num, exitLen: num, moves: rows, recast: rows, stop: any, push: rows, from: any, shiver: rows, tip: rows, open: rows, shove: str, under: any, deep: bool, drift: num, climb: num, set: bool, over: bool, quick: bool };
const ROLE = { face: Object.keys(FACES).join(" "), colour: str, side: "l c r", enter: LINE.enter!, exit: LINE.exit!, tempo: num, caps: bool, scale: num, track: num };
const MOVE = { at: num, len: num, x: num, y: num, size: num, rot: num, colour: str, curve: "even glide soft hand fall cut" }, CAST = { at: num, word: any, to: str, how: "cut blend run spread", len: num, via: rows, say: str };
const GROUND = { at: num, colour: str, how: "cut up down left right", len: num, top: num, bottom: num, from: num }, FILM = { id: str, frames: num, cast: any, grounds: rows, lines: rows, rest_from: num, bed: rows, sounds: rows, fx_db: num, bed_db: num };
const look = (o: Record<string, unknown>, want: Record<string, string>, where: string, need: string[] = []) => {
  for (const k of need) if (o?.[k] === undefined) bad(`${where}: "${k}" is missing`);
  for (const [k, v] of Object.entries(o ?? {})) {
    const w = want[k];
    if (!w) { bad(`${where}: there is no "${k}". Known: ${Object.keys(want).join(" ")}`); continue; }
    if (v === undefined || w === any) continue;
    if (w === rows ? !Array.isArray(v) : w === nums ? !Array.isArray(v) || v.some((q) => typeof q !== "number" || !Number.isFinite(q)) : w === num ? typeof v !== "number" || !Number.isFinite(v) : w === str ? typeof v !== "string" : w === bool ? typeof v !== "boolean" : !w.split(" ").includes(v as string)) bad(`${where}: ${k} is ${JSON.stringify(v)}, wanted ${w === num ? "a number" : w === str ? "a text" : w === bool ? "true or false" : w === nums ? "a list of frames" : w === rows ? "a list" : "one of: " + w}`);
  }
  for (const k of ["colour"]) if (typeof o?.[k] === "string" && !/^#[0-9a-fA-F]{6}$/.test(o[k] as string)) bad(`${where}: ${k} "${o[k]}" must be written with six figures, like #14213D`);
};
const o = film as unknown as Record<string, unknown>;
look(o, FILM, "film", ["id", "frames", "cast", "grounds", "lines", "rest_from"]);
for (const [n, r] of Object.entries(film.cast)) look(r as never, ROLE, `role ${n}`, ["face", "colour"]);
film.grounds.forEach((g, i) => look(g as never, GROUND, `ground ${i}`, ["at", "colour"]));
if (film.grounds[0]?.at !== 0) bad("the first ground must start at 0");
const ids = new Set<string>();
for (const l of film.lines) {
  const w = `line ${l.id}`; look(l as never, LINE, w, ["id", "role", "say", "at"]);
  if (ids.has(l.id)) bad(`two lines are called "${l.id}"`); ids.add(l.id);
  l.moves?.forEach((m) => look(m as never, MOVE, w + " moves", ["at"])); l.recast?.forEach((m) => look(m as never, CAST, w + " recast", ["at", "word", "to"]));
  l.push?.forEach((m) => look(m as never, { by: str, dx: num, dy: num, len: num }, w + " push", ["by"])); l.shiver?.forEach((m) => look(m as never, { at: num, len: num, px: num }, w + " shiver", ["at", "len"]));
  l.tip?.forEach((m) => look(m as never, { at: num, len: num, rot: num, curve: MOVE.curve }, w + " tip", ["at", "rot"])); l.open?.forEach((m) => look(m as never, { at: num, len: num, px: num, curve: MOVE.curve }, w + " open", ["at", "px"]));
  if (l.exit === "shoved" && !film.grounds.some((g) => (g.how === "left" || g.how === "right") && Math.abs(g.at - (l.out ?? -99)) < 3)) bad(`${w}: exit "shoved" needs a ground with how: "right" or "left" that comes at frame ${l.out}`);
  if (l.under) look(l.under as never, { at: num, colour: str }, w + " under", ["at", "colour"]);
  if (l.stop) look(l.stop as never, { at: num, after: num }, w + " stop", ["at", "after"]);
  if (l.from) look(l.from as never, { line: str, len: num }, w + " from", ["line"]);
  if (l.size !== undefined && l.width !== undefined) bad(`${w}: give size or width, not both`);
  for (const q of parse(l)) if (!film.cast[q.role]) bad(`${w}: no role "${q.role}" in the cast: ${Object.keys(film.cast).join(", ")}`);
  for (const r of l.recast ?? []) { for (const q of [r.to, ...(r.via ?? [])]) if (!film.cast[q]) bad(`${w}: recast to "${q}", who is not in the cast`); if (r.how === "run" && !r.via?.length) bad(`${w}: recast "run" needs via: [roles]`); if (r.word === "*" ? !["cut", "blend", undefined].includes(r.how) || r.say : false) bad(`${w}: recast of the whole line ("*") can be "cut" or "blend", without say`); if (r.word !== "*" && findWord(parse(l), r.word) < 0 && typeof r.word === "string") note(`${w}: recast word "${r.word}" is not in the first text (fine if an earlier recast brought it)`); }
  const n = parse(l).length; if (l.beats && l.beats.length !== n) bad(`${w}: ${l.beats.length} beats for ${n} words (${parse(l).map((q) => q.t).join(" | ")})`);
  if (l.beats && l.beats.some((b, i) => i && b < l.beats![i - 1]!)) bad(`${w}: beats run backwards`);
  if (l.stop && (l.stop.after < 0 || l.stop.after >= n)) bad(`${w}: stop after word ${l.stop.after}, the words are 0 to ${n - 1}`);
  if (l.out !== undefined && l.out <= l.at) bad(`${w}: out ${l.out} is not after at ${l.at}`);
}
const done = () => { console.log([...notes.map((q) => "NOTE " + q), ...faults.map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(faults.length ? 1 : 0); };
// a film that cannot be laid out has no film.json: an old one would be checked by mistake
const dir = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "reels", String(film.id));
const stop = () => { rmSync(path.join(dir, "film.json"), { force: true }); done(); };
if (faults.length) stop();

let plan: ReturnType<typeof planOf>;
try { plan = planOf(film); } catch (e) { bad((e as Error).message); stop(); }
const union = (q: Sign[]) => [Math.min(...q.map((s) => s.box[0])), Math.min(...q.map((s) => s.box[1])), Math.max(...q.map((s) => s.box[2])), Math.max(...q.map((s) => s.box[3]))].map(Math.round) as [number, number, number, number];
const lum = (c: string) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((q) => (q <= 0.03928 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// every frame: who is there, who touches whom
let three = 0, empty = 0; const met = new Set<string>(), pale = new Map<string, number>();
const cut = new Map<string, number>(), rest = new Map<string, { box: [number, number, number, number]; f: number }>();
for (let f = 0; f < film.frames; f++) {
  const all = signs(film, f), byLine = new Map<string, Sign[]>(); for (const s of all) byLine.set(s.line, [...(byLine.get(s.line) ?? []), s]);
  const faces = new Set(all.filter((s) => s.still).map((s) => film.cast[s.role]!.face)), quiet = all.every((s) => s.still);
  for (const a of faces) for (const b of faces) if (a < b) met.add(a + "|" + b);
  three = faces.size > 2 ? three + 1 : 0; if (three === 12) bad(`three faces stand together at ${f - 11}: ${[...faces].join(", ")}. Two at most`);
  const seen = all.filter((s) => s.box[2] > 0 && s.box[0] < 1080 && s.box[3] > 0 && s.box[1] < 1920);
  empty = seen.length ? 0 : empty + 1; if (empty === 24) note(`nothing stands on the ground from ${f - 23}: a pause longer than 24 frames must be meant`);
  if (quiet) for (const [id, q] of byLine) {
    const l = plan.get(id)!.line; rest.set(id, { box: union(q), f });
    const [x0, , x1] = rest.get(id)!.box;
    if (!l.set && (x0 < 0 || x1 > 1080)) { const n = (cut.get(id) ?? 0) + 1; cut.set(id, n); if (n > 10) bad(`line ${id} is cut by the edge of the frame: smaller, another row, or set: true if it is meant`); }
    if (!l.set) for (const s of q) { const g = behind(film, f, Math.min(1079, Math.max(0, (s.box[0] + s.box[2]) / 2)), Math.min(1919, Math.max(0, (s.box[1] + s.box[3]) / 2))); if (ratio(s.under && s.fill === g ? s.under.fill : s.fill, g) < 3) { const n = (pale.get(id) ?? 0) + 1; pale.set(id, n); if (n > 10) bad(`line ${id}: ${s.fill} on ${g} has contrast ${ratio(s.fill, g).toFixed(1)}, needs 3`); break; } }
    for (const [other, r] of byLine) if (id < other && !l.over && !plan.get(other)!.line.over) { const hit = q.find((a) => r.some((b) => Math.min(a.box[2], b.box[2]) - Math.max(a.box[0], b.box[0]) > 1 && Math.min(a.box[3], b.box[3]) - Math.max(a.box[1], b.box[1]) > 1)); if (hit) bad(`lines ${id} and ${other} lie on each other (letter "${hit.ch}")`); }
  }
}
for (const m of met) { const [a, b] = m.split("|") as [keyof typeof FACES, keyof typeof FACES], d = apart(a, b); if (d < 0.8) bad(`${a} and ${b} stand together and are too much alike (${d.toFixed(1)}, needs 0.8; better 1.5)`); else if (d < 1.2) note(`${a} and ${b} are close relatives (${d.toFixed(1)}): make the difference with size or case`); }

// what a reader gets
const texts: Record<string, unknown>[] = [];
console.log("when each line can be read:");
for (const l of film.lines) {
  const p = plan.get(l.id)!, out = Math.min(p.out, film.frames), shown = p.words.map((w, i) => ({ w, i })).filter((q) => !p.hide.has(q.i));
  if (shown.some((q) => p.on[q.i]! >= out)) { bad(`line ${l.id}: word "${shown.find((q) => p.on[q.i]! >= out)!.w.t}" comes at ${p.on[shown.find((q) => p.on[q.i]! >= out)!.i]}, the line leaves at ${out}`); continue; }
  const settle = p.source.size ? 0 : Math.round(p.enterLen * 0.6), say = (k: number) => { let s = ""; p.states[k]!.words.forEach((w, i) => { if (!p.hide.has(i)) s += (w.glue || !s ? "" : " ") + w.t; }); return s; };
  const first = Math.min(...shown.map((q) => p.on[q.i]!)), last = Math.max(...shown.map((q) => p.on[q.i]!)), lay = p.states[0]!.lay, r = rest.get(l.id);
  if (!r && !l.set) note(`line ${l.id} never stands still together with the rest of the picture`);
  const sizes = signs(film, Math.min(out - 1, Math.max(last + settle + 3, r?.f ?? 0))).filter((s) => s.line === l.id).map((s) => FACES[film.cast[s.role]!.face].xh * s.s), px = Math.round(Math.min(...(sizes.length ? sizes : [0])) * 2);
  void lay;
  const who = (k: number) => { const n: Record<string, number> = {}; p.states[k]!.words.forEach((w, i) => { if (!p.hide.has(i)) n[w.role] = (n[w.role] ?? 0) + w.t.length; }); return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] ?? l.role; };
  const whole = p.states.map((_, k) => k).filter((k) => !p.states[k]!.words.some((w) => w.by)), changes = whole.slice(1).filter((k, j) => say(k) !== say(whole[j]!)).map((k) => p.states[k]!).map((s) => s.at + s.blendLen); let from = first;
  const box = r?.box ?? (boxOf(film, l.id).map(Math.round) as [number, number, number, number]);
  [...changes, out].forEach((to, k) => { const ix = k === 0 ? 0 : p.states.findIndex((s) => s.at + s.blendLen === changes[k - 1]); texts.push({ say: say(ix), in: from + (k ? 0 : settle), out: to, ...(k ? {} : shown.length > 1 ? { last: last + settle } : {}), size: px, box, role: l.role, ...(l.set ? { set: true } : {}), ...(l.quick ? { quick: true } : {}) }); console.log(`  ${String(from).padStart(4)} to ${String(to).padStart(4)}  ${who(ix).padEnd(10)} x ${String(Math.round(px / 2)).padStart(3)} px  ${say(ix)}`); from = to; });
  const lack = p.line.from ? [...new Set(p.states[0]!.lay.cells.filter((c) => !p.source.has(`${l.id}.${c.word}.${c.n}`)).map((c) => c.ch))] : []; if (lack.length) note(`line ${l.id}: ${lack.join(" ")} not found in line ${p.line.from!.line}, they simply appear`);
}
for (const t of texts) if ((t.size as number) < 44 && !t.set) bad(`"${t.say}" has a small x of ${(t.size as number) / 2} px, needs 22`);
const roles = new Set(film.lines.flatMap((l) => parse(l).map((w) => w.role))); for (const r of Object.keys(film.cast)) if (!roles.has(r) && !film.lines.some((l) => l.recast?.some((q) => q.to === r || q.via?.includes(r)))) note(`role ${r} never speaks`);
if (new Set(Object.values(film.cast).map((r) => r.face)).size > 5) bad("more than five faces in a film");
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ frames: film.frames, rest_from: film.rest_from, grounds: film.grounds.filter((g) => g.top === undefined).map((g) => [g.colour, g.at]), texts, bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
done();
