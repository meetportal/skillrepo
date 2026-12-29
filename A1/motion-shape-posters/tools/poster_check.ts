/** Checks the posters of a motion-shape-posters film as flat pictures, before anything is rendered.
 *
 *   bun tools/poster_check.ts studio/src/v4/reel<NN>/film.ts [--write reels/<id>/film.json] [--digits]
 *
 * Every poster is measured in its last frame: balance, symmetry, crops, slivers of air, contrast of the type, sizes, safe area, digits,
 * reading time, difference to the poster before. --write puts frames, texts, grounds and rest_from into film.json for flow_check.py and
 * flow_sound.py and leaves "bed" and "sounds" as they are. --digits allows figures in the type, which films for this brand never have. The last line lists the rest frames, ready for stills.mjs. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Film, Words } from "../studio/src/v4/kits/shape-posters/film";
import { COLS, extent, inside, isDisc, ROWS, U } from "../studio/src/v4/kits/shape-posters/form";
import { change, State, stateAt } from "../studio/src/v4/kits/shape-posters/solve";
import { layout, startX } from "../studio/src/v4/kits/gradient-flow/type";
import "../studio/src/v4/kits/shape-posters/faces";

const file = process.argv[2];
if (!file) { console.error("usage: bun tools/poster_check.ts <film.ts> [--write film.json]"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film;
const bad: string[] = [], note: string[] = [], rests: number[] = [];
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const ink = (w: Words) => {
  const l = layout(w.text, { size: w.size, wght: w.wght ?? 600, wdth: w.wdth, track: w.track ?? (w.size > 200 ? -0.045 : -0.02), pairs: w.pairs, font: film.face });
  const left = startX(l, w.x * U, w.align ?? "l");
  return [left + l.x0, w.y * U + l.top, left + l.x1, w.y * U + l.bottom].map(Math.round) as [number, number, number, number];
};
const texts: Record<string, unknown>[] = [];
let before: string[] | undefined, bigs = 0;
film.posters.forEach((p, i) => {
  const next = film.posters[i + 1]?.at ?? film.frames, say = (s: string) => bad.push(`${p.name}: ${s}`), hint = (s: string) => note.push(`${p.name}: ${s}`);
  if (next <= p.at) say(`starts at ${p.at}, the next one at ${next}`);
  const f = next - 1, st = stateAt(film, f), total = change(film, i).total;
  if (!st.settled) { say(`is left at ${next} before its shapes stand at ${p.at + total}`); }
  rests.push(f);
  const region = st.exchange && st.items.find((q) => q.id === st.exchange!.region), at = region ? st.items.indexOf(region) : -1;
  const seenIn = (st: State, region: State["items"][number] | undefined, at: number) => (x: number, y: number): string => {
    const swap = region && inside(region.form, x, y);
    for (let k = st.items.length - 1; k >= 0; k--) if (inside(st.items[k]!.form, x, y)) { const c = st.items[k]!.fill; return swap && k > at ? st.exchange!.swap[c] ?? c : c; }
    return st.ground;
  }, seen = seenIn(st, region, at);
  const W = 90, H = 160, px = Array.from({ length: W * H }, (_, k) => seen(((k % W) + 0.5) / 10, (Math.floor(k / W) + 0.5) / 10));
  // type that stays on from the poster before belongs to this picture too
  const shown = film.posters.slice(0, i + 1).flatMap((q, k) => (q.type ?? []).filter((w) => (k === i ? w.out ?? next : w.out ?? 0) > p.at + total));
  const used = new Set([...px, ...shown.map((w) => w.fill)]);
  if (used.size > 4) say(`${used.size} colours, at most 4`);
  if (used.size < 2 && !shown.length) say("an empty poster");
  // the part that is not ground: the most common colour counts as empty
  const count = new Map<string, number>(); px.forEach((c) => count.set(c, (count.get(c) ?? 0) + 1));
  const empty = [...count].sort((a, b) => b[1] - a[1])[0]![0];
  let same = 0, sameV = 0, n = 0, mx = 0, my = 0;
  px.forEach((c, k) => {
    const x = k % W, y = Math.floor(k / W);
    if (c === px[y * W + W - 1 - x]) same++;
    if (c === px[(H - 1 - y) * W + x]) sameV++;
    if (c !== empty) { n++; mx += x; my += y; }
  });
  const mirror = same / px.length, typeLeft = shown.some((w) => (w.align ?? "l") !== "c");
  if (n && mirror > 0.985 && !typeLeft && !p.still) say(`mirror symmetrical (${(100 * mirror).toFixed(0)} %); move something or mark it still: true, once in a film`);
  if (n) {
    const cx = mx / n / W, cy = my / n / H, typeMass = shown.map((w) => { const b = ink(w); return [(b[0] + b[2]) / 2160, (b[1] + b[3]) / 3840, ((b[2] - b[0]) * (b[3] - b[1])) / 14400]; });
    const m = n / (W * H) * 144, all = m + typeMass.reduce((s, t) => s + t[2]!, 0);
    const bx = (cx * m + typeMass.reduce((s, t) => s + t[0]! * t[2]!, 0)) / all, by = (cy * m + typeMass.reduce((s, t) => s + t[1]! * t[2]!, 0)) / all;
    if (Math.abs(bx - 0.5) > 0.24 || Math.abs(by - 0.5) > 0.27) hint(`the weight sits far out at ${bx.toFixed(2)}, ${by.toFixed(2)} of the frame; is something holding the other side?`);
    if (n / (W * H) < 0.04) hint(`shapes cover only ${((100 * n) / (W * H)).toFixed(0)} % of the poster`);
  }
  if (p.still) hint("marked still (symmetrical on purpose)");
  const pattern = st.items.length > 8;
  const still = st.items.filter((q) => !q.busy);
  for (const q of still) {
    const e = extent(q.form), w = e.x1 - e.x0, h = e.y1 - e.y0;
    if (w <= 0.01 || h <= 0.01 || (w >= COLS && h >= ROWS)) continue;
    const outside = [-e.x0 / w, (e.x1 - COLS) / w, -e.y0 / h, (e.y1 - ROWS) / h];
    if (outside.some((o) => o >= 0.999)) continue;
    outside.forEach((o, k) => { if (o > 0.004 && o < 0.15 && o * (k < 2 ? w : h) > 0.06 && o * (k < 2 ? w : h) < 0.6) say(`${q.id} is cropped by only ${(100 * o).toFixed(0)} % at the ${["left", "right", "top", "bottom"][k]}; crop with courage or keep clear`); });
    const air = [e.x0, COLS - e.x1, e.y0, ROWS - e.y1];
    air.forEach((a, k) => { if (a > 0.01 && a < 0.249) say(`${q.id} is only ${Math.round(a * U)} px from the ${["left", "right", "top", "bottom"][k]} edge`); });
    if (!pattern && isDisc(q.form) && air.some((a) => Math.abs(a) < 0.01)) hint(`${q.id} just touches the frame edge`);
  }
  for (let a = 0; a < still.length; a++) for (let b = a + 1; b < still.length; b++) {
    const A = still[a]!.form, B = still[b]!.form, ea = extent(A), eb = extent(B);
    const gap = isDisc(A) && isDisc(B) ? Math.hypot(A.x - B.x, A.y - B.y) - (A.w + B.w) / 2
      : Math.max(eb.x0 - ea.x1, ea.x0 - eb.x1, eb.y0 - ea.y1, ea.y0 - eb.y1);
    if (gap > 0.005 && gap < 0.09) say(`${still[a]!.id} and ${still[b]!.id} are ${(gap * U).toFixed(1)} px apart: touch, or leave 11 px and more`);
  }
  const sizes = new Set<number>();
  for (const w of p.type ?? []) {
    const box = ink(w), first = Array.isArray(w.at) ? w.at[0]! : w.at ?? p.at + Math.max(0, total - 8), last = Array.isArray(w.at) ? w.at[w.at.length - 1]! : first, out = w.out ?? next;
    sizes.add(w.size);
    if (w.big) bigs++;
    if (w.size < 44) say(`"${w.text}" is ${w.size} px, at least 44`);
    if (w.size > 200 && !w.big) hint(`"${w.text}" is ${w.size} px but not marked big`);
    if (/\d/.test(w.text) && !process.argv.includes("--digits")) say(`digit in "${w.text}"`);
    if (!w.set && (box[0] < 70 || box[2] > 1010 || box[1] < 270 || box[3] > 1300)) say(`"${w.text}" leaves the safe area: ${box.join(", ")}`);
    const words = w.text.split(" ").length, stay = out - first;
    if (Array.isArray(w.at) ? out - last < 8 : stay < 10 + 6 * words) say(`"${w.text}" stays ${stay} frames${Array.isArray(w.at) ? `, ${out - last} after its last word` : `, needs ${10 + 6 * words}`}`);
    // a word that leaves early is measured against what stood behind it, not against the last frame
    const then = Math.min(out, next) - 1, was = then < f ? stateAt(film, then) : st;
    const window = was.exchange && was.items.find((q) => q.id === was.exchange!.region), behind = seenIn(was, window, window ? was.items.indexOf(window) : -1);
    let low = 99, where = "";
    for (let x = 0; x <= 40; x++) for (let y = 0; y <= 10; y++) {
      const X = (box[0] + ((box[2] - box[0]) * x) / 40) / U, Y = (box[1] + ((box[3] - box[1]) * y) / 10) / U;
      if (X < 0 || X > COLS || Y < 0 || Y > ROWS) continue;
      const swap = window && inside(window.form, X, Y), c = swap ? was.exchange!.swap[w.fill] ?? w.fill : w.fill, g = behind(X, Y);
      if (w.mask && !was.items.some((q) => q.id === w.mask && inside(q.form, X, Y))) continue;
      const v = contrast(film.palette[c]!, film.palette[g]!);
      if (v < low) { low = v; where = `${c} on ${g}`; }
    }
    if (low < (w.size >= 120 ? 3 : 4.5)) say(`"${w.text}" has a contrast of ${low.toFixed(1)} (${where}), needs ${w.size >= 120 ? 3 : 4.5}`);
    texts.push({ say: w.text, in: first, out, size: w.size, box, ...(Array.isArray(w.at) ? { last } : {}), ...(w.set ? { set: true } : {}) });
  }
  if (sizes.size > 3) say(`${sizes.size} sizes of type, at most 3`);
  if (before) { const moved = px.filter((c, k) => c !== before![k]).length / px.length; if (moved < 0.15) hint(`only ${(100 * moved).toFixed(0)} % of the picture differs from the poster before`); }
  before = px;
  // an act may start while its shape is still on the way, unless that shape is turning or in pieces
  const moves = change(film, i).moves;
  for (const a of p.acts ?? []) {
    const ids = [a.id].flat(), mine = p.shapes.filter((q) => ids.some((d) => (d.endsWith("*") ? q.id.startsWith(d.slice(0, -1)) : d === q.id)));
    if (!mine.length) say(`the act on ${ids.join(", ")} finds no shape`);
    mine.forEach((q, k) => {
      const there = p.at + Math.max(0, ...moves.filter((m) => m.id === q.id).map((m) => m.delay + (p.len ?? 20)));
      const own = moves.filter((m) => m.id === q.id);
      if (i && (own.length > 1 || own.some((m) => m.to.turn !== 0)) && a.at + k * (a.step ?? 0) < there - 0.5) say(`the act on ${q.id} starts at ${a.at + k * (a.step ?? 0)}, its shape arrives at ${Math.ceil(there)}: it would jump`);
    });
  }
});
if (!bigs) note.push("no very large word in the film (big: true)");
if (bigs > 3) note.push(`${bigs} very large words: one or two carry more`);
if (film.posters.filter((p) => p.still).length > 1) bad.push("more than one symmetrical poster");
const w = process.argv.indexOf("--write");
if (w > 0) {
  const out = process.argv[w + 1]!, old = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : { bed: [], sounds: [] }, last = film.posters[film.posters.length - 1]!;
  const grounds: [string, number][] = [];
  film.posters.forEach((p) => { if (grounds[grounds.length - 1]?.[0] !== p.ground) grounds.push([p.ground, p.at]); });
  const rest = Math.max(last.at + change(film, film.posters.length - 1).total, ...(last.type ?? []).map((t) => (Array.isArray(t.at) ? t.at[t.at.length - 1]!   : t.at ?? 0) + (t.in === "cut" ? 0 : 8)));
  writeFileSync(out, JSON.stringify({ ...old, id: film.id, frames: film.frames, rest_from: rest, grounds, texts }, null, 1) + "\n");
}
console.log([...note.map((q) => `NOTE ${q}`), ...bad.map((q) => `FAULT ${q}`)].join("\n") || "clean");
console.log("rest frames", rests.join(","));
process.exit(bad.length ? 1 : 0);
