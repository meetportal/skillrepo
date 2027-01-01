// bun ../tools/chart_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks that the chart is honest and readable, writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Film, Say, XY, Bar, barAt, barData, colorOf, drawnTo, erasedTo, groundAt, headData, headOf, inkBox, lensAt, lifeOf, lineAt, noteAt, scaleAt, setLines, spotOf, tintAt, valueOf } from "../studio/src/v4/kits/plain-chart/film";
import { layout } from "../studio/src/v4/kits/plain-chart/type";
import { styleOf } from "../studio/src/v4/kits/plain-chart/film";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/chart_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film;
const fault: string[] = [], note: string[] = [];
const F = Array.from({ length: film.frames }, (_, f) => f);
const stop = () => { console.log(fault.map((q) => "FAULT " + q).join("\n")); process.exit(1); };
const near = (a: number, b: number, e = 1e-3) => Math.abs(a - b) < e;

// 0. names, units, colours: the film can be drawn at all
const lines = film.lines ?? [], bars = film.bars ?? [], turns = film.turns ?? [];
const names = [...lines.map((l) => l.name), ...bars.map((b) => b.name)];
names.forEach((n, i) => { if (names.indexOf(n) !== i) fault.push(`the name "${n}" is used twice`); });
for (const l of lines) {
  l.data.forEach((p, i) => { if (i && p[0] <= l.data[i - 1]![0]) fault.push(`line "${l.name}": x has to grow from point to point, but ${p[0]} follows ${l.data[i - 1]![0]}. For a steep fall let x grow by 0.1`); });
  for (const d of [...(l.draw ?? []), ...(l.erase ?? [])]) if (d.to < l.data[0]![0] || d.to > l.data[l.data.length - 1]![0]) fault.push(`line "${l.name}": draw to ${d.to} lies outside its data (${l.data[0]![0]} to ${l.data[l.data.length - 1]![0]}). \`to\` is a data x, not a frame or a part`);
}
for (const t of turns) { const isBar = bars.some((b) => b.name === t.of), k = Object.keys(t.to); if (!names.includes(t.of)) fault.push(`turn at ${t.at}: nothing is called "${t.of}"; there are: ${names.join(", ")}`); else if (isBar && k.some((q) => ["path", "rule"].includes(q))) fault.push(`turn at ${t.at}: a bar turns with { box }, { door }, { data: true } or x v base w, not ${k.join(", ")}`); else if (!isBar && !k.some((q) => ["path", "rule", "data"].includes(q))) fault.push(`turn at ${t.at}: a line turns with { rule }, { path } or { data: true }, not ${k.join(", ")}`); if ("door" in t.to && (t.to.door < 0 || t.to.door > 1)) fault.push(`turn at ${t.at}: door goes from 0 to 1`); }
for (const v of film.views) { for (const k of ["x", "y"] as const) if (v[k] && v[k]![1] <= v[k]![0]) fault.push(`view at ${v.at}: ${k} is [from, to] in data units, and to has to be larger`); if (v.follow && !names.includes(v.follow)) fault.push(`view at ${v.at} follows "${v.follow}", no line or bar has this name; there are: ${names.join(", ")}`); if (v.hold && v.hold.some((q) => q < 0 || q > 1)) fault.push(`view at ${v.at}: hold is a part of the plot, 0 to 1, y counted from below`); }
if (!film.views.length || film.views[0]!.at !== 0) fault.push("the first view has to stand at frame 0 with x and y");
const life: [string, { in?: number; out?: number }[]][] = [["says", film.says], ["notes", film.notes ?? []], ["marks", film.marks ?? []], ["dots", film.dots ?? []], ["counters", film.counters ?? []]];
for (const [what, list] of life) for (const q of list) if (q.in !== undefined && q.out !== undefined && q.out <= q.in) fault.push(`${what}: out ${q.out} comes before in ${q.in}`);
for (const s of film.says) { if ([s.at, s.within, s.over, s.along].filter(Boolean).length > 1) fault.push(`"${s.say}": use only one of at, within, over, along`); if ((s.lead ?? 1) > 4) fault.push(`"${s.say}": lead is a multiple of the size (1.06), not pixels`); if (s.words && s.words.length !== s.say.split(/\s+/).length) fault.push(`"${s.say}": words has ${s.words.length} frames for ${s.say.split(/\s+/).length} words`); for (const w of Object.keys(s.hi ?? {})) if (!s.say.split(/\s+/).map((q) => q.replace(/[.,!?:;]+$/, "")).includes(w)) fault.push(`"${s.say}": hi names "${w}", which is not a whole word of it (write it without its full stop)`); }
if (fault.length) stop();
try { for (const f of [0, Math.floor(film.frames / 2), film.frames - 1]) { film.says.forEach((s) => { inkBox(film, f, s); tintAt(film, s, f); if (s.on) colorOf(film, s.on); }); lines.forEach((l) => { tintAt(film, l, f); lineAt(film, f, l.name); colorOf(film, l.area); }); bars.forEach((b) => { tintAt(film, b, f, "quiet"); barAt(film, f, b.name); }); (film.notes ?? []).forEach((n) => noteAt(film, f, n)); (film.dots ?? []).forEach((d) => { tintAt(film, d, f); if (d.on && !d.xs) throw new Error(`dots on "${d.on}" need xs: [data x, ...]`); }); groundAt(film, f); } } catch (e) { fault.push((e as Error).message); stop(); }

// 1. the scale: one way at a time, no wobble, never still running when the reader compares
const S = F.map((f) => scaleAt(film, f));
for (const k of ["x", "y"] as const) {
  const span = S.map((s) => s[k][1] - s[k][0]), moves: { a: number; b: number; up: boolean }[] = [];
  span.forEach((v, f) => { if (!f || f && near(v / span[f - 1]!, 1, 4e-4)) return; const up = v > span[f - 1]!, last = moves[moves.length - 1]; if (last && last.b >= f - 2 && last.up === up) last.b = f; else moves.push({ a: f, b: f, up }); });
  moves.forEach((m, i) => { const p = moves[i - 1]; if (p && p.up !== m.up && m.a - p.b < 40) fault.push(`the ${k} scale wobbles: it goes ${p.up ? "wider" : "closer"} until ${p.b} and ${m.up ? "wider" : "closer"} again from ${m.a}. Leave 40 frames between, or make it one move`); });
  if (moves.length > 6) note.push(`the ${k} scale changes ${moves.length} times: a reader follows two or three`);
}
// 2. bars: they stand on their base, equal widths, nothing lost when a bar is cut
const widths = new Set(bars.filter((b) => !b.same).map((b) => b.w));
if (widths.size > 1) note.push(`bars have ${widths.size} widths (${[...widths].join(", ")}): width reads as amount, so say why`);
const footless: string[] = [];
for (const b of bars) {
  let hidden = 0;
  for (const f of F) { const q = barAt(film, f, b.name); if (!q.seen || turns.some((t) => t.of === b.name && f >= t.at && ("box" in t.to || "door" in t.to))) { hidden = 0; continue; } const d = barData(film, f, b), s = S[f]!; const cutOff = s.y[0] > d.base + 1e-6 && d.v > 0 && s.py(d.base) > 1920; hidden = cutOff ? hidden + 1 : 0; if (hidden === 45 && !footless.includes(b.name)) footless.push(b.name); }
}
if (footless.length) note.push(`without their foot on screen for 45 frames or more, so their height cannot be compared: ${footless.slice(0, 4).join(", ")}${footless.length > 4 ? ` and ${footless.length - 4} more` : ""}`);
for (const g of new Set(bars.map((b) => b.same).filter(Boolean))) {
  const parts = bars.filter((b) => b.same === g), sum = F.map((f) => parts.reduce((a, b) => { const q = barAt(film, f, b.name); return a + (q.seen ? barData(film, f, b).v * barData(film, f, b).w : 0); }, 0)), at = parts[0]!.show?.[0] ?? 0, whole = sum[at + 1]!;
  const lost = F.find((f) => f > at + 1 && Math.abs(sum[f]! - whole) > whole * 0.02 && !parts.some((p) => turns.some((t) => t.of === p.name && f >= t.at && ("box" in t.to))) && !parts.some((p) => (p.out !== undefined && f >= p.out) || (p.show && f >= p.show[1])) && !turns.some((t) => parts.some((p) => p.name === t.of) && "v" in t.to && t.to.v === 0 && f >= t.at));
  if (lost !== undefined) fault.push(`the pieces of "${g}" are ${Math.round((100 * sum[lost]!) / whole)} % of it at frame ${lost}: v times w of a piece must stay the same, and all pieces move in the same frames`);
}
// 3. lines: the head can be seen while it draws, lines keep apart from words
const onScreen = (f: number, p: XY): XY => { const [x, y, z] = lensAt(film, f); return [540 + (p[0] - x) * z, 960 + (p[1] - y) * z]; };
for (const l of lines) { if (!l.draw) continue; let away = 0; for (const f of F) { const moving = f && drawnTo(l, f) - drawnTo(l, f - 1) > 1e-6 && !turns.some((t) => t.of === l.name && f >= t.at) && !(l.out !== undefined && f >= l.out); const p = onScreen(f, headOf(film, f, l.name)); const flat = near(headData(film, f, l.name)[1], headData(film, f - 1 < 0 ? 0 : f - 1, l.name)[1], 1e-6); away = moving && !flat && (p[0] < 0 || p[0] > 1080 || p[1] < 0 || p[1] > 1920) ? away + 1 : 0; if (away === 6) fault.push(`line "${l.name}" is being drawn outside the frame at ${f}: let the view follow it`); } }
if (lines.filter((l) => !l.past && !l.out).length > 6) note.push("more than six lines: one second is not enough to read them");
// 4. words
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
/** what lies under a point at frame f, and its name: the kit paints in this order */
const under = (f: number, p: XY): [string, string] => {
  let c = groundAt(film, f), who = "the ground"; const s = S[f]!;
  for (const m of film.marks ?? []) if (m.kind === "span" && f >= (m.in ?? 0) && (m.out === undefined || f < m.out) && p[0] >= s.px(m.x[0]) && p[0] <= s.px(m.x[1]) && (m.full || (p[1] > s.plot[1] && p[1] < s.plot[1] + s.plot[3]))) { c = colorOf(film, m.color, "quiet"); who = "a span"; }
  for (const l of lines) if (l.area && (l.floor === undefined || l.floor === "frame" || p[1] < s.py(l.floor === "base" ? s.y[0] : l.floor))) { const q = lineAt(film, f, l.name); for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1]!, q[i]!]; if (p[0] >= Math.min(a[0], b[0]) && p[0] < Math.max(a[0], b[0]) && p[1] > a[1] + ((b[1] - a[1]) * (p[0] - a[0])) / (b[0] - a[0])) { c = colorOf(film, l.area); who = l.name; } } }
  for (const r of film.ranges ?? []) if (f >= (r.in ?? 0) && (r.out === undefined || f < r.out)) { const x = s.x[0] + ((p[0] - s.plot[0]) / s.plot[2]) * (s.x[1] - s.x[0]), to = r.draw ? drawnTo({ name: "", data: r.data.map((d): XY => [d[0], d[1]]), draw: r.draw }, f) : r.data[r.data.length - 1]![0]; if (x >= r.data[0]![0] && x <= to && p[1] > s.py(valueOf({ data: r.data.map((d): XY => [d[0], d[2]]), curve: r.curve }, x)) && p[1] < s.py(valueOf({ data: r.data.map((d): XY => [d[0], d[1]]), curve: r.curve }, x))) { c = colorOf(film, r.color, "quiet"); who = "a range"; } }
  for (const over of [false, true]) for (const b of bars) if (!!b.over === over) { const q = barAt(film, f, b.name), [x, y, w, h] = q.box; if (q.seen && q.door < 0.05 && p[0] >= x && p[0] <= x + w && p[1] >= y && p[1] <= y + h) { c = tintAt(film, b, f, "quiet"); who = b.name; } }
  return [c, who];
};
type Text = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean; last?: number };
const texts: Text[] = [], live: { say: string; box: (f: number) => number[]; a: number; b: number }[] = [];
const grow = (b: number[], q: number[]) => [Math.min(b[0]!, q[0]!), Math.min(b[1]!, q[1]!), Math.max(b[2]!, q[2]!), Math.max(b[3]!, q[3]!)];
const all: { s: Say; at: (f: number) => Say; kind: string }[] = [...film.says.map((s) => ({ s, at: () => s, kind: "say" })), ...(film.notes ?? []).map((n) => ({ s: noteAt(film, n.in ?? 0, n).say, at: (f: number) => noteAt(film, f, n).say, kind: "note" }))];
for (const { s, at, kind } of all) {
  const say = s.say.replace(/\n/g, " "), last = s.words ? Math.max(...s.words) : s.last;
  const seen = (f: number) => { const k = lifeOf(s, f, 0); return k.in > 0.9 && k.out > 0.5 && (s.at || s.along || spotOf(film, f, at(f)).seen); };
  const boxAt = (f: number) => { const b = inkBox(film, f, at(f)); if (s.fixed) return b; const p = onScreen(f, [b[0], b[1]]), q = onScreen(f, [b[2], b[3]]); return [...p, ...q]; };
  if (s.within && !s.clip && !s.set) { let n = 0, first = 0; for (const f of F) { const q = barAt(film, f, s.within); if (!seen(f) || !q.seen) continue; const b = inkBox(film, f, at(f)); if (b[0] < q.box[0] + 6 || b[2] > q.box[0] + q.box[2] - 6 || b[1] < q.box[1] || b[3] > q.box[1] + q.box[3]) { if (!n) first = f; n++; } } if (n > 6) fault.push(`"${say}" does not fit into the bar "${s.within}" for ${n} frames from ${first}: words keep their size when the view changes; smaller, an earlier out, or clip: true`); }
  let runNow: Text | null = null, whole = false; const poor = new Map<string, number>(), hit = new Map<string, number>();
  for (const f of F) {
    if (!seen(f)) { runNow = null; continue; }
    const q = at(f), b = boxAt(f), raw = inkBox(film, f, q), z = s.fixed ? 1 : lensAt(film, f)[2], out = b[0]! < 0 || b[2]! > 1080 || b[1]! < 0 || b[3]! > 1920 || (b[2]! - b[0]!) < 1;
    if (out && !s.set) { runNow = null; continue; }
    whole = true; const size = Math.round((s.along ? s.size : spotOf(film, f, q).size) * z);
    if (runNow) { runNow.out = f + 1; const free = (v: number[]) => Math.min(v[0]! - 70, 1010 - v[2]!, v[1]! - 270, 1300 - v[3]!); if (free(b) > Math.min(0, free(runNow.box))) runNow.box = b.map(Math.round); runNow.size = Math.max(runNow.size, size); } else texts.push((runNow = { say, in: f, out: f + 1, box: b.map(Math.round), size, ...(s.set ? { set: true } : {}), ...(last === undefined ? {} : { last }) }));
    if (s.set || f % 3) continue;
    // contrast at nine places of every line, and lines or dots that run through the words
    const color = tintAt(film, q, f), rows = s.along ? [] : setLines(film, q, spotOf(film, f, q));
    for (const r of rows) for (let i = 0; i < 9; i++) for (const part of [0.15, 0.85]) { const p: XY = [r.x + r.line.x0 + ((r.line.x1 - r.line.x0) * (i + 0.5)) / 9, r.y - r.line.xh * part]; if (s.rot) continue; const win = spotOf(film, f, q).clip; if (win && (p[1] < win[1] || p[1] > win[1] + win[3] || p[0] < win[0] || p[0] > win[0] + win[2])) continue; const [c, who] = under(f, p); const mine = s.flip && who === s.flip.by ? colorOf(film, s.flip.color) : color; if (ratio(mine, c) < 4.5) { const k = `${who}, ${ratio(mine, c).toFixed(1)} to 1`; poor.set(k, (poor.get(k) ?? 0) + 1); } }
    if (!s.along && !s.rot) for (const l of lines) { const gone = l.out !== undefined && f >= l.out; if (gone || (l.width === 0 && s.within)) continue; const w = (l.width ?? 11) / 2 + 4, p = lineAt(film, f, l.name); if (p.some((c, i) => { const n = p[i + 1] ?? c; for (let u = 0; u < 1; u += 0.2) { const X = c[0] + (n[0] - c[0]) * u, Y = c[1] + (n[1] - c[1]) * u; if (rows.some((r) => X > r.x + r.line.x0 - w && X < r.x + r.line.x1 + w && Y > r.y - r.line.xh - w && Y < r.y - r.line.xh * 0.12)) return true; } return false; })) hit.set(l.name, (hit.get(l.name) ?? 0) + 3); }
    void raw;
  }
  for (const [who, n] of poor) if (n > 6) fault.push(`"${say}" is hard to read on ${who}, needs 4.5${who.startsWith("the ground") ? "" : "; give it a color for this place or flip: { by, color }"}`);
  for (const [who, n] of hit) if (n >= 9 && !(s.flip?.by === who)) fault.push(`the line "${who}" runs through "${say}" for ${n} frames`);
  if (!whole && !s.set) fault.push(`"${say}" is never whole on screen`);
  const a = Math.min(...(s.words ?? [s.in ?? 0])), b = s.out ?? film.frames;
  live.push({ say, a: a + 6, b: b - 4, box: (f) => (seen(f) ? boxAt(f) : [0, 0, 0, 0]) }); void kind;
}
for (const c of film.counters ?? []) {
  if (c.values.length !== c.at.length) fault.push(`counter "${c.values[0]}": ${c.values.length} values and ${c.at.length} frames in at`);
  if (c.values.some((v) => /\d/.test(v)) && !c.source) fault.push(`counter "${c.values.find((v) => /\d/.test(v))}": figures need \`source\`, the place they come from`);
  c.values.forEach((v, i) => { const l = layout(v, styleOf(film, c)), w = l.x1 - l.x0, x = c.align === "l" ? c.x : c.align === "r" ? c.x - w : c.x - w / 2, box = [x, c.y - l.cap, x + w, c.y].map(Math.round), a = c.at[i]! + (i ? (c.len ?? 14) : 10), b = c.at[i + 1] ?? c.out ?? film.frames; texts.push({ say: v, in: a, out: b, box, size: c.size }); live.push({ say: v, a, b, box: () => box }); const g = under(Math.min(film.frames - 1, Math.floor((a + b) / 2)), [540, c.y - l.xh / 2])[0]; if (ratio(colorOf(film, c.color), g) < 4.5) fault.push(`"${v}" is hard to read, ${ratio(colorOf(film, c.color), g).toFixed(1)} to 1`); });
}
// axis words count as words that may not be covered: not by another word, and not half by a bar
const ax = film.axis;
if (ax) {
  const c = colorOf(film, ax.color); if (ratio(c, groundAt(film, ax.in ?? 0)) < 4.5) fault.push(`the axis words have ${ratio(c, groundAt(film, ax.in ?? 0)).toFixed(1)} to 1 against the ground, need 4.5`);
  if ((ax.size ?? 46) < 44) fault.push("axis words under 44 px");
  const cap = layout("H", styleOf(film, { size: ax.size ?? 46 })).cap;
  for (const k of ["x", "y"] as const) { const side = ax[k]; for (const [v, w, when] of side?.words ?? []) {
    if (/\d/.test(w) && !film.look.source) fault.push(`axis word "${w}" has a digit: write look.source: "where the figures come from", or use words`);
    const l = layout(w, styleOf(film, { size: ax.size ?? 46 })), W = l.x1 - l.x0;
    live.push({ say: `axis: ${w}`, a: Math.max((ax.in ?? 0) + 14, (when?.[0] ?? 0) + 6), b: Math.min(ax.out ?? film.frames, when?.[1] ?? film.frames), box: (f) => { const s = S[f]!, [x, y, pw, ph] = s.plot; let b: number[]; if (k === "x") { const p = s.px(v); if (p < x - 20 || p > x + pw + 20) return [0, 0, 0, 0]; const base = side!.side === "high" ? y - 30 : y + ph + 30 + cap, x0 = p < x + 60 ? x : p > x + pw - 60 ? x + pw - W : p - W / 2; b = [x0, base - cap, x0 + W, base]; } else { const p = s.py(v); if (p < y - 20 || p > y + ph + 20) return [0, 0, 0, 0]; const base = side!.rules ? p - 16 : p + cap / 2, x0 = side!.side === "high" ? x + pw - W - (side!.rules ? 0 : 26) : x + (side!.rules ? 0 : 26); b = [x0, base - cap, x0 + W, base]; } return [...onScreen(f, [b[0]!, b[1]!]), ...onScreen(f, [b[2]!, b[3]!])]; } });
  } }
  for (const q of live.filter((l) => l.say.startsWith("axis: "))) for (const b of bars) { let n = 0, first = 0; for (let f = Math.max(0, q.a); f < Math.min(film.frames, q.b); f += 2) { const v = barAt(film, f, b.name), z = q.box(f); if (!v.seen || z[2]! - z[0]! < 1) continue; const [p0, p1] = [onScreen(f, [v.box[0], v.box[1]]), onScreen(f, [v.box[0] + v.box[2], v.box[1] + v.box[3]])]; if (z[0]! < p1[0] && z[2]! > p0[0] && z[1]! < p1[1] && z[3]! > p0[1]) { if (!n) first = f; n += 2; } } if (n > 14) fault.push(`the bar "${b.name}" covers "${q.say}" for ${n} frames from ${first}: give the word its frames, [value, word, [from, to]], or put the words on the other side`); }
  // axis words are painted over areas: do they keep their contrast there?
  for (const q of live.filter((l) => l.say.startsWith("axis: "))) { let n = 0, first = 0; for (let f = Math.max(0, q.a); f < Math.min(film.frames, q.b); f += 4) { const z = q.box(f), was = lines.some((l) => l.area); if (!was || z[2]! - z[0]! < 1 || film.lens?.length) continue; const mid = (z[1]! + z[3]!) / 2, bad = [0.1, 0.5, 0.9].filter((u) => { const [col, who] = under(f, [z[0]! + (z[2]! - z[0]!) * u, mid]); return lines.some((l) => l.name === who) && ratio(c, col) < 4.5; }).length; if (bad) { if (!n) first = f; n += 4; } } if (n > 30) fault.push(`"${q.say}" stands on an area and is hard to read there for ${n} frames from ${first}: axis.color for the whole axis, the other side, or frames for this word`); }
  if (ax.x?.words?.some(([v]) => typeof v !== "number") || ax.y?.words?.some(([v]) => typeof v !== "number")) fault.push("axis words are [data value, word]");
}
for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const p = live[i]!, q = live[j]!; let n = 0, first = 0; for (let f = Math.max(0, p.a, q.a); f < Math.min(film.frames, p.b, q.b); f += 2) { const a = p.box(f), b = q.box(f); if (a[2]! - a[0]! > 1 && b[2]! - b[0]! > 1 && a[0]! < b[2]! - 2 && b[0]! < a[2]! - 2 && a[1]! < b[3]! - 2 && b[1]! < a[3]! - 2) { if (!n) first = f; n += 2; } } if (n > 6) fault.push(`"${p.say}" and "${q.say}" lie on each other for ${n} frames from ${first}`); }
if (!film.says.some((s) => s.note) && !film.look.source) fault.push("nothing says that this is a drawing: give one small line note: true (\"a drawing, not a measurement\"), or look.source when the data is real");
for (const t of film.says) if (/\d/.test(t.say) && !film.look.source) fault.push(`"${t.say}" has a digit`);

// 5. contacts and their sound
const events: [number, string][] = [];
for (const b of bars) if (b.in !== undefined && b.len !== 0) events.push([Math.max(0, b.in) + (b.curve === "fall" || b.curve === "hand" ? (b.len ?? 16) : 0), `bar "${b.name}"`]);
for (const n of film.notes ?? []) if (n.in !== undefined) events.push([n.in, `note "${n.say}"`]);
for (const t of turns) events.push([t.at, `turn of "${t.of}"`]);
const silent = events.filter(([f, w], i) => !film.sounds.some((s) => f >= s.f - 3 && f <= s.f + (s.len ?? 0) + 3) && events.findIndex(([g, v]) => v.slice(0, 6) === w.slice(0, 6) && Math.abs(g - f) <= 8) === i);
if (silent.length) note.push(`no sound near: ${silent.map(([f, w]) => `${w} ${f}`).join(", ")}`);

// 6. for the other tools: `trace` gets the pitch of the data
const semi = (n: string) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) throw new Error(`note "${n}"`); return ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as Record<string, number>)[m[1]!]! + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (Number(m[3]) + 1); };
const sounds = film.sounds.map((c) => { if (c.s !== "trace") return c; if (!c.line || !c.len) { fault.push(`trace at ${c.f} needs line and len`); return c; } const l = lines.find((q) => q.name === c.line); if (!l) { fault.push(`trace at ${c.f}: no line "${c.line}"`); return c; } const vs = l.data.map((p) => p[1]), lo = Math.min(...vs), hi = Math.max(...vs), a = semi(c.low ?? "D3"), b = semi(c.high ?? "D5"); return { ...c, pitch: Array.from({ length: c.len + 1 }, (_, k) => Math.round((a + ((b - a) * (headData(film, c.f + k, c.line!)[1] - lo)) / (hi - lo || 1)) * 1000) / 1000) }; });
for (const s of film.sounds) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} is outside the film`);
texts.sort((a, b) => a.in - b.in);
// passing by for a moment (the view glides) counts only if the words were never read
const kept = texts.filter((t, i) => { const need = 10 + 6 * t.say.split(/\s+/).length, others = texts.filter((q, j) => j !== i && q.say === t.say && q.out - q.in >= need); return !(others.length && t.out - t.in < need); });
const grounds = film.grounds?.length ? [[colorOf(film, "ground"), 0], ...film.grounds.map(([c, at]) => [colorOf(film, c), at])] : [[colorOf(film, "ground"), 0]];
const dir = path.resolve(import.meta.dir, "..", "reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ source: film.look.source, frames: film.frames, rest_from: film.rest_from, grounds, texts: kept, bed: film.bed, sounds, fx_db: film.fx_db, bed_db: film.bed_db, contact: events.map(([f]) => f) }, null, 1));
console.log("when each word can be read:"); for (const t of kept) console.log(`${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.say}${t.set ? "  (set piece)" : ""}`);
void erasedTo; void ({} as Bar);
console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean");
process.exit(fault.length ? 1 : 0);
