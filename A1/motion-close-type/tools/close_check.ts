/** Checks a film of this skill and writes reels/<id>/film.json for flow_check.py and flow_sound.py.

bun ../tools/close_check.ts src/v4/reel<NN>/film.ts        (from studio/)   --places "word:n"  only lists the places of a letter

FAULT (exit code 1): unknown names, digits, words that can never be read, a swap that is seen, a palette change that is seen, edges too fast, lost too long.
It also prints when each word can be read: that list is the film as a reader gets it. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CloseError, Film, project, scene } from "../studio/src/v4/kits/close-type/film";
import { glyph, place, placesOf } from "../studio/src/v4/kits/close-type/glyph";

const args = process.argv.slice(2), file = args.find((a) => a.endsWith(".ts"));
if (!file) { console.error("usage: bun ../tools/close_check.ts src/v4/reel<NN>/film.ts [--places word:letter]"); process.exit(2); }
const film = (await import(path.resolve(file))).film as Film, faults: string[] = [], notes: string[] = [];
const done = () => { for (const n of notes) console.log("NOTE " + n); for (const n of faults) console.log("FAULT " + n); if (!faults.length) console.log("clean"); process.exit(faults.length ? 1 : 0); };
const stop = (e: unknown): never => { if (e instanceof CloseError) { faults.push(e.message); done(); } throw e; };

const KNOWN: Record<string, string[]> = {
  film: ["id", "frames", "look", "looks", "words", "shots", "camera", "lanes", "queues", "specks", "rest_from", "bed", "sounds", "fx_db", "bed_db"],
  word: "id text size wide shot x y align pin sit gap bend hang side slide ink inks face track turn from until come move ride set".split(" "),
  shot: ["see", "of", "at", "zoom", "px", "high", "on", "turn"], key: "at len to how curve drift slide along lean hold span ease lift".split(" "),
  lane: "of from to way mid off through smooth".split(" "), queue: "lane n form size gap ink at speed stop go delay from until up loose face".split(" "), speck: "see least ink into from until".split(" "),
};
const known = (kind: string, name: string, o: object) => { for (const k of Object.keys(o)) if (!KNOWN[kind]!.includes(k)) faults.push(`${name}: "${k}" is unknown; a ${kind} takes ${KNOWN[kind]!.join(", ")}`); };
known("film", "film", film);
film.words.forEach((w) => known("word", `word "${w.id}"`, w));
Object.entries(film.shots).forEach(([k, s]) => known("shot", `shot "${k}"`, s));
film.camera.forEach((k) => known("key", `camera at ${k.at}`, k));
Object.entries(film.lanes ?? {}).forEach(([k, l]) => known("lane", `lane "${k}"`, l));
(film.queues ?? []).forEach((q) => known("queue", `queue on "${q.lane}"`, q));
(film.specks ?? []).forEach((q, i) => known("speck", `speck ${i + 1}`, q));
const HOW = ["dive", "drop", "pull", "glide", "hop", "tip", "follow", "cut"], CUR = ["drop", "even", "glide", "soft", "hand", "fall", "cut"];
for (const k of film.camera) { if (k.how && !HOW.includes(k.how)) faults.push(`camera at ${k.at}: how "${k.how}" is unknown: ${HOW.join(", ")}`); if (k.curve && !CUR.includes(k.curve)) faults.push(`camera at ${k.at}: curve "${k.curve}" is unknown: ${CUR.join(", ")}`); }
for (const w of film.words) for (const m of [...(w.move ?? []), ...(w.come ? [w.come] : []), ...(w.ride ? [w.ride] : [])]) if (m.curve && !CUR.includes(m.curve)) faults.push(`word "${w.id}": curve "${m.curve}" is unknown: ${CUR.join(", ")}`);
if (faults.length) done();

let sc!: ReturnType<typeof scene>;
try {
  sc = scene(film);
  const want = args[args.indexOf("--places") + 1];
  if (args.includes("--places")) {
    const [id, ch] = [want!.slice(0, want!.indexOf(":")), want!.slice(want!.indexOf(":") + 1)], w = sc.word(id), g = glyph(w.face, ch[0]!);
    for (const n of placesOf(g, w.face)) { const p = place(g, w.face, n)!; console.log(`${want}/${n}`.padEnd(24), `w ${p.w.toFixed(3)} of a capital's height, at ${((p.x - g.box[0]) / (g.box[2] - g.box[0])).toFixed(2)},${((p.y - g.box[1]) / (g.box[3] - g.box[1])).toFixed(2)} of its box`); }
    process.exit(0);
  }
  film.words.forEach((w) => sc.word(w.id)); Object.keys(film.shots).forEach((s) => sc.shot(s)); Object.keys(film.lanes ?? {}).forEach((l) => sc.lane(l)); sc.items(0); sc.pose(film.frames - 1);
  for (const q of film.queues ?? []) sc.lane(q.lane);
} catch (e) { stop(e); }

// ---- every frame
const N = film.frames, poses = Array.from({ length: N }, (_, f) => sc.pose(f));
type View = { box: number[]; cap: number; tilt: number; cx: number; cy: number };
const view = (id: string, f: number): View | undefined => {
  const d = film.words.find((w) => w.id === id)!;
  if (!sc.seen(d, f)) return undefined;
  const ls = sc.lettersAt(id, f), p = poses[f]!, pts = ls.flatMap((l) => { const b = l.g.box, r = (l.a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => project(p, l.x + l.s * (x! * c - y! * s), l.y + l.s * (x! * s + y! * c))); });
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const mid = ls[Math.floor(ls.length / 2)]!; let tilt = (mid.a + p.turn) % 360; if (tilt > 180) tilt -= 360; if (tilt < -180) tilt += 360;
  return { box, cap: ls[0]!.s * p.z, tilt, cx: (box[0]! + box[2]!) / 2, cy: (box[1]! + box[3]!) / 2 };
};
const readable = (v: View | undefined, before?: View) => !!v && v.box[0]! > 0 && v.box[2]! < 1080 && v.box[1]! > 100 && v.box[3]! < 1700 && v.cap >= 30 && Math.abs(v.tilt) < 25 && (!before || Math.hypot(v.cx - before.cx, v.cy - before.cy) < 26);
const texts: Record<string, unknown>[] = [], lines: [number, string][] = [], anyAt = new Array<boolean>(N).fill(false);
for (const w of film.words) {
  const vs = Array.from({ length: N }, (_, f) => view(w.id, f)), ok = vs.map((v, f) => readable(v, f ? vs[f - 1] : undefined) && (!f || !vs[f - 1] || Math.abs(Math.log(v!.cap / vs[f - 1]!.cap)) < 0.06));
  const runs: [number, number][] = []; for (let f = 0; f < N; f++) if (ok[f]) { anyAt[f] = true; const l = runs[runs.length - 1]; if (l && l[1] >= f - 2) l[1] = f; else runs.push([f, f]); }
  // a landscape counts as known ground while two thirds of a letter of it are in the picture
  for (let f = 0; f < N; f++) if (!anyAt[f] && vs[f]) for (const l of sc.lettersAt(w.id, f)) { const b = l.g.box, r = (l.a * Math.PI) / 180, q = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => project(poses[f]!, l.x + l.s * (x! * Math.cos(r) - y! * Math.sin(r)), l.y + l.s * (x! * Math.sin(r) + y! * Math.cos(r)))), a = [Math.min(...q.map((v) => v[0])), Math.min(...q.map((v) => v[1]))], c = [Math.max(...q.map((v) => v[0])), Math.max(...q.map((v) => v[1]))], W = c[0]! - a[0]!, H = c[1]! - a[1]!; const ix = Math.max(0, Math.min(1080, c[0]!) - Math.max(0, a[0]!)), iy = Math.max(0, Math.min(1920, c[1]!) - Math.max(0, a[1]!)); if (W * H > 9000 && ix * iy > 0.6 * W * H) { anyAt[f] = true; break; } }
  if (w.set) continue;
  const good = runs.filter((r) => r[1] - r[0] >= 8);
  if (!good.length) { faults.push(`"${w.text}" (${w.id}) can never be read: it must stand whole in the picture, 44 px or more, nearly level and nearly still`); continue; }
  for (const [a, b] of good) {
    let m = a; for (let f = a; f <= b; f++) { const d = (q: number) => Math.hypot(vs[q]!.cx - (vs[q - 1]?.cx ?? 1e9), vs[q]!.cy - (vs[q - 1]?.cy ?? 1e9)) + Math.abs(vs[q]!.cap - (vs[q - 1]?.cap ?? 1e9)); if (d(f) <= d(m)) m = f; }
    const last = vs[Math.round((a + b) / 2)]!, v = vs[m]!, use = b === N - 1 ? vs[N - 1]! : v;
    lines.push([a, `${String(a).padStart(4)} to ${String(b).padStart(4)}  ${w.text}   (${Math.round(last.cap * 1.35)} px)`]);
    if (good.length === 1 || b - a >= 10 + 6 * w.text.split(" ").length) texts.push({ say: w.text, in: a, out: b + 1, size: Math.round(Math.max(v.cap, last.cap) * 1.35), box: use.box.map(Math.round), id: w.id });
  }
  if (!texts.some((t) => t.id === w.id)) { const r = good.sort((p, q) => q[1] - q[0] - p[1] + p[0])[0]!; texts.push({ say: w.text, in: r[0], out: r[1] + 1, size: 60, box: vs[r[1]]!.box.map(Math.round), id: w.id }); }
  if (/\d/.test(w.text)) faults.push(`digit in "${w.text}"`);
}
texts.sort((a, b) => (a.in as number) - (b.in as number));
console.log("When each word can be read:"); lines.sort((a, b) => a[0] - b[0]).forEach((l) => console.log(l[1]));

// speed: what an edge does in the middle and at the rim of the picture
let fast: number[] = [], zoomed: number[] = [];
for (let f = 1; f < N; f++) {
  const k = film.camera.find((q) => q.how === "cut" && q.at === f);
  if (k) continue;
  const a = poses[f - 1]!, b = poses[f]!, mv = [[540, 820], [540, 1500], [540, 300]].map(([x, y]) => { const r = ((-a.turn) * Math.PI) / 180, u = (x! - a.s[0]) / a.z, v = (y! - a.s[1]) / a.z, w = project(b, a.a[0] + u * Math.cos(r) - v * Math.sin(r), a.a[1] + u * Math.sin(r) + v * Math.cos(r)); return Math.hypot(w[0] - x!, w[1] - y!); });
  const z = Math.abs(Math.log(b.z / a.z));
  if (z > Math.log(1.34)) zoomed.push(f); if (Math.min(...mv) > 170 && z < 0.08) fast.push(f);
}
const spans = (v: number[]) => { const o: string[] = []; v.forEach((f, i) => { if (!i || v[i - 1]! < f - 1) o.push(`${f}`); if (v[i + 1] !== f + 1 && o.length && Number(o[o.length - 1]) !== f) o[o.length - 1] += ` to ${f}`; }); return o.join(", "); };
if (fast.length > 2) faults.push(`large edges run more than 170 px a frame at ${spans(fast)}: a longer move, or how "hop"`);
if (zoomed.length > 1) faults.push(`zoom of more than 1.34 a frame at ${spans(zoomed)}: give the move about ${Math.ceil(Math.max(...film.camera.map((k, i) => (i ? Math.abs(Math.log(sc.shot(k.to).z / sc.shot(film.camera[i - 1]!.to).z)) : 0))) * 8)} frames`);
let n0 = -1; for (let f = 0; f <= N; f++) { if (f < N && !anyAt[f]) { if (n0 < 0) n0 = f; } else if (n0 >= 0) { if (f - n0 > 45) faults.push(`lost from ${n0} to ${f}: ${f - n0} frames without a word or a whole letter in the picture, 45 at most`); else if (f - n0 > 30) notes.push(`lost from ${n0} to ${f}: about a second, good once in a film`); n0 = -1; } }

// what is cut in or out must happen where nobody sees it
const grid = (f: number, known = f) => { const p = sc.paint(f, sc.items(f, known), poses[f], known), o: string[] = []; for (let y = 10; y < 1920; y += 20) for (let x = 10; x < 1080; x += 20) o.push(p(x, y)); return o; };
const cuts = new Set<number>(); for (const w of film.words) { if (w.from && w.from > 0) cuts.add(w.from); if (w.until && w.until < N) cuts.add(w.until); } for (const l of film.looks ?? []) if (l.at > 0) cuts.add(l.at); for (const q of film.queues ?? []) { if (q.from && q.from > 0) cuts.add(q.from); if (q.until && q.until < N) cuts.add(q.until); }
for (const f of [...cuts].sort((a, b) => a - b)) {
  if (film.camera.some((k) => k.how === "cut" && k.at === f)) continue;
  const a = grid(f, f - 1), b = grid(f), share = a.filter((c, i) => c !== b[i]).length / a.length;
  if (share > 0.002) faults.push(`something is swapped at ${f} and ${(share * 100).toFixed(1)} percent of the picture jumps: move the frame to where it is outside the picture or under one colour, or let it come with \`come\``);
}
for (const w of film.words) if (w.move?.length) { const users = [...film.words.filter((q) => [q.sit, q.pin?.[1]].some((r) => typeof r === "string" && r.startsWith(w.id + ":"))).map((q) => q.id)]; if (users.length) notes.push(`"${w.id}" moves; ${users.join(", ")} stands where it was before`); }

// rests that are compositions: one colour over all is a wall, not a picture
film.camera.forEach((k, i) => { const a = k.at + sc.lenOf(k), b = film.camera[i + 1]?.at ?? N; if (b - a < 12) return; const g = grid(Math.min(N - 1, a + 2)), n = new Map<string, number>(); g.forEach((c) => n.set(c, (n.get(c) ?? 0) + 1)); const top = Math.max(...n.values()) / g.length; if (top > 0.965) notes.push(`shot "${k.to}" at ${a}: ${(top * 100).toFixed(0)} percent is one colour; let an edge of the giant letter into the picture`); });
const grounds = [[film.look.ground, 0], ...(film.looks ?? []).filter((l) => l.ground).map((l) => [l.ground, l.at])];
const dir = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: N, rest_from: film.rest_from, fx_db: film.fx_db, bed_db: film.bed_db, grounds, texts, bed: film.bed ?? [], sounds: film.sounds ?? [] }, null, 1));
console.log(`wrote reels/${film.id}/film.json`);
done();
