/** Names, values, what can be read when, half words, overlaps, contrast, contacts; writes reels/<id>/film.json for the sound and flow_check.py.
 *  From studio/:  bun ../tools/edge_check.ts src/v4/reel<NN>/film.ts [--quiet]        A line that starts with FAULT must go; exit code 1. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Film, Sound, Word, cameraAt, colourOf, cutsOf, edgeAt, edgeById, letterM, life, lookAt, mul, over, pushesOf, put, setOf, stateOf } from "../studio/src/v4/kits/hidden-edge/film";
import { CURVES, clamp } from "../studio/src/v4/kits/hidden-edge/ease";

const file = process.argv[2]; if (!file || !existsSync(file)) { console.error("usage, from studio/: bun ../tools/edge_check.ts src/v4/reel<NN>/film.ts"); process.exit(2); }
const quiet = process.argv.includes("--quiet");
const film = (await import(path.resolve(file))).film as Film;
const bad = new Set<string>(), note = new Set<string>();
const F = (s: string) => bad.add(s), N = (s: string) => note.add(s);
const stop = () => { for (const s of note) console.log("NOTE ", s); for (const s of bad) console.log("FAULT", s); if (bad.size) process.exit(1); };

// ---------- names and values
const KEYS = {
  film: "id frames look edges words camera grounds rest_from bed sounds auto fx_db bed_db", look: "ground ink signal face", edge: "id x y shows tilt moves", "edge move": "at len curve x y tilt",
  word: "id say edge cut x y align size track pairs face ink start in out moves stand level on nest with stays loose tease set last", start: "up lift x rot s", move: "at len curve up lift x rot s ink part step from roll spin sound",
  camera: "at len curve v", ground: "at ground ink signal", sound: "f s db note len to pan room", bed: "from to chord db bright fade fall",
};
const keys = (o: object, kind: keyof typeof KEYS, where: string) => { for (const [k, v] of Object.entries(o)) { if (!KEYS[kind].split(" ").includes(k)) F(`${where}: there is no "${k}"; a ${kind} has ${KEYS[kind]}`); if (typeof v === "number" && !Number.isFinite(v)) F(`${where}: "${k}" is ${v}, needs a number`); } };
const colour = (c: string | undefined, where: string, names = true) => { if (c !== undefined && !(names && ["ink", "signal", "ground"].includes(c)) && !/^#[0-9a-fA-F]{6}$/.test(c)) F(`${where}: "${c}" is no colour; write ${names ? '"ink", "signal", "ground" or ' : ""}"#RRGGBB"`); };
const curve = (c: string | undefined, where: string) => { if (c && !(c in CURVES)) F(`${where}: no curve "${c}"; there are ${Object.keys(CURVES).join(" ")}`); };
keys(film, "film", "film"); keys(film.look, "look", "look"); for (const k of ["ground", "ink", "signal"] as const) colour(film.look[k] ?? "missing", `look.${k}`, false);
if (!film.edges?.length) F("film: no edges; write edges: [{ id: \"ledge\", y: 1000 }]");
const ids = new Set<string>();
for (const e of film.edges ?? []) { const w = `edge "${e.id}"`; keys(e, "edge", w); if (ids.has(e.id)) F(`${w} is there twice`); ids.add(e.id); if (e.shows && !["above", "below", "left", "right"].includes(e.shows)) F(`${w}: shows "${e.shows}"; there are above below left right`); for (const m of e.moves ?? []) { keys(m, "edge move", `${w} move at ${m.at}`); curve(m.curve, `${w} move at ${m.at}`); if (m.at === undefined || m.len === undefined) F(`${w}: a move needs "at" and "len"`); } }
const wids = new Set<string>();
for (const w of film.words) {
  const q = `"${w.id}"`; keys(w, "word", q); if (wids.has(w.id)) F(`${q} is there twice`); wids.add(w.id); colour(w.ink, q); if (w.start) keys(w.start, "start", `${q} start`);
  if (!w.size) F(`${q} needs a size in px, for example size: fit("${w.say}", 900, FACE)`); if (/\d/.test(w.say)) F(`${q}: a digit in "${w.say}"`);
  for (const e of [w.edge, ...(w.cut ?? [])]) if (e !== undefined && !film.edges.some((x) => x.id === e)) F(`${q}: no edge "${e}"; there are ${film.edges.map((x) => x.id).join(" ")}`);
  const up = [...pushesOf(w).map((p) => p[0]), Array.isArray(w.with) ? w.with[0] : w.with]; for (const r of up) if (r !== undefined && !film.words.some((x) => x.id === r)) F(`${q} names "${r}", which is no word`);
  const side = film.edges.find((x) => x.id === w.edge)?.shows; if (w.on && (side === "left" || side === "right" || side === "below")) F(`${q}: "on" works only over an edge that shows above`);
  if ((side === "left" || side === "right") && w.y === undefined) F(`${q} comes out of a side: give "y", its base line`); if (!(side === "left" || side === "right") && w.y !== undefined) F(`${q}: "y" is only for words of a left or right edge; the height is that of the edge`);
  let was = -1e9; for (const m of w.moves ?? []) { const at = `${q} move at ${m.at}`; keys(m, "move", at); curve(m.curve, at); colour(m.ink, at); if (typeof m.at !== "number") F(`${at}: "at" must be a frame`); if (m.s !== undefined && m.part !== undefined) F(`${at}: "s" is for the whole word`); if (m.roll && m.x === undefined) F(`${at}: a roll needs "x"`); if (m.up !== undefined && Math.abs(m.up) > 3) F(`${at}: up is ${m.up}; it is a share, 0 hidden to 1 standing; px go into "lift"`); if (!m.part && m.at < was) N(`${at} stands in the list after a later one: the order of the list counts`); if (!m.part) was = Math.max(was, m.at); if (m.at >= (w.out ?? film.frames)) N(`${at}: the word is gone by then`); }
}
film.camera?.forEach((c, i) => { keys(c, "camera", `camera ${i}`); if (c.v?.length !== 3) F(`camera ${i}: v is [x, y, zoom]`); }); film.grounds?.forEach((g, i) => { keys(g, "ground", `ground ${i}`); for (const k of ["ground", "ink", "signal"] as const) colour(g[k], `ground ${i}`, false); });
film.sounds?.forEach((s, i) => keys(s, "sound", `sound ${i}`)); film.bed?.forEach((s, i) => keys(s, "bed", `bed ${i}`));
if (bad.size) stop();
for (const w of film.words) try { setOf(film, w); for (const m of w.moves ?? []) stateOf(film, w.id, Math.max(0, Math.round(m.at) + 1)); } catch (e) { F((e as Error).message); }
if (bad.size) stop();

// ---------- what can be read, frame by frame
const lum = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const contrast = (a: string, b: string) => { const [p, q] = [lum(a), lum(b)].sort((x, y) => y - x); return (p! + 0.05) / (q! + 0.05); };
type L = { v: number; x0: number; y0: number; x1: number; y1: number; lean: number };
type See = { on: boolean; read: boolean; even: boolean; letters: L[]; why: string };
const NEED = { above: 0.6, below: 0.84, left: 0.9, right: 0.9 };
const see = (w: Word, f: number): See => {
  const no: See = { on: false, read: false, even: true, letters: [], why: "" }, [i, o] = life(film, w); if (f < i || f >= o) return no;
  const st = stateOf(film, w.id, f), cam = cameraAt(film, f), cuts = cutsOf(film, w, f), G = setOf(film, w).glyphs;
  const ls = G.map((g): L => {
    const m = letterM(film, w, st, g.i, f), pts = g.pts.map((p) => put(m, p)); let v = 1;
    for (const id of cuts) { const d = pts.map((p) => over(film, id, f, p)), a = Math.min(...d), b = Math.max(...d); v = Math.min(v, clamp(b / Math.max(1, b - a))); }
    const keep = pts.filter((p) => cuts.every((id) => over(film, id, f, p) >= 0)).map((p) => put(cam, p)), k = keep.length ? keep : [[-9999, -9999] as [number, number]];
    return { v, x0: Math.min(...k.map((p) => p[0])), x1: Math.max(...k.map((p) => p[0])), y0: Math.min(...k.map((p) => p[1])), y1: Math.max(...k.map((p) => p[1])), lean: Math.abs(((st.letters[g.i]!.spin % 180) + 180) % 180) + Math.abs(st.letters[g.i]!.rot) };
  });
  const scr = ls.filter((l) => l.v > 0.03 && l.x1 > 2 && l.x0 < 1078 && l.y1 > 2 && l.y0 < 1918); if (!scr.length) return no;
  const vs = ls.map((l) => l.v), even = Math.max(...vs) - Math.min(...vs) < 0.2, out = { on: true, read: false, even, letters: ls };
  const need = cuts.length ? Math.max(...cuts.map((id) => NEED[edgeById(film, id).shows ?? "above"])) : 0.6;
  if (ls.some((l) => l.v > 0 && (l.x0 < -6 || l.x1 > 1086 || l.y0 < -6 || l.y1 > 1926))) return { ...out, why: "a letter is outside the picture" };
  if (vs.filter((v) => v < need).length) return { ...out, why: `only ${Math.round(100 * Math.min(...vs))} % of a letter can be seen, ${100 * need} can be read` };
  const dx = st.letters.map((l) => l.x).sort((a, b) => a - b), mid = dx[dx.length >> 1]!; if (st.letters.some((l) => Math.abs(l.x - mid) > 0.25 * w.size * st.s)) return { ...out, why: "a letter is away from its place" };
  const hs = st.letters.map((l) => l.lift).sort((a, b) => a - b), mh = hs[hs.length >> 1]!; if (st.letters.some((l) => Math.abs(l.lift - mh) > 0.4 * w.size * st.s)) return { ...out, why: "a letter is above or below its place" };
  return { ...out, read: true };
};
const texts: Record<string, unknown>[] = [], lines: string[] = [], seenAll = new Map<string, See[]>();
for (const w of film.words) {
  const s = Array.from({ length: film.frames }, (_, f) => see(w, f)); seenAll.set(w.id, s);
  const runs: [number, number][] = []; let half = 0, halfAt = 0, rest = 0, longest = 0, even = true, why = ""; const moves = new Set((w.moves ?? []).filter((m) => m.up !== undefined).flatMap((m) => Array.from({ length: Math.round(m.len ?? 10) }, (_, i) => Math.round(m.at) + i)));
  s.forEach((q, f) => {
    if (q.read) { const r = runs[runs.length - 1]; if (r && r[1] === f) r[1] = f + 1; else runs.push([f, f + 1]); }
    if (q.on && !q.read) { if (!half) { halfAt = f; even = true; rest = longest = 0; } half++; rest = moves.has(f) ? 0 : rest + 1; longest = Math.max(longest, rest); even &&= q.even; why = q.why; }
    if ((!q.on || q.read || f === film.frames - 1) && half) { const lim = w.tease ? 60 : even ? 30 : 75, steps = (w.moves ?? []).filter((m) => m.up !== undefined && m.at >= halfAt - 2 && m.at < halfAt + half).length; if (half > (steps > 2 && longest < 20 ? 100 : lim) && !w.set) F(`"${w.id}" (${w.say}) stands half behind its edge from ${halfAt} to ${halfAt + half}: ${why}. Under ${lim} frames${w.tease ? "" : ', or "tease: true" (60), or "set: true" if it is only a picture'}`); half = 0; }
  });
  if (!s.some((q) => q.on)) { N(`"${w.id}" (${w.say}) is never on screen`); continue; }
  const joined: [number, number][] = []; for (const r of runs) { const l = joined[joined.length - 1]; if (l && r[0] - l[1] <= 12) l[1] = r[1]; else joined.push([...r]); }
  const best = joined.sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0];
  if (!best) { if (!w.tease && !w.set) F(`"${w.id}" (${w.say}) can never be read: ${s.find((q) => q.why)?.why}. "tease: true" if it is only a look over the edge`); continue; }
  const at = Array.from({ length: best[1] - best[0] }, (_, i) => best[0] + i).filter((f) => s[f]!.read), mid = at[Math.floor(at.length * 0.6)]!, ls = s[mid]!.letters, st = stateOf(film, w.id, mid), z = cameraAt(film, mid)[0] * st.s;
  const g = setOf(film, w), tail = g.y1 > w.size * 0.06, up = edgeById(film, w.edge).shows ?? "above"; if (tail && w.stand === "base" && up === "above" && !w.set) N(`"${w.id}" (${w.say}): stand "base" hides the tails behind the edge; right only when the word is known already`);
  const c = Math.min(...st.letters.map((l) => contrast(colourOf(film, l.ink, mid), lookAt(film, mid).ground))), px = w.size * z; if (!w.set && c < (px < 60 ? 4.5 : 3)) F(`"${w.id}" (${w.say}): ${c.toFixed(1)} to 1 against the ground at frame ${mid}, needs ${px < 60 ? "4.5 (small)" : "3"}`);
  texts.push({ id: w.id, say: w.say, in: best[0], out: best[1], size: Math.round(px), box: [Math.min(...ls.map((l) => l.x0)), Math.min(...ls.map((l) => l.y0)), Math.max(...ls.map((l) => l.x1)), Math.max(...ls.map((l) => l.y1))].map(Math.round), ...(w.set || w.tease ? { set: true } : {}), ...(w.last !== undefined ? { last: w.last } : {}) });
  if (!w.set) lines.push(`${String(best[0]).padStart(4)} to ${String(best[1]).padStart(4)}  ${w.say}`);
}
texts.sort((p, q) => (p.in as number) - (q.in as number)); lines.sort();
// a word handed over to a second one that says the same (another edge, one letter loose) is read through
for (let i = 0; i < texts.length; i++) for (let j = texts.length - 1; j > i; j--) { const p = texts[i]!, q = texts[j]!; if (p.say === q.say && !p.set && !q.set && Math.abs((q.in as number) - (p.out as number)) <= 8) { p.out = q.out; texts.splice(j, 1); } }
// two words on each other, and a letter that runs through another
for (const [i, a] of film.words.entries()) for (const b of film.words.slice(i + 1)) {
  if (a.set && b.set) continue; const A = seenAll.get(a.id)!, B = seenAll.get(b.id)!; let n = 0, at = 0;
  for (let f = 0; f < film.frames; f += 2) { const p = A[f]!, q = B[f]!; if (!p.on || !q.on) continue; if (p.letters.some((u) => u.v > 0.05 && q.letters.some((v) => v.v > 0.05 && Math.min(u.x1, v.x1) - Math.max(u.x0, v.x0) > 0.25 * Math.min(u.x1 - u.x0, v.x1 - v.x0) && Math.min(u.y1, v.y1) - Math.max(u.y0, v.y0) > 0.25 * Math.min(u.y1 - u.y0, v.y1 - v.y0)))) { if (!n) at = f; n += 2; } }
  if (n > 6) F(`"${a.id}" (${a.say}) and "${b.id}" (${b.say}) lie on each other for ${n} frames from ${at}`);
}
for (const w of film.words) { const s = seenAll.get(w.id)!; let n = 0, at = 0; for (let f = 0; f < film.frames; f += 2) { const l = s[f]!.letters; if (s[f]!.on && l.some((u, i) => u.v > 0.05 && l.slice(i + 1).some((v) => v.v > 0.05 && Math.min(u.x1, v.x1) - Math.max(u.x0, v.x0) > 0.35 * Math.min(u.x1 - u.x0, v.x1 - v.x0) && Math.min(u.y1, v.y1) - Math.max(u.y0, v.y0) > 0.3 * Math.min(u.y1 - u.y0, v.y1 - v.y0)))) { if (!n) at = f; n += 2; } } if (n > 4) F(`"${w.id}" (${w.say}): one letter runs through another for ${n} frames from ${at}`); }
// nothing on the screen
{ let n = 0; for (let f = 0; f <= film.frames; f++) { if (f < film.frames && ![...seenAll.values()].some((s) => s[f]!.on)) n++; else { if (n > 14) N(`the picture is empty from ${f - n} to ${f}: a rest, or a hole?`); n = 0; } } }

// ---------- sounds of the edge
const auto: Sound[] = [], contacts: string[] = [];
if (film.auto !== false) {
  const notes = film.auto?.notes ?? ["D3", "A3", "D4"], lift = film.auto?.db ?? 0;
  const pitch = (w: Word) => (w.size > 330 ? notes[0]! : w.size > 170 ? notes[1]! : notes[2] ?? notes[1]!);
  const snd = (w: Word, f: number, s: string, db: number, o: Partial<Sound> = {}) => { if (f >= 0 && f < film.frames) auto.push({ f: Math.round(f), s, db: db + lift, note: pitch(w), ...o }); };
  for (const w of film.words) {
    let prev = w.start?.up ?? 0;
    for (const m of w.moves ?? []) {
      const len = m.len ?? 10, was = prev; if (m.up !== undefined && !m.part) prev = m.up;
      if (m.sound === false || len === 0 || m.at >= (w.out ?? film.frames)) continue; if (typeof m.sound === "string") { snd(w, m.at, m.sound, -24, { len }); continue; }
      const n = setOf(film, w).glyphs.length, k = m.step ? (Array.isArray(m.part) ? m.part.length : m.part?.length ?? n) : 1;
      for (let i = 0; i < k; i++) {
        const a = m.at + i * (m.step ?? 0), quiet = k > 1 ? -5 : 0;
        if (m.roll) { snd(w, a, "roll", -25, { len }); continue; }
        if (m.lift === 0 && m.curve === "fall" && m.up === undefined) { snd(w, a + len, "wood", -17 + quiet); contacts.push(`${a + len} ${w.say} lands`); }
        else if (m.up !== undefined && m.curve === "heave") { for (const t of [0, 0.38, 0.74]) snd(w, a + t * len, "up", -25, { len: 8 }); }
        else if (m.up !== undefined && m.up <= 0.05 && m.curve === "fall") { snd(w, a + len, "cup", -17 + quiet); contacts.push(`${a + len} ${w.say} has fallen in`); }
        else if (m.up !== undefined && m.up <= 0.05) { if (was > 0.05) snd(w, a, "down", -27 + quiet, { len }); }
        else if (m.up !== undefined && m.up >= 0.97 && was < 0.97) { snd(w, a, "up", -28 + quiet, { len }); snd(w, a + 0.55 * len, "stand", -21 + quiet); contacts.push(`${Math.round(a + 0.55 * len)} ${w.say}${k > 1 ? ` letter ${i}` : ""} stands`); }
        else if (m.up !== undefined && Math.abs(m.up - was) > 0.08) snd(w, a, m.up > was ? "up" : "down", -28 + quiet, { len });
        else if (m.x !== undefined && m.up === undefined) snd(w, a, "slide", -30, { len: len + 2 });
      }
    }
    if (w.on) { let was = 0; for (let f = Math.min(...pushesOf(w).map((p) => p[2] ?? 0)); f < film.frames; f++) { const [i, o] = life(film, w); if (f < i || f >= o) continue; const p = stateOf(film, w.id, f).push; if (p > 0 && was === 0 && see(w, f).on) { snd(w, f, "knock", -19); contacts.push(`${f} ${w.say} is pushed`); } was = p; } }
  }
  const m = new Map<string, Sound>(); for (const s of auto.sort((p, q) => p.f - q.f || (q.db ?? 0) - (p.db ?? 0))) { const k = s.s + Math.floor(s.f / 2); if (!m.has(k)) m.set(k, s); } auto.splice(0, auto.length, ...m.values());
}
const root = path.resolve(import.meta.dir, ".."), dir = path.join(root, "reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, grounds: [[film.look.ground, 0], ...(film.grounds ?? []).map((g) => [g.ground, g.at])], texts, bed: film.bed ?? [], sounds: [...auto, ...(film.sounds ?? [])].sort((p, q) => p.f - q.f), ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
if (!quiet) { console.log("when each word can be read:"); lines.forEach((l) => console.log("  " + l)); console.log("contacts (frame): " + [...new Set(contacts)].sort((a, b) => parseInt(a) - parseInt(b)).join(", ")); console.log("edges at the end: " + film.edges.map((e) => { const s = edgeAt(film, e.id, film.frames - 1); return `${e.id} ${e.shows === "left" || e.shows === "right" ? "x " + Math.round(s.x) : "y " + Math.round(s.y)}`; }).join(", ")); console.log(`${auto.length} sounds made from the moves; reels/${film.id}/film.json written`); }
void mul; stop(); console.log("clean");
