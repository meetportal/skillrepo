import { clamp, Curve, ease, glide, lin, mix, soft, tint } from "./ease";
import { capOf, faceOf, Sign, signs, Style, xOf } from "./type";

/* ---------------------------------------------------------------- what a film is made of */
export type Look = {
  ground: string; ink: string; accent: string; dim?: string;
  /** typeface: caslon, anek, ibarra, or one that came in with addFace */
  face: string;
  wght?: number; roleWght?: number; size?: number; roleSize?: number; roleTrack?: number; track?: number;
  /** roles as written instead of in capitals */
  roleCase?: "upper" | "asis";
  /** clear space between two lines, px from base line to the top of the next capitals */
  gap?: number;
  /** height of the fade at the top and the bottom edge, px */
  fade?: [number, number];
};
type Base = { at: number; len?: number };
export type Act =
  | (Base & { act: "stay"; y?: number; until?: number })
  | (Base & { act: "gate"; y?: number; until?: number; press?: number })
  | (Base & { act: "strike"; part?: "name" | "role"; color?: string })
  | (Base & { act: "late"; text: string; side?: "under" | "over" | "instead" | "after"; size?: number; color?: string; slope?: "roman" | "italic" })
  | (Base & { act: "drop"; part: string; to?: "down" | "up" })
  | (Base & { act: "fill"; text: string; from?: "top" | "bottom" | "left" | "right"; color?: string })
  | (Base & { act: "leave"; part?: "name" | "line"; x: number; y: number; rot?: number; s?: number; curve?: Curve })
  | (Base & { act: "aside"; x: number; align?: "l" | "c" | "r"; s?: number })
  | (Base & { act: "swap" })
  | (Omit<Base, "at"> & { act: "nod"; at: number | number[]; deep?: number })
  | (Base & { act: "grow"; s: number })
  | (Base & { act: "open"; to?: number })
  | (Base & { act: "close" })
  | (Base & { act: "show"; part?: "name" | "role" | "line" })
  | (Base & { act: "hide"; part?: "name" | "role" | "line" })
  | (Base & { act: "tint"; color: string; part?: "name" | "role" | "line" });
export type Line = {
  id?: string;
  text?: string; role?: string; name?: string; names?: string[]; cast?: [string, string][];
  crowd?: string[]; rows?: number; widen?: [number, number];
  /** several short texts side by side, and the distance from middle to middle */
  cols?: string[]; spread?: number;
  /** a line of this width; `thick` px; `open` px stand open in its middle (acts "close" and "open") */
  rule?: number; thick?: number; open?: number;
  space?: number;
  ground?: string; ink?: string; accent?: string;
  /** width of the rule that stands where a name will come: needs an act "fill" */
  empty?: number;
  set?: "centre" | "hinge" | "left" | "right";
  hinge?: number; x?: number; gap?: number; inner?: number; lead?: number;
  size?: number; fit?: number; roleSize?: number; wght?: number; slope?: "roman" | "italic"; track?: number; pairs?: Record<string, number>;
  color?: string; roleColor?: string;
  /** drawn pressed from the start: share of its height that is left */
  flat?: number;
  /** not faded at the edges */
  free?: boolean;
  /** a picture, not a text to be read: the check leaves it alone */
  set_piece?: boolean;
  do?: Act[];
};
export type Key = { at: number; v?: number; len?: number; to?: string; y?: number; even?: boolean; give?: number };
export type Roll = { id?: string; y: number; lines: Line[]; keys: Key[]; fade?: boolean };
export type Film = {
  id: string; frames: number; look: Look; rolls: Roll[]; rest_from: number;
  bed?: unknown[]; sounds?: { f: number; s: string; [k: string]: unknown }[];
  /** a small sound each time a line of the roll passes the height y */
  ticks?: { roll?: string; y: number; s?: string; notes?: string[]; db?: number; from?: number; to?: number }[];
  fx_db?: number; bed_db?: number;
};

/* ---------------------------------------------------------------- setting the column */
export type Part = { kind: "role" | "name" | "text" | "late" | "rule" | "blank"; text: string; signs: Sign[]; w: number; x: number; align: "l" | "c" | "r"; dy: number; style: Style; cap: number; color: string; act?: Act };
export type Item = { i: number; id: string; line: Line; parts: Part[]; top: number; bottom: number; u: number; ground?: string };
type Room = { after: number; at: number; len: number; h: number };
export type Set = { roll: Roll; items: Item[]; room: Room[]; off: Float64Array; speed: Float64Array; byId: Map<string, Item> };

const widthOf = (text: string, st: Style) => { const r = signs(text, st); return r.adv - (text.length ? st.track * st.size : 0); };
/** The size at which the longest line of a text is `width` px wide. */
export const fit = (text: string, width: number, style: Omit<Style, "size">) => (100 * width) / Math.max(...text.split("\n").map((t) => widthOf(t, { ...style, size: 100 })));
const MARGIN = 84;

/** In a group these acts hold for every row, all others for the first row only. */
const each = (l: Line) => (l.do ?? []).filter((a) => a.act === "show" || a.act === "hide" || a.act === "tint");
const setRoll = (film: Film, roll: Roll): Set => {
  const L = film.look, items: Item[] = [], room: Room[] = [], byId = new Map<string, Item>();
  let ink = L.ink, accent = L.accent, dim = L.dim ?? L.accent, u = 0;
  const color = (c: string | undefined, or: string) => (c === undefined ? or : c === "ink" ? ink : c === "accent" ? accent : c === "dim" ? dim : c);
  const styleOf = (l: Line, size: number): Style => ({ font: L.face, size, wght: l.wght ?? L.wght ?? 400, slope: l.slope ?? "roman", track: l.track ?? L.track ?? 0, ...(l.pairs ? { pairs: l.pairs } : {}) });
  const roleOf = (l: Line): Style => ({ font: L.face, size: l.roleSize ?? L.roleSize ?? 50, wght: L.roleWght ?? 600, slope: "roman", track: L.roleTrack ?? 0.13 });
  const roleText = (t: string) => ((L.roleCase ?? "upper") === "upper" ? t.toUpperCase() : t);
  const mk = (kind: Part["kind"], text: string, style: Style, x: number, align: Part["align"], dy: number, col: string, act?: Act): Part =>
    ({ kind, text, signs: signs(text, style).signs, w: widthOf(text, style), x, align, dy, style, cap: capOf(style), color: col, ...(act ? { act } : {}) });
  const push = (l: Line, id: string, parts: Part[], gap: number, ground?: string) => {
    const top = parts.length ? Math.min(...parts.map((p) => p.dy - p.cap)) : 0, bottom = parts.length ? Math.max(...parts.filter((p) => p.kind !== "late").map((p) => p.dy)) : 0;
    u = items.length ? u + gap - top : 0;
    const it: Item = { i: items.length, id, line: l, parts, top, bottom, u, ...(ground ? { ground } : {}) };
    items.push(it); byId.set(id, it); u += bottom;
    return it;
  };
  roll.lines.forEach((l, n) => {
    const id = l.id ?? `${roll.id ?? "roll"}:${n}`, gap = l.gap ?? L.gap ?? 120, size = l.size ?? L.size ?? 110;
    if (l.space !== undefined) { push(l, id, [], l.space); return; }
    if (l.ground !== undefined) { push(l, id, [], l.gap ?? 400, l.ground); ink = l.ink ?? ink; accent = l.accent ?? accent; dim = l.accent ?? dim; return; }
    const set = l.set ?? "centre", x = l.x ?? (set === "left" ? MARGIN : set === "right" ? 1080 - MARGIN : 540), al = set === "left" ? "l" : set === "right" ? "r" : "c", hinge = l.hinge ?? 450;
    if (l.rule !== undefined) { const st = styleOf(l, size); push(l, id, [{ kind: "rule", text: "", signs: [], w: l.rule, x, align: al, dy: 0, style: st, cap: l.thick ?? 3, color: color(l.color, accent) }], gap); return; }
    if (l.crowd) {
      const st = styleOf(l, l.size ?? 64), rows = l.rows ?? 12, [a, b] = l.widen ?? [500, 2200]; let k = 0;
      for (let r = 0; r < rows; r++) {
        const want = mix(a, b, Math.pow(rows > 1 ? r / (rows - 1) : 1, 1.5)); let t = l.crowd[k++ % l.crowd.length]!;
        while (widthOf(t, st) < want - st.size * 2) t += "   " + l.crowd[k++ % l.crowd.length]!;
        push({ set_piece: true, ...l, do: r ? each(l) : l.do ?? [] }, r ? `${id}.${r}` : id, [mk("text", t, st, 540, "c", 0, color(l.color, ink))], r ? (l.lead !== undefined ? l.lead * st.size - capOf(st) : st.size * 0.62) : gap);
      }
      return;
    }
    if (l.cols) { const st = styleOf(l, size), step = l.spread ?? 310; extras(push(l, id, l.cols.map((t, i) => mk("text", t, st, x + (i - (l.cols!.length - 1) / 2) * step, "c", 0, color(l.color, ink))), gap)); return; }
    const pairsOf: [string | undefined, string | undefined][] = l.cast ? l.cast : l.names ? l.names.map((m, i) => [i ? undefined : l.role, m]) : [[l.role, l.name]];
    if (l.text !== undefined) {
      const st0 = styleOf(l, 100), st = { ...st0, size: l.fit ? fit(l.text, l.fit, st0) : size };
      const it = push(l, id, l.text.split("\n").map((t, i) => mk("text", t, st, x, al, i * (l.lead ?? 1) * st.size, color(l.color, ink))), gap);
      extras(it); return;
    }
    pairsOf.forEach(([role, name], i) => {
      const rs = roleOf(l), ns0 = styleOf(l, size), ns = l.fit && name ? { ...ns0, size: fit(name, l.fit, ns0) } : ns0, parts: Part[] = [], h = set === "hinge";
      if (role) parts.push(mk("role", roleText(role), rs, h ? hinge - 22 : x, h ? "r" : al, h || name === undefined && l.empty === undefined ? 0 : -(capOf(ns) + (l.inner ?? Math.max(30, ns.size * 0.17))), color(l.roleColor, accent)));
      if (name) parts.push(mk("name", name, ns, h ? hinge + 22 : x, h ? "l" : al, 0, color(l.color, ink)));
      if (l.empty !== undefined) parts.push({ kind: "blank", text: "", signs: [], w: l.empty, x: h ? hinge + 22 : x, align: h ? "l" : al, dy: 0, style: ns, cap: capOf(ns), color: color(l.color, accent) });
      const it = push(l, i || (l.cast && !l.id) ? `${id}.${i}` : id, parts, i ? (role && !h ? gap * 0.6 : (l.lead ?? 1.3) * ns.size - capOf(ns)) : gap);
      if (i === 0) extras(it); else if (l.do) it.line = { ...l, do: each(l) };
    });
    function extras(it: Item) {
      for (const a of it.line.do ?? []) {
        const main = it.parts.filter((p) => p.kind === "name" || p.kind === "text" || p.kind === "blank").pop() ?? it.parts[0]!;
        if (a.act === "late") {
          const st: Style = { ...main.style, size: a.size ?? main.style.size, slope: a.slope ?? main.style.slope }, side = a.side ?? "under", inner = l.inner ?? 30;
          const dy = side === "instead" || side === "after" ? main.dy : side === "under" ? main.dy + inner + 10 + capOf(st) : Math.min(...it.parts.map((p) => p.dy - p.cap)) - inner;
          it.parts.push(mk("late", a.text, st, main.x, main.align, dy, color(a.color, accent), a));
          if (side === "under") room.push({ after: it.i, at: a.at, len: a.len ?? 14, h: inner + 10 + capOf(st) });
        }
        if (a.act === "fill") it.parts.push(mk("late", a.text, main.style, main.x, main.align, main.dy, color(a.color, ink), a));
        if (a.act === "grow") room.push({ after: it.i, at: a.at, len: a.len ?? 20, h: (it.bottom - it.top) * (a.s - 1) });
      }
    }
  });
  const S: Set = { roll, items, room, byId, off: new Float64Array(film.frames + 2), speed: new Float64Array(film.frames + 2) };
  bake(film, S);
  return S;
};
const roomAt = (S: Set, i: number, f: number) => { let h = 0; for (const r of S.room) if (r.after < i) h += r.h * glide(lin(f, r.at, r.at + r.len)); return h; };

/* ---------------------------------------------------------------- the speed: every frame's way is worked out once */
/** The frames a `to` key needs so that the roll arrives without a jolt, from the speed it has to the speed after. */
export const naturalLen = (way: number, v0: number, v1: number) => Math.max(8, Math.round(Math.abs((2 * way) / (Math.abs(v0 + v1) < 1 ? 8 : v0 + v1))));
const bake = (film: Film, S: Set) => {
  const keys = [...S.roll.keys].sort((a, b) => a.at - b.at), n = film.frames + 2; let pos = 0, v = 0;
  type Move = { at: number; len: number; p0: number; v0: number; p1?: number; v1: number; give: number };
  let m: Move = { at: 0, len: 0, p0: 0, v0: 0, v1: 0, give: 0 }, k = 0;
  const where = (q: Move, f: number): [number, number] => {
    const t = q.len ? clamp((f - q.at) / q.len) : 1, T = q.len, past = Math.max(0, f - q.at - T);
    const give = q.give * Math.exp(-(f - q.at) / 3.2) * Math.sin(((f - q.at) * Math.PI) / 5);
    if (q.p1 === undefined) { // from one speed to another
      const way = T * (q.v0 * t + (q.v1 - q.v0) * (t * t * t - (t * t * t * t) / 2)), sp = q.v0 + (q.v1 - q.v0) * t * t * (3 - 2 * t);
      return [q.p0 + way + past * q.v1 + give, sp];
    }
    const D = q.p1 - q.p0, a = q.v0 * T, b = q.v1 * T, t3 = t * t * t, t4 = t3 * t, t5 = t4 * t; // quintic, no jolt at either end
    const c3 = 10 * D - 6 * a - 4 * b, c4 = -15 * D + 8 * a + 7 * b, c5 = 6 * D - 3 * a - 3 * b;
    return [q.p0 + a * t + c3 * t3 + c4 * t4 + c5 * t5 + past * q.v1 + give, T ? (a + 3 * c3 * t * t + 4 * c4 * t3 + 5 * c5 * t4) / T : q.v1];
  };
  for (let f = 0; f < n; f++) {
    while (k < keys.length && keys[k]!.at <= f) {
      const q = keys[k]!; [pos, v] = f === 0 && k === 0 ? [0, 0] : where(m, q.at);
      if (q.to !== undefined) {
        const it = S.byId.get(q.to); if (!it) throw new Error(`key at ${q.at}: there is no line "${q.to}" in this roll. Lines: ${[...S.byId.keys()].join(", ")}`);
        const full = S.roll.y + it.u - (q.y ?? 820), v1 = q.v ?? 0;
        const len = q.len ?? naturalLen(full + roomAt(S, it.i, q.at + 30) - pos, v, v1), p1 = full + roomAt(S, it.i, q.at + len);
        if (q.even) { const e = (p1 - pos) / Math.max(1, len); m = { at: q.at, len: 0, p0: pos, v0: e, v1: e, give: 0 }; } else m = { at: q.at, len, p0: pos, v0: v, p1, v1, give: q.give ?? 0 };
      } else { const v1 = q.v ?? 0, first = f === 0 && k === 0; m = { at: q.at, len: first ? q.len ?? 0 : q.len ?? 10, p0: pos, v0: v, v1, give: q.give ?? 0 }; }
      k++;
    }
    [S.off[f], S.speed[f]] = where(m, f);
  }
};

/* ---------------------------------------------------------------- where everything is at a frame */
const store = new WeakMap<Film, Set[]>();
export const setsOf = (film: Film) => { let s = store.get(film); if (!s) { s = film.rolls.map((r) => setRoll(film, r)); store.set(film, s); } return s; };
const natural = (S: Set, it: Item, f: number) => { const g = Math.min(Math.max(0, f), S.off.length - 1); return S.roll.y + it.u + roomAt(S, it.i, f) - S.off[g]!; };
const actsOf = <K extends Act["act"]>(l: Line, k: K) => (l.do ?? []).filter((a): a is Extract<Act, { act: K }> => a.act === k);
/** Base line of a line on the screen, with what holds it. */
const baseOf = (S: Set, it: Item, f: number): number => {
  const y = natural(S, it, f);
  for (const a of [...actsOf(it.line, "stay"), ...actsOf(it.line, "gate")]) {
    if (f < a.at) continue;
    const hold = a.y ?? natural(S, it, a.at), end = a.until ?? Infinity;
    if (f <= end) return Math.max(y, hold);
    // a stay walks on with the roll from where it stood; a gate is thrown up by what was pressed against it
    return y + Math.max(0, hold - natural(S, it, end)) * (a.act === "gate" ? 1 - ease("glide", f, end, a.len ?? 18) : 1);
  }
  return y;
};
type Press = { i: number; face: number; from: number; P: number; k: number };
const pressOf = (S: Set, f: number): Press[] => S.items.flatMap((it) => actsOf(it.line, "gate").flatMap((a) => {
  if (f < a.at) return [];
  const end = a.until ?? Infinity, g = Math.min(f, end), P0 = baseOf(S, it, g) - natural(S, it, g); if (P0 <= 0.01) return [];
  const b = baseOf(S, it, f) + it.bottom, k = a.press ?? 0.2, open = f > end ? 1 - ease("glide", f, end, a.len ?? 18) : 1;
  return [{ i: it.i, face: b, from: natural(S, it, f) + it.bottom, P: f > end ? P0 * open : P0, k }];
}));
/** Presses the column flat against a line that does not move: y of the free column to y of the pressed one. */
const squash = (p: Press, y: number) => { const u = y - p.from, free = p.face + u - p.P; if (u <= 0) return p.face + u; const s = Math.min(46, p.P / 5 + 0.01), U = p.P / (1 - p.k), z = (u - U) / s, l = z > 30 ? z : Math.log(1 + Math.exp(z)), z0 = -U / s, l0 = Math.log(1 + Math.exp(z0)); return Math.max(free, p.face + p.k * u + (1 - p.k) * s * (l - l0)); };

export type Drawn = { key: string; item: Item; part: Part; x: number; y: number; s: number; sy: number; rot: number; color: string; w: number; signs: { d: string; x: number; y: number; rot: number; fill?: string }[]; whole: boolean; clip?: [number, number, number, number]; rules: [number, number, number, number, string][]; on: boolean; v: number };
export type Picture = { rolls: { set: Set; drawn: Drawn[] }[]; grounds: [string, number][] };

export const picture = (film: Film, f: number): Picture => {
  const grounds: [string, number][] = [];
  const rolls = setsOf(film).map((S) => {
    const press = pressOf(S, f), drawn: Drawn[] = [], v = S.speed[Math.min(Math.max(0, f), S.speed.length - 1)]!;
    for (const it of S.items) {
      let base = baseOf(S, it, f); const held = base - natural(S, it, f), squeeze = press.filter((p) => p.i < it.i && !(held > 0.01));
      const map = (y: number) => squeeze.reduce((q, p) => squash(p, q), y);
      if (it.ground) { grounds.push([it.ground, map(base)]); continue; }
      if (!it.parts.length) continue;
      if (map(base + it.top) > 2400 || map(base + it.bottom) < -700) if (!(it.line.do ?? []).some((a) => a.act === "leave" || a.act === "fill")) continue;
      const acts = it.line.do ?? [];
      let gs = 1, dip = 0;
      for (const a of actsOf(it.line, "grow")) gs *= mix(1, a.s, ease("glide", f, a.at, a.len ?? 20));
      for (const a of actsOf(it.line, "nod")) for (const at of [a.at].flat()) { const t = lin(f, at, at + (a.len ?? 16)); if (t > 0 && t < 1) dip += (a.deep ?? 0.2) * Math.sin(Math.PI * Math.pow(t, 0.62)) ** 1.3; }
      it.parts.forEach((p, pi) => {
        let { x, align } = p; let y0 = base + p.dy, s = 1, rot = 0, color = p.color, clip: Drawn["clip"], w = p.w, on = true;
        if (gs !== 1) { s = gs; y0 = base + it.top + (p.dy - it.top) * gs; x = it.parts[0]!.x + (x - it.parts[0]!.x) * gs; }
        const ya = map(y0), yt = map(y0 - p.cap * s), sy = (squeeze.length && p.cap * s > 0 ? Math.max(0.02, (ya - yt) / (p.cap * s)) : 1) * (it.line.flat ?? 1);
        let y = ya + dip * p.style.size * s; const rules: Drawn["rules"] = [];
        const left = (px = x, al = align, pw = w, ps = s) => px - (al === "c" ? pw * ps * 0.5 : al === "r" ? pw * ps : 0);
        const win = (k: number): [number, number, number, number] => { const X = left(); return [X - 60, y - p.cap * s * 1.34, X + w * s + 60, y + p.style.size * s * 0.34 + k]; };
        let out: Drawn["signs"] = p.signs.map((g) => ({ d: g.d, x: g.x, y: 0, rot: 0 })), whole = true;
        // letters that fall out of the word
        for (const a of actsOf(it.line, "drop")) if (p.kind !== "late" && p.kind !== "role" && p.text.includes(a.part) && f >= a.at) {
          const i0 = p.text.indexOf(a.part), after = p.text.slice(0, i0) + p.text.slice(i0 + a.part.length), T = a.len ?? 24, fall = f - a.at, L2 = signs(after, p.style).signs, shut = ease("glide", f, a.at + Math.round(T * 0.3), Math.round(T * 0.7));
          const w2 = widthOf(after, p.style), flat = p.signs; let j = 0; whole = false;
          const joined = flat.map((g) => g.ch).join("") === p.text; if (!joined) throw new Error(`"${p.text}": an act "drop" needs single letters, give the line track: 0.011 to switch ligatures off`);
          out = flat.map((g, n) => {
            if (n >= i0 && n < i0 + a.part.length) { const t = Math.max(0, fall - (n - i0) * 1.3); return { d: g.d, x: g.x, y: (a.to === "up" ? -1 : 1) * 1.15 * t * t, rot: (n % 2 ? 1 : -1) * t * 0.9, ...(t > 0 ? { fill: film.look.accent } : {}) }; }
            return { d: g.d, x: mix(g.x, L2[j++]!.x, shut), y: 0, rot: 0 };
          });
          w = mix(w, w2, shut);
        }
        for (const a of actsOf(it.line, "late")) if (a.side === "after" && p.kind !== "role") { // a thought is added at the end of the line, and the line closes up round the new middle
          const other = it.parts.find((q) => q.act === a), main = it.parts.find((q) => q.kind === "name" || q.kind === "text"); if (!other || !main) continue;
          const t = ease("glide", f, a.at - 4, 14), add = other.w + main.style.size * 0.3, X = main.x - (main.align === "c" ? main.w / 2 + (add / 2) * t : main.align === "r" ? main.w + add * t : 0);
          if (p === main) { x = X; align = "l"; } else if (p === other) { x = X + main.w + main.style.size * 0.3; align = "l"; }
        }
        for (const a of acts) {
          if (a.act === "aside" && f >= a.at) { const t = ease("glide", f, a.at, a.len ?? 24), s2 = s * (a.s ?? 1), X0 = left(), X1 = left(a.x, a.align ?? align, w, s2); x = mix(X0, X1, t); align = "l"; s = mix(s, s2, t); }
          if (a.act === "swap" && f >= a.at && (p.kind === "role" || p.kind === "name")) { const t = ease("glide", f, a.at, a.len ?? 24), h = it.line.hinge ?? 450, X0 = left(), X1 = p.kind === "role" ? h + 22 : h - 22 - w * s; x = mix(X0, X1, t); align = "l"; y += (p.kind === "role" ? -1 : 1) * 0.62 * p.style.size * Math.sin(Math.PI * t); }
          if (a.act === "leave" && f >= a.at && (a.part === "line" || p.kind !== "role")) { const t = ease(a.curve ?? "glide", f, a.at, a.len ?? 22); x = mix(x, a.x, t); y = mix(y, a.y + (a.part === "line" ? p.dy : 0), t); rot = (a.rot ?? 0) * t; s = mix(s, a.s ?? 1, t); }
          if (a.act === "tint" && f >= a.at) { const who = a.part ?? "name"; if (who === "line" || (who === "role") === (p.kind === "role")) color = tint(color, a.color === "ink" ? film.look.ink : a.color === "accent" ? film.look.accent : a.color, ease("hand", f, a.at, a.len ?? 10)); }
        }
        const me = p.act;
        if (p.kind === "late" && me?.act === "late") {
          on = f >= me.at; const t = ease("soft", f, me.at, me.len ?? 14), drop = p.cap * s * 1.5;
          if (t < 1) { clip = win(0); y += drop * (1 - t); }
        } else if (p.kind === "late" && me?.act === "fill") {
          on = f >= me.at; const t = ease(me.from === "left" || me.from === "right" ? "glide" : "land", f, me.at, me.len ?? 30), d = me.from ?? "top";
          if (d === "top") y = mix(-60, y, t); else if (d === "bottom") y = mix(1980 + p.cap, y, t); else if (d === "left") x = mix(x - left() - w * s - 40, x, t); else x = mix(x + 1120 - left(), x, t);
          on = on && t > 0;
        } else {
          const gone = acts.find((a) => a.act === "late" && a.side === "instead" && f >= a.at);
          if (gone && p.kind !== "role") { const t = ease("soft", f, gone.at as number, gone.len ?? 14); clip = win(0); y -= p.cap * s * 1.5 * t; on = t < 1; }
        }
        for (const a of acts) {
          if ((a.act === "show" || a.act === "hide") && a.part && a.part !== "line" && (a.part === "role") !== (p.kind === "role")) continue;
          if (a.act === "show" && f < a.at) on = false;
          if (a.act === "show" && f >= a.at && f < a.at + (a.len ?? 12)) { const t = ease("soft", f, a.at, a.len ?? 12); clip = win(0); y += p.cap * s * 1.5 * (1 - t); }
          if (a.act === "hide" && f >= a.at) { const t = ease("fall", f, a.at, a.len ?? 8); clip = clip ?? win(0); y -= p.cap * s * 1.5 * t; if (t >= 1) on = false; }
          if (a.act === "strike" && f >= a.at && p.kind === (a.part ?? "name") || (a.act === "strike" && f >= a.at && p.kind === "text" && !a.part)) { const t = ease("glide", f, a.at, a.len ?? 9), X = left(), e = p.style.size * s * 0.1, th = Math.max(4, p.style.size * s * 0.05), mid = p.text === p.text.toUpperCase() ? p.cap / 2 : xOf(p.style) * 0.52; rules.push([X - e, y - mid * s * sy - th / 2, (w * s + 2 * e) * t, th, (a as { color?: string }).color ?? film.look.accent]); }
        }
        if (p.kind === "rule") {
          const th = it.line.thick ?? 3; let gapW = it.line.open ?? 0;
          for (const a of acts) { if (a.act === "close" && f >= a.at) gapW = mix(gapW, 0, ease("fall", f, a.at, a.len ?? 4)); if (a.act === "open" && f >= a.at) gapW = mix(gapW, a.to ?? w, ease("glide", f, a.at, a.len ?? 20)); }
          const half = (w * s - gapW) / 2; if (half > 0.5) rules.push([left(), y - th, half, th, color], [left() + w * s - half, y - th, half, th, color]);
        }
        if (p.kind === "blank") { const fl = acts.find((a) => a.act === "fill") as Extract<Act, { act: "fill" }> | undefined, e = fl ? fl.at + (fl.len ?? 30) : Infinity, t = 1 - ease("fall", f, e - 16, 11), W = w * t; if (W > 1) rules.push([left() + (w - W) / 2, y + 10, W, 4, color]); }
        drawn.push({ key: `${it.id}/${pi}`, item: it, part: p, x: left(), y, s, sy, rot, color, w: w * s, signs: on ? out : [], whole, ...(clip ? { clip } : {}), rules: on ? rules : [], on, v: held > 0.01 || squeeze.length || rot ? 0 : v });
      });
    }
    return { set: S, drawn };
  });
  return { rolls, grounds };
};
/** Base line of a line on the screen, for sounds and things of your own: `yOf(film, "gate", 120)`. */
export const yOf = (film: Film, id: string, f: number) => { for (const S of setsOf(film)) { const it = S.byId.get(id); if (it) return baseOf(S, it, f); } throw new Error(`no line "${id}"`); };
/** First frame in which the base line of a line has come up to the height y. */
export const passes = (film: Film, id: string, y: number) => { const g = (f: number) => yOf(film, id, f) - y, up = g(0) > 0; for (let f = 1; f < film.frames; f++) if (g(f) <= 0 === up) return f; return -1; };
export const tickSounds = (film: Film) => (film.ticks ?? []).flatMap((t) => { const S = setsOf(film).find((s) => !t.roll || s.roll.id === t.roll); if (!S) throw new Error(`ticks: no roll "${t.roll}"`); const out: { f: number; s: string; note: string; db: number }[] = []; let n = 0; const notes = t.notes ?? ["D4"];
  for (const it of S.items) if (it.parts.length) for (let f = Math.max(1, t.from ?? 1); f < (t.to ?? film.frames); f++) { const a = natural(S, it, f - 1), b = natural(S, it, f); if ((a > t.y) !== (b > t.y)) out.push({ f, s: t.s ?? "tick", note: notes[n++ % notes.length]!, db: t.db ?? -34 }); }
  return out.sort((a, b) => a.f - b.f).filter((q, i, l) => !i || q.f - l[i - 1]!.f >= 2); });
export { faceOf, soft };
