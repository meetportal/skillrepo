// bun ../tools/echo_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks names, values, strobing, accent and reading; writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { blocksOf, coats, colour, faceOf, Film, missing, numbers, NUMS, picks, Row, rowsOf, Stack, viewOf } from "../studio/src/v4/kits/echo-type/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/echo_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, fault: string[] = [], note: string[] = [];
if (!film) { console.error(`FAULT ${file} exports no "film"`); process.exit(1); }
const stop = () => { console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };

// 1. names and values
const CURVE = ["even", "glide", "soft", "hand", "fall", "cut"], W = (s: string) => new Set(s.split(" "));
const KEYS = {
  film: W("id frames look grounds stacks blocks camera rest_from bed sounds fx_db bed_db"), look: W("ground ink accent face track"),
  stack: W("id say face track align x y size width justify rows step dir squeeze drift taper rot lag fade run gate path lean across ink outline edge front lie awake hold behind fixed at out keys change odd read last"),
  key: new Set([...NUMS, "at", "len", "curve"]), change: W("at say how len each from row col ink"), odd: W("row col at len curve each x y rot s high ink hide still outline"),
  gate: W("y reach flat side past"), across: W("gap shift alternate"), ground: W("at ground ink accent from len curve"), camera: W("at v len curve"), block: W("id ink x0 y0 x1 y1 at out keys"), edges: W("at len curve x0 y0 x1 y1"), sound: W("f s note db len to pan times each decay notes room"), bed: W("from to chord db fade fall bright"),
} as Record<string, Set<string>>;
const WHERE: Record<string, string> = { text: "say", word: "say", color: "ink", colour: "ink", count: "rows", scale: "s", gap: "step (1.25 leaves a quarter of a capital between rows)", angle: "rot", rotate: "rot", delay: "lag, or each", stagger: "each", speed: "run with a key and curve even", offset: "drift" };
const known = (o: object | undefined, kind: string, label: string) => { for (const k of Object.keys(o ?? {})) if (!KEYS[kind]!.has(k)) fault.push(`${label}: "${k}" is not a key of a ${kind}.${WHERE[k] ? ` Did you mean ${WHERE[k]}?` : ""} Keys: ${[...KEYS[kind]!].join(" ")}`); };
const numb = (o: object, keys: readonly string[], label: string) => { for (const k of keys) { const v = (o as never)[k] as unknown; if (v !== undefined && (typeof v !== "number" || !Number.isFinite(v))) fault.push(`${label}: ${k} must be a number, it is ${JSON.stringify(v)}`); } };
const curve = (o: { curve?: string; at?: unknown }, label: string) => { if (o.curve && !CURVE.includes(o.curve)) fault.push(`${label}: curve "${o.curve}" does not exist. Use ${CURVE.join(", ")}`); if (typeof o.at !== "number") fault.push(`${label}: "at" (the frame it starts) is missing`); };
known(film, "film", "film"); known(film.look, "look", "look");
for (const k of ["frames", "rest_from"] as const) if (typeof film[k] !== "number") fault.push(`film.${k} is missing${k === "rest_from" ? ": the frame at which the last information stands" : ""}`);
for (const k of ["ground", "ink", "accent"] as const) if (!/^#[0-9a-f]{6}$/i.test(film.look?.[k] ?? "")) fault.push(`look.${k} "${film.look?.[k]}" is not a colour like #16264F`);
try { faceOf(film.look.face); } catch (e) { fault.push((e as Error).message); }
const ids = film.stacks.map((s) => s.id);
ids.forEach((n, i) => { if (ids.indexOf(n) !== i) fault.push(`two stacks are called "${n}"`); });
for (const s of film.stacks) {
  const l = `stack "${s.id}"`; known(s, "stack", l); numb(s, [...NUMS, "width", "justify", "outline", "edge", "at", "out"], l);
  if (typeof s.say !== "string" || !s.say) { fault.push(`${l}: "say" (the word) is missing`); continue; }
  if (typeof s.x !== "number" || typeof s.y !== "number") fault.push(`${l}: x and y (middle of row 0) are missing`);
  if (s.size !== undefined && s.width !== undefined) fault.push(`${l}: give size or width, not both`);
  if (s.dir && !["down", "up", "both"].includes(s.dir)) fault.push(`${l}: dir "${s.dir}" does not exist. Use down, up, both`);
  if (s.align && !["l", "c", "r"].includes(s.align)) fault.push(`${l}: align "${s.align}" does not exist. Use l, c, r`);
  if (s.squeeze !== undefined && (s.squeeze <= 0 || s.squeeze > 1)) fault.push(`${l}: squeeze is a factor from row to row, above 0 and at most 1 (1 = all equal, 0.85 = gently flatter)`);
  if (s.taper !== undefined && (s.taper <= 0 || s.taper > 1.3)) fault.push(`${l}: taper is a factor from row to row, 0.7 to 1`);
  if (s.fade !== undefined && (s.fade < 0 || s.fade >= 1)) fault.push(`${l}: fade is a share from row to row, 0 to 0.5`);
  if (s.outline !== undefined && s.outline < 3) fault.push(`${l}: outline ${s.outline} px flickers and is lost on a phone; 3 at least`);
  if ((s.out ?? film.frames) <= (s.at ?? 0)) fault.push(`${l}: goes (${s.out}) before it comes (${s.at})`);
  if (s.keys?.some((k) => k.awake !== undefined) && (!s.lie || s.awake === undefined)) fault.push(`${l}: "awake" in keys needs lie: [0.1, 16] and a start, awake: 0, on the stack`);
  if (s.lie && (!Array.isArray(s.lie) || s.lie.length !== 2)) fault.push(`${l}: lie is [share of the height, px of air], for example lie: [0.1, 16]`);
  if (typeof s.behind === "string" && !film.blocks?.some((b) => b.id === s.behind)) fault.push(`${l}: behind "${s.behind}" is not the id of a block. Blocks: ${(film.blocks ?? []).map((b) => b.id).join(", ") || "none"}`);
  if (s.hold && !["first", "last"].includes(s.hold)) fault.push(`${l}: hold "${s.hold}" does not exist. Use first, last`);
  if (s.gate) { known(s.gate, "gate", l + ", gate"); numb(s.gate, ["y", "reach", "flat"], l + ", gate"); if (s.gate.y === undefined) fault.push(`${l}: gate needs y, the line on which rows are pressed flat`); }
  if (!s.gate && s.keys?.some((k) => k.gateY !== undefined || k.flat !== undefined || k.reach !== undefined)) fault.push(`${l}: gateY, reach and flat in keys need a gate: { y } on the stack`);
  if (s.keys?.some((k) => k.go !== undefined) && !s.path) fault.push(`${l}: "go" needs a path: [[x, y], ...]`);
  if (s.path && !s.keys?.some((k) => k.go !== undefined)) note.push(`${l}: has a path but no key with go, so it stands at its first point`);
  if (s.keys?.some((k) => k.run !== undefined) && !s.across) fault.push(`${l}: "run" needs across: { gap, shift }`);
  if (s.across) known(s.across, "across", l + ", across");
  for (const k of s.keys ?? []) { known(k, "key", `${l}, key at ${k.at}`); numb(k, [...NUMS, "at", "len"], `${l}, key at ${k.at}`); curve(k, `${l}, a key`); if (k.at < (s.at ?? 0) - 60 || k.at > (s.out ?? film.frames)) note.push(`${l}: key at ${k.at} lies outside the life of the stack (${s.at ?? 0} to ${s.out ?? film.frames})`); }
  for (const k of s.change ?? []) { known(k, "change", `${l}, change at ${k.at}`); if (k.col !== undefined && !s.across) fault.push(`${l}, change at ${k.at}: "col" needs a wall, across: { gap, shift }`); curve(k as never, `${l}, a change`); if (k.how && !["blind", "cut", "push"].includes(k.how)) fault.push(`${l}: change how "${k.how}" does not exist. Use blind, cut, push`); }
  for (const k of s.odd ?? []) { known(k, "odd", `${l}, odd at ${k.at}`); curve(k, `${l}, an odd`); if (k.row === undefined) fault.push(`${l}, odd at ${k.at}: "row" is missing: a number, a list, "all" or { not: 3 }`); else { const most = Math.ceil(Math.max(s.rows ?? 1, ...(s.keys ?? []).map((q) => q.rows ?? 0))); for (const r of typeof k.row === "number" ? [k.row] : Array.isArray(k.row) ? k.row : []) if (r >= most) fault.push(`${l}, odd at ${k.at}: row ${r} does not exist, the stack has at most ${most} (counted from 0)`); } }
  const face = s.face ?? film.look.face;
  try { faceOf(face); for (const w of [s.say, ...(s.change ?? []).map((c) => c.say)]) { const no = missing(w, face); if (no.length) fault.push(`${l}: face "${face}" has no ${no.join(" ")}`); if (/\d/.test(w)) fault.push(`${l}: digits in "${w}"; write the number as a word`); } for (const c of [s.ink, ...(s.odd ?? []).map((o) => o.ink), ...(s.change ?? []).map((o) => o.ink)]) if (c) colour(film.look, c); } catch (e) { fault.push((e as Error).message); }
}
for (const b of film.blocks ?? []) { known(b, "block", `block "${b.id}"`); numb(b, ["x0", "y0", "x1", "y1", "at", "out"], `block "${b.id}"`); try { colour(film.look, b.ink); } catch (e) { fault.push((e as Error).message); } for (const k of b.keys ?? []) { known(k, "edges", `block "${b.id}", key at ${k.at}`); curve(k, `block "${b.id}", a key`); } }
for (const g of film.grounds ?? []) { known(g, "ground", `ground at ${g.at}`); curve(g, "a ground"); }
for (const k of film.camera ?? []) { known(k, "camera", `camera at ${k.at}`); curve(k, "a camera key"); if (!Array.isArray(k.v) || k.v.length !== 3) fault.push(`camera at ${k.at}: v: [x, y, zoom]`); }
const HITS = W("tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat dot lift swish sheet crease land pat stamp tear ink");
for (const s of film.sounds ?? []) { known(s, "sound", `sound at ${s.f}`); if (!HITS.has(s.s)) fault.push(`sound "${s.s}" does not exist. Use ${[...HITS].join(" ")}`); if (!(s.f >= 0 && s.f < film.frames)) fault.push(`sound ${s.s} at ${s.f} lies outside the film`); for (const q of [s.note, s.to, ...(s.notes ?? [])]) if (q && !/^[A-G][#b]?\d$/.test(q)) fault.push(`sound at ${s.f}: note "${q}" is not like E4 or F#3`); }
for (const b of film.bed ?? []) known(b, "bed", `bed at ${b.from}`);
if (fault.length) stop();

// 2. every frame
type Text = { say: string; in: number; out: number; box: number[]; size: number; last?: number; set?: boolean };
const texts: Text[] = [], runs = new Map<string, Text>(), prev = new Map<string, number[]>(), bad = new Map<string, number>(), told = new Set<string>();
const say1 = (list: string[], key: string, text: string) => { if (!told.has(key)) { told.add(key); list.push(text); } };
const held = new Map<string, number>(), count = (k: string) => { const n = (held.get(k) ?? 0) + 1; held.set(k, n); return n; };
const readRows = (s: Stack) => s.read === false ? [] : s.read === undefined ? null : [s.read].flat();
for (let f = 0; f < film.frames; f++) {
  const { on, over } = coats(film, f), fields = blocksOf(film, f), seenTexts = new Set<string>(); let [cx, cy, z] = [540, 960, 1];
  const scr = (b: Row["box"]) => [540 + (b[0] - cx) * z, 960 + (b[1] - cy) * z, 540 + (b[2] - cx) * z, 960 + (b[3] - cy) * z].map(Math.round);
  const accents = new Set<string>(), full: { id: string; say: string; box: number[] }[] = [];
  for (const s of film.stacks) {
    [cx, cy, z] = viewOf(film, s, f); const rows = rowsOf(film, s, f), want = readRows(s), whole = rows.filter((r) => r.open > 0.95);
    for (const r of rows) {
      if (r.ink === "accent" && s.ink !== "accent" && r.h * r.sy * z > 30 && scr(r.box)[3]! > 0 && scr(r.box)[1]! < 1920) accents.add(`${s.id} row ${r.row}`);
      if (r.outline && Math.min(r.outline, r.h * r.sy * 0.16) * z < 2.4 && whole.includes(r) && s.outline) say1(note, s.id + "thin", `stack "${s.id}", frame ${f}: outline rows are under 3 px where they are squeezed; use fewer rows, less squeeze or solid rows`);
    }
    if (!s.across && s.read !== false && z === 1) for (const r of whole) if (!r.rot && r.sy > 0.55 && r.h > 60) { const [x0, , x1] = scr(r.box); if (x1! - x0! > 944 && x0! > -60 && x1! < 1140 && count(s.id + r.row + r.o.say) > 12) say1(note, s.id + r.o.say + "wide", `"${r.o.say}" (stack "${s.id}") is ${x1! - x0!} px wide at frame ${f}, the reading zone has 940; set the size from the widest word: size: sizeFor("${r.o.say}", 940)`); }
    // strobing: a dense stack that jumps about half its own step a frame seems to stand or to run backwards
    const line = whole.filter((r) => !r.col).sort((a, b) => a.row - b.row), now = line.map((r) => 960 + (r.y - cy) * z), old = prev.get(s.id);
    if (old && now.length >= 4 && old.length === now.length) { const ps = now.slice(1).map((v, i) => Math.abs(v - now[i]!)).sort((a, b) => a - b), pitch = ps[ps.length >> 1]!, move = now.map((v, i) => Math.abs(v - old[i]!)).sort((a, b) => a - b)[now.length >> 1]!; const was = old.slice(1).map((v, i) => Math.abs(v - old[i]!)).sort((a, b) => a - b)[now.length >> 1]!, q = pitch > 8 && Math.abs(pitch - was) < 0.04 * pitch && move > 0.34 * pitch ? (bad.get(s.id) ?? 0) + 1 : 0; bad.set(s.id, q); if (q > 5) say1(fault, s.id + "strobe", `stack "${s.id}", about frame ${f - 5}: rows jump ${Math.round(move)} px a frame with a step of ${Math.round(pitch)} for more than 5 frames, they strobe. Stay under ${Math.round(pitch / 3)} px a frame (longer len), or show fewer rows`); }
    prev.set(s.id, now);
    // reading
    for (const r of rows) {
      const mark = (s.odd ?? []).some((o) => typeof o.row !== "string" && picks(o.row, r.row) && !(typeof o.row === "object" && "not" in o.row) && f >= o.at && (o.ink || o.x || o.y || o.s)) || (s.change ?? []).some((c) => c.row !== undefined && picks(c.row, r.row) && r.o.say === c.say && (c.col === undefined || c.col === r.col));
      if (r.col && ![...(s.odd ?? []), ...(s.change ?? [])].some((o) => o.col === r.col && o.row !== undefined && picks(o.row, r.row))) continue;
      if (want ? !want.includes(r.row) : !(r.row === 0 || mark)) continue;
      const box = scr(r.box), size = Math.round(r.h * z), key = `${s.id}|${r.row}|${r.col}|${r.o.say}`, t = runs.get(key);
      const clear = r.open > 0.9 && r.sy > 0.55 && box[0]! >= 0 && box[2]! <= 1080 && box[1]! >= 0 && box[3]! <= 1920;
      if (s.behind && fields.some((b) => b.x0 < box[2]! && b.x1 > box[0]! && b.y0 < box[3]! && b.y1 > box[1]!)) continue;
      const slow = !t || Math.hypot(box[0]! - (t as never as { now: number[] }).now[0]!, box[1]! - (t as never as { now: number[] }).now[1]!) < 16;
      if (clear && slow) { seenTexts.add(key); full.push({ id: s.id, say: r.o.say, box }); const free = (q: number[]) => Math.min(q[0]! - 70, 1010 - q[2]!, q[1]! - 270, 1300 - q[3]!); if (t) { t.out = f + 1; t.size = Math.max(t.size, size); if (free(box) > Math.min(0, free(t.box))) t.box = box; (t as never as { now: number[] }).now = box; } else { const n: Text = { say: r.o.say, in: f, out: f + 1, box, size, ...(s.last !== undefined ? { last: s.last } : {}) }; (n as never as { now: number[] }).now = box; runs.set(key, n); }
        const look = over && (box[1]! + box[3]!) / 2 > over.y0 && (box[1]! + box[3]!) / 2 < over.y1 ? over.look : on, under = s.behind ? undefined : [...fields].reverse().find((b) => b.x0 <= (box[0]! + box[2]!) / 2 && b.x1 >= (box[0]! + box[2]!) / 2 && b.y0 <= (box[1]! + box[3]!) / 2 && b.y1 >= (box[1]! + box[3]!) / 2), c = ratio(colour(look, r.ink, r.fade), under ? colour(look, under.ink) : look.ground); if (c < 2.9) say1(fault, key + "contrast", `"${r.o.say}" (stack "${s.id}") at ${f}: contrast ${c.toFixed(1)} against the ground, needs 3`); }
    }
  }
  if (accents.size > 1) say1(note, "accent", `frame ${f}: the accent is on ${accents.size} rows at once (${[...accents].slice(0, 4).join(", ")}); it belongs to the one odd row`);
  for (const [i, a] of full.entries()) for (const b of full.slice(i + 1)) if (a.id !== b.id) { const w = Math.min(a.box[2]!, b.box[2]!) - Math.max(a.box[0]!, b.box[0]!), h = Math.min(a.box[3]!, b.box[3]!) - Math.max(a.box[1]!, b.box[1]!); if (w > 0 && h > 4) say1(note, a.id + b.id, `"${a.say}" and "${b.say}" lie on each other at frame ${f}`); }
  for (const [k, t] of runs) if (!seenTexts.has(k)) { texts.push(t); runs.delete(k); }
}
texts.push(...runs.values());
// a word that is carried on from place to place counts once, a glimpse in passing does not count
const long = texts.filter((t) => t.out - t.in > 5).sort((a, b) => a.in - b.in), list: Text[] = [];
for (const t of long) { const same = list.find((q) => q.say === t.say && t.in - q.out <= 30); if (same) { same.out = Math.max(same.out, t.out); same.size = Math.max(same.size, t.size); const room = (q: number[]) => Math.min(0, q[0]! - 70, 1010 - q[2]!, q[1]! - 270, 1300 - q[3]!); if (room(t.box) > room(same.box) && t.out - t.in >= 10) same.box = t.box; } else list.push(t); }
for (const t of list) delete (t as never as { now?: number[] }).now;
for (const s of film.stacks) for (const w of [s.say, ...(s.change ?? []).map((c) => c.say)]) if (s.read !== false && !list.some((t) => t.say === w)) note.push(`"${w}" (stack "${s.id}") never stands still, whole and open long enough to be read; fine for a crowd, then set read: false; if it should be read, look whether a block covers it, or name a row inside the picture: read: [2]`);
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, grounds: [[film.look.ground, 0], ...(film.grounds ?? []).map((g) => [g.ground, g.at])], texts: list, bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }).replace(/"texts":|"bed":|"sounds":/g, "\n$&"));
console.log("when each word stands and can be read:");
for (const t of list) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}`);
stop();
