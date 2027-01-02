// bun ../tools/frame_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks a live-frame film and writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parallax, Box, boxAt, Camera, copies, CURVES, dotOf, entered, Film, groundOf, isOn, left, livePanes, outsideOf, paneEnd, paneState, PaneState, seenIn, setOf, Thing, toScreen, turn, worldState } from "../studio/src/v4/kits/live-frame/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/frame_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...new Set(note)].map((q) => "NOTE " + q).concat([...new Set(fault)].map((q) => "FAULT " + q)).join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
let film: Film;
try { film = (await import(path.resolve(file))).film as Film; if (!film) throw new Error("the file exports no `film`"); } catch (e) { fault.push((e as Error).message); stop(); }
film = film!;

// 1. names, keys, values
const list = (s: string) => s.split(" ");
const THING = list("id at out x y ink ink2 s sx sy far rot say size align track leading face beats nodot draw enter len leave move with many cut last"), SOUNDS = list("tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat dot lift swish sheet crease land pat stamp tear ink hit braam slam creak yank knock pling");
const KEY = { thing: [...THING, "world", "only"], outside: [...THING, "inside", "over"], pane: list("id at out box view hold shape camera push ground tint world from piece"), move: list("at len curve x y dx dy s sx sy rot step ink"), shape: list("at len box curve"), camera: list("at len curve v pan tilt dolly crane to zoom off"), push: list("at side by len back"), many: list("nx ny dx dy lag grow brick"), look: list("outside inside ink face dark"), sound: list("f s db note to len pan room"), bed: list("from to chord db bright fade fall") };
const keys = (o: object, kind: keyof typeof KEY, where: string) => { for (const k of Object.keys(o)) if (!KEY[kind].includes(k)) fault.push(`${where}: "${k}" is not a key of a ${kind}. Keys: ${KEY[kind].join(" ")}`); };
const colour = (c: unknown, where: string) => { if (c !== undefined && !/^#[0-9a-f]{6}$/i.test(String(c))) fault.push(`${where}: "${c}" is not a colour like #D99A32 (six signs)`); };
const nums = (v: unknown, n: number, where: string, what: string) => { if (v !== undefined && (!Array.isArray(v) || v.length !== n || v.some((q) => typeof q !== "number" || !Number.isFinite(q)))) fault.push(`${where}: give ${n} numbers, ${what}`); };
const timed = (k: { at?: unknown; len?: unknown; curve?: unknown }, where: string) => { if (typeof k.at !== "number") fault.push(`${where}: "at" (the frame it begins) is missing`); if (k.len !== undefined && !(Number(k.len) > 0)) fault.push(`${where}: "len" must be over 0; for a hard change use curve: "cut"`); if (k.curve !== undefined && !(String(k.curve) in CURVES)) fault.push(`${where}: curve "${k.curve}" does not exist. Use ${Object.keys(CURVES).join(", ")}`); };
keys(film.look, "look", "look"); for (const k of ["outside", "inside", "ink"] as const) { if (!film.look[k]) fault.push(`look.${k} is missing`); colour(film.look[k], `look.${k}`); }
for (const [kind, l] of [["thing", film.things], ["outside", film.outside ?? []]] as const) for (const t of l as (Thing & { inside?: string })[]) {
  const w = `${kind} "${t.id}"`; keys(t, kind, w);
  if (l.filter((q) => q.id === t.id).length > 1) fault.push(`two of ${kind} are called "${t.id}"`);
  if ((t.say === undefined) === (t.draw === undefined)) fault.push(`${w}: give either say: "text" or draw: a form, for example disc(120)`);
  if (t.draw && !t.draw.fill && !t.draw.bar) fault.push(`${w}: draw takes a form such as disc(120) or path("M0 0L..."), not a bare string`);
  if (typeof t.x !== "number" || typeof t.y !== "number") fault.push(`${w}: x and y are missing`);
  if (t.size !== undefined && t.say === undefined) fault.push(`${w}: "size" is for "say"; a form is scaled with "s"`);
  if (t.enter && !["rise", "drop", "left", "right", "cut"].includes(t.enter)) fault.push(`${w}: enter "${t.enter}" does not exist. Use rise, drop, left, right, cut`);
  if (t.leave && !["rise", "drop", "left", "right", "cut"].includes(t.leave)) fault.push(`${w}: leave "${t.leave}" does not exist. Use rise, drop, left, right, cut`);
  if (t.leave && t.out === undefined) fault.push(`${w}: "leave" needs "out": the frame it is gone`);
  if (t.out !== undefined && t.out <= (t.at ?? 0)) fault.push(`${w}: out ${t.out} is not after at ${t.at ?? 0}`);
  if (t.beats && t.say !== undefined && t.beats.length !== t.say.split(/\s+/).filter(Boolean).length) fault.push(`${w}: ${t.beats.length} beats for ${t.say.split(/\s+/).length} words`);
  if (t.beats && t.at !== undefined && t.beats[0]! < t.at) fault.push(`${w}: the first beat ${t.beats[0]} lies before at ${t.at}`);
  for (const k of ["ink", "ink2", "inside"] as const) colour(t[k], `${w}, ${k}`);
  for (const m of t.move ?? []) { keys(m, "move", `${w}, move at ${m.at}`); timed(m, `${w}, move`); colour(m.ink, `${w}, move at ${m.at}`); }
  if (t.many) { keys(t.many, "many", `${w}, many`); if (!(t.many.nx > 0 && t.many.ny > 0 && Number.isFinite(t.many.dx) && Number.isFinite(t.many.dy))) fault.push(`${w}: many needs nx, ny, dx, dy`); else if (t.many.nx * t.many.ny > 900) fault.push(`${w}: ${t.many.nx * t.many.ny} copies are too many to draw, 900 at most`); }
  for (const p of t.only ?? []) if (!film.panes.some((q) => q.id === p)) fault.push(`${w}: only "${p}" is not a pane`);
  if (!fault.length) try { if (t.say !== undefined) setOf(film, t); worldState(film, t, 0, l as Thing[]); } catch (e) { fault.push((e as Error).message); }
}
for (const p of film.panes) {
  const w = `pane "${p.id}"`; keys(p, "pane", w); nums(p.box, 4, `${w}, box`, "x, y, width, height on the screen"); nums(p.view, 3, `${w}, view`, "world x, world y, zoom"); colour(p.ground, `${w}, ground`);
  if (film.panes.filter((q) => q.id === p.id).length > 1) fault.push(`two panes are called "${p.id}"`);
  if (p.hold && !["pane", "world"].includes(p.hold)) fault.push(`${w}: hold is "pane" or "world"`);
  if (p.from && p.at === undefined) fault.push(`${w}: a pane with "from" needs "at": the frame it takes over`);
  if (p.piece && (p.piece.length !== 3 || p.piece[0] >= p.piece[1] || !["rows", "columns"].includes(p.piece[2]))) fault.push(`${w}: piece is [which from 0, of how many, "rows" or "columns"]`);
  for (const k of p.shape ?? []) { keys(k, "shape", `${w}, shape at ${k.at}`); timed(k, `${w}, shape`); nums(k.box, 4, `${w}, shape at ${k.at}`, "box: x, y, width, height"); if (!k.box) fault.push(`${w}, shape at ${k.at}: box is missing`); }
  for (const k of p.camera ?? []) { keys(k, "camera", `${w}, camera at ${k.at}`); timed(k, `${w}, camera`); nums(k.v, 3, `${w}, camera at ${k.at}`, "v: world x, world y, zoom"); nums(k.crane, 2, `${w}, camera at ${k.at}`, "crane: world px down, zoom factor"); if (!["v", "pan", "tilt", "dolly", "crane", "to"].some((q) => k[q as keyof Camera] !== undefined)) fault.push(`${w}, camera at ${k.at}: nothing to do. Give v, pan, tilt, dolly, crane or to`); if (k.v && k.v[2] <= 0) fault.push(`${w}, camera at ${k.at}: zoom must be over 0`); if (k.dolly !== undefined && k.dolly <= 0) fault.push(`${w}, camera at ${k.at}: dolly is a factor, 2 is twice as near, 0.5 half`); }
  for (const k of p.push ?? []) { keys(k, "push", `${w}, push at ${k.at}`); timed(k, `${w}, push`); if (!["left", "right", "top", "bottom", "all"].includes(k.side)) fault.push(`${w}, push at ${k.at}: side is left, right, top, bottom or all`); if (typeof k.by !== "number") fault.push(`${w}, push at ${k.at}: "by" (px) is missing`); }
  for (const k of p.tint ?? []) { timed(k, `${w}, tint`); colour(k.ink, `${w}, tint at ${k.at}`); }
  if (!fault.length) try { paneState(film, p, p.at ?? 0); paneState(film, p, film.frames); if (paneEnd(film, p) <= (p.at ?? 0)) fault.push(`${w} ends at ${paneEnd(film, p)}, before it begins. Order panes so that one with "from" comes later`); } catch (e) { fault.push((e as Error).message); }
}
for (const s of film.sounds ?? []) { keys(s, "sound", `sound at ${s.f}`); if (!SOUNDS.includes(s.s)) fault.push(`sound "${s.s}" at ${s.f} does not exist. There are: ${SOUNDS.join(" ")}`); if (!(s.f >= 0 && s.f < film.frames)) fault.push(`sound ${s.s} at ${s.f} lies outside the film`); }
for (const b of film.bed ?? []) { keys(b, "bed", `bed at ${b.from}`); if (!b.chord?.length || b.chord.some((n) => !/^[A-G][#b]?\d$/.test(n))) fault.push(`bed at ${b.from}: chord is a list of notes like "D3", "F#4"`); }
if (fault.length) stop();

// 2. frame by frame: words against edges, empty panes, room
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const cutBox = (a: Box, b: Box): Box => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])], area = (b: Box) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
const asBox = (s: PaneState): Box => [s.box[0], s.box[1], s.box[0] + s.box[2], s.box[1] + s.box[3]], SCREEN: Box = [0, 0, 1080, 1920];
type Text = { say: string; in: number; out: number; box: number[]; size: number; last?: number; cut?: boolean };
type Run = { from: number; n: number; told: boolean };
const texts: Text[] = [], open = new Map<string, Text>(), rest = new Map<string, Run>(), before = new Map<string, Box>(), empty = new Map<string, number>(), ever = new Set<string>();
const count = (m: Map<string, Run>, k: string, on: boolean, f: number) => { if (!on) { m.delete(k); return null; } const r = m.get(k) ?? { from: f, n: 0, told: false }; r.n++; m.set(k, r); return r; };
const word = (t: Thing, f: number, ls: Thing[]) => { const set = setOf(film, t), s = worldState(film, t, f, ls); return { s, size: (t.size ?? 200) * s.s, words: set.words.map((w, i) => ({ text: w.text, box: turn(w.box, s), on: entered(t, i, f) > 0.97 && left(t, f) < 0.05 })) }; };
const grow = (a: Box, d: number): Box => [a[0] - d, a[1] - d, a[2] + d, a[3] + d];
for (let f = 0; f < film.frames; f++) {
  const live = livePanes(film, f).map((p) => { const st = paneState(film, p, f); return { p, st, T: toScreen(p, st), box: cutBox(asBox(st), SCREEN) }; }), now = new Set<string>();
  const look = (key: string, t: Thing, size: number, words: { text: string; box: Box; on: boolean }[], win: Box | null, ground: string, ink: string, holes: Box[]) => {
    const all = words.reduce((a, w) => [Math.min(a[0], w.box[0]), Math.min(a[1], w.box[1]), Math.max(a[2], w.box[2]), Math.max(a[3], w.box[3])] as Box, [1e9, 1e9, -1e9, -1e9] as Box), old = before.get(key), still = !!old && old.every((v, i) => Math.abs(v - all[i]!) < 0.8) && (!win || Math.abs((before.get(key + "#")?.[0] ?? 1e9) - win[0]) + Math.abs((before.get(key + "#")?.[2] ?? 1e9) - win[2]) + Math.abs((before.get(key + "#")?.[1] ?? 1e9) - win[1]) + Math.abs((before.get(key + "#")?.[3] ?? 1e9) - win[3]) < 0.8);
    before.set(key, all); if (win) before.set(key + "#", win);
    const area_ = (b: Box) => area(b) || 1, share = (b: Box) => area(cutBox(cutBox(b, win ?? SCREEN), SCREEN)) / area_(b) - holes.reduce((s, h) => s + area(cutBox(b, h)) / area_(b), 0);
    const seen = words.map((w) => share(w.box)), on = words.every((w) => w.on);
    const bad = words.find((w, i) => w.on && seen[i]! > 0.04 && seen[i]! < 0.985), r = count(rest, key, still && !!bad && !t.cut, f);
    if (r && r.n >= 8 && !r.told) { r.told = true; fault.push(`"${bad!.text}" of "${t.say!.replace("\n", " ")}" rests cut off at frame ${r.from}${win ? ` in pane "${key.split("|")[0]}"` : holes.length ? " behind a pane (give it inside: a colour, or over: true)" : " at the edge of the screen"}. Make the pane larger, move it, or write cut: true if you mean it`); }
    if (seen.some((v) => v > 0.5)) ever.add(t.id);
    const whole = on && seen.every((v) => v > 0.985) && size >= 20; if (!whole) return; now.add(key);
    if (still && win && !t.cut) { const room = Math.min(all[0] - win[0], win[2] - all[2], all[1] - win[1], win[3] - all[3]), full = win[2] - win[0] > 1079 && win[3] - win[1] > 1919; if (room < 22 && !full) note.push(`"${t.say!.replace("\n", " ")}" stands ${Math.round(room)} px from the edge of pane "${key.split("|")[0]}" (first look at frame ${f}): 40 and more, or cut it clearly`.replace(/first look at frame \d+/, `near frame ${Math.floor(f / 60) * 60}`)); }
    const c = ratio(ink, ground); if (c < (size < 90 ? 4.5 : 3)) note.push(`"${t.say}": contrast ${c.toFixed(1)} on ${ground}, needs ${size < 90 ? 4.5 : 3} (not counted: forms behind it)`);
    const b = all.map(Math.round), o = open.get(key), free = (q: number[]) => Math.min(q[0]! - 70, 1010 - q[2]!, q[1]! - 270, 1300 - q[3]!);
    if (o) { o.out = f + 1; o.size = Math.max(o.size, Math.round(size)); if (free(b) > Math.min(0, free(o.box))) o.box = b; } else { const n: Text = { say: t.say!.replace(/\n/g, " / "), in: f, out: f + 1, box: b, size: Math.round(size), ...(t.last !== undefined ? { last: t.last } : t.beats ? { last: t.beats[t.beats.length - 1]! } : {}) }; open.set(key, n); texts.push(n); }
  };
  const ls = (film.outside ?? []) as Thing[], holesAll = live.map((l) => l.box);
  for (const t of film.outside ?? []) if (t.say !== undefined && isOn(t, f)) { const w = word(t, f, ls); look(`out|${t.id}`, t, w.size, w.words, null, outsideOf(film, f), w.s.ink, t.inside || t.over ? [] : holesAll); }
  for (const { p, T, st, box } of live) {
    const scr = (b: Box, [dx, dy] = [0, 0] as [number, number]): Box => [T[0] + T[2] * (b[0] + dx), T[1] + T[2] * (b[1] + dy), T[0] + T[2] * (b[2] + dx), T[1] + T[2] * (b[3] + dy)], inPane = seenIn(film, p, f); let any = false;
    for (const t of inPane) {
      if (!any) any = area(cutBox(scr(boxAt(film, t, f), parallax(film, p, t, f)), box)) > 0;
      if (t.say !== undefined && !t.many) { const w = word(t, f, film.things), on = w.words.map((q) => ({ ...q, box: scr(q.box, parallax(film, p, t, f)) })); look(`${p.id}|${t.id}`, t, w.size * T[2], on, box, groundOf(film, p, f), w.s.ink, []); }
    }
    if ((film.outside ?? []).some((t) => t.inside && isOn(t, f) && area(cutBox(boxAt(film, t as Thing, f, ls), box)) > 0)) any = true;
    const n = any || area(box) < 20000 ? 0 : (empty.get(p.id) ?? 0) + 1; empty.set(p.id, n); if (n === 24) note.push(`pane "${p.id}" shows nothing but its ground from ${f - 23} on`);
    const away = area(box) === 0 && st.box[2] > 1 && st.box[3] > 1 ? (empty.get(p.id + "!") ?? 0) + 1 : 0; empty.set(p.id + "!", away); if (away === 20) note.push(`pane "${p.id}" lies wholly off the screen near frame ${Math.floor(f / 30) * 30}`);
  }
  if (!live.some((l) => area(l.box) > 400) && !(film.outside ?? []).some((t) => isOn(t, f))) { const n = (empty.get("*") ?? 0) + 1; empty.set("*", n); if (n === 26) note.push(`the screen is blank for more than 25 frames from ${f - 25} on`); } else empty.set("*", 0);
  for (const k of [...open.keys()]) if (!now.has(k)) open.delete(k);
}
for (const t of [...film.things, ...(film.outside ?? [])] as Thing[]) if (t.say !== undefined && !ever.has(t.id)) note.push(`"${t.say}" (${t.id}) is never seen`);
for (const p of film.panes) for (const k of p.shape ?? []) if (!["slam", "fall", "cut", "soft"].includes(k.curve ?? "glide") && (k.len ?? 20) < 12) note.push(`pane "${p.id}", shape at ${k.at}: ${k.len} frames with ${k.curve ?? "glide"} is a twitch. 16 to 26, or slam for a shutter`);
// of each text keep the first stay that is long enough, else the longest
const need = (t: Text) => 10 + 6 * t.say.replace(/ \/ /g, " ").split(/\s+/).length, by = new Map<string, Text[]>();
for (const t of texts) by.set(t.say, [...(by.get(t.say) ?? []), t]);
const keep = [...by.values()].map((l) => l.find((t) => t.out - t.in >= need(t)) ?? l.sort((a, b) => b.out - b.in - (a.out - a.in))[0]!).sort((a, b) => a.in - b.in);
for (const [i, a] of keep.entries()) for (const b of keep.slice(i + 1)) { const f = Math.max(a.in, b.in) < Math.min(a.out, b.out) - 4, q = cutBox(grow(a.box as Box, -2), b.box as Box); if (f && area(q) > 0.03 * Math.min(area(a.box as Box), area(b.box as Box))) note.push(`"${a.say}" and "${b.say}" lie on each other near frame ${Math.max(a.in, b.in)}`); }
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const { id, frames, rest_from } = film;
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds: [[film.look.outside, 0], ...(film.look.dark ?? []).map((k) => [k.ink, k.at])], texts: keep, bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }).replace(/"texts":|"bed":|"sounds":/g, "\n$&"));
console.log("when each text stands whole and can be read:");
for (const t of keep) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${String(t.size).padStart(4)} px  ${t.say}`);
void copies; void dotOf;
stop();
