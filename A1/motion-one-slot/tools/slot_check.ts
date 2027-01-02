// bun ../tools/slot_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks names, values, safe area, lines that touch, jumps and reading time; prints the film as it is read; writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CURVES, FACES, Film, Fill, HOWS, LEN, Live, parse, pictureAt, setWord, soundsOf, timeOf } from "../studio/src/v4/kits/one-slot/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/slot_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, fault: string[] = [], note: string[] = [], N = film.frames;
const stop = () => { console.log([...new Set(note)].map((q) => "NOTE " + q).concat([...new Set(fault)].map((q) => "FAULT " + q)).join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };

// 1. names and values
const KEYS: Record<string, string> = {
  film: "id frames look sentences floods back rest_from bed sounds clicks fx_db bed_db", look: "ground ink slot pale face track",
  sentence: "id text x y size align v leading face track ink slot plate in out place slots accent set", fill: "at how len word size fit dir step ink gap line list stops above below close start from depth hold sound apart mark",
  move: "at len how dir keep", place: "at len x y size align v curve", accent: "at slot len", flood: "at len from ink out", back: "at len to", sound: "f s db note to len pan room", bed: "from to chord db fade fall bright",
};
const SOUNDS = "page slip tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat dot lift swish marker sheet crease land pat stamp tear ink".split(" ");
const keys = (kind: string, o: object, label: string) => { const ok = KEYS[kind]!.split(" "); for (const k of Object.keys(o)) if (!ok.includes(k)) fault.push(`${label}: "${k}" is not a key here. Keys of a ${kind}: ${ok.join(", ")}`); };
const colour = (v: unknown, label: string) => { if (v !== undefined && !/^#[0-9a-f]{6}$/i.test(String(v))) fault.push(`${label} "${v}" is not a colour like #1D2B3A`); };
const num = (v: unknown, label: string, must = true) => { if (v === undefined && !must) return; if (typeof v !== "number" || !Number.isFinite(v)) fault.push(`${label} must be a number (frames or px), it is ${JSON.stringify(v)}`); };
const oneOf = (v: unknown, list: readonly string[], label: string) => { if (v !== undefined && !list.includes(String(v))) fault.push(`${label} "${v}" does not exist. Use ${list.join(", ")}`); };
keys("film", film, "film"); keys("look", film.look, "look"); for (const k of ["ground", "ink", "slot", "pale"] as const) { if (film.look[k] === undefined) fault.push(`look.${k} is missing`); colour(film.look[k], `look.${k}`); }
num(N, "frames"); num(film.rest_from, "rest_from"); oneOf(film.look.face, Object.keys(FACES), "look.face");
const ids = film.sentences.map((s) => s.id);
for (const s of film.sentences) {
  const l = `sentence "${s.id}"`; keys("sentence", s, l); for (const k of ["x", "y", "size"] as const) num(s[k], `${l}: ${k}`); oneOf(s.face, Object.keys(FACES), `${l}: face`); oneOf(s.align, ["l", "c", "r"], `${l}: align`); for (const k of ["ink", "slot", "plate"] as const) colour(s[k], `${l}: ${k}`);
  if (ids.filter((i) => i === s.id).length > 1) fault.push(`${l}: two sentences have this id`);
  const names = Object.keys(parse(s.text).first); if (!names.length) note.push(`${l} has no slot: {name} or {name:word} makes one`); if (names.some((n, i, a) => a.indexOf(n) !== i)) fault.push(`${l}: a slot name stands twice`);
  const vs = ["top", "mid", "end", ...names.map((n) => `slot:${n}`)]; oneOf(s.v, vs, `${l}: v`);
  for (const [k, m] of [["in", s.in], ["out", s.out]] as const) if (m) { keys("move", m, `${l}, ${k}`); num(m.at, `${l}, ${k}: at`); oneOf(m.how, ["roll", "cut"], `${l}, ${k}: how`); for (const q of m.keep ?? []) oneOf(q, names, `${l}, ${k}: keep`); }
  for (const p of s.place ?? []) { keys("place", p, `${l}, place at ${p.at}`); num(p.at, `${l}, place: at`); oneOf(p.curve, Object.keys(CURVES), `${l}, place: curve`); oneOf(p.v, vs, `${l}, place: v`); oneOf(p.align, ["l", "c", "r"], `${l}, place: align`); }
  for (const a of s.accent ?? []) { keys("accent", a, `${l}, accent`); oneOf(a.slot, [...names, ""], `${l}, accent: slot`); }
  for (const [k, fs] of Object.entries(s.slots ?? {})) {
    if (!names.includes(k)) { fault.push(`${l}: slots has "${k}", but the text has only ${names.map((n) => `{${n}}`).join(" ")}`); continue; }
    let busy = -1e9, from = "";
    [...fs].forEach((f: Fill, i) => {
      const q = `${l}, slot "${k}", ${f.how} at ${f.at}`; keys("fill", f, q); num(f.at, `${q}: at`); num(f.len, `${q}: len`, false); num(f.size, `${q}: size`, false); num(f.fit, `${q}: fit`, false); colour(f.ink, `${q}: ink`);
      if (!(HOWS as readonly string[]).includes(f.how)) { fault.push(`${q}: how does not exist. Use ${HOWS.join(", ")}`); return; }
      if (i && f.at < fs[i - 1]!.at) fault.push(`${q} stands after a later one: changes of a slot stand in order of time`);
      if (["roll", "lift", "push", "drop", "keep", "refuse", "add", "cut"].includes(f.how) && !f.word) fault.push(`${q} needs a word`);
      if (f.size !== undefined && f.fit !== undefined) fault.push(`${q}: size or fit, not both`);
      if (f.size !== undefined && f.size > 8) fault.push(`${q}: size is a factor of the sentence (1.5), not px. For px use fit, the width of the word`);
      if (f.fit !== undefined && f.fit < 40) fault.push(`${q}: fit is a width in px (900), not a factor. For a factor use size`);
      if (f.dir !== undefined && f.dir !== 1 && f.dir !== -1) fault.push(`${q}: dir is 1 or -1`); oneOf(f.from, ["below", "right", "left"], `${q}: from`);
      if (f.depth !== undefined && (f.depth < 0.1 || f.depth > 0.95)) fault.push(`${q}: depth is a share from 0.1 to 0.95`);
      if (f.sound) { oneOf(f.sound.s, SOUNDS, `${q}: sound`); }
      if (f.how === "wheel") { if (!f.list || f.list.length < 2) { fault.push(`${q} needs list: ["a", "b", "c"]`); return; } if (!f.stops?.length) { fault.push(`${q} needs stops: [[${f.at + 10}, 1], ...], frame and number of the word from 0`); return; } for (const [a, n] of f.stops) { if (!f.list[n]) fault.push(`${q}: stop ${n}, but the list has the numbers 0 to ${f.list.length - 1}`); if (a < f.at) fault.push(`${q}: a stop at ${a} lies before the wheel opens`); } }
      if (f.at < busy) note.push(`${q} begins while ${from} is still on its way (until ${Math.round(busy)})`);
      if (f.how !== "size") { busy = f.how === "wheel" ? (f.close ?? f.stops!.at(-1)![0] + 16) : f.at + (f.len ?? LEN[f.how]) * (f.how === "drop" ? 1 : 0.7); from = `${f.how} at ${f.at}`; }
      if (f.how === "push" && parse(s.text).rows.some((r) => r.some((p) => "slot" in p && p.slot === k) && r.some((p) => "fixed" in p && /\p{L}/u.test(p.fixed)))) note.push(`${q}: other words stand in this line and will be run over. push is for a slot that has its line for itself`);
    });
  }
}
for (const w of film.floods ?? []) { keys("flood", w, `flood at ${w.at}`); colour(w.ink, `flood at ${w.at}: ink`); const [i, k] = String(w.from).split("."), s = film.sentences.find((q) => q.id === i); if (!s) fault.push(`flood at ${w.at}: from "${w.from}", but there is no sentence "${i}". Write "${ids[0]}.stop" or "${ids[0]}.<slot>"`); else if (k !== "stop" && !(k! in parse(s.text).first)) fault.push(`flood at ${w.at}: sentence "${i}" has no slot "${k}"`); else if (k === "stop" && !parse(s.text).rows.flat().some((p) => "fixed" in p && p.fixed.includes("."))) fault.push(`flood at ${w.at}: sentence "${i}" has no full stop in its fixed text`); }
for (const b of film.back ?? []) { keys("back", b, `back at ${b.at}`); if (b.to >= b.at) fault.push(`back at ${b.at}: to must lie before it`); }
for (const s of film.sounds ?? []) { keys("sound", s, `sound at ${s.f}`); oneOf(s.s, SOUNDS, `sound at ${s.f}`); if (s.f < 0 || s.f >= N) fault.push(`sound ${s.s} at ${s.f} lies outside the film`); }
for (const b of film.bed ?? []) keys("bed", b, "bed");
if (fault.length) stop();
for (const s of film.sentences) { const face = s.face ?? film.look.face, all = [...s.text.split(/\{[^}]*\}|\n/), ...Object.values(parse(s.text).first), ...Object.values(s.slots ?? {}).flat().flatMap((f) => [f.word ?? "", ...(f.list ?? [])])].map((t) => t.replace(/\n/g, " ")); for (const t of all) { const m = setWord(t, face).missing; if (m.length) fault.push(`sentence "${s.id}": the face ${face} has no ${m.join(" ")}`); if (/\d/.test(t)) fault.push(`digits in "${t}". Write numbers as words`); if (/\S [,.;:!?]| {2}/.test(t)) fault.push(`spacing in "${t}"`); } }

// 2. every frame
type Text = { say: string; in: number; out: number; box: number[]; size: number; who: string; set?: boolean };
const texts: Text[] = [], last = new Map<string, { at: number; say: string; words: Map<string, string> }>(), open = new Map<string, Text>(); let prev = new Map<string, { x: number; y: number }>(), still = 0, ground = film.look.ground; const grounds: [string, number][] = [[ground, 0]], contrast = new Set<string>();
const box = (l: Live) => { const q = l.inks.filter((i) => !i.who.endsWith("~") && !i.who.endsWith("-") && !i.who.endsWith("!")); return [Math.min(...q.map((i) => i.x + (i.g.box[0] - i.g.x) * i.size)), Math.min(...q.map((i) => i.y + i.g.box[1] * i.size)), Math.max(...q.map((i) => i.x + (i.g.box[2] - i.g.x) * i.size)), Math.max(...q.map((i) => i.y + i.g.box[3] * i.size))].map(Math.round); };
const touched = new Set<string>();
for (let f = 0; f < N; f++) {
  const p = pictureAt(film, f), all = [...p.under, ...p.over], here = new Set<string>(), running = (film.back ?? []).some((b) => f >= b.at && f < b.at + b.len), flood = p.floods.length > 0; if (p.ground !== ground) { ground = p.ground; grounds.push([ground, f]); }
  const spots = new Map<string, { x: number; y: number }>();
  for (const l of all) {
    const s = film.sentences.find((q) => q.id === l.id)!, set = (s.set ?? []).some(([a, b]) => f >= a && f < b); let n = 0;
    for (const i of l.inks) if (i.who === "fixed") { const k = `${l.id}${n++}`, was = prev.get(k); spots.set(k, i); if (was && !running && !i.clip && !Object.values(s.slots ?? {}).flat().some((q) => (q.how === "push" || q.how === "cut") && f >= q.at && f < q.at + 12)) { const d = Math.hypot(i.x - was.x, i.y - was.y); if (d > (/\p{L}/u.test(i.g.c) ? 330 : 420)) fault.push(`frame ${f}: a fixed letter of "${l.id}" jumps ${Math.round(d)} px`); } }
    if (!l.says || running || flood) continue;
    const resting = !l.moving, b = box(l); if (!resting || !l.inks.length) { const o = open.get(l.id); if (o && o.say === l.says) here.add(l.id); continue; }
    still++; here.add(l.id);
    for (const c of new Set(l.inks.map((i) => i.ink))) { const r = ratio(c, s.plate && c.toLowerCase() === (s.slot ?? film.look.slot).toLowerCase() ? s.plate : p.ground); if (r < 3 && !contrast.has(c + p.ground)) { contrast.add(c + p.ground); fault.push(`frame ${f}: ${c} on ${p.ground} has a contrast of ${r.toFixed(1)}, needs 3 for large type`); } }
    // ink of one line on ink of another, in boxes of letters
    const solid = l.inks.filter((i) => !/[-!~]$/.test(i.who)); for (let a = 0; a < solid.length; a++) for (let c = a + 1; c < solid.length; c++) { const A = solid[a]!, B = solid[c]!; if (Math.abs(A.y - B.y) < 2) continue; const gx = Math.min(A.x + (A.g.box[2] - A.g.x) * A.size, B.x + (B.g.box[2] - B.g.x) * B.size) - Math.max(A.x + (A.g.box[0] - A.g.x) * A.size, B.x + (B.g.box[0] - B.g.x) * B.size), gy = Math.min(A.y + A.g.box[3] * A.size, B.y + B.g.box[3] * B.size) - Math.max(A.y + A.g.box[1] * A.size, B.y + B.g.box[1] * B.size); if (gx > 4 && gy > 2) { const k = `"${A.g.c}" and "${B.g.c}" of two lines touch in "${l.says}"`; if (!touched.has(k)) { touched.add(k); note.push(`frame ${f}: ${k}. More leading, or another size`); } } }
    const cur = open.get(l.id); if (cur && cur.say === l.says) { cur.out = f + 1; if (!set) { delete cur.set; cur.box = b; } }
    else { const t: Text = { say: l.says, in: f, out: f + 1, box: b, size: Math.round(Math.min(...l.inks.filter((i) => !i.who.endsWith("~")).map((i) => i.size))), who: l.id, ...(set ? { set: true } : {}) }; open.set(l.id, t); texts.push(t); }
  }
  for (const k of [...open.keys()]) if (!here.has(k)) open.delete(k);
  prev = spots;
}
for (const t of texts) { const o = open.get(t.who); void o; if (!t.set && (t.box[0]! < 68 || t.box[2]! > 1012 || t.box[1]! < 268 || t.box[3]! > 1302)) fault.push(`"${t.say}" at ${t.in} leaves the reading zone x 70 to 1010, y 270 to 1300: it covers x ${t.box[0]} to ${t.box[2]}, y ${t.box[1]} to ${t.box[3]}`); if (t.size < 44) fault.push(`"${t.say}" at ${t.in}: ${t.size} px is too small, 44 at least`); }
// what is new in a reading decides how long it needs
const json = texts.map((t, i) => { const bare = (w: string) => w.replace(/[.,!?;:]/g, ""), was = texts.slice(0, i).filter((q) => q.who === t.who).at(-1), old = new Set((was?.say ?? "").split(" ").map(bare)), fresh = t.say.split(" ").filter((w) => !old.has(bare(w))).join(" "), need = fresh ? 10 + 6 * fresh.split(" ").length : 0; let end = t.out; for (const q of texts.slice(i + 1)) { if (q.who !== t.who) continue; const has = new Set(q.say.split(" ").map(bare)); if (fresh && fresh.split(" ").every((w) => has.has(bare(w)))) end = q.out; else break; } if (!t.set && end - t.in + 6 < need && !texts.some((q) => q !== t && q.say === t.say && q.out - q.in + 6 >= need)) fault.push(`"${t.say}" stands ${t.out - t.in} frames from ${t.in} on, needs ${need} for what is new in it (${fresh})`); return { ...t, say: fresh || t.say, whole: t.say }; });
// a word can be read about six frames before it lies quite still
const longest = texts.reduce((a, t) => (t.out - t.in > a.out - a.in ? t : a), texts[0]!); if (longest && longest.out < N && longest.out - longest.in > 110) note.push(`"${longest.say}" stands ${longest.out - longest.in} frames without a change`);
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const sounds = [...(film.sounds ?? []), ...soundsOf(film)].sort((a, b) => a.f - b.f);
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: N, rest_from: film.rest_from, grounds, texts: json.filter((t) => !t.set && t.out - t.in + 6 >= 10 + 6 * t.say.split(" ").length), bed: film.bed ?? [], sounds, ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }).replace(/"texts":|"bed":|"sounds":/g, "\n$&"));
console.log("the film as it is read (frames at rest):");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  x ${t.box[0]} to ${t.box[2]}, y ${t.box[1]} to ${t.box[3]}  ${t.say}${t.set ? "  (set)" : ""}`);
for (const b of film.back ?? []) { const g = timeOf(film, b.at + b.len).g; if (film.sentences.some((s) => Object.values(s.slots ?? {}).flat().some((q) => q.at <= b.to && q.at + (q.len ?? LEN[q.how]) > b.to))) note.push(`back at ${b.at}: something is still moving at frame ${b.to}, choose a frame at rest`); void g; }
stop();
