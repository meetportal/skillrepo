import { CURVES, chance, clamp, glide, hand, mix, tint, type Curve } from "./ease";
import { band, bend, inFlat, type Glass } from "./optics";
import { circle, corners, layout, makeForm, type Form, type Style } from "./type";

export type Shape = "round" | "long" | "soft" | "drop";
export type Small = "dot" | "ring" | "square" | "dash" | "plus" | "letter" | "slash" | "open";
type When = { at: number; len?: number; /** frames from row to row */ step?: number; order?: "down" | "up" | "mixed" };
export type Slide = When & { /** slide each row until this word of it stands at x; rows without it stay */ word?: string; x?: number; align?: "c" | "l" | "r"; /** back to where the row was set */ home?: boolean; /** first and last row, from 0 */ rows?: [number, number]; /** [3, 0]: every third row, beginning with the first */ every?: [number, number]; curve?: Curve };
export type Block = {
  id: string; x: number; y: number; size: number;
  rows?: string[]; text?: string; fill?: string[]; grid?: { cols: number; rows: number; step: number; rise?: number; form: Small; odd?: [number, number]; oddForm?: Small };
  /** width of a paragraph or of a field */ w?: number; /** height of a field */ h?: number;
  lead?: number; gap?: number; align?: "l" | "c" | "r" | "justify"; wght?: number; track?: number; face?: string; pairs?: Record<string, number>;
  /** "ink", "faint", "accent" or a colour */ ink?: string; seed?: number;
  /** rows appear or go, one after another */ in?: When; out?: When;
  slide?: Slide[]; move?: { at: number; len?: number; dx?: number; dy?: number; curve?: Curve }[];
  /** the block turns paler (share from 0 to 1 of the way to the paper), except for some words */ dim?: { at: number; len?: number; to: number; but?: string; only?: "lens" | "page" }[];
  /** not checked: may run off the frame, is not there to be read */ set?: boolean;
};
export type How = "glide" | "over" | "drift" | "read" | "fall" | "even" | "soft" | "cut";
type Target = { on?: string; x?: number; y?: number; /** px of the page beside that point */ dx?: number; dy?: number; size?: number | [number, number] | "frame"; form?: Shape; strength?: number | "fit"; /** share of the flat middle the word may take with "fit" */ fill?: number; flat?: number; rim?: number; turn?: number; mirror?: number; lift?: number; shade?: number; /** px that the glass stays away from the sides of the frame when it goes to a word near the edge; the picture in it still has the word in the middle. Default 40, false to let it run off */ inside?: number | false };
export type Move = Target & { at: number; len?: number; how?: How; /** bends the way: 0.2 a fifth of its length to the side */ bow?: number; /** px on screen that "over" goes too far */ past?: number; /** another page in the lens, opens from its middle */ layer?: string };
export type LensSpec = Target & { id: string; at: number; out?: number; layer?: string; /** begins as a copy of this lens */ from?: string; moves?: Move[] };
export type WordLook = { on: string; /** every place where it stands */ all?: boolean; page?: string; at?: number; len?: number; out?: number; ink?: string; only?: "lens" | "page"; line?: "under" | "through" };
export type Film = {
  id: string; frames: number;
  look: { paper: string; ink: string; faint: string; accent: string; /** paper as seen in the lens */ glass: string; rim?: string; shadow?: string; face?: string; wght?: number; /** colour fringe at the rim, 0 to 1 */ fringe?: number };
  /** the page that lies on the table is "main" */ pages: Record<string, Block[]>;
  lenses: LensSpec[]; words?: WordLook[];
  camera?: { at: number; len?: number; v?: [number, number, number]; on?: string; zoom?: number; /** the picture is now what this lens showed */ through?: string; curve?: Curve }[];
  ground?: { at: number; len?: number; paper: string; glass?: string }[];
  /** frame at which the last information has arrived */ rest_from: number; /** texts that the voice says while they stand: 9 frames are enough */ spoken?: string[]; /** level of the glass on paper, false for none */ slide?: number | false; bed?: unknown[]; sounds?: { f: number; s: string; [k: string]: unknown }[]; [k: string]: unknown;
};

export type Piece = Form & { px: number; ch?: string; i?: number };
export type Word = { say: string; n: number; x0: number; x1: number; pieces: Piece[] };
export type Row = { block: Block; n: number; of: number; x: number; y: number; words: Word[]; size: number; cap: number; xh: number; text: string };

const FORMS: Record<Small, (r: number) => Form> = {
  dot: (r) => makeForm("dot" + r, [circle(0, 0, r)]),
  ring: (r) => makeForm("ring" + r, [circle(0, 0, r), circle(0, 0, r * 0.62, true)]),
  open: (r) => makeForm("open" + r, [corners([[-r, -r], [r, -r], [r, r], [-r, r]]), corners([[-r * 0.66, -r * 0.66], [-r * 0.66, r * 0.66], [r * 0.66, r * 0.66], [r * 0.66, -r * 0.66]])]),
  square: (r) => makeForm("sq" + r, [corners([[-r, -r], [r, -r], [r, r], [-r, r]])]),
  dash: (r) => makeForm("dash" + r, [corners([[-r, -r * 0.2], [r, -r * 0.2], [r, r * 0.2], [-r, r * 0.2]])]),
  slash: (r) => makeForm("sl" + r, [corners([[r * 0.35, -r], [r * 0.75, -r], [-r * 0.35, r], [-r * 0.75, r]])]),
  plus: (r) => { const a = r * 0.2; return makeForm("plus" + r, [corners([[-a, -r], [a, -r], [a, -a], [r, -a], [r, a], [a, a], [a, r], [-a, r], [-a, a], [-r, a], [-r, -a], [-a, -a]])]); },
  // an envelope seen from behind: a plate with the fold cut out as one even line
  letter: (r) => { const w = r * 1.35, h = r * 0.92, t = r * 0.17; return makeForm("let" + r, [corners([[-w, -h], [w, -h], [w, h], [-w, h]]), corners([[-w + t, -h + t * 2.1], [-w + t, h - t], [w - t, h - t], [w - t, -h + t * 2.1], [0, h * 0.3 + t * 0.6]]), corners([[-w + t * 1.9, -h + t], [0, h * 0.3 - t * 0.7], [w - t * 1.9, -h + t]])]); },
};

/** Letters and figures, not the marks round them. */
export const solid = (p: Piece) => p.ch === undefined || /[\p{L}\p{N}]/u.test(p.ch);
/** Belongs to the word itself: the point in a web address does, a question mark after it does not. */
export const within = (w: Word, p: Piece) => { const s = w.pieces.filter(solid); return !s.length || (p.px >= s[0]!.px && p.px <= s[s.length - 1]!.px); };
const fail = (film: string, m: string) => { throw new Error(`${film}: ${m}`); };
const plain = (w: string) => w.toLowerCase().replace(/’/g, "'").replace(/^[^\p{L}\p{N}@]+|[^\p{L}\p{N}@]+$/gu, "");
/** "domain*" is also domains, domain's. */
const same = (word: string, want: string) => (want.endsWith("*") ? plain(word).startsWith(plain(want.slice(0, -1))) : plain(word) === plain(want));
const wordsOf = (text: string, style: Style, spread = 0): { words: Word[]; width: number; x0: number; x1: number; cap: number; xh: number } => {
  const l = layout(text, style), words: Word[] = [];
  let at = 0;
  text.split(" ").forEach((say, n) => {
    const from = at, to = at + [...say].length; at = to + 1;
    const pieces = l.signs.filter((s) => s.i >= from && s.i < to).map((s) => ({ ...s, px: s.x + n * spread }));
    if (pieces.length) words.push({ say, n, x0: pieces[0]!.px + pieces[0]!.x0, x1: Math.max(...pieces.map((p) => p.px + p.x1)), pieces });
  });
  return { words, width: l.width, x0: l.x0, x1: l.x1, cap: l.cap, xh: l.xh };
};

const compiled = new WeakMap<Film, Record<string, Row[]>>();
/** All pages broken into rows and words, once. */
export const pagesOf = (film: Film) => {
  const hit = compiled.get(film); if (hit) return hit;
  const out: Record<string, Row[]> = {};
  if (!film.pages?.main) fail(film.id, "pages needs one called main");
  for (const [name, blocks] of Object.entries(film.pages)) {
    const rows: Row[] = []; out[name] = rows;
    const ids = new Set<string>();
    for (const b of blocks) {
      if (ids.has(b.id)) fail(film.id, `page ${name} has two blocks called "${b.id}"`); ids.add(b.id);
      const kinds = [b.rows, b.text, b.fill, b.grid].filter((q) => q !== undefined).length;
      if (kinds !== 1) fail(film.id, `block "${b.id}" needs exactly one of rows, text, fill, grid`);
      const style: Style = { size: b.size, wght: b.wght ?? film.look.wght ?? 500, track: b.track ?? 0, face: b.face ?? film.look.face ?? "instrument", ...(b.pairs ? { pairs: b.pairs } : {}) };
      const lead = b.lead ?? Math.round(b.size * 1.6), mine: Row[] = [];
      const put = (text: string, y: number, spread = 0, align = b.align ?? "l", x = b.x) => {
        const l = wordsOf(text, style, spread), w = b.w && align !== "l" ? b.w : 0;
        const dx = align === "c" ? (w ? w / 2 : 0) - (l.x0 + l.x1) / 2 : align === "r" ? w - l.x1 : -l.x0;
        mine.push({ block: b, n: mine.length, of: 0, x: x + dx, y, words: l.words, size: b.size, cap: l.cap, xh: l.xh, text });
      };
      if (b.rows) b.rows.forEach((r, i) => put(r, b.y + i * lead));
      if (b.text !== undefined) {
        if (!b.w) fail(film.id, `block "${b.id}" is running text and needs w, its width`);
        const space = layout("n n", style).width - 2 * layout("n", style).width;
        let line: string[] = [], y = b.y;
        const flush = (last: boolean) => {
          if (!line.length) return;
          const t = line.join(" "), l = layout(t, style), just = b.align === "justify";
          put(t, y, just && !last && line.length > 1 ? (b.w! - (l.x1 - l.x0)) / (line.length - 1) : 0, just ? "l" : b.align ?? "l");
          y += lead; line = [];
        };
        for (const para of b.text.split("\n")) {
          for (const w of para.split(/\s+/).filter(Boolean)) {
            const t = [...line, w].join(" "), l = layout(t, style), over = l.x1 - l.x0 - b.w!;
            if (line.length && over > (b.align === "justify" ? space * 0.25 * line.length * 0.5 : 0)) flush(false);
            line.push(w);
          }
          flush(true);
        }
      }
      if (b.fill) {
        const gap = b.gap ?? b.size * 2;
        const pool: string[] = [], deal = (q = 0): string => {
          // like a pack of cards: everything once, then shuffled again, and never the same twice in a row
          if (!pool.length) pool.push(...b.fill!.map((t, i) => [chance(i + 1, (b.seed ?? 1) * 7 + (q = deals++)), t] as const).sort((u, v) => u[0] - v[0]).map((u) => u[1]));
          return pool.pop()!;
        };
        let deals = 0;
        for (let r = 0; r * lead <= (b.h ?? 1920); r++) {
          let x = b.x - Math.round(chance(r, (b.seed ?? 1) + 3) * b.size * 14), parts: Word[] = [], n = 0, text = "", cap = 0, xh = 0;
          while (x < b.x + (b.w ?? 1080)) {
            const t = deal(), l = wordsOf(t, style); cap = l.cap; xh = l.xh;
            parts = parts.concat(l.words.map((w) => ({ ...w, n: n++, x0: w.x0 + x - b.x, x1: w.x1 + x - b.x, pieces: w.pieces.map((p) => ({ ...p, px: p.px + x - b.x })) })));
            x += l.width + gap; text += (text ? " " : "") + t;
          }
          mine.push({ block: b, n: r, of: 0, x: b.x, y: b.y + r * lead, words: parts, size: b.size, cap, xh, text });
        }
      }
      if (b.grid) {
        const g = b.grid;
        for (let r = 0; r < g.rows; r++) {
          const words: Word[] = [];
          for (let c = 0; c < g.cols; c++) {
            const kind = g.odd && g.odd[0] === c && g.odd[1] === r ? g.oddForm ?? "ring" : g.form;
            if (!FORMS[kind]) fail(film.id, `no small form "${kind}"; there are ${Object.keys(FORMS).join(" ")}`);
            const f = FORMS[kind](b.size / 2);
            words.push({ say: `${c},${r}`, n: c, x0: c * g.step + f.x0, x1: c * g.step + f.x1, pieces: [{ ...f, px: c * g.step }] });
          }
          mine.push({ block: b, n: r, of: 0, x: b.x, y: b.y + r * (g.rise ?? g.step), words, size: b.size, cap: b.size / 2, xh: 0, text: "" });
        }
      }
      mine.forEach((r) => { r.of = mine.length; rows.push(r); });
    }
  }
  compiled.set(film, out);
  return out;
};

const turnOf = (r: Row, w: When) => { const o = w.order === "up" ? r.of - 1 - r.n : w.order === "mixed" ? Math.floor(chance(r.n, 7) * r.of) : r.n; return w.at + o * (w.step ?? 0); };
const spot = (r: Row, word: string) => {
  const want = word.split(" ");
  for (let i = 0; i + want.length <= r.words.length; i++) if (want.every((q, k) => same(r.words[i + k]!.say, q))) return [r.words[i]!, r.words[i + want.length - 1]!] as const;
  return null;
};
/** Where a row stands at frame f, and how much of it is there. */
export const rowAt = (r: Row, f: number): { x: number; y: number; on: boolean } => {
  const b = r.block;
  let x = r.x, y = r.y;
  for (const s of b.slide ?? []) {
    const from = (s.rows?.[0] ?? 0), to = (s.rows?.[1] ?? 1e9);
    if (r.n < from || r.n > to || (s.every && r.n % s.every[0] !== s.every[1])) continue;
    const t = CURVES[s.curve ?? "glide"](f, turnOf({ ...r, n: r.n - from, of: Math.min(to, r.of - 1) - from + 1 }, s), s.len ?? 24);
    if (t <= 0) continue;
    if (s.home) { x = mix(x, r.x, t); continue; }
    const q = spot(r, s.word ?? ""); if (!q) continue;
    const a = q[0].pieces.find(solid) ?? q[0].pieces[0]!, z = [...q[1].pieces].reverse().find(solid) ?? q[1].pieces[0]!, x0 = a.px + a.x0, x1 = z.px + z.x1;
    const ink = s.align === "l" ? x0 : s.align === "r" ? x1 : (x0 + x1) / 2;
    x = mix(x, (s.x ?? 540) - ink, t);
  }
  for (const m of b.move ?? []) { const t = CURVES[m.curve ?? "glide"](f, m.at, m.len ?? 22); x += (m.dx ?? 0) * t; y += (m.dy ?? 0) * t; }
  return { x, y, on: (!b.in || f >= turnOf(r, b.in)) && !(b.out && f >= turnOf(r, b.out)) };
};

export type Box = { x0: number; x1: number; top: number; base: number; xh: number; row: Row; words: Word[] };
type Found = { row: Row; words: Word[]; x0: number; x1: number; top: number; low: number };
const found = new WeakMap<Film, Map<string, Found[]>>();
/** All places of "spam", "subject line", "q/spam", "?" or "dots/17,22" on a page, as far as they stand in one row. */
export const places = (film: Film, on: string, page = "main"): Found[] => {
  const kept = found.get(film) ?? found.set(film, new Map()).get(film)!, key = page + "|" + on;
  if (kept.has(key)) return kept.get(key)!;
  const rows = pagesOf(film)[page]; if (!rows) return fail(film.id, `no page "${page}"; there are ${Object.keys(film.pages).join(", ")}`) as never;
  const cut = on.indexOf("/"), id = cut > 0 && film.pages[page]!.some((b) => b.id === on.slice(0, cut)) ? on.slice(0, cut) : null, say = id ? on.slice(cut + 1) : on, out: Found[] = [];
  const strict = /^[^\p{L}\p{N}]|[^\p{L}\p{N}*]$/u.test(say), want = say.split(" ");
  for (const r of rows) {
    if (id && r.block.id !== id) continue;
    if (want.length === 1 && !/[\p{L}\p{N}]/u.test(say)) { for (const w of r.words) for (const p of w.pieces) if (p.ch === say) out.push({ row: r, words: [w], x0: p.px + p.x0, x1: p.px + p.x1, top: p.y0, low: p.y1 }); continue; }
    for (let i = 0; i + want.length <= r.words.length; i++) {
      const q = r.words.slice(i, i + want.length);
      if (q.every((w, k) => (strict && !r.block.grid ? w.say.toLowerCase() === want[k]!.toLowerCase() : same(w.say, want[k]!)))) out.push({ row: r, words: q, x0: q[0]!.x0, x1: q[q.length - 1]!.x1, top: r.block.grid ? -r.cap : -Math.max(r.xh, r.cap * 0.9), low: r.block.grid ? r.cap : 0 });
    }
  }
  // a plain word is as wide as its letters: a comma or a question mark after it does not count
  if (!strict) for (const q of out) if (!q.row.block.grid && q.words.length) { const a = q.words[0]!.pieces.find(solid), b = [...q.words[q.words.length - 1]!.pieces].reverse().find(solid); if (a && b) { q.x0 = a.px + a.x0; q.x1 = b.px + b.x1; } }
  kept.set(key, out);
  return out;
};
/** The place a lens, a camera or a colour is told to go to. */
export const wordBox = (film: Film, on: string, page = "main", f = 0) => {
  const near2 = on.match(/^(.*)@(-?\d+),(-?\d+)$/), m = near2 ? null : on.match(/^(.*)#(\d+)$/), all = places(film, near2 ? near2[1]! : m ? m[1]! : on, page);
  const far = (q: Found) => Math.hypot(q.row.x + (q.x0 + q.x1) / 2 - +near2![2]!, q.row.y - +near2![3]!);
  const hit = near2 ? [...all].sort((a, b) => far(a) - far(b))[0] : all[m ? +m[2]! - 1 : 0];
  if (!hit) {
    const near = pagesOf(film)[page]!.flatMap((r) => r.words.map((w) => w.say)).filter((w) => plain(w).startsWith(plain((near2 ?? m)?.[1] ?? on).slice(0, 3))).slice(0, 5);
    return fail(film.id, `"${on}" does not stand on page "${page}"${m && all.length ? ` that often, only ${all.length} times` : ""}${near.length ? `; near it: ${near.join(", ")}` : ""}. A phrase must stand in one row, without a line break in it`) as never;
  }
  const r = rowAt(hit.row, f);
  return { x0: r.x + hit.x0, x1: r.x + hit.x1, y0: r.y + hit.top, y1: r.y + hit.low, x: r.x + (hit.x0 + hit.x1) / 2, y: r.y + (hit.top + hit.low) / 2, size: hit.row.size, row: hit.row, words: hit.words };
};

const RADII: Record<Shape, number[]> = { round: [1, 1, 1, 1], long: [1, 1, 1, 1], soft: [0.42, 0.42, 0.42, 0.42], drop: [1, 1, 0.16, 1] };
export type Lens = Glass & { id: string; /** point of the page under it */ px: number; py: number; /** middle on screen */ sx: number; sy: number; lift: number; shade: number; layer: string; /** a page that opens in it, 0 to 1 */ next?: { layer: string; t: number } };
const hookes = (t: number) => (t <= 0 ? 0 : t >= 1 ? 0 : Math.sin(Math.PI * t) ** 1.4);
const wayOf = (how: How, f: number, at: number, len: number) => how === "over" ? glide(f, at, len * 0.72) : how === "drift" ? hand(f, at, len) : how === "read" ? (() => { const t = clamp((f - at) / len), k = Math.min(0.25, 5 / len); return t < k ? (t * t) / (2 * k * (1 - k)) : t > 1 - k ? 1 - (1 - t) ** 2 / (2 * k * (1 - k)) : (t - k / 2) / (1 - k); })() : CURVES[how](f, at, len);
const HOWS = ["glide", "over", "drift", "read", "fall", "even", "soft", "cut"];

type Cam = { x: number; y: number; z: number; page: string };
const camCache = new WeakMap<Film, Map<number, Cam>>();
/** The camera: page point in the middle of the picture, zoom, and which page lies on the table. */
export const cameraAt = (film: Film, f: number): Cam => {
  const kept = camCache.get(film) ?? camCache.set(film, new Map()).get(film)!;
  const hit = kept.get(f); if (hit) return hit;
  let c: Cam = { x: 540, y: 960, z: 1, page: "main" };
  for (const k of film.camera ?? []) {
    if (f < k.at) break;
    if (k.through) {
      const l = lensAt(film, k.through, k.at - 1); if (!l) return fail(film.id, `camera at ${k.at} goes through lens "${k.through}", which is not there then`) as never;
      if (Math.abs(l.turn % 360) > 0.5 || l.mirror < 0.99) fail(film.id, `camera at ${k.at}: the picture in lens "${l.id}" must stand upright (turn 0, mirror 1) before the camera goes through it`);
      const z = cameraAt(film, k.at - 1).z * l.m;
      c = { x: l.px + (540 - l.sx) / z, y: l.py + (960 - l.sy) / z, z, page: l.layer };
      continue;
    }
    const b = k.on ? wordBox(film, k.on, c.page, f) : null, v = b ? [b.x, b.y + (k.v?.[1] ?? 0), k.zoom ?? c.z] : k.v ?? fail(film.id, `camera at ${k.at} needs v: [x, y, zoom], on or through`) as never;
    const t = k.at <= 0 && !k.len ? 1 : CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 24), z = Math.exp(mix(Math.log(c.z), Math.log(v[2]!), t));
    // zoom about one fixed point, so that nothing swims sideways
    const s = Math.abs(v[2]! - c.z) < 1e-6 ? t : (1 / c.z - 1 / z) / (1 / c.z - 1 / v[2]!);
    c = { ...c, x: mix(c.x, v[0]!, s), y: mix(c.y, v[1]!, s), z };
  }
  kept.set(f, c);
  return c;
};

const sizeOf = (s: Target["size"]) => (Array.isArray(s) ? s : typeof s === "number" ? [s, s] : [560, 560]) as [number, number];
/** All of a lens at frame f, or null when it is not there. */
export const lensAt = (film: Film, id: string, f: number): Lens | null => {
  const L = film.lenses.find((q) => q.id === id) ?? (fail(film.id, `no lens "${id}"; there are ${film.lenses.map((q) => q.id).join(", ")}`) as never);
  if (f < L.at || (L.out !== undefined && f >= L.out)) return null;
  const cam = cameraAt(film, f), mother = L.from ? lensAt(film, L.from, L.at) : null;
  if (L.from && !mother) fail(film.id, `lens "${id}" begins as "${L.from}", which is not there at ${L.at}`);
  let layer = L.layer ?? mother?.layer ?? cam.page;
  const grown = (sx: number, sy: number) => 2.06 * Math.hypot(Math.max(sx, 1080 - sx), Math.max(sy, 1920 - sy)) / 0.74;
  // the glass is kept in the frame, what it shows is not: as if one looked through it a little from the side
  const keep = (t: Target, X: number, w: number) => { const d = t.inside ?? L.inside ?? 40; if (d === false || !t.on || w > 1080 - 2 * d) return 0; const s = 540 + (X - cam.x) * cam.z; return clamp(s, d + w / 2, 1080 - d - w / 2) - s; };
  const point = (t: Target, lay: string) => { const b = t.on ? wordBox(film, t.on, lay, f) : null; return b || t.x !== undefined || t.y !== undefined || t.dx !== undefined || t.dy !== undefined ? { x: b?.x ?? t.x, y: b?.y ?? t.y } : null; };
  const fits = (on: string | undefined, lay: string, w: number, h: number, flat: number, r: number[], fill: number) => {
    if (!on) return fail(film.id, `lens "${id}": strength "fit" needs on, the word it shall fit`) as never;
    const b = wordBox(film, on, lay, f), edge = (1 - flat) * Math.min(w, h), ww = b.x1 - b.x0, hh = Math.max(b.y1 - b.y0, b.size * 0.6), W = (w - edge) * fill, H = (h - edge) * fill;
    // in a round glass the corners of the word have to fit too
    const wide = Math.max(0, W - Math.min(W, H) * Math.min(1, r[0]!)), d = Math.min(W, H);
    let m = 1; for (let k = 0; k < 40; k++) { const tw = Math.max(0, ww * m - wide), th = hh * m; m *= Math.sqrt(d / Math.hypot(tw, th) ) ** 0.8; }
    return Math.min(m, W / ww) / cam.z;
  };
  const p0 = point(L, layer) ?? (mother ? { x: mother.px, y: mother.py } : { x: cam.x, y: cam.y });
  let [w, h] = L.size ? sizeOf(L.size) : mother ? [mother.w, mother.h] : [560, 560], r = L.form ? RADII[L.form] : mother?.r ?? RADII.round!, flat = L.flat ?? mother?.flat ?? 0.74, fill = L.fill ?? 0.96, on = L.on, frame = L.size === "frame" ? 1 : 0;
  let x = (p0.x ?? cam.x) + (L.dx ?? 0), y = (p0.y ?? cam.y) + (L.dy ?? 0), turn = L.turn ?? mother?.turn ?? 0, mirror = L.mirror ?? mother?.mirror ?? 1, lift = L.lift ?? mother?.lift ?? 0.35, rim = L.rim ?? mother?.rim ?? 0.5, shade = L.shade ?? 1;
  let off = keep(L, x, w);
  const first = L.strength ?? (mother ? undefined : L.on ? "fit" : 3);
  let m = first === "fit" ? fits(L.on, layer, w, h, flat, r, fill) : first ?? mother!.m, next: Lens["next"], tw = w, th = h, tr = r, px = 0, py = 0;
  for (const q of L.moves ?? []) {
    if (q.how && !HOWS.includes(q.how)) fail(film.id, `lens "${id}" at ${q.at}: no how "${q.how}"; there are ${HOWS.join(" ")}`);
    if (q.form && !RADII[q.form]) fail(film.id, `lens "${id}": no form "${q.form}"; there are ${Object.keys(RADII).join(" ")}`);
    const len = q.len ?? 24, how = q.how ?? "glide", t = f < q.at ? 0 : wayOf(how, f, q.at, len);
    if (f < q.at) break;
    const lay = q.layer ?? layer, to = point(q, lay);
    if (q.on) on = q.on;
    if (to) {
      const X = (to.x ?? x) + (q.dx ?? 0), Y = (to.y ?? y) + (q.dy ?? 0), vx = X - x, vy = Y - y, d = Math.hypot(vx, vy) || 1;
      const side = (q.bow ?? 0) * Math.sin(Math.PI * clamp(t)) * d, past = how === "over" ? ((q.past ?? Math.min(46, d * cam.z * 0.12)) / cam.z) * hookes(((f - q.at) / len - 0.5) / 0.5) : 0;
      const goal = Array.isArray(q.size) ? q.size[0] : typeof q.size === "number" ? q.size : tw;
      off = mix(off, keep(q, X, goal), clamp(t));
      x += vx * t - (vy / d) * side + (vx / d) * past; y += vy * t + (vx / d) * side + (vy / d) * past;
    }
    const sx = 540 + (x - cam.x) * cam.z + off, sy = 960 + (y - cam.y) * cam.z;
    if (q.size !== undefined) { const g = q.size === "frame" ? grown(sx, sy) : 0; [tw, th] = q.size === "frame" ? [g, g] : sizeOf(q.size); if (q.size === "frame") { w = Math.exp(mix(Math.log(Math.max(1, w)), Math.log(tw), t)); h = Math.exp(mix(Math.log(Math.max(1, h)), Math.log(th), t)); if (t >= 1) frame = 1; } else { w = mix(w, tw, t); h = mix(h, th, t); frame = 0; } }
    if (q.form) tr = RADII[q.form];
    r = r.map((v, i) => mix(v, tr[i]!, q.form ? t : 1));
    if (q.flat !== undefined) flat = mix(flat, q.flat, t);
    if (q.fill !== undefined) fill = q.fill;
    const s = q.strength ?? (q.on ? "fit" : undefined);
    if (s !== undefined) m = Math.exp(mix(Math.log(m), Math.log(s === "fit" ? fits(on, lay, tw, th, q.flat ?? flat, tr, fill) : s), t));
    if (q.turn !== undefined) turn = mix(turn, q.turn, t);
    if (q.mirror !== undefined) mirror = mix(mirror, q.mirror, t);
    if (q.lift !== undefined) lift = mix(lift, q.lift, t);
    if (q.rim !== undefined) rim = mix(rim, q.rim, t);
    if (q.shade !== undefined) shade = mix(shade, q.shade, t);
    if (q.layer && q.layer !== layer) { if (!film.pages[q.layer]) fail(film.id, `lens "${id}": no page "${q.layer}"`); if (t >= 1) { layer = q.layer; next = undefined; } else next = { layer: q.layer, t }; }
  }
  px = x; py = y;
  return { id, w, h, r, m: Math.max(0.2, m), flat, rim, turn, mirror, lift, shade, px, py, sx: 540 + (px - cam.x) * cam.z + off, sy: 960 + (py - cam.y) * cam.z, layer, ...(next ? { next } : {}) };
};
export const lensesAt = (film: Film, f: number) => film.lenses.map((l) => lensAt(film, l.id, f)).filter((l): l is Lens => !!l && l.w > 1 && l.h > 1);

/** Where a point of the page is seen in a lens, on screen. */
export const seenAt = (l: Lens, x: number, y: number, z: number) => { const p = bend((x - l.px) * z, (y - l.py) * z, l); return p ? [l.sx + p[0], l.sy + p[1]] as const : null; };
/** The words that stand whole in the flat middle of a lens, in reading order, with their size and box on screen. */
export const seenIn = (film: Film, id: string, f: number) => {
  const l = lensAt(film, id, f); if (!l) return [];
  const z = cameraAt(film, f).z, out: { say: string; size: number; box: number[] }[] = [];
  for (const r of pagesOf(film)[l.layer]!) {
    const at = rowAt(r, f); if (!at.on || r.block.grid) continue;
    if (Math.abs(at.y - l.py) * z > l.h) continue;
    for (const w of r.words) {
      const c = [[w.x0, -r.xh], [w.x1, -r.xh], [w.x0, 0], [w.x1, 0]].map(([a, b]) => [(at.x + a! - l.px) * z, (at.y + b! - l.py) * z]);
      if (!c.every(([a, b]) => inFlat(a!, b!, l, band(l) * 0.16))) continue;
      const p = c.map(([a, b]) => bend(a!, b!, l)!);
      out.push({ say: w.say, size: r.size * z * l.m, box: [l.sx + Math.min(...p.map((q) => q[0])), l.sy + Math.min(...p.map((q) => q[1])), l.sx + Math.max(...p.map((q) => q[0])), l.sy + Math.max(...p.map((q) => q[1]))].map(Math.round) });
    }
  }
  return out;
};
/** Paper on the table and paper in the lens at frame f. */
export const papersAt = (film: Film, f: number) => {
  let paper = film.look.paper, glass = film.look.glass;
  const keys = [...(film.ground ?? []).map((g) => ({ ...g })), ...(film.camera ?? []).filter((c) => c.through).map((c) => ({ at: c.at, len: 0, paper: "", glass: undefined as string | undefined }))].sort((a, b) => a.at - b.at || a.paper.length - b.paper.length);
  for (const g of keys) { if (f < g.at) break; const to = g.paper || glass, t = g.len === 0 ? 1 : clamp((f - g.at) / (g.len ?? 10)); paper = tint(paper, to, t); if (g.glass) glass = tint(glass, g.glass, t); }
  return { paper, glass };
};
