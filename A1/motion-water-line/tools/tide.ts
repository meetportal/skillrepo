// Reads a film.ts, works out the water, says what happens when, finds what is wrong and writes reels/<id>/film.json for sound and checks.
//   cd studio && bun ../tools/tide.ts src/v4/reel<NN>/film.ts
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { colorOf, groundAt, lensAt, screenOf } from "../studio/src/v4/kits/water-line/index";
import { Film, faultsOf, shapeOf } from "../studio/src/v4/kits/water-line/film";
import { surfaceY, tideOf } from "../studio/src/v4/kits/water-line/sim";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/tide.ts <film.ts>"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film;
const bad: string[] = [], note: string[] = [];
const stop = faultsOf(film);
if (stop.length) { console.log(stop.map((s) => "FAULT " + s).join("\n")); process.exit(1); }
const t = tideOf(film), N = film.frames, L = film.look, r1 = (v: number) => Math.round(v * 10) / 10;
t.notes.forEach((n) => (n.startsWith("FAULT") ? bad.push(n.slice(6)) : note.push(n)));

const lum = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const con = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// levels
console.log("levels (share of the vessel, 1 is the rim)");
for (const v of film.vessels ?? []) {
  const w = t.water[v.id]!, line: string[] = [];
  let moving = false;
  for (let f = 1; f < N; f++) { const m = Math.abs(w[f]!.share - w[f - 1]!.share) > 0.0006; if (m !== moving) { line.push(`${m ? "moves" : "stands"} at ${f}: ${w[f]!.share.toFixed(2)}`); moving = m; } }
  console.log(`  ${v.id.padEnd(10)} ${w[0]!.share.toFixed(2)} at 0${line.length ? "; " : ""}${line.slice(0, 14).join("; ")}; ${w[N - 1]!.share.toFixed(2)} at the end`);
  const over = w.findIndex((s) => s.ql + s.qr > 0), out = w.findLastIndex((s) => s.ql + s.qr > 1);
  if (over >= 0) console.log(`  ${" ".repeat(10)} runs over from ${over} to ${out}`);
  if (v.form === "frame") {
    let was = false;
    for (let f = 0; f < N; f++) {
      const q = lensAt(film, f), top = 820 + (Math.max(surfaceY(w[f]!, 0), surfaceY(w[f]!, 540), surfaceY(w[f]!, 1080)) - q[1]) * q[2], full = top < 0 && f >= (v.in ?? 0) && f < (v.out ?? 1e9);
      if (full !== was) { console.log(`  ${" ".repeat(10)} ${full ? "covers the whole picture from" : "no longer covers it from"} ${f}`); was = full; }
    }
  }
}
// lines that must not be crossed
for (const m of film.marks ?? []) {
  const v = film.vessels!.find((q) => q.id === m.in)!, w = t.water[m.in]!;
  let most = -1e9, when = 0;
  for (let f = Math.max(0, m.at ?? 0); f < Math.min(N, m.out ?? N); f++) { const s = w[f]!; if (s.share < 0.001) continue; const y = s.y - m.level * (v.h ?? 1920); for (let i = 0; i <= 8; i++) { const d = y - surfaceY(s, s.x0 + ((s.x1 - s.x0) * i) / 8); if (d > most) { most = d; when = f; } } }
  const gap = -most - (m.weight ?? L.line ?? 9) / 2;
  if (most > -1e8) console.log(`line in "${m.in}" at ${m.level}: the surface comes nearest at ${when}, ${gap >= 0 ? `${r1(gap)} px under it` : `${r1(-gap)} px over it`}`);
  if (m.never && gap < 2) bad.push(`the surface of "${m.in}" touches its line at ${when} (${r1(-gap + 2)} px too high): lower the level, a narrower stream, or calm: 2`);
}
// what touches what
if (t.hits.length) console.log("what happens when");
for (const h of t.hits) console.log(`  ${String(r1(h.f)).padStart(6)}  ${{ drop: "drop lands", word: "word goes in", over: "goes over the rim", pour: "stream meets the surface", floor: "stands on the ground" }[h.kind]}  ${h.kind === "word" || h.kind === "floor" ? `"${h.id.replace("\n", " ")}"` : ""} ${h.into ?? h.id}`);

// where a word stands while it is read: its longest time without a move of more than 3 px a frame
const restOf = (q: number[][]) => {
  let a = 0, run: [number, number] = [0, 0];
  q.forEach((b, i) => { if (i && b.some((v, k) => Math.abs(v - q[i - 1]![k]!) > 3)) a = i; if (i - a > run[1] - run[0]) run = [a, i]; });
  const r = q.slice(run[0], run[1] + 1), at = (k: number, big: boolean) => { const v = r.map((b) => b[k]!).sort((x, y) => x - y); return v[Math.floor(v.length * (big ? 0.9 : 0.1))]!; };
  return [at(0, false), at(1, false), at(2, true), at(3, true)];
};
// what can be read when: dry and seen, or wet and seen
const texts: Record<string, unknown>[] = [];
console.log("what can be read when");
(film.words ?? []).forEach((w, i) => {
  const s = shapeOf(film, w), dry = colorOf(film, w.color, L.ink), wet = colorOf(film, w.wet, L.wet), vs = (film.vessels ?? []).filter((v) => !w.water || v.id === w.water);
  let best: [number, number] = [0, -1], from = -1, box: number[][] = [], low = 1e9, bx: number[] = [0, 0, 0, 0];
  const last = Math.max(...(w.beats ?? [w.in ?? 0])), a = last + (last > 0 && (w.arrive ?? "fill") === "fill" ? Math.round((w.len ?? 10) * 0.6) : 0), z = Math.min(N, w.out ?? N);
  for (let f = Math.max(0, a); f <= z; f++) {
    let ok = false;
    if (f < z) {
      const ps = t.pieces[i]![f]!, ground = groundAt(film, f);
      let seen = 0, n = 0, c = 1e9;
      const cs: [number, number][] = [];
      const pts = s.letters.flatMap((g, k) => { const q = ps.length > 1 ? ps[k]! : ps[0]!, rad = (q[2] * Math.PI) / 180, mx = ps.length > 1 ? 0 : (g.x0 + g.x1) / 2, row = (g.line - (w.say.split("\n").length - 1)) * (w.lead ?? 0.92) * s.size, cap = s.cap - (w.say.split("\n").length - 1) * (w.lead ?? 0.92) * s.size; return [0.15, 0.5, 0.85].map((h) => { const y = row - h * cap; cs.push([0, 0]); return [q[0] + mx * Math.cos(rad) - y * Math.sin(rad), q[1] + mx * Math.sin(rad) + y * Math.cos(rad)] as [number, number]; }); });
      for (const [x, y] of pts) {
        const under = vs.filter((v) => f >= (v.in ?? -1e9) && f < (v.out ?? 1e9)).filter((v) => { const u = t.water[v.id]![f]!; return u.share > 0.0005 && (v.form === "frame" || (x > u.x0 && x < u.x1 && y < u.y)) && y > surfaceY(u, x); }).pop();
        const hidden = w.water ? (film.vessels ?? []).some((v) => v.id !== w.water && f >= (v.in ?? -1e9) && f < (v.out ?? 1e9) && v.form === "frame" && t.water[v.id]![f]!.share > 0.0005 && y > surfaceY(t.water[v.id]![f]!, x) && !w.over) : false;
        const k = w.over ? con(dry, under ? colorOf(film, under.color, L.water) : ground) : hidden ? 1 : under ? con(wet, colorOf(film, under.color, L.water)) : con(dry, ground);
        n++; if (k > 1.6) { seen++; c = Math.min(c, k); }
      }
      const xs = ps.length > 1 ? [ps[0]![0] - 20 + 0, ps[ps.length - 1]![0]] : [ps[0]![0] + s.x0, ps[0]![0] + s.x1], x0 = ps.length > 1 ? ps[0]![0] - (s.letters[0]!.x1 - s.letters[0]!.x0) / 2 : xs[0]!, x1 = ps.length > 1 ? ps[ps.length - 1]![0] + (s.letters[s.letters.length - 1]!.x1 - s.letters[s.letters.length - 1]!.x0) / 2 : xs[1]!;
      const ys = ps.map((q) => q[1]), A = screenOf(film, f, x0, Math.min(...ys) + s.top), B = screenOf(film, f, x1, Math.max(...ys) + s.bottom), on = A[0] > -20 && B[0] < 1100 && A[1] > -20 && B[1] < 1940, flat = ps.length > 1 || Math.abs(ps[0]![2]) < 16;
      ok = seen / n > 0.9 && on && flat;
      if (ok) { if (from < 0) { from = f; box = []; } box.push([A[0], A[1], B[0], B[1]]); low = Math.min(low, c); }
    }
    if (!ok && from >= 0) { if (f - from > best[1] - best[0]) { best = [from, f]; bx = restOf(box); } from = -1; }
  }
  const say = w.say.replace(/\n/g, " ");
  if (best[1] <= best[0]) { if (!w.set) bad.push(`"${say}" can never be read whole: it is under the liquid in its colour, off the picture, or too short`); else console.log(`  never whole  "${say}" (set)`); return; }
  const z2 = lensAt(film, (best[0] + best[1]) >> 1)[2];
  console.log(`  ${String(best[0]).padStart(4)} to ${String(best[1]).padStart(4)}  "${say}"  ${Math.round(s.size * z2)} px${w.set ? "  (set)" : ""}`);
  if (low < (s.size * z2 < 110 ? 4 : 2.9)) (w.set ? note : bad).push(`"${say}" has a contrast of ${low.toFixed(1)} at its weakest, needs ${s.size * z2 < 110 ? "4 (small type)" : "2.9"}`);
  texts.push({ say, in: best[0], out: best[1], size: Math.round(s.size * z2), box: bx.map(Math.round), ...(w.set ? { set: true } : {}), ...(w.beats ? { last: last } : {}) });
});
texts.sort((a, b) => (a.in as number) - (b.in as number));

// sound out of the water itself
const sounds = [...(film.sounds ?? [])], scale = film.notes ?? ["D3", "A3", "D4", "F4", "A4"], hdb = film.hits_db ?? 0, pan = (x: number, f: number) => r1(Math.max(-0.5, Math.min(0.5, (screenOf(film, f, x, 0)[0] - 540) / 1000)));
const fdb = film.flow_db === undefined ? -25 : film.flow_db;
// what happens outside the picture is not heard
const inPicture = (h: (typeof t.hits)[number]) => { const f = Math.round(h.f), i = (film.words ?? []).findIndex((w) => w.say === h.id), y = h.kind === "word" || h.kind === "floor" ? t.pieces[i]![f]![0]![1] : h.into ? t.water[h.into]![f]!.level : 800, p = screenOf(film, f, h.x, y); return p[0] > -100 && p[0] < 1180 && p[1] > -60 && p[1] < 2040; };
const hitsAll = t.hits.filter((h) => h.f >= 0 && h.f < N && inPicture(h));
hitsAll.forEach((h, i) => {
  const f = Math.round(h.f);
  if (h.kind === "drop") { const d = film.drops![+h.id.slice(4)]!; if (d.sound === false) return; sounds.push({ f, s: h.into ? "drip" : "tap", note: scale[Math.min(scale.length - 1, Math.max(0, scale.length - 1 - Math.floor((d.r ?? 14) / 12)))], db: -19 + hdb, pan: pan(h.x, f) }); }
  if (h.kind === "word" || h.kind === "floor") { const w = film.words!.find((q) => q.say === h.id)!; if (w.sound === false || hitsAll.findIndex((q) => q.kind === h.kind && q.id === h.id && Math.abs(q.f - h.f) < 8) < i) return; sounds.push({ f, s: h.kind === "word" ? "plop" : "thud", note: scale[0], db: Math.max(-30, Math.min(-16, -32 + Math.sqrt(h.v) * 1.6)) + hdb - (h.kind === "floor" ? 8 : 0), pan: pan(h.x, f) }); }
});
if (fdb !== false) for (const v of film.vessels ?? []) {
  // pitch: the air that is left above the liquid, as in a real glass. amp: how much runs.
  const w = t.water[v.id]!, rate = w.map((s, f) => (f ? Math.abs(s.volume - w[f - 1]!.volume) + s.ql + s.qr : 0)), size = v.form === "frame" ? 0 : Math.min(1, (v.h ?? 800) / 1000), silent = film.pours?.some((p) => p.into === v.id && p.sound === false);
  if (silent) continue;
  let f = 0;
  while (f < N) {
    if (rate[f]! < 60) { f++; continue; }
    let e = f; while (e < N && (rate[e]! >= 60 || rate.slice(e, e + 6).some((q) => q >= 60))) e++;
    if (e - f > 5 && f < (v.out ?? 1e9)) {
      const sink = w[Math.min(N - 1, e - 1)]!.share < w[f]!.share, most = Math.max(...rate.slice(f, e)), vis = (q: number) => q < (v.out ?? 1e9) && q >= (v.in ?? 0);
      sounds.push({ f, s: v.form === "frame" ? (sink ? "drain" : "flood") : sink ? "drain" : "pour", db: fdb + (v.form === "frame" ? 2 : 0) + Math.max(-14, Math.min(3, 7 * Math.log10(most / 4000))), pan: pan(w[f]!.x, f), pitch: w.slice(f, e).map((s) => r1((v.form === "frame" ? 40 : 52 + 8 * (1 - size)) + 17 * Math.min(1, s.share))), amp: rate.slice(f, e).map((q, i) => r1(vis(f + i) ? Math.sqrt(q / most) * 10 : 0) / 10) });
    }
    f = e + 1;
  }
}
sounds.sort((a, b) => a.f - b.f);
if (N - film.rest_from < 0) bad.push(`rest_from ${film.rest_from} lies behind the end (${N})`);
const seenGrounds = (film.grounds?.length ? film.grounds : [["ground", 0]]).map(([c, f]) => [colorOf(film, c as string, L.ground), f]);
const dir = path.resolve(import.meta.dir, "..", "reels", film.id);
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: N, fx_db: film.fx_db, bed_db: film.bed_db, grounds: seenGrounds, texts, bed: film.bed ?? [], sounds, rest_from: film.rest_from }) + "\n");
console.log([...note.map((n) => "NOTE " + n), ...bad.map((b) => "FAULT " + b)].join("\n") || "clean");
console.log(`wrote reels/${film.id}/film.json`);
process.exit(bad.length ? 1 : 0);
