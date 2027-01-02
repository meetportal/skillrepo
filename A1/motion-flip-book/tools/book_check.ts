// bun ../tools/book_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks the book and what can be read in it, writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { camera, clamp, colour, Film, flat, Item, plan, Print, project, scene, turnOf } from "../studio/src/v4/kits/flip-book/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/book_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...new Set(note)].map((q) => "NOTE " + q).concat([...new Set(fault)].map((q) => "FAULT " + q)).join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
let film: Film;
try { film = (await import(path.resolve(file))).film as Film; } catch (e) { fault.push((e as Error).message); stop(); }
film = film!; if (!film) { fault.push(`${file} exports no "film"`); stop(); }

// 1. names and values
const known = (o: object | undefined, keys: string, where: string) => { for (const k of Object.keys(o ?? {})) if (!keys.split(" ").includes(k)) fault.push(`${where}: "${k}" is not known. Use ${keys.split(" ").join(", ")}`); };
known(film, "id frames look book cover leaves turns camera grounds rest_from bed sounds paper fx_db bed_db", "film");
known(film.look, "ground cover paper ink second pale shadow", "look"); known(film.book, "bound w h blank thick edge", "book"); known(film.cover, "front inside backInside back", "cover");
for (const k of ["id", "frames", "look", "book", "leaves", "turns", "camera", "rest_from"] as const) if (film[k] === undefined) fault.push(`film.${k} is missing`);
for (const k of ["ground", "cover", "paper", "ink"] as const) if (!/^#[0-9a-f]{6}$/i.test(film.look?.[k] ?? "")) fault.push(`look.${k} "${film.look?.[k]}" is not a colour like #F47B20`);
if (!["left", "top"].includes(film.book?.bound)) fault.push(`book.bound "${film.book?.bound}" is "left" or "top"`);
if (fault.length) stop();
film.leaves.forEach((l, i) => known(l, "front back play", `leaf ${i + 1}`));
const TURN_KEYS: Record<string, string> = { open: "len", turn: "len n every", flick: "len n air run", peek: "len to hold then", stick: "len", pair: "len", back: "len n every", close: "len", lift: "len to hold" };
for (const t of film.turns) { if (!TURN_KEYS[t.how]) { fault.push(`turn at ${t.at}: how "${t.how}" does not exist. Use ${Object.keys(TURN_KEYS).join(", ")}`); continue; } known(t, `at how ${TURN_KEYS[t.how]}`, `turn at ${t.at} (${t.how})`); if (t.how === "peek" && t.to !== undefined && !(t.to > 0 && t.to < 1)) fault.push(`peek at ${t.at}: "to" lies between 0 and 1`); if (t.then && !["back", "over"].includes(t.then)) fault.push(`peek at ${t.at}: then is "back" or "over"`); }
for (const k of film.camera) { known(k, "at v tilt rot len curve", `camera at ${k.at}`); if (k.v && (k.v.length !== 3 || k.v.some((v) => !Number.isFinite(v)))) fault.push(`camera at ${k.at}: v is [x, y, zoom]; take shot({ book }, "spread")`); if (k.v && k.v[2] > 6) note.push(`camera at ${k.at}: zoom ${k.v[2]}`); if (k.curve && !["even", "glide", "soft", "hand", "fall", "cut"].includes(k.curve)) fault.push(`camera at ${k.at}: curve "${k.curve}" does not exist. Use even, glide, soft, hand, fall, cut`); if ((k.tilt ?? 0) < 0 || (k.tilt ?? 0) > 40) fault.push(`camera at ${k.at}: tilt goes from 0 to 40`); }
if (film.camera[0]?.at !== 0 || !film.camera[0]?.v) fault.push("the camera needs a first key at 0 with v");
if (fault.length) stop();
/** The same fault on every leaf of a run is said once. */
const once = new Set<string>(), tell = (where: string, what: string) => { if (!once.has(what)) { once.add(what); fault.push(`${where}: ${what}`); } };
let p!: ReturnType<typeof plan>; try { p = plan(film); } catch (e) { fault.push((e as Error).message); stop(); }

// 2. print: colours, edges of the page
const { w, h, bound } = film.book, side = (i: number, back: boolean): Item[] => (i === 0 ? (back ? film.cover?.inside : film.cover?.front) : i === p.n - 1 ? (back ? film.cover?.back : film.cover?.backInside) : back ? film.leaves[i - 1]?.back : film.leaves[i - 1]?.front) ?? [];
const name = (i: number, back: boolean) => (i === 0 ? (back ? "inside of the cover" : "cover") : i === p.n - 1 ? (back ? "back cover" : "inside of the back cover") : `leaf ${i}, ${back ? "back" : "front"}`);
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((q, r) => r - q); return (x! + 0.05) / (y! + 0.05); };
for (let i = 0; i < p.n; i++) for (const back of [false, true]) { let on = i === 0 || i === p.n - 1 ? film.look.cover : film.look.paper;
  for (const x of flat(side(i, back))) { let c = ""; try { c = colour(film, x.ink); } catch (e) { fault.push(`${name(i, back)}: ${(e as Error).message}`); continue; } if (x.kind === "fill") { on = c; continue; }
    if (x.say) { const [a, b, d, e] = x.box!; if (!x.set && (a < 14 || d > w - 14 || b < 14 || e > h - 14)) tell(name(i, back), `"${x.say}" comes nearer than 14 px to the edge of the page (${[a, b, d, e].map(Math.round)}; the page is ${w} x ${h}). fit("${x.say}", ${w - 80}) gives a size that fits`); if (!x.set && ratio(c, on) < 3) tell(name(i, back), `"${x.say}" has a contrast of ${ratio(c, on).toFixed(1)} on its page, needs 3`); } } }

// 3. when each text can be read: its side lies open and is not covered, and it stands on the screen
type Text = { say: string; in: number; out: number; box: number[]; size: number; last?: number; set?: boolean };
const texts: Text[] = [], seen = new Map<string, Text>(), ever = new Set<string>(), OPEN = 0.82;
const state = (f: number) => Array.from({ length: p.n }, (_, i) => turnOf(p, i, f).t);
for (let f = 0; f < film.frames; f++) {
  const t = state(f), cam = camera(film, f), pro = project(film, cam), now = new Set<string>();
  const r = t.findIndex((v, i) => v < 0.16 && (i === 0 || t[i - 1]! > 0.5)), l = t.map((v, i) => (v > OPEN ? i : -1)).filter((i) => i >= 0).pop() ?? -1, blocked = l >= 0 && t.slice(l + 1).some((v) => v > 0.66);
  const open: [number, boolean][] = []; if (r >= 0) open.push([r, false]); if (l >= 0 && !blocked) open.push([l, true]);
  const sc = open.length ? scene(film, f) : null;
  for (const [i, back] of open) for (const x of flat(side(i, back))) { if (x.kind !== "print" || !x.say) continue;
    const q = x as Print, [a, b, c, d] = q.box!, Z = back ? sc!.HL : sc!.HR, pt = (X: number, Y: number) => (bound === "top" ? pro(back ? Y - h : Y, X - w / 2, Z * 0.9) : pro(back ? X - w : X, Y - h / 2, Z * 0.9)), c4 = [pt(a, b), pt(c, b), pt(c, d), pt(a, d)], box = [Math.min(...c4.map((v) => v[0])), Math.min(...c4.map((v) => v[1])), Math.max(...c4.map((v) => v[0])), Math.max(...c4.map((v) => v[1]))].map(Math.round);
    if (box[0]! < -2 || box[2]! > 1082 || box[1]! < 0 || box[3]! > 1920) continue;
    // the same words on the same spot of the next page go on
    const me = `${i}${back}${q.say}|`, near = [...seen.keys()].find((k) => k.startsWith(me) && seen.get(k)!.out === f) ?? [...seen.keys()].find((k) => { const o = seen.get(k)!; return o.say === q.say && o.out >= f - (film.turns.some((t) => t.how === "flick" && f >= t.at && f <= t.at + (t.len ?? 50) + 4) ? 26 : 9) && Math.abs(o.box[1]! - box[1]!) < 90 && Math.abs(o.box[0]! - box[0]!) < 90; }), key = near ?? `${me}${f}`, had = seen.get(key); now.add(key); ever.add(`${i}${back}${q.say}`);
    if (had) { had.out = f + 1; const free = (v: number[]) => Math.min(v[0]! - 70, 1010 - v[2]!, v[1]! - 270, 1300 - v[3]!); if (free(box) > free(had.box)) had.box = box; had.size = Math.max(had.size, Math.round(q.size! * cam.zoom)); }
    else { const n: Text = { say: q.say!, in: f, out: f + 1, box, size: Math.round(q.size! * cam.zoom), ...(q.set ? { set: true } : {}) }; seen.set(key, n); texts.push(n); } }
}
const all = texts.sort((a, b) => a.in - b.in), good = all.filter((t) => t.out - t.in >= 10 + 6 * t.say.split(/\s+/).length);
// a text that flashes by while its page is moving counts only if it is never open long enough
const keep = all.filter((t) => good.includes(t) || !good.some((g) => g.say === t.say));
for (let i = 1; i < p.n - 1; i++) for (const back of [false, true]) for (const x of flat(side(i, back))) if (x.kind === "print" && x.say && !x.set && !ever.has(`${i}${back}${x.say}`)) { const run = all.some((t) => t.say === x.say); if (!run) fault.push(`${name(i, back)}: "${x.say}" never lies open in the picture`); }
for (const [n, a] of keep.entries()) for (const b of keep.slice(n + 1)) { const t = Math.min(a.out, b.out) - Math.max(a.in, b.in), x = Math.min(a.box[2]!, b.box[2]!) - Math.max(a.box[0]!, b.box[0]!), y = Math.min(a.box[3]!, b.box[3]!) - Math.max(a.box[1]!, b.box[1]!); if (t > 6 && x > 4 && y > 4 && !a.set && !b.set) note.push(`"${a.say}" and "${b.say}" touch each other at ${Math.max(a.in, b.in)}`); }

// 4. the flick: how long each drawing is seen
for (const t of film.turns.filter((q) => q.how === "flick")) { const n = t.n ?? 20, len = t.len ?? n * 2.5, e = (len - (t.air ?? 9)) / Math.max(1, n - 1); if (e < 1.15) fault.push(`flick at ${t.at}: ${n} leaves in ${len} frames, a new drawing every ${e.toFixed(1)} frames; it blurs under 1.3. Give it ${Math.round(n * 1.9 + 9)} frames`); else if (e > 5) note.push(`flick at ${t.at}: a drawing every ${e.toFixed(1)} frames looks like single turns; 1.6 to 3 is a flick`); }
const written = film.leaves.length, used = p.cur(1e9) - 1; if (used < written - 1) note.push(`only ${used} of ${written} leaves are turned in this film`);
for (const s of film.sounds ?? []) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);

// 5. the sound of the paper, made from the turns
const db = film.paper === undefined ? -24 : film.paper, paper: object[] = [];
if (db !== false) { const fl = p.landed.filter((q) => q.kind === "flick"); for (const q of p.landed) { const pan = bound === "left" ? 0.25 : 0; if (q.f >= film.frames) continue;
  if (q.kind === "flick") { const k = fl.indexOf(q), gap = k ? q.f - fl[k - 1]!.f : 4; paper.push({ f: q.f, s: "flap", db: db - 4 + clamp((gap - 1) / 3) * 4, note: "D4", len: 4, pan: (k % 2 ? 1 : -1) * 0.12 }); }
  else if (q.kind === "cover") { const soft = q.len < 12 ? 2 : 0; paper.push({ f: q.start + 1, s: "sheet", len: q.len * 0.7, db: db - 7, pan }, { f: q.f, s: "board", note: "D3", db: db + 5 + soft, pan: -pan }); }
  else paper.push({ f: q.start, s: "sheet", len: Math.min(16, q.len * 0.9), db: db - 3, pan }, { f: q.f, s: "land", note: "D3", db: db - 1, pan: -pan }); }
  for (const t of film.turns) if (t.how === "stick") { const len = t.len ?? 42; paper.push({ f: t.at + len * 0.2, s: "crease", note: "D3", db: db - 5 }, { f: t.at + len * 0.66, s: "crease", note: "A3", db: db }); } else if (t.how === "peek") paper.push({ f: t.at, s: "sheet", len: t.len ?? 12, db: db - 5 }); }
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const { id, frames, rest_from } = film, grounds = [[film.look.ground, 0], ...(film.grounds ?? []).map((g) => [colour(film, g.ink), g.at])];
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds, texts: keep.filter((t) => !t.set), bed: film.bed ?? [], sounds: [...paper, ...(film.sounds ?? [])], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1) + "\n");
console.log("when each text lies open and can be read:");
for (const t of keep) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}${t.set ? "  (set)" : ""}  [${t.box}]`);
console.log(`leaves ${p.n - 2}, turned ${Math.min(used, p.n - 2)}; landings: ${p.landed.filter((q) => q.kind !== "flick").map((q) => Math.round(q.f)).join(" ")}`);
stop();
