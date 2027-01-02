// bun ../tools/credit_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks a roll as a reader gets it, writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Drawn, Film, picture, setsOf, tickSounds } from "../studio/src/v4/kits/credit-roll/film";
import { faceNames, faceOf } from "../studio/src/v4/kits/credit-roll/type";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/credit_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, L = film?.look, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
if (!film || !L) { fault.push(`${file} must export "film" with a "look"`); stop(); }
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const isColor = (c: unknown) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

// 1. names, unknown keys, values of the wrong kind
const KEY = { film: "id frames look rolls rest_from bed sounds ticks fx_db bed_db", look: "ground ink accent dim face wght roleWght size roleSize roleTrack track roleCase gap fade", roll: "id y lines keys fade", key: "at v len to y even give",
  line: "id text role name names cast crowd rows widen cols spread rule thick open flat space ground ink accent empty set hinge x gap inner lead size fit roleSize wght slope track pairs color roleColor free set_piece do" };
const ACT: Record<string, string> = { stay: "y until", gate: "y until press", strike: "part color", late: "text side size color slope", drop: "part to", fill: "text from color", leave: "part x y rot s curve", aside: "x align s", swap: "", nod: "deep", grow: "s", open: "to", close: "", show: "part", hide: "part", tint: "color part" };
const MUST: Record<string, string> = { late: "text", drop: "part", fill: "text", leave: "x y", aside: "x", grow: "s", tint: "color" };
const WORD: Record<string, string[]> = { set: ["centre", "hinge", "left", "right"], slope: ["roman", "italic"], side: ["under", "over", "instead", "after"], from: ["top", "bottom", "left", "right"], align: ["l", "c", "r"], curve: ["glide", "hand", "soft", "fall", "land", "even", "cut"], roleCase: ["upper", "asis"] };
const keys = (o: object, allowed: string, label: string) => { for (const k of Object.keys(o)) if (!allowed.split(" ").includes(k)) fault.push(`${label}: "${k}" does not exist. There are: ${allowed}`); };
const words = (o: Record<string, unknown>, names: string[], label: string) => { for (const n of names) if (o[n] !== undefined && !WORD[n]!.includes(o[n] as string)) fault.push(`${label}: ${n} "${o[n]}" does not exist. Use ${WORD[n]!.join(", ")}`); };
const nums = (o: Record<string, unknown>, names: string, label: string) => { for (const n of names.split(" ")) if (o[n] !== undefined && (typeof o[n] !== "number" || !Number.isFinite(o[n]))) fault.push(`${label}: ${n} must be a number, it is ${JSON.stringify(o[n])}`); };
const colors = (o: Record<string, unknown>, names: string, label: string, named = true) => { for (const n of names.split(" ")) if (o[n] !== undefined && !isColor(o[n]) && !(named && ["ink", "accent", "dim"].includes(o[n] as string))) fault.push(`${label}: ${n} "${o[n]}" is not a colour like #F3E4CE${named ? ' or "ink", "accent", "dim"' : ""}`); };
keys(film, KEY.film, "film"); keys(L, KEY.look, "look"); colors(L as never, "ground ink accent dim", "look", false); words(L as never, ["roleCase"], "look"); nums(film as never, "frames rest_from", "film");
if (!faceNames().includes(L.face)) fault.push(`look: face "${L.face}" does not exist. There are: ${faceNames().join(", ")}; others come in with addFace`);
if (!Array.isArray(film.rolls) || !film.rolls.length) { fault.push("film.rolls is empty"); stop(); }
for (const [ri, r] of film.rolls.entries()) {
  const rl = `roll "${r.id ?? ri}"`; keys(r, KEY.roll, rl); nums(r as never, "y", rl); if (r.y === undefined) fault.push(`${rl}: "y" (where the first line stands at frame 0) is missing`);
  const seen = new Map<string, number>();
  for (const [i, l] of (r.lines ?? []).entries()) {
    const q = l as Record<string, unknown>, ll = `${rl}, line ${l.id ? `"${l.id}"` : i} (${(l.text ?? l.name ?? l.role ?? Object.keys(l)[0] ?? "").toString().slice(0, 24)})`;
    keys(l, KEY.line, ll); words(q, ["set", "slope"], ll); nums(q, "rows spread rule thick open flat space empty hinge x gap inner lead size fit roleSize wght track", ll); colors(q, "color roleColor ground", ll);
    if (l.id) { if (seen.has(l.id)) fault.push(`${ll}: two lines are called "${l.id}"`); seen.set(l.id, i); }
    if (l.slope === "italic" && faceNames().includes(L.face) && !faceOf(L.face).italic) fault.push(`${ll}: the typeface "${L.face}" has no italic`);
    if (l.empty !== undefined && !(l.do ?? []).some((a) => a.act === "fill")) note.push(`${ll}: an empty place that is never filled; if it is meant, good`);
    if (["text", "role", "name", "names", "cast", "crowd", "cols", "rule", "space", "ground", "empty"].every((k) => q[k] === undefined)) fault.push(`${ll}: has nothing to show. Give text, role and name, names, cast, crowd, cols, rule, space or ground`);
    for (const a of l.do ?? []) {
      const al = `${ll}, act "${a.act}"`; if (!(a.act in ACT)) { fault.push(`${al} does not exist. There are: ${Object.keys(ACT).join(" ")}`); continue; }
      keys(a, `act at len ${ACT[a.act]}`.trim(), al); words(a as never, ["side", "from", "align", "curve", "slope"], al); colors(a as never, "color", al);
      if (a.at === undefined || [a.at].flat().some((n) => typeof n !== "number" || !Number.isFinite(n))) fault.push(`${al}: "at" (frame) is missing or not a number`);
      for (const m of (MUST[a.act] ?? "").split(" ").filter(Boolean)) if ((a as never as Record<string, unknown>)[m] === undefined) fault.push(`${al}: "${m}" is missing`);
      if (a.act === "drop" && !(l.name ?? l.text ?? "").includes(a.part)) fault.push(`${al}: "${a.part}" is not in "${l.name ?? l.text}"`);
      if (a.act === "gate" && !(a.press === undefined || (a.press > 0.05 && a.press < 0.9))) fault.push(`${al}: press is the height that is left, 0.05 to 0.9`);
      if (a.act === "drop" && a.to && !["down", "up"].includes(a.to)) fault.push(`${al}: to "${a.to}" does not exist. Use down, up`);
      if ((a.act === "open" || a.act === "close") && l.rule === undefined) fault.push(`${al}: only a rule can open and close`);
      if (a.act === "close" && !l.open) fault.push(`${al}: give the rule "open": the px that stand open before`);
      if (a.act === "swap" && l.set !== "hinge") fault.push(`${al}: only a line with set: "hinge" has sides to change`);
      if (a.act === "fill" && l.empty === undefined) fault.push(`${al}: the line needs "empty": the width of the place that waits, in px`);
      const over = ((a as { until?: number }).until ?? 0); if (over > film.frames) note.push(`${al}: until ${over} is after the end`);
    }
  }
  let last = -1;
  for (const k of r.keys ?? []) { const kl = `${rl}, key at ${k.at}`; keys(k, KEY.key, kl); nums(k as never, "at v len y give", kl); if (k.v === undefined && k.to === undefined) fault.push(`${kl}: needs "v" (px a frame) or "to" (the id of a line)`); if (k.at <= last) fault.push(`${kl}: keys must be in order, each at its own frame`); last = k.at;
    if (k.to === undefined && k.y !== undefined) fault.push(`${kl}: "y" belongs to "to"`); if (k.v !== undefined && Math.abs(k.v) >= 1 && Math.abs(k.v) < 14 && k.v % 1) note.push(`${kl}: ${k.v} px a frame; ${Math.round(k.v)} is calmer, whole pixels do not shimmer`); }
  if (!r.keys?.length) fault.push(`${rl}: has no keys; { at: 0, v: 7 } is the plain roll, { at: 0, v: 0 } a card that stands`);
}
if (fault.length) stop();
try { setsOf(film); picture(film, 0); } catch (e) { fault.push((e as Error).message); stop(); }

// 2. the way of the roll
for (const S of setsOf(film)) for (const k of S.roll.keys) if (k.to && !k.even) {
  const a = S.off[k.at]!, end = S.roll.keys.find((q) => q.at > k.at)?.at ?? film.frames; let back = 0, top = 0, b = a; const sign = Math.sign(S.off[Math.min(end, film.frames)]! - a) || 1;
  for (let f = k.at + 1; f <= Math.min(end, film.frames); f++) { back = Math.max(back, -(S.off[f]! - b) * sign); top = Math.max(top, Math.abs(S.off[f]! - b)); b = S.off[f]!; }
  if (back > 0.6) note.push(`roll "${S.roll.id ?? ""}", key at ${k.at} to "${k.to}": the roll goes backwards on the way. Give it fewer frames, or leave "len" out and it takes the natural time`);
  if (top > 60) note.push(`roll "${S.roll.id ?? ""}", key at ${k.at} to "${k.to}": up to ${Math.round(top)} px a frame, nothing can be read then`);
}

// 3. the words: when each can be read, and whether one reader can read them all
type T = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean; need: number; fast: number };
const ground = (gs: [string, number][], y: number) => gs.reduce((g, [c, at]) => (y > at ? c : g), L.ground), open = new Map<string, T>(), all: T[] = [], box = (d: Drawn) => [d.x, d.y - d.part.cap * d.s * d.sy, d.x + d.w, d.y];
const many: number[] = []; let worst = 99, worstSay = "";
for (let f = 0; f < film.frames; f++) {
  const P = picture(film, f), here = new Set<string>(); let hit = false;
  for (const { set, drawn } of P.rolls) for (const d of drawn) {
    if (!d.on || !d.part.text || d.clip) continue;
    const b = box(d), cap = b[3]! - b[1]!, size = d.part.style.size * d.s, piece = !!d.item.line.set_piece;
    const changed = d.part.kind !== "late" && d.part.kind !== "role" ? (d.item.line.do ?? []).find((a) => a.act === "drop" && f >= (a.at as number)) as { part: string; at: number; len?: number } | undefined : undefined;
    const say = changed ? d.part.text.replace(changed.part, "") : d.part.text, key = `${set.roll.id}/${d.key}/${say}`;
    if (changed && f < changed.at + (changed.len ?? 24)) continue;
    const inside = b[1]! >= (piece ? 0 : 262) && b[3]! <= (piece ? 1920 : 1305) && d.sy > 0.93 && Math.abs(d.v) <= Math.max(13, size * 0.14) && (d.item.line.free || set.roll.fade === false || (b[1]! > (L.fade ?? [210, 250])[0] * 0.62 && b[3]! < 1920 - (L.fade ?? [210, 250])[1] * 0.62));
    if (!inside) continue;
    const c = ratio(d.color, ground(P.grounds, (b[1]! + b[3]!) / 2)); if (!piece && c < worst) { worst = c; worstSay = say; }
    here.add(key); hit = true; const r = open.get(key);
    if (r) { r.out = f + 1; if (Math.abs(b[3]! - 780) < Math.abs(r.box[3]! - 780)) r.box = b.map(Math.round); r.size = Math.max(r.size, size); } else open.set(key, { say, in: f, out: f + 1, box: b.map(Math.round), size, need: 10 + 6 * say.split(/\s+/).filter(Boolean).length, fast: Math.abs(d.v), ...(piece ? { set: true } : {}) });
    const t = open.get(key)!; if (!piece && (b[0]! < 70 || b[2]! > 1010)) t.box = b.map(Math.round);
    void cap;
  }
  for (const [k, t] of open) if (!here.has(k)) { all.push(t); open.delete(k); }
  many.push(hit ? 1 : 0);
}
all.push(...open.values()); all.sort((a, b) => a.in - b.in || a.box[1]! - b.box[1]!);
const texts = all.filter((t) => t.out - t.in > 2), readable = new Set(texts.map((t) => t.say));
for (const S of setsOf(film)) for (const it of S.items) for (const p of it.parts) if (p.text && !it.line.set_piece && !readable.has(p.text)) fault.push(`"${p.text}" can never be read: it is not in the picture, too quick, pressed, or never inside y 270 to 1300`);
if (worst < 3) fault.push(`"${worstSay}" has a contrast of ${worst.toFixed(1)} on its ground, needs 3 (4.5 under 80 px)`); else if (worst < 4.5) note.push(`lowest contrast ${worst.toFixed(1)}: "${worstSay}"`);
let t = 0; const rows: string[] = [];
for (const x of texts) {
  const best = texts.filter((q) => q.say === x.say).sort((a, b) => b.out - b.in - a.out + a.in)[0]!;
  if (!x.set && x === best) {
    if (x.size < 44) fault.push(`"${x.say}" is ${Math.round(x.size)} px, needs 44`);
    if (x.box[0]! < 70 || x.box[2]! > 1010) fault.push(`"${x.say}" leaves x 70 to 1010: ${x.box[0]} to ${x.box[2]}`);
    if (/\d/.test(x.say)) fault.push(`digit in "${x.say}"`);
    if (x.out - x.in < x.need && x.out < film.frames) fault.push(`"${x.say}" can be read for ${x.out - x.in} frames, needs ${x.need}. Slower, larger gap, or a stay`);
  }
  const at = Math.max(t, x.in), done = at + 3 + 4 * x.say.split(/\s+/).filter(Boolean).length;
  if (!x.set || !rows.some((r) => r.endsWith(`${x.say.slice(0, 50)}  (set piece)`)) && !/   /.test(x.say)) rows.push(`  ${String(x.in).padStart(4)} to ${String(x.out).padStart(4)}  ${String(Math.round(x.size)).padStart(3)} px  ${x.say.length > 60 ? x.say.slice(0, 57) + "..." : x.say}${x.set ? "  (set piece)" : ""}`);
  if (!x.set && x === best) { if (done > x.out && x.out < film.frames) note.push(`a reader who takes one line after the other comes to "${x.say}" at ${Math.round(at)}, ${Math.round(done - x.out)} frames too late: fewer words before it`); t = done; }
}
console.log("when each line can be read, top to bottom:"); console.log(rows.join("\n"));

// 4. things that lie on each other by accident
const told = new Set<string>();
for (let f = 0; f < film.frames; f += 3) {
  const ds = picture(film, f).rolls.flatMap((r) => r.drawn).filter((d) => d.on && d.part.text && !d.clip && d.sy > 0.93 && d.y > 200 && d.y < 1750 && !d.rot);
  for (const [i, a] of ds.entries()) for (const b of ds.slice(i + 1)) {
    if (a.item.line.set_piece && b.item.line.set_piece) continue;
    const p = box(a), q = box(b), w = Math.min(p[2]!, q[2]!) - Math.max(p[0]!, q[0]!), h = Math.min(p[3]!, q[3]!) - Math.max(p[1]!, q[1]!), key = `${a.key}|${b.key}`;
    if (w > 4 && h > 6 && !told.has(key)) { told.add(key); note.push(`"${a.part.text}" and "${b.part.text}" lie on each other at frame ${f}`); }
  }
}
const empty = many.join("").split("1").map((q) => q.length).reduce((a, b) => Math.max(a, b), 0); if (empty > 60) note.push(`${empty} frames without a line to read: a scene after the credits needs 20 to 45`);
if (!(film.rest_from > 0 && film.rest_from < film.frames)) fault.push(`rest_from ${film.rest_from}: the frame of the last information, inside the film`);
const sounds = [...(film.sounds ?? []), ...tickSounds(film)];
for (const s of sounds) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const { id, frames, rest_from } = film;
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds: [[L.ground, 0]], texts: texts.filter((x) => !x.set && x === texts.filter((q) => q.say === x.say).sort((a, b) => b.out - b.in - a.out + a.in)[0]).map(({ need: _n, fast: _f, ...x }) => x), bed: film.bed ?? [], sounds, ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }).replace(/"texts":|"bed":|"sounds":/g, "\n$&"));
stop();
