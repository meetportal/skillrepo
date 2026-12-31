/** From states to places. Every state of the text is laid out once; a letter's place on a frame is its first place plus the part of every later move it has made. */
import { clamp, glide, leave, lin, mix, reach, settle, stroke } from "./ease";
import { type Drawn, type FaceStyle, glyph, kern, measure, metrics } from "./face";
import { compile, type Film, type Mark, type NoteData, type Para, type Point, type View } from "./model";

export type Spot = { x: number; y: number; adv: number; row: number; para: string; prow: number; size: number };
type Row = { y: number; x0: number; x1: number; size: number; para: string; ids: number[] };
type Layout = { f: number; spots: Map<number, Spot>; rows: Row[]; heads: Map<string, { x: number; y: number; size: number }>; top: number; bottom: number };
type Delta = { t: number; len: number; dx: number; dy: number; key: boolean };
/** one uninterrupted stay of a letter in one line */
type Span = { from: number; to: number; x: number; y: number; deltas: Delta[]; adv: number; row: number; para: string; size: number; enter: "start" | "key" | "word" | "hop"; exit: "key" | "word" | "hop" | "end"; lift?: { t: number; len: number; dx: number; dy: number } };
export type Scene = { film: Film; layouts: Layout[]; spans: Span[][]; styles: Map<string, FaceStyle>; notes: { data: NoteData; w: number; h: number; lines: string[]; style: FaceStyle; pad: [number, number] }[] };
export type Box = [number, number, number, number];

const scenes = new WeakMap<Film, Scene>();
export const styleIn = (film: Film, p?: Para, note = false): FaceStyle => ({
  font: p?.font ?? film.look.font, size: note ? film.look.noteSize ?? 54 : p?.size ?? film.look.size, wght: note ? Math.min(600, film.look.wght + 60) : p?.wght ?? film.look.wght, italic: p?.italic, track: p?.track ?? film.look.track ?? -0.012, pairs: film.look.pairs,
});
const wrap = (text: string, s: FaceStyle, width: number) => {
  const out: string[] = [""];
  for (const [k, part] of text.split("\n").entries()) { if (k) out.push(""); for (const w of part.split(" ")) { const l = out[out.length - 1]!, t = l ? l + " " + w : w; if (l && measure(t, s).width > width) out.push(w); else out[out.length - 1] = t; } }
  return out;
};
export const wrapNote = wrap;

export const sceneOf = (film: Film): Scene => {
  const had = scenes.get(film); if (had) return had;
  const play = compile(film), { chars, paras, snaps } = play, look = film.look, X = look.x ?? 90, W = look.width ?? 900;
  const styles = new Map(Object.values(paras).map((p) => [p.id, styleIn(film, p)]));
  const ns = styleIn(film, undefined, true);
  const notes = play.notes.map((data) => { const lines = wrap(data.full, ns, Math.min(W, 820) - ns.size * 1.2); return { data, lines, style: ns, pad: [ns.size * 0.6, ns.size * 0.42] as [number, number], w: Math.max(...lines.map((l) => measure(l, ns).width)) + ns.size * 1.2, h: lines.length * ns.size * 1.2 + ns.size * 0.72 }; });
  const layouts = snaps.map((s): Layout => {
    const spots: Layout["spots"] = new Map(), rows: Row[] = [], heads: Layout["heads"] = new Map();
    let y = 0, first = true, bottom = 0;
    for (const p of s.paras) {
      const o = paras[p.id]!, st = styles.get(p.id)!, lead = (o.lead ?? look.lead ?? 1.24) * st.size, align = o.align ?? look.align ?? "l", m = metrics(st), W = o.width ?? look.width ?? 900;
      y += first ? m.cap : (o.gap ?? look.gap ?? 0.35) * st.size + lead; first = false;
      // break into rows; what is still being typed counts as if it stood there already, so nothing jumps up and down again
      const lines: number[][] = [[]]; let x = 0, soon = 0, word: number[] = [], ww = 0, lastCh = "";
      const flush = () => { if (!word.length) return; const live = word.find((i) => s.rest.has(i)), more = live === undefined ? undefined : s.rest.get(live), full = ww + (more ? measure(more.word, st).width : 0); if (lines[lines.length - 1]!.length && x + soon + full > W + 0.5) { lines.push([]); x = 0; soon = 0; } lines[lines.length - 1]!.push(...word); x += ww; if (more) soon = measure(more.all, st).width; word = []; ww = 0; };
      for (const i of p.ids) { const ch = chars[i]!.ch, a = glyph(ch, st).adv + (lastCh ? kern(lastCh, ch, st) : 0); if (ch === "\n") { flush(); lines[lines.length - 1]!.push(i); lines.push([]); x = 0; soon = 0; } else if (ch === " ") { flush(); lines[lines.length - 1]!.push(i); x += a; const more = s.rest.get(i); if (more) soon = measure(more.all, st).width; } else { word.push(i); ww += a; } lastCh = ch; }
      flush();
      let extra = 0;
      lines.forEach((ids, r) => {
        if (r) y += lead + extra; extra = 0;
        let cx = 0, prev = ""; const at: [number, number, number][] = [];
        for (const i of ids) { const ch = chars[i]!.ch, g = glyph(ch, st); cx += prev ? kern(prev, ch, st) : 0; at.push([i, cx, g.adv]); cx += g.adv; prev = ch; }
        let ink = cx; for (let k = ids.length - 1; k >= 0 && /[ \n]/.test(chars[ids[k]!]!.ch); k--) ink = at[k]![1];
        const x0 = align === "l" ? X : align === "r" ? X + W - ink : X + (W - ink) / 2;
        const row = rows.length; rows.push({ y, x0, x1: x0 + ink, size: st.size, para: p.id, ids });
        if (r === 0) heads.set(p.id, { x: x0, y, size: st.size });
        for (const [i, ax, adv] of at) spots.set(i, { x: x0 + ax, y, adv, row, para: p.id, prow: r, size: st.size });
        for (const q of s.rooms) if (ids.includes(q.id)) { const n = notes.find((v) => v.data.id === q.px)!; if (n.data.under) extra += n.h + st.size * 0.34; }
        bottom = y + extra;
      });
      y += extra;
    }
    return { f: s.f, spots, rows, heads, top: 0, bottom };
  });
  const spans: Span[][] = chars.map(() => []);
  layouts.forEach((l, k) => {
    const s = snaps[k]!, before = layouts[k - 1], grows = !!before && l.spots.size > before.spots.size;
    for (const row of l.rows) row.ids.forEach((i, j) => {
      const sp = l.spots.get(i)!, was = before?.spots.get(i), list = spans[i]!, cur = list[list.length - 1], carried = s.carry?.ids.has(i);
      if (was && cur && cur.to === Infinity && carried) { cur.deltas.push({ t: s.f, len: s.len, dx: sp.x - was.x, dy: sp.y - was.y, key: false }); cur.lift = { t: s.f, len: s.len, dx: sp.x - was.x, dy: sp.y - was.y }; cur.row = sp.row; cur.para = sp.para; return; }
      const hop = was && was.para === sp.para && was.prow !== sp.prow;
      if (was && cur && cur.to === Infinity && !hop) {
        if (Math.abs(sp.x - was.x) > 0.01 || Math.abs(sp.y - was.y) > 0.01) {
          const flat = Math.abs(sp.y - was.y) < 0.01, key = s.kind === "key" && flat;
          // letters behind a caret that writes step aside just before the new letter is there
          cur.deltas.push({ t: key && grows ? s.f - 1.5 : s.f, len: key ? (grows ? 3.5 : s.len) : s.kind === "key" ? 11 : Math.max(s.len, 14), dx: sp.x - was.x, dy: sp.y - was.y, key: s.kind === "key" });
        }
        cur.row = sp.row; cur.para = sp.para;
        return;
      }
      if (cur && cur.to === Infinity) { cur.to = s.f; cur.exit = "hop"; }
      // a new letter starts with the same lag as the letter beside it
      const mates = [row.ids[j - 1], row.ids[j + 1]].map((q) => (q === undefined ? undefined : spans[q]![spans[q]!.length - 1])).filter((q) => q && q.to === Infinity && q.from < s.f && before);
      const mate = hop ? undefined : mates[0] ?? mates[1];
      // the first letter of a new line moves up and down with the line above it, or below
      const near = mate || hop || !before ? undefined : [l.rows[sp.row - 1], l.rows[sp.row + 1]].flatMap((r) => (r?.ids[0] === undefined ? [] : [spans[r.ids[0]]![spans[r.ids[0]]!.length - 1]])).find((q) => q && q.to === Infinity && q.from < s.f);
      const deltas = mate ? mate.deltas.filter((d) => d.t + d.len > s.f) : near ? near.deltas.filter((d) => d.t + d.len > s.f && d.t < s.f).map((d) => ({ ...d, dx: 0 })) : [];
      list.push({ from: s.f, to: Infinity, x: sp.x - deltas.reduce((v, d) => v + d.dx, 0), y: sp.y - deltas.reduce((v, d) => v + d.dy, 0), deltas: [...deltas], adv: sp.adv, row: sp.row, para: sp.para, size: sp.size, enter: k === 0 ? "start" : hop ? "hop" : s.kind === "key" ? "key" : "word", exit: "end" });
    });
    if (before) for (const i of before.spots.keys()) if (!l.spots.has(i)) { const c = spans[i]![spans[i]!.length - 1]!; c.to = s.f; c.exit = s.kind === "key" || s.crisp ? "key" : "word"; }
  });
  const scene = { film, layouts, spans, styles, notes };
  scenes.set(film, scene);
  return scene;
};

export type Now = { id: number; ch: string; x: number; y: number; adv: number; row: number; para: string; size: number; o: number; scale: number; /** on its way to its double, or lying on it */ meets: boolean; style: FaceStyle; glyph: Drawn; live: boolean };
const spanAt = (s: Span[], f: number) => { for (let i = s.length - 1; i >= 0; i--) if (f >= s[i]!.from) return s[i]!; return undefined; };
const placeOf = (s: Span, f: number) => {
  let x = s.x, y = s.y;
  for (const d of s.deltas) { const t = s.lift && s.lift.t === d.t ? stroke(f, d.t, d.t + d.len) : d.key ? settle(f, d.t, d.len) : glide(f, d.t, d.len); x += d.dx * t; y += d.dy * t; }
  if (s.lift) { const t = lin(f, s.lift.t, s.lift.t + s.lift.len); y -= Math.sin(Math.PI * t) * s.size * 0.34; }
  return { x, y };
};
/** Where a letter is on frame f, also a moment after it has gone. */
export const letterAt = (film: Film, id: number, f: number) => { const sc = sceneOf(film), s = spanAt(sc.spans[id]!, f) ?? sc.spans[id]![0]; if (!s) return undefined; const p = placeOf(s, Math.min(f, s.to)); return { ...p, adv: s.adv, size: s.size, row: s.row, live: f < s.to }; };

export const lettersAt = (film: Film, f: number): Now[] => {
  const sc = sceneOf(film), { chars, flights, meets } = compile(film), out: Now[] = [];
  sc.spans.forEach((list, id) => {
    const ch = chars[id]!.ch; if (ch === " " || ch === "\n") return;
    for (const s of list) {
      const fade = s.exit === "hop" ? 5 : s.exit === "word" ? 4 : 2;
      if (f < s.from || f >= s.to + fade) continue;
      let o = s.enter === "start" ? 1 : s.enter === "key" ? lin(f, s.from - 1.2, s.from + 1) : s.enter === "word" ? lin(f, s.from, s.from + 7) : lin(f, s.from + 1, s.from + 8), dx = 0;
      if (s.enter === "hop") dx = -(1 - settle(f, s.from, 12)) * s.size * 0.32;
      if (f >= s.to - (s.exit === "key" ? 2 : 0)) { o *= 1 - (s.exit === "key" ? lin(f, s.to - 2, s.to) : lin(f, s.to, s.to + fade)); if (s.exit === "hop") dx = leave(f, s.to, 7) * s.size * 0.5; }
      for (const v of flights) if (v.ids.has(id)) {
        if (v.out) { const t = lin(f, v.f, v.f + v.len); dx += v.side * 1150 * t * t * (1.4 * t - 0.4); if (f >= s.to) o = 0; }
        else { const t = f - v.f, hit = 7; o = 1; dx += v.side * (t < hit ? 1150 * (1 - Math.max(0, t) / hit) : s.size * 0.34 * Math.sin((Math.PI * Math.min(11, t - hit)) / 11) * Math.exp(-(t - hit) / 9)); }
      }
      let dy = 0, met = false;
      for (const v of meets) { const k = v.ids.findIndex((g) => g.includes(id)); if (k < 0) continue; const t = glide(f, v.f, v.len) - glide(f, v.until, v.len); if (t <= 0) continue; met = true; const j = v.ids[k]!.indexOf(id), all = v.ids.map((g) => letterAt(film, g[j]!, f)!), me = all[k]!; dx += t * (all.reduce((q, w) => q + w.x, 0) / all.length - me.x); dy += t * (all.reduce((q, w) => q + w.y, 0) / all.length - me.y); if (k > 0 && t > 0.995) o = 0; }
      const st = sc.styles.get(s.para)!, p = placeOf(s, Math.min(f, s.to + (s.exit === "hop" ? 0 : 0)));
      const t = s.lift ? Math.sin(Math.PI * lin(f, s.lift.t, s.lift.t + s.lift.len)) : 0;
      out.push({ id, ch, x: p.x + dx, y: p.y + dy, meets: met, adv: s.adv, row: s.row, para: s.para, size: s.size, o, scale: 1 + 0.05 * t, style: st, glyph: glyph(ch, st), live: f < s.to });
    }
  });
  return out;
};
const layoutAt = (film: Film, f: number) => { const l = sceneOf(film).layouts; let k = 0; while (k + 1 < l.length && l[k + 1]!.f <= f) k++; return { k, now: l[k]! }; };
/** The paragraphs as they stand on frame f. */
export const stateAt = (film: Film, f: number) => { const p = compile(film), { k } = layoutAt(film, f); return p.snaps[k]!.paras.map((q) => ({ id: q.id, say: q.ids.map((i) => p.chars[i]!.ch).join(""), ids: q.ids })); };
export const findIds = (film: Film, f: number, words: string, o: { nth?: number; line?: string } = {}) => {
  words = words.replace(/\n/g, " ");
  const all = stateAt(film, f); let nth = o.nth ?? 1;
  if (words === "all") return all.flatMap((p) => p.ids);
  for (const p of all) { if (o.line && o.line !== p.id) continue; if (words === "#" + p.id) return p.ids; const say = p.say.replace(/\n/g, " "); for (let i = say.indexOf(words); i >= 0; i = say.indexOf(words, i + 1)) if (--nth === 0) return p.ids.slice(i, i + words.length); }
  throw new Error(`"${words}" is not in the text at frame ${f}: ${all.map((p) => p.say).join(" / ")}`);
};
/** Rectangles, one for each row, round some letters. `upto` 0 to 1 takes only the first part. Follows the letters while they move. */
export const rowsOf = (film: Film, ids: number[], f: number, upto = 1) => {
  const out: { x0: number; x1: number; y: number; size: number; row: number }[] = [], n = ids.length * upto;
  ids.forEach((id, i) => {
    if (i >= n) return;
    const p = letterAt(film, id, f); if (!p || !p.live) return;
    const part = Math.min(1, n - i), last = out[out.length - 1], x1 = p.x + p.adv * part;
    if (last && last.row === p.row && Math.abs(last.y - p.y) < p.size * 0.5) { last.x1 = Math.max(last.x1, x1); last.x0 = Math.min(last.x0, p.x); } else out.push({ x0: p.x, x1, y: p.y, size: p.size, row: p.row });
  });
  return out;
};
/** The box round some words on frame f, in the world of the text. Words, "#line" or "all". */
export const boxOf = (film: Film, f: number, words: string, o: { nth?: number; line?: string } = {}): Box => {
  const r = rowsOf(film, findIds(film, f, words, o), f), m = metrics(styleIn(film));
  if (!r.length) return [0, 0, 1, 1];
  const c = m.cap / film.look.size;
  return [Math.min(...r.map((q) => q.x0)), Math.min(...r.map((q) => q.y - q.size * c)), Math.max(...r.map((q) => q.x1)), Math.max(...r.map((q) => q.y + q.size * 0.05))];
};

/** Caret on frame f: place, height, and how visible it is. */
export const caretAt = (film: Film, who: string, f: number) => {
  const play = compile(film), keys = play.carets[who]!; let k = -1;
  while (k + 1 < keys.length && keys[k + 1]!.f <= f) k++;
  if (k < 0) return null;
  /** how far the lines beside an empty one still are from their place */
  const lag = (now: Layout, r: number) => { for (const i of [now.rows[r - 1]?.ids[0], now.rows[r + 1]?.ids[0]]) { if (i === undefined) continue; const p = letterAt(film, i, f); if (p?.live) return p.y - now.spots.get(i)!.y; } return 0; };
  const spot = (i: number) => {
    const q = keys[i]!, { now } = layoutAt(film, f), base = (() => { if (q.left !== null && play.chars[q.left]!.ch !== "\n") { const p = letterAt(film, q.left, f); const row = p && now.rows.find((v) => v.ids.includes(q.left!)), ends = row?.ids[row.ids.length - 1] === q.left && play.chars[q.left]!.ch !== " "; /* at the end of a line a little air after the last sign */ if (p && p.live) return { x: p.x + p.adv + (ends ? p.size * 0.045 : 0), y: p.y, size: p.size }; }
      if (q.left !== null) { const r = now.rows.findIndex((v) => v.ids.includes(q.left!)), n = now.rows[r + 1]; if (n) return { x: n.x0, y: n.y, size: n.size }; }
      const h = now.heads.get(q.para); if (!h) return null; const first = now.rows.find((r) => r.para === q.para)!.ids[0]; const l = first !== undefined ? letterAt(film, first, f) : undefined; return l ? { x: l.x, y: l.y, size: l.size } : { x: h.x, y: h.y + lag(now, now.rows.findIndex((r) => r.para === q.para)), size: h.size }; })();
    return base;
  };
  const cur = spot(k); if (!cur) return null;
  const q = keys[k]!, old = k > 0 && !q.jump ? spot(k - 1) : null;
  let { x, y } = cur;
  if (old && Math.abs(old.y - cur.y) < 2) x = mix(old.x, cur.x, settle(f, q.f - 0.5, 2.5));
  const last = q.f, busy = [...play.busy[who]!, ...play.quietly[who]!].some(([a, b]) => f >= a - 2 && f <= b + 12), idle = f - last;
  const beat = (idle - 16) % 34, blink = busy || idle < 16 ? 1 : beat < 14 ? 1 - lin(beat, 0, 2.5) : lin(beat, 14, 16.5);
  const room = play.seen[who]!.reduce((v, [a, b]) => Math.max(v, lin(f, a - 1, a + 2) * (1 - lin(f, b, b + 6))), 0);
  const held = play.sels.some((s) => s.by === who && f >= s.from && f < s.to);
  return { x, y, size: cur.size, o: room * (held || q.quiet ? 0 : blink), room, quiet: q.quiet ?? false, idle: busy ? 0 : idle };
};
export const selsAt = (film: Film, f: number) => compile(film).sels.filter((s) => f >= s.from && f < s.to + 5).map((s) => ({ by: s.by, o: 1 - lin(f, s.to, s.to + 5), done: f >= s.from + s.len, rows: rowsOf(film, s.ids, f, Math.ceil(stroke(f, s.from, s.from + s.len) * s.ids.length) / s.ids.length) }));

const spotFor = (film: Film, p: Point, f: number): [number, number] => {
  if (p.kind === "free") return p.xy!;
  if (p.kind === "carry") { const a = letterAt(film, p.ids[0]!, f)!, b = letterAt(film, p.ids[p.ids.length - 1]!, f)!; return [mix(a.x, b.x + b.adv, 0.6), a.y - a.size * 0.05]; }
  const up = p.kind === "sweep" ? stroke(f, p.f, p.until) : p.end ? 1 : 0, n = p.ids.length - 1, a = letterAt(film, p.ids[Math.round(Math.max(0, Math.min(n, n * up)))]!, f)!;
  if (p.kind === "sweep") { const r = rowsOf(film, p.ids, f, Math.max(0.001, up)), l = r[r.length - 1]; if (l) return [l.x1, l.y + l.size * 0.02]; }
  return [a.x + (p.end ? a.adv : 0), a.y + a.size * 0.02];
};
/** Pointer on frame f: it comes, does its work, steps aside, and leaves if nothing follows within a second. */
export const pointerAt = (film: Film, who: string, f: number) => {
  const play = compile(film), l = play.points[who]!, edge = film.cast[who]!.edge ?? "r", TRAVEL = 20, IDLE = 20;
  if (!l.length) return null;
  const aside = (p: Point): [number, number] => { if (p.kind === "free") return p.xy!; const [x, y] = spotFor(film, p, Math.max(f, p.until)), z = film.look.size, cam = cameraAt(film, Math.max(f, p.until)), edge = cam.x + 460 / cam.z; return [Math.min(x + z * 0.42, Math.max(x, edge)), y + z * 0.75]; };
  for (let i = 0; i < l.length; i++) {
    const p = l[i]!, next = l[i + 1], gap = next ? next.f - p.until : Infinity;
    const start = p.f - (i > 0 && p.f - l[i - 1]!.until < IDLE + TRAVEL ? Math.min(TRAVEL, Math.max(6, p.f - l[i - 1]!.until - 2)) : TRAVEL);
    if (f < start) continue;
    if (next && gap < IDLE + TRAVEL && f >= next.f - Math.min(TRAVEL, Math.max(6, gap - 2))) continue;
    if (next && f >= next.f - TRAVEL && gap >= IDLE + TRAVEL) continue;
    const goal = spotFor(film, p, Math.min(Math.max(f, p.f), p.until));
    if (f < p.f) {
      const linked = i > 0 && p.f - l[i - 1]!.until < IDLE + TRAVEL, from: [number, number] = linked ? aside(l[i - 1]!) : [goal[0] + (edge === "r" ? 1 : -1) * 260, goal[1] + 330];
      const t = reach(f, start, p.f), bow = Math.sin(Math.PI * t) * 0.09, dx = goal[0] - from[0], dy = goal[1] - from[1];
      return { x: from[0] + dx * t - dy * bow, y: from[1] + dy * t + dx * bow, o: linked ? 1 : lin(f, start, start + 6), down: 0, coming: linked || p.tag === false ? 0 : settle(f, start + 1, 7) };
    }
    const off = aside(p), t = glide(f, p.until + 3, 16);
    const gone = gap < IDLE + TRAVEL ? 0 : lin(f, p.until + IDLE - 8, p.until + IDLE);
    if (gone >= 1) return null;
    return { x: mix(goal[0], off[0], t), y: mix(goal[1], off[1], t), o: 1 - gone, down: p.kind === "free" ? 0 : lin(f, p.f - 2, p.f) * (1 - lin(f, p.until, p.until + 4)), coming: p.tag !== false && p.f - start === TRAVEL && !(i > 0 && p.f - l[i - 1]!.until < IDLE + TRAVEL) ? 1 - lin(f, p.f, p.f + 6) : 0 };
  }
  return null;
};
export type Side = "right" | "over" | "under" | "over left" | "under left";
const SIDES: Side[] = ["right", "over", "under", "over left", "under left"];
type FlagSpan = { from: number; to: number; side: Side };
const flagCache = new WeakMap<Film, Record<string, FlagSpan[]>>();
/** When a name is shown, and on which side of the caret: the side that covers the fewest letters while it stands. */
export const flagSpans = (film: Film, who: string): FlagSpan[] => {
  let all = flagCache.get(film); if (!all) flagCache.set(film, (all = {}));
  if (all[who]) return all[who];
  const names = Object.keys(film.cast), others = names.slice(0, names.indexOf(who)); others.forEach((w) => flagSpans(film, w));
  const c = film.cast[who]!, play = compile(film), rule = c.flag ?? "active", none: FlagSpan[] = [];
  if (!c.name || rule === "never") return (all[who] = none);
  const raw: [number, number][] = rule === "always" ? play.seen[who]!.map(([a, b]) => [a, Math.min(b, film.frames)]) : Array.isArray(rule) ? rule.map((r) => [...r] as [number, number])
    : [...play.busy[who]!].map(([a, b]) => [a, b + 26] as [number, number]).sort((p, q) => p[0] - q[0]).reduce<[number, number][]>((l, s) => { const p = l[l.length - 1]; const away = play.carets[who]!.some((k, i, all) => i > 0 && Math.abs(k.f - s[0]) < 1.5 && all[i - 1]!.para !== k.para); if (p && s[0] - p[1] < 6 && !away) p[1] = Math.max(p[1], s[1]); else { if (p && away) p[1] = Math.min(p[1], s[0] - 5); l.push([...s]); } return l; }, []);
  return (all[who] = raw.map(([from, to]) => {
    if (c.side) return { from, to, side: c.side };
    const cost = Object.fromEntries(SIDES.map((q, i) => [q, i * 0.5])) as Record<Side, number>;
    for (let f = Math.max(0, Math.round(from) + 3); f < Math.min(to, film.frames); f += 3) {
      const k = caretAt(film, who, f); if (!k) continue; const l = lettersAt(film, f), z = cameraAt(film, f).z, near = others.flatMap((w) => { const g = flagAt(film, w, f), p = caretAt(film, w, f); return p && g.t > 0.3 ? [flagBox(film, w, p, z, g.side)] : []; });
      for (const side of SIDES) { const [x0, y0, x1, y1] = flagBox(film, who, k, z, side); cost[side] += l.reduce((n, q) => n + (q.x + q.glyph.x1 > x0 && q.x + q.glyph.x0 < x1 && q.y + q.glyph.y1 > y0 && q.y + q.glyph.y0 < y1 ? 1 : 0), 0) + ((b) => (b[2] > 1064 || b[0] < 16 ? 18 : 0))(onScreen(film, f, [x0, y0, x1, y1])) + near.filter((b) => b[2] > x0 && b[0] < x1 && b[3] > y0 && b[1] < y1).length * 4; }
    }
    const side = SIDES.reduce((m, q) => (cost[q] < cost[m] ? q : m), "right" as Side);
    return { from, to, side };
  }));
};
export const flagStyle = (film: Film, z: number): FaceStyle => ({ ...styleIn(film, undefined, true), size: Math.max(20, 58 / Math.max(0.6, z)) });
export const flagBox = (film: Film, who: string, c: { x: number; y: number; size: number }, z: number, side: Side): Box => {
  const st = flagStyle(film, z), w = measure(film.cast[who]!.name || "a", st).width + st.size * 0.8, h = st.size * 1.34;
  const flip = side.endsWith("left"), x = side === "right" ? c.x + c.size * 0.16 : flip ? c.x - w + c.size * 0.04 : c.x - c.size * 0.014, y = side === "right" ? c.y - c.size * 0.34 - h / 2 : side.startsWith("over") ? c.y - c.size * 0.79 - h : c.y + c.size * 0.23;
  return [x, y, x + w, y + h];
};
/** The name on frame f: how far it is open, and its side. */
export const flagAt = (film: Film, who: string, f: number): { t: number; side: Side } => {
  const play = compile(film), inRoom = play.seen[who]!.reduce((v, [a, b]) => Math.max(v, lin(f, a - 1, a + 5) * (1 - lin(f, b - 2, b + 3))), 0);
  let best = { t: 0, side: "over" as Side };
  for (const s of flagSpans(film, who)) { const t = inRoom * settle(f, s.from, 9) * (1 - leave(f, s.to, 6)); if (t > best.t) best = { t, side: s.side }; }
  return best;
};

export type NoteNow = { data: NoteData; x: number; y: number; w: number; h: number; tail: number; o: number; grow: number; lines: string[]; style: FaceStyle; pad: [number, number] };
export const notesAt = (film: Film, f: number): NoteNow[] => sceneOf(film).notes.filter((n) => f >= n.data.from && f < n.data.to + 6).map((n) => {
  const d = n.data, X = film.look.x ?? 90, W = film.look.width ?? 900, st = n.style;
  let say = ""; for (const k of d.keys) if (k.f <= f) say = k.say;
  // the box is as wide as its last line will be, and opens with the words
  const shown = wrap(say, st, Math.min(W, 820) - st.size * 1.2);
  const inner = d.keys.reduce((w, k, i) => { const v = Math.max(...wrap(k.say, st, Math.min(W, 820) - st.size * 1.2).map((l) => measure(l, st).width)), p = i ? Math.max(...wrap(d.keys[i - 1]!.say, st, Math.min(W, 820) - st.size * 1.2).map((l) => measure(l, st).width)) : 0; return w + (v - p) * settle(f, k.f - 1, 6); }, 0);
  const deep = d.keys.reduce((h, k, i) => { const v = wrap(k.say, st, Math.min(W, 820) - st.size * 1.2).length, p = i ? wrap(d.keys[i - 1]!.say, st, Math.min(W, 820) - st.size * 1.2).length : 1; return h + (v - p) * glide(f, k.f - 1, 10); }, 1);
  const rows = rowsOf(film, d.on, Math.min(f, d.to - 0.01)), r = rows[rows.length - 1] ?? { x0: X, x1: X, y: 0, size: film.look.size, row: 0 };
  const mid = d.x ?? (r.x0 + r.x1) / 2, w = Math.max(st.size * 1.5, inner + st.size * 1.2), h = deep * st.size * 1.2 + st.size * 0.72;
  const x = clamp(mid - Math.min(n.w * 0.3, 180), X, Math.max(X, X + W - n.w));
  return { data: d, x, y: d.under ? r.y + r.size * 0.46 : r.y - r.size * 0.95 - h, w, h, tail: clamp(mid, x + st.size * 0.6, x + Math.max(st.size * 0.6, w - st.size * 0.6)), o: 1 - lin(f, d.to, d.to + 6), grow: settle(f, d.from, 10), lines: shown, style: st, pad: n.pad };
});

export type Tone = { pale: number; hide: number; tint?: string; tintT: number };
/** pale and light are answered per letter by the latest stroke that has reached it */
export const toneOf = (film: Film, marks: Mark[], id: number, para: string, f: number): Tone => {
  const p = compile(film).paras[para]!; let pale = p.tone === "pale" ? 1 : 0, hide = 0, color: string | undefined, tt = 0;
  if (p.tone === "color" && p.by) { color = film.cast[p.by]!.color; tt = 1; }
  const c = compile(film).chars[id]!, w = c.by ? film.cast[c.by] : undefined, dry = w?.dry ?? film.look.dry ?? 40;
  if (w && dry > 0 && !color) { const b = sceneOf(film).spans[id]![0]?.from ?? 0; color = w.color; tt = 1 - lin(f, b + dry * 0.35, b + dry); }
  for (const m of marks) { if (m.kind !== "pale" && m.kind !== "light" && m.kind !== "hide" && m.kind !== "tint") continue; const i = m.ids.indexOf(id); if (i < 0) continue; const s = m.starts[i]!; const t = m.kind === "tint" ? lin(f, s, s + 8) : settle(f, s, m.kind === "light" ? 8 : 14); const back = m.to === Infinity ? 0 : settle(f, m.to, 12); if (m.kind === "tint") { if (f >= s) { const own = t * (1 - back); if (own >= tt) { color = m.by ? film.cast[m.by]!.color : color; tt = own; } } } else { const k = t * (1 - back); pale = mix(pale, m.kind === "light" ? 0 : 1, m.kind === "hide" ? 0 : k); hide = mix(hide, m.kind === "hide" ? 1 : 0, k); } }
  return { pale, hide, tint: color, tintT: tt };
};

/** Camera: the point of the text in the middle of the frame, and the zoom. */
export const cameraAt = (film: Film, f: number): { x: number; y: number; z: number } => {
  const sc = sceneOf(film), play = compile(film), Y = 800, views: View[] = film.view?.length ? film.view : [{ at: -1e4, to: "all" }];
  if (views[0]!.at > 0) views.unshift({ at: -1e4, to: "all" });
  const X = film.look.x ?? 90, W = film.look.width ?? 900;
  const goal = (v: View) => {
    const toY = v.y ?? Y;
    if (v.follow) { const z = v.zoom ?? 1.8; let x = 0, y = 0, n = 0; for (let k = -14; k <= 14; k++) { const g = Math.max(f, v.at) + k, c = caretAt(film, v.follow, g); if (!c) continue; const w = 1 + Math.cos((Math.PI * k) / 15); x += c.x * w; y += (c.y - c.size * 0.3) * w; n += w; } const half = 540 / z; return { x: clamp(x / Math.max(n, 1e-6), Math.min(540, X - 90 + half), Math.max(540, X + W + 90 - half)), y: y / Math.max(n, 1e-6) + (960 - toY) / z, z }; }
    if (Array.isArray(v.to)) { const z = v.zoom ?? 1; return { x: v.to[0], y: v.to[1] + (960 - toY) / z, z }; }
    if (!v.to || (v.to === "all" && v.when === undefined)) {
      // stays with the text as it grows: the same moves as the letters
      let mid = 0, tall = 0; sc.layouts.forEach((l, k) => { const p = sc.layouts[k - 1], c = (l.top + l.bottom) / 2, h = l.bottom - l.top; const t = k ? glide(f, l.f, play.snaps[k]!.kind === "key" ? 20 : 24) : 1; mid += (c - (p ? (p.top + p.bottom) / 2 : 0)) * t; tall += (h - (p ? p.bottom - p.top : 0)) * t; });
      const z = v.zoom ?? Math.min(1, 980 / Math.max(tall, 1)); return { x: X + W / 2, y: mid + (960 - toY) / z, z };
    }
    const at = v.when ?? (v.at === -1e4 ? 0 : v.at + (v.len ?? 24)), b = boxOf(film, at, v.to, { nth: v.nth, line: v.line }), z = v.zoom ?? Math.min(v.to === "all" ? 1.2 : 3.2, 900 / Math.max(1, b[2] - b[0]), (v.to === "all" ? 1000 : 760) / Math.max(1, b[3] - b[1]));
    // text that stands at the left or right margin keeps it on the screen, whatever the zoom
    const side = Math.abs(b[0] - X) < film.look.size * 0.2 ? 1 : Math.abs(b[2] - X - W) < film.look.size * 0.2 ? -1 : 0;
    if (side && (b[2] - b[0]) * z < 960) return { x: side > 0 ? X + 456 / z : X + W - 456 / z, y: (b[1] + b[3]) / 2 + (960 - toY) / z, z };
    return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 + (960 - toY) / z, z };
  };
  let cur = goal(views[0]!);
  for (const v of views.slice(1)) {
    if (f < v.at) break;
    const to = goal(v), t = v.curve === "cut" ? 1 : glide(f, v.at, v.len ?? 24), z = Math.exp(mix(Math.log(cur.z), Math.log(to.z), t));
    // with a change of zoom the target must not swing out of the frame: move in the measure of the picture, not of the text
    const k = Math.abs(1 / to.z - 1 / cur.z) > 0.04 ? (1 / z - 1 / cur.z) / (1 / to.z - 1 / cur.z) : t;
    cur = { x: mix(cur.x, to.x, k), y: mix(cur.y, to.y, k), z };
  }
  return cur;
};
/** From the text to the screen. */
export const onScreen = (film: Film, f: number, b: Box): Box => { const c = cameraAt(film, f); return [540 + (b[0] - c.x) * c.z, 960 + (b[1] - c.y) * c.z, 540 + (b[2] - c.x) * c.z, 960 + (b[3] - c.y) * c.z]; };
export { measure };
