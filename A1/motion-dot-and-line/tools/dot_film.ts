/** Walk through a motion-dot-and-line score frame by frame, test it, and write the film.json that flow_check.py and flow_sound.py read.
 *
 *   bun tools/dot_film.ts studio/src/v4/<reel>/score.ts reels/<id>/film.json [--scene]
 *
 * --scene: a single scene of 5 to 10 s, no length rule. FAULT must be fixed or be allowed in the score with `allow: [[from, to, "why"]]`. NOTE is worth a look. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Dot, dotAt, Film, groundAt, inkOf, onPath, styleOf, toScreen, viewOf, Wire } from "../studio/src/v4/kits/dot-and-line/core";

const args = process.argv.slice(2).filter((a) => a !== "--scene"), scene = process.argv.includes("--scene");
if (args.length < 2) { console.error("usage: bun tools/dot_film.ts <score.ts> <film.json> [--scene]"); process.exit(2); }
const { score } = (await import(path.resolve(args[0]!))) as { score: Film };
if (!score) { console.error("the file must export `score`"); process.exit(2); }

const found = new Map<string, { a: number; b: number; level: string; text: string }[]>();
const tell = (level: "FAULT" | "NOTE", f: number, text: string) => {
  if (score.allow?.some(([a, b]) => f >= a && f <= b)) return;
  const list = found.get(text) ?? [], last = list[list.length - 1];
  if (last && f - last.b <= 2) last.b = f; else list.push({ a: f, b: f, level, text });
  found.set(text, list);
};
const SHORT = new Map<string, number>();
const words = (t: string) => t.trim().split(/\s+/).length;
const firstOf = (at: number | number[]) => (Array.isArray(at) ? at[0]! : at);
const flat = (t: string) => t.replace(/\n/g, " ");

for (const s of score.says) {
  const st = styleOf(s, score.type), n = words(s.text), a = firstOf(s.at), name = `"${flat(s.text)}"`;
  if (Array.isArray(s.at) && s.at.length !== n) tell("FAULT", a, `${name} has ${n} words but ${s.at.length} frames`);
  if (Array.isArray(s.at) && s.at.some((v, i) => i && v < s.at[i - 1 as never]!)) tell("FAULT", a, `${name}: word frames go backwards`);
  if (st.size < 52) tell("FAULT", a, `${name} is ${st.size} px, 52 is the smallest`);
  const box = inkOf(s, score.type), rows = s.text.split("\n").length;
  if (!s.set && (rows > 3 || (rows === 3 && box.x1 - box.x0 > 480))) tell("NOTE", a, `${name} runs over ${rows} lines and is ${Math.round(box.x1 - box.x0)} px wide; three lines only if they are short`);
}
const sizes = new Set(score.says.map((s) => styleOf(s, score.type).size));
if (sizes.size > 4) tell("NOTE", 0, `${sizes.size} type sizes in the film, three are plenty`);
const floods = [...(score.floods ?? [])].sort((a, b) => a.at - b.at);
const endOf = (q: (typeof floods)[number]) => (q.how === "half" ? q.until : q.at + (q.len ?? 18));
floods.forEach((q, i) => { const n = floods[i + 1]; if (n && endOf(q) > n.at) tell("FAULT", n.at, "a ground change starts before the last one is finished"); });

floods.forEach((q) => { if ((q.how ?? "open") === "open" && "from" in q && typeof q.from === "string" && q.back === undefined) tell("NOTE", q.at, `dot ${q.from} becomes the ground and never comes back; give the flood \`back\` if it should`); });

const dots = Object.keys(score.dots), wires = Object.keys(score.wires ?? {});
const boxes = score.says.map((s) => inkOf(s, score.type));
const inside = (x: number, y: number, r: number) => x > -r && x < 1080 + r && y > -r && y < 1920 + r;
const hides = (d: Dot) => d.r < 0.6 || d.o < 0.03;
let empty = 0;
const moved: number[] = [];
let prev: { dots: Map<string, Dot & { X: number; Y: number }>; wires: Map<string, Wire & { ends: number[][] }>; v: ReturnType<typeof viewOf> } | null = null;
for (let f = 0; f < score.frames; f++) {
  const v = viewOf(score, f), live = new Map<string, Dot & { X: number; Y: number }>(), lines = new Map<string, Wire & { ends: number[][] }>();
  const flood = groundAt(score, f).flood, covered = flood && flood.how !== "half" && flood.how !== "wipe";
  let change = 0, accents = 0, seen = 0;
  for (const n of dots) {
    const d = dotAt(score, n, f), p = toScreen(v, d), r = d.r * v.s;
    if ([d.x, d.y, d.r, d.o].some((q) => !Number.isFinite(q))) tell("FAULT", f, `dot ${n} has a value that is not a number`);
    live.set(n, { ...d, X: p.x, Y: p.y });
    if (hides(d) || !inside(p.x, p.y, r)) continue;
    seen++;
    if (d.accent > 0.5) accents++;
    const q = prev?.dots.get(n);
    if (q && !hides(q)) {
      const far = Math.hypot(d.x - q.x, d.y - q.y) * v.s, grow = Math.abs(d.r - q.r) * v.s;
      if (far > 190) tell("FAULT", f, `dot ${n} jumps ${Math.round(far)} px in one frame`);
      if (grow > 170) tell("FAULT", f, `dot ${n} changes its size by ${Math.round(grow)} px in one frame`);
      change = Math.max(change, Math.hypot(p.x - q.X, p.y - q.Y), grow);
      if (r < 7 && Math.abs(d.r - q.r) < 0.01) tell("NOTE", f, `dot ${n} rests at radius ${r.toFixed(1)}, too small for a phone`);
      if (d.o > 0.03 && d.o < 0.35 && d.o === q.o) tell("NOTE", f, `dot ${n} rests half transparent, use tone`);
    } else change = Math.max(change, r);
  }
  const on = [...live].filter(([, d]) => !hides(d) && d.tone < 0.8 && inside(d.X, d.Y, d.r * v.s));
  if (!covered) on.forEach(([n, d], i) => on.slice(i + 1).forEach(([m, e]) => {
    const far = Math.hypot(d.X - e.X, d.Y - e.Y), a = d.r * v.s, b = e.r * v.s;
    if (far >= a + b - 3 || far <= Math.abs(a - b) + 1 || score.skins?.some(([p, q]) => (p === n && q === m) || (p === m && q === n))) return;
    const text = `dots ${n} and ${m} cut into each other`;
    SHORT.set(text, 5); tell("NOTE", f, text);
  }));
  if (accents > 1) tell("FAULT", f, "more than one dot in the accent colour");
  let resting = 0;
  for (const n of wires) {
    const w = score.wires![n]!(f), a = Math.min(w.tail, w.head), b = Math.max(w.tail, w.head);
    if (w.path.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y))) tell("FAULT", f, `line ${n} has a point that is not a number`);
    const on = b - a > 0.002 && w.o > 0.03 && w.w > 0.3;
    const ends = [a, (a + b) / 2, b].map((t) => { const p = toScreen(v, onPath(w.path, t)); return [p.x, p.y]; });
    lines.set(n, { ...w, o: on ? w.o : 0, ends });
    if (!on) continue;
    const vis = Array.from({ length: 25 }, (_, i) => toScreen(v, onPath(w.path, a + ((b - a) * i) / 24))).some((p) => inside(p.x, p.y, 0));
    if (vis) seen++;
    const q = prev?.wires.get(n);
    if (q && q.o > 0) {
      const far = Math.max(...ends.map((e, i) => Math.hypot(e[0]! - q.ends[i]![0]!, e[1]! - q.ends[i]![1]!)));
      if (far > 420 && !(Math.abs(v.s - prev!.v.s) > 0.05)) tell("FAULT", f, `line ${n} jumps ${Math.round(far)} px in one frame`);
      if (vis) change = Math.max(change, far);
      if (far < 0.5 && vis) resting++;
    } else if (vis) change = Math.max(change, 9);
    if (w.w < 4 && w.w > 0.3 && q && q.w === w.w) tell("NOTE", f, `line ${n} rests at ${w.w} px, 5 is the thinnest that survives a phone`);
  }
  if (!covered) for (const [n, d] of on) for (const [m, w] of lines) {
    if (!w.o || w.tone > 0.8 || d.fill < 0.5) continue;
    const lo = Math.min(w.tail, w.head), hi = Math.max(w.tail, w.head), r = d.r * v.s;
    let near = Infinity;
    for (let k = 0; k <= 120; k++) { const p = toScreen(v, onPath(w.path, lo + ((hi - lo) * k) / 120)); near = Math.min(near, Math.hypot(p.x - d.X, p.y - d.Y)); }
    if (near < r - 8 && near > r * 0.4 && r > 12) { const text = `dot ${n} covers a part of line ${m} without lying on it`; SHORT.set(text, 15); tell("NOTE", f, text); }
  }
  if (resting > 3) tell("NOTE", f, "more than three lines at rest: is this becoming a diagram?");
  if (seen > 12) tell("NOTE", f, "more than twelve shapes in the frame: is the number the thought?");
  score.says.forEach((s, i) => {
    const a = firstOf(s.at), name = `"${flat(s.text)}"`;
    if (f < a || f >= s.out - (s.exit ?? 7) + 3) return;
    seen++;
    if (f === a) change = Math.max(change, 9);
    if (s.move && f > 0) { const m = s.move(f), n = s.move(f - 1); change = Math.max(change, Math.hypot(m.x - n.x, m.y - n.y)); }
    if (s.touch || s.set || covered) return;
    let b = boxes[i]!;
    if (s.move) { const m = s.move(f); b = { x0: b.x0 + m.x, y0: b.y0 + m.y, x1: b.x1 + m.x, y1: b.y1 + m.y }; }
    if (s.world) { const p = toScreen(v, { x: b.x0, y: b.y0 }), q = toScreen(v, { x: b.x1, y: b.y1 }); b = { x0: p.x, y0: p.y, x1: q.x, y1: q.y }; }
    const gap = (x: number, y: number) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));
    for (const [n, d] of live) {
      if (hides(d) || d.tone > 0.8) continue;
      const g = gap(d.X, d.Y), r = d.r * v.s;
      if (d.ring > 0.05 && d.fill < 0.5) { const far = Math.max(...[[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].map(([x, y]) => Math.hypot(x! - d.X, y! - d.Y))); if (far < r - 20) continue; }
      if (g < r) tell("FAULT", f, `dot ${n} lies on ${name}`);
      else if (g < r + 28) tell("NOTE", f, `dot ${n} comes close to ${name}`);
    }
    for (const [n, w] of lines) {
      if (!w.o || w.tone > 0.8) continue;
      const lo = Math.min(w.tail, w.head), hi = Math.max(w.tail, w.head);
      let near = Infinity;
      for (let k = 0; k <= 120; k++) { const p = toScreen(v, onPath(w.path, lo + ((hi - lo) * k) / 120)); near = Math.min(near, gap(p.x, p.y)); }
      if (near < 2) tell("FAULT", f, `line ${n} runs through ${name}`);
      else if (near < 24) tell("NOTE", f, `line ${n} comes close to ${name}`);
    }
    score.says.forEach((o, j) => {
      if (j <= i || f < firstOf(o.at) || f >= o.out - (o.exit ?? 7) + 3 || o.touch || o.world !== s.world) return;
      const q = boxes[j]!;
      if (b.x0 < q.x1 && q.x0 < b.x1 && b.y0 < q.y1 && q.y0 < b.y1) tell("FAULT", f, `${name} and "${flat(o.text)}" lie on each other`);
    });
  });
  if (!seen && !covered) empty++; else empty = 0;
  if (empty > 0) tell(empty > 12 ? "FAULT" : "NOTE", f, "nothing at all on screen");
  if (prev) change = Math.max(change, Math.hypot(v.x - prev.v.x, v.y - prev.v.y) * v.s, Math.abs(v.s - prev.v.s) * 500);
  if (flood) change = Math.max(change, 9);
  moved.push(change);
  prev = { dots: live, wires: lines, v };
}
if (Math.max(...moved.slice(1, 12)) < 1) tell("FAULT", 0, "nothing moves in the first 0.4 s");
let still = 0;
moved.forEach((m, f) => { still = m < 0.4 ? still + 1 : 0; if (still === 46 && f < score.rest_from) tell("NOTE", f - 45, "nothing moves for a second and a half"); });
for (const q of score.sounds ?? []) {
  const f = Math.round(Number(q.f));
  if (!Number.isFinite(f) || f < 0 || f >= score.frames) tell("FAULT", f, `sound "${q.s}" lies outside the film`);
  else if (Math.max(...moved.slice(Math.max(0, f - 2), f + 4)) < 0.6) tell("NOTE", f, `sound "${q.s}" at ${f}, but nothing moves there`);
}

const grounds: [string, number][] = [[score.start, 0]];
floods.forEach((q) => { if (q.how !== "half") grounds.push([q.to, q.at + Math.round((q.len ?? 18) / 2)]); else if (q.then !== grounds[grounds.length - 1]![0]) grounds.push([q.then, q.until]); });
const { frames, rest_from, sounds = [], bed = [], fx_db, bed_db } = score;
const out = {
  frames, rest_from,
  texts: score.says.map((s, i) => { const b = boxes[i]!, a = firstOf(s.at); return { say: flat(s.text), in: a, out: s.out, size: styleOf(s, score.type).size, box: [b.x0, b.y0, b.x1, b.y1].map(Math.round), ...(Array.isArray(s.at) && s.at.length > 1 ? { last: s.at[s.at.length - 1] } : {}), ...(s.set || s.world ? { set: true } : {}) }; }),
  grounds, bed, sounds, ...(fx_db === undefined ? {} : { fx_db }), ...(bed_db === undefined ? {} : { bed_db }),
};
mkdirSync(path.dirname(path.resolve(args[1]!)), { recursive: true });
writeFileSync(args[1]!, JSON.stringify(out, null, 1) + "\n");
const all = [...found.values()].flat().filter((q) => q.b - q.a >= (SHORT.get(q.text) ?? 0)).sort((a, b) => a.a - b.a), faults = all.filter((q) => q.level === "FAULT");
for (const q of all) console.log(`${q.level} ${q.a}${q.b > q.a ? "-" + q.b : ""}: ${q.text}`);
console.log(`${args[1]}: ${frames} frames, ${score.says.length} texts, ${dots.length} dots, ${wires.length} lines, ${sounds.length} sounds, ${faults.length} faults`);
process.exit(faults.length ? 1 : 0);
