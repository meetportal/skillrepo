// Checks a card film from its data and writes reels/<id>/film.json for sound and flow_check.
//   cd studio && bun ../tools/cards_check.ts src/v4/reel<NN>/film.ts
// FAULT: must be changed. NOTE: look at it. The list at the end is the film as a reader gets it.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { build, Film, groundAt, layerOf, lives, mapping, onSide, order, poseOf, printed, quad, seenOn, sideOf, table, touch, view } from "../studio/src/v4/kits/plain-cards/film";
import { clamp } from "../studio/src/v4/kits/plain-cards/ease";
import { Pt, typed } from "../studio/src/v4/kits/plain-cards/type";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/cards_check.ts src/v4/reel<NN>/film.ts"); process.exit(2); }
let film: Film, b: ReturnType<typeof build>;
try { const got = await import(path.resolve(file)); film = got.film ?? got.gallery; if (!film) throw new Error("the file has no `export const film`"); b = build(film); } catch (e) { console.log("FAULT " + (e as Error).message); process.exit(1); }
const bad: string[] = [...b.trouble], note: string[] = [], N = film.frames, { look } = film;
const inside = (q: Pt[], [x, y]: Pt) => { let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i]!, c = q[(i + 1) % q.length]!, v = (c[0] - a[0]) * (y - a[1]) - (c[1] - a[1]) * (x - a[0]); if (v) { if (s && Math.sign(v) !== s) return false; s = Math.sign(v); } } return true; };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((q) => (q <= 0.03928 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, c: string) => { const [x, y] = [lum(a), lum(c)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };

// 1. a layer may only change while nothing that is passed touches the card
for (const l of b.layers) {
  if (l.f < 1 || l.f >= N || !lives(b.of.get(l.card)!.card, l.f) || !lives(b.of.get(l.card)!.card, l.f - 1)) continue;
  const lo = Math.min(l.from, l.to), hi = Math.max(l.from, l.to), me = [quad(b, l.card, l.f, 7), quad(b, l.card, l.f - 1, 7)];
  for (const m of b.cards) { const id = m.card.id; if (id === l.card || !lives(m.card, l.f)) continue; const now = layerOf(b, id, l.f), was = layerOf(b, id, l.f - 1), mine = layerOf(b, l.card, l.f), old = layerOf(b, l.card, l.f - 1);
    if ((was < old) === (now < mine)) continue; void lo; void hi;
    if (me.every((q) => seenOn(q)) && touch(me[0]!, quad(b, id, l.f, 7)) && touch(me[1]!, quad(b, id, l.f - 1, 7))) { const t = `frame ${l.f}: "${l.card}" jumps ${mine > now ? "over" : "under"} "${id}" while they touch. Move it clear first (pull, swipe), lift it earlier, or set zAt`; if (!bad.includes(t)) bad.push(t); } }
}
// 2. two cards in one layer, 3. words that change in sight, 4. when each word can be read
type Span = { key: string; say: string; in: number; out: number; size: number; box: number[]; best: number; ink: number; loud: boolean };
const spans: Span[] = [], open = new Map<string, Span>(), same = new Set<string>(), part = new Map<string, number>();
const see = (key: string, say: string, f: number, size: number, pts: Pt[], share: number, slow: boolean, ink: number, loud: boolean) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round), ok = share > 0.93 && slow;
  if (share > 0.25 && share < 0.93 && slow) part.set(key, (part.get(key) ?? 0) + 1);
  const o = open.get(key);
  if (ok) { if (o && f - o.out <= 4) { o.out = f + 1; o.size = Math.max(o.size, size); o.box = box; } else { const s = { key, say, in: f, out: f + 1, size, box, best: share, ink, loud }; spans.push(s); open.set(key, s); } }
};
const changes = b.cards.flatMap((m) => [...(m.card.faces ?? []).map((k) => ({ m, back: false, f: k.at })), ...(m.card.backs ?? []).map((k) => ({ m, back: true, f: k.at }))]);
const cover = (f: number, above: Pt[][], pts: Pt[]) => pts.filter((p) => p[0] >= 0 && p[0] <= 1080 && p[1] >= 0 && p[1] <= 1920 && !above.some((q) => inside(q, p))).length / pts.length;
const last = new Map<string, Pt>();
for (let f = 0; f < N; f++) {
  const cam = view(film, f), list = order(b, f), quads = list.map((m) => quad(b, m.card.id, f));
  for (let i = 1; i < list.length; i++) { const a = list[i - 1]!, c = list[i]!; if (layerOf(b, a.card.id, f) === layerOf(b, c.card.id, f) && touch(quads[i - 1]!, quads[i]!) && seenOn(quads[i]!)) { const t = `"${a.card.id}" and "${c.card.id}" touch in the same layer (frame ${f})`; const k = a.card.id + c.card.id; if (!same.has(k)) { same.add(k); bad.push(t); } } }
  const grid = (w: number, h: number): Pt[] => [-0.5, -0.25, 0, 0.25, 0.5].flatMap((u) => [-0.5, 0, 0.5].map((v) => [u * w, v * h] as Pt));
  list.forEach((m, i) => {
    const p = poseOf(b, m.card.id, f), map = mapping(p, film, cam), back = map.face < 0, s = sideOf(m, back, f, look), on = onSide(p, back, s), near = back ? look.thick ?? 12 : 0, above = quads.slice(i + 1);
    const k = p.s * cam[2], mid = map(0, 0), was = last.get(m.card.id), slow = !!was && Math.hypot(mid[0] - was[0], mid[1] - was[1]) < 7 && Math.abs(map.face) > 0.8; last.set(m.card.id, mid);
    if (s.word && m.card.read !== false) { const g = printed(m, back, f, p, film)!, pts = grid(g.w, g.h).map(([x, y]) => map(...on(x, y), near)); see(m.card.id + "|" + s.word, s.word, f, s.size * (back ? 1 : p.fs / m.size.front) * k, pts, cover(f, above, pts), slow, ratio(s.ink, s.color), true); if (f === N - 1 || (slow && g.w > p.w * 0.93)) { if (g.w > p.w * 0.93) { const t = `"${s.word.replace("\n", " ")}" is ${Math.round(g.w)} px wide on a card of ${Math.round(p.w)}`; if (!bad.includes(t)) bad.push(t); } } }
    for (const t of film.texts ?? []) if (t.on === m.card.id && !!t.back === back && t.read !== false && f >= t.at + (t.how === "rise" ? 8 : 0) && f < (t.out ?? N)) { const g = typed(t.say, t.font ?? look.font, t.size, { align: t.align, track: t.track ?? look.track }), dx = t.align === "l" ? g.w / 2 : t.align === "r" ? -g.w / 2 : 0, A = 2 * ((p.axis * Math.PI) / 180), pts = grid(g.w, g.h).map(([x, y]) => { const X = t.x + x + dx, Y = t.y + y; return map(back ? -Math.cos(A) * X - Math.sin(A) * Y : X, back ? -Math.sin(A) * X + Math.cos(A) * Y : Y, near); }); see("t" + film.texts!.indexOf(t), t.say, f, t.size * k, pts, cover(f, above, pts), slow, ratio(t.color ?? s.ink, s.color), true); }
  });
  for (const t of film.texts ?? []) if (!t.on && t.read !== false && f >= t.at + (t.how === "rise" ? 8 : 0) && f < (t.out ?? N)) { const g = typed(t.say, t.font ?? look.font, t.size, { align: t.align, track: t.track ?? look.track }), dx = t.align === "l" ? g.w / 2 : t.align === "r" ? -g.w / 2 : 0, map = table(cam), pts = grid(g.w, g.h).map(([x, y]) => map(t.x + x + dx, t.y + y)); see("t" + film.texts!.indexOf(t), t.say, f, t.size * cam[2], pts, cover(f, quads, pts), true, ratio(t.color ?? look.ink, groundAt(film, f)), true); }
  for (const c of changes) if (c.f === f && f > 0) { const id = c.m.card.id, i = list.indexOf(c.m); if (i < 0) continue; const was = mapping(poseOf(b, id, f - 1), film, view(film, f - 1)), now = mapping(poseOf(b, id, f), film, cam), up = c.back ? was.face < 0 && now.face < 0 : was.face > 0 && now.face > 0, p = poseOf(b, id, f), before = poseOf(b, id, f - 1), thick = c.back ? look.thick ?? 12 : 0, words = (g: ReturnType<typeof printed>, q: typeof p, m: typeof now, at: number) => (g ? g.loops.flat().filter((_, i) => i % 4 === 0).map(([x, y]) => m(...onSide(q, c.back, sideOf(c.m, c.back, at, look))(x, y), thick)) : []), pts = [...words(printed(c.m, c.back, f - 1, before, film), before, was, f - 1), ...words(printed(c.m, c.back, f, p, film), p, now, f)]; if (up && cover(f, quads.slice(i + 1), pts) > 0) bad.push(`the word on "${id}" changes in sight at frame ${f}: only while it lies face down, is covered or out of the picture`); }
}
const texts = spans.filter((s) => s.out - s.in >= 4).map((s) => ({ say: s.say.replace(/\n/g, " "), in: s.in, out: s.out, size: Math.round(s.size), box: s.box, key: s.key }));
const read = new Set<string>();
const out: typeof texts = [];
for (const t of texts) { const need = 10 + 6 * t.say.split(" ").length, longest = Math.max(...texts.filter((q) => q.key === t.key).map((q) => q.out - q.in)); if (t.out - t.in >= need || (!read.has(t.key) && t.out - t.in === longest)) { out.push(t); read.add(t.key); } }
for (const m of b.cards) for (const back of [false, true]) { const s = back ? m.card.back : m.card; if (s?.word && m.card.read !== false && !texts.some((t) => t.key === m.card.id + "|" + s.word)) (texts.some((t) => t.say === s.word!.replace(/\n/g, " ")) || part.get(m.card.id + "|" + s.word) ? note : bad).push(`"${s.word.replace("\n", " ")}" on "${m.card.id}" ${back ? "(back) " : ""}is never to be read in full${part.get(m.card.id + "|" + s.word) ? `, in part for ${part.get(m.card.id + "|" + s.word)} frames` : ". If that is meant: read: false"}`); }
for (const s of spans) if (s.ink < 3 && read.has(s.key)) { bad.push(`"${s.say.replace("\n", " ")}": ink and ground only ${s.ink.toFixed(1)} to 1`); read.delete(s.key); }
for (const m of b.cards) for (const s of [m.card, m.card.back, ...(m.card.faces ?? []), ...(m.card.backs ?? [])]) if (s?.word && /\d/.test(s.word)) bad.push(`digit on "${m.card.id}"`);
let first = N; for (let f = 1; f < 14 && first === N; f++) for (const m of b.cards) { const a = quad(b, m.card.id, f), c = quad(b, m.card.id, 0); if (seenOn(a) && Math.hypot(a[0]![0] - c[0]![0], a[0]![1] - c[0]![1]) > 6) first = f; }
if (first > 12) bad.push("nothing moves before frame 12");
if (!order(b, 0).some((m) => seenOn(quad(b, m.card.id, 0))) && !(film.texts ?? []).some((t) => t.at <= 0)) bad.push("the first frame is empty");
if (!(film.rest_from < N)) bad.push("rest_from must be the frame in which the last information can be read");
const rest = N <= 330 ? Math.floor(N / 3) : 75; if (N - film.rest_from < rest) bad.push(`the last information comes ${N - film.rest_from} frames before the end, needs ${rest}${N <= 330 ? " (a third of a short scene)" : ""}`);

// a name that could be read once, well placed and long enough, may come back short or at the edge
const good = (t: (typeof out)[number]) => t.out - t.in >= 10 + 6 * t.say.split(" ").length && t.box[0]! >= 70 && t.box[2]! <= 1010 && t.box[1]! >= 270 && t.box[3]! <= 1300;
const known = new Set(out.filter(good).map((t) => t.say)), kept = out.filter((t) => good(t) || !known.has(t.say));

// the same rules as flow_check, here at once: 10 frames plus 6 a word, 44 px, the reading zone
for (const t of kept) { const need = 10 + 6 * t.say.split(" ").length, stay = t.out - t.in; if (stay < need) bad.push(`"${t.say}" can be read for ${stay} frames (${t.in} to ${t.out}), needs ${need}`); if (t.size < 44) bad.push(`"${t.say}" is ${t.size} px on the screen, needs 44`); if (t.box[0]! < 70 || t.box[2]! > 1010 || t.box[1]! < 270 || t.box[3]! > 1300) bad.push(`"${t.say}" at ${t.in} lies outside x 70 to 1010, y 270 to 1300: ${t.box}. If it need not be read: read: false`); }

// contacts become sounds: left and right as in the picture, notes in turn
const notes = film.notes ?? ["D4", "A4", "F#4", "D4"]; let k = 0;
const hits = film.contacts === false ? [] : b.hits.filter((h) => h.f >= 0 && h.f < N).sort((p, q) => p.f - q.f).map((h) => ({ f: h.f, s: h.s, db: h.db + (typeof film.contacts === "number" ? film.contacts : 0), pan: Math.round((clamp(h.x, 0.1, 0.9) - 0.5) * 100) / 100, note: notes[k++ % notes.length]!, ...(h.s === "slide" ? { len: 9 } : {}) }));
const grounds = [{ c: groundAt(film, 0), f: 0 }]; for (const g of film.grounds ?? []) grounds.push({ c: g.color, f: g.at });
const dir = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: N, rest_from: film.rest_from, grounds: grounds.map((g) => [g.c, g.f]), texts: kept.map(({ key: _, ...t }) => t), bed: film.bed ?? [], sounds: [...hits, ...(film.sounds ?? [])], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log([...note.map((q) => "NOTE " + q), ...bad.map((q) => "FAULT " + q)].join("\n") || "clean");
console.log(`\nwhen each word can be read (${N} frames):`); for (const t of out) console.log(`${String(t.in).padStart(4)} to ${String(t.out).padEnd(4)} ${String(t.size).padStart(4)} px  ${t.say}`);
console.log("contacts:", hits.map((h) => `${h.f} ${h.s}`).join("  "));
process.exit(bad.length ? 1 : 0);
