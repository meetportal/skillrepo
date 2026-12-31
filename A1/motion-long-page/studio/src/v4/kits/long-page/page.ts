import { capOf, signs, spaceOf, xOf, type Style } from "./type";

/** ink, pale, accent, paper (names of `look`) or a colour like "#D8452B" */
export type Tone = "ink" | "pale" | "accent" | "paper" | (string & {});
export type Look = { paper: string; ink: string; pale: string; accent: string; font: string; wght?: number; /** space between letters of headlines in em, -0.022 */ tight?: number };
type Place = {
  id: string;
  /** first column, 1 to `cols` */
  col?: number;
  /** columns wide */
  span?: number;
  /** rows from the top of the page to the top of the capitals. Without it the block flows. */
  row?: number;
  /** rows between the last baseline above and the top of these capitals (4) */
  gap?: number;
  /** flows under this block instead of the one before */
  under?: string;
  tone?: Tone;
  /** scale of the whole block about its upper left corner, breaks stay (1) */
  k?: number;
  /** 1.3 runs ahead of the page, 0.7 falls behind; stands on its place at frame `meet` */
  layer?: { speed: number; meet: number };
  font?: string;
  /** printed upside down, like the answer to a riddle */
  upside?: boolean;
  /** not on the page until a `move` says gone: false */
  gone?: boolean;
};
type Text = { text: string; size?: number; /** rows from baseline to baseline */ lead?: number; wght?: number; italic?: boolean; caps?: boolean; track?: number; /** 0 text cut, 1 headline cut */ cut?: number; pairs?: Record<string, number>; /** words left out of the finished setting; their places stay empty: ["cold email"] */ without?: string[] };
type Set = "just" | "left" | "center" | "right";
export type Head = Place & Text & { kind: "head"; align?: Set; /** true: the widest line fills the span. "each": every line does */ fit?: boolean | "each" };
export type Para = Place & Text & { kind: "para"; set?: Set; /** first line of every paragraph but the first, in em (1.2) */ indent?: number; /** rows between paragraphs, takes the place of the indent */ air?: number; /** allowed breaks: ["im-por-tant"] */ hyphens?: string[]; /** first letter over so many lines (2 to 5) */ drop?: number; dropTone?: Tone; /** a sign that stands left of the text ("a", "^*^") */ label?: string; /** the whole text is set in by so many em (1.2 with a label) */ hang?: number; /** the text runs through so many columns inside the span */ columns?: number; };
/** One entry of a contents page. `t` may have several lines, the dots start behind its last one. Without `to` they run to the margin. `wait`: so many full lines of dots before `to`. */
export type Entry = { t: string; to?: string; wait?: number; /** size of `to`, when the answer is larger than the entry */ toSize?: number };
export type Block =
  | Head | Para
  | (Place & Text & { kind: "quote"; by?: string; /** rows between the text and `by` (5) */ byGap?: number; rules?: boolean })
  | (Place & Text & { kind: "note"; mark?: string; /** false: no line above; a number: its share of the span (0.3) */ rule?: boolean | number; /** em from the mark to the text (0.72) */ hang?: number; hyphens?: string[] })
  | (Place & Text & { kind: "margin"; /** "body/word": stands on the baseline of that word */ beside: string; set?: Set; label?: string; hang?: number; hyphens?: string[] })
  | (Place & { kind: "entry"; word: string; /** head size; true width with `fit` */ size?: number; fit?: boolean; parts?: string; sound?: string; cls?: string; senses: string[]; labels?: string[]; example?: string; text?: number; lead?: number; /** em from the label of a sense to its text (1.3) */ hang?: number; hyphens?: string[] })
  | (Place & { kind: "list"; items: { n: string; text: string }[]; size?: number; text?: number; lead?: number; /** columns the numeral takes; without it as many as the widest needs */ num?: number; air?: number; numTone?: Tone; rules?: boolean })
  | (Place & { kind: "letter"; dear: string; text: string; close?: string; /** svg path of a drawn signature, in units of `signBox` */ sign?: string; signBox?: [number, number]; size?: number; lead?: number })
  | (Place & { kind: "index"; items: Entry[]; size?: number; lead?: number; wght?: number; italic?: boolean; cut?: number; track?: number; /** rows between entries */ air?: number; toTone?: Tone; dotTone?: Tone; /** dot and distance of the dots in em (0.1, 0.36) */ dot?: number; step?: number })
  | (Place & { kind: "folio"; left?: string; mid?: string; right?: string; size?: number })
  | (Place & { kind: "rule"; weight?: number; bleed?: boolean; /** share of the span (1) */ share?: number })
  | (Place & { kind: "band"; /** covers these blocks with `pad` rows above and below, or give row and rows */ around?: string[]; pad?: number; rows?: number; bleed?: boolean; /** with act `draw`: which way it grows ("down") */ grow?: "up" | "down"; /** what stands on it is printed in this tone, cut exactly on its edge: a dark field that rises over a text */ turns?: Tone })
  | (Place & { kind: "shape"; d: string; box: [number, number]; /** line width in units of the path; without it the form is filled */ line?: number });
export type PageSpec = { w: number; margin: number; cols: number; gutter: number; /** baseline unit in page pixels; every baseline lies on a multiple */ row: number };

export type Piece = { text: string; style: Style; dx: number; dy: number };
export type Word = { uid: string; block: string; n: number; key: string; full: string; pieces: Piece[]; x: number; y: number; k: number; adv: number; x0: number; x1: number; y0: number; y1: number; cap: number; size: number; line: number; tone: Tone; cont?: boolean; upside?: boolean };
export type Form = { block: string; kind: "rule" | "band" | "shape" | "dots"; x: number; y: number; w: number; h: number; tone: Tone; d?: string; s?: number; line?: number; up?: boolean; turns?: Tone; /** dots: distance and the stretches they fill, in order */ step?: number; runs?: { x0: number; x1: number; y: number }[] };
export type Box = { x0: number; y0: number; x1: number; y1: number };
export type LineInfo = { block: string; n: number; chars: number; ratio: number; hyphen: boolean; last: boolean; y: number; width: number; want: number; just: boolean; gaps: number[]; first: string; body: boolean };
export type Laid = { words: Word[]; forms: Form[]; boxes: Record<string, Box>; lines: LineInfo[]; order: string[]; layers: Record<string, { speed: number; meet: number }> };

const QUOTE_IN = "“‘\"'(«", END = ".,:;!?”’\"')»-–…";
export const plain = (s: string) => s.replace(/\u00AD/g, "").replace(/[*_^]/g, "");
export const norm = (s: string) => { const t = s.replace(/\u00AD/g, "").replace(/’/g, "'").toLowerCase(); let a = 0, b = t.length; while (a < b - 1 && QUOTE_IN.includes(t[a]!)) a++; while (b > a + 1 && END.includes(t[b - 1]!)) b--; return t.slice(a, b); };

type Frag = { runs: { text: string; italic: boolean; bold: boolean; caps: boolean; sup: boolean }[]; before: "space" | "none" | "nbsp" | "hyphen" | "dash"; br: boolean; para: boolean; word: number };
const parse = (src: string, hyphens: string[] = []): Frag[] => {
  let text = src;
  for (const h of hyphens) { const w = h.replace(/-/g, ""); text = text.replace(new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "giu"), (m) => { let i = 0; return [...h].map((c) => (c === "-" ? "\u00AD" : m[i++])).join(""); }); }
  const out: Frag[] = [], st = { italic: false, bold: false, caps: false, sup: false };
  let cur: Frag | null = null, before: Frag["before"] = "space", br = false, para = true, word = -1;
  const push = (ch: string) => {
    if (!cur) { if (before !== "hyphen" && before !== "dash") word++; cur = { runs: [], before, br, para, word }; out.push(cur); br = false; para = false; }
    const r = cur.runs[cur.runs.length - 1];
    if (r && r.italic === st.italic && r.bold === st.bold && r.caps === st.caps && r.sup === st.sup) r.text += ch; else cur.runs.push({ text: ch, ...st });
  };
  const end = (b: Frag["before"]) => { cur = null; before = b; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === "\\") { i++; push(text[i]!); }
    else if (c === "*" && text[i + 1] === "*") { st.bold = !st.bold; i++; }
    else if (c === "*" && !st.sup) st.italic = !st.italic;
    else if (c === "_") st.caps = !st.caps;
    else if (c === "^") { if (!st.sup) { end(cur || (out.length && !/\s/.test(text[i - 1] ?? " ")) ? "none" : before); st.sup = true; } else { st.sup = false; end("none"); } }
    else if (c === "\n") { if (text[i + 1] === "\n") { para = true; i++; } else br = true; end("space"); }
    else if (c === " ") end("space");
    else if (c === "~") end("nbsp");
    else if (c === "|") end("none");
    else if (c === "\u00AD") end("hyphen");
    else { push(c); if (c === "-" && /\p{L}/u.test(text[i + 1] ?? "") && /\p{L}/u.test(text[i - 1] ?? "")) end("dash"); }
  }
  if (st.italic || st.bold || st.caps || st.sup) throw new Error(`an opened mark (* ** _ ^) is not closed in "${src.slice(0, 50)}"`);
  if (!out.length) throw new Error("a text is empty");
  return out;
};

type SetOut = { words: (Omit<Word, "uid" | "block" | "n" | "k" | "tone"> & { drop?: boolean })[]; lines: Omit<LineInfo, "block" | "body">[]; bottom: number; first: number };
type Job = { text: string; base: Style; width: number; lead: number; set: Set; indent: number; air: number; hyphens?: string[]; drop: number; optical: boolean; label?: string; hang: number; columns: number; gutter: number; fitEach: boolean; row: number; tightHead: boolean };
const styleOf = (b: Style, r: { italic: boolean; bold: boolean; caps: boolean; sup: boolean; text: string }): Style => ({
  ...b,
  slope: r.caps ? "caps" : r.italic ? (b.slope === "italic" ? "roman" : "italic") : b.slope,
  wght: r.bold ? Math.min(800, b.wght + 260) : b.wght,
  track: r.caps ? b.track + 0.06 : b.track,
  size: r.sup ? b.size * (r.text === "*" ? 0.86 : 0.62) : b.size,
});
const measure = (fr: Frag, base: Style, hyphen = false) => {
  let x = 0; const pieces: Piece[] = [];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const runs = hyphen ? [...fr.runs.slice(0, -1), { ...fr.runs[fr.runs.length - 1]!, text: fr.runs[fr.runs.length - 1]!.text + "-" }] : fr.runs;
  for (const r of runs) {
    const style = styleOf(base, r), g = signs(r.text, style), dy = r.sup ? -base.size * (r.text === "*" ? 0.06 : 0.34) : 0, dx = r.sup ? base.size * 0.03 : 0;
    pieces.push({ text: r.text, style, dx: x + dx, dy });
    for (const q of g.signs) { x0 = Math.min(x0, x + dx + q.x0); x1 = Math.max(x1, x + dx + q.x1); y0 = Math.min(y0, dy + q.y0); y1 = Math.max(y1, dy + q.y1); }
    x += g.adv + dx;
  }
  const text = fr.runs.map((r) => r.text).join("");
  return { pieces, adv: x, x0, x1, y0, y1, text };
};
const hangLeft = (t: string, base: Style) => ("“‘\"'«".includes(t[0]!) ? signs(t[0]!, base).adv * 0.85 : 0);
const hangRight = (t: string, base: Style) => { const c = t[t.length - 1]!; return ".,-–”’\"'".includes(c) ? signs(c, base).adv * (c === "-" || c === "." || c === "," ? 0.75 : 0.6) : 0; };

/** Breaks and places a text. All lines of a paragraph are chosen together, so that none is loose because the one before was greedy. */
const setText = (j: Job): SetOut => {
  const frags = parse(j.text, j.hyphens), sp = spaceOf(j.base), out: SetOut = { words: [], lines: [], bottom: 0, first: 0 };
  const M = frags.map((f) => measure(f, j.base)), H = frags.map((f) => measure(f, j.base, true));
  const inset = j.hang * j.base.size;
  const colW = (j.width - (j.columns - 1) * j.gutter) / j.columns;
  let y = 0, lineNo = 0;
  const paras: [number, number][] = [];
  frags.forEach((f, i) => { if (f.para) paras.push([i, i]); paras[paras.length - 1]![1] = i + 1; });
  const cap = capOf(j.base);
  paras.forEach(([p0, p1], pi) => {
    let dropLines = 0, dropIn = 0, from = p0, dropped = "";
    const first = { ...frags[p0]!, runs: frags[p0]!.runs.map((r) => ({ ...r })) };
    if (pi && j.air) y += j.air * j.row;
    if (j.drop > 1 && pi === 0) {
      dropLines = j.drop;
      const size = ((j.drop - 1) * j.lead + cap) / (cap / j.base.size), letter = first.runs[0]!.text[0]!;
      const st: Style = { ...j.base, size, cut: 1, slope: "roman", track: 0 }, g = signs(letter, st).signs[0]!;
      dropIn = g.x1 - g.x0 + j.base.size * 0.32;
      const rest = first.runs[0]!.text.slice(1), word0 = frags.map((f, i) => (f.word === first.word ? M[i]!.text : "")).join("");
      out.words.push({ key: norm(word0), full: word0, pieces: [{ text: letter, style: st, dx: 0, dy: 0 }], x: -g.x0, y: y + (j.drop - 1) * j.lead, adv: g.adv, x0: g.x0, x1: g.x1, y0: g.y0, y1: g.y1, cap: capOf(st), size, line: lineNo, drop: true, cont: false });
      if (rest) { dropped = letter; first.runs[0]!.text = rest; frags[p0] = first; M[p0] = measure(first, j.base); H[p0] = measure(first, j.base, true); } else from = p0 + 1;
    }
    const W = (n: number) => colW - inset - (n < dropLines ? dropIn : 0) - (n === 0 && pi > 0 && !j.air ? j.indent * j.base.size : 0);
    type Node = { cost: number; prev: number; pl: number; hy: boolean };
    const cap2 = Math.max(dropLines, 1), best: Map<number, Node>[] = Array.from({ length: p1 + 1 }, () => new Map());
    best[from]!.set(0, { cost: 0, prev: -1, pl: 0, hy: false });
    const just = j.set === "just";
    for (let a = from; a < p1; a++) for (const [ln, node] of best[a]!) {
      let nat = 0, spaces = 0;
      for (let b = a; b < p1; b++) {
        const f = frags[b]!, m = M[b]!;
        if (b > a) { if (f.br) break; if (f.before === "space" || f.before === "nbsp") { nat += sp; spaces++; } nat += m.adv; } else nat = m.adv - hangLeft(m.text, j.base);
        const next = b + 1 < p1 ? frags[b + 1]! : null;
        if (next && (next.before === "none" || next.before === "nbsp")) continue;
        const hy = next?.before === "hyphen" && !next.br, w = nat + (hy ? H[b]!.adv - m.adv : 0) - hangRight(hy ? "-" : m.text, j.base), room = W(ln) - w, last = !next || next.br;
        const r = spaces ? room / (spaces * sp) : room > 0 ? 3 : -3;
        let cost: number;
        if (room < -0.5 && (!just || r < -0.24)) { if (b > a) break; cost = 900; }
        else if (last) cost = (next?.br ? 0 : w < W(ln) * 0.28 ? 6 : 0) + (b === a && a > from ? 9 : 0);
        else cost = just ? Math.pow(Math.abs(r) / (r < 0 ? 0.24 : 0.55), 3) : Math.pow((room / W(ln)) * 4.2, 2);
        if (hy) cost += just ? 0.7 : 3; if (hy && node.hy) cost += 4;
        const to = Math.min(ln + 1, cap2), key = b + 1, total = node.cost + cost + 0.02, old = best[key]!.get(to);
        if (!old || total < old.cost) best[key]!.set(to, { cost: total, prev: a, pl: ln, hy });
      }
    }
    const cuts: number[] = []; let at = p1, lnKey = [...best[p1]!.entries()].sort((a, b) => a[1].cost - b[1].cost)[0]![0];
    while (at > from) { cuts.unshift(at); const n = best[at]!.get(lnKey)!; at = n.prev; lnKey = n.pl; }
    let a = from;
    cuts.forEach((b, n) => {
      const hy = b < p1 && frags[b]!.before === "hyphen" && !frags[b]!.br;
      // pieces of a word that stay on one line become one word again
      const items: { m: ReturnType<typeof measure>; sp: boolean; i: number }[] = [];
      for (let i = a; i < b; i++) {
        const f = frags[i]!, lastOne = i === b - 1;
        if (i > a && (f.before === "hyphen" || f.before === "dash")) {
          const prev = items[items.length - 1]!, joined: Frag = { ...frags[prev.i]!, runs: [...frags[prev.i]!.runs.map((r) => ({ ...r }))] };
          const base0 = (prev as { frag?: Frag }).frag ?? joined, l = base0.runs[base0.runs.length - 1]!, q = f.runs[0]!;
          const runs = l.italic === q.italic && l.bold === q.bold && l.caps === q.caps && l.sup === q.sup ? [...base0.runs.slice(0, -1), { ...l, text: l.text + q.text }, ...f.runs.slice(1)] : [...base0.runs, ...f.runs];
          const frag = { ...base0, runs };
          prev.m = measure(frag, j.base, lastOne && hy); (prev as { frag?: Frag }).frag = frag;
        } else items.push({ m: i === from && dropLines ? (lastOne && hy ? H[i]! : M[i]!) : lastOne && hy ? H[i]! : M[i]!, sp: i > a && f.before !== "none", i });
      }
      const w0 = W(n), hl = hangLeft(items[0]!.m.text, j.base), hr = hangRight(hy ? "-" : items[items.length - 1]!.m.text, j.base);
      const base = { ...j.base };
      let nat = -hl - hr + items.reduce((s, q) => s + q.m.adv + (q.sp ? sp : 0), 0), gap = sp, scale = 1;
      const spaces = items.filter((q) => q.sp).length, last = b === p1 || frags[b]!.br;
      const inkL = items[0]!.m.x0, inkR = items[items.length - 1]!.m;
      if (j.fitEach) { const ink = nat + hl + hr - inkL - (inkR.adv - inkR.x1); scale = j.width / ink; }
      const ratio = spaces ? (w0 - nat) / (spaces * sp) : 0;
      if (just && spaces && (!last || ratio < 0)) { gap = sp * (1 + ratio); nat = w0; }
      let x = (n < dropLines ? dropIn : 0) + inset + (n === 0 && pi > 0 && !j.air ? j.indent * j.base.size : 0) - hl;
      if (j.optical && j.set !== "center" && j.set !== "right") x -= hl ? 0 : inkL;
      if (j.set === "center") x = (colW - (nat + hl + hr)) / 2 + (hr - hl) / 2; if (j.set === "right") x = colW - nat - hl - (j.optical ? 0 : 0);
      if (j.fitEach) { y += lineNo ? Math.ceil((cap * scale + j.air * j.row) / j.row) * j.row : 0; x = -inkL * scale; }
      const gaps: number[] = [];
      items.forEach((q) => {
        if (q.sp) { gaps.push(x + gap / 2); x += gap * scale; }
        const m = scale === 1 ? q.m : measure((q as { frag?: Frag }).frag ?? frags[q.i]!, { ...base, size: base.size * scale });
        const word = frags[q.i]!.word, whole = frags.map((f, i) => (f.word === word ? M[i]!.text : "")).join("");
        const f0 = frags[q.i]!, full = dropped && word === frags[p0]!.word ? dropped + whole : whole;
        out.words.push({ key: norm(full), full, pieces: m.pieces, x, y, adv: m.adv, x0: m.x0, x1: m.x1, y0: m.y0, y1: m.y1, cap: cap * scale, size: base.size * scale, line: lineNo, cont: ((f0.before === "hyphen" || f0.before === "dash") && q.i === a) || (!!dropLines && q.i === p0 && from === p0) });
        x += m.adv;
      });
      out.lines.push({ n: lineNo, chars: items.reduce((s, q) => s + [...q.m.text].length + (q.sp ? 1 : 0), 0), ratio: just && !last ? ratio : 0, hyphen: hy, last, y, width: nat, want: w0, just, gaps, first: items[0]!.m.text });
      lineNo++; a = b;
      if (!j.fitEach) y += j.lead;
    });
    if (j.fitEach) y += j.lead;
  });
  out.bottom = y - j.lead;
  if (j.columns > 1) {
    const per = Math.ceil(lineNo / j.columns);
    for (const w of out.words) { const c = Math.floor(w.line / per); w.x += c * (colW + j.gutter); w.y -= c * per * j.lead; }
    for (const l of out.lines) { const c = Math.floor(l.n / per); l.y -= c * per * j.lead; l.gaps = l.gaps.map((g) => g + c * (colW + j.gutter)); }
    out.bottom = Math.max(...out.words.map((w) => w.y));
  }
  if (j.label !== undefined) { const m = measure(parse(j.label)[0]!, j.base); out.words.unshift({ key: norm(m.text), full: m.text, pieces: m.pieces, x: 0, y: 0, adv: m.adv, x0: m.x0, x1: m.x1, y0: m.y0, y1: m.y1, cap, size: j.base.size, line: 0 }); }
  return out;
};

type Dots = Place & { kind: "dots"; from: string; to?: string; dot: number; step: number; size: number; wait: number; lead: number };
type Simple = (Extract<Block, { kind: "head" | "para" | "rule" | "band" | "shape" }> | Dots) & { beside?: string; level?: string; /** rows under the last line of `level` */ below?: number; clear?: boolean };
/** Composite blocks become simple ones with ids "entry.word", "note.rule" ... */
const expand = (b: Block, spec: PageSpec, look: Look): Simple[] => {
  const P = { col: b.col, span: b.span, tone: b.tone, layer: b.layer, font: b.font, gone: b.gone };
  const col = b.col ?? 1, span = b.span ?? spec.cols - col + 1;
  switch (b.kind) {
    case "head": case "para": case "rule": case "band": case "shape": return [b];
    case "quote": {
      const size = b.size ?? 96;
      const { kind: _k, by, byGap, rules, id, row, gap, under, ...text } = b;
      return [
        ...(rules === false ? [] : [{ ...P, id: `${id}.over`, kind: "rule", row, gap, under, weight: 4 } as Simple]),
        { set: "left", cut: 0.8, size, lead: b.lead ?? Math.round((size * 1.12) / spec.row), ...text, id, kind: "para", ...(rules === false ? { row, gap, under } : { gap: 5 }) } as Simple,
        ...(by ? [{ ...P, id: `${id}.by`, kind: "para", text: by, size: Math.max(28, size * 0.34), set: "left", gap: byGap ?? 5, clear: true } as Simple] : []),
        ...(rules === false ? [] : [{ ...P, id: `${id}.below`, kind: "rule", gap: 5, weight: 4 } as Simple]),
      ];
    }
    case "note": {
      const { kind: _k, mark = "*", rule, id, row, gap, under, text, ...rest } = b;
      return [
        ...(rule === false ? [] : [{ ...P, id: `${id}.rule`, kind: "rule", row, gap, under, weight: 2, share: typeof rule === "number" ? rule : 0.3 } as Simple]),
        { size: 20, set: "left", hang: 0.72, ...rest, id, kind: "para", text, label: `^${mark}^`, ...(rule === false ? { row, gap, under } : { gap: 3 }) } as Simple,
      ];
    }
    case "margin": { const { kind: _k, ...rest } = b; return [{ size: 22, set: "left", italic: true, ...rest, kind: "para" } as Simple]; }
    case "entry": {
      const t = b.text ?? 40, id = b.id;
      const lab = b.labels ?? ["a", "b", "c", "d", "e"];
      return [
        { ...P, id: `${id}.word`, kind: "head", text: b.word, size: b.size ?? 200, fit: b.fit, row: b.row, gap: b.gap, under: b.under },
        ...(b.parts ? [{ ...P, id: `${id}.parts`, kind: "para", text: b.parts, size: t, set: "left", gap: 3, clear: true } as Simple] : []),
        ...(b.sound ? [{ ...P, id: `${id}.sound`, kind: "para", text: b.sound.replace(/ /g, "~"), size: t, set: "left", gap: 3, clear: !b.parts } as Simple] : []),
        ...(b.cls ? [{ ...P, id: `${id}.cls`, kind: "para", text: b.cls, italic: true, size: t, set: "left", gap: 3, clear: !b.parts && !b.sound } as Simple] : []),
        ...b.senses.map((s, i) => ({ ...P, id: `${id}.${lab[i]}`, kind: "para", text: s, label: b.senses.length > 1 ? `**${lab[i]}**` : undefined, hang: b.hang ?? (b.senses.length > 1 ? 1.3 : 0), size: t, lead: b.lead, set: "left", gap: 5, hyphens: b.hyphens, clear: !i && !b.parts && !b.sound && !b.cls } as Simple)),
        ...(b.example ? [{ ...P, id: `${id}.example`, kind: "para", text: b.example, italic: true, size: t, lead: b.lead, set: "left", gap: 5 } as Simple] : []),
      ];
    }
    case "list": {
      const size = b.size ?? 260, t = b.text ?? 44, unit = (spec.w - 2 * spec.margin + spec.gutter) / spec.cols;
      const wide = Math.max(...b.items.map((it) => signs(it.n, { font: b.font ?? look.font, size, wght: look.wght ?? 600, cut: 1, slope: "roman", track: look.tight ?? -0.022 }).adv));
      const num = b.num ?? Math.ceil((wide + size * 0.12) / unit);
      return b.items.flatMap((it, i) => [
        ...(b.rules ? [{ ...P, id: `${b.id}.rule${i + 1}`, kind: "rule", weight: 2, ...(i ? { gap: b.air ?? 8 } : { row: b.row, gap: b.gap, under: b.under }) } as Simple] : []),
        { ...P, tone: b.numTone ?? b.tone, span: num, id: `${b.id}.n${i + 1}`, kind: "head", text: it.n, size, ...(b.rules ? { gap: 5 } : i ? { gap: b.air ?? 8 } : { row: b.row, gap: b.gap, under: b.under }) } as Simple,
        { ...P, col: col + num, span: span - num, id: `${b.id}.t${i + 1}`, kind: "para", text: it.text, size: t, lead: b.lead, set: "left", level: `${b.id}.n${i + 1}` } as Simple,
      ]);
    }
    case "letter": {
      const size = b.size ?? 44, q = { ...P, size, lead: b.lead, set: "left" };
      return [
        { ...q, id: `${b.id}.dear`, kind: "para", text: b.dear, row: b.row, gap: b.gap, under: b.under } as Simple,
        { ...q, id: `${b.id}.text`, kind: "para", text: b.text, air: 3, gap: 6 } as Simple,
        ...(b.close ? [{ ...q, id: `${b.id}.close`, kind: "para", text: b.close, gap: 6 } as Simple] : []),
        ...(b.sign ? [{ ...P, id: `${b.id}.sign`, kind: "shape", d: b.sign, box: b.signBox ?? [100, 40], span: Math.min(span, 5), line: 2.4, gap: 3 } as Simple] : []),
      ];
    }
    case "index": {
      const size = b.size ?? 84, lead = b.lead ?? Math.round((size * 1.1) / spec.row), type = { ...P, size, lead, wght: b.wght ?? look.wght, italic: b.italic, cut: b.cut ?? 1, track: b.track ?? look.tight ?? -0.022 };
      return b.items.flatMap((it, i) => {
        const t = `${b.id}.t${i + 1}`, to = `${b.id}.to${i + 1}`;
        return [
          { ...type, id: t, kind: "head", text: it.t, ...(i ? { gap: b.air ?? 3 } : { row: b.row, gap: b.gap, under: b.under }) } as Simple,
          ...(it.to ? [{ ...type, tone: b.toTone ?? b.tone, id: to, kind: "head", align: "right", text: it.to, ...(it.toSize ? { size: it.toSize } : {}), level: t, below: (it.wait ?? 0) * lead } as Simple] : []),
          { ...P, tone: b.dotTone ?? b.tone, id: `${b.id}.dots${i + 1}`, kind: "dots", from: t, to: it.to ? to : undefined, size, dot: b.dot ?? 0.1, step: b.step ?? 0.36, wait: it.wait ?? 0, lead } as Simple,
        ];
      });
    }
    case "folio": {
      const size = b.size ?? 24, one = (id: string, text: string | undefined, set: Set, first: boolean) => (text ? [{ ...P, id: `${b.id}.${id}`, kind: "para", text, caps: true, track: 0.04, size, set, ...(first ? { row: b.row, gap: b.gap, under: b.under } : { level: `${b.id}.${b.left ? "l" : "m"}` }) } as Simple] : []);
      return [...one("l", b.left, "left", true), ...one("m", b.mid, "center", !b.left), ...one("r", b.right, "right", !b.left && !b.mid)];
    }
  }
};

export type Override = Record<string, { text?: string; col?: number; row?: number; span?: number; k?: number; tone?: Tone; gone?: boolean; without?: string[]; hang?: number; size?: number }>;
export const layoutPage = (spec: PageSpec, look: Look, blocks: Block[], over: Override = {}): Laid => {
  const u = spec.row, cw = (spec.w - 2 * spec.margin - (spec.cols - 1) * spec.gutter) / spec.cols;
  const laid: Laid = { words: [], forms: [], boxes: {}, lines: [], order: [], layers: {} };
  const base: Record<string, number> = {}, end: Record<string, number> = {};
  let prev = "";
  const seen = new Set<string>();
  for (const b of blocks) { if (!b.id) throw new Error(`a ${b.kind} block has no id`); if (seen.has(b.id)) throw new Error(`two blocks are called "${b.id}"`); seen.add(b.id); }
  const all = blocks.flatMap((b) => { const o = over[b.id]; return expand(o ? ({ ...b, ...o } as Block) : b, spec, look).map((s) => (o || !over[s.id] ? s : { ...s, ...over[s.id] })) as Simple[]; });
  const names = new Set(all.map((s) => s.id));
  for (const id of Object.keys(over)) if (!names.has(id) && !seen.has(id)) throw new Error(`there is no block "${id}" to change; there are ${[...names].join(", ")}`);
  const need = (id: string, who: string) => { const y = end[id] ?? end[Object.keys(end).filter((q) => q.startsWith(id + ".")).pop() ?? ""]; if (y === undefined) throw new Error(`"${who}" refers to "${id}", which is not laid out before it`); return y; };
  const put = (b: Simple) => {
    const col = b.col ?? 1, span = b.span ?? spec.cols - col + 1, k = b.k ?? 1;
    if (col < 1 || span <= 0 || col + span - 1 > spec.cols + 1e-6) throw new Error(`"${b.id}" does not fit the grid: col ${col}, span ${span}, the page has ${spec.cols}`);
    const x = spec.margin + (col - 1) * (cw + spec.gutter), W = span * cw + (span - 1) * spec.gutter;
    const before = b.under ?? prev, flow = b.under ? need(b.under, b.id) : prev ? (b.clear ? Math.max(end[prev]!, ...laid.words.filter((w) => w.block === before).map((w) => w.y + w.y1 * w.k)) : end[prev]!) : 0;
    const top = b.row !== undefined ? b.row * u : flow + (b.gap ?? 4) * u;
    if (b.layer) laid.layers[b.id] = b.layer;
    laid.order.push(b.id);
    const form = (f: Omit<Form, "block" | "tone">, tone: Tone) => { laid.forms.push({ block: b.id, tone: b.tone ?? tone, ...f }); laid.boxes[b.id] = { x0: f.x, y0: f.y, x1: f.x + f.w, y1: f.y + f.h }; };
    if (b.kind === "rule") { const wt = b.weight ?? 3; form({ kind: "rule", x: b.bleed ? -spec.w : x, y: Math.round(top / u) * u - wt / 2, w: b.bleed ? 3 * spec.w : W * (b.share ?? 1), h: wt }, "ink"); end[b.id] = Math.round(top / u) * u; prev = b.id; return; }
    if (b.kind === "shape") { const s = W / b.box[0]; form({ kind: "shape", x, y: top, w: W, h: b.box[1] * s, d: b.d, s, line: b.line }, "ink"); end[b.id] = Math.ceil((top + b.box[1] * s) / u) * u; prev = b.id; return; }
    if (b.kind === "band") return;
    if (b.kind === "dots") {
      // all dots of a column stand on one lattice, flush with both edges, so that they lie under each other
      const of = (id: string) => laid.words.filter((w) => w.block === id), d = b.dot * b.size, R = x + W, step = (W - d) / Math.round((W - d) / (b.step * b.size));
      const A = of(b.from), y = Math.max(...A.map((w) => w.y)), a = Math.max(...A.filter((w) => w.y === y).map((w) => w.x + w.x1 * w.k)) + b.size * 0.2;
      const B = b.to ? of(b.to) : [], y1 = B.length ? Math.min(...B.map((w) => w.y)) : y + b.wait * b.lead * u, e = B.length ? Math.min(...B.filter((w) => w.y === y1).map((w) => w.x + w.x0 * w.k)) - b.size * 0.2 : R;
      const runs: { x0: number; x1: number; y: number }[] = [];
      for (let q = y, first = true; q <= y1 + 0.5; q += b.lead * u, first = false) {
        const from = first ? a : x, to = q + 0.5 >= y1 ? e : R;
        const n1 = Math.ceil((R - to) / step - 0.01), n0 = Math.floor((R - d - from) / step);
        if (n0 >= n1) runs.push({ x0: R - d / 2 - n0 * step, x1: R - d / 2 - n1 * step, y: q - d / 2 });
      }
      if (!runs.length) throw new Error(`"${b.from}": there is no room for dots between the entry and its place; smaller size or shorter words`);
      const bx0 = Math.min(...runs.map((r) => r.x0)) - d / 2, bx1 = Math.max(...runs.map((r) => r.x1)) + d / 2;
      form({ kind: "dots", x: bx0, y: runs[0]!.y - d / 2, w: bx1 - bx0, h: runs[runs.length - 1]!.y - runs[0]!.y + d, step, line: d, runs }, "ink");
      end[b.id] = end[b.to ?? b.from]!; prev = b.to ?? b.from; return;
    }
    const head = b.kind === "head";
    let size = head && b.fit === "each" ? 40 /* small, so that no line breaks before it is fitted */ : b.size ?? (head ? 180 : 44);
    const mk = (s: number): Style => ({ font: b.font ?? look.font, size: s, wght: b.wght ?? (head ? look.wght ?? 600 : Math.min(look.wght ?? 460, 480)), cut: b.cut ?? (head ? 1 : 0), slope: b.caps ? "caps" : b.italic ? "italic" : "roman", track: b.track ?? (head ? look.tight ?? -0.022 : b.caps ? 0.05 : 0), pairs: b.pairs });
    const job = (s: number, W2: number): Job => ({ text: b.text, base: mk(s), width: W2, lead: (b.lead ?? Math.max(1, Math.round((s * (head ? 1.0 : 1.36)) / u))) * u, set: head ? b.align ?? "left" : (b as Para).set ?? "just", indent: head ? 0 : (b as Para).indent ?? 1.2, air: head ? (b.fit === "each" ? b.lead ?? 3 : 0) : (b as Para).air ?? 0, hyphens: (b as Para).hyphens, drop: (b as Para).drop ?? 0, optical: head, label: (b as Para).label, hang: (b as Para).hang ?? ((b as Para).label !== undefined ? 1.2 : 0), columns: (b as Para).columns ?? 1, gutter: spec.gutter * 1.6, fitEach: head && b.fit === "each", row: u, tightHead: head });
    if (head && b.fit === true) { const t = setText(job(100, 1e6)); const w = Math.max(...t.lines.map((l) => { const q = t.words.filter((v) => v.line === l.n); return Math.max(...q.map((v) => v.x + v.x1)) - Math.min(...q.map((v) => v.x + v.x0)); })); size = (100 * W) / w; }
    const t = setText(job(size, head && b.fit === true ? 1e6 : W));
    if (head && b.fit === true && (b.align === "center" || b.align === "right")) { const s2 = setText({ ...job(size, W * 1.02) }); t.words = s2.words.map((w) => ({ ...w, x: w.x - W * (b.align === "center" ? 0.01 : 0.02) })); }
    const cap = (t.words.find((w) => !(w as { drop?: boolean }).drop)?.cap ?? 0) * k;
    let y0: number;
    const besideOf = b.beside, level = b.level;
    if (besideOf) { const hit = findIn(laid, besideOf); y0 = laid.words.find((w) => w.uid === hit[0])!.y; }
    else if (level) y0 = b.below === undefined ? base[level]! : Math.max(...laid.words.filter((w) => w.block === level).map((w) => w.y)) + b.below * u;
    else y0 = Math.ceil((top + cap - 0.5) / u) * u;
    base[b.id] = y0;
    const box: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    const skip = new Set<number>();
    for (const phrase of (b as Head | Para).without ?? []) { const want = phrase.split(/[ ~]+/).map(norm), n0 = skip.size; t.words.forEach((_, i) => { if (want.every((q, j) => t.words[i + j]?.key === q)) want.forEach((_q, j) => skip.add(i + j)); }); if (skip.size === n0) throw new Error(`"${b.id}", without: the words "${phrase}" do not stand in it`); }
    t.words.forEach((w, n) => {
      if (skip.has(n)) return;
      const q: Word = { ...w, uid: `${b.id}#${n}`, block: b.id, n, k, x: x + w.x * k, y: y0 + w.y * k, tone: (w as { drop?: boolean }).drop ? (b as Para).dropTone ?? b.tone ?? "ink" : b.tone ?? "ink" };
      laid.words.push(q);
      box.x0 = Math.min(box.x0, q.x + q.x0 * k); box.x1 = Math.max(box.x1, q.x + q.x1 * k); box.y0 = Math.min(box.y0, q.y - q.cap * k); box.y1 = Math.max(box.y1, q.y);
    });
    if (b.upside) for (const w of laid.words) if (w.block === b.id) { w.upside = true; w.x = box.x0 + box.x1 - w.x; w.y = box.y0 + box.y1 - w.y; }
    for (const l of t.lines) laid.lines.push({ ...l, block: b.id, y: y0 + l.y * k, gaps: l.gaps.map((g) => x + g * k), body: !head });
    laid.boxes[b.id] = box;
    const e = Math.max(y0 + Math.ceil(t.bottom * k / u) * u, level ? end[level]! : 0);
    end[b.id] = e;
    if (!besideOf) prev = b.id;
  };
  const late = all.filter((b) => b.beside), gone = new Set(all.filter((b) => b.gone).map((b) => b.id));
  for (const b of all) if (!b.beside && !gone.has(b.id)) put(b);
  for (const b of late) if (!gone.has(b.id)) put(b);
  for (const b of [...all].reverse()) if (b.kind === "band" && !gone.has(b.id)) {
    const boxes = (b.around ?? []).map((id) => boxOf(laid, id)), pad = (b.pad ?? 6) * u;
    if (!boxes.length && (b.row === undefined || !b.rows)) throw new Error(`the band "${b.id}" needs around: ["id"] or row and rows`);
    const y0 = boxes.length ? Math.floor((Math.min(...boxes.map((q) => q.y0)) - pad) / u) * u : b.row! * u, y1 = b.rows ? y0 + b.rows * u : Math.ceil((Math.max(...boxes.map((q) => q.y1)) + pad) / u) * u;
    const col = b.col ?? 1, span = b.span ?? spec.cols - col + 1, x = spec.margin + (col - 1) * (cw + spec.gutter), W = span * cw + (span - 1) * spec.gutter;
    laid.forms.unshift({ block: b.id, kind: "band", tone: b.tone ?? "accent", x: b.bleed ? -3 * spec.w : x - spec.gutter, y: y0, w: b.bleed ? 7 * spec.w : W + 2 * spec.gutter, h: y1 - y0, up: b.grow === "up", turns: b.turns });
    laid.boxes[b.id] = { x0: x, x1: x + W, y0, y1 };
  }
  return laid;
};

const family = (laid: Laid, id: string) => laid.order.filter((q) => q === id || q.startsWith(id + "."));
export const boxOf = (laid: Laid, id: string): Box => {
  const own = laid.boxes[id]; if (own) return own;
  const boxes = family(laid, id).map((q) => laid.boxes[q]!);
  if (!boxes.length) throw new Error(`there is no block "${id}"; there are ${laid.order.join(", ")}`);
  return { x0: Math.min(...boxes.map((b) => b.x0)), y0: Math.min(...boxes.map((b) => b.y0)), x1: Math.max(...boxes.map((b) => b.x1)), y1: Math.max(...boxes.map((b) => b.y1)) };
};
/** "body" every word of a block (or of "entry.*"), "body/only matter" the first place with these words, "body/words#2" the second. Returns word ids. */
export const findIn = (laid: Laid, sel: string): string[] => {
  const cut = sel.indexOf("/"), id = cut < 0 ? sel : sel.slice(0, cut), ids = new Set(family(laid, id));
  if (!ids.size && !laid.boxes[id]) throw new Error(`"${sel}": there is no block "${id}" at this frame (a block with gone: true comes with a move; an act on it starts at that move or later); there are ${laid.order.join(", ")}`);
  const words = laid.words.filter((w) => ids.has(w.block));
  if (cut < 0) return words.map((w) => w.uid);
  let phrase = sel.slice(cut + 1), nth = 1;
  const m = /^(.+)#(\d+)$/.exec(phrase); if (m) { phrase = m[1]!; nth = Number(m[2]); }
  const want = phrase.split(/[ ~]+/).filter(Boolean).map(norm);
  for (let i = 0; i < words.length; i++) {
    if (words[i]!.cont) continue;
    let k = i; const hit: string[] = [];
    let ok = true;
    for (const w of want) { while (words[k]?.cont) { hit.push(words[k]!.uid); k++; } if (words[k]?.key === "*" && w !== "*") k++; if (words[k]?.key !== w) { ok = false; break; } hit.push(words[k]!.uid); k++; }
    if (ok) { while (words[k]?.cont) { hit.push(words[k]!.uid); k++; } if (--nth === 0) return hit; }
  }
  throw new Error(`"${sel}": these words do not stand in "${id}". It reads: ${words.filter((w) => !w.cont).map((w) => w.full).join(" ").slice(0, 160)}`);
};
export { xOf };
