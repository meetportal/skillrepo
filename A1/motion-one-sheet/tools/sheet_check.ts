// bun ../tools/sheet_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks the paper and the words on it, writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Film, P2, Panel, Say, Track, actAt, area, foldAt, inkAt, inkOf, inside, lensAt, modelAt, outlineOf, place3, solve, trackOf } from "../studio/src/v4/kits/one-sheet/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/sheet_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, look = film.look;
const fault: string[] = [], note: string[] = [];
const names = [undefined, ...Object.keys(film.more ?? {})];
const onEdge = (q: P2[], p: P2) => q.some((a, i) => { const b = q[(i + 1) % q.length]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) return false; const u = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l; return u > -0.1 && u < l + 0.1 && Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l < 0.1; });

// 1. the paper: nothing torn, nothing lost, form changed only when flat
for (const name of names) {
  const track: Track = trackOf(film, name), who = name ?? "sheet";
  const whole = Math.abs(area(outlineOf(track.sheet)));
  const solved = Array.from({ length: film.frames }, (_, f) => solve(track, f));
  track.acts.forEach((a, k) => {
    const m = modelAt(track, k), sum = m.facets.reduce((s, q) => s + Math.abs(area(q.poly)), 0);
    if (Math.abs(sum - whole) > whole * 0.001) fault.push(`${who}: form ${a.form} has ${Math.round((100 * sum) / whole)} % of the paper`);
    const pairs = m.facets.flatMap((q, i) => m.facets.slice(i + 1).flatMap((r) => [...q.poly.filter((p) => onEdge(r.poly, p)), ...r.poly.filter((p) => onEdge(q.poly, p))].map((p) => ({ q, r, p }))));
    let torn = -1, gap = 0;
    for (let f = a.at; f < (track.acts[k + 1]?.at ?? film.frames); f++) for (const { q, r, p } of pairs) { const t = solved[f]!.t, x = place3(m, q, t)(p), y = place3(m, r, t)(p), d = Math.hypot(x[0] - y[0], x[1] - y[1], (x[2] - y[2]) * 0.3); if (d > 8 && d > gap) { gap = d; if (torn < 0) torn = f; } }
    if (torn >= 0) fault.push(`${who}: the sheet tears from frame ${torn} (${Math.round(gap)} px) in ${a.form}: a fold moves before an earlier one is finished; open them in the other order or move both in one move`);
    if (k) { const open = solved[a.at - 1]!; open.t.forEach((v, i) => { if (v > 0.06) fault.push(`${who}: form changes at ${a.at}, but ${open.model.folds[i]!.name} is still ${Math.round(v * 100)} % closed`); }); }
  });
  for (const m of track.moves) { const k = actAt(track, m.at), folds = modelAt(track, k).folds.map((q) => q.name); for (const n of [m.fold].flat()) if (!folds.includes(n)) fault.push(`${who}: move at ${m.at} names "${n}", the form ${track.acts[k]!.form} has ${folds.join(", ")}`); }
  for (const m of track.moves) {
    if (m.curve === "cut" || Math.abs(foldAt(track, m.at + (m.len ?? 16), [m.fold].flat()[0]!) - foldAt(track, m.at - 1, [m.fold].flat()[0]!)) < 0.12) continue;
    if (!film.sounds.some((s) => s.f >= m.at - 2 && s.f <= m.at + (m.len ?? 16) + 3)) note.push(`${who}: the fold at ${m.at} has no sound`);
  }
}
for (const [n, t] of Object.entries(film.more ?? {})) for (const k of ["says", "marks"]) if (k in t) fault.push(`${k} inside more.${n} are not drawn: put them into the film's own ${k} with within: "${n}"`);
// prints that lie beside the paper, line distances given in pixels
for (const p of [...film.says, ...(film.marks ?? [])]) {
  try { inkOf(film, p); } catch (e) { fault.push((e as Error).message + ". With `side: \"back\"` x runs over the whole flat width"); }
  if ("say" in p && (p.lead ?? 1) > 4) fault.push(`"${p.say}": lead is a multiple of the size (1.1), not pixels`);
}
if (fault.some((q) => q.startsWith("no paper"))) { console.log(fault.map((q) => "FAULT " + q).join("\n")); process.exit(1); }
// 2. the words: when can they really be read
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const texts: Record<string, unknown>[] = [];
const cache = new Map<string, ReturnType<typeof solve>>();
const at = (name: string | undefined, f: number) => { const k = `${name}|${f}`; if (!cache.has(k)) cache.set(k, solve(trackOf(film, name), f)); return cache.get(k)!; };
const samples = (s: Say) => inkOf(film, s).glyphs!.flatMap(({ box: [a, b, c, d] }) => [[a, b], [c, b], [a, d], [c, d], [(a + c) / 2, (b + d) / 2]].map(([x, y]): P2 => [x! * 0.98 + ((a + c) / 2) * 0.02, y! * 0.98 + ((b + d) / 2) * 0.02]));
for (const s of film.says) {
  const ink = inkOf(film, s), pts = samples(s), col = s.color ? (s.color.startsWith("#") ? s.color : (look as never as Record<string, string>)[s.color] ?? look.ink) : ink.side === "front" ? look.ink : look.onBack ?? look.paper;
  const c = ratio(col, s.on ?? (ink.side === "front" ? look.paper : look.back));
  if (!s.set && c < 4.5) fault.push(`"${s.say}" has a contrast of ${c.toFixed(1)}, needs 4.5`);
  const runs: { a: number; b: number; box: number[]; size: number }[] = [];
  let best = 0;
  for (let f = 0; f < film.frames; f++) {
    const show = trackOf(film, s.within).show;
    if (inkAt(s, f) < 0.95 || (show && (f < show[0] || f >= show[1]))) continue;
    const v = at(s.within, f), order = v.layers.flatMap((l) => ("panel" in l ? [l.panel] : [])), home = (p: P2) => order.find((q: Panel) => inside(q.q.poly, p));
    const [lx, ly, z] = lensAt(film, f), scr: P2[] = [];
    let seen = 0, flat = 1;
    for (const p of pts) {
      const h = home(p); if (!h) continue;
      const w = h.at(p); scr.push([540 + (w[0] - lx) * z, 820 + (w[1] - ly) * z]);
      if ((h.back ? "back" : "front") !== ink.side) continue;
      flat = Math.min(flat, Math.abs(area(h.poly) / area(h.q.poly)) / (v.pose.s * v.pose.s));
      if (!order.slice(order.indexOf(h) + 1).some((q) => inside(q.poly, w))) seen++;
    }
    const share = seen / pts.length;
    best = Math.max(best, share);
    if (share < 0.97 || flat < 0.86) continue;
    const xs = scr.map((p) => p[0]), ys = scr.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round);
    if (!s.set && (box[0]! < 0 || box[2]! > 1080 || box[1]! < 0 || box[3]! > 1920)) continue; // cropped by the camera or on its way: not readable
    const last = runs[runs.length - 1], size = Math.round(s.size * v.pose.s * z);
    if (last && last.b === f - 1) { last.b = f; const free = (q: number[]) => Math.min(q[0]! - 70, 1010 - q[2]!, q[1]! - 270, 1300 - q[3]!); if (free(box) > Math.min(0, free(last.box))) last.box = box; last.size = Math.max(last.size, size); } else runs.push({ a: f, b: f, box, size });
  }
  if (!s.set) {
    if (!runs.some((r) => r.b - r.a > 5)) fault.push(`"${s.say}" can never be read whole (at best ${Math.round(best * 100)} % of it)`);
    trackOf(film, s.within).acts.forEach((a, k) => { const track = trackOf(film, s.within), model = modelAt(track, k); const hit = ink.glyphs!.some((g) => { const [x0, y0, x1, y1] = g.box, cs: P2[] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; return new Set(cs.map((p) => model.facets.findIndex((q) => inside(q.poly, p)))).size > 1; }); if (hit && runs.some((r) => r.b >= a.at && r.a < (track.acts[k + 1]?.at ?? film.frames))) (k || s.over ? note : fault).push(`"${s.say}" lies across a crease of ${a.form}`); });
  }
  // passing by again (the sheet folds up, the camera comes back) counts only if the words were never read before
  const need = 10 + 6 * s.say.split(/\s+/).length, firstRead = runs.findIndex((r) => r.b - r.a + 1 >= need);
  for (const [i, r] of runs.entries()) if (r.b - r.a > 5 && !(firstRead >= 0 && i !== firstRead && r.b - r.a + 1 < need)) texts.push({ say: s.say.replace(/\n/g, " "), in: r.a, out: r.b + 1, box: r.box, size: r.size, ...(s.set ? { set: true } : {}), ...(s.last !== undefined && s.last >= r.a && s.last <= r.b ? { last: s.last } : {}) });
  if (s.how === "stamp" && !film.sounds.some((q) => Math.abs(q.f - s.in!) <= 2)) fault.push(`the stamp "${s.say}" at ${s.in} has no sound`);
}
for (const s of film.sounds) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
texts.sort((a, b) => (a.in as number) - (b.in as number));
const out = path.resolve(import.meta.dir, "../reels", film.id);
mkdirSync(out, { recursive: true });
const { id, frames, rest_from, grounds, bed, sounds } = film;
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds, texts: texts.filter((t) => !t.set), bed, sounds, ...("fx_db" in film ? { fx_db: film.fx_db } : {}), ...("bed_db" in film ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log("when each word can be read:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}${t.set ? "  (set)" : ""}`);
console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean");
process.exit(fault.length ? 1 : 0);
