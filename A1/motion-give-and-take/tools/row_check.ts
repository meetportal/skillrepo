// bun ../tools/row_check.ts src/v4/reel<NN>/film.ts      from studio/. Measures every frame: do the shares add up, do the circles touch, which word can be read when and how large, does a trade make a sound. Writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CURVES } from "../studio/src/v4/kits/give-and-take/ease";
import { Film, Text, Word, allWords, blockOf, colour, covered, groundAt, hzOf, inkOn, mixHex, noteOf, rowShown, sizeIn, spotOf, stateOf, textAt, toneOf, viewAt, wordAt } from "../studio/src/v4/kits/give-and-take/film";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/row_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
if (!film) { fault.push(`${file} exports no "film"`); stop(); }

// 1. names and values
const only = (who: string, o: object, list: string) => { const l = list.split(" "); for (const p of Object.keys(o)) if (!l.includes(p)) fault.push(`${who}: "${p}" means nothing here; it knows ${l.join(", ")}`); };
const num = (who: string, o: object, list: string, must = "") => { const r = o as Record<string, unknown>; for (const p of list.split(" ")) { if (r[p] === undefined) { if (must.split(" ").includes(p)) fault.push(`${who}: "${p}" is missing`); } else if (typeof r[p] !== "number" || !Number.isFinite(r[p])) fault.push(`${who}: ${p} must be a number, not ${JSON.stringify(r[p])}`); } if (r.len !== undefined && !((r.len as number) > 0)) fault.push(`${who}: len must be over 0; for a jump use curve or how "cut"`); };
const curve = (who: string, c: unknown) => { if (c !== undefined && !((c as string) in CURVES)) fault.push(`${who}: no curve "${c}"; there are ${Object.keys(CURVES).join(", ")}`); };
const tones = Object.keys(film.look.tones), tone = (who: string, c: unknown) => { if (c !== undefined && !["ground", "ink", ...tones].includes(c as string) && !/^#[0-9A-Fa-f]{6}$/.test(String(c))) fault.push(`${who}: no tone "${c}"; there are ground, ink, ${tones.join(", ")}, or a colour like #F6EEDD`); };
const way = (who: string, c: unknown, list: string) => { if (c !== undefined && !list.split(" ").includes(c as string)) fault.push(`${who}: "${c}" is no way in or out; there are ${list.split(" ").join(", ")}`); };
const SET = "font wght track space pairs";
only("film", film, "id frames look rows words letters texts flood view rest_from bed sounds sing scale fx_db bed_db");
num("film", film, "frames rest_from", "frames rest_from");
only("look", film.look, `ground ink tones on ${SET}`);
for (const [k, c] of Object.entries({ ground: film.look.ground, ink: film.look.ink, ...film.look.tones })) if (!/^#[0-9A-Fa-f]{6}$/.test(c)) fault.push(`look: ${k} must look like #F6EEDD`);
for (const [k, c] of Object.entries(film.look.on ?? {})) { if (k !== "ground" && !tones.includes(k)) fault.push(`look.on: no tone "${k}"`); tone("look.on", c); }
const names = new Set<string>();
for (const r of film.rows) {
  const who = `row "${r.id}"`, ids = r.circles.map((c) => c.id);
  only(who, r, "id x y length angle bend circles keys by in show line"); num(who, r, "x y length angle bend");
  if (names.has(r.id)) fault.push(`two rows are called "${r.id}"`); names.add(r.id);
  if (r.by && r.by !== "width" && r.by !== "area") fault.push(`${who}: by is "width" or "area"`);
  if (r.show && r.show[1] <= r.show[0]) fault.push(`${who}: show is [first frame, frame after the last]`);
  if (r.line) { only(`${who}, line`, r.line, "tone width"); tone(who, r.line.tone); }
  if (r.in && (r.length ?? 1) > 1) fault.push(`${who} lives in a circle: length is a part of its diameter, 1 at most`);
  if (new Set(ids).size < ids.length) fault.push(`${who}: two circles have the same id`);
  if (ids.some((i) => /[.\s]/.test(i)) || /[.\s]/.test(r.id)) fault.push(`${who}: no points and spaces in ids`);
  for (const c of r.circles) { only(`${who}, circle "${c.id}"`, c, "id tone share off"); num(`circle "${c.id}"`, c, "share off"); tone(`circle "${c.id}"`, c.tone ?? "missing"); }
  for (const k of r.keys ?? []) {
    const w = `${who}, key at ${k.at}`;
    only(w, k, "at len curve wave give from even shares off tone x y length angle bend"); num(w, k, "at len wave x y length angle bend", "at"); curve(w, k.curve);
    for (const o of [k.give, k.shares, k.off, k.tone]) for (const i of Object.keys(o ?? {})) if (!ids.includes(i)) fault.push(`${w}: no circle "${i}"; there are ${ids.join(", ")}`);
    for (const i of [...(k.from ?? []), ...(Array.isArray(k.even) ? k.even : [])]) if (!ids.includes(i)) fault.push(`${w}: no circle "${i}"; there are ${ids.join(", ")}`);
    for (const v of Object.values(k.give ?? {})) if (!(v >= 0 && v <= 1)) fault.push(`${w}: give takes parts of the line from 0 to 1, not ${v}`);
    for (const c of Object.values(k.tone ?? {})) tone(w, c);
    if ([k.give, k.even, k.shares].filter(Boolean).length > 1) note.push(`${w}: shares, even and give in one key are done in this order`);
  }
}
const spotName = (who: string, n: unknown) => { const [r, c] = String(n).split("."); const row = film.rows.find((q) => q.id === r); if (!row || !row.circles.some((q) => q.id === c)) fault.push(`${who}: no circle "${n}"; write "row.circle", for example ${film.rows[0]!.id}.${film.rows[0]!.circles[0]!.id}`); };
const WORD = `at len how out outLen outHow fill cap min tone set ${SET}`, NW = "at len out outLen fill cap size min wght track space";
for (const w of film.words ?? []) { const q = `word "${w.say}"`; only(q, w, `in say as size ${WORD}`); num(q, w, NW, "at"); spotName(q, w.in); way(q, w.how, "rise drop swell cut"); way(q, w.outHow, "rise drop swell cut"); tone(q, w.tone); }
for (const w of film.letters ?? []) { const q = `letters "${w.say}"`; only(q, w, `row say circles step ${WORD}`); num(q, w, NW + " step", "at"); way(q, w.how, "rise drop swell cut"); way(q, w.outHow, "rise drop swell cut"); }
for (const t of film.texts ?? []) { const q = `text "${t.say}"`; only(q, t, `say x y size align lead at len how beats out outLen outHow with behind tone last set add ${SET}`); if (t.add) { only(`${q}, add`, t.add, "say at len"); num(`${q}, add`, t.add, "at len", "at"); if (t.say.includes("\n") || t.align === "r") fault.push(`${q}: add works for one line with align l or c`); } num(q, t, "x y size lead at len out outLen last wght track space", "x y size" + (t.beats ? "" : " at")); way(q, t.how, "rise drop cut"); way(q, t.outHow, "rise drop cut"); tone(q, t.tone); if (t.align && !["l", "c", "r"].includes(t.align)) fault.push(`${q}: align is l, c or r`); if (t.with) spotName(q, t.with); if (t.beats && t.beats.length !== t.say.split(/\s+/).length) fault.push(`${q}: ${t.beats.length} beats for ${t.say.split(/\s+/).length} words`); }
for (const k of film.flood ?? []) { only("flood", k, "at len curve of back tone"); num("flood", k, "at len", "at"); curve("flood", k.curve); spotName("flood", k.of); tone("flood", k.tone); if (k.back && !k.tone) note.push(`flood back at ${k.at}: tone is the new ground round the circle; without it the ground of the look comes`); }
for (const k of film.view ?? []) { only("view", k, "at len curve x y zoom to fill"); num("view", k, "at len x y zoom fill", "at"); curve("view", k.curve); if (k.to) spotName("view", k.to); }
for (const k of film.sing ?? []) { only("sing", k, "of at len db"); num("sing", k, "at len db", "at len"); spotName("sing", k.of); }
const NAMES = "tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat press slide peel pin".split(" ");
for (const s of film.sounds) { only(`sound ${s.s} at ${s.f}`, s, "f s db note of len to pan room"); if (!NAMES.includes(s.s)) fault.push(`no sound "${s.s}"; there are ${NAMES.join(", ")}`); if (s.of) spotName(`sound at ${s.f}`, s.of); if (s.note && !/^[A-G][#b]?\d$/.test(s.note)) fault.push(`sound at ${s.f}: note "${s.note}" must look like D4 or F#3`); if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`); }
for (const b of film.bed) { only("bed", b, "from to chord db bright fade fall"); for (const n of b.chord) if (!/^[A-G][#b]?\d$/.test(n)) fault.push(`bed: note "${n}" must look like D2`); }
if (fault.length) stop();
try { for (const r of film.rows) for (const f of [0, film.frames - 1]) stateOf(film, r.id, f); for (const w of allWords(film)) blockOf(film, w); for (const t of film.texts ?? []) textAt(film, { ...t, out: undefined }, film.frames); } catch (e) { fault.push((e as Error).message); stop(); }

// 2. the sum and the contact, in every frame
const told = new Set<string>(), once = (k: string, list: string[], s: string) => { if (!told.has(k)) { told.add(k); list.push(s); } };
const nameOf = (r: string, i: string) => `${r}.${i}`;
for (const r of film.rows) {
  let rest = 0, busy = false; const rests: string[] = [];
  const tell = (f: number) => { const s = stateOf(film, r.id, f).spots; const v = viewAt(film, f), gone = (p: { x: number; y: number; r: number }) => { const x = (p.x - v.x) * v.z + 540, y = (p.y - v.y) * v.z + 960, q = p.r * v.z; return x + q < 0 || x - q > 1080 || y + q < 0 || y - q > 1920; }; return s.map((p) => `${p.id} ${Math.round(p.part * 100)}%${gone(p) ? " (out of the frame)" : Math.abs(p.off) > 1 ? " (out)" : ""}`).join(", "); };
  for (let f = 0; f < film.frames; f++) {
    if (!rowShown(film, r, f) || covered(film, r.show?.[0] ?? 0, f)) { if (busy || f === 0) rest = f + 1; continue; }
    const s = stateOf(film, r.id, f), q = s.spots, bent = Math.abs(s.bend) > 1e-4;
    const inLine = q.filter((p) => Math.abs(p.off) <= 0.01);
    if (!bent && inLine.length && Math.abs(s.taken - s.length) > 0.6) once(r.id + "sum", fault, `${nameOf(r.id, "*")} takes ${s.taken.toFixed(1)} px of ${s.length.toFixed(1)} at ${f}: the sum does not hold. A circle out of the line has more than the line can give; give it a smaller part`);
    if (bent && q.some((p) => Math.abs(p.off) > 0.01)) once(r.id + "bend", fault, `row "${r.id}" at ${f}: off and bend at the same time do not work`);
    for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
      const a = q[i]!, b = q[j]!, gap = Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
      if (gap < -0.5) once(r.id + a.id + b.id + "over", fault, `${nameOf(r.id, a.id)} and ${nameOf(r.id, b.id)} overlap by ${(-gap).toFixed(0)} px at ${f}${bent ? ": in a bent row nobody may be much larger than the rest" : ""}`);
      if (j === i + 1 && Math.abs(a.off) <= 0.01 && Math.abs(b.off) <= 0.01 && gap > 0.5) once(r.id + a.id + b.id + "gap", fault, `${nameOf(r.id, a.id)} and ${nameOf(r.id, b.id)} stand ${gap.toFixed(0)} px apart at ${f}`);
    }
    if (f && rowShown(film, r, f - 1)) {
      const o = stateOf(film, r.id, f - 1).spots, v = Math.max(...q.map((p, i) => Math.hypot(p.x - o[i]!.x, p.y - o[i]!.y) + Math.abs(p.r - o[i]!.r) * 2));
      if (v > 210) once(r.id + Math.floor(f / 20), note, `row "${r.id}" jumps ${Math.round(v)} px in one frame at ${f}: a longer len, or meant as a hit`);
      const moving = v > 0.3; if (moving && !busy) { if (f - rest > 7) rests.push(`${rest} to ${f}: ${tell(f - 1)}`); } if (!moving && busy) rest = f; busy = moving;
    }
  }
  if (!busy && film.frames - rest > 7 && rowShown(film, r, film.frames - 1) && !covered(film, r.show?.[0] ?? 0, film.frames - 1)) rests.push(`${rest} to ${film.frames}: ${tell(film.frames - 1)}`);
  console.log(`row "${r.id}" stands still: ${rests.join("\n    ") || "never"}`);
}

// 3. a trade is heard
const heard = (a: number, b: number) => film.sounds.some((s) => s.f + (s.len ?? 0) >= a - 4 && s.f <= b + 6) || (film.sing ?? []).some((s) => s.at <= b && s.at + s.len >= a);
for (const r of film.rows) for (const k of r.keys ?? []) if (!heard(k.at, k.at + (k.len ?? 22)) && k.at < film.frames) note.push(`row "${r.id}": the trade at ${k.at} makes no sound`);

// 4. words
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), lum = (c: string) => rgb(c).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const ratio = (a: string, b: string) => { const [p, q] = [lum(a), lum(b)].sort((x, y) => y - x); return (p! + 0.05) / (q! + 0.05); };
type T = { say: string; in: number; out: number; box: number[]; size: number; low: number; where: string; set?: boolean; last?: number; sp: number };
const texts: T[] = [];
const collect = (say: string, where: string, set: boolean | undefined, last: number | undefined, at: (f: number) => { box: number[]; size: number; low: number } | string | null) => {
  const runs: T[] = []; let why = "it is never on screen", top = 0, was: number[] | null = null;
  for (let f = 0; f < film.frames; f++) {
    const q = at(f); if (!q || typeof q === "string") { if (typeof q === "string") why = q; was = null; continue; }
    top = Math.max(top, q.size);
    const v = viewAt(film, f), box = [(q.box[0]! - v.x) * v.z + 540, (q.box[1]! - v.y) * v.z + 960, (q.box[2]! - v.x) * v.z + 540, (q.box[3]! - v.y) * v.z + 960], size = q.size * v.z;
    const speed = was ? Math.hypot((box[0]! + box[2]! - was[0]! - was[2]!) / 2, (box[1]! + box[3]! - was[1]! - was[3]!) / 2) : 0; was = box;
    if (size < 44 || speed > 14 || (!set && (box[0]! < 0 || box[2]! > 1080))) { if (size < 44) why = `it is ${Math.round(size)} px at most; its circle is too small`; continue; }
    const sp = Math.min(0, box[0]! - 70, 1010 - box[2]!, box[1]! - 270, 1300 - box[3]!), l = runs[runs.length - 1];
    if (l && l.out >= f - 2) { l.out = f + 1; l.low = Math.min(l.low, q.low); if (sp > l.sp || (sp === l.sp && size > l.size)) { l.sp = sp; l.box = box.map(Math.round); } l.size = Math.max(l.size, Math.round(size)); } else runs.push({ say: say.replace(/\n/g, " "), in: f, out: f + 1, box: box.map(Math.round), size: Math.round(size), low: q.low, where, sp, ...(set ? { set } : {}), ...(last !== undefined ? { last } : {}) });
  }
  const need = 10 + 6 * say.split(/\s+/).length, long = runs.filter((r) => r.out - r.in > 5), read = long.some((r) => r.out - r.in >= need);
  if (!long.length && !set) fault.push(`"${say.replace(/\n/g, " ")}" (${where}) can never be read: ${top && top < 44 ? `it is ${Math.round(top)} px at most; its circle is too small` : why}`);
  for (const r of long) if (!read || r.out - r.in >= need || r.last !== undefined) texts.push(r);
};
const single = new Map<string, Word[]>();
for (const w of allWords(film)) {
  if ([...w.say].length === 1 && w.cap !== undefined) { const r = [...single.keys()].reverse().find((k) => k.startsWith(w.in.split(".")[0]! + " ") && w.at - single.get(k)!.at(-1)!.at < 30) ?? `${w.in.split(".")[0]} ${single.size}`; single.set(r, [...(single.get(r) ?? []), w]); continue; }
  const own = (film.flood ?? []).find((k) => !k.back && k.of === w.in && w.at < k.at);
  collect(w.say, w.in, w.set, undefined, (f) => {
    const row = film.rows.find((r) => r.id === w.in.split(".")[0])!; if (!rowShown(film, row, f) || (!own && covered(film, Math.max(w.at, row.show?.[0] ?? 0), f))) return null;
    const q = wordAt(film, w, f); if (!q) { const s = f >= w.at && (w.out === undefined || f < w.out) ? spotOf(film, w.in, f) : null; return s && sizeIn(film, w, s.r) <= 0 ? `its circle is ${Math.round(s.r * 2)} px wide, less than min (${w.min ?? 130})` : null; }
    if (Math.abs(q.y - q.spot.y) > q.spot.r * 0.25) return null;
    const g = blockOf(film, w).lines.flatMap(({ line, x, y }) => line.glyphs.map((p) => [x + p.x0, y + p.y0, x + p.x1, y + p.y1]));
    const box = [Math.min(...g.map((b) => b[0]!)), Math.min(...g.map((b) => b[1]!)), Math.max(...g.map((b) => b[2]!)), Math.max(...g.map((b) => b[3]!))];
    return { box: [q.x + box[0]! * q.k, q.y + box[1]! * q.k, q.x + box[2]! * q.k, q.y + box[3]! * q.k], size: q.k * 100, low: ratio(w.tone ? colour(film, w.tone, f) : inkOn(film, w.in, f), toneOf(film, w.in, f)) };
  });
}
for (const [, ws] of single) { const say = ws.map((w) => w.say).join(""), first = ws[0]!; collect(say, "letters", first.set, undefined, (f) => { const q = ws.map((w) => wordAt(film, w, f)); if (q.some((p) => !p || Math.abs(p.y - p.spot.y) > p.spot.r * 0.25) || covered(film, Math.max(...ws.map((w) => w.at)), f)) return null; const row = film.rows.find((r) => r.id === first.in.split(".")[0])!; if (!rowShown(film, row, f)) return null; const c = (i: number) => (q[i]!.k * blockOf(film, ws[i]!).cap) / 2; const xs = q.map((p, i) => p!.x - c(i)), xe = q.map((p, i) => p!.x + c(i)); return { box: [Math.min(...xs), Math.min(...q.map((p, i) => p!.y - c(i))), Math.max(...xe), Math.max(...q.map((p, i) => p!.y + c(i)))], size: Math.min(...q.map((p) => p!.k * 100)), low: Math.min(...ws.map((w) => ratio(inkOn(film, w.in, f), toneOf(film, w.in, f)))) }; }); }
const crossed = new Map<Text, number[]>();
const withAdd = (film.texts ?? []).flatMap((t) => (t.add ? [{ ...t, add: undefined, out: t.add.at, outHow: "cut" as const, outLen: 1 }, { ...t, full: t.say + t.add.say }] : [t]));
const boxes: { say: string; f: number; box: number[] }[] = [];
for (const t of withAdd) collect("full" in t ? (t.full as string) : t.say, t.behind ? "text, behind" : "text", t.set, t.last ?? (t.beats ? Math.max(...t.beats) : undefined), (f) => {
  const from = t.beats ? Math.min(...t.beats) : t.at; if (covered(film, from, f) || ("full" in t && f < t.add!.at)) return null;
  const ps = textAt(film, t, f); if (!ps.length || ps.some((p) => Math.abs(p.dy) > t.size * 0.3)) return null;
  const g = ps.flatMap((p) => p.line.glyphs.map((q) => [p.x + q.x0, p.y + p.dy + q.y0, p.x + q.x1, p.y + p.dy + q.y1])), box = [Math.min(...g.map((b) => b[0]!)), Math.min(...g.map((b) => b[1]!)), Math.max(...g.map((b) => b[2]!)), Math.max(...g.map((b) => b[3]!))];
  let low = 99, hid = 0, cut = 0;
  for (const b of g) { const mx = (b[0]! + b[2]!) / 2, my = (b[1]! + b[3]!) / 2; let on: string | null = null; for (const r of film.rows) { if (!rowShown(film, r, f) || covered(film, r.show?.[0] ?? 0, f)) continue; for (const s of stateOf(film, r.id, f).spots) { const d = Math.hypot(mx - s.x, my - s.y); if (d < s.r && toneOf(film, `${r.id}.${s.id}`, f) !== groundAt(film, f)) on = `${r.id}.${s.id}`; } } if (on && t.behind) hid++; if (on) cut++; low = Math.min(low, on ? ratio(inkOn(film, on, f), toneOf(film, on, f)) : ratio(colour(film, t.tone ?? "ink", f), groundAt(film, f))); }
  if (cut && cut < g.length && !t.behind && !t.set) { const at = crossed.get(t) ?? []; at.push(f); crossed.set(t, at); }
  if (hid > g.length * 0.07) return "a circle lies over it";
  if (!t.set && Math.abs(ps[0]!.dy) < 0.01) boxes.push({ say: t.say, f, box });
  if (t.add && f >= t.add.at) { const e = ps[0]!.right!; if (box[2]! > e + 2) hid = 1; box[2] = Math.min(box[2]!, e); if (f < t.add.at + (t.add.len ?? 20)) return null; }
  return { box, size: ps[0]!.line.size, low };
});
for (const [t, at] of crossed) if (at.length > 20) note.push(`the edge of a circle runs through "${t.say.replace(/\n/g, " ")}" for ${at.length} frames from ${at[0]}: fine while it passes, a collision at rest`);
for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i]!, b = boxes[j]!; if (a.f === b.f && a.say !== b.say && a.box[0]! < b.box[2]! && b.box[0]! < a.box[2]! && a.box[1]! < b.box[3]! && b.box[1]! < a.box[3]!) once(a.say + b.say, fault, `"${a.say}" and "${b.say}" run into each other at ${a.f}`); }
texts.sort((p, q) => p.in - q.in);

// 5. hand over
const grounds: [string, number][] = [[film.look.ground, 0]];
for (let f = 1; f < film.frames; f++) { const g = groundAt(film, f); if (g !== grounds[grounds.length - 1]![0]) grounds.push([g, f]); }
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const sounds = film.sounds.map(({ of, ...s }) => (of && !s.note ? { ...s, note: noteOf(film, spotOf(film, of, s.f).r * 2) } : s));
const sing = (film.sing ?? []).map((s) => ({ f: s.at, s: "sing", db: s.db ?? -28, hz: Array.from({ length: s.len + 1 }, (_, i) => Math.round(hzOf(spotOf(film, s.of, s.at + i).r * 2) * 10) / 10) }));
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, grounds, texts: texts.filter((t) => !t.set).map(({ sp, ...t }) => t), bed: film.bed, sounds: [...sounds, ...sing], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log("when each word can be read, largest size, lowest contrast, where (safe area and ending: flow_check):");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.low.toFixed(1)}  ${t.where.padEnd(10)} ${t.say}${t.set ? "  (set)" : ""}`);
for (const t of texts) if (!t.set && t.low < (t.size < 90 ? 4.2 : 3)) note.push(`"${t.say}" has a contrast of ${t.low.toFixed(1)} at ${t.size} px; 3 for large words, 4.2 under 90 px`);
stop();
