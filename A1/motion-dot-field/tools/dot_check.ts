/** Check a dot-field film before anything is rendered, and write reels/<id>/film.json for flow_check.py and flow_sound.py.
 *    cd studio && bun ../tools/dot_check.ts src/v4/reel<NN>/film.ts
 *  Reads every word in `reads` letter by letter at 270 px width: each letter is compared with the whole alphabet and has to win.
 *  Also: smallest dots, dots under the smooth type, contrast, digits, the fineness of still grids, sounds near the turns. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Dot, dotsAt, dotsOf, Film, lensAt, lookAt, setWord, starAt, wordShape } from "../studio/src/v4/kits/dot-field/core";
import { layout, startX } from "../studio/src/v4/kits/dot-field/type";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/dot_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film: Film = (await import(path.resolve(file))).film;
const bad: string[] = [], note: string[] = [], S = 0.25;
const onScreen = (f: number, all = true) => { const [x, y, z] = lensAt(film, f); return dotsAt(film, f).slice(0, all ? undefined : film.dots).filter((d) => d.r > 0.25).map((d) => ({ ...d, x: 540 + (d.x - x) * z, y: 960 + (d.y - y) * z, r: d.r * z })); };

type Img = { w: number; h: number; v: Float32Array };
const blur = (a: Img): Img => { // 3 by 3, twice: an eye at arm's length
  let v = a.v;
  for (let k = 0; k < 2; k++) { const o = new Float32Array(v.length); for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += v[Math.min(a.h - 1, Math.max(0, y + j)) * a.w + Math.min(a.w - 1, Math.max(0, x + i))]!; o[y * a.w + x] = s / 9; } v = o; }
  return { ...a, v };
};
const draw = (dots: Dot[], x0: number, y0: number, w: number, h: number): Img => {
  const q = 3, W = w * q, H = h * q, hi = new Uint8Array(W * H), k = S * q;
  for (const d of dots) { const r = d.r * k, cx = (d.x - x0) * k, cy = (d.y - y0) * k, hole = r * (d.h ?? 0); for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) { const e = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (e <= r && e >= hole) hi[y * W + x] = 1; } }
  const v = new Float32Array(w * h);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hi[y * W + x]) v[Math.floor(y / q) * w + Math.floor(x / q)]! += 1 / (q * q);
  return blur({ w, h, v });
};
const alike = (a: Img, b: Img) => { const n = a.v.length; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a.v[i]!; mb += b.v[i]!; } ma /= n; mb /= n; let ab = 0, aa = 1e-9, bb = 1e-9; for (let i = 0; i < n; i++) { const p = a.v[i]! - ma, q = b.v[i]! - mb; ab += p * q; aa += p * p; bb += q * q; } return ab / Math.sqrt(aa * bb); };
const ABC = [..."abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"], twins = ["cC", "oO", "sS", "vV", "wW", "xX", "zZ", "uU", "pP", "kK", "ilI", "jJ"];

for (const r of film.reads ?? []) {
  if (r.to <= r.from) bad.push(`"${r.word}" stands from ${r.from} to ${r.to}`);
  let low = 1, lowAt = "", shown = 0;
  for (const f of [...new Set([r.from, Math.round((r.from + (r.intact ?? r.to)) / 2), (r.intact ?? r.to) - 1])]) {
    const all = onScreen(f), mass = onScreen(f, false), [lx, ly, z] = lensAt(film, f), set = setWord(r.word, r.p);
    for (const g of set.line.glyphs) {
      if (/[.,:'’!?-]/.test(g.ch)) continue;
      const m = 14 * z, X = (x: number) => 540 + (x - lx) * z, Y = (y: number) => 960 + (y - ly) * z;
      const x0 = X(set.x + g.x0) - m, x1 = X(set.x + g.x1) + m, y0 = Y(set.y + set.line.top) - m, y1 = Y(set.y + set.line.bottom) + m, w = Math.max(4, Math.round((x1 - x0) * S)), h = Math.max(4, Math.round((y1 - y0) * S));
      const pic = (list: typeof all) => { const g = draw(list.filter((d) => d.x > x0 - d.r && d.x < x1 + d.r && d.y > y0 - d.r && d.y < y1 + d.r), x0, y0, w, h); return r.ink === "ground" ? { ...g, v: g.v.map((v) => 1 - v) } : g; };
      // a followed dot may complete a letter (the dot of an i) or only sit in it (in the bowl of a p): the better reading counts
      const gots = film.star?.length ? [pic(all), pic(mass)] : [pic(all)];
      const like = (ch: string) => {
        const s = wordShape(ch, { font: set.style.font, wght: set.style.wght, wdth: set.style.wdth, size: set.style.size, x: 0, y: 0, align: "l" }), own = setWord(ch, { ...r.p, width: undefined, size: set.style.size, x: 0, y: 0, align: "l" });
        const v = new Float32Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const wx = lx + (x0 + (x + 0.5) / S - 540) / z, wy = ly + (y0 + (y + 0.5) / S - 960) / z; v[y * w + x] = Math.min(1, Math.max(0, 0.5 + s.sd(wx - set.x - g.x0, wy - set.y + own.y) * S * z)); }
        const t = blur({ w, h, v }); return Math.max(...gots.map((q) => alike(q, t)));
      };
      const me = like(g.ch), same = twins.find((t) => t.includes(g.ch)) ?? g.ch;
      const [rival, best] = ABC.filter((c) => !same.includes(c)).map((c) => [c, like(c)] as const).reduce((a, b) => (b[1] > a[1] ? b : a));
      shown++;
      if (me < low) { low = me; lowAt = `${g.ch} on ${f}`; }
      if (me < 0.72) bad.push(`"${r.word}", frame ${f}: the ${g.ch} is hard to read: ${me.toFixed(3)}, needs 0.72. A larger word or a smaller gap, not fatter dots`);
      else if (best > me) bad.push(`"${r.word}", frame ${f}: the ${g.ch} looks more like ${rival} (${best.toFixed(2)} to ${me.toFixed(2)})`);
      else if (me - best < 0.03) note.push(`"${r.word}", frame ${f}: the ${g.ch} is close to ${rival}`);
    }
  }
  console.log(`"${r.word}" reads, ${shown} letters looked at, weakest ${low.toFixed(2)} (${lowAt})`);
}
const lum = (c: string) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((q) => (q <= 0.04045 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const contrast = (a: string, b: string) => { const [p, q] = [lum(a), lum(b)].sort((m, n) => n - m) as [number, number]; return (p + 0.05) / (q + 0.05); };
for (const l of [film.look, ...(film.looks ?? []).map((k) => k.look)]) {
  if (contrast(l.dot, l.ground) < 4.5) bad.push(`dot ${l.dot} on ground ${l.ground}: contrast ${contrast(l.dot, l.ground).toFixed(1)}, needs 4.5`);
  if (contrast(l.accent, l.ground) < 2.4) bad.push(`accent ${l.accent} on ground ${l.ground}: contrast ${contrast(l.accent, l.ground).toFixed(1)}, needs 2.4`);
  if (contrast(l.accent, l.dot) < 1.5) bad.push(`accent ${l.accent} is as light as the dots ${l.dot}: it vanishes among them on a phone`);
}
const texts = (film.says ?? []).map((s) => {
  const first = Array.isArray(s.in) ? s.in[0]! : s.in, style = { font: film.face, size: s.size, wght: s.wght ?? 600, track: s.track ?? -0.015 }, l = layout(s.say, style), x = startX(l, s.x ?? 540, s.align ?? "c");
  const b = [x + l.x0, s.y + l.top, x + l.x1, s.y + l.bottom].map(Math.round) as [number, number, number, number], mid = Math.round(((Array.isArray(s.in) ? s.in[s.in.length - 1]! : first) + 14 + s.out - 6) / 2);
  if (!s.over) for (const f of [...new Set([Math.min((Array.isArray(s.in) ? s.in[s.in.length - 1]! : first) + 8, s.out - 8), mid, s.out - 8])]) {
    const hit = onScreen(f).filter((d) => d.x + d.r > b[0] - 8 && d.x - d.r < b[2] + 8 && d.y + d.r > b[1] - 8 && d.y - d.r < b[3] + 8);
    if (hit.length) { bad.push(`"${s.say}", frame ${f}: ${hit.length} dots lie in the line; the first is at ${Math.round(hit[0]!.x)}, ${Math.round(hit[0]!.y)} on the screen with radius ${hit[0]!.r.toFixed(0)} (${hit[0]!.r > 18 ? "a followed or large dot" : "the field: let it end below the type"})`); break; }
  }
  const color = s.color ? lookAt(film, mid)[s.color] ?? s.color : lookAt(film, mid).dot;
  if (contrast(color, lookAt(film, mid).ground) < (s.size >= 60 ? 3 : 4.5)) bad.push(`"${s.say}": contrast ${contrast(color, lookAt(film, mid).ground).toFixed(1)}`);
  const last = s.last ?? (Array.isArray(s.in) ? s.in[s.in.length - 1] : undefined);
  return { say: s.say, in: first, out: s.out, size: s.size, box: b, ...(last === undefined ? {} : { last }), ...(s.set ? { set: true } : {}) };
});
for (const r of film.reads ?? []) { const s = setWord(r.word, r.p), l = s.line, [lx, ly, z] = lensAt(film, r.from), X = (x: number) => Math.round(540 + (x - lx) * z), Y = (y: number) => Math.round(960 + (y - ly) * z); texts.push({ say: r.word, in: r.from, out: r.to, size: Math.round(s.style.size * z), box: [X(s.x + l.x0), Y(s.y + l.top), X(s.x + l.x1), Y(s.y + l.bottom)], ...(r.last === undefined ? {} : { last: r.last }) }); }
texts.sort((a, b) => a.in - b.in);
// the first frame is a finished picture: a followed dot that starts there has to be there
(film.star ?? []).forEach((s, k) => { const a = s.keys[0]; if (a && a.at <= 0 && a.r !== 0 && !a.to && !(starAt(film, 0, k).r > 1)) bad.push(`star ${k} is not to be seen on frame 0: give its first key len: 0`); });
// still grids: too fine a gap beats against the pixels of a phone
for (const [name, l, f] of [["start", film.start, 0] as const, ...film.turns.map((t, k) => [`turn ${k} at ${t.at}`, t.to, t.at + (t.len ?? 24) + (t.spread ?? 10)] as const)]) {
  const z = lensAt(film, Math.min(f, film.frames - 1))[2], gap = (l.gap ?? 99) * z;
  if (l.name === "grid" && gap < 18) bad.push(`${name}: the gap of the grid is ${gap.toFixed(0)} px on screen, needs 18 (24 when it moves)`);
  if (l.gap && gap < 8.5) bad.push(`${name}: gap ${gap.toFixed(1)} px on screen, dots melt into grey under 8.5`);
  const seen = dotsOf(l, f).map((d) => d.r * z).filter((r) => r > 0.6), few = seen.sort((a, b) => a - b)[Math.floor(seen.length * 0.1)] ?? 9;
  if (few < 2.6) note.push(`${name}: dots of ${few.toFixed(1)} px radius crumble in the compression, 3 or more is safe`);
  if (l.n > film.dots) bad.push(`${name}: ${l.n} dots, film.dots is ${film.dots}`);
}
for (const t of film.turns) if ((t.len ?? 24) > 2 && !(film.sounds ?? []).some((s) => s.f >= t.at - 3 && s.f <= t.at + (t.len ?? 24) + (t.spread ?? 10) + 3)) note.push(`turn at ${t.at} has no sound`);
const id = film.id, dir = path.resolve(import.meta.dir, "../reels", id);
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id, frames: film.frames, rest_from: film.rest_from, texts, grounds: [[film.look.ground, 0], ...(film.looks ?? []).filter((k, i, a) => k.look.ground !== (i ? a[i - 1]!.look : film.look).ground).map((k) => [k.look.ground, k.at])], bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db === undefined ? {} : { fx_db: film.fx_db }), ...(film.bed_db === undefined ? {} : { bed_db: film.bed_db }) }, null, 1) + "\n");
console.log([...note.map((q) => "NOTE " + q), ...bad.map((q) => "FAULT " + q)].join("\n") || "clean");
process.exit(bad.length ? 1 : 0);
