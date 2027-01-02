/** Check a motion-soft-orb film from its data and write its film.json.
 *
 *   cd studio && bun ../tools/orb_check.ts src/v4/reel<NN>/film.ts [--starter]
 *
 * Without a render: names and values, contrast of every letter against what is really behind it (ground, light, orb), safe area, words on each other,
 * words under an orb, strobing, pulses that are too quick, jumps, a start and an end that stand still, beats without a sound. Writes reels/<id>/film.json for
 * flow_check.py and flow_sound.py. `dim: true` on a word leaves out the contrast, `loose: true` the safe area. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dir, ".."), kit = path.join(root, "studio/src/v4/kits/soft-orb");
if (!process.argv[2]) { console.error("usage: bun ../tools/orb_check.ts src/v4/reel<NN>/film.ts [--starter]"); process.exit(2); }
const K = await import(path.join(kit, "film.ts")), { linear } = await import(path.join(kit, "ease.ts"));
const { film } = await import(path.resolve(process.argv[2])), starter = process.argv.includes("--starter");
const bad: string[] = K.faultsOf(film), note: string[] = [];
const done = () => { console.log([...note.map((n) => "NOTE " + n), ...bad.map((b) => "FAULT " + b)].join("\n") || "clean"); process.exit(bad.length ? 1 : 0); };
if (bad.length) { console.log("The data must be right before anything can be measured:"); done(); }
const N = film.frames, lum = (c: number[]) => 0.2126 * Math.min(1, c[0]!) + 0.7152 * Math.min(1, c[1]!) + 0.0722 * Math.min(1, c[2]!);
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), name = (w: any) => `"${w.say.replaceAll("\n", " / ").replaceAll("ı", "i")}"`;
const seen: any[] = [], look = (f: number) => (seen[f] ??= K.seenAt(film, f));
/** contrast of the weakest letters; a letter under an orb counts as 1 */
const read = (w: any, ls: any[], f: number) => {
  const s = look(f), c = ls.filter((q) => !/[.,'’\-]/.test(q.l.ch)).map((q) => {
    if (q.v < 0.85 || q.blur > w.size * 0.03) return 1;
    const b = K.shownBox(q); let worst = 99;
    for (const [u, v] of [[0.5, 0.5], [0.15, 0.3], [0.85, 0.7]]) {
      const p = s(b.x0 + (b.x1 - b.x0) * u!, b.y0 + (b.y1 - b.y0) * v!); if (w.behind && p.cover > 0.5) { worst = Math.min(worst, 1); continue; }
      let ink = lum(w.color ? linear(w.color) : p.type); if (w.onOrb) ink = ink * (1 - p.cover) + lum(linear(w.onOrb)) * p.cover;
      if (w.as === "lit") { const k = K.litShare(p.lit); ink = p.lum * (1 - k) + ink * k; }
      worst = Math.min(worst, ratio(ink, p.lum));
    }
    return worst;
  }).sort((a, b) => a - b);
  return c.length ? c[Math.floor(c.length * 0.12)]! : 99;
};
const boxes = new Map<any, (number[] | null)[]>(), texts: any[] = [];
for (const w of film.words) {
  const ins = [w.in].flat(), a = Math.max(0, ins[0]!), last = ins[ins.length - 1]!, z = Math.min(w.out, N), list: (number[] | null)[] = []; boxes.set(w, list);
  if (z <= a) { bad.push(`${name(w)} is never on screen`); continue; }
  let run = 0, good = 0, best = 0, weak = 0; const big = w.size >= 90, need = big ? 3 : 4.5, rest: number[][] = [];
  for (let f = a; f < z; f++) {
    const ls = K.showWord(film, w, f).filter((q: any) => q.v > 0.5); if (!ls.length) { list[f] = null; run = 0; continue; }
    const b = K.boxOf(ls.map(K.shownBox)); list[f] = b; if (f >= Math.min(last + 14, z - 9) && f < z - (w.out >= N ? 0 : 12)) rest.push(b);
    if (ls.length < w.say.replace(/\s/g, "").length - (w.hide?.length ?? 0)) { if (f > last + 20) run = 0; continue; }
    const c = read(w, ls, f); best = Math.max(best, c); if (c >= need) { run++; good = Math.max(good, run); } else { run = 0; if (f > last + 16 && f < z - 12) weak = Math.max(weak, f); }
  }
  const words = w.say.split(/\s+/).length, want = ins.length > 1 ? 8 : 10 + 4 * words;
  if (!w.dim && good < want) bad.push(`${name(w)} can be read well for ${good} frames in a row, needs ${want} (best contrast of its weakest letters ${best.toFixed(1)}, wanted ${need}): another colour, onOrb for the part over the orb, more light, or longer`);
  else if (!w.dim && weak) note.push(`${name(w)} gets hard to read, last at ${weak}`);
  const r = rest.length ? [Math.min(...rest.map((b) => b[0]!)), Math.min(...rest.map((b) => b[1]!)), Math.max(...rest.map((b) => b[2]!)), Math.max(...rest.map((b) => b[3]!))].map(Math.round) : (list.find(Boolean) ?? [540, 860, 540, 860]).map(Math.round);
  if (!w.loose && (r[0]! < 70 || r[2]! > 1010 || r[1]! < 270 || r[3]! > 1300)) bad.push(`${name(w)} leaves the safe area (x 70 to 1010, y 270 to 1300): ${r.join(" ")}`);
  const size = Math.round(w.size * (w.moves ?? []).reduce((n: number, m: any) => n * (m.s ?? 1), 1));
  texts.push({ say: w.say.replaceAll("\n", " ").replaceAll("ı", "i"), in: a, out: w.out >= N ? N : w.out, size: Math.min(size, w.size), box: r, ...(w.last !== undefined ? { last: w.last } : ins.length > 1 ? { last } : {}), ...(w.loose ? { set: true } : {}), good, contrast: +best.toFixed(1) });
}
for (const p of film.piles ?? []) {
  // every text of a pile counts once, from its first line to its last one being lifted
  const known = new Set<string>(), offs = p.at.map((_: number, i: number) => (p.off === undefined ? N : Array.isArray(p.off) ? p.off[i] : p.off + (p.at.length - 1 - i) * (p.offEvery ?? 2)));
  p.at.forEach((at: number, i: number) => {
    const line = K.showPile(film, p, Math.min(N - 1, at + 2)).find((q: any) => q.n === i); if (!line || known.has(line.say)) return; known.add(line.say);
    const w = line.word, c = read(w, line.ls, Math.min(N - 1, at + 2)), out = Math.min(N, Math.max(...p.at.map((_: number, k: number) => ((Array.isArray(p.say) ? p.say[k % p.say.length] : p.say) === line.say ? offs[k] : 0))));
    if (c < 3) bad.push(`pile "${w.say}" has a contrast of ${c.toFixed(1)}, wanted 3`);
    texts.push({ say: w.say, in: at, out, size: Math.round(w.size), box: K.boxOf(line.ls.map(K.shownBox)).map(Math.round), set: true, good: out - at, contrast: +c.toFixed(1) });
  });
  p.at.forEach((v: number, i: number) => { if (i && v - p.at[i - 1] < 4) note.push(`pile: lines ${i} and ${i + 1} land ${v - p.at[i - 1]} frames apart; under 4 they are one heap`); });
}
texts.sort((a, b) => a.in - b.in);
film.words.forEach((w: any, i: number) => film.words.slice(i + 1).forEach((v: any) => { if (w.round || v.round) return; const a = boxes.get(w)!, b = boxes.get(v)!; for (let f = 0; f < N; f++) { const p = a[f], q = b[f]; if (p && q && Math.min(p[2]!, q[2]!) - Math.max(p[0]!, q[0]!) > 4 && Math.min(p[3]!, q[3]!) - Math.max(p[1]!, q[1]!) > 4) { const u = K.showWord(film, w, f).filter((g: any) => g.v > 0.5).map(K.shownBox), t = K.showWord(film, v, f).filter((g: any) => g.v > 0.5).map(K.shownBox); if (!u.some((g: any) => t.some((h: any) => Math.min(g.x1, h.x1) - Math.max(g.x0, h.x0) > 3 && Math.min(g.y1, h.y1) - Math.max(g.y0, h.y0) > 3))) continue; bad.push(`${name(w)} and ${name(v)} lie on each other at frame ${f}`); return; } } }));
// brightness of the whole picture, for strobing
const grid = Array.from({ length: 84 }, (_, i) => [90 + (i % 7) * 150, 80 + Math.floor(i / 7) * 160]);
const mean = Array.from({ length: N }, (_, f) => { const s = look(f); return grid.reduce((n, [x, y]) => n + Math.pow(s(x!, y!).lum, 1 / 2.2), 0) / grid.length; });
mean.forEach((v, f) => { if (!Number.isFinite(v)) bad.push(`nothing can be computed at frame ${f}: a value is missing or not a number`); });
const turns: number[] = []; for (let f = 0; f + 6 < N; f++) if (Math.abs(mean[f + 6]! - mean[f]!) > 0.17) { turns.push(f + 3); f += 11; }
turns.forEach((t, i) => { if (turns[i + 2] !== undefined && turns[i + 2]! - t < 30) bad.push(`three strong changes of brightness between ${t} and ${turns[i + 2]}`); });
let empty = 0, emptyAt = 0;
const states = (f: number) => film.orbs.filter((o: any) => K.isOn(o, f)).map((o: any) => K.orbAt(film, o.name, f));
for (let f = 0; f < N; f++) { const on = states(f).some((s: any) => s.x + s.a > 20 && s.x - s.a < 1060 && s.y + s.b > 20 && s.y - s.b < 1900); if (!on) { empty++; emptyAt = f; } }
if (empty > 20) note.push(`no orb in the picture for ${empty} frames, last at ${emptyAt}: it is the only actor`);
for (const o of film.orbs) {
  const jumps = new Set((o.keys ?? []).filter((k: any) => k.curve === "cut").map((k: any) => k.at));
  for (let f = Math.max(1, o.in ?? 0) + 1; f < Math.min(N, o.out ?? N); f++) { const a = K.orbAt(film, o.name, f - 1), b = K.orbAt(film, o.name, f), d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 190 && !jumps.has(f)) { note.push(`orb "${o.name}" goes ${Math.round(d)} px in one frame at ${f}: over 190 the eye loses it`); break; } }
  const b = K.beatsOf(o), quick = b.findIndex((t: number, i: number) => i > 2 && t - b[i - 3] < 27); if (quick > 0) bad.push(`orb "${o.name}" beats more than three times a second at ${b[quick]}: that is a tremble, not a pulse (every: 10 is the limit, "heart" wants 16)`);
  for (const p of o.pulse ?? []) if ((p.amount ?? 0) > 0.16 && p.kind !== "breath") note.push(`orb "${o.name}": a pulse of ${p.amount} pumps; 0.03 to 0.08 is a heart, 0.12 a fright`);
  const near = b.filter((t: number) => t >= 0 && t < N && !film.sounds.some((s: any) => Math.abs(s.f - t) <= 2)).length; if (near && b.length < 60) note.push(`orb "${o.name}": ${near} of ${b.length} beats have no sound; ...beatSounds(orb) in sounds gives them`);
}
const change = (f: number) => { const a = states(f), b = states(f + 1); return a.length !== b.length ? 9 : a.reduce((n: number, s: any, i: number) => n + Math.abs(s.x - b[i].x) + Math.abs(s.y - b[i].y) + Math.abs(s.r - b[i].r) + Math.abs(s.b - b[i].b) + 40 * Math.abs(s.power - b[i].power) + 60 * Math.abs(s.turn - b[i].turn), 0); };
if (Math.max(...Array.from({ length: 12 }, (_, f) => change(f))) < 0.5 && !film.words.some((w: any) => [w.in].flat().some((v: number) => v > 0 && v < 10))) bad.push("nothing moves in the first 12 frames");
if (Math.max(...Array.from({ length: 20 }, (_, i) => change(N - 22 + i))) < 0.5) bad.push("the last 20 frames stand still: let the pulse run to the end");
film.sounds.forEach((s: any) => { if (!Number.isInteger(s.f) || s.f < 0 || s.f >= N) bad.push(`sound ${s.s} on frame ${s.f}`); });
for (const w of film.words) if ([w.how].includes("land") && !film.sounds.some((s: any) => Math.abs(s.f - [w.in].flat()[0]) <= 2)) bad.push(`${name(w)} lands at ${[w.in].flat()[0]} without a sound`);
for (const p of film.piles ?? []) for (const a of p.at) if (!film.sounds.some((s: any) => Math.abs(s.f - a) <= 2)) { bad.push(`the line of the pile at ${a} lands without a sound`); break; }
if (starter) note.push("starter: no film.json written");
else {
  const out = path.join(root, "reels", film.id); mkdirSync(out, { recursive: true });
  const { frames, rest_from, grounds, bed, sounds, fx_db, bed_db } = film;
  writeFileSync(path.join(out, "film.json"), JSON.stringify({ frames, rest_from, texts, grounds, bed, sounds, fx_db, bed_db }, null, 1) + "\n");
}
for (const o of film.orbs) { const b = K.beatsOf(o); if (b.length) console.log(`beats of "${o.name}":`, b.join(" ")); }
console.log("strong changes of brightness at", turns.join(" ") || "none", " darkest", Math.min(...mean).toFixed(2), " brightest", Math.max(...mean).toFixed(2));
texts.forEach((t) => console.log(`${String(t.in).padStart(4)} to ${String(t.out).padEnd(4)} ${String(t.size).padStart(4)} px  clear ${String(t.good).padStart(3)}  contrast ${String(t.contrast).padEnd(5)} ${t.box.join(" ").padEnd(22)} ${t.say}`));
done();
