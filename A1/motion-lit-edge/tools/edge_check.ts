// bun ../tools/edge_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks a film of light lines without rendering it, writes reels/<id>/film.json for the other tools.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CURVES } from "../studio/src/v4/kits/lit-edge/ease";
import { Film, headAt, keyed, levelOf, lightOf, lin3, lineOf, pointOn, screen, setting, shapeAt, shine, view, wordLevels, wordPlace } from "../studio/src/v4/kits/lit-edge/film";
import { uAt } from "../studio/src/v4/kits/lit-edge/path";
import { addFont, capOf, lacks } from "../studio/src/v4/kits/lit-edge/type";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/edge_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, look = film.look, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...new Set([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)])].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const KEYS: Record<string, string> = {
  film: "id frames look lines words camera rest_from bed sounds hum fx_db bed_db", look: "ground light font type width glow reach",
  line: "id path x y s rot width light at out runs base level becomes move gaps touch flare side cover fixed glow", run: "keys fade keep head each light level out", runkey: "at u len curve",
  word: "id text x y size align track leading font color rot at out fadeOut lit in spread reach keep by full level move fixed set last warm", key: "at v len curve", becomes: "at len path x y s how hold curve", move: "at len x y s rot curve",
  gap: "u width", touch: "at u reach len v", flare: "at v len", cam: "at len curve v follow", follow: "line run dx dy z", sound: "f s note db len to pan room",
};
const known = (o: object | undefined, kind: string, where: string) => { if (!o) return; const ok = KEYS[kind]!.split(" "); for (const k of Object.keys(o)) if (!ok.includes(k)) fault.push(`${where}: "${k}" is not a key here. Keys: ${ok.join(" ")}`); const c = (o as { curve?: string }).curve; if (c && !(c in CURVES)) fault.push(`${where}: curve "${c}" does not exist. Use ${Object.keys(CURVES).join(", ")}`); };
const list = (ks: { at: number }[] | undefined, kind: string, where: string) => { if (ks && !Array.isArray(ks)) { fault.push(`${where} must be a list: [{ at: 0, v: 1 }, ...]`); return; } ks?.forEach((k, i) => { known(k, kind, `${where}[${i}]`); if (typeof k.at !== "number") fault.push(`${where}[${i}]: "at" (frame) is missing`); if (i && ks[i - 1]!.at > k.at) fault.push(`${where}[${i}]: at ${k.at} comes before the key ahead of it (${ks[i - 1]!.at}); keys must be in order of time`); if (kind === "key" && typeof (k as { v?: unknown }).v !== "number") fault.push(`${where}[${i}]: "v" must be a number`); }); };
const hex = (c: string | undefined, where: string) => { if (c !== undefined && !/^#[0-9a-f]{6}$/i.test(c)) fault.push(`${where} "${c}" is not a colour like #04060D`); };

// 1. names and values
for (const k of ["id", "frames", "look", "lines", "words", "rest_from"] as const) if (film[k] === undefined) fault.push(`film.${k} is missing`);
if (fault.length) stop();
known(film, "film", "film"); known(look, "look", "look"); hex(look.ground, "look.ground"); hex(look.type, "look.type");
const fontDir = path.resolve(import.meta.dir, "../studio/public/fonts"), dup = (v: string[], what: string) => v.forEach((n, i) => { if (v.indexOf(n) !== i) fault.push(`two ${what} are called "${n}"`); });
for (const q of new Set([look.font, ...film.words.map((w) => w.font)])) { if (!q) continue; const p = path.join(fontDir, q); if (!existsSync(p)) fault.push(`font ${q} is not in studio/public/fonts/`); else { try { const b = readFileSync(p); addFont(q, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer); } catch (e) { fault.push(`font ${q} cannot be read (${(e as Error).message}). Use a static .ttf or .otf; tools/static_font.py makes one`); } } }
dup(film.lines.map((l) => l.id), "lines"); dup(film.words.map((w) => w.id), "words");
if (fault.length) stop();
for (const l of film.lines) {
  const q = `line "${l.id}"`; known(l, "line", q); if (!l.path?.make) { fault.push(`${q}: path must come from a builder such as box(760, 420, 60)`); continue; }
  try { l.path.make(); lightOf(film, l.light); } catch (e) { fault.push(`${q}: ${(e as Error).message}`); }
  if (l.side && !["both", "in", "out"].includes(l.side)) fault.push(`${q}: side "${l.side}" does not exist. Use both, in or out`);
  for (const [k, kind] of [["base", "key"], ["level", "key"], ["becomes", "becomes"], ["move", "move"], ["touch", "touch"], ["flare", "flare"]] as const) list(l[k] as { at: number }[], kind, `${q}.${k}`);
  for (const b of l.becomes ?? []) { if (!b.path?.make) fault.push(`${q}.becomes at ${b.at}: path is missing`); if (b.how && !["bend", "glide"].includes(b.how)) fault.push(`${q}.becomes: how "${b.how}" does not exist. Use bend or glide`); if (b.hold && !["middle", "start", "end"].includes(b.hold)) fault.push(`${q}.becomes: hold "${b.hold}" does not exist. Use middle, start or end`); }
  l.runs?.forEach((r, i) => { known(r, "run", `${q}.runs[${i}]`); if (!r.keys?.length) fault.push(`${q}.runs[${i}]: keys is empty; the first key says where the light appears`); else list(r.keys, "runkey", `${q}.runs[${i}].keys`); for (const k of r.keys ?? []) if (typeof k.u !== "number" && !(Array.isArray(k.u) && k.u.length === 2)) fault.push(`${q}.runs[${i}]: u must be a share 0 to 1 or a place [x, y]`); if (r.keep !== undefined && (r.keep < 0 || r.keep > 1)) fault.push(`${q}.runs[${i}]: keep lies between 0 and 1`); try { lightOf(film, r.light); } catch (e) { fault.push(`${q}.runs[${i}]: ${(e as Error).message}`); } list(r.level, "key", `${q}.runs[${i}].level`); });
  for (const g of l.gaps ?? []) { known(g, "gap", `${q}.gaps`); if (typeof g.width !== "number") list(g.width, "key", `${q}.gaps.width`); }
  if (!l.runs?.length && !l.base?.length && !l.touch?.length && !l.cover) fault.push(`${q} has no light: give it runs, base or touch`);
  const w = l.width ?? look.width ?? 5; if (w < 3 || (w > 12 && shapeAt(l, l.at ?? 0).total > 60)) note.push(`${q} is ${w} px wide; 4 to 7 reads as an edge, under 3 gets lost on a phone, over 12 is a tube`);
}
for (const w of film.words) {
  const q = `word "${w.id}"`; known(w, "word", q); hex(w.color, `${q}.color`); for (const k of ["x", "y", "size"] as const) if (typeof w[k] !== "number") fault.push(`${q}: ${k} is missing`);
  if (w.lit && !["near", "on"].includes(w.lit)) fault.push(`${q}: lit "${w.lit}" does not exist. Use near or on`); list(w.level, "key", `${q}.level`); list(w.move, "move", `${q}.move`);
  for (const b of w.by ?? []) if (!film.lines.some((l) => l.id === b)) fault.push(`${q}.by: no line "${b}"`);
  const no = lacks(w.text, w.font ?? look.font); if (no.length) fault.push(`${q}: the font has no ${no.join(" ")}`);
}
list(film.camera, "cam", "camera"); for (const k of film.camera ?? []) { if (!k.v === !k.follow) fault.push(`camera at ${k.at}: give v: [x, y, zoom] or follow: { line, run, dx, dy, z }`); known(k.follow, "follow", `camera at ${k.at}`); if (k.follow) try { lineOf(film, k.follow.line); } catch (e) { fault.push((e as Error).message); } if (k.v && (k.v.length !== 3 || k.v[2] <= 0)) fault.push(`camera at ${k.at}: v needs x, y and a zoom over 0`); }
for (const s of film.sounds ?? []) { known(s, "sound", `sound at ${s.f}`); if (!(s.f >= 0 && s.f < film.frames)) fault.push(`sound ${s.s} at ${s.f} lies outside the film`); }
if (fault.length) stop();

const lum = (c: string) => { const [r, g, b] = lin3(c); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
if (lum(look.ground) > 0.006) fault.push(`look.ground ${look.ground} is too light: all light lives on the edge; stay under about #101218`);
if (lum(look.ground) === 0) note.push("look.ground is pure black; a hue such as #04060D keeps soft ends of the glow from breaking off");

// 2. the heads: speed, gaps, dark time
const heads: [number, number, number, number][] = []; const dark: number[] = [];
const busy = new Map<string, number>();
for (let f = 0; f < film.frames; f++) {
  let best: [number, number, number, number] = [0, 0, 0.5, 0], light = 0, count = 0;
  for (const l of film.lines) {
    if (f < (l.at ?? 0) || f >= (l.out ?? 1e9)) continue; const lv = levelOf(l, f); light = Math.max(light, lv * keyed(l.base, f, 0)); if (lv < 0.03) continue;
    (l.runs ?? []).forEach((r, i) => {
      const f0 = r.keys[0]!.at, age = f - (r.out ?? 1e9); if (f < f0) return; light = Math.max(light, lv * (r.keep ?? 0)); if (age > 20) return; light = Math.max(light, lv * (age > 0 ? 1 - age / 20 : 1)); if (age > 0) return;
      const sh = shapeAt(l, f), u = headAt(l, r, f), p0 = pointOn(sh, u), z = l.fixed ? 1 : view(film, f)[2], a = l.fixed ? p0 : screen(film, f, ...p0), last = f > f0 ? headAt(l, r, f - 1) : u, v = (Math.abs(u - last) * (r.each ? Math.max(...sh.lens) : sh.total)) * z, on = lv * keyed(r.level, f, 1), inside = a[0] > -60 && a[0] < 1140 && a[1] > -60 && a[1] < 1980;
      if (v > 0.5) count++; if (v > 260 && inside) busy.set(`line "${l.id}" run ${i}: the head makes ${Math.round(v)} px a frame at ${f}; over 260 it jumps instead of running. Longer len, or curve "even"`, f);
      if (inside && v * on >= best[0] * best[1]) best = [v, Math.min(1, on), a[0] / 1080, a[1] / 1920];
      for (const g of l.gaps ?? []) { const w = typeof g.width === "number" ? g.width : keyed(g.width, f, 0); if (w < 8 || r.each) continue; const closed = sh.subs.every((s) => s.closed), gu = typeof g.u === "number" ? g.u : uAt(l.path, g.u[0], g.u[1]), m = (q: number) => (closed ? ((q % 1) + 1) % 1 : q), d = Math.abs(m(u) - m(gu)) * sh.total, lo = Math.min(u, last), hi = Math.max(u, last); let across = false; for (let k = Math.floor(lo) - 1; k <= Math.floor(hi) + 1; k++) if (gu % 1 + k > lo && gu % 1 + k < hi) across = true; if (across || d < w / 2 - 4) busy.set(`line "${l.id}" run ${i}: the light is in the gap at u ${gu.toFixed(2)} (first at frame ${f}); stop it before, or close the gap first`, -1); }
    });
    for (const t of l.touch ?? []) if (f >= t.at && f < t.at + (t.len ?? 30)) light = Math.max(light, lv * (1 - (f - t.at) / (t.len ?? 30)));
  }
  heads.push([Math.round(best[0] * 10) / 10, Math.round(best[1] * 100) / 100, Math.round(Math.max(0, Math.min(1, best[2])) * 100) / 100, Math.round(Math.max(0, Math.min(1, best[3])) * 100) / 100]); dark.push(light);
  if (count > 4 && !busy.has("many")) { busy.set("many", f); note.push(`more than four heads run at once at frame ${f}; the eye follows one, two that meet are plenty`); }
}
const seenLines = new Set<string>(); for (const [q] of busy) { const k = q.slice(0, 40); if (q !== "many" && !seenLines.has(k)) { seenLines.add(k); (q.includes("gap") ? fault : note).push(q); } }
let run = 0; dark.forEach((v, f) => { run = v < 0.03 ? run + 1 : 0; if (run === 46) note.push(`no light at all for 46 frames up to ${f}; a dark rest is strong up to about 40`); });

// 3. the words: when each can be read, where, how large
type Text = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean; last?: number };
const texts: Text[] = [];
for (const w of film.words) {
  const s = setting(film, w), say = w.text.replace(/\s+/g, " "), need = 10 + 6 * say.split(" ").length, all: Text[] = []; let cur: Text | null = null, best = 0;
  for (let f = Math.max(0, w.at ?? 0); f < Math.min(film.frames, w.out ?? film.frames); f++) {
    const lv = wordLevels(film, w, f), low = Math.min(...lv); best = Math.max(best, low); const p = wordPlace(w, f), z = w.fixed ? 1 : view(film, f)[2], a = (p.rot * Math.PI) / 180;
    const c = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => { const bx = s.box[i!]! * p.s, by = s.box[j!]! * p.s, x = p.x + bx * Math.cos(a) - by * Math.sin(a), y = p.y + bx * Math.sin(a) + by * Math.cos(a); return w.fixed ? [x, y] : screen(film, f, x, y); });
    const box = [Math.min(...c.map((q) => q[0]!)), Math.min(...c.map((q) => q[1]!)), Math.max(...c.map((q) => q[0]!)), Math.max(...c.map((q) => q[1]!))].map(Math.round), size = Math.round(w.size * p.s * z);
    if (low < 0.6 || box[0]! < 0 || box[2]! > 1080 || box[1]! < 0 || box[3]! > 1920) { cur = null; continue; }
    const free = (q: number[]) => Math.min(q[0]! - 70, 1010 - q[2]!, q[1]! - 270, 1300 - q[3]!);
    if (cur) { cur.out = f + 1; cur.size = Math.max(cur.size, size); if (free(box) > Math.min(0, free(cur.box))) cur.box = box; } else all.push((cur = { say, in: f, out: f + 1, box, size, ...(w.set ? { set: true } : {}), ...(w.last !== undefined ? { last: w.last } : {}) }));
  }
  if (!all.length) { if (!w.set) fault.push(best < 0.6 ? `"${say}" never gets bright enough to read (best ${best.toFixed(2)}, needs 0.6): bring the light nearer, raise reach, give "full" (the frame by which it is fully lit), or use lit: "on"` : `"${say}" is never whole in the picture`); continue; }
  const i = all.findIndex((r) => r.out - r.in >= need); texts.push(i >= 0 ? all[i]! : all.sort((p, q) => q.out - q.in - (p.out - p.in))[0]!);
}
texts.sort((a, b) => a.in - b.in);
for (const [i, a] of texts.entries()) for (const b of texts.slice(i + 1)) { const t = Math.max(a.in, b.in) < Math.min(a.out, b.out), x = Math.min(a.box[2]!, b.box[2]!) - Math.max(a.box[0]!, b.box[0]!), y = Math.min(a.box[3]!, b.box[3]!) - Math.max(a.box[1]!, b.box[1]!); if (t && x > 0 && y > 0.3 * Math.min(a.box[3]! - a.box[1]!, b.box[3]! - b.box[1]!)) note.push(`"${a.say}" and "${b.say}" lie on each other at frame ${Math.max(a.in, b.in)}`); }
// 4. a line that runs through a word that stands there to be read
for (const w of film.words) { if (w.set) continue; const t = texts.find((q) => q.say === w.text.replace(/\s+/g, " ")); if (!t) continue; const f = Math.min(t.in + 8, t.out - 1), cap = capOf(w.font ?? look.font) * w.size; for (const l of film.lines) { if (f < (l.at ?? 0) || f >= (l.out ?? 1e9) || levelOf(l, f) < 0.1) continue; const v = shine(film, l, f, 8); let hit = false; for (let k = 0; v && k < v.n && !hit; k++) { if (v.c[k * 3]! + v.c[k * 3 + 1]! + v.c[k * 3 + 2]! < 0.05) continue; const p = [v.x[k]!, v.y[k]!] as const, q = l.fixed ? p : screen(film, f, ...p); hit = q[0] > t.box[0]! - 6 && q[0] < t.box[2]! + 6 && q[1] > t.box[1]! + 2 && q[1] < t.box[1]! + cap * 0.98; } if (hit) note.push(`line "${l.id}" runs through "${t.say}" at frame ${f}: look at it`); } }

const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const { id, frames, rest_from } = film, opt = (k: "fx_db" | "bed_db" | "hum") => (film[k] !== undefined ? { [k]: film[k] } : {});
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds: [[look.ground, 0]], texts: texts.filter((t) => !t.set), bed: film.bed ?? [], sounds: film.sounds ?? [], ...opt("hum"), ...opt("fx_db"), ...opt("bed_db"), heads }).replace(/"texts":|"bed":|"sounds":|"heads":/g, "\n$&"));
console.log("when each word is bright enough and can be read:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}${t.set ? "  (set)" : ""}`);
stop();
