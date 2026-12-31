/** Check a motion-ribbed-glass film from its data and write its film.json.
 *
 *   cd studio && bun ../tools/glass_check.ts src/v4/reel<NN>/film.ts [--starter] [--at 120]
 *
 * Works from the same optics as the picture, without a render: from when to when each word is broken, readable and whole; contrast against what stands behind it;
 * safe area; words on each other; ribs that are too thin or too fast; a lens or pane edge that rests on a word; arrivals without a sound. Writes reels/<id>/film.json
 * for flow_check.py (reading time, digits, rests) and flow_sound.py. `tease: true` on a word: it is never meant to be whole. `loose: true`: it may run off the frame.
 * --at prints every value of panes, lenses and words at that frame. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dir, ".."), kit = path.join(root, "studio/src/v4/kits/ribbed-glass");
const args = process.argv.slice(2), starter = args.includes("--starter"), atArg = args.indexOf("--at");
if (!args[0]) { console.error("usage: bun ../tools/glass_check.ts <film.ts> [--starter] [--at frame]"); process.exit(2); }
const K = await import(path.join(kit, "film.ts")), O = await import(path.join(kit, "optics.ts")), E = await import(path.join(kit, "ease.ts")), R = await import(path.join(kit, "speed.ts")), T = await import(path.join(kit, "type.ts"));
const mod = await import(path.resolve(args[0])), film = mod.film;
if (!film) { console.error("FAULT the file exports no `film`"); process.exit(1); }
const bad: string[] = [], note: string[] = [];
const name = (w: any) => `"${String(w.say).replaceAll("\n", " / ").replaceAll("ı", "i")}"`;
const stop = () => { console.log([...note.map((n) => "NOTE " + n), ...bad.map((b) => "FAULT " + b)].join("\n") || "clean"); process.exit(bad.length ? 1 : 0); };

// ---- names and types: a wrong value must say what is wrong
const CURVES = ["hand", "glide", "soft", "sag", "fall", "even", "cut"];
const KEYS: Record<string, string[]> = {
  film: ["id", "frames", "rest_from", "face", "room", "forms", "words", "panes", "lenses", "grounds", "bed", "sounds", "fx_db", "bed_db"],
  room: ["ground", "ink"], pane: ["name", "in", "out", "profile", "hinge", "still", "edge", "tint", "stain", "keys"], paneKey: ["x", "y", "w", "h", "rib", "angle", "open", "power", "light", "stain"],
  lens: ["name", "in", "out", "clears", "edge", "keys"], lensKey: ["x", "y", "r", "mag"], form: ["name", "kind", "in", "out", "keys", "line", "round", "slip", "facet", "front", "within"], formKey: ["x", "y", "r", "w", "h", "rot", "soft", "far", "color", "a"],
  word: ["say", "in", "out", "x", "y", "size", "wght", "wdth", "track", "pairs", "font", "align", "lead", "far", "color", "keys", "how", "go", "slip", "facet", "on", "front", "last", "loose", "tease", "through", "side"], wordKey: ["x", "y", "s", "far", "color", "a"],
  slip: ["at", "from", "to", "step", "len", "order", "curve"], facet: ["a", "b"],
};
const only = (where: string, o: any, kind: string) => { for (const k of Object.keys(o)) if (!KEYS[kind]!.includes(k)) bad.push(`${where}: there is no "${k}"; it can have ${KEYS[kind]!.join(" ")}`); };
const oneOf = (where: string, v: any, list: string[]) => { if (v !== undefined && !list.includes(v)) bad.push(`${where} is "${v}", can be ${list.join(" ")}`); };
const frame = (where: string, v: any) => { if (v !== undefined && typeof v !== "number") bad.push(`${where} must be a frame, a plain number, not ${JSON.stringify(v)}`); };
const hexy = (where: string, v: any) => { if (v !== undefined && !/^#[0-9a-fA-F]{6}$/.test(String(v))) bad.push(`${where} must be a colour like "#1F2B57", not ${JSON.stringify(v)}`); };
const keys = (where: string, list: any, kind: string) => {
  if (!Array.isArray(list) || !list.length) return void bad.push(`${where} must be a list with at least one key, for example [{ at: 0, x: 540 }]`);
  list.forEach((k: any, i: number) => {
    for (const [n, v] of Object.entries(k)) { if (["at", "len", "curve"].includes(n)) continue; if (!KEYS[kind]!.includes(n)) bad.push(`${where}, key at ${k.at}: there is no "${n}"; it can have ${KEYS[kind]!.join(" ")}`); else if (["color", "ground", "ink"].includes(n)) hexy(`${where}, ${n} at ${k.at}`, v); else if (typeof v !== "number" || !Number.isFinite(v)) bad.push(`${where}, ${n} at ${k.at} must be a number, not ${JSON.stringify(v)}`); }
    frame(`${where}, at`, k.at ?? "nothing"); oneOf(`${where}, curve at ${k.at}`, k.curve, CURVES);
    if (i && k.at < list[i - 1].at) bad.push(`${where}: the key at ${k.at} stands after the one at ${list[i - 1].at}; keys must be in order of time`);
  });
};
only("film", film, "film");
for (const n of ["id", "frames", "rest_from", "room", "words", "panes", "grounds", "bed", "sounds"]) if (film[n] === undefined) bad.push(`film.${n} is missing`);
if (bad.length) stop();
keys("room", film.room, "room");
film.panes.forEach((p: any) => { const w = `pane "${p.name}"`; if (!p.name) bad.push("a pane has no name"); only(w, p, "pane"); keys(w, p.keys, "paneKey"); oneOf(`${w}, profile`, p.profile, ["flute", "reed", "split"]); oneOf(`${w}, hinge`, p.hinge, ["left", "right"]); hexy(`${w}, edge`, p.edge); hexy(`${w}, tint`, p.tint); });
(film.lenses ?? []).forEach((p: any) => { const w = `lens "${p.name}"`; only(w, p, "lens"); keys(w, p.keys, "lensKey"); hexy(`${w}, edge`, p.edge); });
const slips = (w: string, s: any) => s?.forEach((k: any) => { only(`${w}, slip`, k, "slip"); frame(`${w}, slip at`, k.at); oneOf(`${w}, slip order`, k.order, ["left", "right", "middle", "loose"]); oneOf(`${w}, slip curve`, k.curve, CURVES); });
(film.forms ?? []).forEach((q: any, i: number) => { const w = `form ${q.name ? `"${q.name}"` : i}`; only(w, q, "form"); oneOf(`${w}, kind`, q.kind ?? "nothing", ["disc", "slab", "ring", "bar"]); keys(w, q.keys, "formKey"); slips(w, q.slip); if (q.facet) keys(`${w}, facet`, q.facet, "facet"); });
film.words.forEach((q: any) => {
  const w = name(q); only(w, q, "word"); for (const n of ["say", "in", "out", "x", "y", "size"]) if (q[n] === undefined) bad.push(`${w}: ${n} is missing`);
  frame(`${w}, in`, q.in); frame(`${w}, out`, q.out); hexy(`${w}, color`, q.color); oneOf(`${w}, how`, q.how, ["condense", "cut", "fade"]); oneOf(`${w}, go`, q.go, ["condense", "cut", "fade"]); oneOf(`${w}, align`, q.align, ["c", "l", "r"]);
  for (const n of [q.through, q.side?.lens]) if (n !== undefined && !(film.lenses ?? []).some((l: any) => l.name === n)) bad.push(`${w}: "${n}" names no lens`); oneOf(`${w}, side keep`, q.side?.keep, ["left", "right"]);
  if ((q.through || q.side) && (q.on || q.front)) bad.push(`${w}: through and side need a word behind the glass, not one with on or front`);
  if (q.keys) keys(w, q.keys, "wordKey"); slips(w, q.slip); if (q.facet) keys(`${w}, facet`, q.facet, "facet"); if (q.on && !film.panes.some((p: any) => p.name === q.on)) bad.push(`${w}: on "${q.on}" names no pane`);
  try { T.layout(String(q.say).split("\n")[0], K.styleOf(film, q)); } catch (e: any) { bad.push(e.message); }
});
film.sounds.forEach((s: any) => { if (!Number.isInteger(s.f) || s.f < 0 || s.f >= film.frames) bad.push(`sound ${s.s} on frame ${s.f}: must be a whole frame inside the film`); });
if (bad.length) stop();

if (atArg >= 0) { const f = Number(args[atArg + 1]); console.log(JSON.stringify({ frame: f, panes: K.panesAt(film, f), lenses: K.lensesAt(film, f), forms: (film.forms ?? []).filter((q: any) => f >= (q.in ?? 0) && f < (q.out ?? 1e9)).map((q: any) => ({ name: q.name, ...K.formAt(q, f) })), words: film.words.filter((w: any) => f >= w.in && f < w.out).map((w: any) => { const { pane, ...q } = K.wordAt(film, w, f); return { say: w.say, ...q, box: K.boxOf(film, w, f).map(Math.round), ...K.breakOf(film, w, f) }; }) }, null, 1)); process.exit(0); }

// ---- what stands behind a letter, as linear light
const lum = (c: number[]) => 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!, ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const inForm = (q: any, k: any, x: number, y: number) => { const X = x - k.x, Y = y - k.y, r = (k.rot * Math.PI) / 180, a = Math.abs(X * Math.cos(r) + Y * Math.sin(r)), b = Math.abs(-X * Math.sin(r) + Y * Math.cos(r)), d = Math.hypot(X, Y); const e = q.kind === "disc" ? d - k.r : q.kind === "ring" ? Math.abs(d - k.r) - (q.line ?? 40) / 2 : Math.max(a - k.w / 2, b - k.h / 2); return k.a * E.clamp(0.5 - e / Math.max(1.2, k.soft)); };
const behind = (f: number, x: number, y: number, h: any, front = false) => { let c = E.linear(K.roomAt(film, f).ground); for (const q of film.forms ?? []) { if (f < (q.in ?? 0) || f >= (q.out ?? 1e9) || (front && q.front) || q.name === "stem") continue; const k = K.formAt(q, f), a = q.front ? inForm(q, k, x, y) : inForm(q, k, h.bx + h.dx * k.far, h.by + h.dy * k.far), p = E.linear(k.color); c = c.map((v: number, i: number) => v + (p[i] - v) * a) as any; } return c; };

const texts = film.words.map((w: any) => {
  const a = Math.max(0, w.in), z = Math.min(w.out, film.frames);
  if (z <= a) { bad.push(`${name(w)} is never on screen (in ${w.in}, out ${w.out})`); return null; }
  const st = Array.from({ length: z - a }, (_, i) => K.breakOf(film, w, a + i)), rib = (f: number) => Math.min(120, ...K.panesAt(film, f).map((p: any) => p.rib));
  // a word that leaves with its pane counts only while it is in the frame
  const inside = (f: number) => { const b = K.boxOf(film, w, f); return b[2] > 0 && b[0] < 1080 && b[3] > 0 && b[1] < 1700 && (w.loose || (b[0] >= 30 && b[2] <= 1050)); };
  const read = st.map((s: any, i: number) => s.a > 0.85 && (s.off < rib(a + i) * 0.3 || s.part > 0.93) && inside(a + i)), whole = st.map((s: any) => s.whole);
  let run = 0, best = 0, from = -1; read.forEach((v: boolean, i: number) => { run = v ? run + 1 : 0; if (run > best) { best = run; from = a + i - run + 1; } });
  const wf = whole.indexOf(true), broken = st.filter((s: any) => s.a > 0.3 && !s.whole).length, n = whole.filter(Boolean).length, words = w.say.split(/\s+/).length, want = 10 + 4 * words;
  if (!w.tease && best < want) bad.push(`${name(w)} can be read for ${best} frames in a row, needs ${want}: bring far to 0 sooner, move the pane off, or let it stay (tease: true if it is never meant to be read)`);
  // contrast, in the middle of the time in which it can be read
  let con = 99; const m0 = from < 0 ? Math.floor((a + z) / 2) : from + Math.floor(best / 2);
  for (const f of [m0, Math.max(a, m0 - 10), Math.min(z - 1, m0 + 10)]) {
    const q = K.wordAt(film, w, f), at = O.opticOf(K.panesAt(film, f), K.lensesAt(film, f)), h = O.hit(), cs: number[] = [];
    for (const o of K.linesOf(film, w)) for (const g of o.l.glyphs) { if (/[.,'’…]/.test(g.ch)) continue; const x = q.x + q.s * (o.x + (g.x0 + g.x1) / 2), y = q.y + q.s * (o.y + (g.y0 + g.y1) / 2); if (x < 0 || x > 1080 || y < 0 || y > 1920) continue; at(x, y, h); if (w.on || w.front) { h.bx = x; h.by = y; h.dx = h.dy = 0; } cs.push(ratio(lum(E.linear(q.color)), lum(behind(f, x, y, h, w.front)))); }
    cs.sort((p, q) => p - q); if (cs.length) con = Math.min(con, cs[Math.floor(cs.length * 0.1)]!);
  }
  // measured on the last readable frame on which the word stands still: one that leaves together with its sheet is not at fault
  let mid = Math.min(z - 1, from < 0 ? m0 : from + best - 1); if (from >= 0) for (let f = mid; f > from; f--) { const p = K.boxOf(film, w, f), q = K.boxOf(film, w, f - 1); if (p[3]! > 0 && p[1]! < 1920 && p.every((v: number, i: number) => Math.abs(v - q[i]!) < 0.6)) { mid = f; break; } }
  const box = K.boxOf(film, w, mid).map(Math.round), size = Math.round(w.size * K.wordAt(film, w, mid).s), need = size >= 90 ? 3 : 4.5;
  if (!w.tease && con < need) bad.push(`${name(w)} has contrast ${con.toFixed(1)} where it is weakest, needs ${need}: another colour, or move the form behind it`);
  if (!w.loose && !w.tease && (box[0]! < 70 || box[2]! > 1010 || box[1]! < 270 || box[3]! > 1300)) bad.push(`${name(w)} leaves the safe area (x 70 to 1010, y 270 to 1300): left ${box[0]}, top ${box[1]}, right ${box[2]}, bottom ${box[3]}`);
  if (w.tease && broken < 6) note.push(`${name(w)} is a tease but is never broken: is there a pane in front of it, and is far above 20?`);
  if (!w.on && !w.front && (w.far ?? 0) > 3 && st.every((s: any) => s.off < 1.6 || s.a < 0.3)) note.push(`${name(w)} has far ${w.far}, but no glass ever stands before it`);
  if (w.slip && !Array.from({ length: z - a }, (_, i) => a + i).some((f) => K.panesAt(film, f).length)) bad.push(`${name(w)} slips, but there is no pane whose ribs could carry it`);
  // the edge of a pane, or a lens, that comes to rest across the word
  let cut = 0; for (let f = a; f < z; f++) { const b = K.boxOf(film, w, f); if (!w.on && !w.front) for (const p of K.panesAt(film, f)) { if (Math.abs(p.angle) > 2 || p.open > 1 || K.wordAt(film, w, f).far < 6) continue; for (const e of [p.x - p.w / 2, p.x + p.w / 2]) if (e > b[0] + 12 && e < b[2] - 12) { cut++; break; } } }
  if (cut > 40 && !w.tease) note.push(`the edge of a pane stands across ${name(w)} for ${cut} frames: only right if half a word is the idea`);
  const inFrame = from < 0 ? a : Math.max(a, from);
  return { say: w.say.replaceAll("\n", " ").replaceAll("ı", "i"), in: inFrame, out: w.out >= film.frames ? film.frames : from < 0 ? z : Math.min(z, inFrame + best), size, box, ...(w.last !== undefined ? { last: w.last } : {}), ...(w.loose || w.tease ? { set: true } : {}), ...(w.tease ? { tease: true } : {}), shown: [a, z], broken, whole: wf < 0 ? null : [a + wf, n], contrast: +con.toFixed(1) };
});
// words on each other while both are whole
film.words.forEach((w: any, i: number) => film.words.slice(i + 1).forEach((v: any) => {
  if (w.facet && v.facet) return;
  let n = 0, at = 0; for (let f = Math.max(w.in, v.in); f < Math.min(w.out, v.out, film.frames); f++) { const p = K.boxOf(film, w, f), q = K.boxOf(film, v, f); if (Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > 4 && Math.min(p[3], q[3]) - Math.max(p[1], q[1]) > 4 && K.wordAt(film, w, f).a > 0.5 && K.wordAt(film, v, f).a > 0.5 && !(w.slip || v.slip)) { n++; at = f; } }
  if (n > 5 && !((w.side || w.through) && (v.side || v.through)) && !(w.through && v.front)) bad.push(`${name(w)} and ${name(v)} lie on each other for ${n} frames, last at ${at}`);
}));
// ribs
let fast = 0, fastAt = 0; for (let f = 0; f < film.frames; f++) { const v = R.ribSpeed(film, f); if (v > fast) { fast = v; fastAt = f; } }
let quick = 0; for (let f = 0; f < film.frames; f++) quick = Math.max(quick, 0) + (R.ribSpeed(film, f) > 0.6 ? 1 : 0);
if (quick > 26) note.push(`ribs run faster than 0.6 of their width per frame in ${quick} frames (the kit blends them): longer glides, wider ribs, or still: true`);
film.panes.forEach((p: any) => { for (let f = Math.max(0, p.in ?? 0); f < Math.min(p.out ?? film.frames, film.frames); f += 3) { const s = K.paneAtFrame(p, f); if (s.rib < 36 && s.power > 0.1) { bad.push(`pane "${p.name}" has ribs of ${s.rib.toFixed(0)} px at frame ${f}: under 36 they flicker on a phone, use 44 to 96`); break; } } });
// a full pane that shows its corners while it turns
film.panes.forEach((p: any) => { for (let f = Math.max(0, p.in ?? 0); f < Math.min(p.out ?? film.frames, film.frames); f += 2) { const s = K.paneAtFrame(p, f), t = (s.angle * Math.PI) / 180; if (Math.abs(Math.sin(2 * t)) < 0.05 && Math.abs(s.angle) < 80) continue; const start = K.paneAtFrame(p, p.in ?? 0); if (start.w < 1080 || start.h < 1900) break;
  const open = [[0, 0], [1080, 0], [0, 1920], [1080, 1920]].some(([x, y]) => { const X = x! - s.x, Y = y! - s.y; return Math.abs(X * Math.cos(t) + Y * Math.sin(t)) > s.w / 2 || Math.abs(-X * Math.sin(t) + Y * Math.cos(t)) > s.h / 2; });
  if (open && Math.abs(s.x - 540) < 200 && Math.abs(s.y - 960) < 200) { note.push(`pane "${p.name}" shows a corner or a gap at frame ${f}: a pane that turns and must fill the frame needs w: 2320, h: 2320`); break; } } });
const glass = Array.from({ length: film.frames }, (_, f) => (K.panesAt(film, f).some((p: any) => p.power > 0.05 && p.x + p.w / 2 > 0 && p.x - p.w / 2 < 1080 && p.y + p.h / 2 > 0 && p.y - p.h / 2 < 1920) || K.lensesAt(film, f).some((l: any) => l.x + l.r > 0 && l.x - l.r < 1080) ? 1 : 0)).reduce((a: number, b: number) => a + b, 0) / film.frames;
if (glass < 0.6) note.push(`glass is on screen for only ${Math.round(100 * glass)} percent of the film`);
// brightness, for strobing
const grid = [180, 540, 900].flatMap((x) => [300, 620, 940, 1260, 1600].map((y) => [x, y])), h = O.hit();
const mean = Array.from({ length: film.frames }, (_, f) => { const at = O.opticOf(K.panesAt(film, f), K.lensesAt(film, f)); return grid.reduce((s, [x, y]) => { at(x!, y!, h); return s + Math.pow(lum(behind(f, x!, y!, h)), 1 / 2.2); }, 0) / grid.length; });
const turns: number[] = []; for (let f = 0; f + 5 < mean.length; f++) if (Math.abs(mean[f + 5]! - mean[f]!) > 0.16) { turns.push(f + 2); f += 9; }
turns.forEach((t, i) => { if (turns[i + 2] !== undefined && turns[i + 2]! - t < 30) bad.push(`three strong changes of light between ${t} and ${turns[i + 2]}`); });
// something moves at once
const sig = (f: number) => JSON.stringify([K.panesAt(film, f), K.lensesAt(film, f), film.words.filter((w: any) => f >= w.in && f < w.out).map((w: any) => { const q = K.wordAt(film, w, f); return [q.x, q.y, q.far, q.a, w.slip && K.slipOf(w.slip, 0, f)]; }), (film.forms ?? []).map((q: any) => K.formAt(q, f))]);
if (sig(1) === sig(11)) note.push("nothing moves in the first 12 frames: the film must start with a movement");
if (sig(film.frames - 24) === sig(film.frames - 1)) note.push("nothing moves in the last 24 frames");
if (starter) note.push("starter: no film.json written");
else { const out = path.join(root, "reels", film.id); mkdirSync(out, { recursive: true }); const { frames, rest_from, grounds, bed, sounds, fx_db, bed_db } = film; writeFileSync(path.join(out, "film.json"), JSON.stringify({ frames, rest_from, texts: texts.filter(Boolean), grounds, bed, sounds, fx_db, bed_db }, null, 1) + "\n"); }
console.log(`fastest ribs ${fast.toFixed(2)} of a rib per frame at ${fastAt}   glass on screen ${Math.round(100 * glass)} %   strong changes of light at ${turns.join(" ") || "none"}`);
console.log("readable: no part is further than 0.3 ribs from its place, or 93 percent is whole; whole from: first frame without any break");
console.log("shown        readable     broken  whole from  contrast   px  text");
texts.filter(Boolean).forEach((t: any) => console.log(`${String(t.shown[0]).padStart(4)} to ${String(t.shown[1]).padEnd(4)} ${t.tease ? "tease       " : `${String(t.in).padStart(4)} to ${String(t.out).padEnd(4)}`} ${String(t.broken).padStart(5)}  ${String(t.whole ? t.whole[0] : "never").padStart(9)}  ${String(t.contrast).padStart(8)} ${String(t.size).padStart(4)}  ${t.say}`));
stop();
