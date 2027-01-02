// bun ../tools/relay_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks what the pen writes, writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Film, inkOf, Mark, missing, moved, ready, seen, view } from "../studio/src/v4/kits/letter-relay/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/relay_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, look = film.look, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const between = (v: number, a: number, b: number) => v >= a && v <= b;

// 1. the list itself: names, unknown keys, values of the wrong kind
const KEYS = new Set("id write draw x y size align s rot hand track waver at len beats from exit pen weight ink dryBrush blunt space swell back eat becomes move ride with cover shows out wet curve set last".split(" ")), CURVE = ["even", "glide", "soft", "hand", "fall", "cut"];
const names = film.marks.map((m) => m.id);
names.forEach((n, i) => { if (names.indexOf(n) !== i) fault.push(`two marks are called "${n}"`); });
for (const k of ["paper", "ink", "dry", "second", "secondDry"] as const) if (look[k] !== undefined && !/^#[0-9a-f]{6}$/i.test(look[k]!)) fault.push(`look.${k} "${look[k]}" is not a colour like #3B1D14`);
for (const m of film.marks) {
  const label = `mark "${m.id}"`;
  for (const k of Object.keys(m)) if (!KEYS.has(k)) fault.push(`${label}: "${k}" is not a key of a mark. Keys: ${[...KEYS].join(" ")}`);
  if (typeof m.at !== "number") fault.push(`${label}: "at" (frame it starts) is missing`);
  if (m.size !== undefined && m.write === undefined) fault.push(`${label}: "size" is for "write"; a form is scaled with "s"`);
  if (m.s !== undefined && m.write !== undefined) fault.push(`${label}: "s" is for "draw"; a text has "size" (height of a capital in px)`);
  if (m.curve && m.curve !== "pen" && !CURVE.includes(m.curve)) fault.push(`${label}: curve "${m.curve}" does not exist. Use pen, ${CURVE.join(", ")}`);
  for (const [k, l] of [["becomes", m.becomes], ["move", m.move]] as const) for (const q of l ?? []) { if (q.curve && !CURVE.includes(q.curve)) fault.push(`${label}, ${k} at ${q.at}: curve "${q.curve}" does not exist. Use ${CURVE.join(", ")}`); if (typeof q.at !== "number") fault.push(`${label}, ${k}: "at" is missing`); }
  for (const b of m.becomes ?? []) if (b.how && !["glide", "pull", "thread"].includes(b.how)) fault.push(`${label}, becomes at ${b.at}: how "${b.how}" does not exist. Use glide, thread or pull`);
  for (const t of [m, ...(m.becomes ?? [])]) if (t.write !== undefined) { const h = t.hand ?? look.hand; try { const no = missing(t.write, h); if (no.length) fault.push(`${label}: the hand "${h}" cannot write ${no.join(" ")}${no.some((c) => /\d/.test(c)) ? "; write numbers as words" : ""}`); } catch { fault.push(`${label}: hand "${h}" does not exist. Use letter, note or caps`); } }
  for (const g of [m.ride ?? []].flat()) if (!names.includes(g.on)) fault.push(`${label}: ride.on "${g.on}" is not a mark`);
  for (const g of [m.ride ?? []].flat()) for (const k of ["from", "to"] as const) { const v = g[k]; if (v !== undefined && (v < 0 || v > 1)) fault.push(`${label}: ride.${k} is a share of the way, 0 to 1`); }
  try { inkOf(look, m.ink); ready(film, m.id); if (m.with) moved(film, m, 0); } catch (e) { fault.push((e as Error).message); }
}
for (const k of film.camera ?? []) { if (!k.v === !k.pen) fault.push(`camera at ${k.at}: give v: [x, y, zoom] or pen: [dx, dy, zoom]`); else if ((k.v ?? k.pen)!.length !== 3) fault.push(`camera at ${k.at}: three numbers are needed, x, y, zoom`); if (k.curve && !CURVE.includes(k.curve)) fault.push(`camera at ${k.at}: curve "${k.curve}" does not exist. Use ${CURVE.join(", ")}`); }
if (fault.length) stop();

// 2. the pen: speed on the screen, two pens at once, colour
const on = (f: number, x: number, y: number) => { const [cx, cy, z] = view(film, f); return [540 + (x - cx) * z, 960 + (y - cy) * z] as const; };
for (const m of film.marks) {
  const r = ready(film, m.id), dur = r.end - r.when[0]!, z = view(film, Math.round(r.when[0]! + dur / 2))[2], speed = (r.line.len * z) / Math.max(1, dur);
  if (m.write !== undefined && speed > 0.95 * r.unit * 2.2 * z) note.push(`"${m.write}" is written at ${Math.round(speed)} px a frame, faster than a hand (${Math.round(r.unit * 2.2 * z)}). Give it ${Math.round(r.line.len / (r.unit * 1.9))} frames, or mean the hurry`);
  if (m.write !== undefined && dur > 0 && speed < 0.32 * r.unit * z) note.push(`"${m.write}" is written very slowly (${Math.round(dur)} frames)`);
  const [, dry] = inkOf(look, m.ink); if (m.write !== undefined && m.ink !== "paper" && ratio(dry, look.paper) < 3) fault.push(`"${m.write}": dry ink on paper has a contrast of ${ratio(dry, look.paper).toFixed(1)}, needs 3 (4.5 under 80 px)`);
  if (m.write !== undefined && r.weight > 0.2 * (m.size ?? 200)) fault.push(`"${m.write}": weight ${Math.round(r.weight)} is too heavy for size ${Math.round(m.size ?? 200)}, letters fill up; usual is 0.07, at most 0.14 of the size`);
  if (r.weight * z < 7) note.push(`mark "${m.id}": ${(r.weight * z).toFixed(1)} px wide at most on screen; under 7 its hair lines get lost on a phone`);
  if (r.end > film.frames) fault.push(`mark "${m.id}" is still written at the end of the film (${Math.round(r.end)})`);
}
const pen: number[][] = [];
for (let f = 0; f < film.frames; f++) {
  let v = 0, p = 0, x = 0.5, busy = 0;
  for (const m of film.marks) {
    const r = ready(film, m.id); if (f + 1 < r.when[0]! || f > r.end) continue;
    busy++; const z = view(film, f)[2]; let d = 0, k = 0, last = 0;
    let a = 0, b = r.when.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (r.when[c]! < f) a = c; else b = c; }
    for (let i = Math.max(1, a); i < r.when.length && r.when[i]! < f + 1; i++) if (!r.line.up[i]) { d += Math.hypot(r.line.x[i]! - r.line.x[i - 1]!, r.line.y[i]! - r.line.y[i - 1]!); k++; p += r.line.w[i]! / r.weight; last = i; }
    v += d * z; if (k) { p /= k; x = on(f, r.line.x[last]!, r.line.y[last]!)[0] / 1080; }
  }
  // a line that turns into another one glides over the paper too
  for (const m of film.marks) for (const b of m.becomes ?? []) { const t = (f - b.at) / (b.len ?? 26); if (t > 0 && t < 1) { v += 22 * Math.sin(Math.PI * t); p = Math.max(p, 0.5); } }
  if (busy > 3) { const q = `more than three lines are written at once (first at frame ${f})`; if (!note.some((w) => w.startsWith("more than three"))) note.push(q); }
  pen.push([Math.round(v * 10) / 10, Math.round(Math.min(1, p) * 100) / 100, Math.round(x * 100) / 100]);
}

// 3. the words: when each can be read, where, how large
type Text = { say: string; in: number; out: number; box: number[]; size: number; last?: number; set?: boolean };
const texts: Text[] = [];
const phase = (m: Mark) => { const r = ready(film, m.id), o: { say: string; from: number; to: number; box: number[]; size: number; last?: number }[] = [], b = m.becomes ?? [], gone = Math.min(m.out ?? film.frames, m.back?.at ?? film.frames, m.eat?.at ?? film.frames);
  if (m.write !== undefined) o.push({ say: m.write, from: Math.ceil(r.end), to: Math.min(gone, b[0]?.at ?? film.frames), box: r.words.map((w) => w.box).reduce((p, q) => [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.max(p[3], q[3])]), size: m.size ?? 200, last: m.last ?? (m.beats ? m.beats[m.beats.length - 1] : undefined) });
  b.forEach((q, i) => { if (q.write === undefined) return; const f = Math.min(film.frames - 1, q.at + (q.len ?? 26)), v = seen({ ...film, marks: film.marks }, m.id, f); if (v) o.push({ say: q.write, from: f, to: Math.min(gone, b[i + 1]?.at ?? film.frames), box: [Math.min(...v.x), Math.min(...v.y), Math.max(...v.x), Math.max(...v.y)], size: q.size ?? 200 }); });
  return o; };
for (const m of film.marks) for (const p of phase(m)) {
  let run: Text | null = null, any = false; const need = 10 + 6 * p.say.split(/\s+/).length, all: Text[] = [];
  for (let f = p.from; f < p.to; f++) {
    const t = moved(film, m, f), z = view(film, f)[2], pt = (x: number, y: number) => { const a = (t.rot * Math.PI) / 180, dx = (x - t.ox) * t.s, dy = (y - t.oy) * t.s; return on(f, t.x + dx * Math.cos(a) - dy * Math.sin(a), t.y + dx * Math.sin(a) + dy * Math.cos(a)); };
    const c = [pt(p.box[0]!, p.box[1]!), pt(p.box[2]!, p.box[1]!), pt(p.box[2]!, p.box[3]!), pt(p.box[0]!, p.box[3]!)], box = [Math.min(...c.map((q) => q[0])), Math.min(...c.map((q) => q[1])), Math.max(...c.map((q) => q[0])), Math.max(...c.map((q) => q[1]))].map(Math.round), size = Math.round(p.size * z * t.s);
    if (box[0]! < 0 || box[2]! > 1080 || box[1]! < 0 || box[3]! > 1920) { run = null; continue; }
    any = true;
    const free = (q: number[]) => Math.min(q[0]! - 70, 1010 - q[2]!, q[1]! - 270, 1300 - q[3]!);
    if (run) { run.out = f + 1; run.size = Math.max(run.size, size); if (free(box) > Math.min(0, free(run.box))) run.box = box; }
    else all.push((run = { say: p.say, in: f, out: f + 1, box, size, ...(p.last !== undefined ? { last: p.last } : {}), ...(m.set ? { set: true } : {}) }));
  }
  if (!any && !m.set) fault.push(`"${p.say}" is never whole in the picture`);
  for (const r of all) if (!r.set && r.out - r.in > 5 && (r.box[0]! < 70 || r.box[2]! > 1010 || r.box[1]! < 270 || r.box[3]! > 1300) && all.indexOf(r) === Math.max(0, all.findIndex((q) => q.out - q.in >= need))) fault.push(`"${r.say}" at ${r.in} leaves the reading zone x 70 to 1010, y 270 to 1300, loops and tails counted: it covers x ${r.box[0]} to ${r.box[2]}, y ${r.box[1]} to ${r.box[3]}`);
  const first = all.findIndex((r) => r.out - r.in >= need);
  texts.push(...all.filter((r, i) => i === first || (first < 0 && r.out - r.in > 5)));
}
texts.sort((a, b) => a.in - b.in);
// 4. things that lie on each other by accident
for (const [i, a] of texts.entries()) for (const b of texts.slice(i + 1)) { const f = Math.max(a.in, b.in) < Math.min(a.out, b.out), w = Math.min(a.box[2]!, b.box[2]!) - Math.max(a.box[0]!, b.box[0]!), h = Math.min(a.box[3]!, b.box[3]!) - Math.max(a.box[1]!, b.box[1]!); if (f && w > 0 && h > 0.35 * Math.min(a.box[3]! - a.box[1]!, b.box[3]! - b.box[1]!)) note.push(`"${a.say}" and "${b.say}" may touch: look at frame ${Math.max(a.in, b.in)}`); }
for (const s of film.sounds ?? []) if (!between(s.f, 0, film.frames - 1)) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const { id, frames, rest_from } = film;
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds: [[look.paper, 0]], texts: texts.filter((t) => !t.set), bed: film.bed ?? [], sounds: film.sounds ?? [], scratch: film.scratch ?? -26, ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}), pen }).replace(/"texts":|"bed":|"sounds":|"pen":/g, "\n$&"));
console.log("when each word stands written and can be read:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}${t.set ? "  (set)" : ""}`);

stop();
