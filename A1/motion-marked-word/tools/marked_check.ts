// bun ../tools/marked_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks the pages, the cuts and what can be read; writes reels/<id>/film.json for the other tools and reels/<id>/PAGES.md for proof reading.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CURVES, FACES, Film, now, onScreen, pageOf, print, readable, setOf, shotAt, stageAt } from "../studio/src/v4/kits/marked-word/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/marked_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, fault: string[] = [], note: string[] = [], N = film.frames;
const stop = () => { console.log([...new Set(note)].map((q) => "NOTE " + q).concat([...new Set(fault)].map((q) => "FAULT " + q)).join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const HEX = /^#[0-9a-f]{6}$/i;

// 1. names and values
const KEYS: Record<string, string> = {
  film: "id frames look slot pages shots stage cuts felt rest_from bed sounds fx_db bed_db", look: "paper ink mark face onMark soft clear", slot: "x y xh",
  page: "text face size width align leading indent track list leader ink blocks paper place before mark", block: "text face size width x align leading gap indent track list rule leader ink beside",
  shot: "at page push soft marks clear build carry edit read set", mark: "on at len from lead trail out ink", clear: "at len how keep to", build: "at len how keep to", edit: "at len page arrive step marks read curve", stage: "at len v curve", sound: "f s db note to len pan room", bed: "from to chord db fade fall bright",
};
const keys = (kind: string, o: object, label: string) => { const ok = KEYS[kind]!.split(" "); for (const k of Object.keys(o)) if (!ok.includes(k)) fault.push(`${label}: "${k}" is not a key here. Keys of a ${kind}: ${ok.join(", ")}`); };
const colour = (v: string | undefined, label: string) => { if (v !== undefined && !HEX.test(v)) fault.push(`${label} "${v}" is not a colour like #1D2B3A`); };
const num = (v: unknown, label: string) => { if (typeof v !== "number" || !Number.isFinite(v)) fault.push(`${label} must be a number (frames or px), it is ${JSON.stringify(v)}`); };
const HOW = ["out", "in", "lines", "pale", "up", "down", "left", "right", "cut"], curve = (c: string | undefined, l: string) => { if (c && !(c in CURVES)) fault.push(`${l}: curve "${c}" does not exist. Use ${Object.keys(CURVES).join(", ")}`); };
keys("film", film, "film"); keys("look", film.look, "look"); keys("slot", film.slot, "slot");
for (const k of ["paper", "ink", "mark", "onMark"] as const) colour(film.look[k], `look.${k}`);
for (const k of ["x", "y", "xh"] as const) num(film.slot[k], `slot.${k}`);
num(film.rest_from, "rest_from"); num(N, "frames");
const used = new Set<string>(), raw: Record<string, string> = {};
for (const [n, p] of Object.entries(film.pages)) {
  keys("page", p, `page "${n}"`); colour(p.paper, `page "${n}", paper`); colour(p.ink, `page "${n}", ink`); colour(p.mark, `page "${n}", mark`);
  if (p.text === undefined && !p.blocks) fault.push(`page "${n}" has neither text nor blocks`);
  for (const b of p.blocks ?? []) { keys("block", b, `page "${n}", a block`); colour(b.ink, `page "${n}", block ink`); if (b.align && !["l", "c", "r", "j"].includes(b.align)) fault.push(`page "${n}": align is "l", "c", "r" or "j"`); if (b.list && !["dash", "dot", "ring", "box"].includes(b.list)) fault.push(`page "${n}": list is "dash", "dot", "ring" or "box"`); }
  for (const f of [film.look.face, p.face, ...(p.blocks ?? []).map((b) => b.face)]) if (f && !(f in FACES)) fault.push(`page "${n}": there is no face "${f}". Faces: ${Object.keys(FACES).join(" ")}`);
  if (fault.length) continue;
  try {
    const s = setOf(film, n); raw[n] = (p.blocks ?? [{ text: p.text }]).map((b) => b.text ?? "---").join("\n\n");
    if (s.missing.length) fault.push(`page "${n}": its face has no ${s.missing.join(" ")}`);
    const plain = raw[n]!.replace(/\{[^:}]*:/g, "").replace(/[\]\[{}*]/g, "").replace(/~+/g, " ");
    if (/\d/.test(plain)) fault.push(`page "${n}" has digits: "${plain.match(/.{0,12}\d.{0,12}/)![0]}". Write numbers as words`);
    const twice = plain.match(/\b(\w+) \1\b/i); if (twice) note.push(`page "${n}": "${twice[0]}", the same word twice?`);
    const odd = plain.match(/.{0,8}(?: [,.;:!?]| {2}|[,;:][A-Za-z]).{0,8}/); if (odd) note.push(`page "${n}": spacing in "${odd[0]}"?`);
    for (const q of s.tight) fault.push(`page "${n}": the two sides of the tab touch in "${q}". Shorter words or more width`);
    for (const q of new Set(s.pieces.map((p) => p.name).filter(Boolean) as string[])) { const rows = new Set(s.pieces.filter((p) => p.name === q).map((p) => p.line)).size, asked = print(raw[n]!).split(`{${q}:`)[1]?.split("}")[0]?.split("\n").length ?? 1; if (rows > asked) note.push(`page "${n}": the phrase "${q}" breaks over ${rows} lines. If one was meant: ~ between its words, a smaller size or more width`); }
    if (s.loose > 1.3) note.push(`page "${n}": a justified line has spaces ${(s.loose + 1).toFixed(1)} times as wide as they should be. Other width, or align "l"`);
  } catch (e) { fault.push((e as Error).message); }
}
if (fault.length) stop();
const namesOf = (n: string) => new Set(setOf(film, n).pieces.map((p) => p.name).filter(Boolean) as string[]);
film.shots.forEach((s, i) => {
  const l = `shot at ${s.at} (${s.page})`; keys("shot", s, l); num(s.at, `${l}: at`); used.add(s.page);
  if (i && s.at <= film.shots[i - 1]!.at) fault.push(`${l} begins before or with the shot before it: shots stand in order of time`);
  if (!film.pages[s.page]) { fault.push(`${l}: there is no page "${s.page}". Pages: ${Object.keys(film.pages).join(" ")}`); return; }
  const ed = s.edit ? [s.edit].flat() : []; let have = namesOf(s.page);
  const mark = (m: NonNullable<typeof s.marks>[number], names: Set<string>) => { keys("mark", m, `${l}, mark`); for (const q of (m.on ?? "").split("+")) if (!names.has(q)) fault.push(`${l}: mark on "${q}", but the page has only ${[...names].join(", ")}`); if (m.from && m.from !== "l" && m.from !== "r") fault.push(`${l}: from is "l" or "r"`); if (m.at !== undefined && m.at + (m.len ?? 12) < s.at) note.push(`${l}: the stroke on "${m.on}" at ${m.at} is over before the shot begins; leave out "at" for a mark that is simply there`); for (const k of ["lead", "trail"] as const) if (m[k] && !m[k]!.every((v) => Array.isArray(v) && v.length >= 2)) fault.push(`${l}: ${k} is a list of [frame, px]`); };
  for (const e of ed) { keys("edit", e, `${l}, edit`); num(e.at, `${l}, edit: at`); curve(e.curve, l); if (!film.pages[e.page]) fault.push(`${l}, edit: there is no page "${e.page}"`); else { used.add(e.page); have = new Set([...have, ...namesOf(e.page)]); } for (const m of e.marks ?? []) mark(m, have); }
  for (const m of s.marks ?? []) mark(m, have);
  for (const [k, g] of [["clear", s.clear], ["build", s.build]] as const) if (g) { keys(k, g, `${l}, ${k}`); num(g.at, `${l}, ${k}: at`); if (g.how && !HOW.includes(g.how)) fault.push(`${l}, ${k}: how "${g.how}" does not exist. Use ${HOW.join(", ")}`); for (const q of g.keep ?? []) if (!have.has(q)) fault.push(`${l}, ${k}: keep "${q}", but the page has only ${[...have].join(", ")}`); }
  for (const q of s.read ?? []) if (!have.has(q)) fault.push(`${l}: read "${q}", but the page has only ${[...have].join(", ")}`);
  const len = (film.shots[i + 1]?.at ?? N) - s.at; if (len < 3) fault.push(`${l} stands ${len} frames, less than 3 is a flicker and not a picture`);
});
if (film.shots[0]?.at !== 0) fault.push("the first shot must begin at 0");
for (const k of film.stage ?? []) { keys("stage", k, `stage at ${k.at}`); curve(k.curve, `stage at ${k.at}`); if (!Array.isArray(k.v) || k.v.length !== 3) fault.push(`stage at ${k.at}: v is [x, y, x height], as in v: [540, 830, 62]`); else if (typeof k.v[0] === "string" && !film.pages[k.v[0]]) fault.push(`stage at ${k.at}: there is no page "${k.v[0]}"`); }
for (const k of film.stage ?? []) if (typeof k.v[0] === "string") used.add(k.v[0]);
for (const s of film.sounds ?? []) { keys("sound", s, `sound at ${s.f}`); if (s.f < 0 || s.f >= N) fault.push(`sound ${s.s} at ${s.f} lies outside the film`); }
for (const n of Object.keys(film.pages)) if (!used.has(n)) note.push(`page "${n}" is never shown`);
if (fault.length) stop();

// 2. register: middle, base line and x height of the word at every cut, measured again from the outlines on the screen
const outline = (f: number) => {
  const s = now(film, f), l = s.live.filter((q) => q.p.name === "@"); let a = 1e9, b = -1e9;
  for (const q of l) for (const g of q.p.glyphs) {
    const t = g.d.match(/[A-Z]|-?\d+/g) ?? []; let x = 0, c = "", i = 0; const see = (v: number) => { const X = s.v[0] + s.zoom * (q.x + g.x * q.s + v * q.p.k * q.s); a = Math.min(a, X); b = Math.max(b, X); };
    while (i < t.length) { if (/[A-Z]/.test(t[i]!)) { c = t[i++]!; continue; } const n = c === "H" || c === "V" ? 1 : c === "Q" ? 4 : c === "C" ? 6 : 2, v = t.slice(i, i + n).map(Number); i += n; if (c === "V") continue; if (n <= 2) { x = v[0]!; see(x); continue; } const P = [x, v[0]!, v[2]!, ...(n === 6 ? [v[4]!] : [])]; for (let k = 1; k <= 24; k++) { let r = P.slice(); while (r.length > 1) r = r.slice(1).map((y, j) => r[j]! + ((y - r[j]!) * k) / 24); see(r[0]!); } x = P[P.length - 1]!; }
  }
  return { mid: (a + b) / 2, w: b - a, base: s.v[1] + s.zoom * l[0]!.y, xh: l[0]!.p.xh * l[0]!.s * s.zoom };
};
let off = 0, cuts = 0;
for (const s of film.shots) { if (!s.at) continue; const a = stageAt(film, s.at), q = outline(s.at), d = Math.max(Math.abs(q.mid - a[0]), Math.abs(q.base - a[1]), Math.abs(q.xh - a[2])); off = Math.max(off, d); cuts++; if (d > 1.5) fault.push(`cut at ${s.at}: the marked word is ${d.toFixed(1)} px out of the slot`); }
console.log(`register: ${cuts} cuts, the word is never more than ${off.toFixed(2)} px out of its place`);

// 3. flicker: brightness of cells of the picture, before and after every cut, from the ink that lies in them
const CX = 6, CY = 8, cells = (f: number) => {
  const s = now(film, f), L = lum(s.paper), v = new Float64Array(CX * CY), w = 1080 / CX, h = 1920 / CY, A = w * h, put = (x: number, y: number, area: number, l: number) => { const i = Math.floor(x / w), j = Math.floor(y / h); if (i >= 0 && j >= 0 && i < CX && j < CY) v[j * CX + i]! += (area / A) * (l - L); };
  for (const b of s.bands) for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) put(s.v[0] + s.zoom * (b.x0 + ((i + 0.5) / 12) * (b.x1 - b.x0)), s.v[1] + s.zoom * (b.y0 + ((j + 0.5) / 3) * (b.y1 - b.y0)), (s.zoom ** 2 * (b.x1 - b.x0) * (b.y1 - b.y0)) / 36, lum(b.ink));
  for (const q of s.live) for (const g of q.p.glyphs.slice(0, q.shown)) for (const k of [0.25, 0.75]) put(s.v[0] + s.zoom * (q.x + (g.x + g.w * k) * q.s), s.v[1] + s.zoom * (q.y - (q.p.xh * q.s) / 2), (g.area * (q.s * s.zoom) ** 2 * q.o) / 2, lum(q.p.ink ?? s.ink));
  return v.map((x) => Math.min(1, Math.max(0, L + x)));
};
const turns: number[] = []; let worst = 0, whole = 0, dir = new Int8Array(CX * CY);
for (let i = 1; i < film.shots.length; i++) { const at = film.shots[i]!.at, a = cells(at - 1), b = cells(at); let n = 0; const m = (q: Float64Array) => q.reduce((x, y) => x + y, 0) / q.length; whole = Math.max(whole, Math.abs(m(a) - m(b))); a.forEach((x, k) => { const d = b[k]! - x; if (Math.abs(d) >= 0.1 && Math.min(x, b[k]!) < 0.8) { const s = Math.sign(d); if (s !== dir[k]) n++; dir[k] = s; } }); worst = Math.max(worst, n / a.length); if (n / a.length >= 0.25) turns.push(at); }
console.log(`brightness: largest step of the whole picture at a cut ${(100 * whole).toFixed(1)} %, largest part of the picture that jumps by a tenth ${(100 * worst).toFixed(0)} %`);
for (const t of turns) if (turns.filter((q) => q >= t && q < t + 30).length > 6) { fault.push(`flicker: a quarter of the picture changes brightness more than three times there and back in the second after ${t}. Pages of more equal grey: same size, same amount of text, stock of equal tone, or longer cuts`); break; }
if (whole > 0.14) note.push("a cut changes the brightness of the whole picture by more than 14 %: once, on purpose, is fine; in a run it is not");

// 4. what can be read, and for how long
type Text = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean };
const texts: Text[] = [], open = new Map<string, Text>(), pen: number[][] = []; let before = new Map<string, { a: number; b: number }>();
for (let f = 0; f < N; f++) {
  const shot = film.shots[shotAt(film, f)]!, s = now(film, f), here = new Set<string>();
  for (const n of readable(film, f)) {
    const l = s.live.filter((q) => q.p.name === n); if (!l.length || l.some((q) => q.shown < q.p.glyphs.length || q.o < 0.6)) continue;
    if (l.length < setOf(film, s.page).pieces.filter((p) => p.name === n).length) continue;   // half of it has left already
    const o = onScreen(film, n, f)!, say = l.map((q) => q.p.text).join(" "), k = `${n}|${say}`, box = o.box.map(Math.round), t = open.get(k); here.add(k);
    const free = (q: number[]) => Math.min(q[0]! - 70, 1010 - q[2]!, q[1]! - 270, 1300 - q[3]!);
    if (t) { t.out = f + 1; t.size = Math.max(t.size, Math.round(o.xh / 0.48)); if (free(box) > Math.min(0, free(t.box))) t.box = box; if (!shot.set) delete t.set; }
    else { const q: Text = { say, in: f, out: f + 1, box, size: Math.round(o.xh / 0.48), ...(shot.set ? { set: true } : {}) }; open.set(k, q); texts.push(q); }
  }
  for (const k of [...open.keys()]) if (!here.has(k)) open.delete(k);
  let v = 0, x = 0.5; const now_ = new Map<string, { a: number; b: number }>();
  s.bands.forEach((b, i) => { const k = `${b.on}${i}`, a = { a: s.v[0] + s.zoom * b.x0, b: s.v[0] + s.zoom * b.x1 }, p = before.get(k), strokes = (shot.marks ?? []).concat(shot.edit ? [shot.edit].flat().flatMap((e) => e.marks ?? []) : []).find((m) => m.on === b.on), drawn = strokes && ((strokes.at !== undefined && f >= strokes.at && f <= strokes.at + (strokes.len ?? 12)) || [...(strokes.lead ?? []), ...(strokes.trail ?? [])].some(([at, , n]) => f >= at && f <= at + (n ?? 7)) || (strokes.out && f >= strokes.out.at && f <= strokes.out.at + (strokes.out.len ?? 10))); now_.set(k, a); if (drawn) { v += p ? Math.abs(a.a - p.a) + Math.abs(a.b - p.b) : a.b - a.a; x = a.b / 1080; } });
  before = now_; pen.push([Math.round(Math.min(90, v) * 10) / 10, v ? 0.8 : 0, Math.round(Math.min(1, Math.max(0, x)) * 100) / 100]);
}
const good = texts.filter((t) => t.out - t.in >= 3);
for (const t of good) if (!t.set && (t.box[0]! < 70 || t.box[2]! > 1010 || t.box[1]! < 270 || t.box[3]! > 1300)) fault.push(`"${t.say}" at ${t.in} leaves the reading zone x 70 to 1010, y 270 to 1300: it covers x ${t.box[0]} to ${t.box[2]}, y ${t.box[1]} to ${t.box[3]}`);
for (const t of good) if (t.set && (t.box[0]! < 30 || t.box[2]! > 1050)) note.push(`"${t.say}" at ${t.in} (set) is cut or nearly cut at the side: x ${t.box[0]} to ${t.box[2]}`);
for (const t of good) { const need = 10 + 6 * t.say.split(/\s+/).length; if (!t.set && t.out - t.in < need && !good.some((q) => q !== t && q.say === t.say && q.out - q.in >= need)) fault.push(`"${t.say}" stands ${t.out - t.in} frames from ${t.in} on, needs ${need}. If the word changes on every page on purpose, set: true on the shots`); }
// 5. the picture: contrast, empty foot
film.shots.forEach((s, i) => {
  const end = film.shots[i + 1]?.at ?? N, f = Math.min(end - 1, s.at + 12), q = now(film, f), p = pageOf(film, q.page), ink = p.ink ?? film.look.ink, mark = p.mark ?? film.look.mark;
  if (ratio(ink, q.paper) < 4.5) fault.push(`page "${q.page}": ink on paper has a contrast of ${ratio(ink, q.paper).toFixed(1)}, needs 4.5`);
  if (q.bands.length && ratio(film.look.onMark ?? ink, mark) < 4.5) fault.push(`page "${q.page}": ink on the marker has a contrast of ${ratio(film.look.onMark ?? ink, mark).toFixed(1)}, needs 4.5`);
  if (end - s.at > 24 && !s.set) { const g = Math.min(end - 1, Math.max(f, s.build ? s.build.at + (s.build.len ?? 12) : 0)), w = now(film, g), out = w.live.filter((l) => !l.p.name && w.v[1] + w.zoom * l.y > 270 && w.v[1] + w.zoom * l.y < 1500).map((l) => ({ t: l.p.text, a: w.v[0] + w.zoom * (l.x + (l.p.x0 - l.p.x) * l.s), b: w.v[0] + w.zoom * (l.x + (l.p.x1 - l.p.x) * l.s) })).filter((l) => (l.a < 12 && l.b > 0) || (l.b > 1068 && l.a < 1080)); if (out.length) note.push(`page "${w.page}" stands ${end - s.at} frames and is cut at the side: ${out.slice(0, 4).map((l) => `"${l.t}" x ${Math.round(l.a)} to ${Math.round(l.b)}`).join(", ")}. Break the line earlier`); }
  if (end - s.at > 24 && !s.clear && !s.build && !s.set && q.live.length > 12) { const low = q.v[1] + q.zoom * setOf(film, q.page).box[3], high = q.v[1] + q.zoom * setOf(film, q.page).box[1]; if (low < 1450) note.push(`page "${q.page}" ends at y ${Math.round(low)}: the lower part of the frame is empty while it stands ${end - s.at} frames`); if (high > 380) note.push(`page "${q.page}" begins at y ${Math.round(high)}: the upper part is empty while it stands`); }
});

const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const level = film.cuts ?? -27, sounds = [...(film.sounds ?? []), ...(level === false ? [] : film.shots.filter((s) => s.at > 0 && s.carry === undefined && !(film.sounds ?? []).some((q) => q.f === s.at && q.s === "page")).map((s, i) => ({ f: s.at, s: "page", db: level, note: i % 2 ? "D4" : "A3" })))].sort((a, b) => a.f - b.f);
const extra = { ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) };
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: N, rest_from: film.rest_from, grounds: [[film.look.paper, 0]], texts: good.filter((t) => !t.set && t.out - t.in >= 10 + 6 * t.say.split(/\s+/).length), bed: film.bed ?? [], sounds, scratch: film.felt ?? -26, ...extra, pen }).replace(/"texts":|"bed":|"sounds":|"pen":/g, "\n$&"));
writeFileSync(path.join(out, "PAGES.md"), `# Every text of the film, in the order of the cuts\n\n${[...used].map((n) => `**${n}** (${film.shots.filter((s) => s.page === n).map((s) => s.at).join(", ") || "edit"})\n\n${raw[n]!.replace(/\{[^:}]*:([^}]*)\}/g, "**$1**").replace(/\[([^\]]*)\]/g, "**[$1]**").replace(/~+/g, " ").replace(/\*{4,}/g, "**").replace(/\t/g, " ... ")}`).join("\n\n")}\n`);
console.log("marked or named, and for how long:");
for (const t of good) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}${t.set ? "  (set)" : ""}`);
stop();
