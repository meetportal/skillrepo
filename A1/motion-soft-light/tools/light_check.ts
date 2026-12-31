/** Check a motion-soft-light film from its data and write its film.json.
 *
 *   cd studio && bun ../tools/light_check.ts src/v4/reel<NN>/film.ts [--starter]
 *
 * Measured from the light that really falls on every letter, without a render: contrast of the words against the wall, how bright they are for a phone in
 * daylight, safe area, words on each other, a lamp in front of a word, strobing, more than one source, switches without a sound. Writes reels/<id>/film.json
 * for flow_check.py (reading time, digits, rests) and flow_sound.py. `dim: true` on a word leaves out the contrast, `loose: true` the safe area. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dir, ".."), kit = path.join(root, "studio/src/v4/kits/soft-light");
const file = path.resolve(process.argv[2]!), starter = process.argv.includes("--starter");
const K = await import(path.join(kit, "film.ts")), L = await import(path.join(kit, "light.ts"));
const { film } = await import(file);
const bad: string[] = [], note: string[] = [];
const first = (w: any) => (Array.isArray(w.in) ? w.in[0] : w.in), name = (w: any) => `"${w.say.replaceAll("\n", " / ").replaceAll("ı", "i")}"`;
const screen = (b: number[], f: number) => { const l = K.lensAt(film, f); return [540 + (b[0]! - l.x) * l.zoom, 960 + (b[1]! - l.y) * l.zoom, 540 + (b[2]! - l.x) * l.zoom, 960 + (b[3]! - l.y) * l.zoom].map(Math.round); };
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const texts = film.words.map((w: any) => {
  const a = Math.max(0, first(w)), z = Math.min(w.out, film.frames), as = w.as ?? "raised";
  if (z <= a) { bad.push(`${name(w)} is never on screen`); return null; }
  if ((as === "cast" || as === "shade") && !film.lights.some((l: any) => l.name === w.by)) bad.push(`${name(w)}: "by" names no light`);
  // how well every letter is seen, frame by frame
  const read = (f: number) => { const part = K.withinOf(film, w, f); return K.place(film, w, f).filter((l: any) => !w.hide?.includes(l.i) && !/[.,'’]/.test(l.ch)).map((l: any) => {
    const x = (l.x0 + l.x1) / 2, y = (l.y0 + l.y1) / 2, s = K.showOf(w, l, f, film.frames), wall = K.luxAt(film, f, x, y, "wall");
    let on = as === "ink" ? K.luxAt(film, f, x, y, w.color ?? "ink") : K.luxAt(film, f, x, y, w.color ?? "face");
    if (as === "cast") {
      // the light has the shape of the word: round it there is only what the other lights and the room give
      const q = K.lightAt(film, f, w.by), r = K.roomAt(film, f), e = L.lit(q)(x, y) * q.p, all = K.lightOn(film, f, x, y).map((v: number, c: number) => Math.max(0, v - e * q.rgb[c] * r.eye));
      const lum = (extra: number) => [0.2126, 0.7152, 0.0722].reduce((n, k, c) => n + k * L.tone((all[c] + 2.6 * extra * q.p * q.rgb[c] * r.eye) * r.wall[c]), 0);
      return { c: s.v < 0.9 || s.blur > w.size * 0.05 ? 1 : ratio(lum(1), lum(0)), on: lum(1) };
    }
    if (as === "shade") { const q = K.lightAt(film, f, w.by), e = L.lit(q)(x, y) * q.p; const all = K.lightOn(film, f, x, y)[1] / K.roomAt(film, f).eye; on = wall * Math.max(0.03, 1 - (e * 0.94 * q.rgb[1]) / Math.max(all, 0.001)); }
    return { c: s.v < 0.9 || s.blur > w.size * 0.05 || (part && part(x, y) < 0.7) ? 1 : ratio(on, wall), on: Math.max(on, wall) };
  }).sort((p: any, q: any) => p.c - q.c); };
  let good = 0, run = 0, best = 0;
  const big = w.size * K.lensAt(film, z - 1).zoom >= 90, need = big ? 3 : 4.5;
  for (let f = a; f < z; f++) { const r = read(f), k = r[Math.floor(r.length * 0.12)]!, ok = k.c >= need && k.on > 0.12; best = Math.max(best, k.c); run = ok ? run + 1 : 0; good = Math.max(good, run); }
  const words = w.say.split(/\s+/).length, want = Array.isArray(w.in) ? 8 : 10 + 4 * words;
  if (!w.dim && good < want) bad.push(`${name(w)} is well lit for ${good} frames in a row, needs ${want} (best contrast of its weakest letters ${best.toFixed(1)}, wanted ${need}): more light on it, a darker wall, a paler face, or give the light time`);
  // Readable in the light that is left in the room, but no lamp ever finds it: mostly a lamp that stands wrong
  const c0 = K.boxOf(K.place(film, w, a)), cx = (c0[0] + c0[2]) / 2, cy = (c0[1] + c0[3]) / 2; let best0 = 0, burn = 0;
  for (let f = a; f < z; f += 3) { let sum = 0; for (const s of K.statesAt(film, f)) if (s.p > 0.2) { burn++; sum += L.lit(s)(cx, cy) * s.p; } best0 = Math.max(best0, sum); }
  if (as !== "cast" && burn > 4 && best0 < 0.14) note.push(`no lamp reaches ${name(w)}: it is only seen in the light of the room`);
  const m = Math.max(a, z - 8), box = screen(K.boxOf(K.place(film, w, m)), m);
  if (!w.loose && (box[0]! < 70 || box[2]! > 1010 || box[1]! < 270 || box[3]! > 1300)) bad.push(`${name(w)} leaves the safe area (x 70 to 1010, y 270 to 1300): ${box.join(" ")}`);
  return { say: w.say.replaceAll("\n", " ").replaceAll("ı", "i"), in: a, out: w.out >= film.frames ? film.frames : w.out, size: Math.round(w.size * K.lensAt(film, m).zoom), box, ...(w.last !== undefined ? { last: w.last } : Array.isArray(w.in) ? { last: w.in[w.in.length - 1] } : {}), ...(w.loose ? { set: true } : {}), lit: good, contrast: +best.toFixed(1) };
});
film.words.forEach((w: any, i: number) => film.words.slice(i + 1).forEach((v: any) => {
  for (let f = Math.max(first(w), first(v)) + 3; f < Math.min(w.out, v.out, film.frames) - 4; f += 2) {
    const p = K.boxOf(K.place(film, w, f).filter((l: any) => !w.hide?.includes(l.i))), q = K.boxOf(K.place(film, v, f).filter((l: any) => !v.hide?.includes(l.i)));
    if (Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > 4 && Math.min(p[3], q[3]) - Math.max(p[1], q[1]) > 4) { bad.push(`${name(w)} and ${name(v)} lie on each other at frame ${f}`); return; }
  }
}));
// A lamp that hides a letter for longer than it takes to pass
film.words.forEach((w: any) => { let hid = 0, at = 0; for (let f = Math.max(0, first(w)); f < Math.min(w.out, film.frames); f++) {
  const ls = K.place(film, w, f).filter((l: any) => !w.hide?.includes(l.i));
  const hit = film.lights.some((l: any) => { if (l.kind !== "disc" || l.seen === false || !L.here(l, f)) return false; const s = L.stateOf(l, f); if (!l.cord && s.heat < 0.02) return false; return ls.some((g: any) => { const dx = Math.max(g.x0 - s.x, 0, s.x - g.x1), dy = Math.max(g.y0 - s.y, 0, s.y - g.y1); return Math.hypot(dx, dy) < s.r * 0.7; }); });
  if (hit) { hid++; at = f; } } if (hid > 14) bad.push(`a lamp stands in front of ${name(w)} for ${hid} frames, last at ${at}`); });
// Brightness of the whole wall, for strobing
const grid = [[180, 300], [540, 300], [900, 300], [180, 820], [540, 820], [900, 820], [180, 1400], [540, 1400], [900, 1400]];
const mean = Array.from({ length: film.frames }, (_, f) => grid.reduce((s, [x, y]) => s + Math.pow(K.luxAt(film, f, x!, y!), 1 / 2.2), 0) / grid.length);
mean.forEach((v, f) => { if (!Number.isFinite(v)) bad.push(`no light can be computed at frame ${f}: a value is missing or not a number`); });
for (let f = 1; f + 1 < mean.length; f++) if (Math.abs(mean[f]! - mean[f - 1]!) > 0.08 && Math.abs(mean[f]! - mean[f + 1]!) > 0.08 && Math.abs(mean[f + 1]! - mean[f - 1]!) < 0.03) bad.push(`the light jumps for one frame at ${f}`);
const turns: number[] = []; for (let f = 0; f + 5 < mean.length; f++) if (Math.abs(mean[f + 5]! - mean[f]!) > 0.13) { turns.push(f + 2); f += 9; }
turns.forEach((t, i) => { if (turns[i + 2] !== undefined && turns[i + 2]! - t < 30) bad.push(`three strong changes of light between ${t} and ${turns[i + 2]}`); });
if (film.lights.reduce((n: number, l: any) => n + l.power.filter((p: any) => p.how === "flicker").length, 0) > 1) bad.push("more than one flicker in the film");
const kinds = Array.from({ length: film.frames }, (_, f) => new Set(film.lights.filter((l: any) => L.stateOf(l, f).p > 0.08).map((l: any) => l.kind)).size), two = kinds.filter((k) => k > 1).length;
if (two > 24) note.push(`two kinds of light burn at once for ${two} frames: one source is the rule`);
film.lights.forEach((l: any) => l.power.forEach((p: any) => { if (p.at > 0 && p.at < film.frames && ["cut", "led", "trip", "flicker"].includes(p.how) && !film.sounds.some((s: any) => Math.abs(s.f - p.at) <= 2)) bad.push(`the switch of "${l.name}" at ${p.at} has no sound`); }));
const order = (name: string, keys: any[] = []) => keys.forEach((k, i) => { if (i && k.at < keys[i - 1].at) bad.push(`${name}: the key at ${k.at} stands after the one at ${keys[i - 1].at}; keys must be in order of time`); });
order("room", film.room); order("lens", film.lens);
film.lights.forEach((l: any) => { order(`light "${l.name}"`, l.keys); order(`power of "${l.name}"`, l.power); });
film.words.forEach((w: any) => { order(`focus of ${name(w)}`, w.focus); order(`moves of ${name(w)}`, w.moves); });
film.sounds.forEach((s: any) => { if (!Number.isInteger(s.f) || s.f < 0 || s.f >= film.frames) bad.push(`sound ${s.s} on frame ${s.f}`); });
const early = Array.from({ length: 12 }, (_, f) => film.lights.reduce((d: number, l: any) => { const p = L.stateOf(l, f), q = L.stateOf(l, f + 1); return d + (p.p + q.p > 0.02 ? Math.abs(p.x - q.x) + Math.abs(p.y - q.y) + 60 * Math.abs(p.p - q.p) + Math.abs(p.cover - q.cover) * 20 + Math.abs(p.dir - q.dir) * 4 : 0); }, 0));
if (Math.max(...early) < 0.4 && !film.words.some((w: any) => first(w) > 0 && first(w) < 10)) note.push("no light moves in the first 12 frames: the film must start with a movement");
if (starter) note.push("starter: no film.json written");
else {
  const out = path.join(root, "reels", film.id); mkdirSync(out, { recursive: true });
  const { frames, rest_from, grounds, bed, sounds, fx_db, bed_db } = film;
  writeFileSync(path.join(out, "film.json"), JSON.stringify({ frames, rest_from, texts: texts.filter(Boolean), grounds, bed, sounds, fx_db, bed_db }, null, 1) + "\n");
}
console.log("strong changes of light at", turns.join(" ") || "none", " darkest", Math.min(...mean).toFixed(2), " brightest", Math.max(...mean).toFixed(2));
texts.filter(Boolean).forEach((t: any) => console.log(`${String(t.in).padStart(4)} to ${String(t.out).padEnd(4)} ${String(t.size).padStart(4)} px  lit ${String(t.lit).padStart(3)}  contrast ${String(t.contrast).padEnd(5)} ${t.box.join(" ").padEnd(22)} ${t.say}`));
console.log([...note.map((n) => "NOTE " + n), ...bad.map((b) => "FAULT " + b)].join("\n") || "clean");
process.exit(bad.length ? 1 : 0);
