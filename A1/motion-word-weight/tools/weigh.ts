/** The physics of a film, once: bun ../tools/weigh.ts src/v4/reel<NN>/film.ts [--takes 40] [--draft]     (from studio/)
 *  Writes motion.json beside film.ts and reels/<id>/film.json for the sound and the checks. Lines that start with FAULT must go. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Film, Motion, expand, inkOf, isWord, keyOfFilm, shapeOf, styleOf, turn, weightOf } from "../studio/src/v4/kits/word-weight/film";
import { bodyColor, colorOf, groundAt, isThere, lensAt, levelOf, poseOf } from "../studio/src/v4/kits/word-weight";
import { layout, startX } from "../studio/src/v4/kits/word-weight/type";
import { Job, Take, aim, weigh } from "../studio/src/v4/kits/word-weight/sim";
import os from "node:os";

declare const self: { onmessage: (e: { data: { file: string; jobs: Job[]; shift: Record<string, number> } }) => void; postMessage: (v: unknown) => void };
if (process.env.WEIGH_WORKER) {
  self.onmessage = async (e) => { const { film } = (await import(e.data.file)) as { film: Film }; self.postMessage(e.data.jobs.map((j) => aim(film, j, e.data.shift))); };
} else await main().catch((e: Error) => { console.log(/^["`]|circle|outline|typeface|nothing is called|letters|foot/.test(e.message) ? "FAULT " + e.message : e.stack); process.exit(1); });

async function main() {

const file = process.argv[2];
if (!file) { console.error("usage, from studio/: bun ../tools/weigh.ts src/v4/reel<NN>/film.ts [--takes 40] [--draft]"); process.exit(1); }
const film = ((await import(path.resolve(file))) as { film: Film }).film;
if (!film) { console.error(`${file} must export const film`); process.exit(1); }
const arg = process.argv.indexOf("--takes"), t0 = performance.now();
const faults: string[] = [], notes: string[] = [];

// ---- the plan, before anything moves
const ids = [...film.bodies, ...film.supports].map((b) => b.id);
ids.forEach((q, i) => { if (ids.indexOf(q) !== i) faults.push(`two things are called "${q}"`); if (/[|]/.test(q)) faults.push(`"${q}": no | in an id`); });
const BODY = ["at", "push", "spin", "fly", "carry", "len", "curve", "then", "hold", "free", "gone", "rest", "weight", "grip", "color", "break", "vary"], OTHER: Record<string, string[]> = { cord: ["at", "cut", "pay", "length", "len", "carry", "curve", "vary"], pool: ["at", "level", "len"], bin: ["at", "lid", "len", "curve", "carry"], beam: ["at", "stiff", "limit", "len", "free", "lock", "vary", "gone", "push", "spin"], ledge: ["at", "carry", "len", "curve", "free", "push", "spin", "gone", "vary"], bowl: ["at", "carry", "len", "curve", "free", "push", "spin", "gone", "vary"], floor: ["at", "carry", "len", "curve", "gone"] };
for (const b of [...film.bodies, ...film.supports]) for (const a of b.acts ?? []) {
  const kind = "kind" in b ? b.kind : "body", ok = kind === "body" ? BODY : OTHER[kind]!;
  for (const k of Object.keys(a)) if (!ok.includes(k)) faults.push(`"${b.id}" is a ${kind}, it does not know the act "${k}"; it knows ${ok.filter((q) => q !== "at").join(", ")}`);
  if (typeof a.at !== "number") faults.push(`an act of "${b.id}" has no frame: at`);
}
if (faults.length) { faults.forEach((q) => console.log("FAULT " + q)); process.exit(1); }

const cores = Math.max(1, Math.min(8, os.availableParallelism?.() ?? os.cpus().length));
/** takes side by side, one worker for each core; every job goes back to its place, so the result does not depend on the cores */
const many = async (jobs: Job[], shift: Record<string, number>) => {
  const out: Take[] = [];
  await Promise.all(Array.from({ length: Math.min(cores, jobs.length) }, (_, c) => new Promise<void>((ok, no) => {
    const mine = jobs.map((j, i) => [j, i] as const).filter(([, i]) => i % cores === c), w = new Worker(import.meta.url, { env: { ...process.env, WEIGH_WORKER: "1" } } as WorkerOptions);
    w.onmessage = (e) => { (e.data as Take[]).forEach((t, k) => { out[mine[k]![1]] = t; }); w.terminate(); ok(); };
    w.onerror = (e) => no(new Error(e.message));
    w.postMessage({ file: path.resolve(file!), jobs: mine.map(([j]) => j), shift });
  })));
  return out;
};
const best = await weigh(film, process.argv.includes("--draft") ? 0 : arg > 0 ? Number(process.argv[arg + 1]) : film.takes ?? 40, many, console.log);
const motion: Motion = best.motion;
writeFileSync(path.join(path.dirname(path.resolve(file)), "motion.json"), JSON.stringify(motion));
best.report.forEach((q) => console.log("  " + q));
faults.push(...best.faults);

// ---- who is heavy, how the beams stood
console.log("weight (1 is a word of 400 by 100 px): " + film.bodies.map((b) => `${b.id} ${((inkOf(film, b) / 40000) * weightOf(film, b)).toFixed(1)}`).join(", "));
for (const s of film.supports) if (s.kind === "beam") {
  const a = Array.from({ length: film.frames }, (_, f) => (isThere(motion, s.id, f) ? poseOf(motion, s.id, f)[2] : 0)), turns: string[] = [];
  let was = a[0]!;
  for (let f = 1; f < film.frames - 1; f++) { const peak = (a[f]! - a[f - 1]!) * (a[f + 1]! - a[f]!) <= 0 && Math.abs(a[f]! - was) > 1; if (peak) { turns.push(`${f}: ${a[f]!.toFixed(1)}`); was = a[f]!; } }
  if (turns.length) console.log(`tilt of ${s.id} (frame: degrees, plus is right side down): ${turns.join(", ")}, end ${a[film.frames - 1]!.toFixed(1)}`);
}

// ---- what is heard
const all = expand(film), def = (q: string) => all.find((b) => b.id === q) ?? film.supports.find((s) => s.id === q)!;
const massOf = (q: string) => { const d = def(q); if ("kind" in d) return Infinity; const s = shapeOf(film, d); return (((s.x1 - s.x0) * s.cap) / 40000) * (d.weight ?? 1); };
const scale = film.notes ?? ["D2", "A2", "D3", "F3", "A3", "D4", "F4", "A4"];
const heard = motion.hits.filter((h) => { const d = def(h.a); return h.j > 0.02 && !("sound" in d && d.sound === false); });
const sounds: Record<string, unknown>[] = [];
const seen = new Set<string>();
for (const h of heard) {
  const m = Math.min(massOf(h.a), massOf(h.b)), d = def(h.a), into = def(h.b), own = "sound" in d && d.sound ? d.sound : null, isPool = "kind" in into && into.kind === "pool";
  const note = scale[Math.max(0, Math.min(scale.length - 1, Math.round((1 - Math.log(1 + m) / Math.log(12)) * (scale.length - 1))))]!;
  const db = Math.max(-40, Math.min(-11, -21 + 13 * Math.log10(h.j / 6 + 0.001))) + (film.hits_db ?? 0);
  if (db < -36) continue;
  if (sounds.some((s) => s.auto && Math.abs((s.f as number) - h.f) < 2.5 && (s.db as number) >= db)) continue;
  const once = own && !seen.has(h.a); seen.add(h.a);
  const [x, y, z] = lensAt(film, motion, h.f);
  // what happens far outside the picture is not heard
  if (Math.abs(h.x - x) * z > 1500 || Math.abs(h.y - y) * z > 2200) continue;
  const pan = Math.max(-0.6, Math.min(0.6, ((h.x - x) * z) / 900));
  sounds.push({ auto: true, f: Number(h.f.toFixed(1)), s: isPool ? "plunge" : once ? own.s : "kind" in into && into.kind === "beam" ? "wood" : m > 0.9 ? "thud" : "knock", note: once ? own.note ?? note : note, db: Number((once && own.db !== undefined ? own.db : db).toFixed(1)), pan: Number(pan.toFixed(2)), who: `${h.a} on ${h.b}` });
}

// what is cut or shut is heard too, if the film has no sound of its own there
const quiet = (f: number) => !film.sounds.some((s) => Math.abs(s.f - f) < 4) && !sounds.some((s) => s.by && Math.abs((s.f as number) - f) < 2);
for (const s of film.supports) for (const a of s.acts ?? []) {
  if (a.cut && quiet(a.at)) sounds.push({ auto: true, by: true, f: a.at, s: "snap", note: "D4", db: -22, who: `${s.id} is cut` });
  if (a.lid === 0 && quiet(a.at + (a.len ?? 8))) sounds.push({ auto: true, by: true, f: a.at + (a.len ?? 8) - 1, s: "knock", note: "A3", db: -20, who: `lid of ${s.id}` });
}

// ---- what is read
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const q = parseInt(c.slice(i, i + 2), 16) / 255; return q <= 0.03928 ? q / 12.92 : Math.pow((q + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const texts: Record<string, unknown>[] = [];
const screenBox = (q: string, f: number) => {
  const s = shapeOf(film, def(q)), p = poseOf(motion, q, f), [lx, ly, z] = lensAt(film, motion, f), c = [[s.x0, s.y0], [s.x1, s.y0], [s.x1, s.y1], [s.x0, s.y1]].map((v) => { const r = turn(v as [number, number], p[2]); return [540 + (r[0] + p[0] - lx) * z, 820 + (r[1] + p[1] - ly) * z]; });
  return [Math.min(...c.map((v) => v[0]!)), Math.min(...c.map((v) => v[1]!)), Math.max(...c.map((v) => v[0]!)), Math.max(...c.map((v) => v[1]!))].map(Math.round);
};
const also: string[] = [];
const words = [...film.bodies.filter((b) => b.say && !b.letters), ...film.supports.filter((s) => s.kind === "beam" && s.say)];
for (const w of words) {
  // runs of frames in which it is upright, calm, in the picture and not under a level
  const runs: [number, number][] = [];
  let last: number[] | null = null;
  for (let f = 0; f < film.frames; f++) {
    let ok = isThere(motion, w.id, f);
    if (ok) {
      const b = screenBox(w.id, f), rot = Math.abs(((poseOf(motion, w.id, f)[2] + 180) % 360 + 360) % 360 - 180), jump = last ? Math.hypot(b[0]! - last[0]!, b[1]! - last[1]!) : 0;
      ok = rot < 16 && b[0]! > -8 && b[2]! < 1088 && b[1]! > 0 && b[3]! < 1920 && jump < 9;
      for (const p of film.supports) if (p.kind === "pool" && ok) { const y = levelOf(p, f), q = poseOf(motion, w.id, f), s = shapeOf(film, def(w.id)); if (!p.under && q[1] + s.base * 0.2 > y && Math.abs(q[0] - (p.x ?? 540)) < (p.w ?? 1e6) / 2) ok = false; }
      last = b;
    } else last = null;
    const r = runs[runs.length - 1];
    if (ok) { if (r && r[1] === f) r[1] = f + 1; else runs.push([f, f + 1]); }
  }
  // judged where it is largest, long enough and inside the safe area; if there is no such place, where it stays longest
  const need = 10 + 6 * w.say!.split(/\s/).length, worth = (r: [number, number]) => { const m = (r[0] + r[1]) >> 1, b = screenBox(w.id, m), safe = b[0]! >= 70 && b[2]! <= 1010 && b[1]! >= 270 && b[3]! <= 1300; return (r[1] - r[0] >= need ? 1e6 : 0) + (safe ? 1e5 : 0) + (r[1] - r[0] >= need ? shapeOf(film, w).size * lensAt(film, motion, m)[2] : r[1] - r[0]); };
  const best = runs.sort((a, b) => worth(b) - worth(a))[0];
  if (!best) { if (!w.set) faults.push(`"${w.say}" can never be read: give it a calm upright place in the picture, or set: true`); continue; }
  const mid = Math.floor((best[0] + best[1]) / 2), z = lensAt(film, motion, mid)[2], size = shapeOf(film, w).size * z;
  const more = runs.filter((r) => r !== best && r[1] - r[0] >= 12).sort((a, b) => a[0] - b[0]);
  if (more.length) also.push(`${w.say!.replace(/\n/g, " ")}: ${more.map((r) => `${r[0]} to ${r[1]}`).join(", ")}`);
  texts.push({ say: w.say!.replace(/\n/g, " "), in: best[0], out: best[1], size: Math.round(size), box: screenBox(w.id, mid), body: w.id, ...(w.set ? { set: true } : {}) });
  const box = screenBox(w.id, mid);
  if (!w.set && (box[0]! < 70 || box[2]! > 1010 || box[1]! < 270 || box[3]! > 1300)) notes.push(`"${w.say!.replace(/\n/g, " ")}" is outside the reading area (x 70 to 1010, y 270 to 1300) on ${mid}: ${box.join(", ")}; flow_check will refuse it`);
  const col = "kind" in w ? colorOf(film, w.color, film.look.support) : bodyColor(film, w, mid), c = contrast(col, groundAt(film, mid));
  if (c < 3 && !w.set) faults.push(`"${w.say}" on the ground has a contrast of ${c.toFixed(1)}, needs 3`);
}
for (const t of film.texts ?? []) {
  const st = styleOf(film, t), l = layout(t.say, st), x = startX(l, t.x, t.align ?? "c"), at = Math.min(film.frames - 1, (t.in + (t.out ?? film.frames)) >> 1), [lx, ly, z] = lensAt(film, motion, at);
  texts.push({ say: t.say, in: t.in, out: t.out ?? film.frames, size: Math.round(t.size * z), box: [540 + (x + l.x0 - lx) * z, 820 + (t.y + l.top - ly) * z, 540 + (x + l.x1 - lx) * z, 820 + (t.y + l.bottom - ly) * z].map(Math.round), ...(t.set ? { set: true } : {}), ...(t.last ?? t.at ? { last: t.last ?? Math.max(...t.at!) } : {}) });
}
texts.sort((a, b) => (a.in as number) - (b.in as number));
console.log("when each word can be read:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.say}  (${t.size} px)`);

if (also.length) console.log("also there, calm and upright:\n  " + also.join("\n  "));

// ---- bodies: neighbours, creeping, end
for (const [a, b, x, y] of motion.touch) if (y - x > 30 && isWord(film, a) && isWord(film, b)) {
  const m = (x + y) >> 1, c = bodyColor(film, def(a) as never, m), d = bodyColor(film, def(b) as never, m);
  if (contrast(c, d) < 1.25 && !notes.some((q) => q.includes(`"${a}" and "${b}"`))) notes.push(`"${a}" and "${b}" lie on each other in nearly the same colour (from ${x}): they melt into one form`);
}
for (const b of all) {
  if (!motion.tracks[b.id]) continue;
  let slow = 0, from = 0;
  for (let f = motion.tracks[b.id]!.a + 1; f < film.frames; f++) {
    const p = poseOf(motion, b.id, f - 1), q = poseOf(motion, b.id, f), v = Math.hypot(q[0] - p[0], q[1] - p[1]) + Math.abs(q[2] - p[2]) * 4, tied = film.supports.some((s) => (s.kind === "cord" && s.body === b.id) || s.kind === "pool" || s.kind === "beam");
    if (v > 0.08 && v < 0.5 && !tied) { if (!slow++) from = f; if (slow === 40) notes.push(`"${b.id}" creeps for more than a second from ${from}: give it a rest`); } else slow = 0;
  }
  if (b.say && !b.set && isThere(motion, b.id, film.frames - 1)) { const p = poseOf(motion, b.id, film.frames - 1), r = Math.abs((((p[2] + 180) % 360) + 360) % 360 - 180), s = screenBox(b.id, film.frames - 1); if (r > 1.5 && r < 178 && s[3]! > 0 && s[1]! < 1920 && s[2]! > 0 && s[0]! < 1080) notes.push(`"${b.id}" ends at ${r.toFixed(1)} degrees`); }
}
const grid = film.grounds.map(([c, at]) => [colorOf(film, c, c), at]);
const out = path.resolve(path.dirname(path.resolve(file)), "../../../../reels", film.id);
mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, grounds: grid, bed: film.bed, bed_db: film.bed_db, fx_db: film.fx_db, sounds: [...sounds, ...film.sounds].sort((a, b) => (a.f as number) - (b.f as number)), texts }, (_, v) => v ?? undefined, 1));
console.log("contacts (frame, who, sound, dB):");
for (const s of sounds) console.log(`  ${String(s.f).padStart(6)}  ${s.who}  ${s.s} ${s.note} ${s.db}`);
notes.forEach((q) => console.log("NOTE " + q));
faults.forEach((q) => console.log("FAULT " + q));
console.log(`${faults.length ? faults.length + " faults" : "clean"}, key ${keyOfFilm(film)}, ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(faults.length ? 1 : 0);
}
