import { chance, clamp, Curve, CURVES, ease, mix } from "./ease";
import { find, tokens } from "./hidden";
import { face, FaceName, print, setText, Sign, signsOf, Word } from "./type";

export type Look = { paper: string; ink: string; /** the one colour that covers */ bar: string; /** letters that stand on the bar colour; paper if not said */ on?: string; face: FaceName; /** hair of ground between two lines of bars, in type sizes (0.06) */ hair?: number; /** how far a bar reaches past the ink, in type sizes (0.07) */ pad?: number };
export type TextDef = {
  /** ~ glues two words, \n breaks the line. */ text: string; face?: FaceName; /** px */ size: number; width: number; leading?: number; /** left edge of the column and first base line */ x: number; y: number; align?: "l" | "c" | "r"; /** thousandths */ track?: number;
  /** not there before an act brings it (pass, cover) */ hidden?: boolean; /** there from the start, under its bars */ covered?: boolean; /** stays on the screen when the view moves */ fixed?: boolean;
};
export type Order = "read" | "back" | "lines" | "edges" | "middle" | "mixed";
type Timing = { at: number; order?: Order; /** frames between two bars */ step?: number; /** instead of step: all bars start within so many frames */ over?: number; /** instead of step: a frame for every bar */ beats?: number[]; /** instead of step: words of the text, in order, and the frame at which the bars pass them; the bars between are spread evenly. For a voice. */ pace?: [string, number][]; /** frames of one bar */ len?: number; by?: "word" | "run" | "line"; from?: "l" | "r"; hand?: "machine" | "hand"; in?: string };
type Which = { words?: string; read?: string; lines?: [number, number]; all?: true };
export type Act =
  | (Timing & Which & { do: "cover"; /** everything but this hidden sentence */ but?: string; /** words that are left for a later act */ except?: string })
  | (Timing & Which & { do: "open" })
  | (Timing & { do: "swap"; to: string })
  | { do: "shift"; at: number; len?: number; from: string; to: string; in?: string }
  | { do: "peek"; at: number; words: string; len?: number; hold?: number; /** how much of it is seen */ part?: number; from?: "l" | "r"; in?: string }
  | { do: "pass"; at: number; len?: number; /** frames from head to tail */ lag?: number; step?: number; text?: string; words?: string; from?: "l" | "r" }
  | { do: "take"; at: number; len?: number; lag?: number; step?: number; text?: string; words?: string; from?: "l" | "r" }
  | { do: "join"; at: number; len?: number; how?: "out" | "lines" | "up" | "down"; /** the field runs over gathered and open words too */ over?: boolean; /** open words are swallowed, only gathered ones stand on the field */ swallow?: boolean; in?: string }
  | { do: "split"; at: number; len?: number; in?: string }
  | { do: "ground"; at: number; paper?: string; ink?: string; bar?: string; on?: string; /** names of reads whose words stay; texts are dropped */ keep?: string[]; /** texts that stay */ stay?: string[] }
  | { do: "gather"; at: number; len?: number; step?: number; read: string; lines: string[]; x: number; y: number; size: number | number[] | "fit"; width?: number; align?: "l" | "c" | "r"; leading?: number; curve?: Curve; /** the place it left is covered */ shut?: boolean; in?: string }
  | { do: "home"; at: number; len?: number; step?: number; read: string; curve?: Curve; in?: string }
  | { do: "move"; at: number; len?: number; text: string; dx?: number; dy?: number; curve?: Curve };
export type View = { at: number; len?: number; /** page point in the middle of the picture, and zoom */ v?: [number, number, number]; /** or: these words in the middle */ on?: string; zoom?: number; dx?: number; dy?: number; curve?: Curve; in?: string };
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number; room?: number };
export type Film = {
  id: string; frames: number; look: Look; texts: Record<string, TextDef>; reads?: Record<string, string>; acts: Act[]; view?: View[];
  /** frame of the last information */ rest_from: number;
  bed?: { from: number; to: number; chord: string[]; db?: number; fade?: number; fall?: number; bright?: number }[]; sounds?: Sound[];
  /** level of the sound every bar makes by itself, false for none */ bars?: number | false; /** the notes bars land on, long bars low */ scale?: string[];
  /** lines of the offer or the like that have to be read, for the check: [read or text name, frame from, frame to] */ check?: string[];
};

type Seg = { kind: "cover" | "open" | "pass" | "take" | "gone" | "peek" | "set"; at: number; len: number; X0: number; X1: number; dir: "l" | "r"; curve: Curve; lag?: number; hold?: number; part?: number; shut?: boolean };
type Move = { at: number; len: number; curve: Curve; x: number; y: number; size: number; home?: boolean; /** tallest bar at the new place, in type sizes */ tall?: number };
/** A part of a word that is always covered or open as a whole, or the gap between two of them. */
export type Cell = { id: string; text: string; word: number; line: number; gap: boolean; a: number; b: number; say: string; L: number; R: number; x0: number; x1: number; wx: number; y: number; size: number; signs: Sign[]; segs: Seg[]; moves: Move[]; start: "open" | "covered" | "hidden"; /** state after the last act, while planning */ shut: boolean; there: boolean; away: boolean };
export type Line = { y: number; cells: Cell[] };
export type Stroke = { at: number; len: number; w: number; x: number; /** base line on the page */ y?: number; text?: string; what: string; kind: string };
export type Plan = {
  texts: Record<string, { def: TextDef; lines: Line[]; cells: Cell[]; top: number; foot: number; words: Word[] }>;
  reads: Record<string, { text: string; cells: Cell[]; tokens: Cell[][] }>;
  movers: { at: number; len: number; A: [number, number, number]; B: [number, number, number]; text: string }[];
  fields: { at: number; len: number; how: "out" | "lines" | "up" | "down"; over: boolean; swallow: boolean; to: 0 | 1; text: string }[];
  grounds: { at: number; paper: string; ink: string; bar: string; on: string; keep: Set<Cell>; stay: Set<string> }[];
  slides: { at: number; len: number; text: string; dx: number; dy: number; curve: Curve }[];
  views: { at: number; len: number; v: [number, number, number]; curve: Curve }[];
  gathers: { at: number; len: number; end: number; read: string; say: string; lines: { say: string; size: number; box: [number, number, number, number]; cells: Cell[] }[] }[];
  /** places closed behind words that left */ scars: { cell: Cell; at: number; to: number }[];
  strokes: Stroke[]; notes: string[]; missing: string[];
};
const store = new WeakMap<Film, Plan>();
const KINDS = ["cover", "open", "swap", "shift", "peek", "pass", "take", "join", "split", "ground", "gather", "home", "move"];
const fail = (i: number, a: { do: string; at: number }, msg: string): never => { throw new Error(`act ${i + 1} (${a.do} at ${a.at}): ${msg}`); };

export const plan = (film: Film): Plan => {
  const had = store.get(film); if (had) return had;
  const look = film.look, missing = new Set<string>(), notes: string[] = [], texts: Plan["texts"] = {}, reads: Plan["reads"] = {}, names = Object.keys(film.texts);
  if (!names.length) throw new Error("a film needs at least one text in `texts`");
  const textOf = (name: string | undefined) => { const n = name ?? names[0]!; if (!film.texts[n]) throw new Error(`there is no text "${n}". Texts: ${names.join(", ")}`); return n; };
  // 1. everything that is ever named decides where words are parted into cells
  const readText: Record<string, string> = {}, splits: Record<string, Map<number, Set<number>>> = Object.fromEntries(names.map((n) => [n, new Map()]));
  const part = (text: string, sentence: string, what: string) => { for (const f of find(film.texts[text]!.text, sentence, what)) for (const [a, b] of f.open) { const s = splits[text]!.get(f.word) ?? new Set<number>(); s.add(a); s.add(b); splits[text]!.set(f.word, s); } };
  for (const [name, sentence] of Object.entries(film.reads ?? {})) {
    const on = /^(\w+):\s/.exec(sentence), text = on && film.texts[on[1]!] ? on[1]! : names[0]!; readText[name] = text;
    part(text, on && film.texts[on[1]!] ? sentence.slice(on[0].length) : sentence, `read "${name}"`);
  }
  const sentenceOf = (name: string) => { const s = film.reads?.[name]; if (s === undefined) throw new Error(`there is no read "${name}". Reads: ${Object.keys(film.reads ?? {}).join(", ") || "none"}`); const on = /^(\w+):\s/.exec(s); return on && film.texts[on[1]!] ? s.slice(on[0].length) : s; };
  film.acts.forEach((a, i) => {
    if (!KINDS.includes(a.do)) fail(i, a, `there is no act "${a.do}". Acts: ${KINDS.join(" ")}`);
    if (typeof a.at !== "number" || Number.isNaN(a.at)) fail(i, a, "needs `at`, the frame it begins");
    const t = textOf("text" in a && a.text ? a.text : "in" in a ? a.in : undefined);
    for (const k of ["words", "except"] as const) if (k in a && (a as Record<string, unknown>)[k]) part(t, (a as unknown as Record<string, string>)[k]!, `act ${i + 1} (${a.do}), ${k}`);
    if (a.do === "shift") { part(t, a.from, `act ${i + 1} (shift), from`); part(t, a.to, `act ${i + 1} (shift), to`); }
  });
  (film.view ?? []).forEach((v, i) => { if (v.on) part(textOf(v.in), v.on, `view ${i + 1}, on`); });
  // 2. set the texts
  for (const n of names) {
    const d = film.texts[n]!, F = face(d.face ?? look.face), lead = d.leading ?? 1.16, size = d.size, pad = (look.pad ?? 0.07) * size;
    for (const k of ["text", "size", "width", "x", "y"] as const) if (d[k] === undefined) throw new Error(`text "${n}" needs ${k}`);
    const words = setText({ text: d.text, face: d.face ?? look.face, size, width: d.width, leading: lead, x: d.x, y: d.y, align: d.align ?? "l", track: d.track ?? 0 }, splits[n]!, missing);
    const lines: Line[] = [], cells: Cell[] = [];
    words.forEach((w, q) => {
      const l = (lines[w.line] ??= { y: w.y, cells: [] }), cuts = [...new Set([0, ...(splits[n]!.get(w.i) ?? []), w.text.length])].filter((c) => c <= w.text.length).sort((a, b) => a - b), prev = words[q - 1];
      const mine: Cell[] = [], begins = !prev || prev.line !== w.line;
      for (let c = 0; c + 1 < cuts.length; c++) {
        const signs = w.signs.filter((s) => s.i >= cuts[c]! && s.i < cuts[c + 1]!); if (!signs.length) continue;
        mine.push({ id: `${n}/${w.i}/${cuts[c]}`, text: n, word: w.i, line: w.line, gap: false, a: cuts[c]!, b: cuts[c + 1]!, say: w.text.slice(cuts[c]!, cuts[c + 1]!), L: 0, R: 0, x0: w.x + signs[0]!.x0 * size, x1: w.x + Math.max(...signs.map((s) => s.x1)) * size, wx: w.x, y: w.y, size, signs, segs: [], moves: [], start: d.hidden ? "hidden" : d.covered ? "covered" : "open", shut: !!d.covered && !d.hidden, there: !d.hidden, away: false });
      }
      mine.forEach((c, k) => { c.L = k ? (mine[k - 1]!.x1 + c.x0) / 2 : begins && (d.align ?? "l") === "l" ? (c.x0 > d.x - pad * 0.8 ? d.x : c.x0) - pad : c.x0 - pad; if (k) mine[k - 1]!.R = c.L; c.R = c.x1 + pad; });
      if (prev && prev.line === w.line && l.cells.length) { const b = l.cells[l.cells.length - 1]!, e = mine[0]!; if (b.R > e.L) b.R = e.L = (b.R + e.L) / 2; l.cells.push({ ...e, id: `${e.id}<`, gap: true, say: " ", signs: [], segs: [], moves: [], L: b.R, R: e.L, x0: b.R, x1: e.L }); }
      l.cells.push(...mine); cells.push(...mine);
    });
    const asc = F.asc / F.upm, desc = F.desc / F.upm, h = (lead - (look.hair ?? 0.06)) * size, mid = ((desc - asc) / 2) * size;
    texts[n] = { def: d, lines: [...lines].map((l) => l ?? { y: 0, cells: [] }), cells, top: mid - h / 2, foot: mid + h / 2, words };
  }
  const shutAt = (text: string, sentence: string, q: number) => find(film.texts[text]!.text, sentence, "read")[q]!.shut;
  const pick = (text: string, sentence: string, what: string): Cell[][] => find(film.texts[text]!.text, sentence, what).map((f) => texts[text]!.cells.filter((c) => c.word === f.word && f.open.some(([a, b]) => c.a >= a && c.b <= b)));
  for (const name of Object.keys(film.reads ?? {})) { const t = readText[name]!, k = pick(t, sentenceOf(name), `read "${name}"`); reads[name] = { text: t, tokens: k, cells: k.filter((_, q) => !shutAt(t, sentenceOf(name), q)).flat() }; }
  // 3. the acts, in order of time
  const out: Plan = { texts, reads, movers: [], fields: [], grounds: [{ at: -1e9, paper: look.paper, ink: look.ink, bar: look.bar, on: look.on ?? look.paper, keep: new Set(), stay: new Set(names) }], slides: [], views: [], gathers: [], scars: [], strokes: [], notes, missing: [] };
  const seg = (c: Cell, s: Seg, i: number) => { const l = c.segs[c.segs.length - 1]; if (l && s.at < l.at + l.len + (l.lag ?? 0) + (l.hold ?? 0) - 0.01 && !c.gap) notes.push(`act ${i + 1}: the bar at "${c.say}" is still moving when the next one starts (frame ${s.at})`); c.segs.push(s); };
  type Unit = { items: Cell[]; shut: boolean; line: number; x: number };
  const run = (i: number, a: Timing & { do: string }, t: string, want: Map<Cell, boolean>) => {
    const T = texts[t]!, by = a.by ?? "word", len = a.len ?? 6, units: Unit[] = [];
    for (const c of want.keys()) if (c.shut === want.get(c) || c.gap) want.delete(c);
    if (!want.size) { notes.push(`act ${i + 1} (${a.do} at ${a.at}) changes nothing: every bar is already where it should be`); return; }
    const fut = (c: Cell) => want.get(c) ?? c.shut;
    for (const [li, l] of T.lines.entries()) {
      let u: Unit | undefined;
      for (const c of l.cells) { if (c.gap) continue; if (!want.has(c)) { u = undefined; continue; } const s = want.get(c)!; if (!u || u.shut !== s || (by === "word" && u.items[0]!.word !== c.word)) { u = { items: [], shut: s, line: li, x: 0 }; units.push(u); } u.items.push(c); }
    }
    for (const u of units) u.x = (u.items[0]!.L + u.items[u.items.length - 1]!.R) / 2;
    const wide = T.def.width, tall = T.lines.length || 1, far = (u: Unit) => Math.hypot((u.x - (T.def.x + wide / 2)) / wide, (u.line - (tall - 1) / 2) / tall), key: Record<Order, (u: Unit, k: number) => number> = { read: (_, k) => k, back: (_, k) => -k, lines: (u) => u.line, edges: (u) => -far(u), middle: far, mixed: (_, k) => chance(k + 1, a.at + 3) };
    if (a.order && !key[a.order]) fail(i, a, `there is no order "${a.order}". Orders: ${Object.keys(key).join(" ")}`);
    const ranked = units.map((u, k) => ({ u, k: key[by === "line" ? (a.order === "back" ? "back" : "lines") : a.order ?? "read"](u, k) })).sort((p, q) => p.k - q.k);
    const ranks = a.order === "lines" || by === "line" ? ranked.map((r) => new Set(ranked.slice(0, ranked.indexOf(r)).map((q) => q.u.line).filter((q) => q !== r.u.line)).size) : ranked.map((_, q) => q), last = Math.max(1, ...ranks), step = a.over !== undefined ? a.over / last : a.step ?? 2;
    if (a.beats && a.beats.length < last + 1 && ranked.length > 1) notes.push(`act ${i + 1}: ${a.beats.length} beats for ${last + 1} bars; the rest follow ${step} frames apart`);
    const marks = a.pace ? find(T.def.text, a.pace.map(([w]) => w).join(" "), `act ${i + 1} (${a.do}), pace`).map((q, n) => [q.word, a.pace![n]![1]] as const) : undefined, paced = (w: number) => { const M = marks!; if (w <= M[0]![0]) return M[0]![1] - (M[0]![0] - w) * (a.step ?? 1.5); for (let q = 1; q < M.length; q++) if (w <= M[q]![0]) return mix(M[q - 1]![1], M[q]![1], (w - M[q - 1]![0]) / (M[q]![0] - M[q - 1]![0])); return M[M.length - 1]![1] + (w - M[M.length - 1]![0]) * (a.step ?? 1.5); };
    if (marks && (by === "line" || (a.order ?? "read") !== "read")) fail(i, a, "pace follows the reading order: it works with by: \"word\" or \"run\" and order: \"read\"");
    const when = new Map<Cell, { at: number; len: number; u: Unit }>();
    ranked.forEach(({ u }, q) => { const r = ranks[q]!, b = a.beats, at = marks ? paced(u.items[0]!.word) : b ? b[r] ?? b[b.length - 1]! + (r - b.length + 1) * step : a.at + r * step, slow = a.hand === "hand" ? 0.85 + 0.35 * chance(r + 1, a.at) : 1, w = Math.abs(u.items[u.items.length - 1]!.R - u.items[0]!.L), L = Math.max(3, Math.round(len * slow * (a.hand === "hand" ? clamp(w / 320, 0.75, 1.5) : 1) * 10) / 10); for (const c of u.items) when.set(c, { at: a.hand === "hand" ? Math.round((at + (chance(r, a.at + 9) - 0.5) * Math.min(3, step)) * 10) / 10 : at, len: L, u }); });
    // the gap between two words goes with the later one when it is covered, with the earlier one when it is opened
    const groups = new Map<Unit, Cell[]>();
    for (const { u } of ranked) groups.set(u, [...u.items]);
    for (const l of T.lines) l.cells.forEach((g, k) => {
      if (!g.gap) return; const p = l.cells[k - 1]!, n = l.cells[k + 1]!, next = fut(p) && fut(n); if (next === g.shut) return;
      const who = [p, n].filter((c) => when.has(c)).sort((x, y) => (next ? when.get(y)!.at - when.get(x)!.at : when.get(x)!.at - when.get(y)!.at))[0]; if (!who) return;
      const w = when.get(who)!; if (w.u.shut !== next) { const o = [p, n].find((c) => when.has(c) && when.get(c)!.u.shut === next); if (o) { groups.get(when.get(o)!.u)!.push(g); return; } }
      groups.get(w.u)!.push(g);
    });
    const dir = a.from ?? "l", lineSpan = (li: number) => { const k = T.lines[li]!.cells; return [k[0]!.L, k[k.length - 1]!.R] as const; };
    for (const { u } of ranked) {
      const items = groups.get(u)!, w = when.get(u.items[0]!)!, X0 = by === "line" ? lineSpan(u.line)[0] : Math.min(...items.map((c) => c.L)), X1 = by === "line" ? lineSpan(u.line)[1] : Math.max(...items.map((c) => c.R));
      for (const c of items) { seg(c, { kind: u.shut ? "cover" : "open", at: w.at, len: w.len, X0, X1, dir, curve: a.hand === "hand" ? "hand" : "soft" }, i); c.shut = u.shut; if (u.shut) c.there = true; }
      if (by !== "line" || !out.strokes.some((s) => s.at === w.at && s.what === `line ${u.line}`)) out.strokes.push({ at: w.at, len: w.len, w: X1 - X0, x: (X0 + X1) / 2, what: by === "line" ? `line ${u.line}` : u.items.map((c) => c.say).join(""), kind: u.shut ? "cover" : "open", y: u.items[0]!.y, text: t });
    }
  };
  const which = (i: number, a: Act & Which, t: string): Cell[] => {
    const T = texts[t]!;
    if (a.words) return pick(t, a.words, `act ${i + 1} (${a.do}), words`).flat();
    if (a.read) { const r = reads[a.read]; if (!r) { sentenceOf(a.read); } return r!.cells; }
    if (a.lines) { const [p, q] = a.lines; if (q >= T.lines.length) fail(i, a, `lines ${p} to ${q}, but "${t}" has ${T.lines.length} lines, counted from 0`); return T.cells.filter((c) => c.line >= p && c.line <= q); }
    return T.cells;
  };
  const settleGaps = (t: string, at: number, i: number) => { for (const l of texts[t]!.lines) l.cells.forEach((g, k) => { if (!g.gap) return; const s = l.cells[k - 1]!.shut && l.cells[k + 1]!.shut; if (s !== g.shut) { seg(g, { kind: "set", at, len: 0, X0: g.L, X1: g.R, dir: "l", curve: "cut", shut: s }, i); g.shut = s; } }); };
  const order = film.acts.map((a, i) => ({ a, i })).sort((p, q) => p.a.at - q.a.at);
  for (const { a, i } of order) {
    const t = textOf("text" in a && a.text ? a.text : "in" in a && a.in ? a.in : "read" in a && a.read && reads[a.read] ? reads[a.read]!.text : a.do === "swap" && reads[a.to] ? reads[a.to]!.text : a.do === "cover" && a.but && reads[a.but] ? reads[a.but]!.text : undefined), T = texts[t]!;
    if (a.do === "cover") {
      if (!(a.but || a.words || a.read || a.lines || a.all)) fail(i, a, "say what: but, words, read, lines or all");
      const left = new Set<Cell>([...(a.but ? (reads[a.but] ?? (sentenceOf(a.but), reads[a.but])!).cells : []), ...(a.except ? pick(t, a.except, `act ${i + 1} (cover), except`).flat() : [])]);
      run(i, a, t, new Map(which(i, a, t).filter((c) => !left.has(c)).map((c) => [c, true])));
    } else if (a.do === "open") {
      if (!(a.words || a.read || a.lines || a.all)) fail(i, a, "say what: words, read, lines or all");
      run(i, a, t, new Map(which(i, a, t).map((c) => [c, false])));
    } else if (a.do === "swap") {
      if (!reads[a.to]) sentenceOf(a.to); const keep = new Set(reads[a.to]!.cells);
      run(i, a, t, new Map(T.cells.map((c) => [c, !keep.has(c)])));
    } else if (a.do === "shift") {
      const len = a.len ?? 16, A = pick(t, a.from, `act ${i + 1} (shift), from`).flat(), B = pick(t, a.to, `act ${i + 1} (shift), to`).flat();
      if (A.some((c) => !c.shut)) fail(i, a, `"${a.from}" is not covered, so there is no bar to move`);
      if (B.some((c) => c.shut)) fail(i, a, `"${a.to}" is already covered`);
      for (const S of [A, B]) if (new Set(S.map((c) => c.line)).size > 1) fail(i, a, "a bar cannot go round a line break: take words of one line");
      const gaps = (S: Cell[], other: Set<Cell>) => { const l = T.lines[S[0]!.line]!.cells, lo = l.indexOf(S[0]!), hi = l.indexOf(S[S.length - 1]!); let L = S[0]!.L, R = S[S.length - 1]!.R; const p = l[lo - 2], n = l[hi + 2]; if (l[lo - 1]?.gap && p?.shut && !other.has(p)) L = l[lo - 1]!.L; if (l[hi + 1]?.gap && n?.shut && !other.has(n)) R = l[hi + 1]!.R; return [L, R, S[0]!.y] as [number, number, number]; };
      const a3 = gaps(A, new Set()), b3 = gaps(B, new Set(A));
      for (const c of A) { seg(c, { kind: "set", at: a.at, len: 0, X0: c.L, X1: c.R, dir: "l", curve: "cut", shut: false }, i); c.shut = false; }
      settleGaps(t, a.at, i);
      for (const c of B) { seg(c, { kind: "set", at: a.at + len, len: 0, X0: c.L, X1: c.R, dir: "l", curve: "cut", shut: true }, i); c.shut = true; }
      settleGaps(t, a.at + len, i);
      out.movers.push({ at: a.at, len, A: a3, B: b3, text: t });
      out.strokes.push({ at: a.at, len, w: b3[1] - b3[0], x: (b3[0] + b3[1]) / 2, what: `${a.from} > ${a.to}`, kind: "shift" });
    } else if (a.do === "peek") {
      const C = pick(t, a.words, `act ${i + 1} (peek), words`).flat(), len = a.len ?? 7, hold = a.hold ?? 10; if (C.some((c) => !c.shut)) fail(i, a, `"${a.words}" is not covered`);
      const X0 = Math.min(...C.map((c) => c.L)), X1 = Math.max(...C.map((c) => c.R));
      for (const c of C) seg(c, { kind: "peek", at: a.at, len, hold: hold + len * 0.6, X0, X1, dir: a.from ?? "r", curve: "glide", part: a.part ?? 1 }, i);
      out.strokes.push({ at: a.at, len, w: (X1 - X0) * 0.6, x: (X0 + X1) / 2, what: a.words, kind: "open" }, { at: a.at + len + hold, len: len * 0.6, w: X1 - X0, x: (X0 + X1) / 2, what: a.words, kind: "cover" });
    } else if (a.do === "pass" || a.do === "take") {
      const C = a.words ? pick(t, a.words, `act ${i + 1} (${a.do}), words`).flat() : T.cells, len = a.len ?? 12, lag = a.lag ?? 5, step = a.step ?? 3, L = [...new Set(C.map((c) => c.line))];
      if (a.do === "pass" && C.some((c) => c.there)) fail(i, a, `"${C.find((c) => c.there)!.say}" is already there. A text that is brought needs hidden: true`);
      if (a.do === "take" && C.some((c) => !c.there)) fail(i, a, "the text is not there yet");
      if (lag < len * 0.25) notes.push(`act ${i + 1}: lag ${lag} makes a very thin bar`);
      L.forEach((li, q) => {
        const on = C.filter((c) => c.line === li), all = T.lines[li]!.cells, lo = all.indexOf(on[0]!), hi = all.indexOf(on[on.length - 1]!), items = all.slice(lo, hi + 1), X0 = all[lo]!.L, X1 = all[hi]!.R;
        for (const c of items) { if (a.do === "take" && c.shut) { seg(c, { kind: "gone", at: a.at + q * step + lag, len, X0, X1, dir: a.from ?? "l", curve: "hand" }, i); c.there = c.shut = false; continue; } seg(c, { kind: a.do as "pass", at: a.at + q * step, len, lag, X0, X1, dir: a.from ?? "l", curve: "hand" }, i); c.there = a.do === "pass"; c.shut = false; }
        out.strokes.push({ at: a.at + q * step, len: len + lag, w: X1 - X0, x: (X0 + X1) / 2, what: on.map((c) => c.say).join(" "), kind: a.do });
      });
    } else if (a.do === "join" || a.do === "split") {
      const before = out.fields[out.fields.length - 1];
      if (a.do === "split" && before?.to !== 1) fail(i, a, "there is no field to fall back: a join comes first");
      const how = a.do === "join" ? a.how ?? "out" : before!.how; if (!["out", "lines", "up", "down"].includes(how)) fail(i, a, `there is no how "${how}": out lines up down`);
      out.fields.push({ at: a.at, len: a.len ?? 26, how, over: a.do === "join" ? !!a.over : before!.over, swallow: a.do === "join" ? !!a.swallow : before!.swallow, to: a.do === "join" ? 1 : 0, text: t });
      out.strokes.push({ at: a.at, len: a.len ?? 26, w: 1080, x: 540, what: "field", kind: a.do });
    } else if (a.do === "ground") {
      const f = out.fields[out.fields.length - 1], g = out.grounds[out.grounds.length - 1]!;
      if (a.paper && a.paper !== g.paper && !(f && f.to === 1 && a.at >= f.at + f.len && a.paper === g.bar)) notes.push(`act ${i + 1}: the ground changes at ${a.at} by a hard cut; to grow out of the bars it needs a finished join and paper: "${g.bar}"`);
      const keep = new Set((a.keep ?? []).flatMap((n) => { if (!reads[n]) sentenceOf(n); return reads[n]!.tokens.flat(); })), paper = a.paper ?? g.bar;
      out.grounds.push({ at: a.at, paper, ink: a.ink ?? g.on, bar: a.bar ?? g.paper, on: a.on ?? paper, keep, stay: new Set([...(a.stay ?? []), ...names.filter((n) => film.texts[n]!.hidden && !texts[n]!.cells.some((c) => c.there))]) });
      for (const n of a.stay ?? []) textOf(n);
    } else if (a.do === "gather") {
      const R = reads[a.read]; if (!R) sentenceOf(a.read);
      const F = face(film.texts[R!.text]!.face ?? look.face), toks = tokens(sentenceOf(a.read)), len = a.len ?? 22, step = a.step ?? 2, rows: { tok: number; glue: boolean }[][] = []; let k = 0;
      const openOf = (q: number) => [...toks[q]!.plain].filter((_, n) => toks[q]!.open[n]).join("");
      for (const l of a.lines) { const row: { tok: number; glue: boolean }[] = []; for (const w of l.split(" ").filter(Boolean)) for (const [n, p] of w.split("+").entries()) { const want = toks[k] && openOf(k); if (!want || print(p).toLowerCase() !== want.toLowerCase()) fail(i, a, `lines say "${p}" where the sentence has "${want ?? "no more word"}". Write the words of read "${a.read}" in order, "+" joins two without a space`); row.push({ tok: k++, glue: n > 0 }); } rows.push(row); }
      if (k < toks.length) fail(i, a, `the lines leave out "${openOf(k)}"`);
      const align = a.align ?? "l", lead = a.leading ?? 1.02, fitW = a.width ?? 920; let y = a.y, n = 0; const info: Plan["gathers"][number] = { at: a.at, len, end: 0, read: a.read, say: a.lines.join(" ").replace(/\+/g, ""), lines: [] };
      rows.forEach((row, li) => {
        let s = ""; const start: number[] = []; for (const r of row) { if (s && !r.glue) s += " "; start.push(s.length); s += R!.tokens[r.tok]!.map((c) => c.say).join(""); }
        const setw = signsOf(s, F, 0, new Set(start), missing).signs, ink0 = setw[0]!.x0, ink1 = Math.max(...setw.map((q) => q.x1)), size = a.size === "fit" ? fitW / (ink1 - ink0) : Array.isArray(a.size) ? a.size[li] ?? a.size[a.size.length - 1]! : a.size;
        if (li) y += lead * size; const x = align === "l" ? a.x - ink0 * size : align === "r" ? a.x - ink1 * size : a.x - ((ink0 + ink1) / 2) * size, cs: Cell[] = [];
        row.forEach((r, q) => { let at = start[q]!; for (const c of R!.tokens[r.tok]!) { const g = setw.find((z) => z.i === at) ?? setw[0]!; if (!c.there) fail(i, a, `"${c.say}" is not there yet`); const l = c.moves[c.moves.length - 1]; if (l && l.at + l.len > a.at + n * step) notes.push(`act ${i + 1}: "${c.say}" is still on its way`); c.moves.push({ at: a.at + n * step, len, curve: a.curve ?? "glide", x: x + (g.x - c.signs[0]!.x) * size, y, size, tall: rows.length > 1 ? lead - (look.hair ?? 0.06) : 9 }); if (!c.away && a.shut) out.scars.push({ cell: c, at: a.at + n * step + 1, to: 1e9 }); c.away = true; cs.push(c); at += c.say.length; } n++; });
        info.lines.push({ say: cs.map((c, q) => (q && !row[q]?.glue && c.word !== cs[q - 1]!.word ? " " : "") + c.say).join(""), size, box: [x + ink0 * size, y - (F.asc / F.upm) * size, x + ink1 * size, y + (F.desc / F.upm) * size], cells: cs });
      });
      info.end = a.at + (n - 1) * step + len; out.gathers.push(info);
    } else if (a.do === "home") {
      const R = reads[a.read]; if (!R) sentenceOf(a.read); let n = 0;
      for (const c of R!.tokens.flat()) { if (!c.away) fail(i, a, `"${c.say}" never left its place`); for (const q of out.scars) if (q.cell === c && q.to > a.at) q.to = a.at; c.moves.push({ at: a.at + n++ * (a.step ?? 1), len: a.len ?? 20, curve: a.curve ?? "glide", x: 0, y: 0, size: c.size, home: true }); c.away = false; }
    } else if (a.do === "move") out.slides.push({ at: a.at, len: a.len ?? 20, text: textOf(a.text), dx: a.dx ?? 0, dy: a.dy ?? 0, curve: a.curve ?? "glide" });
  }
  // 4. the view
  let last: [number, number, number] = [540, 960, 1];
  for (const [i, v] of (film.view ?? []).entries()) {
    let to = v.v; if (!to && v.on) { const C = pick(textOf(v.in), v.on, `view ${i + 1}, on`).flat(), z = v.zoom ?? last[2], xs = C.flatMap((c) => [c.x0, c.x1]), ys = C.map((c) => c.y - c.size * 0.25); to = [(Math.min(...xs) + Math.max(...xs)) / 2 - (v.dx ?? 0) / z, (Math.min(...ys) + Math.max(...ys)) / 2 + (960 - 820) / z - (v.dy ?? 0) / z, z]; }
    if (!to) throw new Error(`view ${i + 1} needs v: [x, y, zoom] or on: "words"`);
    out.views.push({ at: v.at, len: v.at <= 0 ? 0 : v.len ?? 26, v: to, curve: v.curve ?? "glide" }); last = to;
  }
  out.strokes.sort((p, q) => p.at - q.at); out.missing = [...missing]; store.set(film, out); return out;
};

type State = { bar: [number, number] | null; /** bar over the place the word has left */ scar?: [number, number]; /** part of the letters that is there */ show: [number, number] | null };
/** What a bar does to one cell at a frame, in page px. */
export const stateOf = (c: Cell, f: number): State => {
  let s: Seg | undefined, there = c.start !== "hidden"; for (const q of c.segs) { if (q.at > f) break; if (s) there = s.kind === "pass" ? true : s.kind === "take" || s.kind === "gone" ? false : s.kind === "cover" ? true : there; s = q; }
  const whole: [number, number] = [-1e9, 1e9], yes = (b: State["bar"]): State => ({ bar: b && b[1] - b[0] > 0.01 ? b : null, show: there ? whole : null });
  if (!s) return yes(c.start === "covered" ? [c.L, c.R] : null);
  if (s.kind === "set") return yes(s.shut ? [c.L, c.R] : null);
  const W = s.X1 - s.X0, pos = (p: number) => (s!.dir === "l" ? s!.X0 + W * p : s!.X1 - W * p), before = (x: number): [number, number] => (s!.dir === "l" ? [c.L, Math.min(c.R, x)] : [Math.max(c.L, x), c.R]), behind = (x: number): [number, number] => (s!.dir === "l" ? [Math.max(c.L, x), c.R] : [c.L, Math.min(c.R, x)]);
  const p = ease(s.curve, f, s.at, s.len);
  if (s.kind === "cover") { const b = before(pos(p)); return { bar: b[1] - b[0] > 0.01 ? b : null, show: there || p >= 1 ? whole : null }; }
  if (s.kind === "open") return yes(p >= 1 ? null : behind(pos(p)));
  if (s.kind === "gone") { const b = behind(pos(p)); return { bar: p < 1 && b[1] - b[0] > 0.01 ? b : null, show: null }; }
  if (s.kind === "peek") { const q = f < s.at + s.len ? p : 1 - ease("leave", f, s.at + s.len + s.hold! - s.len * 0.6, s.len * 0.6); return yes(behind(pos(q * s.part!))); }
  const head = pos(p), tail = pos(ease(s.curve, f, s.at + s.lag!, s.len)), lo = Math.min(head, tail), hi = Math.max(head, tail), b: [number, number] = [Math.max(c.L, lo), Math.min(c.R, hi)];
  const show: [number, number] = s.kind === "pass" ? (s.dir === "l" ? [-1e9, tail] : [tail, 1e9]) : s.dir === "l" ? [head, 1e9] : [-1e9, head];
  return { bar: b[1] - b[0] > 0.01 ? b : null, show };
};
export type Rect = [x: number, y: number, w: number, h: number];
export type Letter = { d: string; x: number; y: number; k: number; /** only this part across is there */ clip?: [number, number]; /** stands on the bars, in the colour for it */ above: boolean; cell: Cell };
export type Scene = { paper: string; ink: string; bar: string; on: string; bars: Rect[]; letters: Letter[]; view: [number, number, number]; field: number };
export const viewAt = (P: Plan, f: number): [number, number, number] => {
  let v: [number, number, number] = [540, 960, 1];
  for (const s of P.views) { if (f < s.at && s.at > 0) break; const t = s.len ? CURVES[s.curve](clamp((f - s.at) / s.len)) : 1, z = Math.exp(mix(Math.log(v[2]), Math.log(s.v[2]), t)), u = Math.abs(s.v[2] - v[2]) < 1e-6 ? t : (1 / v[2] - 1 / z) / (1 / v[2] - 1 / s.v[2]); v = [mix(v[0], s.v[0], u), mix(v[1], s.v[1], u), z]; }   // zoom and place keep one still point
  return v;
};
export const scene = (film: Film, f: number): Scene => {
  const P = plan(film), g = [...P.grounds].reverse().find((q) => q.at <= f)!, v = viewAt(P, f), bars: Rect[] = [], travel: Rect[] = [], letters: Letter[] = [], first = P.grounds.indexOf(g) === 0;
  const fld = [...P.fields].reverse().find((q) => q.at <= f && q.at >= g.at), J = fld ? (fld.to ? ease(fld.how === "out" ? "glide" : "hand", f, fld.at, fld.len) : 1 - ease("glide", f, fld.at, fld.len)) : 0;
  for (const [name, T] of Object.entries(P.texts)) {
    const live = first || g.stay.has(name), z = T.def.fixed ? 1 : v[2]; let ox = T.def.fixed ? 0 : 540 - v[0] * z, oy = T.def.fixed ? 0 : 960 - v[1] * z;
    for (const s of P.slides) if (s.text === name) { const t = ease(s.curve, f, s.at, s.len); ox += s.dx * t * z; oy += s.dy * t * z; }
    const X = (x: number) => ox + x * z, Y = (y: number) => oy + y * z, states = new Map<Cell, State>(), joined = live && fld && fld.text === name && J > 0;
    const gone = (c: Cell) => { const m = [...c.moves].reverse().find((q) => q.at <= f); return !!m && !(m.home && f >= m.at + m.len); };
    if (live) T.lines.forEach((l, li) => {
      if (!l.cells.length) return; const parts: [number, number][] = [];
      for (const [ci, c] of l.cells.entries()) { const s = stateOf(c, f); states.set(c, s); const scar = P.scars.find((q) => q.cell === c && f >= q.at && f < q.to + 7); if (scar) { const t = ease("soft", f, scar.at, 7), u = ease("soft", f, scar.to, 7); s.scar = [mix(c.L, c.R, u), mix(c.L, c.R, t)]; } const b = gone(c) || (c.gap && (gone(l.cells[ci - 1]!) || gone(l.cells[ci + 1]!))) ? s.scar : s.bar; if (!b) continue; const e = parts[parts.length - 1], a = X(b[0]), z2 = X(b[1]); if (e && a <= e[1] + 0.05) e[1] = Math.max(e[1], z2); else parts.push([a, z2]); }
      let top = Y(l.y + T.top), foot = Y(l.y + T.foot);
      if (joined && (fld.how === "out" || fld.how === "lines")) {
        const n = T.lines.length, d = n > 1 ? li / (n - 1) : 0, q = fld.how === "out" ? clamp(J * 1.3 - d * 0.3) : clamp(J * 2.2 - d * 1.2), grow = clamp(q * 2), prev = T.lines[li - 1], next = T.lines[li + 1];
        top = mix(top, prev ? Y((l.y + T.top + prev.y + T.foot) / 2) - 0.5 : Math.min(top, -20), prev ? grow : q); foot = mix(foot, next ? Y((l.y + T.foot + next.y + T.top) / 2) + 0.5 : Math.max(foot, 1940), next ? grow : q);
        if (fld.how === "lines") parts.push([-20, mix(-20, 1100, q)]); else {
          const holes: [number, number][] = []; let at = -20; for (const [a, b] of parts) { holes.push([at, a]); at = b; } holes.push([at, 1100]);
          for (const [a, b] of holes) { if (b <= a) continue; if (a === -20 && b < 1100) parts.push([mix(b, a, q), b + 1]); else if (b === 1100) parts.push([a - (a === -20 ? 0 : 1), mix(a, b, q)]); else { parts.push([a - 1, mix(a, (a + b) / 2, q) + (q >= 1 ? 1 : 0)], [mix(b, (a + b) / 2, q), b + 1]); } }
        }
        parts.sort((a, b) => a[0] - b[0]); const m: [number, number][] = []; for (const p of parts) { const e = m[m.length - 1]; if (e && p[0] <= e[1] + 0.05) e[1] = Math.max(e[1], p[1]); else m.push([...p]); } parts.splice(0, parts.length, ...m);
      }
      for (const [a, b] of parts) if (foot > -5 && top < 1925 && b > -5 && a < 1085) bars.push([a, top, b - a, foot - top]);
    });
    if (joined && fld.how === "up") bars.push([-5, 1925 - 1930 * J, 1090, 1930 * J + 5]);
    if (joined && fld.how === "down") bars.push([-5, -5, 1090, 1930 * J]);
    if (live) for (const m of P.movers) if (m.text === name && f >= m.at && f < m.at + m.len) {
      const t = (f - m.at) / m.len, right = m.B[0] + m.B[1] > m.A[0] + m.A[1], lead = CURVES.glide(clamp(t / 0.86)), lag = CURVES.glide(clamp((t - 0.14) / 0.86)), y = mix(m.A[2], m.B[2], CURVES.glide(t)), a = mix(m.A[0], m.B[0], right ? lag : lead), b = mix(m.A[1], m.B[1], right ? lead : lag);
      bars.push([X(a), Y(y + T.top), (b - a) * z, (T.foot - T.top) * z]);
    }
    for (const c of T.cells) {
      const kept = g.keep.has(c); if (!live && !kept) continue;
      let px = X(c.wx), py = Y(c.y), k = c.size * z, away = false, tall = 9;
      for (const m of c.moves) { if (f < m.at) break; if (!away && !T.def.fixed && P.views.length) { const u = viewAt(P, m.at), slid = [ox - (540 - v[0] * v[2]), oy - (960 - v[1] * v[2])]; px = 540 + (c.wx - u[0]) * u[2] + slid[0]!; py = 960 + (c.y - u[1]) * u[2] + slid[1]!; k = c.size * u[2]; } const t = ease(m.curve, f, m.at, m.len), tx = m.home ? X(c.wx) : m.x, ty = m.home ? Y(c.y) : m.y, ts = m.home ? c.size * z : m.size; px = mix(px, tx, t); py = mix(py, ty, t); k = Math.exp(mix(Math.log(k), Math.log(ts), t)); away = !(m.home && t >= 1); tall = mix(tall > 8 ? (T.foot - T.top) / c.size : tall, m.home ? (T.foot - T.top) / c.size : Math.min((T.foot - T.top) / c.size, m.tall ?? 9), t); if (!away) { px = X(c.wx); py = Y(c.y); k = c.size * z; } }
      if (kept && !live && !away) continue;
      const s = states.get(c) ?? stateOf(c, f); if (!away && !s.show) continue;
      if (away && s.bar) { const q = k / c.size; const h = tall * k; travel.push([px + (s.bar[0] - c.wx) * q, py + ((T.top + T.foot) / 2) * q - h / 2, (s.bar[1] - s.bar[0]) * q, h]); }
      if (s.bar && s.bar[0] <= c.L + 0.01 && s.bar[1] >= c.R - 0.01) continue;
      const clip: [number, number] | undefined = !away && s.show && (s.show[0] > -1e8 || s.show[1] < 1e8) ? [Math.max(-2000, X(s.show[0])), Math.min(3000, X(s.show[1]))] : undefined, above = ((away && !s.bar) || (joined === true && !s.bar && !fld?.swallow)) && !(fld?.over && J > 0);
      for (const q of c.signs) { const x = px + q.x * k; if (!q.d || x > 1080 || x + q.w * k < -40 || py - k > 1920 || py + k * 0.5 < 0) continue; letters.push({ d: q.d, x, y: py, k: k / face(T.def.face ?? film.look.face).upm, clip, above, cell: c }); }
    }
  }
  return { paper: g.paper, ink: g.ink, bar: g.bar, on: g.on, bars: [...bars, ...travel], letters, view: v, field: J };
};
