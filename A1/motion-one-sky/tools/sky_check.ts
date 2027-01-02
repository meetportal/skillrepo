/** Check a motion-one-sky film from its data and write its film.json. No render needed.
 *
 *   cd studio && bun ../tools/sky_check.ts src/v4/reel<NN>/film.ts [--starter] [--hours]
 *
 * Names and values, contrast of every word against the sky behind it in every frame, safe area, words on each other or behind a form or the sun,
 * days that pass too fast, a sun that jumps, and when the shadow of a form reaches another one. Writes reels/<id>/film.json for flow_check.py and flow_sound.py.
 * --hours prints hour, place of the sun and the tip of every shadow at each tenth frame. Exit code 1 when a line starts with FAULT. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dir, ".."), kit = path.join(root, "studio/src/v4/kits/one-sky");
if (!process.argv[2] || process.argv[2].startsWith("--")) { console.error("usage: bun ../tools/sky_check.ts src/v4/reel<NN>/film.ts [--starter] [--hours]"); process.exit(1); }
const file = path.resolve(process.argv[2]), starter = process.argv.includes("--starter");
const K = await import(path.join(kit, "film.ts")), S = await import(path.join(kit, "sky.ts")), E = await import(path.join(kit, "ease.ts"));
const { film } = await import(file);
const bad: string[] = [], note: string[] = [];
const stop = () => { console.log([...note.map((n) => "NOTE " + n), ...bad.map((b) => "FAULT " + b)].join("\n")); process.exit(1); };
// ---- names and values
const CURVES = ["hand", "soft", "glide", "even", "fall", "sag", "cut"];
const KEYS: Record<string, string> = {
  film: "id frames look sun moon time weather night forms words panes fold rest_from bed sounds air fx_db bed_db",
  look: "sky horizon ground forms font wght track disc lens hills stars", sun: "rise set from to top", moon: "rise set from to top r",
  time: "at len curve h", weather: "at len curve haze cloud", night: "at len curve v", hills: "line far",
  form: "id kind x y w h d turn roof tone moves lights keep glow print at out", "form move": "at len curve x y w h d turn", light: "x y w h on off len", keep: "at len curve v", print: "text size x y wght font tone at out",
  word: "id text x y size align wght track font pairs lead at len out outLen how outHow beats tone stand lie only moves front loose", "word move": "at len curve x y",
  pane: "at len n hours from to step close shut gap curve", fold: "at len y h ground x w open", bed: "from to chord db fade fall bright", sound: "f s note to db len pan room",
};
const near = (k: string, all: string[]) => { const d = (a: string, b: string) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) m[0]![j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i]![j] = Math.min(m[i - 1]![j]! + 1, m[i]![j - 1]! + 1, m[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length]![b.length]!; }; const q = all.map((x) => [d(k.toLowerCase(), x.toLowerCase()), x] as [number, string]).sort((a, b) => a[0] - b[0])[0]!; return q[0] <= 2 ? `, did you mean "${q[1]}"?` : `; known: ${all.join(" ")}`; };
const keys = (o: any, kind: string, where: string) => { if (!o || typeof o !== "object") { bad.push(`${where} is missing`); return; } for (const k of Object.keys(o)) if (!KEYS[kind]!.split(" ").includes(k)) bad.push(`${where}: "${k}" does not exist${near(k, KEYS[kind]!.split(" "))}`); for (const [k, v] of Object.entries(o)) if (typeof v === "number" && !Number.isFinite(v)) bad.push(`${where}: ${k} is not a number`); if (o.curve !== undefined && !CURVES.includes(o.curve) && !(kind === "time" && o.curve === "calm")) bad.push(`${where}: no curve called "${o.curve}"${near(o.curve, CURVES)}`); };
const need = (o: any, list: string, where: string) => list.split(" ").forEach((k) => { if (o?.[k] === undefined) bad.push(`${where}: "${k}" is missing`); });
const color = (v: any, where: string) => { if (v !== undefined && !/^#[0-9a-fA-F]{6}$/.test(v)) bad.push(`${where}: "${v}" is not a colour like "#A4978A"`); };
const order = (ks: any[] | undefined, kind: string, where: string) => (ks ?? []).forEach((k, i) => { keys(k, kind, `${where}[${i}]`); need(k, "at", `${where}[${i}]`); if (i && k.at < ks![i - 1].at) bad.push(`${where}: the key at ${k.at} stands after the one at ${ks![i - 1].at}; keys must be in order of time`); });
keys(film, "film", "film"); need(film, "id frames look time rest_from bed sounds", "film"); if (bad.length) stop();
keys(film.look, "look", "look"); need(film.look, "sky", "look"); color(film.look.ground, "look.ground"); color(film.look.forms, "look.forms");
if (film.look.sky && !S.SKIES[film.look.sky]) bad.push(`no sky called "${film.look.sky}"; there are ${Object.keys(S.SKIES).join(", ")}, or add one with addSky`);
if (film.sun) keys(film.sun, "sun", "sun"); if (film.moon) keys(film.moon, "moon", "moon");
const yh = K.horizonOf(film); if (yh < 900 || yh > 1500) bad.push(`look.horizon ${yh}: 1100 to 1400 carries this skill`);
if (!film.time.length || film.time[0].at > 0) bad.push("time: the first key must stand at frame 0 or earlier and give the hour the film starts with");
order(film.time, "time", "time"); film.time.forEach((k: any, i: number) => need(k, "h", `time[${i}]`)); order(film.weather, "weather", "weather"); order(film.night, "night", "night");
(film.look.hills ?? []).forEach((q: any, i: number) => { keys(q, "hills", `hills[${i}]`); need(q, "line", `hills[${i}]`); });
const ids = new Set<string>();
(film.forms ?? []).forEach((q: any, i: number) => { const n = `form "${q.id ?? i}"`; keys(q, "form", n); need(q, "id kind x y", n); if (ids.has(q.id)) bad.push(`${n}: the id is used twice`); ids.add(q.id); color(q.tone, n); color(q.glow, n);
  if (!["block", "wall", "pole", "house", "wedge"].includes(q.kind)) bad.push(`${n}: no kind "${q.kind}"; there are block wall pole house wedge`);
  for (const y of [q.y, ...(q.moves ?? []).map((m: any) => m.y)]) if (y !== undefined && y < yh + 12) bad.push(`${n}: its foot is at y ${y}; it must stand on the ground, at least 12 px below the horizon (${yh})`);
  order(q.moves, "form move", `moves of ${n}`); order(q.keep, "keep", `keep of ${n}`); (q.lights ?? []).forEach((l: any, k: number) => { keys(l, "light", `${n}, light ${k}`); need(l, "x y w h on", `${n}, light ${k}`); if (l.x + l.w > 1.001 || l.y + l.h > 1.001 || l.x < 0 || l.y < 0) bad.push(`${n}, light ${k}: x, y, w, h are shares of the front, 0 to 1`); }); if (q.print) { keys(q.print, "print", `print of ${n}`); need(q.print, "text size", `print of ${n}`); } });
(film.words ?? []).forEach((w: any, i: number) => { const n = `word "${w.id ?? i}"`; keys(w, "word", n); need(w, "id text x y size at", n); if (ids.has(w.id)) bad.push(`${n}: the id is used twice`); ids.add(w.id);
  if (w.how && !["haze", "dawn", "rise", "cut"].includes(w.how)) bad.push(`${n}: no way in "${w.how}"; there are haze dawn rise cut`); if (w.outHow && !["haze", "set", "cut"].includes(w.outHow)) bad.push(`${n}: no way out "${w.outHow}"; there are haze set cut`);
  if (w.align && !["c", "l", "r"].includes(w.align)) bad.push(`${n}: align is "c", "l" or "r"`); if (w.only && !["shade", "light"].includes(w.only)) bad.push(`${n}: only is "shade" or "light"`); if (w.only && !w.lie) bad.push(`${n}: "only" needs lie: true`); if (w.tone && !["auto", "dark", "light"].includes(w.tone)) color(w.tone, `${n}, tone`);
  if ((w.stand || w.lie) && w.y < yh + 12) bad.push(`${n}: it stands or lies on the ground, so y must be below the horizon (${yh})`); order(w.moves, "word move", `moves of ${n}`);
  if (w.beats && w.beats.length !== String(w.text).split(/\s+/).length) bad.push(`${n}: ${w.beats.length} beats for ${String(w.text).split(/\s+/).length} words`);
  if (w.out !== undefined && w.out <= w.at) bad.push(`${n}: it goes at ${w.out} and comes at ${w.at}`); });
(film.panes ?? []).forEach((p: any, i: number) => { keys(p, "pane", `panes[${i}]`); need(p, "at n", `panes[${i}]`); if (p.hours && p.hours.length !== p.n) bad.push(`panes[${i}]: ${p.hours.length} hours for ${p.n} strips`); });
(film.fold ?? []).forEach((p: any, i: number) => { keys(p, "fold", `fold[${i}]`); need(p, "at y h ground", `fold[${i}]`); color(p.ground, `fold[${i}]`); });
film.bed.forEach((b: any, i: number) => { keys(b, "bed", `bed[${i}]`); need(b, "from to chord", `bed[${i}]`); });
const SOUNDS = "tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat bell knock brush".split(" ");
film.sounds.forEach((s: any, i: number) => { keys(s, "sound", `sounds[${i}]`); if (!SOUNDS.includes(s.s)) bad.push(`sounds[${i}]: no sound called "${s.s}"${near(String(s.s), SOUNDS)}`); if (!Number.isInteger(s.f) || s.f < 0 || s.f >= film.frames) bad.push(`sounds[${i}]: frame ${s.f}`); });
if (bad.length) stop();
try { (film.words ?? []).forEach((w: any) => K.lettersOf(film, w)); } catch (e) { bad.push(String((e as Error).message)); stop(); }
if ((film.forms ?? []).length > 3) note.push(`${film.forms.length} forms: three are the rule, a row of small ones counts as one`);
// ---- the hour, frame by frame
const N = film.frames, L = Array.from({ length: N }, (_, f) => K.lightAt(film, f)), strips = Array.from({ length: N }, (_, f) => K.stripsAt(film, f));
const skyOf = (l: any) => [0.1, 0.35, 0.6, 0.85].reduce((s, u) => s + Math.pow(S.grey(S.skyAt(l.row, u)), 1 / 2.2), 0) / 4, mean = strips.map((s, f) => (s.length === 1 ? skyOf(L[f]) : s.reduce((a: number, q: any) => a + skyOf(K.lightAt(film, f, q.h)), 0) / s.length));
const turns: number[] = []; let ext = mean[0]!, dir = 0; // swings of more than 0.22 (of 1) from one extreme to the next
mean.forEach((v, f) => { if (dir >= 0 && v < ext - 0.22) { turns.push(f); dir = -1; ext = v; } else if (dir <= 0 && v > ext + 0.22) { turns.push(f); dir = 1; ext = v; } else if ((dir >= 0 && v > ext) || (dir <= 0 && v < ext)) ext = v; });
turns.forEach((t, i) => { if (turns[i + 2] !== undefined && turns[i + 2]! - t < 30) bad.push(`three swings between bright and dark from frame ${t} to ${turns[i + 2]}: give each day at least 30 frames or lift the nights, night: [{ at: 0, v: 0.5 }]`); });
for (let f = 1; f < N; f++) { const d = Math.abs(mean[f]! - mean[f - 1]!); if (d > 0.14 && !(film.time as any[]).some((k) => k.curve === "cut" && Math.abs(k.at - f) < 2)) bad.push(`the sky jumps at frame ${f}: more time for this hour`); }
const fast: number[] = []; for (let f = 1; f < N; f++) { const a = L[f]!.disc, b = L[f - 1]!.disc; if (a && b && a.a > 0.3 && a.x > 0 && a.x < 1080 && Math.hypot(a.x - b.x, a.y - b.y) > 110) fast.push(f); } if (fast.length) note.push(`the sun runs more than 110 px a frame at ${fast[0]}${fast.length > 1 ? ` to ${fast[fast.length - 1]}` : ""}: fine for a few frames, not to be followed by eye`);
const still = Math.max(...[1, 4, 8, 12].map((f) => Math.abs(L[f]!.h - L[0]!.h))); if (still < 0.02 && !(film.words ?? []).some((w: any) => w.at >= 0 && w.at < 10)) note.push("nothing moves in the first 12 frames");
if (Math.abs(L[N - 1]!.h - L[N - 20]!.h) < 0.03 && !(film.words ?? []).some((w: any) => w.at > N - 30)) bad.push("the hour stands still in the last 20 frames: let it go on slowly to the end");
// ---- words
const name = (w: any) => `"${w.text.replaceAll("\n", " / ")}"`, fin = (w: any) => Math.min(w.out ?? N, N);
const texts = (film.words ?? []).map((w: any) => {
  const a = Math.max(0, w.at), z = fin(w), ls = K.lettersOf(film, w, z), box = K.boxOf(ls).map(Math.round), total = ls.length, count = w.text.split(/\s+/).length, last = w.beats ? Math.max(...w.beats) : undefined;
  let good = 0, run = 0, worst = 99, at = a, hid = 0, sunny = 0; const min = w.size >= 90 ? 3 : 4.5;
  if (!w.lie) for (let f = a; f < z; f++) {
    const show = ls.reduce((s: number, g: any) => s + K.showOf(film, w, g, f, total).a, 0) / total; if (show < 0.9) { run = 0; continue; }
    const b = K.boxOf(K.lettersOf(film, w, f)), parts: [number, number][] = [];
    for (const s of strips[f]!) { if (s.x1 < b[0] || s.x0 > b[2]) continue; let c = 99; const l = strips[f]!.length > 1 ? K.lightAt(film, f, s.h) : L[f]; for (const y of [b[1], (b[1] + b[3]) / 2, b[3]]) { const ink = S.grey(K.inkOf(film, w, l, strips[f]!.length)), fold = K.foldAt(film, f), back = w.front && fold && fold.t > 0.9 && (y < fold.y0 || y > fold.y1) ? S.grey(fold.ground) : w.stand ? S.grey(S.skyAt(l.row, 0.03)) : K.behind(film, l, [0, y - 1, 1, y + 1]); c = Math.min(c, S.contrast(w.stand ? Math.min(ink, 0.08) : ink, back)); } parts.push([c, (Math.min(s.x1, b[2]) - Math.max(s.x0, b[0])) / (b[2] - b[0])]); }
    parts.sort((p, q) => p[0] - q[0]); let c = 99, left = 0.2; for (const [v, wide] of parts) { left -= wide; if (left < 0) { c = v; break; } } // in open strips a fifth of the word may be weak
    if (c < worst) { worst = c; at = f; } run = c >= min ? run + 1 : 0; good = Math.max(good, run);
    if (!w.stand && !w.front) { const area = (b[2] - b[0]) * (b[3] - b[1]); let cut = 0; for (const s of K.solidsAt(film, f)) { const p = s.v.map((v: any) => K.toScreen(film, v)), x0 = Math.min(...p.map((q: any) => q[0])), x1 = Math.max(...p.map((q: any) => q[0])), y0 = Math.min(...p.map((q: any) => q[1])); cut += Math.max(0, Math.min(x1, b[2]) - Math.max(x0, b[0])) * Math.max(0, b[3] - Math.max(y0, b[1])); } if (b[3] > yh + 2) cut += (b[2] - b[0]) * (b[3] - yh); if (cut / area > 0.12) hid++;
      const d = L[f]!.disc; if (d && d.a > 0.3 && strips[f]!.length === 1 && ls.some((g: any) => Math.hypot(Math.max(g.x0 - d.x, 0, d.x - g.x1), Math.max(g.y0 - d.y, 0, d.y - g.y1)) < d.r * 0.8)) sunny++; }
  }
  const want = w.beats ? 8 : 10 + 6 * count;
  if (!w.lie && good < want) bad.push(`${name(w)} can be read for ${good} frames in a row, needs ${want} (weakest contrast ${worst.toFixed(1)} at frame ${at}, wanted ${min}): another hour or height, tone "dark" or "light", or out before the light changes`);
  if (hid > 6) bad.push(`${name(w)} is partly behind a form or under the horizon for ${hid} frames`);
  if (sunny > 10) bad.push(`the sun stands behind ${name(w)} for ${sunny} frames: move the word or the path of the sun (--hours shows it)`);
  if (w.stand && good > 0) note.push(`${name(w)} stands: look at it at full size, forms behind it are not measured`);
  const safe = w.lie ? [box[0], 300, box[2], 1200] : box; if (!w.loose && !w.lie && (box[0]! < 70 || box[2]! > 1010 || box[1]! < 270 || box[3]! > 1300)) { if (w.stand && box[0]! >= 70 && box[2]! <= 1010 && box[3]! <= 1420) note.push(`${name(w)} stands down to y ${box[3]}: keep it above 1420`); else bad.push(`${name(w)} leaves the safe area (x 70 to 1010, y 270 to 1300): ${box.join(" ")}`); }
  return { say: w.text.replaceAll("\n", " "), in: a, out: z, size: w.size, box: safe, ...(last !== undefined ? { last } : {}), ...(w.loose || w.stand || w.lie ? { set: true } : {}), contrast: worst === 99 ? null : +worst.toFixed(1) };
});
(film.words ?? []).forEach((w: any, i: number) => film.words.slice(i + 1).forEach((v: any) => { if (w.lie || v.lie) return; for (let f = Math.max(w.at, v.at, 0) + 2; f < Math.min(fin(w), fin(v)) - 4; f += 3) { const p = K.boxOf(K.lettersOf(film, w, f)), q = K.boxOf(K.lettersOf(film, v, f)); if (Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > 4 && Math.min(p[3], q[3]) - Math.max(p[1], q[1]) > 4) { bad.push(`${name(w)} and ${name(v)} lie on each other at frame ${f}`); return; } } }));
// ---- shadows that arrive
const reach: string[] = [];
for (const me of film.forms ?? []) { let on = false; for (let f = 0; f < N; f += 2) { const s = L[f]!.on > 0.05 ? K.shadeOn(film, f, me.id) : 0, now = s > 0.25; if (now !== on) { reach.push(`${me.id} ${now ? "comes into" : "leaves"} a shadow at ${f} (hour ${(((L[f]!.h % 24) + 24) % 24).toFixed(1)})`); on = now; } } }
if (process.argv.includes("--hours")) for (let f = 0; f < N; f += 10) { const l = L[f]!, d = l.disc; const tips = l.on > 0.05 ? K.solidsAt(film, f).map((s: any) => { const k = s.h / l.dir[1], x = s.c[0] - l.dir[0] * k, z = s.c[2] - l.dir[2] * k; return `${s.form.id} ${z > 0.3 ? K.toScreen(film, [x, 0, z]).map((v: number) => Math.round(v)).join(",") : "to the viewer"}`; }).join("  ") : "no sun"; console.log(`${String(f).padStart(4)}  hour ${(((l.h % 24) + 24) % 24).toFixed(1).padStart(4)}  height ${l.el.toFixed(0).padStart(3)}  disc ${d ? `${Math.round(d.x)},${Math.round(d.y)}` : "-"}  tips: ${tips}`); }
if (starter) note.push("starter: no film.json written");
else {
  const out = path.join(root, "reels", film.id); mkdirSync(out, { recursive: true });
  const { frames, rest_from, bed, sounds, fx_db, bed_db, air } = film;
  writeFileSync(path.join(out, "film.json"), JSON.stringify({ frames, rest_from, texts, grounds: [], bed, sounds, fx_db, bed_db, air, sun: L.map((l: any, f) => [+Math.max(0, l.on).toFixed(3), +l.h.toFixed(3), +E.clamp((l.disc?.x ?? 540) / 1080).toFixed(2), f]).map((q) => q.slice(0, 3)) }) + "\n");
}
console.log("bright and dark turn at", turns.join(" ") || "never", "  darkest", Math.min(...mean).toFixed(2), " brightest", Math.max(...mean).toFixed(2));
if (reach.length) console.log("shadows:", reach.join("; "));
texts.forEach((t: any) => console.log(`${String(t.in).padStart(4)} to ${String(t.out).padEnd(4)} ${String(t.size).padStart(4)} px  contrast ${String(t.contrast ?? "-").padEnd(5)} ${t.box.join(" ").padEnd(22)} ${t.say}`));
console.log([...note.map((n) => "NOTE " + n), ...bad.map((b) => "FAULT " + b)].join("\n") || "clean");
process.exit(bad.length ? 1 : 0);
