/** Names, values, slivers, what can be read when, joins, contrast; writes reels/<id>/film.json for the sound and flow_check.py.
 *  From studio/:  bun ../tools/slice_check.ts src/v4/reel<NN>/film.ts [--quiet]        A line that starts with FAULT must go; exit code 1. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Body, Film, Move, Sound, backOf, byId, cameraAt, fits, gapAt, inkOf, life, make, partM, partsOf, stateOf } from "../studio/src/v4/kits/clean-slice/film";
import { CURVES } from "../studio/src/v4/kits/clean-slice/ease";
import { Box, Cutline, M, Pt, Solid, area, boxOf, cut, moved, mul, put } from "../studio/src/v4/kits/clean-slice/geom";

const file = process.argv[2]; if (!file || !existsSync(file)) { console.error("usage, from studio/: bun ../tools/slice_check.ts src/v4/reel<NN>/film.ts"); process.exit(2); }
const quiet = process.argv.includes("--quiet");
const film = (await import(path.resolve(file))).film as Film;
const bad = new Set<string>(), note = new Set<string>();
const F = (s: string) => bad.add(s), N = (s: string) => note.add(s);

// ---------- names
const KEYS = {
  film: "id frames look bodies camera rest_from bed sounds auto fx_db bed_db", look: "ground ink signal face kerf angle",
  body: "id word form x y size track align lead pairs face ink in out cuts follow with inside gap level wipe run inks tints rot s start blade moves set tease spent last",
  move: "at len curve along apart hold part dx dy x y s rot ink of step recoil do which back by to sound lands", cut: "at y x angle after", start: "along apart hold dx dy x y", blade: "ink w over", camera: "at len curve v", sound: "f s db note len to pan room", bed: "from to chord db bright fade fall",
};
const keys = (o: object, kind: keyof typeof KEYS, where: string) => { for (const k of Object.keys(o)) if (!KEYS[kind].split(" ").includes(k)) F(`${where}: there is no "${k}"; a ${kind} has ${KEYS[kind]}`); };
const colour = (c: string | null | undefined, where: string) => { if (c && !["ink", "signal", "ground"].includes(c) && !/^#[0-9a-fA-F]{6}$/.test(c)) F(`${where}: "${c}" is no colour; write "ink", "signal", "ground" or "#RRGGBB"`); };
keys(film, "film", "film"); keys(film.look, "look", "look");
for (const k of ["ground", "ink", "signal"] as const) if (!/^#[0-9a-fA-F]{6}$/.test(film.look[k] ?? "")) F(`look.${k}: "${film.look[k]}" is no colour; write "#RRGGBB"`);
const ids = new Set<string>();
for (const b of film.bodies) {
  const w = `"${b.id}"`; keys(b, "body", w); if (ids.has(b.id)) F(`${w} is there twice`); ids.add(b.id);
  colour(b.ink, w); Object.values(b.tints ?? {}).forEach((c) => colour(c, w)); b.inks?.forEach((c) => colour(c, w)); if (b.blade) { keys(b.blade, "blade", `${w} blade`); colour(b.blade.ink, `${w} blade`); } if (b.start) keys(b.start, "start", `${w} start`);
  if (b.word !== undefined && /\d/.test(b.word)) F(`${w}: a digit in "${b.word}"`);
  if (Array.isArray(b.cuts)) for (const c of b.cuts) { keys(c, "cut", `${w} cut`); if (c.at !== undefined && (c.at < -0.4 || c.at > 1.6)) F(`${w}: cut at ${c.at}; 0 is the top of the capitals, 1 the base line (steep cuts: 0 left, 1 right)`); }
  for (const r of [b.follow, b.with?.[0], b.gap?.[0], b.cuts && !Array.isArray(b.cuts) ? b.cuts.like : undefined]) if (r !== undefined && !film.bodies.some((q) => q.id === r)) F(`${w} names "${r}", which is no body`);
  for (const m of b.moves ?? []) {
    const at = `${w} move at ${m.at}`; keys(m, "move", at); colour(m.ink, at);
    if (typeof m.at !== "number" || Number.isNaN(m.at)) F(`${at}: "at" must be a frame`);
    if (m.curve && !(m.curve in CURVES)) F(`${at}: no curve "${m.curve}"; there are ${Object.keys(CURVES).join(" ")}`);
    if (m.do && !["cut", "hit", "strain", "turn", "heal"].includes(m.do)) F(`${at}: no do "${m.do}"; there are cut hit strain turn heal`);
    if (m.to && !film.bodies.some((q) => q.id === m.to)) F(`${at}: turns to "${m.to}", which is no body`);
    if ((m.do || m.along !== undefined || m.apart !== undefined) && m.do !== "hit" && m.do !== "strain" && !b.cuts && !b.follow) F(`${at}: ${w} has no cuts`);
    if (b.follow && (m.do || m.along !== undefined || m.apart !== undefined)) F(`${at}: ${w} follows "${b.follow}"; give this move to "${b.follow}"`);
    if (m.part !== undefined && (Array.isArray(m.apart) || m.apart !== undefined)) F(`${at}: apart is for all parts; to send one part across the cut use dx, dy`);
    if (m.at >= (b.out ?? film.frames)) N(`${at}: the body is gone by then`);
  }
}
film.camera?.forEach((c, i) => { keys(c, "camera", `camera ${i}`); if (c.v?.length < 3) F(`camera ${i}: v is [x, y, zoom]`); });
film.sounds?.forEach((s, i) => keys(s, "sound", `sound ${i}`)); film.bed?.forEach((s, i) => keys(s, "bed", `bed ${i}`));
const stop = () => { for (const s of note) console.log("NOTE ", s); for (const s of bad) console.log("FAULT", s); if (bad.size) process.exit(1); };
if (bad.size) stop();
for (const b of film.bodies) try { make(film, b.id); stateOf(film, b.id, b.in ?? 0); for (const m of b.moves ?? []) stateOf(film, b.id, m.at + 1); const n = make(film, b.id).n; for (const m of b.moves ?? []) for (const p of [m.part ?? []].flat()) if (p >= n) F(`"${b.id}" move at ${m.at}: part ${p}, but the parts are 0 to ${n - 1}`); for (const [r, i] of [b.with, b.gap].filter(Boolean) as [string, number][]) { const q = make(film, r), max = b.gap ? (q.dims[0] ?? 1) - 2 : q.n - 1; if (i > max) F(`"${b.id}": "${r}" has ${b.gap ? "gaps" : "parts"} 0 to ${max}`); } } catch (e) { F((e as Error).message); }
if (bad.size) stop();

for (const b of film.bodies) { const up = b.follow ?? b.with?.[0] ?? b.gap?.[0]; if (up && b.in !== undefined && b.in < life(film, up)[0]) N(`"${b.id}" is to begin at ${b.in ?? 0}, but "${up}", which carries it, only at ${life(film, up)[0]}: it is not seen before`); }

// ---------- slivers
const sliver = (b: Body, lines: { l: Cutline; fam: number }[], kerf: number) => {
  const m = make(film, b.id), lim = 0.0065 * (b.size ?? 300) ** 2, out: string[] = [];
  m.glyphs.forEach((g, gi) => {
    let cells: Solid[] = [g];
    for (const fam of [0, 1]) for (const { l } of lines.filter((q) => q.fam === fam)) cells = cells.flatMap((c) => [cut(c, moved(l, -kerf / 2))[0], cut(c, moved(l, kerf / 2))[1]]);
    const sign = Math.sign(area([...g].sort((p, q) => Math.abs(area(q)) - Math.abs(area(p)))[0]!));
    for (const c of cells) for (const r of c) { const a = area(r); if (Math.sign(a) === sign && Math.abs(a) < lim) { const x = boxOf([r]); out.push(`${m.chars[gi] ?? "form"} (${Math.round(x.x1 - x.x0)} by ${Math.round(x.y1 - x.y0)} px)`); } }
  });
  return out;
};
for (const b of film.bodies) {
  const m = make(film, b.id); if (!m.fams.length || m.after || b.set) continue;
  const lines = m.fams.flatMap((f, fam) => f.lines.map((l) => ({ l, fam }))), s = sliver(b, lines, m.kerf); if (!s.length) continue;
  let hint = "";
  if (Array.isArray(b.cuts)) {
    const span = m.word ? m.body.size! : b.form!.h, tries = Array.from({ length: 41 }, (_, i) => (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.01), good: string[] = [];
    lines.forEach((q, i) => { if (!sliver(b, [q], m.kerf).length) return; const steep = Math.abs(q.l.d[1]) > 0.707, wide = steep ? m.box.x1 - m.box.x0 : span, f = m.fams[q.fam]!, c = (b.cuts as { at?: number; y?: number; x?: number }[])[f.order[f.lines.indexOf(q.l)]!]!, was = c.at ?? (steep ? 0.5 : 0.6), px = c.y ?? c.x; const t = tries.find((d) => !sliver(b, [{ ...q, l: { ...q.l, p: steep ? [q.l.p[0] + d * wide, q.l.p[1]] : [q.l.p[0], q.l.p[1] + d * wide] } }], m.kerf).length); good.push(t === undefined ? `cut ${i}: no clean place near ${was}, change the angle or the size` : px !== undefined ? `${Math.round(px + t * wide)} px instead of ${Math.round(px)}` : `at: ${(was + t).toFixed(2)} instead of ${was}`); });
    hint = good.length ? "; clean: " + good.join(", ") : "";
  }
  N(`"${b.id}" ${b.word ? `(${b.word.replace("\n", " ")})` : ""}: the cut leaves slivers at ${s.join(", ")}${hint}`);
}

// ---------- what can be read, frame by frame
const inside = (s: Solid[], q: Pt) => { let n = 0; for (const g of s) for (const r of g) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [x0, y0] = r[i]!, [x1, y1] = r[j]!; if (y0 > q[1] !== y1 > q[1] && q[0] < ((x1 - x0) * (q[1] - y0)) / (y1 - y0) + x0) n++; } return n % 2 === 1; };
const inv = (m: M, [x, y]: Pt): Pt => { const d = m[0] * m[3] - m[1] * m[2], a = x - m[4], b = y - m[5]; return [(m[3] * a - m[2] * b) / d, (m[0] * b - m[1] * a) / d]; };
const lum = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const contrast = (a: string, b: string) => { const [p, q] = [lum(a), lum(b)].sort((x, y) => y - x); return (p! + 0.05) / (q! + 0.05); };
type See = { on: boolean; read: boolean; why: string; box: Box; px: number; mids: Pt[] };
const see = (b: Body, f: number): See => {
  const no: See = { on: false, read: false, why: "", box: { x0: 0, y0: 0, x1: 0, y1: 0 }, px: 0, mids: [] }, [i, o] = life(film, b.id); if (f < i || f >= o) return no;
  const m = make(film, b.id), st = stateOf(film, b.id, f), cam = cameraAt(film, f), z = Math.hypot(cam[0], cam[1]), ps = partsOf(m, st.hair.map((v) => v)), src = backOf(film, b.id);
  if (src) { const q = stateOf(film, src.id, f); if (q.parts.some((p) => p.flip < 1)) return { ...no, on: q.parts.some((p) => p.flip > 0.5), why: "still turning" }; }
  const ms = ps.map((_, k) => mul(cam, partM(film, b.id, k, f, st))), pts = ps.map((p, k) => p.glyphs.flat(2).map((q) => put(ms[k]!, q))), all = pts.flat(); if (!all.length) return no;
  const box = boxOf([all]), px = m.body.size! * st.s * z, mids: Pt[] = []; ps.forEach((p, k) => { for (const g of p.glyphs) { const q = boxOf(g); mids.push(put(ms[k]!, [(q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2])); } });
  const on = all.some(([x, y]) => x > 0 && x < 1080 && y > 0 && y < 1920), out = { on, read: false, box, px, mids };
  if (!on) return { ...out, why: "" };
  if (st.parts.some((p) => p.flip > 0.02)) return { ...out, why: "still turning" };
  // parts that can be read alone: the top strip with the upper half of the small letters
  const l0 = m.fams[0]?.lines, steep = l0 && Math.abs(l0[0]!.d[1]) > 0.707;
  const partOn = pts.map((p) => p.every(([x, y]) => x > -4 && x < 1084 && y > -4 && y < 1924)), anyOn = pts.map((p) => p.some(([x, y]) => x > 0 && x < 1080 && y > 0 && y < 1920));
  if (m.after) { if (!partOn.every(Boolean)) return { ...out, why: "a part is outside the picture" }; }
  else if (l0 && !steep && m.fams.length === 1) {
    const top = m.body.size!, alone = st.parts.findIndex((_, k) => { const a = k ? (l0[k - 1]!.p[1] - (m.y - top)) / top : 0, e = k < l0.length ? (l0[k]!.p[1] - (m.y - top)) / top : 1.3; return a < 0.25 && e >= 0.57; });
    if (alone >= 0 && partOn[alone] && !st.parts.some((_, k) => k !== alone && anyOn[k] && Math.abs(st.parts[k]!.al[0]! - st.parts[alone]!.al[0]!) > 0.45 * top)) { /* reads by its top */ }
    else {
      if (!partOn.every(Boolean)) return { ...out, why: "a part is outside the picture" };
      for (let k = 1; k < st.parts.length; k++) { const d = Math.abs(st.parts[k]!.al[0]! - st.parts[k - 1]!.al[0]!) / top, a = (st.parts[k]!.ap[0]! - st.parts[k - 1]!.ap[0]!) / top; if (d > 0.45) return { ...out, why: `parts ${k - 1} and ${k} are ${d.toFixed(2)} of the size out of line, 0.45 can be read` }; if (a > 0.9) return { ...out, why: `gap ${k - 1} is ${a.toFixed(2)} of the size, 0.9 can be read` }; }
    }
  } else { if (!partOn.every(Boolean)) return { ...out, why: "a part is outside the picture" }; const a0 = st.parts[0]!.al, own = ps.every((p) => p.ids.filter((q) => ps.filter((o) => o.ids.includes(q)).length === 1).length >= 2);   // two whole letters on each side read by themselves
    if (st.parts.some((p) => Math.abs(p.al[0]! - a0[0]!) + Math.abs(p.al[1]! - a0[1]!) > (own ? 0.65 : 0.35) * m.body.size! || Math.abs(p.dx) + Math.abs(p.dy) > 0.6 * m.body.size!)) return { ...out, why: "the parts lie too far from each other" }; }
  if (b.gap && !fits(film, b.id, f)) { const g = gapAt(film, b.gap[0], b.gap[1], f); return { ...out, on: !!b.wipe && g.wide > 24 && on, why: `the gap is ${Math.round(g.wide)} px, the text at ${Math.round(st.y)} needs about ${Math.ceil(2 * Math.abs(st.y) + (m.word!.y1 - m.word!.y0) * st.s * 1.15)}` }; }
  const later = film.bodies.slice(film.bodies.indexOf(b) + 1).filter((q) => q.form), hidden = mids.filter((p) => later.some((q) => { const [a, e] = life(film, q.id); if (f < a || f >= e) return false; const qm = make(film, q.id), qs = stateOf(film, q.id, f); return partsOf(qm, qs.hair).some((c, k) => inside(c.glyphs, inv(mul(cam, partM(film, q.id, k, f, qs)), p))); })).length;
  if (hidden > 0.15 * mids.length) return { ...out, why: "covered" };
  return { ...out, read: true };
};
const under = (b: Body, f: number, p: Pt) => { const cam = cameraAt(film, f); for (const q of film.bodies.slice(0, film.bodies.indexOf(b)).filter((q) => q.form).reverse()) { const [a, e] = life(film, q.id); if (f < a || f >= e) continue; const qm = make(film, q.id), qs = stateOf(film, q.id, f), k = partsOf(qm, qs.hair).findIndex((c, k) => inside(c.glyphs, inv(mul(cam, partM(film, q.id, k, f, qs)), p))); if (k >= 0) return inkOf(film, qs.parts[k]!.ink); } return film.look.ground; };
const texts: Record<string, unknown>[] = [], lines: string[] = [];
for (const b of film.bodies) {
  if (b.word === undefined) continue;
  const say = b.word.replace(/\n/g, " "), m = make(film, b.id), runs: [number, number][] = []; let blind = 0, blindAt = 0, first = -1; const why = new Map<string, number>(), worst = () => [...why].sort((p, q) => q[1] - p[1])[0]?.[0] ?? "";
  const s = Array.from({ length: film.frames }, (_, f) => { const q = see(b, f); return f >= (b.spent ?? 1e9) ? { ...q, read: false } : q; });
  s.forEach((q, f) => {
    if (q.on && first < 0) first = f;
    if (q.read) { const r = runs[runs.length - 1]; if (r && r[1] === f) r[1] = f + 1; else runs.push([f, f + 1]); }
    if (q.on && !q.read && f < (b.spent ?? 1e9)) { if (!blind) { blindAt = f; why.clear(); } blind++; why.set(q.why, (why.get(q.why) ?? 0) + 1); } 
    if ((!q.on || q.read || f === film.frames - 1) && blind) { if (blind > 30 && !b.set) F(`"${b.id}" (${say}) is on screen from ${blindAt} to ${blindAt + blind} and cannot be read: ${worst()}. Less than a second, or "set: true" if it is only a picture`); blind = 0; }
  });
  if (first < 0) { N(`"${b.id}" (${say}) is never on screen`); continue; }
  // short breaks of a word (a cut, a knock) do not end the reading
  const joined: [number, number][] = []; for (const r of runs) { const l = joined[joined.length - 1]; if (l && r[0] - l[1] <= 14) l[1] = r[1]; else joined.push([...r]); }
  const best = joined.sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0];
  if (!best) { if (!b.tease && !b.set) F(`"${b.id}" (${say}) can never be read: ${worst() || s[first]!.why}. "tease: true" if it is broken on purpose and the joined word follows`); continue; }
  const mid = Array.from({ length: best[1] - best[0] }, (_, i) => best[0] + i).filter((f) => s[f]!.read), at = mid[Math.floor(mid.length * 0.6)]!, q = s[at]!, x = q.box;
  const g = under(b, at, q.mids[Math.floor(q.mids.length / 2)]!), st = stateOf(film, b.id, at), c = Math.min(...st.parts.map((p) => contrast(inkOf(film, p.ink), g)));
  if (!b.set && c < (q.px < 50 ? 4.5 : 3)) F(`"${b.id}" (${say}): ${c.toFixed(1)} to 1 against its ground at frame ${at}, needs ${q.px < 50 ? "4.5 (small)" : "3"}`);
  texts.push({ id: b.id, say, in: best[0], out: best[1], size: Math.round(q.px / 0.72), box: [x.x0, x.y0, x.x1, x.y1].map(Math.round), ...(b.set || b.tease ? { set: true } : {}), ...(b.last !== undefined ? { last: b.last } : {}) });
  lines.push(`${String(best[0]).padStart(4)} to ${String(best[1]).padStart(4)}  ${say}${m.n > 1 ? `   [${m.n} parts]` : ""}`);
}
texts.sort((p, q) => (p.in as number) - (q.in as number)); lines.sort();

// two texts on each other
for (const [i, p] of texts.entries()) for (const q of texts.slice(i + 1)) {
  const a = Math.max(p.in as number, q.in as number), e = Math.min(p.out as number, q.out as number); if (e - a < 4 || p.set || q.set) continue;
  const f = Math.floor((a + e) / 2), A = see(byId(film, p.id as string), f), B = see(byId(film, q.id as string), f); if (!A.read || !B.read) continue;
  const near = A.mids.some((u) => B.mids.some((v) => Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.3 * Math.min(A.px, B.px))); if (near) F(`"${p.say}" and "${q.say}" lie on each other at frame ${f}`);
}
// ---------- the sounds of the cuts
const auto: Sound[] = [];
if (film.auto !== false) {
  const notes = film.auto?.notes ?? ["D3", "A3", "D4"], lift = film.auto?.db ?? 0; let n = 0;
  const put1 = (f: number, s: string, db: number, o: Partial<Sound> = {}) => { if (f >= 0 && f < film.frames) auto.push({ f: Math.round(f), s, db: db + lift, note: notes[n++ % notes.length]!, ...o }); };
  for (const b of film.bodies) for (const m of (b.moves ?? []) as Move[]) {
    if (m.lands) put1(m.at + (m.len ?? 10), m.lands, -20); if (m.sound === false) continue; const len = m.len ?? 10, n1 = make(film, b.id).dims[0]!, e = m.at + len + (m.step ?? 0) * (m.part === undefined && m.step ? n1 - 1 : 0);
    if (typeof m.sound === "string") put1(m.at, m.sound, -24, { len });
    else if (m.do === "cut") put1(m.at, "slice", -23, { len });
    else if (m.do === "hit") put1(m.at, "knock", -19);
    else if (m.do === "turn") for (let k = 0; k < n1; k++) put1(m.at + k * (m.step ?? 0) + len * 0.5, "flap", -26);
    else if (m.do) continue;
    else if (m.curve === "jam") { put1(m.at + 0.2 * len, "stick", -22); put1(m.at + 0.5 * len, "stick", -26); put1(m.at + 0.8 * len, "stick", -24); }
    else if (m.curve === "click" && (m.along !== undefined || m.apart !== undefined || m.dx !== undefined || m.dy !== undefined)) put1(e, "latch", -17);
    else if (m.along !== undefined || m.apart !== undefined) put1(m.at, "slide", -31, { len: len + 4 });
  }
  const seen = new Map<string, Sound>(); for (const s of auto.sort((p, q) => p.f - q.f)) { const k = s.s + Math.floor(s.f / 2); if (!seen.has(k)) seen.set(k, s); } auto.splice(0, auto.length, ...seen.values());
}
const root = path.resolve(import.meta.dir, ".."), dir = path.join(root, "reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, grounds: [[film.look.ground, 0]], texts, bed: film.bed ?? [], sounds: [...auto, ...(film.sounds ?? [])].sort((p, q) => p.f - q.f), ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
if (!quiet) { console.log("when each word can be read:"); lines.forEach((l) => console.log("  " + l)); console.log(`${auto.length} sounds made from the cuts; reels/${film.id}/film.json written`); }
stop(); console.log("clean");
