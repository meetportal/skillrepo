/** Checks a motion-one-bit film without a browser: every name and value, where text stands, what can be read when, how many points flip, brightness.
 *  bun ../tools/bit_check.ts src/v4/reel<NN>/film.ts [--scene]      from studio/. Writes reels/<id>/film.json for the sound and flow_check.
 *  --scene: a film of ten seconds or less. Exit code 1 if a line starts with FAULT. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CURVES } from "../studio/src/v4/kits/one-bit/ease";
import { boxOf, build, CELLS, H, held, inksAt, keyed, poseOf, renderGrid, sceneAt, textOut, W } from "../studio/src/v4/kits/one-bit/engine";
import { FACES, setLine } from "../studio/src/v4/kits/one-bit/type";
import type { Body, Film, Scene } from "../studio/src/v4/kits/one-bit/types";

const file = process.argv[2], short = process.argv.includes("--scene");
if (!file) { console.error("bun ../tools/bit_check.ts src/v4/reel<NN>/film.ts [--scene]"); process.exit(1); }
const { film } = (await import(path.resolve(file))) as { film: Film };
const bad: string[] = [], note: string[] = [];
const face = film.face ?? "chivo";

// ---- names and values
const COMMON = "id kind x y z turn lean tip s move from to albedo level edge pivot shadow set";
const KINDS: Record<string, [need: string, may: string]> = {
  ball: ["r", ""], dome: ["r", ""], box: ["w h d", "round print back"], letter: ["w", "h d print back"], can: ["r h", ""], cone: ["r h", ""], slope: ["w h d", ""], steps: ["n w h d", ""],
  profile: ["points d", ""], ring: ["r thick", ""], word: ["say size", "d face track lies crisp color"], relief: ["a b w h", "size sizeB face track lead ghost"],
};
const list = (s: string) => s.split(" ").filter(Boolean);
const keys = (o: object, may: string, where: string) => { for (const k of Object.keys(o)) if (!list(may).includes(k)) bad.push(`${where}: "${k}" does not exist here; there are: ${list(may).join(", ")}`); };
const num = (o: Record<string, unknown>, names: string, where: string) => { for (const k of list(names)) if (o[k] !== undefined && (typeof o[k] !== "number" || !Number.isFinite(o[k]))) bad.push(`${where}: ${k} must be a number, it is ${JSON.stringify(o[k])}`); };
const colour = (c: unknown, where: string) => { if (typeof c !== "string" || !/^#[0-9a-fA-F]{6}$/.test(c)) bad.push(`${where}: ${JSON.stringify(c)} is no colour; write it as "#1E2C6E"`); };
const keyList = (ks: { at: number; len?: number; curve?: string }[] | undefined, may: string, where: string) => {
  if (!ks) return;
  if (!Array.isArray(ks)) { bad.push(`${where} must be a list of keys: [{ at: 0, ... }]`); return; }
  const busy: Record<string, number> = {};
  ks.forEach((k, i) => {
    keys(k, `at len curve ${may}`, `${where}[${i}]`); num(k as never, `at len ${may}`, `${where}[${i}]`);
    if (k.at === undefined) bad.push(`${where}[${i}]: "at" is missing (the frame it begins)`);
    if (k.curve && !(k.curve in CURVES)) bad.push(`${where}[${i}]: no curve "${k.curve}"; there are ${Object.keys(CURVES).join(", ")}`);
    for (const q of Object.keys(k)) if (!["at", "len", "curve"].includes(q)) { if (busy[q] !== undefined && k.at < busy[q]!) bad.push(`${where}[${i}]: ${q} begins at ${k.at}, but the key before it ends at ${busy[q]}`); busy[q] = k.at + (k.len ?? 0); }
  });
};
const cellOk = (c: unknown, where: string) => { if (c !== undefined && !CELLS.includes(c as number)) bad.push(`${where}: cell ${c} does not fit the picture; take ${CELLS.join(", ")}`); };
const faceOk = (f: string | undefined, where: string) => { if (f && !FACES[f]) { bad.push(`${where}: no face "${f}"; there are ${Object.keys(FACES).join(", ")}`); } };
const LAWS = ["ordered", "blue", "lines", "cluster", "diffuse"];
const lawOk = (l: unknown, where: string) => { if (l !== undefined && !LAWS.includes(l as string)) bad.push(`${where}: no law "${l}"; there are ${LAWS.join(", ")}`); };
keys(film, "id frames step cell law face scenes texts rest_from grain bed sounds fx_db bed_db", "film");
faceOk(film.face, "film"); cellOk(film.cell, "film"); lawOk(film.law, "film");
for (const q of ["id", "frames", "scenes", "rest_from"] as const) if (film[q] === undefined) bad.push(`film: "${q}" is missing`);
const step = film.step ?? 3;
film.scenes?.forEach((s, i) => {
  const w = `scenes[${i}]`;
  keys(s, "at ink ground points law cell cells floor ground_light tilt wall light lamp camera soft bodies fields enter swap", w); num(s as never, "at floor tilt wall soft", w);
  colour(s.ink, `${w}.ink`); colour(s.ground, `${w}.ground`); cellOk(s.cell, w); lawOk(s.law, w);
  s.cells?.forEach((c) => cellOk(c.cell, `${w}.cells`));
  if (s.points && !["shade", "light"].includes(s.points)) bad.push(`${w}: points is "shade" or "light", not "${s.points}"`);
  if (i && s.at <= film.scenes[i - 1]!.at) bad.push(`${w} begins at ${s.at}, not after the scene before it`);
  if (!i && s.at !== 0) bad.push("the first scene must begin at 0");
  if (s.at % step) note.push(`${w} begins at ${s.at}, the points step every ${step} frames: it is seen from ${Math.ceil(s.at / step) * step}`);
  if (s.light && s.lamp) bad.push(`${w}: either light (a sun) or lamp, not both`);
  keyList(s.light, "az el power amb", `${w}.light`); keyList(s.lamp, "x y z reach power amb", `${w}.lamp`); keyList(s.camera, "x y zoom", `${w}.camera`);
  if (s.enter) { keys(s.enter, "how len angle soft", `${w}.enter`); if (!["cut", "density", "wipe"].includes(s.enter.how)) bad.push(`${w}.enter: how is "cut", "density" or "wipe", not "${s.enter.how}"`); }
  const ids = new Set<string>();
  s.bodies?.forEach((b, n) => {
    const q = `${w}.bodies[${n}]${b.id ? ` "${b.id}"` : ""}`, k = KINDS[b.kind];
    if (!b.id) bad.push(`${q}: "id" is missing`); if (ids.has(b.id)) bad.push(`${q}: this id is used twice in the scene`); ids.add(b.id);
    if (!k) { bad.push(`${q}: no body "${(b as Body).kind}"; there are ${Object.keys(KINDS).join(", ")}`); return; }
    keys(b, `${COMMON} ${k[0]} ${k[1]}`, q);
    for (const m of list(k[0])) if ((b as unknown as Record<string, unknown>)[m] === undefined) bad.push(`${q}: a ${b.kind} needs "${m}"`);
    if (b.kind === "word" && b.crisp && (b.turn || b.lean || b.tip || b.lies)) bad.push(`${q}: a crisp word stands straight: no turn, lean, tip, lies`);
    num(b as never, "x y z turn lean tip s from to r w h d n size sizeB thick", q); keyList(b.move, "x y z turn lean tip s arc", `${q}.move`);
    if ("face" in b) faceOk(b.face, q);
    for (const p of ["print", "back"] as const) { const v = (b as unknown as Record<string, object>)[p]; if (v) keys(v, "say flap size y face track lead", `${q}.${p}`); }
  });
  s.fields?.forEach((p, n) => { keys(p, "at out x y w h angle keys say size face track", `${w}.fields[${n}]`); keyList(p.keys, "from to x y", `${w}.fields[${n}].keys`); });
});
film.texts?.forEach((t, i) => {
  const w = `texts[${i}] "${t.say}"`;
  keys(t, "say x y size at out align face track color enter len beats clear move set last", w); num(t as never, "x y size at out len track clear last", w); faceOk(t.face, w);
  for (const q of ["say", "x", "y", "size", "at"] as const) if (t[q] === undefined) bad.push(`${w}: "${q}" is missing`);
  if (t.color && !["ink", "ground"].includes(t.color)) colour(t.color, `${w}.color`);
  if (t.enter && !["points", "wipe", "cut"].includes(t.enter)) bad.push(`${w}: enter is "points", "wipe" or "cut", not "${t.enter}"`);
  if (t.align && !["l", "c", "r"].includes(t.align)) bad.push(`${w}: align is "l", "c" or "r"`);
  if (t.beats && t.beats.length !== t.say.split(" ").length) bad.push(`${w}: ${t.beats.length} beats for ${t.say.split(" ").length} words`);
  keyList(t.move, "x y", `${w}.move`);
});
const finish = () => { console.log([...note.map((q) => "NOTE " + q), ...[...new Set(bad)].map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(bad.length ? 1 : 0); };
if (bad.length) finish();

// ---- the film, step by step
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), luma = (h: string) => { const [r, g, b] = rgb(h); return 0.299 * r! + 0.587 * g! + 0.114 * b!; };
const lin1 = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, rel = (h: string) => { const [r, g, b] = rgb(h).map(lin1); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
const contrast = (a: string, b: string) => { const x = rel(a), y = rel(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
film.scenes.forEach((s, i) => { const c = contrast(s.ink, s.ground); if (c < 3) bad.push(`scenes[${i}]: the two inks are too near to each other (${c.toFixed(1)} to 1, needs 3)`); });
type Row = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean; last?: number; how: string };
const read: Row[] = [];
const textsOn = film.texts ?? [];
for (const t of textsOn) { const last = t.last ?? (t.beats ? t.beats[t.beats.length - 1]! : undefined); read.push({ say: t.say, in: t.at, out: Math.min(film.frames, textOut(film, t)), box: boxOf(t, film, t.at + (t.move?.at(-1)?.at ?? 0) + 60).map(Math.round), size: t.size, set: t.set, ...(last !== undefined ? { last } : {}), how: "crisp" }); }
const project = (s: Scene, x: number, y: number, z: number, f: number) => { const a = ((s.tilt ?? 24) * Math.PI) / 180, v = keyed(s.camera, { x: 540, y: 960, zoom: 1 }, f); return [540 + (540 + x - v.x) * v.zoom, 960 + ((s.floor ?? 1400) - y * Math.cos(a) - z * Math.sin(a) - v.y) * v.zoom]; };
const open = new Map<string, Row>();
const seen = (key: string, on: boolean, row: () => Row, f: number) => { const had = open.get(key); if (on && !had) { const r = row(); open.set(key, r); read.push(r); } else if (!on && had) { had.out = f; open.delete(key); } };
const flips: number[] = [], bright: number[] = [], busyText = new Map<string, number>();
let prev: string[] | undefined, prevOn: Uint8Array | undefined, t0 = performance.now();
for (let f = 0; f < film.frames; f += step) {
  const layers = renderGrid(film, f), n = sceneAt(film, f), s = film.scenes[n]!, g = 120;
  // the picture on a fine grid of 2 px is too much; compare on the grid of the top layer, colours and all
  const top = layers[layers.length - 1]!, col: string[] = new Array(top.w * top.h);
  for (let j = 0, k = 0; j < top.h; j++) for (let i = 0; i < top.w; i++, k++) { let l = top, v = top.on[k]!; if (v === 2) { l = layers[0]!; v = l.on[Math.min(l.h - 1, Math.floor(((j + 0.5) * top.cell) / l.cell)) * l.w + Math.min(l.w - 1, Math.floor(((i + 0.5) * top.cell) / l.cell))]!; } col[k] = v ? l.ink : l.ground; }
  let m = 0; const lu = new Map<string, number>(); for (const c of col) { let v = lu.get(c); if (v === undefined) { v = luma(c); lu.set(c, v); } m += v; }
  bright.push(m / col.length);
  flips.push(prev && prev.length === col.length ? col.reduce((a, c, k) => a + (c !== prev![k] ? 1 : 0), 0) / col.length : prev ? 0.5 : 0);
  prev = col; prevOn = top.on;
  for (const t of textsOn) if (!t.set && f >= t.at + (t.len ?? 8) && f < textOut(film, t) - 5) {
    const [x0, y0, x1, y1] = boxOf(t, film, f), c0 = Math.max(0, Math.floor((x0 - 6) / top.cell)), c1 = Math.min(top.w, Math.ceil((x1 + 6) / top.cell)), r0 = Math.max(0, Math.floor((y0 - 6) / top.cell)), r1 = Math.min(top.h, Math.ceil((y1 + 6) / top.cell));
    const mine = !t.color || t.color === "ink" ? inksAt(s, f)[0] : t.color === "ground" ? inksAt(s, f)[1] : t.color; let near = 0, all = 0;
    for (let j = r0; j < r1; j++) for (let i = c0; i < c1; i++) { all++; if (contrast(mine, col[j * top.w + i]!) < 3) near++; }
    if (near / all > 0.03) busyText.set(t.say, Math.max(busyText.get(t.say) ?? 0, near / all));
  }
  for (const b of s.bodies ?? []) {
    if (b.kind !== "word" && b.kind !== "relief") continue;
    const here = f >= (b.from ?? -1) && f < (b.to ?? 1e9), p = poseOf(b, f), sun = keyed(s.light, { az: -50, el: 40, power: 1, amb: 0.04 }, f), lamp = keyed(s.lamp, { x: 0, y: 600, z: -400, reach: 1e6, power: 1, amb: 0.04 }, f), pw = s.lamp ? lamp.power : sun.power;
    if (b.kind === "word") {
      const l = setLine(b.say, b.face ?? face, b.size, b.track), w2 = ((l.x1 - l.x0) / 2) * p.s, hh = b.size * p.s, q = b.lies ? [project(s, p.x - w2, p.y, p.z + hh, f), project(s, p.x + w2, p.y, p.z, f)] : [project(s, p.x - w2, p.y + hh, p.z, f), project(s, p.x + w2, p.y, p.z, f)];
      const box = [q[0]![0]!, q[0]![1]!, q[1]![0]!, q[1]![1]!].map(Math.round), on = here && pw > 0.25 && Math.abs(p.turn) < 50 && box[2]! > 0 && box[0]! < W && box[1]! < H && box[3]! > 0;
      seen(`${n}/${b.id}`, on, () => ({ say: b.say, in: f, out: film.frames, set: b.set, box, size: Math.round(hh), how: b.crisp ? "crisp 3d" : "body" }), f);
      const r = open.get(`${n}/${b.id}`); if (r) r.box = box;
    } else {
      let az = sun.az, el = sun.el;
      if (s.lamp) { az = (Math.atan2(lamp.x - p.x, -(lamp.z - p.z)) * 180) / Math.PI; el = 0; }
      const a = ((az - p.turn) * Math.PI) / 180, ce = Math.cos((el * Math.PI) / 180), la = 0.7071 * ce * (-Math.sin(a) + Math.cos(a)), lb = 0.7071 * ce * (Math.sin(a) + Math.cos(a));
      const size = b.size ?? b.h * 0.5, c = project(s, p.x, p.y + b.h / 2, p.z, f);
      for (const [w, mine, other] of [["a", la, lb], ["b", lb, la]] as const) { const rows = b[w].split("|").filter(Boolean), sz = w === "b" ? b.sizeB ?? size : size, half = Math.max(...rows.map((r) => { const l = setLine(r, b.face ?? face, sz, b.track); return l.x1 - l.x0; })) / 2, hh = (sz * (1 + (b.lead ?? 1.32) * (rows.length - 1))) / 2; seen(`${n}/${b.id}/${w}`, here && pw > 0.3 && mine > 0.52 && other < 0.36, () => ({ say: [...new Set(rows)].join(" "), in: f, out: film.frames, set: b.set, box: [c[0]! - half, c[1]! - hh, c[0]! + half, c[1]! + hh].map(Math.round), size: Math.round(sz), how: `relief ${w}` }), f); }
    }
  }
  const nextScene = film.scenes[n + 1]; if (nextScene && f + step >= nextScene.at) for (const [k, r] of open) { r.out = nextScene.at; open.delete(k); }
}
for (const [say, v] of busyText) bad.push(`"${say}" stands on ${Math.round(v * 100)} % points of its own colour: give it calm ground, or clear: 24`);
const per = 30 / step;
for (let i = 0; i + per <= flips.length; i += per) { const m = flips.slice(i, i + per).reduce((a, b) => a + b, 0) / per; if (m > 0.16) note.push(`from frame ${i * step} a second long ${Math.round(m * 100)} % of the points flip each step: restless, and hard on the small copy`); }
const turns: number[] = []; for (let i = 0; i + 2 < bright.length; i++) if (Math.abs(bright[i + 2]! - bright[i]!) > 45) { turns.push(i * step + step); i += 3; }
turns.forEach((a) => { if (turns.filter((b) => b >= a && b < a + 30).length > 2) bad.push(`more than two strong brightness changes in the second after frame ${a}: ${turns.filter((b) => b >= a && b < a + 30).join(", ")}`); });
const moves = (a: number, b: number) => flips.slice(Math.ceil(a / step), Math.floor(b / step) + 1).some((v) => v > 0.0004) || textsOn.some((t) => (t.at >= a && t.at <= b) || (t.beats ?? []).some((q) => q >= a && q <= b) || (t.move ?? []).some((k) => k.len && k.at < b && k.at + k.len > a));
if (!moves(1, 12)) bad.push("nothing moves in the first 0.4 s");
if (!moves(film.frames - 20, film.frames)) bad.push("the last frames are frozen: let the light creep on, or set one small act into the last second");

const end = film.frames;
read.sort((a, b) => a.in - b.in);
console.log(`${film.id}: ${end} frames, ${film.scenes.length} scenes, step ${step}; points that flip per step: middle ${(100 * [...flips].sort((a, b) => a - b)[Math.floor(flips.length / 2)]!).toFixed(1)} %, most ${(100 * Math.max(...flips)).toFixed(0)} % at ${flips.indexOf(Math.max(...flips)) * step}; strong brightness changes at ${turns.join(", ") || "none"}  (${((performance.now() - t0) / 1000).toFixed(0)} s)`);
console.log("what can be read when:");
for (const r of read) console.log(`  ${String(r.in).padStart(4)} to ${String(r.out).padStart(4)}  ${r.how.padEnd(8)} ${String(Math.round(r.size)).padStart(4)} px  x ${r.box[0]} to ${r.box[2]}, y ${r.box[1]} to ${r.box[3]}   ${r.say}`);
for (const r of read) {
  if (/\d/.test(r.say)) bad.push(`digit in "${r.say}"`);
  if (!r.set && (r.box[0]! < 70 || r.box[2]! > 1010 || r.box[1]! < 270 || r.box[3]! > 1300)) bad.push(`"${r.say}" leaves the safe area (x 70 to 1010, y 270 to 1300): ${r.box}`);
  if (r.size < 44) bad.push(`"${r.say}" is ${Math.round(r.size)} px, needs 44`);
  if (!r.how.startsWith("crisp") && r.size < 14 * (film.cell ?? 8)) note.push(`"${r.say}" is made of points and only ${Math.round(r.size / (film.cell ?? 8))} points high: 14 at least, 25 look good`);
  const need = 10 + 6 * r.say.split(" ").length;
  if (r.last !== undefined) { if (r.out - r.last < 8) bad.push(`"${r.say}" leaves ${r.out - r.last} frames after its last word, needs 8`); } else if (r.out - r.in < need) bad.push(`"${r.say}" can be read for ${r.out - r.in} frames, needs ${need}`);
}
if (end - film.rest_from < (short ? end / 3 : 75)) bad.push(`the last information arrives ${end - film.rest_from} frames before the end, needs ${short ? Math.round(end / 3) : 75}`);
if (!short && (end < 540 || end > 840)) bad.push(`length ${end} frames, wanted 540 to 840 (one scene: --scene)`);
const SOUNDS = "tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat sheet crease land pat stamp tear swish switch sift".split(" ");
for (const c of film.sounds ?? []) { const q = c as { s: string; f: number }; if (!SOUNDS.includes(q.s)) bad.push(`no sound "${q.s}"; there are ${SOUNDS.join(", ")}`); if (q.f === undefined) bad.push(`sound "${q.s}": "f" is missing (the frame)`); }
const dir = path.join(import.meta.dir, "../reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: end, rest_from: film.rest_from, step, grain: film.grain ?? -34, fx_db: film.fx_db, bed_db: film.bed_db, grounds: film.scenes.filter((s, i) => !i || s.ground !== film.scenes[i - 1]!.ground).map((s) => [s.ground, s.at]), inks: film.scenes.map((s) => [s.at, s.ink, s.ground, s.swap ?? []]), texts: read, bed: film.bed ?? [], sounds: film.sounds ?? [], flips: flips.map((v) => +v.toFixed(4)) }, null, 0).replaceAll("},{", "},\n{"));
finish();
