import { fine, keep } from "./clip";
import { backOf, build, Built, carried, Film, Flat, fromOf, inkOf, Made, Fold, mapOf, poseOf, shows, takenAt, tornOf, view, wide, inkCut } from "./film";
import { Pt } from "./type";

/** One thing to fill, in picture px. `part`: flat on the ground, front side going up, back side, or ink on the ground. */
export type Fill = { loops: Pt[][]; color: string; key?: string; say?: string; size?: number; alpha?: number; edge?: boolean };
export type Piece = { id: string; part: "ground" | "patch" | "flat" | "front" | "back"; fills: Fill[]; map?: Fold; made?: Made; /** outline of what throws a shadow, and the shadow's place */ shade?: Pt[][]; high?: number; patch?: number; ghost?: boolean };
const U = (g: Fold) => (p: Pt) => g.c - (p[0] * g.n[0] + p[1] * g.n[1]);
const cutTo = (loops: Pt[][], v: (p: Pt) => number) => loops.map((l) => keep(l, v)).filter((l) => l.length);

const pieces = (b: Built, m: Made, f: number, g: Fold, deep: boolean, low: Piece[], up: Piece[]) => {
  const { film } = b, a = U(g), id = m.s.id; let flats = carried(b, m, f, deep);
  if (m.s.tear && g.pose.peel > 0.985) { const t = tornOf(b, m, fromOf(m, f)!);
    // the rest stays: a rim of bare paper, then the print
    const flat0 = { ...g, folding: false, at: mapOf(film, m, m.steps.find((s) => "peel" in s.end)!.at, { ...m.base, ...poseOf(m, m.steps.find((s) => "peel" in s.end)!.at), peel: 0 }, fromOf(m, f)).at } as Fold;
    low.push({ id, part: "flat", map: flat0, made: m, fills: [{ loops: t.rest.map((l) => l.map((p) => flat0.at(p).q)), color: m.s.back?.color ?? film.look.back ?? "#F6F1E8", edge: true }, ...flats.map((q) => ({ ...q, key: undefined, edge: false, loops: inkCut(q.loops, t.zone).map((l) => l.map((p) => flat0.at(p).q)) }))] });
    flats = flats.map((q) => ({ ...q, loops: q.edge ? t.off : inkCut(q.loops, t.off) }));
  }
  const to = (loops: Pt[][], d: number) => loops.map((l) => (d ? fine(l, d) : l).map((p) => g.at(p).q));
  const put = (v: (p: Pt) => number, d: number, all: Flat[] = flats): Fill[] => all.map((q) => ({ ...q, loops: to(v === whole ? q.loops : cutTo(q.loops, v), d) })).filter((q) => q.loops.length), whole = () => 1;
  const body = flats.filter((q) => q.edge).flatMap((q) => q.loops);
  const d = g.pose.br > 1 ? 14 : 0, lift = g.lifted ? up : low;
  const shade = (loops: Pt[][]) => loops.map((l) => fine(l, 16).map((p) => g.at(p).shade));
  if (!g.folding) { lift.push({ id, part: "flat", map: g, made: m, fills: put(whole, d), ...(g.lifted ? { shade: shade(body), high: g.pose.lift } : {}) }); return; }
  if (g.c < g.hi) lift.push({ id, part: "flat", map: g, made: m, fills: put((p) => 0.9 - a(p), d), ...(g.lifted ? { shade: shade(cutTo(body, (p) => -a(p))), high: g.pose.lift } : {}) });
  const free = cutTo(body, a); if (!free.length) return;
  const far = Math.max(...free.flat().map(a)), hh = g.prof.at(Math.min(far, g.prof.half === Infinity ? far : g.prof.half * 2)).h + g.pose.lift, step = Math.max(5, Math.min(16, g.pose.r / 6));
  up.push({ id, part: "front", map: g, made: m, fills: put((p) => a(p) + 0.5, step, flats.map((q) => ({ ...q, loops: g.prof.half === Infinity ? q.loops : cutTo(q.loops, (p) => g.prof.half - a(p)) }))), shade: shade(free), high: hh });
  if (far > g.prof.half) {
    const v = (p: Pt) => a(p) - g.prof.half + 0.8, paper = m.s.back?.color ?? film.look.back ?? "#F6F1E8", /* one piece of paper: seen from behind, a pile has no seams */ sheets: Flat[] = m.s.shape.of ? [{ loops: m.loops, color: paper, edge: true }] : m.s.shape.sheet ? flats.filter((q) => q.edge).slice(0, 1) : flats.filter((q) => q.edge), bare: Fill[] = sheets.map((q) => ({ loops: to(cutTo(q.loops, v), step), color: m.s.clear !== undefined ? q.color : paper, alpha: q.alpha, edge: true })).filter((q) => q.loops.length);
    const through = m.s.clear !== undefined ? put(v, step, flats.filter((q) => !q.edge)) : m.s.takes && f >= takenAt(m) ? put(v, step, flats.filter((q) => q.key?.startsWith("t"))) : [];
    up.push({ id, part: "back", map: g, made: m, fills: [...bare, ...through.map((q) => ({ ...q, key: undefined })), ...put(v, step, backOf(b, m))] });
  }
};
/** Everything that has to be painted in frame f, lowest first. Renderer and check both read it. */
export const scene = (film: Film, f: number): Piece[] => {
  const b = build(film), cam = view(film, f), out: Piece[] = [], see = ([x, y]: Pt): Pt => [540 + (x - cam[0]) * cam[2], 960 + (y - cam[1]) * cam[2]]; let up: Piece[] = [];
  for (const m of b.made) if (m.s.patch && f >= m.shows && !m.s.on) { const p = poseOf(m, Math.max(m.shows, takenAt(m) === Infinity ? f : takenAt(m))); if (f >= takenAt(m) && f < (m.s.patchOut ?? Infinity)) out.push({ id: m.s.id, part: "patch", patch: m.s.patch, fills: [{ loops: m.loops.map((l) => l.map((v) => see(turnBy(v, p)))), color: "#000000" }] }); }
  const taken = new Set(b.made.filter((m) => m.s.takes && f >= takenAt(m)).map((m) => m.s.takes));
  const inkOn: Fill[] = []; (film.texts ?? []).forEach((t, i) => { if (t.on || f < (t.at ?? 0) || f >= (t.out ?? Infinity) || (t.id && taken.has(t.id))) return; inkOn.push({ loops: inkOf(t, film.look).map((l) => l.map(see)), color: t.color ?? film.look.ink, key: t.read === false ? undefined : `t${i}|${t.say}`, say: t.say, size: t.size * cam[2] }); });
  out.push({ id: "", part: "ground", fills: inkOn });
  const go = (m: Made) => { if (!shows(m, f)) return; const g = mapOf(film, m, f), p = g.pose, h = m.base, deep = m.kids.length > 0 && (g.folding || g.lifted || p.x !== h.x || p.y !== h.y || p.rot !== h.rot || p.s !== h.s);
    if (wide(m)) { out.push(...up); up = []; }
    if (!m.s.shape.of || deep) pieces(b, m, f, g, deep, out, up);
    if (!deep) for (const k of m.kids) go(b.of.get(k)!); };
  for (const m of b.made) if (!m.s.on) go(m);
  return [...out, ...up];
};
const turnBy = ([x, y]: Pt, p: { x: number; y: number; rot: number; s: number }): Pt => { const a = (p.rot * Math.PI) / 180, c = Math.cos(a) * p.s, d = Math.sin(a) * p.s; return [x * c - y * d + p.x, x * d + y * c + p.y]; };
