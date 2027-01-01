import { FACES } from "./faces";

/** Sets running text as outlines: kerning, ligatures, best line breaks, justified columns, tabs with leaders, hanging marks. Same numbers in the browser and in the check. */
export type Glyph = [adv: number, d: string, area: number, x0: number, y0: number, x1: number, y1: number];
export type Face = { name: string; upm: number; space: number; xh: number; cap: number; asc: number; desc: number; glyphs: Record<string, Glyph>; lig: Record<string, Glyph>; kern: Record<string, number> };
export type FaceName = keyof typeof FACES;
export const face = (name: string): Face => {
  const f = (FACES as unknown as Record<string, Face>)[name];
  if (!f) throw new Error(`there is no face "${name}". Faces: ${Object.keys(FACES).join(" ")}`);
  return f;
};
const cut = (name: string, c: string) => (c && `${name}${c}` in FACES ? `${name}${c}` : name);

export type Block = {
  /** [word] is the slot, {name:words} another phrase with a name, *italic*, **bold**, ~ a space that does not break, \n a new line, \t pushes the rest to the right edge. */
  text?: string; face?: FaceName;
  /** x height as a multiple of the marked word's. */ size?: number;
  /** px on the screen. */ width?: number; x?: number;
  align?: "l" | "c" | "r" | "j";
  /** line step in type sizes. */ leading?: number;
  /** space above in line steps of this block. */ gap?: number;
  /** first line, px. */ indent?: number; /** letter spacing in thousandths. */ track?: number;
  /** hanging mark before each line of the text that begins after \n. */ list?: "dash" | "dot" | "ring" | "box";
  /** a line instead of text, px thick. */ rule?: number; /** what fills a tab. */ leader?: "." | "";
  ink?: string; /** same height as the block before it: a second column. */ beside?: boolean;
};
export type Page = Omit<Block, "x" | "gap" | "rule" | "beside"> & { blocks?: Block[]; paper?: string; /** 0 to 1: where in the line the marked word should fall; the column is made up to a sixth wider or narrower for it. 0.5 if not said, false keeps the width. */ place?: number | false; /** px kept free before the marked word, for a mark with lead. */ before?: number; /** colour of this page's marker. */ mark?: string };
export type G = { d: string; x: number; area: number; w: number };
/** A run of letters without a break or a change of name. x is its left edge, y its base line; px about the marked word's middle and base line. */
export type Piece = { text: string; name?: string; x: number; y: number; w: number; x0: number; x1: number; k: number; px: number; xh: number; asc: number; desc: number; ink?: string; line: number; block: number; glyphs: G[]; face: string };
export type Shape = { x: number; y: number; w: number; h: number; ring?: boolean; ink?: string };
export type Set = { pieces: Piece[]; shapes: Shape[]; lines: number; loose: number; /** tabs whose two sides touch. */ tight: string[]; box: [number, number, number, number]; column: [number, number]; missing: string[] };

type Char = { c: string; cut: string; name?: string };
/** Straight quotes become printed ones, three dots one sign, a hyphen between spaces a dash. */
export const print = (s: string) => s.replace(/\.\.\./g, "…").replace(/ - /g, " – ").replace(/(^|[\s([{:—–*“])"/g, "$1“").replace(/"/g, "”").replace(/(^|[\s([{:—–*“])'/g, "$1‘").replace(/'/g, "’");
const parse = (raw: string): Char[] => {
  const text = print(raw);
  const out: Char[] = []; let it = false, bo = false, name: string | undefined;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === "[") { if (name) throw new Error(`a mark inside a mark: "${text.slice(i, i + 24)}"`); name = "@"; continue; }
    if (c === "{") { const e = text.indexOf(":", i); if (e < 0) throw new Error(`"{" needs a name: {name:words}, in "${text.slice(i, i + 24)}"`); name = text.slice(i + 1, e); i = e; continue; }
    if (c === "]" || c === "}") { if (!name) throw new Error(`"${c}" closes nothing in "${text.slice(Math.max(0, i - 24), i + 1)}"`); name = undefined; continue; }
    if (c === "*") { if (text[i + 1] === "*") { bo = !bo; i++; } else it = !it; continue; }
    out.push({ c, cut: bo ? "-bold" : it ? "-italic" : "", name });
  }
  if (name) throw new Error(`the mark "${name}" is not closed in "${text.slice(0, 40)}"`);
  return out;
};
type Word = { pieces: { text: string; name?: string; x: number; w: number; glyphs: G[]; face: Face; ink0: number; ink1: number }[]; w: number; glue: boolean; space: number; joined?: string };
const words = (chars: Char[], base: string, k: (f: Face) => number, track: number, miss: string[], before = 0): Word[] => {
  const list: Word[] = []; let w: Word = { pieces: [], w: 0, glue: true, space: 0 }, prev: { c: string; f: Face } | null = null, held: string | undefined;
  const flush = () => { if (w.pieces.length) list.push(w); };
  for (let i = 0; i < chars.length; i++) {
    const { c, cut: q, name } = chars[i]!, f = face(cut(base, q)), s = k(f);
    if (c === " ") { flush(); w = { pieces: [], w: 0, glue: true, space: f.space * s + track, ...(name ? { joined: name } : {}) }; prev = null; continue; }
    if (c === "~") { const last = w.pieces[w.pieces.length - 1]; if (last) { w.w += f.space * s + track; prev = null; held = "~"; } continue; }
    let g: Glyph | undefined, t = c;
    if (!track) for (const n of [3, 2]) { const u = chars.slice(i, i + n); if (u.length === n && u.every((v) => v.cut === q && v.name === name)) { const j = u.map((v) => v.c).join(""); if (f.lig[j]) { g = f.lig[j]; t = j; i += n - 1; break; } } }
    g ??= f.glyphs[c];
    if (!g) { miss.push(c); g = f.glyphs["?"]!; }
    if (prev && prev.f === f) w.w += (f.kern[prev.c + c] ?? 0) * s;
    if (before && name === "@") { w.w += before; before = 0; }
    let p = w.pieces[w.pieces.length - 1];
    if (!p || p.name !== name || p.face !== f || held) { p = { text: "", name, x: w.w, w: 0, glyphs: [], face: f, ink0: 1e9, ink1: -1e9 }; w.pieces.push(p); held = undefined; }
    const x = w.w - p.x;
    p.glyphs.push({ d: g[1], x, area: g[2] * s * s, w: g[0] * s }); p.text += t;
    p.ink0 = Math.min(p.ink0, x + g[3] * s); p.ink1 = Math.max(p.ink1, x + g[5] * s);
    w.w += g[0] * s + track; p.w = w.w - p.x; prev = { c: t[t.length - 1]!, f };
    if ((c === "-" || c === "–" || c === "—") && chars[i + 1] && chars[i + 1]!.c !== " " && w.pieces.length && w.w > 4 * g[0] * s) { flush(); w = { pieces: [], w: 0, glue: true, space: 0 }; prev = null; }
  }
  flush();
  return list;
};
/** Breaks with the least sum of squared gaps, as a good compositor would. */
const breaks = (ws: Word[], width: number, indent: number): Word[][] => {
  const n = ws.length, cost = new Array<number>(n + 1).fill(Infinity), from = new Array<number>(n + 1).fill(0); cost[0] = 0;
  for (let j = 1; j <= n; j++) {
    let w = 0;
    for (let i = j - 1; i >= 0; i--) {
      w += ws[i]!.w + (i < j - 1 ? ws[i + 1]!.space : 0);
      const room = width - (i === 0 ? indent : 0) - w;
      if (room < 0 && i < j - 1) break;
      const last = j === n, c = cost[i]! + (room < 0 ? 1e6 : last ? (j - i === 1 && n > 4 ? 0.3 : 0) : (room / width) ** 2 * (1 + (room / width) * 4));
      if (c < cost[j]!) { cost[j] = c; from[j] = i; }
    }
  }
  const out: Word[][] = []; for (let j = n; j > 0; j = from[j]!) out.unshift(ws.slice(from[j]!, j));
  return out;
};
const LIST = { dash: 1.1, dot: 0.9, ring: 1.3, box: 1.4 };

export const setPage = (page: Page, look: { face: string }, xh: number, width0?: number): Set => {
  const blocks: Block[] = page.blocks ?? [{}], pieces: Piece[] = [], shapes: Shape[] = [], missing: string[] = [], tight: string[] = [];
  let y = 0, top = 0, line = 0, loose = 0;
  const axis = Math.max(...blocks.filter((q) => (q.align ?? page.align) === "c").map((q) => (q.width ?? page.width ?? 1200) * (width0 ?? 1)));   // centred blocks of different width share one middle
  blocks.forEach((raw, bi) => {
    const b = { ...page, ...raw } as Block & Page, base = raw.face ?? page.face ?? look.face, F = face(base), px = ((raw.size ?? page.size ?? 1) * xh * F.upm) / F.xh, step = px * (b.leading ?? 1.3);
    const W = (raw.width ?? page.width ?? 1200) * (width0 ?? 1), X = raw.x ?? (b.align === "c" ? (axis - W) / 2 : 0), track = ((b.track ?? 0) / 1000) * px;
    if (raw.beside) y = top; else top = y;
    y += step * (raw.gap ?? 0);
    if (raw.rule) { shapes.push({ x: X, y: y + step * 0.5, w: raw.width ?? W, h: raw.rule, ink: raw.ink }); y += step; return; }
    const text = raw.text ?? page.text; if (text === undefined) throw new Error("a block needs text or rule");
    const hang = b.list ? LIST[b.list] * px * 0.62 : 0;
    const k = (f: Face) => px / f.upm;
    const place = (row: Word[], x: number, stretch: number) => { for (const [i, w] of row.entries()) { if (i) x += w.space + stretch; for (const p of w.pieces) pieces.push({ text: p.text, name: p.name, x: x + p.x, y, w: p.w, x0: x + p.x + p.ink0, x1: x + p.x + p.ink1, k: k(p.face), px, xh: p.face.xh * k(p.face), asc: p.face.asc * k(p.face), desc: p.face.desc * k(p.face), ink: raw.ink ?? page.ink, line, block: bi, glyphs: p.glyphs, face: p.face.name }); x += w.w; } return x; };
    const sum = (row: Word[]) => row.reduce((s, w, i) => s + w.w + (i ? w.space : 0), 0) - (track && row.length ? track : 0);
    // marks may run over a line break: parse the whole, then part it
    const all = parse(text), paras: Char[][] = [[]];
    for (const c of all) if (c.c === "\n") paras.push([]); else paras[paras.length - 1]!.push(c);
    for (const para of paras) {
      if (!para.length) { y += step * 0.55; continue; }
      const tab = para.findIndex((c) => c.c === "\t");
      if (b.list) { const h = px * 0.075, m = y + step - 0.5 * F.xh * k(F); if (b.list === "dash") shapes.push({ x: X, y: m - h / 2, w: px * 0.36, h, ink: raw.ink }); else if (b.list === "dot") shapes.push({ x: X, y: m - px * 0.075, w: px * 0.15, h: px * 0.15, ring: false, ink: raw.ink }); else shapes.push({ x: X, y: m - px * 0.19, w: px * 0.38, h: px * 0.38, ring: true, ink: raw.ink }); }
      if (tab >= 0) {
        y += step; const l = words(para.slice(0, tab), base, k, track, missing), r = words(para.slice(tab + 1), base, k, track, missing), rx = X + W - sum(r), end = place(l, X + hang, 0); if (end > rx - 0.5 * F.space * k(F)) tight.push(para.map((c) => c.c).join("").replace("\t", " | "));
        if ((b.leader ?? ".") === ".") { const dot = words([...". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . ."].map((c) => ({ c, cut: "" })), base, k, 0, missing), one = F.space * k(F) + dot[0]!.w; let n = Math.floor((rx - end - 1.2 * F.space * k(F)) / one); n = Math.max(0, Math.min(n, dot.length)); if (n) place(dot.slice(0, n), rx - n * one, 0); }
        place(r, rx, 0); line++; continue;
      }
      const ws = words(para, base, k, track, missing, page.before), rows = breaks(ws, W - hang, raw.indent ?? 0);
      rows.forEach((row, ri) => {
        y += step; const ind = ri === 0 ? raw.indent ?? 0 : 0, free = W - hang - ind - sum(row), al = b.align ?? "l", last = ri === rows.length - 1, st = al === "j" && !last && row.length > 1 ? free / (row.length - 1) : 0;
        loose = Math.max(loose, st / (F.space * k(F)));
        place(row, X + hang + ind + (al === "c" ? free / 2 : al === "r" ? free : 0), st); line++;
      });
    }
  });
  const a = pieces.filter((p) => p.name === "@");
  if (!a.length) throw new Error("a page needs its [marked word]");
  if (a.some((p) => p.line !== a[0]!.line)) throw new Error(`the marked word "${a.map((p) => p.text).join(" ")}" breaks over two lines: set ~ for its spaces or change the width`);
  // the whole page is brought to the slot by the real outline of the word
  const ax0 = Math.min(...a.map((p) => p.x0)), ax1 = Math.max(...a.map((p) => p.x1)), ay = a[0]!.y, s = xh / a[0]!.xh, cx = (ax0 + ax1) / 2;
  const q = (p: Piece): Piece => ({ ...p, x: (p.x - cx) * s, y: (p.y - ay) * s, w: p.w * s, x0: (p.x0 - cx) * s, x1: (p.x1 - cx) * s, k: p.k * s, px: p.px * s, xh: p.xh * s, asc: p.asc * s, desc: p.desc * s, glyphs: s === 1 ? p.glyphs : p.glyphs.map((g) => ({ d: g.d, x: g.x * s, area: g.area * s * s, w: g.w * s })) });
  const ps = pieces.map(q), sh = shapes.map((r) => ({ ...r, x: (r.x - cx) * s, y: (r.y - ay) * s, w: r.w * s, h: r.h * (r.ring === undefined ? 1 : s) }));
  const col = ps.filter((p) => p.block === a[0]!.block), c0 = Math.min(...col.map((p) => p.x0)), c1 = Math.max(...col.map((p) => p.x1));
  return { pieces: ps, shapes: sh, lines: line, loose, tight, missing: [...new Set(missing)], column: [c0, c1], box: [Math.min(...ps.map((p) => p.x0)), Math.min(...ps.map((p) => p.y - p.asc)), Math.max(...ps.map((p) => p.x1)), Math.max(...ps.map((p) => p.y + p.desc))] };
};
type Set0 = Set;
const store = new Map<string, Set0>();
export const settle = (page: Page, look: { face: string }, xh: number): Set => {
  const key = JSON.stringify([page, look.face, xh]); let s = store.get(key); if (s) return s;
  const place = page.place === false ? 0.5 : page.place ?? 0.5;
  if (page.place === false || (page.align ?? "l") === "c" || (page.blocks ?? []).some((b) => b.align === "c" && b.text?.includes("[")) || [page.text, ...(page.blocks ?? []).map((b) => b.text)].some((v) => v?.includes("\t"))) s = setPage(page, look, xh);
  else { let best = Infinity; for (let i = 0; i <= 48; i++) { const w = 1 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.007; let t: Set; try { t = setPage(page, look, xh, w); } catch { continue; } const at = -t.column[0] / (t.column[1] - t.column[0]), c = Math.abs(at - place) + Math.abs(w - 1) * 0.3; if (c < best) { best = c; s = t; } } s ??= setPage(page, look, xh); }
  store.set(key, s); return s;
};
/** Width in px of a text set in a face with a given x height. */
export const widthOf = (text: string, name: FaceName, xh: number) => { const s = setPage({ text: `[${text.replace(/ /g, "~")}]`, face: name, width: 9999 }, { face: name }, xh), a = s.pieces; return Math.max(...a.map((p) => p.x1)) - Math.min(...a.map((p) => p.x0)); };
/** x height at which a text is so many px wide. */
export const fit = (text: string, width: number, name: FaceName) => (100 * width) / widthOf(text, name, 100);

/** Room in px that a word needs before another one, its space included: room("not", "late", "newsreader", 62). */
export const room = (word: string, before: string, name: FaceName, xh: number) => widthOf(`${word} ${before}`, name, xh) - widthOf(before, name, xh);
