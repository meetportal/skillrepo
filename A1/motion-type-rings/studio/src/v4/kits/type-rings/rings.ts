/** The mechanism: where every ring stands, what is read, where every letter lies. Pure functions of film and frame. */
import { CURVES, clamp, click, mix, tint } from "./ease";
import type { Change, Film, Item, Ring, Turn, XY } from "./film";
import { Line, Placed, Style, layout, startX } from "./type";

export const DEG = Math.PI / 180;
export const sayOf = (i: Item) => (typeof i === "string" ? i : i.say);
const mod = (a: number, n: number) => ((a % n) + n) % n;
const list = (r: string | string[]) => (Array.isArray(r) ? r : [r]);
type AnyPart = { name: string; at?: XY; show?: [number, number]; [k: string]: unknown };
export type Kind = "ring" | "band" | "ticks" | "hand" | "cover" | "disc";

type Index = { parts: Map<string, { kind: Kind; part: AnyPart; turns: Seg[]; changes: (Change & { at: number })[] }>; set: Map<string, Setting> };
const indexes = new WeakMap<Film, Index>();
/** Every part by name, with its turns and changes already worked out. */
export const indexOf = (film: Film): Index => {
  const hit = indexes.get(film);
  if (hit) return hit;
  const parts: Index["parts"] = new Map();
  const add = (kind: Kind, ps?: { name: string }[]) => ps?.forEach((p) => {
    if (parts.has(p.name)) throw new Error(`two parts are called "${p.name}"`);
    parts.set(p.name, { kind, part: p as AnyPart, turns: [], changes: [] });
  });
  add("ring", film.rings); add("band", film.bands); add("ticks", film.ticks); add("hand", film.hands); add("cover", film.covers); add("disc", film.discs);
  for (const r of film.rings ?? []) if (r.copies === "fit") r.copies = mostCopies(film, r);
  const index: Index = { parts, set: new Map() };
  indexes.set(film, index);
  const need = (n: string, what: string) => { const p = parts.get(n); if (!p) throw new Error(`${what} names "${n}", but no part is called that; there are ${[...parts.keys()].join(", ")}`); return p; };
  for (const c of film.changes ?? []) list(c.ring).forEach((n, i) => need(n, `the change at ${c.at}`).changes.push({ ...c, at: c.at + i * (c.lag ?? 0) }));
  for (const t of film.turns ?? []) list(t.ring).forEach((n, i) => {
    const p = need(n, `the turn at ${t.at}`);
    p.turns.push({ ...t, at: t.at + i * (t.lag ?? 0), len: t.len ?? 14, curve: t.curve ?? (t.speed !== undefined ? "speed" : "click"), from: 0, end: 0, v0: 0, over: 0, v1: 0 });
  });
  for (const p of parts.values()) { p.changes.sort((a, b) => a.at - b.at); p.turns.sort((a, b) => a.at - b.at); solveTurns(film, p); }
  return index;
};

export type Seg = Omit<Turn, "at" | "len" | "curve"> & { at: number; len: number; curve: NonNullable<Turn["curve"]>; from: number; end: number; v0: number; v1: number; over: number };
const segAt = (s: Seg, f: number) => {
  if (f < s.at) return s.from;
  const d = s.end - s.from;
  if (s.curve === "start") { const t = clamp((f - s.at) / s.len); return s.from + d * t * t; }
  if (s.curve === "speed") { const u = clamp(f - s.at, 0, s.len); return s.from + s.v0 * u + ((s.v1 - s.v0) * u * u) / (2 * s.len); }
  if (s.curve === "brake") {   // takes over the speed v0, ends without speed and without a jerk
    const t = clamp((f - s.at) / s.len), v = s.v0 * s.len;
    const a = 6 * d - 3 * v, b = -8 * d + 3 * v, c = 3 * d - v;
    return s.from + v * t + a * t * t + b * t * t * t + c * t * t * t * t;
  }
  if (s.curve === "click") return s.from + d * click(f, s.at, s.len, s.over);
  return s.from + d * CURVES[s.curve](f, s.at, s.len);
};
const solveTurns = (film: Film, p: { kind: Kind; part: AnyPart; turns: Seg[] }) => {
  let end = 0, before: Seg | null = null;
  for (const t of p.turns) {
    if (before && t.at < before.at + before.len && before.curve !== "cut") throw new Error(`"${p.part.name}" is turned at ${t.at} but its turn from ${before.at} runs until ${before.at + before.len}`);
    t.from = end;
    const linked = before && before.at + before.len === t.at;
    t.v0 = linked ? before!.v1 : 0;
    if (t.curve === "brake" && !t.v0) throw new Error(`the brake of "${p.part.name}" at ${t.at} needs an "even" or "speed" turn that ends exactly at ${t.at}`);
    if (t.curve === "speed") { t.v1 = t.speed ?? 0; t.end = end + ((t.v0 + t.v1) / 2) * t.len; }
    else if (t.curve === "even" && t.to === undefined && t.by === undefined && t.v0) t.end = end + t.v0 * t.len;
    else if (t.to === undefined) {
      if (t.by === undefined) throw new Error(`the turn of "${p.part.name}" at ${t.at} needs "to" or "by"`);
      t.end = end + t.by;
    } else {
      let goals: number[];
      if (p.kind === "ring") {
        const s = settingOf(film, p.part as unknown as Ring), ring = p.part as unknown as Ring;
        const i = typeof t.to === "number" ? t.to : ring.items.findIndex((q) => sayOf(q) === t.to);
        if (i < 0 || i >= ring.items.length) throw new Error(`"${p.part.name}" has no word "${t.to}"; it has ${ring.items.map(sayOf).join(", ")}`);
        goals = s.words.filter((w) => w.i === i).map((w) => -w.angle * s.sign);
      } else {
        if (typeof t.to !== "number") throw new Error(`"${p.part.name}" has no words: "to" takes degrees`);
        goals = [t.to];
      }
      const dir = t.dir ?? (t.v0 ? Math.sign(t.v0) : 0);
      const ways = goals.map((g) => mod(g - end, 360)).map((d) => (d > 359.999 ? 0 : d));
      if (t.curve === "brake") {   // the turn count that lets it run out most naturally
        const want = 0.4 * Math.abs(t.v0) * t.len;
        const all = ways.flatMap((d) => { const w = dir > 0 ? d : mod(-d, 360); return [0, 1, 2, 3, 4, 5, 6].map((k) => w + 360 * (k + (t.full ?? 0))); }).filter((d) => d > 0.26 * Math.abs(t.v0) * t.len);
        t.end = end + dir * all.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
      } else {
        const all = ways.flatMap((d) => (dir > 0 ? [d] : dir < 0 ? [d === 0 ? 0 : d - 360] : [d, d - 360]));
        const best = all.reduce((a, b) => (Math.abs(b) < Math.abs(a) - 1e-6 ? b : a));
        t.end = end + best + 360 * (t.full ?? 0) * (dir || Math.sign(best) || 1);
      }
    }
    const r = Number(p.part.r ?? p.part.r1 ?? 400), size = Number(p.part.size ?? 60), d = Math.abs(t.end - t.from);
    t.over = d ? Math.min(0.05, (size * 0.09) / (r * DEG * d)) : 0;
    if (t.curve === "even") t.v1 = (t.end - t.from) / t.len;
    if (t.curve === "start") t.v1 = (2 * (t.end - t.from)) / t.len;
    end = t.end; before = t;
  }
};
/** Degrees a part has turned at frame f. */
export const rotOf = (film: Film, f: number, name: string) => {
  const ts = indexOf(film).parts.get(name)?.turns ?? [];
  let r = 0;
  for (const t of ts) { if (f >= t.at) r = segAt(t, f); }
  return r;
};

/** Colour of the ground at frame f. */
export const groundOf = (film: Film, f: number) => {
  let c = inkOf(film, film.look.ground);
  for (const [to, at, len] of film.grounds) if (f >= at) c = len ? tint(c, inkOf(film, to), clamp((f - at) / len)) : inkOf(film, to);
  return c;
};
export const inkOf = (film: Film, c: string | undefined, or = "ink") => { const k = c ?? or; return k.startsWith("#") ? k : (film.look as unknown as Record<string, string>)[k] ?? (() => { throw new Error(`no colour called "${k}" in look`); })(); };
const NUM = ["r", "size", "part", "open", "alpha", "w", "from", "r0", "r1"] as const;
/** A part as it stands at frame f: all changes applied, colours as hex, `on` false when it is not shown. */
export const stateOf = <T extends { name: string } = { name: string; r: number; size: number; part: number; open: number; w: number }>(film: Film, f: number, name: string): T & { rot: number; on: boolean; kind: Kind; at: XY; alpha: number; color: string } => {
  const e = indexOf(film).parts.get(name);
  if (!e) throw new Error(`no part called "${name}"`);
  const s: Record<string, unknown> = { alpha: 1, ...e.part, kind: e.kind, at: e.part.at ?? [0, 0], rot: rotOf(film, f, name) };
  if (e.kind === "ring") s.part ??= 1;
  if (e.kind === "ring" || e.kind === "band") s.open ??= 0;
  if (e.kind === "band" || e.kind === "ticks") s.part ??= 1;
  s.color = inkOf(film, e.part.color as string | undefined, e.kind === "cover" ? "ground" : e.kind === "disc" ? "accent" : "ink");
  if (s.quiet) s.quiet = inkOf(film, s.quiet as string);
  for (const c of e.changes) {
    if (f < c.at) continue;
    const t = CURVES[c.curve ?? "glide"](f, c.at, c.len ?? 18);
    for (const k of NUM) if (c[k] !== undefined) { if (s[k] === undefined) throw new Error(`"${name}" has no "${k}" to change`); s[k] = mix(s[k] as number, c[k]!, t); }
    if (c.pos) s.at = [mix((s.at as XY)[0], c.pos[0], t), mix((s.at as XY)[1], c.pos[1], t)];
    if (c.hole) s.hole = [mix((s.hole as XY)[0], c.hole[0], t), mix((s.hole as XY)[1], c.hole[1], t)];
    if (c.color) s.color = tint(s.color as string, inkOf(film, c.color), clamp(t));
    if (c.quiet) s.quiet = tint((s.quiet ?? s.color) as string, inkOf(film, c.quiet), clamp(t));
  }
  const show = e.part.show;
  s.on = (!show || (f >= show[0] && f < show[1])) && (s.alpha as number) > 0.003;
  return s as never;
};

export type Word = { i: number; say: string; angle: number; line: Line; color?: string; keep?: number };
export type Setting = { words: Word[]; sign: 1 | -1; seps: { angle: number; line: Line }[]; extra: number; begin: number; mid: number };
export const styleOf = (film: Film, r: { size: number; font?: string; wght?: number; wdth?: number; track?: number; pairs?: Record<string, number> }): Style =>
  ({ size: r.size, font: r.font ?? film.look.font, wght: r.wght ?? film.look.wght, wdth: r.wdth ?? film.look.wdth, track: r.track ?? -0.005, pairs: r.pairs });
const round = (r: Ring) => (r.set ?? "round") === "round";
/** Radius at which letters keep their true distance: half the height of a small letter above the baseline. */
export const trueRadius = (r: Ring, l: { xh: number }) => (round(r) && r.read === "bottom" ? r.r - l.xh / 2 : r.r + l.xh / 2);
const mostCopies = (film: Film, r: Ring) => {
  const st = styleOf(film, r), ls = r.items.map((i) => layout(sayOf(i), st)), ink = (l: Line) => l.x1 - l.x0, gap = (r.gap ?? (r.sep ? 0.3 : 0.6)) * r.size;
  const one = ls.reduce((s, l) => s + ink(l) + gap + (r.sep ? ink(layout(r.sep, st)) + gap : 0), 0);
  return Math.max(1, Math.floor((2 * Math.PI * trueRadius(r, ls[0]!)) / one));
};
/** Where each word lies on its ring, in degrees from the reading place, first word at 0. */
export const settingOf = (film: Film, r: Ring): Setting => {
  const key = JSON.stringify([r.items, r.copies, r.set, r.read, r.spread, r.gap, r.sep, r.r, r.size, r.wght, r.wdth, r.track, r.font, r.pairs]);
  const cache = indexOf(film).set, hit = cache.get(key);
  if (hit) return hit;
  if (cache.size > 600) cache.clear();
  const st = styleOf(film, r), copies = r.copies === "fit" ? mostCopies(film, r) : r.copies ?? 1;
  if (copies < 1 || !Number.isInteger(copies)) throw new Error(`"${r.name}": copies is a whole number from 1`);
  const flow = Array.from({ length: copies }, () => r.items.map((it, i) => ({ i, it }))).flat();
  const lines = flow.map(({ it }) => layout(sayOf(it), st));
  const out: Setting = { words: [], seps: [], sign: r.read === "bottom" || r.read === "left" ? -1 : 1, extra: 0, begin: -180, mid: trueRadius(r, lines[0]!) };
  const col = (it: Item) => (typeof it === "string" ? undefined : it.color);
  if ((r.spread ?? "even") === "even" || !round(r)) {
    out.words = flow.map(({ i, it }, k) => ({ i, say: sayOf(it), angle: (360 * k) / flow.length, line: lines[k]!, color: col(it), keep: typeof it === "string" ? undefined : it.keep }));
    out.begin = -180 / flow.length;
  } else {
    const sep = r.sep ? layout(r.sep, st) : null, gap = (r.gap ?? (r.sep ? 0.3 : 0.6)) * r.size;
    const ink = (l: Line) => l.x1 - l.x0;
    const between = gap + (sep ? ink(sep) + gap : 0);
    const total = lines.reduce((s, l) => s + ink(l) + between, 0), round_ = 2 * Math.PI * out.mid;
    if (total > round_ * 1.001) throw new Error(`"${r.name}": ${Math.round(total)} px of type do not fit on a ring of ${Math.round(round_)} px. Smaller size, fewer copies (${Math.floor((copies * round_) / total)}), or r at least ${Math.ceil(total / 2 / Math.PI)}`);
    const letters = lines.reduce((s, l) => s + l.glyphs.length + 1, 0);
    out.extra = r.spread === "fill" ? (round_ - total) / letters : 0;
    let x = 0;
    const half = (lines[0]!.x1 - lines[0]!.x0 + (lines[0]!.glyphs.length - 1) * out.extra) / 2;
    flow.forEach(({ i, it }, k) => {
      const l = lines[k]!, w = ink(l) + (l.glyphs.length - 1) * out.extra;
      out.words.push({ i, say: sayOf(it), angle: (x + w / 2 - half) / out.mid / DEG, line: l, color: col(it), keep: typeof it === "string" ? undefined : it.keep });
      x += w;
      const g = between + (sep ? 2 : 1) * out.extra * (sep ? 1 : 2);
      if (sep) out.seps.push({ angle: (x + g / 2 - half) / out.mid / DEG, line: sep });
      x += g;
    });
    out.begin = -half / out.mid / DEG - 0.01;
  }
  cache.set(key, out);
  return out;
};

const READ = { top: 0, right: 90, bottom: 180, left: 270 };
export const readAngle = (r: Ring) => READ[r.read ?? (round(r) ? "top" : "right")];
/** Signed degrees from the reading place, -180 to 180. */
export const off = (a: number) => mod(a + 180, 360) - 180;

/** Puts a point of a line of type on the ring. s: distance along the ring from the reading place, h: height above the baseline. Relative to the centre of the ring. */
const onRing = (r: Ring & { open?: number }, mid: number, s: number, h: number): XY => {
  const down = r.read === "bottom" ? -1 : 1, k = clamp(r.open ?? 0);
  if (k > 0.9995) return [s, down * -r.r - h];
  const R = r.r / (1 - k), a = s / (R + (mid - r.r));
  return [(R + down * h) * Math.sin(a), down * (R - r.r - (R + down * h) * Math.cos(a))];
};
const place = (g: Placed, f: (x: number, y: number) => XY, split: boolean) => {
  let d = "", n = 0, px = 0, py = 0, sx = 0, sy = 0;
  const pt = (x: number, y: number) => { const q = f(x, y); return `${q[0].toFixed(2)} ${q[1].toFixed(2)}`; };
  const line = (x: number, y: number) => { const m = split ? Math.max(1, Math.min(10, Math.ceil(Math.hypot(x - px, y - py) / 14))) : 1; for (let i = 1; i <= m; i++) d += `L${pt(mix(px, x, i / m), mix(py, y, i / m))}`; };
  for (const op of g.o) {
    if (op === "Z") { if (split) line(sx, sy); d += "Z"; px = sx; py = sy; continue; }
    const c = op === "C" ? 3 : op === "Q" ? 2 : 1, p = g.p.slice(n, n + 2 * c); n += 2 * c;
    const x = p[2 * c - 2]!, y = p[2 * c - 1]!;
    if (op === "M") { d += `M${pt(x, y)}`; sx = x; sy = y; }
    else if (op === "L") line(x, y);
    else d += op + Array.from({ length: c }, (_, i) => pt(p[2 * i]!, p[2 * i + 1]!)).join(" ");
    px = x; py = y;
  }
  return d;
};

export type Drawn = { key: string; d: string; turn: number; color: string; lit: number; word?: Word };
const paths = new Map<string, string>();
/** Every word of a ring at frame f as an outline and the degrees it is turned about the centre. */
export const drawRing = (film: Film, f: number, name: string): Drawn[] => {
  const r = stateOf<Ring>(film, f, name) as Ring & { rot: number; open: number; part: number; color: string; quiet?: string };
  const s = settingOf(film, r), out: Drawn[] = [];
  const step = s.words.length > 1 ? Math.min(360 / s.words.length, 60) : 60;
  const end = 360 * r.part;
  const one = (line: Line, angle: number, color: string, lit: number, key: string, word?: Word) => {
    const a0 = angle + r.rot * s.sign, bent = r.bent ?? false;
    const inPart = (ga: number) => r.part >= 0.9999 || (r.partFrom === "middle" ? Math.abs(off(ga)) < end / 2 : mod(ga - s.begin, 360) < end);
    const c = (line.x0 + line.x1) / 2;
    if (!round(r)) {
      if (!inPart(angle)) return;
      const k = `spoke${r.r}|${r.read}|${key}|${r.size}`, W = Math.max(...s.words.map((q) => q.line.x1 - q.line.x0)), out_ = r.align === "out";
      const x0 = r.read === "left" ? (out_ ? -r.r - W - line.x0 : -r.r - line.x1) : out_ ? r.r + W - line.x1 : r.r - line.x0;
      let d = paths.get(name + k);
      if (d === undefined) { d = line.glyphs.map((g) => place(g, (x, y) => [x0 + g.x + x, y + line.cap / 2], false)).join(""); if (paths.size > 3000) paths.clear(); paths.set(name + k, d); }
      out.push({ key, d, turn: a0 * s.sign, color, lit, word });
      return;
    }
    const spread = (i: number, n: number) => (i - (n - 1) / 2) * s.extra;
    const flat = r.flat && word ? clamp((lit - 0.55) / 0.4) : 0;
    const whole = r.part >= 0.9999, still = r.open < 0.0005 && !flat;
    const build = (base: number) => line.glyphs.map((g, i) => {
      const m = g.adv / 2, sg = g.x + m - c + spread(i, line.glyphs.length);
      if (!whole && !inPart(angle + sg / s.mid / DEG)) return "";
      if (base === 0 && flat) {   // the word lies down on its tangent
        const w = line.x1 - line.x0, q = flat * flat * (3 - 2 * flat), sag = Math.min((w * w) / (8 * r.r), line.cap * 0.6) * 0.5, down = r.read === "bottom" ? -1 : 1;
        const sh = off(a0) * DEG * s.mid;
        return place(g, (x, y) => { const A = letter(sh + sg, x - m, y), B: XY = [sh + sg + x - m, down * (-r.r + sag) + y]; return [mix(A[0], B[0], q), mix(A[1], B[1], q)]; }, false);
      }
      const pos = off((base + sg) / s.mid / DEG) * DEG * s.mid;
      return bent ? place(g, (x, y) => onRing(r, s.mid, pos + x - m, -y), true) : place(g, (x, y) => letter(pos, x - m, y), false);
    }).join("");
    const letter = (pos: number, x: number, y: number): XY => {   // a stiff letter that stands on the ring
      const down = r.read === "bottom" ? -1 : 1, p = onRing(r, s.mid, pos, 0), a = r.open > 0.9995 ? 0 : (down * pos) / (r.r / (1 - r.open) + (s.mid - r.r));
      return [p[0] + x * Math.cos(a) - y * Math.sin(a), p[1] + x * Math.sin(a) + y * Math.cos(a)];
    };
    if (still) {
      const k = `${name}|${r.r.toFixed(3)}|${r.size.toFixed(3)}|${key}|${whole ? 1 : r.part.toFixed(4)}${r.partFrom ?? ""}`;
      let d = paths.get(k);
      if (d === undefined) { d = build(0); if (paths.size > 3000) paths.clear(); paths.set(k, d); }
      if (d) out.push({ key, d, turn: a0 * s.sign, color, lit, word });
    } else {
      const d = build(flat ? 0 : a0 * DEG * s.mid);
      if (d) out.push({ key, d, turn: 0, color, lit, word });
    }
  };
  s.words.forEach((w, k) => {
    const d = Math.abs(off(w.angle + r.rot * s.sign)), lit = clamp(1.25 - (d / step) * 2);
    const own = w.color && !(w.keep !== undefined && f < w.keep) ? inkOf(film, w.color) : r.color;
    one(w.line, w.angle, r.quiet && !(w.keep !== undefined && f >= w.keep) ? tint(r.quiet, own, lit) : own, lit, `w${k}`, w);
  });
  s.seps.forEach((w, k) => one(w.line, w.angle, r.quiet ?? r.color, 0, `s${k}`));
  return out;
};

export type Eye = { zoom: number; b: XY; rot: number; to: XY };
/** World to screen. */
export const eyeOf = (film: Film, f: number): Eye => {
  let e: Eye = { zoom: 1, b: [540, 820], rot: 0, to: [540, 820] }, on: XY = [0, 0];
  for (const v of film.views ?? []) {
    if (f < v.at) break;
    const t = v.at === 0 && !v.len ? 1 : CURVES[v.curve ?? "glide"](f, v.at, v.len ?? 24);
    if (v.on !== undefined) on = typeof v.on === "string" ? readPoint(film, f, v.on) : v.on;
    const to = v.to ?? e.to, z1 = v.zoom ?? e.zoom, z = e.zoom * Math.pow(z1 / e.zoom, t);
    const b1: XY = [to[0] - z1 * on[0], to[1] - z1 * on[1]];
    const u = Math.abs(Math.log(z1 / e.zoom)) > 0.02 ? (z - e.zoom) / (z1 - e.zoom) : t;
    e = { zoom: z, b: [mix(e.b[0], b1[0], u), mix(e.b[1], b1[1], u)], rot: mix(e.rot, v.rot ?? e.rot, t), to };
  }
  return e;
};
export const toScreen = (e: Eye, p: XY): XY => {
  const x = p[0] * e.zoom + e.b[0] - 540, y = p[1] * e.zoom + e.b[1] - 820, a = e.rot * DEG;
  return [540 + x * Math.cos(a) - y * Math.sin(a), 820 + x * Math.sin(a) + y * Math.cos(a)];
};
/** World point in the middle of a reading place: half the height of a capital above the baseline; for spokes the middle of the longest word. */
export const readPoint = (film: Film, f: number, name: string): XY => {
  const r = stateOf<Ring>(film, f, name);
  if (r.kind !== "ring") return r.at;
  const s = settingOf(film, r), cap = s.words[0]!.line.cap / 2;
  if (round(r)) return [r.at[0], r.at[1] + (r.read === "bottom" ? r.r - cap : -r.r - cap)];
  const w = Math.max(...s.words.map((q) => q.line.x1 - q.line.x0)) / 2;
  return [r.at[0] + (r.read === "left" ? -r.r - w : r.r + w), r.at[1]];
};

export type Reading = { say: string; off: number; tilt: number; speed: number; size: number; box: [number, number, number, number]; lit: number; whole: boolean; arc: number };
/** What stands at the reading place of a ring: which word, how far off, how fast (px a frame on screen), its size and its box on screen. */
export const readAt = (film: Film, f: number, name: string): Reading | null => {
  const r = stateOf<Ring>(film, f, name) as Ring & { rot: number; on: boolean; kind: Kind; at: XY; open: number; part: number };
  if (r.kind !== "ring" || !r.on) return null;
  const drawn = drawRing(film, f, name).filter((d) => d.word);
  if (!drawn.length) return null;
  const s = settingOf(film, r), eye = eyeOf(film, f);
  const best = drawn.reduce((a, b) => (Math.abs(off(b.word!.angle + r.rot * s.sign)) < Math.abs(off(a.word!.angle + r.rot * s.sign)) ? b : a));
  const o = off(best.word!.angle + r.rot * s.sign), a = best.turn * DEG;
  const n = best.d.match(/-?\d+\.?\d*/g)!.map(Number), box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n.length; i += 2) {
    const x = n[i]!, y = n[i + 1]!, p = toScreen(eye, [r.at[0] + x * Math.cos(a) - y * Math.sin(a), r.at[1] + x * Math.sin(a) + y * Math.cos(a)]);
    box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]);
  }
  const p0 = toScreen(eye, readPoint(film, f, name)), e1 = eyeOf(film, f + 1), p1 = toScreen(e1, readPoint(film, f + 1, name));
  const speed = Math.abs(rotOf(film, f + 1, name) - r.rot) * DEG * (r.r + (round(r) ? 0 : 200)) * eye.zoom + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.abs(e1.zoom / eye.zoom - 1) * 300;
  const l = best.word!.line, inset = (l.x1 - l.x0 + (l.glyphs.length - 1) * s.extra) / 2 / s.mid / DEG;
  return { say: best.word!.say, off: o, tilt: (r.open > 0.99 ? 0 : o * s.sign) + eye.rot, speed, size: r.size * eye.zoom, box, lit: best.lit, whole: r.part >= 0.9999 || (r.partFrom === "middle" ? Math.abs(off(best.word!.angle)) + inset < 180 * r.part : mod(best.word!.angle - inset - s.begin, 360) < 360 * r.part && mod(best.word!.angle + inset - s.begin, 360) < 360 * r.part), arc: round(r) && !r.flat && r.open < 0.5 ? 2 * inset : 0 };
};

// ---- small helpers for film.ts -------------------------------------------------------------------------------------------------------------
/** Radius on which these words, set with natural spacing, close exactly: `fitRing(film, ["a few more", "tomorrow"], { size: 80, copies: 2, sep: "·" })` */
export const fitRing = (film: Pick<Film, "look">, items: Item[], o: { size: number; copies?: number; sep?: string; gap?: number; track?: number; wght?: number; wdth?: number; font?: string; read?: "top" | "bottom" }) => {
  const st = styleOf(film as Film, o), ink = (l: Line) => l.x1 - l.x0, gap = (o.gap ?? (o.sep ? 0.3 : 0.6)) * o.size, ls = items.map((i) => layout(sayOf(i), st));
  const total = (o.copies ?? 1) * ls.reduce((s, l) => s + ink(l) + gap + (o.sep ? ink(layout(o.sep, st)) + gap : 0), 0);
  return total / 2 / Math.PI + ((o.read === "bottom" ? 1 : -1) * ls[0]!.xh) / 2 + 0.5;
};
/** Where the next spoke ring begins so that one word space lies between them: `r: outside(film, verbs)`; `space` in em. */
export const outside = (film: Pick<Film, "look">, ring: Ring, space = 0.24) => { const st = styleOf(film as Film, ring); return Math.ceil(ring.r + Math.max(...ring.items.map((i) => { const l = layout(sayOf(i), st); return l.x1 - l.x0; })) + space * ring.size); };
/** The `part` at which the ring is set up to and including word i of its list: `part: partAfter(film, ring, 1)` */
export const partAfter = (film: Pick<Film, "look">, ring: Ring, i: number) => {
  const s = settingOf({ look: film.look, rings: [ring] } as unknown as Film, ring), w = s.words[i];
  if (!w) throw new Error(`"${ring.name}" has ${s.words.length} words, none at ${i}`);
  const half = (w.line.x1 - w.line.x0 + (w.line.glyphs.length - 1) * s.extra) / 2 / s.mid / DEG;
  return Math.min(1, (w.angle + half - s.begin + 0.3) / 360);
};
/** Size at which a word is this wide. */
export const fitSize = (film: Pick<Film, "look">, say: string, width: number, o: { wght?: number; wdth?: number; track?: number; font?: string } = {}) => { const l = layout(say, styleOf(film as Film, { size: 100, ...o })); return (100 * width) / (l.x1 - l.x0); };
/** One word after the other at the reading place, one notch each: `...steps("day", ["Tue", "Wed"], 120, 18)` */
export const steps = (ring: string, words: (string | number)[], at: number, every: number, len = 11): Turn[] => words.map((to, i) => ({ at: at + i * every, ring, to, len, curve: "click" }));
/** Several rings brought to one sentence, one after the other: `...lineUp({ who: "someone", what: "answered" }, 300, { len: 26, lag: 4 })` */
export const lineUp = (to: Record<string, string | number>, at: number, o: { len?: number; lag?: number; curve?: Turn["curve"]; dir?: 1 | -1; full?: number; against?: boolean } = {}): Turn[] =>
  Object.entries(to).map(([ring, w], i) => ({ at: at + i * (o.lag ?? 3), ring, to: w, len: o.len ?? 24, curve: o.curve ?? "glide", full: o.full, dir: o.against ? (i % 2 ? -1 : 1) : o.dir }));
/** Gets going, runs evenly, brakes on a word: `...spin("day", { at: 60, speed: 6, up: 12, hold: 30, brake: 44, to: "today" })`; speed in degrees a frame, minus is against the clock. */
export const spin = (ring: string, o: { at: number; speed: number; up?: number; hold: number; brake: number; to: string | number }): Turn[] => {
  const up = o.up ?? 10;
  return [...(up ? [{ at: o.at, ring, by: (o.speed * up) / 2, len: up, curve: "start" as const }] : []), { at: o.at + up, ring, by: o.speed * o.hold, len: o.hold, curve: "even" as const }, { at: o.at + up + o.hold, ring, to: o.to, len: o.brake, curve: "brake" as const }];
};
/** A wheel as a body: disc, rings and words of one centre roll along a floor. Turns by the way they go, so nothing slides.
 *  `const r = roll(["wheel", "rim"], { at: 60, len: 40, from: [0, 0], to: [2000, 0], r: 700 })`, then `turns: [...r.turns]`, `changes: [...r.changes]`. r: the radius that touches the floor. */
export const roll = (names: string[], o: { at: number; len: number; from: XY; to: XY; r: number; curve?: "glide" | "hand" | "soft" | "even" | "fall" }): { turns: Turn[]; changes: Change[] } => {
  const curve = o.curve ?? "hand";
  return { turns: names.map((ring) => ({ at: o.at, ring, by: (o.to[0] - o.from[0]) / o.r / DEG, len: o.len, curve })), changes: names.map((ring) => ({ at: o.at, ring, pos: o.to, len: o.len, curve })) };
};
/** Screen point of a word on its ring at a frame, for sounds and for things that start there. */
export const placeOf = (film: Film, f: number, name: string, word: string | number): XY => {
  const r = stateOf<Ring>(film, f, name), s = settingOf(film, r), w = s.words.find((q) => q.i === word || q.say === word);
  if (!w) throw new Error(`"${name}" has no word "${word}"`);
  const a = (readAngle(r) + (w.angle * s.sign + r.rot)) * DEG, W = Math.max(...s.words.map((q) => q.line.x1 - q.line.x0)), half = (w.line.x1 - w.line.x0) / 2, R = round(r) ? s.mid : r.align === "out" ? r.r + W - half : r.r + half;
  return toScreen(eyeOf(film, f), [r.at[0] + R * Math.sin(a), r.at[1] - R * Math.cos(a)]);
};
export { startX };
