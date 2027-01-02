// bun ../tools/tiles_check.ts src/v4/reel<NN>/film.ts      from studio/. What stands at every rest, tiles that run through one another, spelling, size, contrast. Writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cameraAt, compile, Film, groundAt, letterPath, linePlace, State, states, stepOf, toScreen } from "../studio/src/v4/kits/letter-tiles/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/tiles_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, look = film.look, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...new Set([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)])].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const join = (q: number[]) => q.map(Math.round);

// 1. the list itself
for (const k of ["ground", "ink", "accent", "accentInk", "text"] as const) if (look[k] !== undefined && !/^#[0-9a-f]{6}$/i.test(look[k]!)) fault.push(`look.${k} "${look[k]}" is not a colour like #D9A39B`);
if (look.tile !== "none" && !/^#[0-9a-f]{6}$/i.test(look.tile)) fault.push(`look.tile "${look.tile}" is neither a colour nor "none"`);
if (fault.length) stop();
let done: ReturnType<typeof compile>;
try { done = compile(film); } catch (e) { fault.push((e as Error).message); stop(); }
const { words, contacts, tracks } = done!;
if (ratio(look.tile === "none" ? look.ground : look.tile, look.ink) < 4.5) fault.push(`letters on tiles have a contrast of ${ratio(look.tile === "none" ? look.ground : look.tile, look.ink).toFixed(1)}, needs 4.5`);
if (look.tile !== "none" && ratio(look.tile, look.ground) < 1.35) note.push(`tiles on the ground have a contrast of ${ratio(look.tile, look.ground).toFixed(2)}: they hardly lift off`);

// 2. frame by frame: who runs through whom, how many move, what stands
const all: State[][] = Array.from({ length: film.frames }, (_, f) => states(film, f));
const clash = new Map<string, number[]>(); let busy: [number, number] = [0, 0];
const near = (a: State, b: State) => { const lim = a.rot || b.rot ? 0.8 : 0.9; return Math.abs(a.c - b.c) < lim && Math.abs(a.r - b.r) < lim; };
const inView = (s: State, f: number) => { const [x, y] = toScreen(film, f, s.c, s.r), h = stepOf(film) * cameraAt(film, f).zoom / 2; return x > -h && x < 1080 + h && y > -h && y < 1920 + h; };
for (let f = 0; f < film.frames; f++) {
  const on = all[f]!.filter((s) => s.shown && inView(s, f)), run = on.filter((s) => s.moving && !s.turn), ways = new Set(run.map((s) => { const b = all[Math.min(film.frames - 1, f + 1)]!.find((q) => q.id === s.id)!; return `${(b.c - s.c).toFixed(3)} ${(b.r - s.r).toFixed(3)}`; }));
  if (ways.size > busy[0]) busy = [ways.size, f];
  if (look.tile !== "none") for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const a = on[i]!, b = on[j]!; if (a.h < 0.25 && b.h < 0.25 && near(a, b)) { const k = [a.id, b.id].sort().join(" and "); clash.set(k, [...(clash.get(k) ?? []), f]); } }
}
for (const [k, fs] of clash) { const rest = fs.some((f) => { const [p, q] = k.split(" and "); return !all[f]!.find((s) => s.id === p)!.moving && !all[f]!.find((s) => s.id === q)!.moving; }); const say = `tiles ${k} lie in one another at ${fs[0]} to ${fs[fs.length - 1]} (${fs.length} frames)`; if (rest || fs.length > 2) fault.push(`${say}: give one of them way: "hop", "round" or "under", or a later at`); else note.push(say); }
if (busy[0] > 6) note.push(`${busy[0]} tiles go different ways at once at ${busy[1]}: nobody can follow more than four or five`);

// 3. read the ground row by row wherever nothing moves for 8 frames
const board = (f: number) => {
  const on = all[f]!.filter((s) => s.shown && !s.lying && inView(s, f) && Math.abs(s.rot % 360) < 3), rows: State[][] = [];
  for (const s of [...on].sort((a, b) => a.r - b.r || a.c - b.c)) { const row = rows.find((q) => Math.abs(q[0]!.r - s.r) < 0.35); if (row) row.push(s); else rows.push([s]); }
  return rows.map((row) => { row.sort((a, b) => a.c - b.c); let t = "", end = NaN; for (const s of row) { if (s.c - end > 1.3) t += " "; t += s.ch === "_" ? "" : s.ch; end = s.c; } return t.trim(); }).filter(Boolean).join(" ").replace(/\s+/g, " ");
};
const still = (f: number) => all[f]!.every((s) => !s.moving || !s.shown || !inView(s, f));
const rests: { in: number; out: number; say: string }[] = [];
for (let f = 0; f < film.frames; f++) { if (!still(f)) continue; const say = board(f), l = rests[rests.length - 1]; if (l && l.say === say && (l.out === f || all.slice(l.out, f).every((_, k) => still(l.out + k) || board(l.out + k) === say))) l.out = f + 1; else rests.push({ in: f, out: f + 1, say }); }
console.log("what stands, whenever everything lies still:");
for (const r of rests) if (r.say && r.out - r.in >= 4) console.log(`  ${String(r.in).padStart(4)} to ${String(r.out).padStart(4)}  ${r.say}`);
const ways = [...tracks.values()].flatMap((t) => t.segs.filter((g) => g.auto && (g.late || g.way !== "slide")).map((g) => ({ at: g.at, say: `${t.id} ${g.way}${g.late ? `, waits ${g.late} frames` : ""}, lands at ${g.at + g.len}` }))).sort((a, b) => a.at - b.at);
if (ways.length) { console.log("ways found by auto (all others slide straight):"); for (const w of ways) console.log(`  ${String(w.at).padStart(4)}  ${w.say}`); }
if (film.reads) { let k = 0; for (const want of film.reads) { const i = rests.findIndex((r, n) => n >= k && r.say === want && r.out - r.in >= 4); if (i < 0) fault.push(`reads: "${want}" never stands like this (rows that stand together are one entry, top to bottom, with a space between)${k ? ` after ${rests[k - 1]?.in}` : ""}`); else k = i + 1; } } else note.push(`no reads: [...] in film.ts: list what must be found standing, in order, and this tool keeps watch over the spelling`);

// 4. words and lines as a reader gets them
type Text = { say: string; in: number; out: number; box: number[]; size: number; last?: number; set?: boolean };
const texts: Text[] = [];
for (const w of words) {
  if (!/\p{L}/u.test(w.say) || w.out <= 0) continue;
  let best: Text | undefined; const from = Math.max(0, w.in);
  for (let f = from; f < w.out; f++) {
    const z = stepOf(film) * cameraAt(film, f).zoom, cap = z * (look.letter ?? 0.56), half = look.tile === "none" ? cap / 2 : z / 2;
    const p = w.tiles.map((id) => all[f]!.find((s) => s.id === id)!).filter((s) => s.ch !== "_").map((s) => toScreen(film, f, s.c, s.r)); if (!p.length || w.tiles.some((id) => !all[f]!.find((s) => s.id === id)!.shown)) break;
    const box = [Math.min(...p.map((q) => q[0])) - half + 4, Math.min(...p.map((q) => q[1])) - half + 4, Math.max(...p.map((q) => q[0])) + half - 4, Math.max(...p.map((q) => q[1])) + half - 4];
    if (box[2]! < 0 || box[0]! > 1080 || box[3]! < 0 || box[1]! > 1920) break;
    const out = Math.max(0, 70 - box[0]!, box[2]! - 1010, 270 - box[1]!, box[3]! - 1300);
    if (!best) best = { say: w.say, in: from, out: f + 1, box: join(box), size: Math.round(cap) }; else { best.out = f + 1; best.size = Math.max(best.size, Math.round(cap)); const b = best.box, was = Math.max(0, 70 - b[0]!, b[2]! - 1010, 270 - b[1]!, b[3]! - 1300); if (out < was) best.box = join(box); }
  }
  if (!best) { note.push(`"${w.say}" never stands in the picture`); continue; }
  if (w.set) best.set = true;
  if (best.out - best.in >= 6) texts.push(best); else note.push(`"${w.say}" stands for ${best.out - best.in} frames only, at ${best.in}: nobody reads it`);
}
const lines = (film.lines ?? []).flatMap((l) => { const s = [{ at: l.at, text: l.text }, ...(l.becomes ?? [])]; return s.map((q, i) => ({ ...l, at: i ? q.at + 20 : q.at, text: q.text, out: s[i + 1]?.at ?? l.out })); });
for (const l of lines) { const f = Math.min(film.frames - 1, l.at + 14), p = linePlace(film, l, f); texts.push({ say: l.text, in: l.at, out: Math.min(film.frames, l.out ?? film.frames), box: join([p.x, p.y - p.size, p.x + p.w, p.y]), size: Math.round(p.size), ...(l.last !== undefined ? { last: l.last } : {}), ...(l.set ? { set: true } : {}) });
  const c = ratio(l.ink ?? look.text ?? look.ink, groundAt(film, f, p.x + p.w / 2, p.y)); if (c < (p.size < 60 ? 4.5 : 3)) fault.push(`line "${l.text}" has a contrast of ${c.toFixed(1)} on the ground, needs ${p.size < 60 ? "4.5 under 60 px" : 3}`);
  for (let g = Math.max(0, l.at + 8); g < Math.min(film.frames, l.out ?? film.frames); g += 3) { const q = linePlace(film, l, g), z = stepOf(film) * cameraAt(film, g).zoom * 0.47, hit = all[g]!.find((s) => { if (!s.shown || s.h > 0.2 || s.moving) return false; const [x, y] = toScreen(film, g, s.c, s.r); return x + z > q.x && x - z < q.x + q.w && y + z > q.y - q.size && y - z < q.y; }); if (hit) { fault.push(`tile ${hit.id} lies on the line "${l.text}" at ${g}`); break; } } }
texts.sort((a, b) => a.in - b.in);
if (look.tile !== "none") for (const ch of new Set(all.flatMap((q) => q.map((s) => s.ch)))) if (ch !== "_" && letterPath(look.face, ch, look.letter ?? 0.56).w > 0.84) note.push(`"${ch}" is ${Math.round(100 * letterPath(look.face, ch, look.letter ?? 0.56).w)} % as wide as its tile: lower look.letter`);

// 5. sounds: every contact has its own, in the key of the film
const key = film.key ?? ["D4", "F#4", "A4", "D5"], auto: object[] = [], taken: number[] = [];
for (const c of [...contacts].sort((a, b) => a.f - b.f)) {
  if (c.f < 1 || c.f > film.frames - 3) continue; const s = all[Math.min(film.frames - 1, Math.round(c.f))]!.find((q) => q.id === c.id)!; if (!inView(s, c.f) && c.s !== "slide") continue;
  const pan = Math.max(-0.5, Math.min(0.5, (toScreen(film, c.f, s.c, s.r)[0] - 540) / 900)), n = key[((Math.round(c.x) % key.length) + key.length) % key.length]!, same = taken.filter((f) => f === c.f).length;
  if (c.s === "slide") { if (!auto.some((q) => (q as { s: string; f: number }).s === "slide" && Math.abs((q as { f: number }).f - c.f) < 5)) auto.push({ f: Math.max(0, c.f), s: "slide", len: Math.max(5, Math.round(c.len ?? 10)), db: -33, pan: +pan.toFixed(2) }); continue; }
  if (same > 1) continue; taken.push(c.f);
  if (c.s === "press") { auto.push({ f: c.f, s: "key", db: -17 - same * 6, pan: +pan.toFixed(2) }); continue; }
  auto.push({ f: c.f, s: c.s, note: c.s === "knock" ? key[0] : n, db: (c.s === "knock" ? -16 : c.s === "turn" ? -24 : -23 + Math.min(3, c.far * 0.4)) - same * 5, pan: +pan.toFixed(2) });
}
for (const s of film.sounds ?? []) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, grounds: [[look.ground, 0]], texts, bed: film.bed ?? [], sounds: [...auto, ...(film.sounds ?? [])] }).replace(/"texts":|"bed":|"sounds":/g, "\n$&"));
console.log(`words and lines, size of a capital (${tracks.size} tiles in the set):`);
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}${t.set ? "  (set)" : ""}`);
stop();
