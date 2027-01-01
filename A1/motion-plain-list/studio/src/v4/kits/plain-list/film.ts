/** A film as data: lists, rows and what happens to them. `build` turns it into tracks that can be read at any frame. */
import { CURVES, type Curve, lin, mix, Track, tint } from "./ease";
import { faceOf, line, type Style, type Word } from "./type";

export type MarkKind = "ring" | "box" | "dash" | "bar" | "dot" | "none";
export type Look = { ground: string; ink: string; dim: string; accent: string; font: string; wght?: number; track?: number; mark?: MarkKind; hang?: number; /** colour of the line through a row: "accent" (default), "ink" or "#rrggbb" */ strike?: string; /** colour of ticks */ tick?: string; /** thickness of marks, in parts of the size */ pen?: number };
export type ListData = { id: string; x: number; y: number; size: number; lead?: number; /** lies in front of all other lists, with a hair of ground round its words */ front?: boolean; rows: string[] };
export type RowData = { id: string; say: string; mark?: MarkKind; size?: number; indent?: number; tint?: string; wght?: number; /** nobody has to read it: one of a crowd */ set?: boolean; /** the row as several lines; together they spell `say` */ lines?: string[] };
export type Snd = { s: string; note?: string; db?: number; len?: number; to?: string; pan?: number };
type Base = { at: number; len?: number; every?: number; curve?: Curve; /** sound of this event; false: silent */ snd?: Snd | false };
type Spot = { first?: boolean; last?: boolean; before?: string; after?: string };
type Ids = string | string[];
export type Act = Base & (
  | ({ add: Ids; to?: string; from?: "line" | "below" | "above" | "right" | "left" | "cut"; beats?: number[] } & Spot)
  | { tick: Ids; thru?: boolean; /** of this tick or line: "ink", "accent" or "#rrggbb" */ color?: string } | { untick: Ids } | { refuse: Ids; /** frames the tick stands before it is taken back */ hold?: number }
  | { strike: Ids; dim?: boolean; color?: string } | { unstrike: Ids }
  | ({ move: string; /** into another list */ to?: string; swing?: number } & Spot)
  | { gap: string; by: number }
  | { drop: Ids; keep?: boolean } | { out: Ids; side?: "left" | "right" | "up" | "down"; keep?: boolean }
  | { rename: string; say: string; beats?: number[]; lines?: string[] }
  | { indent: Ids; by: number }
  | { fold: Ids; into: string } | { open: Ids }
  | { dim: Ids } | { light: Ids; /** only part of the way from dim (0) to ink (1) */ share?: number } | { only: Ids }
  | { /** a row, or one word of it: "row:1" */ tint: Ids; color: string }
  | { /** somebody tries to lift the row: its free end comes up by `by` degrees, trembles for `hold` frames, falls back */ heave: string; by?: number; hold?: number }
  | { /** something heavy has landed: these rows hop by `by` sizes and come down again */ jolt: Ids; by?: number }
  | { resize: Ids; size: number }
  | { grow: string; x: number; y: number; size: number; lines?: string[]; bare?: boolean; /** the mark stands above the first line, so the words can take the whole width */ over?: boolean; rest?: "push" | "stay" }
  | { back: string }
  | { mark: string } | { unmark: true }
  | { remark: Ids; to: MarkKind }
  | { hole: string; to?: string } & Spot
  | { place: string; x?: number; y?: number; size?: number; lead?: number }
  | { sentence: string[]; x: number; y: number; size: number; lines?: number[]; lead?: number }
  | { aside: string; say: string; under?: boolean; size?: number; /** a wink: nobody has to read it */ set?: boolean } | { hush: string }
  | { flood: string; from?: string; ink?: string; dim?: string; accent?: string }
);
export type Sound = Snd & { f: number };
export type Film = {
  id: string; frames: number; rest_from: number; look: Look; lists: ListData[]; rows: RowData[]; events: Act[];
  sounds?: Sound[]; bed?: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[];
  /** notes the ticks climb, one after the other */ scale?: string[];
  fx_db?: number; bed_db?: number;
};

type Stroke = { on: number; len: number; off: number; offLen: number; max: number; color?: string };
const drawn = (q: Stroke, f: number) => (f < q.on ? 0 : q.max * CURVES.soft(lin(f, q.on, q.len)) * (1 - CURVES.leave(lin(f, q.off, q.offLen))));
type Flip = { at: number; len: number; from: string; to: string };
export type WordRun = { word: Word; x: Track; y: Track; roll: Track; in: number; out: number; outLen: number; tints?: Flip[]; fixed?: { k: Track; x: number; y: number; size: number } };
export type Row = {
  id: string; data: RowData; list: string | null; words: WordRun[]; says: { at: number; say: string }[];
  x: Track; y: Track; push: Track; size: Track; lit: Track; open: Track; tilt: Track; markOn: Track; over: Track; side: { at: number; len: number; by: number }[]; heaves: { at: number; len: number; hold: number; by: number }[];
  ticks: Stroke[]; strikes: { on: number; len: number; off: number; offLen: number; color?: string }[]; marks: { kind: MarkKind; at: number; off: number; offLen?: number }[]; tints: Flip[];
  front: [number, number][]; plate: [number, number][]; seen: number; gone: number; poster: boolean; gap: number; indent: number; folded: string | null; ratio: number;
  aside: { words: Word[]; say: string; roll: Track; in: number; out: number; under: boolean; size: number; set?: boolean }[]; wrapAt: number[]; kept: boolean;
};
type ListRun = { id: string; x: number; y: number; size: number; lead: number; order: string[]; base: number };
export type Palette = { ground: string; ink: string; dim: string; accent: string; at: number; len: number; from?: string };
export type Contact = { f: number; what: string; snd: Snd | false };
export type Scene = { film: Film; style: Style; cap: number; xh: number; rows: Map<string, Row>; palettes: Palette[]; pointer: { at: number; len: number; row: string | null }[]; contacts: Contact[]; spans: { f: number; end: number; what: string; row: string; /** went into another list */ far?: boolean }[]; hang: number; pen: number };

const list = (v: Ids) => (Array.isArray(v) ? v : [v]);
export const VERBS = ["add", "tick", "untick", "refuse", "strike", "unstrike", "move", "gap", "drop", "out", "rename", "indent", "fold", "open", "dim", "light", "only", "tint", "resize", "grow", "back", "mark", "unmark", "remark", "hole", "place", "sentence", "aside", "hush", "flood", "heave", "jolt"] as const;
export type Verb = (typeof VERBS)[number];
export const verbOf = (e: Act): Verb => {
  const v = VERBS.filter((k) => k in e && !(k === "tint" && "add" in e) && !(k === "mark" && "remark" in e) && !(k === "dim" && ("strike" in e || "flood" in e)));
  if (v.length !== 1) throw new Error(`event at ${e.at}: needs exactly one verb, has ${v.length ? v.join(" and ") : `none of ${VERBS.join(", ")}`}`);
  return v[0]!;
};
const LEN: Record<Verb, number> = { add: 12, tick: 9, untick: 8, refuse: 18, strike: 8, unstrike: 9, move: 24, gap: 16, drop: 18, out: 10, rename: 12, indent: 12, fold: 16, open: 16, dim: 6, light: 6, only: 6, tint: 5, resize: 16, grow: 20, back: 20, mark: 12, unmark: 6, remark: 10, hole: 12, place: 22, sentence: 24, aside: 10, hush: 7, flood: 18, heave: 12, jolt: 10 };
/** distance of the lines of one row, in sizes */
const LINE = 0.98;
const FAR = 1e9, scenes = new WeakMap<Film, Scene>();

export const build = (film: Film): Scene => {
  const hit = scenes.get(film); if (hit) return hit;
  const L = film.look, style: Style = { font: L.font, wght: L.wght ?? 700, track: L.track ?? -0.012 }, { cap, xh } = faceOf(style);
  const hang = L.hang ?? 0.64, rows = new Map<string, Row>(), contacts: Contact[] = [], spans: Scene["spans"] = [], pointer: Scene["pointer"] = [];
  const palettes: Palette[] = [{ ground: L.ground, ink: L.ink, dim: L.dim, accent: L.accent, at: -FAR, len: 0 }];
  const lists = new Map<string, ListRun>(film.lists.map((l) => [l.id, { id: l.id, x: l.x, y: l.y, size: l.size, base: l.size, lead: l.lead ?? 1.34, order: [...l.rows] }]));
  const home = film.lists[0];
  if (!home) throw new Error("a film needs at least one list");
  const styleIn = (r: RowData): Style => ({ ...style, wght: r.wght ?? style.wght });
  const spell = (r: RowData, say: string, at: number): WordRun[] => (say ? line(say, styleIn(r)) : []).map((w) => ({ word: w, x: new Track(w.x), y: new Track(0), roll: new Track(0), in: at, out: FAR, outLen: 8 }));
  /** break a row into lines (null: as its data says) */
  const lay = (r: Row, lines: string[] | null, at: number, len: number, curve: Curve) => {
    const bare = (q: string) => q.replace(/[ |]/g, ""), live = r.words.filter((w) => w.out === FAR), say = r.says[r.says.length - 1]!.say, own = r.data.lines, parts = lines ?? (own && bare(own.join("")) === bare(say) ? own : [say]);
    if (bare(parts.join("")) !== bare(say)) throw new Error(`event at ${at}: lines ${JSON.stringify(parts)} do not spell the row "${r.id}", which says "${say}"`);
    let n = 0; const fewer = parts.length - 1 < r.wrapAt.length; r.wrapAt = [];
    // a word that changes its line goes round the others: back into one line first sideways, then up; into more lines at once, before the size has grown
    const [xa, xl, ya, yl] = fewer ? [0.25, 0.5, 0.45, 0.55] : [0.05, 0.5, 0, 0.5];
    parts.forEach((t, k) => { if (k) r.wrapAt.push(n); for (const w of line(t, styleIn(r.data))) { const q = live[n++]!; if (at <= -FAR) { q.x = new Track(w.x); q.y = new Track(k * LINE); } else { q.x.to(w.x, at + len * xa, len * xl, curve); q.y.to(k * LINE, at + len * ya, len * yl, curve); } } });
  };
  for (const d of film.rows) {
    if (rows.has(d.id)) throw new Error(`two rows are called "${d.id}"`);
    rows.set(d.id, { id: d.id, data: d, list: null, words: spell(d, d.say, -FAR), says: [{ at: -FAR, say: d.say }], x: new Track(0), y: new Track(0), push: new Track(0), size: new Track(0), lit: new Track(1), open: new Track(1), tilt: new Track(0), markOn: new Track(1), over: new Track(0), side: [], heaves: [], ticks: [], strikes: [], marks: [{ kind: d.mark ?? L.mark ?? "ring", at: -FAR, off: FAR }], tints: d.tint ? [{ at: -FAR, len: 0, from: "ink", to: d.tint }] : [], front: [], plate: [], seen: FAR, gone: FAR, poster: false, gap: 0, indent: d.indent ?? 0, folded: null, ratio: 1, aside: [], wrapAt: [], kept: false });
    if (d.lines) lay(rows.get(d.id)!, d.lines, -FAR, 0, "cut");
  }
  const need = (id: string, at: number) => { const r = rows.get(id); if (!r) throw new Error(`event at ${at}: no row is called "${id}"; there are: ${[...rows.keys()].join(", ")}`); return r; };
  const here = (id: string, at: number) => { const r = need(id, at); if (r.seen > at || r.gone <= at) throw new Error(`event at ${at}: row "${id}" is not in a list at this frame (add it first)`); return r; };
  const alive = (w: WordRun) => w.out === FAR;
  /** where every row of a list should stand now */
  const slots = (l: ListRun) => {
    const out = new Map<string, { x: number; y: number; size: number }>(); let y = l.y, prev = 0;
    for (const id of l.order) {
      const r = rows.get(id)!, size = l.size * r.ratio;
      if (r.folded) { const into = out.get(r.folded); out.set(id, { x: l.x + r.indent * l.size * 0.9, y: into ? into.y : y, size }); continue; }
      if (prev) y += ((prev + size) / 2) * l.lead;
      y += r.gap * l.size * l.lead;
      out.set(id, { x: l.x + r.indent * l.size * 0.9, y, size }); prev = size; if (!r.poster) y += r.wrapAt.length * LINE * size;
    }
    return out;
  };
  const settle = (l: ListRun, at: number, len: number, curve: Curve, when?: (id: string) => { at: number; len: number; curve: Curve } | null) => {
    for (const [id, s] of slots(l)) {
      const r = rows.get(id)!; if (r.poster || r.kept) continue;
      const o = when?.(id) ?? { at, len, curve };
      r.x.to(s.x, o.at, o.len, o.curve); r.y.to(s.y, o.at, o.len, o.curve); r.size.to(Math.log(s.size), o.at, o.len, o.curve);
    }
  };
  const spotIn = (l: ListRun, e: Spot, at: number, fallback: number) => {
    const i = (id: string) => { const k = l.order.indexOf(id); if (k < 0) throw new Error(`event at ${at}: "${id}" is not in the list "${l.id}"; it holds: ${l.order.join(", ")}`); return k; };
    return e.first ? 0 : e.last ? l.order.length : e.before !== undefined ? i(e.before) : e.after !== undefined ? i(e.after) + 1 : fallback;
  };
  const stand = (r: Row, s: { x: number; y: number; size: number }) => { r.x = new Track(s.x); r.y = new Track(s.y); r.size = new Track(Math.log(s.size)); };
  for (const l of lists.values()) {
    for (const id of l.order) { const r = need(id, 0); if (r.list) throw new Error(`row "${id}" is in two lists`); r.list = l.id; r.seen = -FAR; r.ratio = (r.data.size ?? l.base) / l.base; }
    for (const [id, s] of slots(l)) stand(rows.get(id)!, s);
  }
  const tell = (f: number, what: string, e: Act, std: Snd | false) => { contacts.push({ f: Math.round(f), what, snd: e.snd === undefined ? std : e.snd }); };
  let rung = 0; const scale = film.scale ?? ["D4", "F4", "A4", "C5", "D5", "F5"];
  const events = film.events.map((e, i) => ({ e, i })).sort((a, b) => a.e.at - b.e.at || a.i - b.i).map((q) => q.e);
  for (const e of events) {
    const verb = verbOf(e), len = e.len ?? LEN[verb], T = (k: number) => e.at + k * (e.every ?? 0);
    const close = (l: ListRun, at: number) => settle(l, at, 14, e.curve ?? "soft");
    if ("remark" in e) { list(e.remark).forEach((id, k) => { const r = here(id, e.at), m = r.marks[r.marks.length - 1]!; m.off = T(k); m.offLen = e.len === undefined ? 6 : Math.min(6, e.len); r.marks.push({ kind: e.to, at: T(k) + 4, off: FAR }); spans.push({ f: T(k), end: T(k) + len, what: verb, row: id }); tell(T(k) + 5, `remark ${id}`, e, { s: "click", db: -30 }); }); }
    else if ("add" in e || "hole" in e) {
      const ids = "add" in e ? list(e.add) : [e.hole], from = "add" in e ? e.from ?? "line" : "line";
      ids.forEach((id, k) => {
        const at = T(k), r = need(id, at); if (r.seen < FAR && r.gone === FAR) throw new Error(`event at ${at}: row "${id}" is already in a list`);
        const l = lists.get(e.to ?? home.id); if (!l) throw new Error(`event at ${at}: no list "${e.to}"; there are: ${[...lists.keys()].join(", ")}`);
        const spot = spotIn(l, k && !e.before && !e.last ? { after: ids[k - 1] } : e, at, l.order.length);
        if (r.gone < FAR) { const say = r.says[r.says.length - 1]!.say; rows.set(id, { ...r, words: spell(r.data, say, at), push: new Track(0), lit: new Track(1), open: new Track(1), tilt: new Track(0), ticks: [], strikes: [], gone: FAR, poster: false, kept: false, gap: 0, folded: null, side: [], aside: [], markOn: new Track(1), over: new Track(0), marks: [{ kind: r.marks[r.marks.length - 1]!.kind, at, off: FAR }] }); }
        const q = rows.get(id)!; if (q !== r && q.data.lines) lay(q, null, -FAR, 0, "cut");
        if ("hole" in e) { q.words = []; q.says = [{ at: -FAR, say: "" }]; }
        l.order.splice(spot, 0, id); q.list = l.id; q.seen = at; q.ratio = (q.data.size ?? l.base) / l.base; q.marks[0]!.at = at;
        const s = slots(l).get(id)!; stand(q, s);
        let n = 0;
        settle(l, at, 12, "knock", (o) => { const i = l.order.indexOf(o); return i > spot ? { at: at + Math.min(6, n++ * 2), len: 13, curve: e.curve ?? "knock" } : null; });
        if (from === "line") q.words.forEach((w, j) => { const a = "add" in e && e.beats ? e.beats[j] ?? at : at + j * 2; w.roll = new Track(1); w.in = a; w.roll.to(0, a, len, "soft"); });
        else if (from === "cut") q.marks[0]!.at = -FAR; else { const far = from === "below" ? 1920 - s.y + s.size : from === "above" ? -s.y - s.size * 0.4 : 0, side = from === "right" ? 1080 - s.x + s.size : from === "left" ? -1180 : 0, L2 = e.len ?? 16; q.front.push([at, at + L2]); if (far) { q.push = new Track(far); q.push.to(0, at, L2, e.curve ?? "glide"); } if (side) { q.x = new Track(s.x + side); q.x.to(s.x, at, L2, "glide"); } q.marks[0]!.at = -FAR; }
        spans.push({ f: at, end: at + (from === "line" ? len + q.words.length * 2 : 16), what: verb, row: id });
        tell(from === "line" ? at + 2 : from === "cut" ? at : at + 11, `add ${id}`, e, { s: l.order.length - 1 > spot ? "land" : "key", note: "D3", db: l.order.length - 1 > spot ? -23 : -27 });
      });
    }
    else if ("tick" in e) list(e.tick).forEach((id, k) => { const r = here(id, T(k)); r.ticks.push({ on: T(k), len, off: FAR, offLen: 8, max: 1, color: e.color }); if (e.thru) r.strikes.push({ on: T(k) + 6, len: 10, off: FAR, offLen: 8, color: e.color }); spans.push({ f: T(k), end: T(k) + len, what: verb, row: id }); if (!k || (e.every ?? 0) > 1) tell(T(k) + 3, `tick ${id}`, e, { s: "pluck", note: scale[rung++ % scale.length], db: -21 }); });
    else if ("untick" in e) list(e.untick).forEach((id, k) => { const r = here(id, T(k)), q = r.ticks[r.ticks.length - 1]; if (!q || q.off < FAR) throw new Error(`event at ${T(k)}: row "${id}" has no tick to take back`); q.off = T(k); q.offLen = len; spans.push({ f: T(k), end: T(k) + len, what: verb, row: id }); if (!k) tell(T(k) + 2, `untick ${id}`, e, { s: "drag", len: 6, db: -30 }); });
    else if ("refuse" in e) list(e.refuse).forEach((id, k) => { const r = here(id, T(k)), a = T(k), h = e.hold ?? 0; r.ticks.push({ on: a, len: 6, off: a + 9 + h, offLen: 5, max: 0.68 }); r.side.push({ at: a + 7 + h, len: 12, by: 0.16 }); spans.push({ f: a, end: a + 19 + h, what: verb, row: id }); tell(a + 8 + h, `refuse ${id}`, e, { s: "thud", note: "D2", db: -18 }); });
    else if ("strike" in e) list(e.strike).forEach((id, k) => { const r = here(id, T(k)); r.strikes.push({ on: T(k), len, off: FAR, offLen: 8, color: e.color }); if (e.dim !== false) r.lit.to(0, T(k) + 3, 8, "even"); spans.push({ f: T(k), end: T(k) + len, what: verb, row: id }); tell(T(k), `strike ${id}`, e, { s: "draw", note: ["A3", "G3", "F3", "D3", "C3"][Math.min(4, k)], to: "D3", len, db: -22 }); });
    else if ("unstrike" in e) list(e.unstrike).forEach((id, k) => { const r = here(id, T(k)), q = r.strikes[r.strikes.length - 1]; if (!q || q.off < FAR) throw new Error(`event at ${T(k)}: row "${id}" is not struck`); q.off = T(k); q.offLen = len; r.lit.to(1, T(k), 8, "even"); spans.push({ f: T(k), end: T(k) + len, what: verb, row: id }); tell(T(k), `unstrike ${id}`, e, { s: "draw", note: "D3", to: "A3", len, db: -25 }); });
    else if ("move" in e) {
      const r = here(e.move, e.at), l = lists.get(r.list!)!, was = l.order.indexOf(r.id); l.order.splice(was, 1);
      if (e.to && e.to !== l.id) {
        const t = lists.get(e.to); if (!t) throw new Error(`event at ${e.at}: no list "${e.to}"; there are: ${[...lists.keys()].join(", ")}`);
        t.order.splice(spotIn(t, e, e.at, t.order.length), 0, r.id); r.list = t.id; r.gap = 0; r.ratio = (r.data.size ?? t.base) / t.base;
        r.push.to(0, e.at, len, e.curve ?? "glide"); settle(l, e.at + 4, 14, "soft"); settle(t, e.at, len, e.curve ?? "glide"); r.front.push([e.at, e.at + len + 2]); r.plate.push([e.at, e.at + len + 2]); r.side.push({ at: e.at, len, by: e.swing ?? 0.34 });
        spans.push({ f: e.at, end: e.at + len, what: verb, row: r.id, far: true }); tell(e.at + len * 0.72, `move ${r.id}`, e, { s: "tom", note: "D3", db: -22 }); continue;
      }
      const spot = spotIn(l, e, e.at, was); if (spot === was) throw new Error(`event at ${e.at}: "${r.id}" already stands there`);
      const y0 = r.y.last; l.order.splice(spot, 0, r.id);
      const s = slots(l), y1 = s.get(r.id)!.y, curve = e.curve ?? "glide";
      const reach = (y: number) => { for (let t = 0; t <= len; t++) { const now = y0 + (y1 - y0) * CURVES[curve](t / len); if (y1 > y0 ? now >= y : now <= y) return t; } return len; };
      settle(l, e.at, len, curve, (id) => { if (id === r.id) return null; const q = rows.get(id)!, a = q.y.last, b = s.get(id)!.y; if (Math.abs(a - b) < 1) return null; const t = reach(a + (y1 > y0 ? -1 : 1) * Math.abs(a - b) * 0.72); tell(e.at + t + 2, `make way ${id}`, e, { s: "click", db: -31 }); return { at: e.at + t, len: 8, curve: "soft" }; });
      r.side.push({ at: e.at, len, by: e.swing ?? 0.34 }); r.front.push([e.at, e.at + len + 2]); r.plate.push([e.at, e.at + len + 2]);
      spans.push({ f: e.at, end: e.at + len, what: verb, row: r.id }); tell(e.at + len * 0.72, `move ${r.id}`, e, { s: "tom", note: "D3", db: -22 });
    }
    else if ("heave" in e) { const r = here(e.heave, e.at), hold = e.hold ?? 10; r.heaves.push({ at: e.at, len, hold, by: e.by ?? 4 }); spans.push({ f: e.at, end: e.at + len + hold + 5, what: verb, row: r.id }); tell(e.at + len + hold + 5, `heave ${r.id}`, e, { s: "thud", note: "D2", db: -15 }); }
    else if ("jolt" in e) { const ids = list(e.jolt); ids.forEach((id, k) => { const r = here(id, T(k)), h = (e.by ?? 0.12) * Math.exp(r.size.last), now = r.push.last; r.push.to(now - h, T(k), len * 0.4, "soft"); r.push.to(now, T(k) + len * 0.4, len * 0.6, "fall"); spans.push({ f: T(k), end: T(k) + len, what: verb, row: id }); }); tell(e.at + len, "jolt", e, { s: "click", db: -30 }); }
    else if ("gap" in e) { const r = here(e.gap, e.at); r.gap = e.by; settle(lists.get(r.list!)!, e.at, len, e.curve ?? "glide"); spans.push({ f: e.at, end: e.at + len, what: verb, row: r.id }); tell(e.at + len * 0.6, `gap ${r.id}`, e, { s: "land", note: "D3", db: -25 }); }
    else if ("drop" in e || "out" in e) {
      const ids = [...list("drop" in e ? e.drop : e.out)], ls = new Set<ListRun>();
      if ("drop" in e) ids.sort((a, b) => here(b, e.at).y.last - here(a, e.at).y.last);   // the lowest lets go first, or they fall through each other
      ids.forEach((id, k) => {
        const r = here(id, T(k)), at = T(k), l = lists.get(r.list!)!; ls.add(l);
        const now = r.y.last + r.push.last, size = Math.exp(r.size.last);
        if ("drop" in e) { r.tilt.to(5, at, 7, "soft"); r.push.to(r.push.last + 1920 - now + size * 1.6, at + 4, len, "fall"); r.gone = at + 4 + len; if (l.order.some((o) => !ids.includes(o) && rows.get(o)!.y.last > r.y.last)) { r.front.push([at, r.gone]); r.plate.push([at, r.gone]); } tell(r.gone - 2, `drop ${id}`, e, { s: "thud", note: "D2", db: -22 }); }
        else { const side = e.side ?? "left"; if (side === "left" || side === "right") r.x.to(side === "left" ? -1200 : 1080 + size, at, len, "leave"); else r.push.to(side === "up" ? -r.y.last - size * 0.5 : 1920 - r.y.last + size, at, len, "leave"); r.gone = at + len; if (!k) tell(at + len * 0.5, `out ${id}`, e, { s: "air", len: 9, db: -30 }); }
        spans.push({ f: at, end: r.gone, what: verb, row: id });
        r.kept = true; if (!e.keep) l.order.splice(l.order.indexOf(id), 1);
      });
      if (!e.keep) for (const l of ls) close(l, T(ids.length - 1) + ("drop" in e ? 14 : 8));
    }
    else if ("rename" in e) {
      const r = here(e.rename, e.at), live = r.words.filter(alive), old = live.map((w) => w.word.text), next = line(e.say, styleIn(r.data)), neu = next.map((w) => w.text);
      let a = 0; while (a < old.length && a < neu.length && old[a] === neu[a]) a++;
      let b = 0; while (b < old.length - a && b < neu.length - a && old[old.length - 1 - b] === neu[neu.length - 1 - b]) b++;
      const lays = e.lines || r.wrapAt.length || r.data.lines;
      live.forEach((w, i) => { if (i < a) { if (!lays) w.x.to(next[i]!.x, e.at, len, "soft"); } else if (i >= old.length - b) { if (!lays) w.x.to(next[neu.length - (old.length - i)]!.x, e.at, len, "soft"); } else { w.out = e.at; w.outLen = w.y.last > 0.5 ? 4 : Math.max(6, len - 4); } });
      const fresh = next.slice(a, neu.length - b).map((w, j): WordRun => { const at = e.beats?.[a + j] ?? e.at + 2 + j * 2, q: WordRun = { word: w, x: new Track(w.x), y: new Track(0), roll: new Track(1), in: at, out: FAR, outLen: 8 }; q.roll.to(0, at, len, "soft"); return q; });
      const dead = r.words.filter((w) => !alive(w)), keepA = live.slice(0, a), keepB = live.slice(old.length - b);
      r.words = [...dead, ...keepA, ...fresh, ...keepB]; r.says.push({ at: e.at + len, say: e.say });
      if (lays) { lay(r, e.lines ?? null, e.at, len, "soft"); for (const w of fresh) { w.x = new Track(w.x.last); w.y = new Track(w.y.last); } if (!r.poster && r.list) settle(lists.get(r.list)!, e.at, 12, "soft"); }
      spans.push({ f: e.at, end: e.at + len + fresh.length * 2, what: verb, row: r.id }); tell(e.at + 4, `rename ${r.id}`, e, { s: "click", db: -24 });
    }
    else if ("indent" in e) list(e.indent).forEach((id, k) => { const r = here(id, T(k)); r.indent = e.by; settle(lists.get(r.list!)!, T(k), len, e.curve ?? "glide"); spans.push({ f: T(k), end: T(k) + len, what: verb, row: id }); tell(T(k) + 5, `indent ${id}`, e, { s: "click", db: -28 }); });
    else if ("fold" in e || "open" in e) {
      const ids = list("fold" in e ? e.fold : e.open); let l: ListRun | undefined;
      ids.forEach((id) => { const r = here(id, e.at); l = lists.get(r.list!)!; if ("fold" in e) { here(e.into, e.at); r.folded = e.into; } else { if (!r.folded) throw new Error(`event at ${e.at}: "${id}" is not folded`); r.folded = null; } });
      ids.forEach((id, k) => { const r = rows.get(id)!, a = e.at + ("fold" in e ? ids.length - 1 - k : k) * (e.every ?? 1); r.open.to("fold" in e ? 0 : 1, a, len, "glide"); spans.push({ f: a, end: a + len, what: verb, row: id }); });
      settle(l!, e.at, len, e.curve ?? "glide", (id) => { const k = ids.indexOf(id); return k < 0 ? null : { at: e.at + ("fold" in e ? ids.length - 1 - k : k) * (e.every ?? 1), len, curve: e.curve ?? "glide" }; });
      tell(e.at + len * 0.5, verb, e, { s: "fold" in e ? "land" : "tom", note: "A2", db: -23 });
    }
    else if ("sentence" in e) {
      const picks = e.sentence.map((q) => { const [id, n] = q.split(":"), r = here(id!, e.at), w = r.words.filter(alive)[Number(n ?? 0)]; if (!w) throw new Error(`event at ${e.at}: "${q}" is row:word, and words are counted from 0; "${id}" has ${r.words.filter(alive).length}`); return { r, w }; });
      const counts = e.lines ?? [picks.length]; if (counts.reduce((a, b) => a + b, 0) !== picks.length) throw new Error(`event at ${e.at}: lines ${JSON.stringify(counts)} are numbers of words and must add up to ${picks.length}`);
      let n = 0; counts.forEach((c, k) => { const part = picks.slice(n, n + c), ws = line(part.map((p) => p.w.word.text).join(" "), styleIn(part[0]!.r.data)); part.forEach((p, j) => { const q = p.w.fixed = { k: new Track(0), x: e.x + ws[j]!.x * e.size, y: e.y + k * e.size * (e.lead ?? 1), size: e.size }; q.k.to(1, e.at + 6 + (n + j) * (e.every ?? 2), len, e.curve ?? "glide"); }); n += c; });
      for (const r of new Set(picks.map((p) => p.r))) { r.words.filter(alive).forEach((w) => { if (!w.fixed) { w.out = e.at; w.outLen = 8; } }); r.marks[r.marks.length - 1]!.off = e.at; r.ticks.forEach((q) => { if (q.off === FAR) q.off = e.at; }); r.strikes.forEach((q) => { if (q.off === FAR) q.off = e.at; }); r.says.push({ at: e.at, say: "" }); spans.push({ f: e.at, end: e.at + 6 + len + picks.length * (e.every ?? 2), what: verb, row: r.id }); }
      tell(e.at + 6 + len * 0.7, "sentence", e, { s: "deep", note: "D2", db: -22 });
    }
    else if ("aside" in e) { const r = here(e.aside, e.at), q = { words: line(e.say, { ...styleIn(r.data), wght: 560 }), say: e.say, roll: new Track(1), in: e.at, out: FAR, under: e.under ?? false, set: e.set, size: e.size ?? (e.under ? 0.38 : 0.46) }; q.roll.to(0, e.at, len, "soft"); r.aside.forEach((o) => { if (o.out === FAR) o.out = e.at - 4; }); r.aside.push(q); spans.push({ f: e.at, end: e.at + len, what: verb, row: r.id }); tell(e.at + 2, `aside ${r.id}`, e, { s: "key", db: -29 }); }
    else if ("hush" in e) { const r = here(e.hush, e.at); r.aside.forEach((o) => { if (o.out === FAR) o.out = e.at; }); }
    else if ("flood" in e) { const p = palettes[palettes.length - 1]!; if (e.from && !["below", "above"].includes(e.from)) here(e.from, e.at); palettes.push({ ground: e.flood, ink: e.ink ?? p.ink, dim: e.dim ?? p.dim, accent: e.accent ?? p.accent, at: e.at, len: e.from ? len : 0, from: e.from }); spans.push({ f: e.at, end: e.at + len, what: verb, row: e.from ?? "" }); tell(e.at + 1, "flood", e, { s: "deep", note: "D2", db: -17 }); }
    else if ("dim" in e || "light" in e || "only" in e) { const ids = list("dim" in e ? e.dim as Ids : "light" in e ? e.light : e.only); ids.forEach((id, k) => here(id, e.at).lit.to("dim" in e ? 0 : "light" in e ? e.share ?? 1 : 1, T(k), len, "even")); ids.forEach((id, k) => spans.push({ f: T(k), end: T(k) + len, what: verb, row: id })); if ("only" in e) for (const r of rows.values()) if (r.seen <= e.at && r.gone > e.at && !ids.includes(r.id)) r.lit.to(0, e.at, len, "even"); }
    else if ("resize" in e) list(e.resize).forEach((id, k) => { const r = here(id, T(k)), l = lists.get(r.list!)!; r.ratio = e.size / l.size; settle(l, T(k), len, e.curve ?? "glide"); spans.push({ f: T(k), end: T(k) + len, what: verb, row: id }); });
    else if ("tint" in e) list(e.tint).forEach((id, k) => { spans.push({ f: T(k), end: T(k) + len, what: verb, row: id.split(":")[0]! }); if (!k && len > 1) tell(T(k), `tint ${id}`, e, { s: "click", db: -32 }); const [rid, n] = id.split(":"); if (n !== undefined) { const r = here(rid!, T(k)), w = r.words.filter(alive)[Number(n)]; if (!w) throw new Error(`event at ${e.at}: "${id}" is row:word, and words are counted from 0`); const t = (w.tints ??= []), q = t[t.length - 1]; t.push({ at: T(k), len, from: q ? q.to : "ink", to: e.color }); return; } const r = here(id, T(k)), q = r.tints[r.tints.length - 1]; r.tints.push({ at: T(k), len, from: q ? q.to : "ink", to: e.color }); });
    else if ("grow" in e) {
      const r = here(e.grow, e.at), curve = e.curve ?? "glide"; const y = r.y.last + r.push.last; r.poster = true;
      r.x.to(e.x, e.at, len, curve); r.y.to(e.y, e.at, len, curve); r.push.to(0, e.at, len, curve); r.size.to(Math.log(e.size), e.at, len, curve); if (e.bare) r.markOn.to(0, e.at, 8, "soft"); else r.markOn.to(1, e.at, 10, "soft"); r.over.to(e.over ? 1 : 0, e.at, len, curve);
      lay(r, e.lines ?? null, e.at, len, curve); r.front.push([e.at, e.at + len]);
      if (e.rest !== "stay") { const others = [...rows.values()].filter((q) => q !== r && q.seen <= e.at && q.gone > e.at && !q.poster), at = (q: Row) => q.y.last + q.push.last, up = others.filter((q) => at(q) < y), down = others.filter((q) => at(q) >= y); const lift = Math.max(0, ...up.map((q) => at(q) + Math.exp(q.size.last) * 0.4)), fall = Math.max(0, 1920 - Math.min(1920, ...down.map((q) => at(q) - Math.exp(q.size.last)))); up.forEach((q) => q.push.to(q.push.last - lift, e.at, len, curve)); down.forEach((q) => q.push.to(q.push.last + fall, e.at, len, curve)); }
      spans.push({ f: e.at, end: e.at + len, what: verb, row: r.id }); tell(e.at + len * 0.55, `grow ${r.id}`, e, { s: "deep", note: "D2", db: -20 });
    }
    else if ("back" in e) { const r = here(e.back, e.at), l = lists.get(r.list!)!; if (!r.poster) throw new Error(`event at ${e.at}: "${r.id}" is no poster, so it cannot go back`); r.poster = false; r.front.push([e.at, e.at + len]); lay(r, null, e.at, len, e.curve ?? "glide"); r.markOn.to(1, e.at + len * 0.4, 10, "soft"); r.over.to(0, e.at, len, e.curve ?? "glide"); settle(l, e.at, len, e.curve ?? "glide"); for (const q of rows.values()) if (q.gone > e.at && q.seen <= e.at && !q.poster) q.push.to(0, e.at, len, e.curve ?? "glide"); spans.push({ f: e.at, end: e.at + len, what: verb, row: r.id }); tell(e.at + len * 0.6, `back ${r.id}`, e, { s: "land", note: "D3", db: -24 }); }
    else if ("place" in e) { const l = lists.get(e.place); if (!l) throw new Error(`event at ${e.at}: no list "${e.place}"; there are: ${[...lists.keys()].join(", ")}`); l.x = e.x ?? l.x; l.y = e.y ?? l.y; l.size = e.size ?? l.size; l.lead = e.lead ?? l.lead; settle(l, e.at, len, e.curve ?? "glide"); spans.push({ f: e.at, end: e.at + len, what: verb, row: "" }); if (len < 40) tell(e.at + len * 0.5, `place ${l.id}`, e, { s: "air", len: 12, db: -31 }); }
    else if ("unmark" in e) pointer.push({ at: e.at, len, row: null });
    else if ("mark" in e) { here(e.mark, e.at); pointer.push({ at: e.at, len, row: e.mark }); tell(e.at + len * 0.7, `mark ${e.mark}`, e, { s: "tap", note: "D4", db: -28 }); }
  }
  const scene: Scene = { film, style, cap, xh, rows, palettes, pointer, contacts, spans, hang, pen: L.pen ?? 0.075 };
  scenes.set(film, scene);
  return scene;
};

// what stands where at a frame
export type Placed = { run: WordRun; x: number; y: number; size: number; roll: number; up: number };
export const rowAt = (sc: Scene, r: Row, f: number) => {
  let side = 0; for (const s of r.side) { const t = lin(f, s.at, s.len); side += s.by * Math.sin(Math.PI * Math.pow(t, 0.8)) ** 1.5; }
  const size = Math.exp(r.size.at(f)), x = r.x.at(f) + side * size, y = r.y.at(f) + r.push.at(f);
  const words: Placed[] = [];
  for (const w of r.words) {
    if (f < w.in || (w.out < FAR && f >= w.out + w.outLen)) continue;
    const k = w.fixed ? w.fixed.k.at(f) : 0, up = w.out < FAR ? CURVES.leave(lin(f, w.out, w.outLen)) : 0;
    let px = x + w.x.at(f) * size, py = y + w.y.at(f) * size, s = size;
    if (w.fixed && k > 0) { px += (w.fixed.x - px) * k; py += (w.fixed.y - py) * k; s = Math.exp(Math.log(size) + (Math.log(w.fixed.size) - Math.log(size)) * k); }
    words.push({ run: w, x: px, y: py, size: s, roll: w.roll.at(f), up });
  }
  let heave = 0; for (const h of r.heaves) { const t = f - h.at, up = CURVES.hand(lin(t, 0, h.len)) * (1 - CURVES.fall(lin(t, h.len + h.hold, 5))), strain = lin(t, h.len * 0.6, 4) * (1 - lin(t, h.len + h.hold - 1, 1)); heave -= h.by * (up + strain * 0.03 * Math.sin(t * 1.5)); }
  return { x, y, size, words, heave, seen: f >= r.seen && f < r.gone, open: r.open.at(f), tilt: r.tilt.at(f), lit: r.lit.at(f), markOn: r.markOn.at(f), markX: x + mix(-sc.hang, 0.345, r.over.at(f)) * size, markY: y - mix(sc.cap / 2, sc.cap + 0.56, r.over.at(f)) * size };
};
export const inkOf = (sc: Scene, r: Row, f: number, p: Palette, w?: WordRun) => { const named = (c: string) => (c === "ink" ? p.ink : c === "dim" ? p.dim : c === "accent" ? p.accent : c); let c = p.ink; for (const t of w?.tints ?? r.tints) if (f >= t.at) c = tint(named(t.from), named(t.to), lin(f, t.at, t.len)); return tint(p.dim, c, r.lit.at(f)); };
export const strokeAt = drawn;
/** Box of the words of a row that stand still enough to be read: x0 y0 x1 y1, or null. */
export const boxOf = (sc: Scene, r: Row, f: number): [number, number, number, number] | null => {
  const q = rowAt(sc, r, f); if (!q.seen || q.open < 0.95) return null;
  const on = q.words.filter((w) => Math.abs(w.roll) < 0.06 && w.up < 0.05); if (!on.length) return null;
  return [Math.min(...on.map((w) => w.x + w.run.word.x0 * w.size)), Math.min(...on.map((w) => w.y + w.run.word.y0 * w.size)), Math.max(...on.map((w) => w.x + w.run.word.x1 * w.size)), Math.max(...on.map((w) => w.y + w.run.word.y1 * w.size))];
};
export const asideBox = (r: Row, f: number, sc: Scene, a: Row["aside"][number]) => { const q = rowAt(sc, r, f), last = a.words[a.words.length - 1]!, s = a.size * q.size, end = Math.max(0, ...q.words.filter((w) => w.run.out === FAR).map((w) => w.x + w.run.word.x1 * w.size)), x = a.under ? q.x : end + 0.3 * q.size, y = a.under ? q.y + (0.25 + sc.cap * a.size) * q.size + r.wrapAt.length * LINE * q.size : q.y; return { x, y, s, box: [x, y - sc.cap * s, x + (last.x + last.x1) * s, y + 0.2 * s] as [number, number, number, number] }; };
