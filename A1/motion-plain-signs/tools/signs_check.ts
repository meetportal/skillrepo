// From studio/:  bun ../tools/signs_check.ts src/v4/reel<NN>/film.ts        plays the film without drawing it and writes reels/<id>/film.json
//                bun ../tools/signs_check.ts --signs [name ...]              weight, size and gaps of the signs of the kit
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { contrast, CURVES } from "../studio/src/v4/kits/plain-signs/ease";
import { ACTS, actor, blocksOf, boxOf, cellsOf, type Film, isOn, lenOf, placeOf, styleOf, viewAt, wordAt, wordBox, wordOut } from "../studio/src/v4/kits/plain-signs/film";
import { bounds, type Pt, type Sign } from "../studio/src/v4/kits/plain-signs/shape";
import { pairs } from "../studio/src/v4/kits/plain-signs/morph";
import { sign, SIGNS, START_SET } from "../studio/src/v4/kits/plain-signs/signs";
import { line } from "../studio/src/v4/kits/plain-signs/type";

const fault: string[] = [], note: string[] = [];
const end = () => { console.log([...new Set([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)])].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
// outlines on a raster of 8 points a unit; arcs are close enough as their corners cut off
const arcs = (p: Pt[]): Pt[] => p.flatMap((b, i) => { const r = b[2] ?? 0; if (r < 0.3) return [b]; const a = p[(i - 1 + p.length) % p.length]!, c = p[(i + 1) % p.length]!, la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), u = [(a[0] - b[0]) / la, (a[1] - b[1]) / la], v = [(c[0] - b[0]) / lc, (c[1] - b[1]) / lc], an = Math.acos(Math.max(-1, Math.min(1, u[0]! * v[0]! + u[1]! * v[1]!))), d = Math.min(r / Math.tan(an / 2), (a[2] ?? 0) > 0.3 ? la / 2 : la, (c[2] ?? 0) > 0.3 ? lc / 2 : lc), P = [b[0] + u[0]! * d, b[1] + u[1]! * d], Q = [b[0] + v[0]! * d, b[1] + v[1]! * d]; return Array.from({ length: 9 }, (_, k): Pt => { const t = k / 8, w = Math.sin(an / 2), A = (1 - t) ** 2, B = 2 * t * (1 - t) * w, C = t * t, s = A + B + C; return [(A * P[0]! + B * b[0] + C * Q[0]!) / s, (A * P[1]! + B * b[1] + C * Q[1]!) / s]; }); });
const inside = (p: Pt[], x: number, y: number) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i]!, b = p[j]!; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) k = !k; } return k; };
const near = (p: Pt[], q: Pt[]) => { let m = Infinity; const seg = (v: Pt, a: Pt, b: Pt) => { const l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = l ? Math.max(0, Math.min(1, ((v[0] - a[0]) * (b[0] - a[0]) + (v[1] - a[1]) * (b[1] - a[1])) / l)) : 0; return Math.hypot(v[0] - a[0] - t * (b[0] - a[0]), v[1] - a[1] - t * (b[1] - a[1])); }; for (const [s, t] of [[p, q], [q, p]] as const) for (const v of s) for (let i = 0; i < t.length; i++) m = Math.min(m, seg(v, t[i]!, t[(i + 1) % t.length]!)); return m; };
const look = (name: string, s: Sign) => {
  const q = Object.entries(s).map(([k, v]) => ({ k, ink: v.ink ?? "ink", p: arcs(v.p), hole: v.hole && arcs(v.hole) })), black = q.filter((v) => v.ink === "ink"), b = bounds(black.map((v) => v.p));
  let n = 0, all = 0; for (let y = -16; y < 16; y += 0.25) for (let x = -16; x < 16; x += 0.25) { all++; let on = false; for (const v of q) if (inside(v.p, x + 0.12, y + 0.12) && !(v.hole && inside(v.hole, x + 0.12, y + 0.12))) on = v.ink === "ink"; if (on) n++; }
  const weight = n / all, say: string[] = []; let gap = Infinity;
  black.forEach((u, i) => black.slice(i + 1).forEach((v) => { const d = near(u.p, v.p); if (d < 0.02 || d < gap) gap = d; if (d < 1.2) say.push(`blocks ${u.k} and ${v.k} are ${d.toFixed(1)} apart, the family has 1.5`); }));
  const lim = name.includes(":") ? 17 : 15.2;
  if (!START_SET.has(name)) return { weight, b, gap, say };   // a sign of the film may be as large and as light as it likes
  if (Math.min(b.x0, b.y0) < -lim || Math.max(b.x1, b.y1) > lim) say.push("ink leaves the grid (inside -14 to 14)");
  if (Math.max(b.x1 - b.x0, b.y1 - b.y0) < 24 && !/^(dot|minus|equals)/.test(name)) say.push(`only ${Math.max(b.x1 - b.x0, b.y1 - b.y0).toFixed(0)} units large, others fill 28`);
  if (weight < 0.13 && !/^(dot|minus)/.test(name)) say.push(`light: ${(100 * weight).toFixed(0)} % ink, the family has 15 to 50`);
  if (q.length > 11) say.push(`${q.length} blocks: too much to read at a glance`);
  return { weight, b, gap, say };
};
if (process.argv[2] === "--signs") {
  for (const n of process.argv.length > 3 ? process.argv.slice(3) : Object.keys(SIGNS)) { const q = look(n, sign(n)); console.log(`${n.padEnd(16)} ink ${(100 * q.weight).toFixed(0).padStart(2)} %  ${q.b.x0.toFixed(1)} ${q.b.y0.toFixed(1)} ${q.b.x1.toFixed(1)} ${q.b.y1.toFixed(1)}  gap ${Number.isFinite(q.gap) ? q.gap.toFixed(2) : "-"}${q.say.map((v) => "\n   NOTE " + v).join("")}`); }
  process.exit(0);
}
const file = process.argv[2];
if (!file) { console.error("usage, from studio/: bun ../tools/signs_check.ts src/v4/reel<NN>/film.ts   or   --signs"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, HEX = /^#[0-9a-fA-F]{6}$/, L = film.look, last = film.frames;
for (const k of ["ground", "ink", "paper"] as const) if (!HEX.test(L?.[k] ?? "")) fault.push(`look.${k} has to be "#rrggbb", is ${JSON.stringify(L?.[k])}`);
if (L.accent !== undefined && !HEX.test(L.accent)) fault.push(`look.accent has to be "#rrggbb"`);
const color = (c: string | undefined, who: string) => { if (c === undefined) return; if (!HEX.test(c) && !["ink", "paper", "ground", "accent"].includes(c)) fault.push(`${who}: "${c}" is no colour; use ink, paper, ground, accent or "#rrggbb"`); if (c === "accent" && !L.accent) fault.push(`${who}: look has no accent`); };
const keys = (o: object, ok: string, who: string) => { const s = new Set(ok.split(" ")); for (const k of Object.keys(o)) if (!s.has(k)) fault.push(`${who}: there is no property "${k}"; there are ${ok.split(" ").join(", ")}`); };
const one = (v: unknown, ok: readonly string[], who: string) => { if (v !== undefined && !ok.includes(v as string)) fault.push(`${who} is "${v}"; possible are ${ok.join(", ")}`); };
const frame = (v: unknown, who: string) => { if (!Number.isFinite(v)) fault.push(`${who} has to be a frame number, is ${JSON.stringify(v)}`); };
const DIR = ["left", "right", "up", "down"], tryIt = (who: string, fn: () => unknown) => { try { fn(); return true; } catch (e) { fault.push(`${who}: ${(e as Error).message}`); return false; } };
keys(film, "id frames look signs words view grounds rest_from bed sounds", "film");
frame(film.rest_from, "rest_from"); if (film.rest_from >= last) fault.push("rest_from is the frame of the last information and lies before the end");
const ids = film.signs.map((a) => a.id); ids.forEach((v, i) => { if (ids.indexOf(v) !== i) fault.push(`two signs are called "${v}"`); });
let good = true;
for (const a of film.signs) {
  const who = `sign ${a.id}`;
  keys(a, "id sign x y size rot ink at in len wave first plate plateInk grid inside with do out over", who);
  one(a.in, ["cut", "grow", "build", "rise", "drop", "left", "right"], `${who}: in`); one(a.plate, ["round", "square", "wide", "tall"], `${who}: plate`); one(a.out?.how, ["cut", "shrink", "drop", "up", "left", "right"], `${who}: out.how`); color(a.ink, who); color(a.plateInk, who);
  if (a.grid) keys(a.grid, "cols rows dx dy", `${who}: grid`); if (a.out) { keys(a.out, "at len how wave", `${who}: out`); frame(a.out.at, `${who}: out.at`); }
  if (!tryIt(who, () => sign(a.sign))) { good = false; continue; }
  if (a.with) good = tryIt(who, () => actor(film, a.with!)) && good;
  if (a.inside) good = tryIt(who, () => { const o = actor(film, a.inside!.of); for (const n of [o.sign, ...(o.do ?? []).flatMap((d) => d.to ?? [])]) if (!sign(n)[a.inside!.under]) throw new Error(`"${n}" has no block "${a.inside!.under}"; it has ${Object.keys(sign(n)).join(", ")}`); }) && good;
  let name = a.sign, until = -1e9, at0 = -1e9;
  for (const d of a.do ?? []) {
    const w = `${who} at ${d.at}`;
    keys(d, "at len curve to how part spin dir act only by x y size rot ink wave first snd", w); frame(d.at, w); one(d.how, ["morph", "flip", "slide", "cut"], `${w}: how`); one(d.act, ACTS, `${w}: act`); one(d.dir, DIR, `${w}: dir`); one(d.curve, Object.keys(CURVES), `${w}: curve`); color(d.ink, w);
    if (d.at < at0) fault.push(`${w}: comes after ${at0} in the list; keep the order of time`); at0 = d.at;
    if (!d.to && !d.act && d.x === undefined && d.y === undefined && d.size === undefined && d.rot === undefined && !d.ink) fault.push(`${w}: does nothing; give to, act, x, y, size, rot or ink`);
    if (d.act && (d.x !== undefined || d.y !== undefined || d.size !== undefined)) note.push(`${w}: act and a move share one len; better two entries`);
    if (d.to) {
      if (!tryIt(w, () => pairs(sign(name), sign(d.to!), d.part))) { good = false; continue; }
      if (d.at < until) fault.push(`${w}: the change before it is not finished (ends at ${until})`);
      if (d.at - until < 15 && until > 0) note.push(`${w}: "${name}" stands only ${d.at - until} frames; a sign needs about 15 to be understood`);
      until = d.at + (d.how === "cut" ? 0 : lenOf(d)); name = d.to;
    }
    if (d.only && !d.only.every((k) => sign(name)[k])) { fault.push(`${w}: only names blocks "${name}" does not have; it has ${Object.keys(sign(name)).join(", ")}`); }
    if (a.out && d.at >= a.out.at) fault.push(`${w}: after the sign has gone (${a.out.at})`);
  }
}
for (const [i, w] of film.words.entries()) {
  const who = `word ${i} "${w.say}"`;
  keys(w, "id say x y size align at in len by gap beats out ink font wght track rot do on set", who); one(w.align, ["l", "c", "r"], `${who}: align`); one(w.in, ["cut", ...DIR], `${who}: in`); one(w.by, ["line", "word"], `${who}: by`); color(w.ink, who);
  if (typeof w.out === "object") one(w.out.how, ["cut", ...DIR], `${who}: out.how`);
  good = tryIt(who, () => { for (const s of [w.say, ...(w.do ?? []).flatMap((d) => d.say ?? [])]) if (!line(s, styleOf(film, w)).length) throw new Error("is empty"); if (w.on) actor(film, w.on); }) && good;
  for (const d of w.do ?? []) { keys(d, "at len curve x y size say from ink", `${who} at ${d.at}`); one(d.from, DIR, `${who}: from`); one(d.curve, Object.keys(CURVES), `${who}: curve`); color(d.ink, who); }
}
for (const g of film.grounds ?? []) { color(g.color, `ground at ${g.at}`); one(g.how, ["cut", "disc", ...DIR], `ground at ${g.at}: how`); }
for (const v of film.view ?? []) if (v.v.length !== 3 || !(v.v[2] > 0)) fault.push(`view at ${v.at}: v is [x, y, zoom], zoom above 0`);
if (!good || fault.length) end();

const hex = (c: string): string => (c.startsWith("#") ? c : ((L as unknown as Record<string, string>)[c] ?? L.ink)), groundAt = (f: number) => { let g = L.ground; for (const q of film.grounds ?? []) if (f >= q.at + (q.how && q.how !== "cut" ? (q.len ?? 14) / 2 : 0)) g = hex(q.color); return g; };
const onPicture = (b: number[], f: number) => { const [x, y, z] = viewAt(film, f); return [540 + (b[0]! - x) * z, 960 + (b[1]! - y) * z, 540 + (b[2]! - x) * z, 960 + (b[3]! - y) * z].map(Math.round) as [number, number, number, number]; };
const names = new Set(film.signs.flatMap((a) => [a.sign, ...(a.do ?? []).flatMap((d) => d.to ?? [])]));
for (const n of names) for (const s of look(n, sign(n)).say) note.push(`sign "${n}": ${s}`);
// the sign as a picture: size and rest
for (const a of film.signs) {
  const from = Math.max(0, a.at ?? 0), to = Math.min(last, a.out?.at ?? last);
  if (to <= from) fault.push(`sign ${a.id} is never seen (${from} to ${to})`);
  for (let f = from; f < to; f += 4) for (let i = 0; i < cellsOf(a); i++) { if (!isOn(a, f, i)) continue; const p = placeOf(film, a, f, i); if (!(p.s > -1)) fault.push(`sign ${a.id} has no size at ${f}`); }
}
// a word and a sign on each other, looked at while both stand
for (const w of film.words) {
  if (w.on || w.set) continue;
  const from = (w.at ?? 0) + 14, to = Math.min(last, wordOut(w)?.at ?? last);
  for (const a of film.signs) {
    if (a.ink && a.ink === w.ink) continue;
    let hits = 0;
    for (let f = from; f < to; f += 5) {
      const b = wordBox(film, w, f); let hit = false, close = false;
      for (let i = 0; i < cellsOf(a); i++) if (isOn(a, f, i) && !(a.out && f >= a.out.at)) { const q = boxOf(film, a, f, i), g = (m: number) => b[0] < q[2] + m && b[2] > q[0] - m && b[1] < q[3] + m && b[3] > q[1] - m; if (g(-6)) hit = true; else if (g(34)) close = true; }
      if (hit && ++hits >= 3) { (a.plate || w.ink ? note : fault).push(`"${w.say}" lies on the sign ${a.id} at ${f} (say on: "${a.id}" if it belongs on it, set: true if that is meant)`); break; }
      if (close && f > from + 10) { note.push(`"${w.say}" stands less than 34 px from the sign ${a.id} at ${f}`); break; }
    }
  }
}
// how long nothing at all happens
const key = (f: number) => JSON.stringify([film.signs.filter((a) => isOn(a, f) || cellsOf(a) > 1).map((a) => [boxOf(film, a, f).map((v) => Math.round(v * 2)), blocksOf(a, f).now.flatMap((q) => q.p.flatMap((v) => [Math.round(v[0] * 10), Math.round(v[1] * 10)]))]), film.words.filter((w) => f >= (w.at ?? 0) && f < (wordOut(w)?.at ?? last)).map((w) => [w.say, JSON.stringify(wordAt(w, f)), f < (w.at ?? 0) + 9]), viewAt(film, f).map((v) => Math.round(v * 200))]);
let still = 0, prev = ""; const quiet: string[] = [];
for (let f = 0; f <= last; f++) { const k = f < last ? key(f) : "end"; if (k === prev) still++; else { if (still > 45) quiet.push(`${f - still} to ${f}`); still = 0; } prev = k; }
if (quiet.length) note.push(`nothing moves from ${quiet.join(", ")}`);
// words
const texts: object[] = [], list: string[] = [];
film.words.forEach((w) => {
  const at = w.at ?? 0, out = Math.min(last, wordOut(w)?.at ?? last), says = [{ say: w.say, at, len: w.in === "cut" ? 0 : (w.len ?? 9) + (w.by === "word" ? (line(w.say, styleOf(film, w)).length - 1) * (w.gap ?? 4) : 0) }, ...(w.do ?? []).flatMap((d) => (d.say ? [{ say: d.say, at: d.at, len: d.len ?? 14 }] : []))];
  says.forEach((s, i) => {
    const o = says[i + 1]?.at ?? out;
    // where the word rests: the box it keeps longest
    const seen = new Map<string, { n: number; f: number; b: [number, number, number, number] }>();
    for (let q = Math.min(o - 1, s.at + s.len); q < o; q++) { const bq = onPicture(wordBox(film, w, q), q), k = bq.map((v) => Math.round(v / 6)).join(), h = seen.get(k); if (h) h.n++; else seen.set(k, { n: 1, f: q, b: bq }); }
    const { f, b } = [...seen.values()].sort((p, q) => q.n - p.n)[0]!, z = viewAt(film, f)[2], on = w.on ? placeOf(film, actor(film, w.on), f).s / 32 : 1, size = Math.round(wordAt(w, f).size * z * on);
    const c = contrast(hex(w.ink ?? (w.on ? groundAt(f) : "ink")), w.on ? hex(actor(film, w.on).ink ?? "ink") : w.set ? "#000000" : groundAt(f));
    if (!w.set && !(w.rot && w.ink) && c < (size >= 90 ? 3 : 4.5)) fault.push(`"${s.say}" has a contrast of ${c.toFixed(1)}, needs ${size >= 90 ? 3 : 4.5}`);
    const beats = w.beats && i === 0 ? { last: Math.max(...w.beats) } : {};
    texts.push({ say: s.say, in: s.at, out: o, box: b, size, ...beats, ...(w.set ? { set: true } : {}) });
    list.push(`${String(s.at).padStart(4)} to ${String(o).padStart(4)}  ${size} px  ${s.say}`);
  });
});
// every landing makes a sound: what has none yet gets a small one
const NOTES: Partial<Record<string, { s: string; note: string; db: number; off?: number }>> = { hop: { s: "tap", note: "A3", db: -28 }, bump: { s: "thud", note: "D3", db: -24 }, refuse: { s: "rim", note: "D4", db: -28 }, tip: { s: "stamp", note: "D3", db: -22 }, nod: { s: "tick", note: "A4", db: -32 }, press: { s: "click", note: "D4", db: -24 }, ring: { s: "glass", note: "A5", db: -24 }, spin: { s: "air", note: "D4", db: -30 }, jolt: { s: "thud", note: "A2", db: -24 } };
const sounds = [...(film.sounds ?? [])], put = (f: number, s: { s: string; note: string; db: number }, len?: number) => { f = Math.round(f); if (f > 0 && f < last - 1 && !sounds.some((q) => Math.abs(q.f - f) <= 3)) sounds.push({ f, ...s, ...(len ? { len } : {}) }); };
for (const a of film.signs) {
  if (a.in && a.in !== "cut" && (a.at ?? 0) > 0) put((a.at ?? 0) + (a.in === "drop" ? a.len ?? 10 : 2), a.in === "drop" ? { s: "stamp", note: "D3", db: -23 } : { s: "pop", note: "D4", db: -30 });
  for (const d of a.do ?? []) { if (d.snd === false) continue; const len = lenOf(d); if (d.act && NOTES[d.act]) put(d.at + { hop: 0.74, bump: 0.35, tip: 0.72, spin: 0.5, jolt: 0, nod: 0.25, refuse: 0.12, press: 0.3, ring: 0.1, peek: 0, push: 0 }[d.act] * len, NOTES[d.act]!, d.act === "spin" ? len : undefined); if (d.to) put(d.at + (d.how === "cut" ? 0 : len * 0.8), { s: d.how === "flip" ? "land" : "click", note: "D4", db: -28 }); if (!d.act && !d.to && (d.x !== undefined || d.y !== undefined)) put(d.at + len * 0.3, { s: "air", note: "D4", db: -36 }, len); }
  if (a.out && a.out.how === "drop") put(a.out.at + 7, { s: "deep", note: "D2", db: -28 });
}
sounds.sort((p, q) => p.f - q.f);
const grounds: [string, number][] = [[L.ground, 0], ...(film.grounds ?? []).map((g): [string, number] => [hex(g.color), g.at])];
const reel = path.resolve("../reels", film.id); mkdirSync(reel, { recursive: true });
writeFileSync(path.join(reel, "film.json"), JSON.stringify({ frames: last, rest_from: film.rest_from, grounds, texts, bed: film.bed ?? [], sounds }, null, 1) + "\n");
console.log(list.join("\n")); end();
