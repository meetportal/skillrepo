// Checks a sticker film from its data and writes reels/<id>/film.json for sound and flow_check.
//   cd studio && bun ../tools/peel_check.ts src/v4/reel<NN>/film.ts
// FAULT: must be changed. NOTE: look at it. The list is the film as a reader gets it.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { inside } from "../studio/src/v4/kits/peel-off/clip";
import { clamp } from "../studio/src/v4/kits/peel-off/ease";
import { build, Film, flap, groundAt, inkOf, mapOf, poseOf, there, turn, view } from "../studio/src/v4/kits/peel-off/film";
import { scene } from "../studio/src/v4/kits/peel-off/scene";
import { bounds } from "../studio/src/v4/kits/peel-off/shapes";
import { Pt } from "../studio/src/v4/kits/peel-off/type";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/peel_check.ts src/v4/reel<NN>/film.ts"); process.exit(2); }
let film: Film, b: ReturnType<typeof build>;
try { const got = await import(path.resolve(file)); film = got.film ?? got.gallery; if (!film) throw new Error("the file has no `export const film`"); b = build(film); } catch (e) { console.log("FAULT " + (e as Error).message); process.exit(1); }
const bad: string[] = [...b.trouble], note: string[] = [], N = film.frames, told = new Set<string>(), once = (l: string[], t: string) => { const k = t.replace(/\d+/g, ""); if (!told.has(k)) { told.add(k); l.push(t); } };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((q) => (q <= 0.03928 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, c: string) => { const [x, y] = [lum(a), lum(c)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };

// 1. when each word can be read: its outline in the picture, and what lies over it
type Span = { key: string; say: string; in: number; out: number; size: number; box: number[]; ink: number };
const spans: Span[] = [], open = new Map<string, Span>(), last = new Map<string, Pt>(), part = new Map<string, number>(), full = new Map<string, number>();
const whole = new Map<string, number>();   // points of a word when nothing is cut off it
for (let f = 0; f < N; f++) {
  const all = scene(film, f);
  // the same word may lie in two pieces while the sticker bends: put together, only the flat and the back part count as readable
  const words = new Map<string, { say: string; size: number; pts: Pt[]; at: number; color: string; under: string }>();
  all.forEach((p, i) => { let paper = p.part === "ground" ? groundAt(film, f) : "#FFFFFF"; for (const q of p.fills) { if (q.edge) { paper = (q.alpha ?? 1) < 0.5 ? groundAt(film, f) : q.color; continue; } if (!q.key || !q.say) continue; if (p.part === "front") continue; const w = words.get(q.key) ?? { say: q.say, size: q.size ?? 100, pts: [], at: i, color: q.color, under: paper }; w.pts.push(...q.loops.flat()); words.set(q.key, w); } });
  const boxes = all.map((p) => { const e = p.fills.filter((q) => q.edge).flatMap((q) => q.loops); return { loops: e, b: e.length ? bounds(e) : null }; });
  for (const [key, w] of words) {
    const m = key[0] === "t" && /^t\d+\|/.test(key) ? undefined : b.of.get(key.split("|")[0]!), scale = (m ? poseOf(m, f).s : 1) * (all[w.at]!.map?.cam[2] ?? 1);
    const n = Math.max(1, Math.floor(w.pts.length / 90)), some = w.pts.filter((_, i) => i % n === 0), box = bounds([w.pts]);
    // loops cut by the fold lose points: compare with the most that was ever seen
    const top = Math.max(whole.get(key) ?? 0, w.pts.length); whole.set(key, top);
    const free = some.filter((p) => p[0] >= 0 && p[0] <= 1080 && p[1] >= 0 && p[1] <= 1920 && !boxes.some((q, j) => q.b && j > w.at && p[0] >= q.b[0] && p[0] <= q.b[2] && p[1] >= q.b[1] && p[1] <= q.b[3] && inside(q.loops, p))).length / some.length;
    // a kid's own body lies in the same piece when its parent bends: later edges in that piece cover too
    const share = free * Math.min(1, w.pts.length / (top * 0.9)), mid: Pt = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], was = last.get(key), slow = !was ? f === 0 || all[w.at]!.part === "ground" || share > 0.93 : Math.hypot(mid[0] - was[0], mid[1] - was[1]) < 7; last.set(key, mid);
    if (share > 0.2 && share <= 0.93) part.set(key, (part.get(key) ?? 0) + 1);
    if (share > 0.93 && slow) { full.set(key, (full.get(key) ?? 0) + 1); const o = open.get(key), B = box.map(Math.round), size = w.size * (m ? scale : all[w.at]!.part === "ground" ? 1 : scale); if (o && f - o.out <= 3) { o.out = f + 1; o.box = B; o.size = size; } else { const s = { key, say: w.say.replace(/\n/g, " "), in: f, out: f + 1, size, box: B, ink: ratio(w.color, w.under) }; spans.push(s); open.set(key, s); } }
  }
}
// 2. layers: nothing may lie on a sticker that is being peeled, unless it sticks on it
const root = (id: string): string => { const o = b.of.get(id)!.s.on; return o ? root(o) : id; };
const isOn = (kid: string, par: string): boolean => { const o = b.of.get(kid)!.s.on; return !!o && (o === par || isOn(o, par)); };
const lies = (id: string, f: number) => { const m = b.of.get(id)!, p = poseOf(m, f); return m.loops.map((l) => l.filter((_, i) => i % Math.ceil(l.length / 60) === 0).map((q) => turn(q, p.rot, p.s, p.x, p.y))); };
for (const m of b.made) for (let f = Math.max(0, m.shows); f < Math.min(N, m.gone); f += 2) { const p = poseOf(m, f); if (p.peel < 0.03 || p.peel >= 1 || p.lift > 1) continue;
  for (const k of b.made) { if (k === m || !there(b, k, f)) continue; const q = poseOf(k, f);
    if (isOn(k.s.id, m.s.id)) { if (q.peel > 0.01) once(bad, `"${k.s.id}" is peeled while "${m.s.id}", which it sticks on, is peeled too (frame ${f}): one after the other`); continue; }
    if (k.i < m.i || isOn(m.s.id, k.s.id) || q.peel > 0.01 || q.lift > 1 || root(k.s.id) === k.s.id && k.s.shape.of) continue;
    const a = lies(m.s.id, f), c = lies(k.s.id, f); if (c.flat().some((v) => inside(a, v)) || a.flat().some((v) => inside(c, v))) once(bad, `"${k.s.id}" lies on "${m.s.id}" and does not go with it when it is peeled at ${f}: give "${k.s.id}" on: "${m.s.id}", or set it under it in the list`); } }
// 3. every peel uncovers something
for (const m of b.made) { const st = m.steps.filter((s) => "peel" in s.end && s.end.peel! > s.start.peel! + 0.15 && !s.first && s.curve !== "cut"); if (!st.length || m.s.back?.say || m.s.shape.sheet || m.s.takes) continue; const s = st[st.length - 1]!, f = Math.min(N - 1, s.at + (s.len ?? 1) + 3), a = lies(m.s.id, s.at), cam = view(film, f);
  const words = scene(film, f).flatMap((p) => p.fills.filter((q) => !q.edge && p.id !== m.s.id)).flatMap((q) => q.loops.flat()).map(([x, y]): Pt => [cam[0] + (x - 540) / cam[2], cam[1] + (y - 960) / cam[2]]); if (!words.some((w) => inside(a, w)) && !b.made.some((k) => k !== m && there(b, k, f) && lies(k.s.id, f).flat().some((w) => inside(a, w)))) note.push(`nothing stands under "${m.s.id}" when it is peeled at ${s.at}: every peel should uncover a meaning`); }
// 4. print on the back must lie on the free part
for (const m of b.made) { const k = m.s.back; if (!k?.say) continue; const from = k.from ?? m.steps.find((s) => s.from !== undefined)?.from ?? "tr", z = flap(b, m, k.stop ?? 0.5, from), pts = inkOf({ say: k.say, size: k.size ?? 120, x: k.x, y: k.y, font: k.font, rot: k.rot }, film.look).flat().map((p) => p[0] * z.n[0] + p[1] * z.n[1]), lo = Math.min(...pts), hi = Math.max(...pts), a = Math.min(z.roll, z.end), c = Math.max(z.roll, z.end);
  if (lo < a + 8 || hi > c - 8) bad.push(`the print on the back of "${m.s.id}" runs from ${Math.round(lo)} to ${Math.round(hi)} along the peel, the paper lies from ${Math.round(a)} to ${Math.round(c)}: move it (x, y from the middle), make it smaller, or peel further (stop)`);
  const rests = [...Array(N).keys()].filter((f) => there(b, m, f) && Math.abs(poseOf(m, f).peel - (k.stop ?? 0.5)) < 0.01).length; if (!rests) bad.push(`"${m.s.id}" never rests at ${k.stop ?? 0.5}, where its back can be read: peel("${m.s.id}", { to: ${k.stop ?? 0.5} })`); }
// 5. print wider than its sticker
for (const m of b.made) for (const p of m.word) { const q = bounds(inkOf(p, film.look)), e = bounds(m.loops); if (q[0] < e[0] + 6 || q[2] > e[2] - 6 || q[1] < e[1] + 6 || q[3] > e[3] - 6) bad.push(`"${(p.say ?? p.form)!.replace("\n", " ")}" (${Math.round(q[2] - q[0])} x ${Math.round(q[3] - q[1])} px) does not fit on "${m.s.id}" (${Math.round(e[2] - e[0])} x ${Math.round(e[3] - e[1])})`); }

// 6. the same rules as flow_check, at once
const out = spans.filter((s) => s.out - s.in >= 4).map((s) => ({ ...s, size: Math.round(s.size) })), need = (s: string) => 10 + 6 * s.split(" ").length;
const good = (t: Span) => t.out - t.in >= need(t.say) && t.box[0]! >= 70 && t.box[2]! <= 1010 && t.box[1]! >= 270 && t.box[3]! <= 1300;
const known = new Set(out.filter(good).map((t) => t.say)), kept = out.filter((t) => good(t) || (!known.has(t.say) && !out.some((q) => q.key === t.key && q !== t && (q.out - q.in > t.out - t.in || (q.out - q.in === t.out - t.in && q.in < t.in)))));
for (const t of kept) { const stay = t.out - t.in; if (stay < need(t.say)) bad.push(`"${t.say}" can be read for ${stay} frames (${t.in} to ${t.out}), needs ${need(t.say)}`); if (t.size < 44) bad.push(`"${t.say}" is ${t.size} px on the screen, needs 44`); if (t.box[0]! < 70 || t.box[2]! > 1010 || t.box[1]! < 270 || t.box[3]! > 1300) bad.push(`"${t.say}" at ${t.in} lies outside x 70 to 1010, y 270 to 1300: ${t.box}. If it need not be read: read: false`); if (t.ink < 3) bad.push(`"${t.say}": ink and paper only ${t.ink.toFixed(1)} to 1`); if (/\d/.test(t.say)) bad.push(`digit in "${t.say}"`); }
const wanted: [string, string][] = [...b.made.flatMap((m) => m.word.map((p, i) => [p.say && p.read !== false && m.s.read !== false ? `${m.s.id}|${i}|${p.say}` : "", p.say ?? ""] as [string, string])), ...b.made.filter((m) => m.s.back?.say).map((m) => [`${m.s.id}|back|${m.s.back!.say}`, m.s.back!.say!] as [string, string]), ...(film.texts ?? []).map((t, i) => [t.read === false ? "" : `t${i}|${t.say}`, t.say] as [string, string])];
for (const [k, say] of wanted) if (k && !out.some((s) => s.key === k)) { const t = say.replace(/\n/g, " "); (out.some((s) => s.say === t) ? note : bad).push(`"${t}" (${k.split("|")[0]}) is never to be read in full${part.get(k) ? `, in part for ${part.get(k)} frames` : ""}. If that is meant: read: false`); }
if (!(film.rest_from < N)) bad.push("rest_from must be the frame in which the last information can be read");
const rest = N <= 330 ? Math.floor(N / 3) : 75; if (N - film.rest_from < rest) bad.push(`the last information comes ${N - film.rest_from} frames before the end, needs ${rest}${N <= 330 ? " (a third of a short scene)" : ""}`);
const poses = (f: number) => JSON.stringify(b.made.filter((m) => there(b, m, f)).map((m) => [m.s.id, Object.values(poseOf(m, f)).map((v) => Math.round(v * 100))]));
if (poses(0) === poses(12)) bad.push("nothing moves before frame 12");
if (poses(N - 1) === poses(N - 20)) note.push("nothing moves in the last 20 frames: one small act, a corner pressed down");
if (!scene(film, 0).some((p) => p.fills.length)) bad.push("the first frame is empty");

// 7. sounds: glue by the speed of the fold, contacts where something lands
const quiet = typeof film.contacts === "number" ? film.contacts : 0, notes = film.notes ?? ["D4", "A4", "F#4", "D4"]; let turnN = 0; const hits: Record<string, unknown>[] = [];
const pan = (m: (typeof b.made)[number], f: number) => { const g = mapOf(film, m, f); return Math.round((clamp(g.at([0, 0]).q[0] / 1080, 0.1, 0.9) - 0.5) * 100) / 100; };
if (film.contacts !== false) for (const m of b.made) {
  for (const s of m.steps) if (s.hit) { const f = s.at + (s.len ?? 1); if (f >= 0 && f < N) hits.push({ f, s: s.hit, db: (s.db ?? -22) + quiet, note: notes[turnN++ % notes.length], pan: pan(m, f) }); }
  let run: { f: number; v: number[]; up: boolean; w: number } | null = null; const size = Math.sqrt((m.box[2] - m.box[0]) * (m.box[3] - m.box[1]));
  const close = () => { if (run && run.v.length > 1 && Math.max(...run.v) > 1.5) hits.push({ f: run.f, s: run.up ? "peel" : "stroke", v: run.v.map((v) => Math.round(v * 10) / 10), wide: Math.round(run.w), db: (run.up ? -19 : -27) + (m.s.shape.sheet && run.up ? 2 : 0) + quiet, pan: pan(m, run.f) }); run = null; };
  const hands = new Set(m.steps.filter((s) => s.curve === "cut" && "peel" in s.end).map((s) => s.at));
  for (let f = Math.max(1, m.shows); f < Math.min(N, m.gone); f++) { if (hands.has(f)) { close(); continue; } const p = poseOf(m, f).peel, q = poseOf(m, f - 1).peel, g = mapOf(film, m, f), v = (Math.min(1, p) - Math.min(1, q)) * (g.hi - g.lo), up = v > 0, fall = m.steps.some((s) => s.hit && "peel" in s.end && s.end.peel === 0 && (s.len ?? 1) <= 7 && f > s.at && f <= s.at + (s.len ?? 1));
    if (Math.abs(v) < 0.3 || q >= 1 && up || fall) { close(); continue; } if (run && run.up !== up) close(); run ??= { f, v: [], up, w: size }; run.v.push(Math.abs(v)); if (up && p >= 1) { close(); hits.push({ f, s: "pop", note: notes[turnN++ % notes.length]!.replace(/\d/, "3"), db: -23 + quiet, pan: pan(m, f) }); } }
  close();
}
hits.sort((p, q) => (p.f as number) - (q.f as number));
const grounds = [{ c: groundAt(film, 0), f: 0 }]; for (const g of film.grounds ?? []) grounds.push({ c: g.color, f: g.at });
const dir = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: N, rest_from: film.rest_from, grounds: grounds.map((g) => [g.c, g.f]), texts: kept.map(({ key: _, ink: __, ...t }) => t), bed: film.bed ?? [], sounds: [...hits, ...(film.sounds ?? [])], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log([...note.map((q) => "NOTE " + q), ...bad.map((q) => "FAULT " + q)].join("\n") || "clean");
console.log(`\nwhen each word can be read (${N} frames):`); for (const t of out.sort((p, q) => p.in - q.in)) console.log(`${String(t.in).padStart(4)} to ${String(t.out).padEnd(4)} ${String(t.size).padStart(4)} px  ${t.say}`);
console.log("contacts:", hits.map((h) => `${h.f} ${h.s}`).join("  "));
process.exit(bad.length ? 1 : 0);
