// bun ../tools/focus_check.ts src/v4/reel<NN>/film.ts      from studio/. What is sharp when, what can go wrong with a lens; writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CURVES } from "../studio/src/v4/kits/focus-pull/ease";
import { blurOf, cameraAt, Film, focusAt, groundAt, linear, Piece, piecesAt, stopAt } from "../studio/src/v4/kits/focus-pull/film";
import { boxOf, faceOf, fit } from "../studio/src/v4/kits/focus-pull/type";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/focus_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...new Set(note)].map((q) => "NOTE " + q).concat([...new Set(fault)].map((q) => "FAULT " + q)).join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => linear(parseInt(c.slice(i, i + 2), 16) / 255)); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const HEX = /^#[0-9a-f]{6}$/i, INK = ["ink", "soft", "accent", "ground"], curves = Object.keys(CURVES);

// 1. names, keys, values
const keys = (o: object, all: string, label: string) => { const ok = all.split(" "); for (const k of Object.keys(o)) if (!ok.includes(k)) fault.push(`${label}: "${k}" is not a key here. Keys: ${ok.join(", ")}`); };
const num = (v: unknown, label: string) => { if (typeof v !== "number" || !Number.isFinite(v)) fault.push(`${label} must be a number, it is ${JSON.stringify(v)}`); };
const curve = (c: unknown, label: string) => { if (c !== undefined && !curves.includes(c as string)) fault.push(`${label}: curve "${c}" does not exist. Use ${curves.join(", ")}`); };
const ink = (c: unknown, label: string) => { if (c !== undefined && !INK.includes(c as string) && !HEX.test(c as string)) fault.push(`${label}: "${c}" is neither ${INK.join(", ")} nor a colour like #1B1A19`); };
keys(film, "id frames look lens poses things focus stop camera rest_from bed sounds fx_db bed_db", "film");
num(film.frames, "frames"); if (!/^(starter-[a-z-]+|\d{2,3}-(english|hinglish)-[a-z0-9-]+)$/.test(film.id ?? "")) fault.push(`id "${film.id}" must look like 300-english-my-film`);
keys(film.look ?? {}, "ground light ink soft accent face haze hazeAt clear", "look");
if (!Array.isArray(film.look?.ground) || !film.look.ground.length || film.look.ground.some((g) => !Array.isArray(g) || typeof g[0] !== "number" || !HEX.test(g[1]) || !HEX.test(g[2]))) fault.push('look.ground is a list of [frame, colour in the light, colour at the edge], for example [[0, "#F4EAD0", "#DDCAA0"]]');
for (const k of ["ink", "accent"] as const) if (!HEX.test(film.look?.[k] ?? "")) fault.push(`look.${k} must be a colour like #1E2C52`);
if (film.look?.light && (film.look.light.length !== 3 || film.look.light.some((v) => typeof v !== "number"))) fault.push("look.light is [x, y, reach] in px");
try { faceOf(film.look.face); } catch (e) { fault.push("look.face: " + (e as Error).message); }
if (film.lens) { keys(film.lens, "mm blades breath shutter", "lens"); const L = film.lens; if (L.mm !== undefined && !(L.mm >= 35 && L.mm <= 200)) fault.push(`lens.mm ${L.mm}: 35 to 200; longer makes more blur, 85 is usual`); if (L.blades && !(L.blades >= 5 && L.blades <= 11)) fault.push("lens.blades: 0 for round discs, or 5 to 11"); if (L.breath !== undefined && !(L.breath >= 0 && L.breath <= 1)) fault.push("lens.breath: 0 to 1, 0.4 is usual"); if (L.shutter !== undefined && !(L.shutter >= 0 && L.shutter <= 1)) fault.push("lens.shutter: 0 to 1, 0.5 is usual"); }
for (const [n, p] of Object.entries(film.poses ?? {})) { keys(p, "x y z show d", `pose "${n}"`); if (p.show !== undefined && p.z !== undefined) fault.push(`pose "${n}": with show the distance is d, not z`); if (p.show === undefined && p.d !== undefined) fault.push(`pose "${n}": d belongs to show: "thing"`); if (p.show !== undefined && !(film.things ?? []).some((t) => t.id === p.show)) fault.push(`pose "${n}" shows "${p.show}", there is no such thing`); for (const k of ["x", "y", "z"] as const) if (p[k] !== undefined) num(p[k], `pose "${n}".${k}`); }
const poses = ["home", ...Object.keys(film.poses ?? {})], ids = (film.things ?? []).map((t) => t.id);
ids.forEach((n, i) => { if (ids.indexOf(n) !== i) fault.push(`two things are called "${n}"`); });
for (const t of film.things ?? []) {
  const l = `thing "${t.id}"`;
  keys(t, "id text form seen x y z size wide s rot align track lead face ink power lamp in out gather scatter move tint set last", l);
  if ((t.text === undefined) === (t.form === undefined)) fault.push(`${l}: give either text or form`);
  if (typeof t.form === "string") fault.push(`${l}: form is made by disc(r), ring(r, w), bar(w, h), box(w, h, r), rule(w, h) or path(d, [left, top, right, bottom])`);
  num(t.x, `${l}.x`); num(t.y, `${l}.y`);
  for (const z of typeof t.z === "object" && t.z ? t.z : [t.z]) if (!((z as number) >= 0.15)) fault.push(`${l}.z is the distance in metres from its pose, 0.15 or more (near 0.5 to 2, middle 3 to 5, far 7 to 20), it is ${JSON.stringify(t.z)}`);
  if (typeof t.z === "object" && t.form) fault.push(`${l}: only a text can stand in depth with z: [first, last]`);
  if (t.seen !== undefined && !poses.includes(t.seen)) fault.push(`${l}: seen "${t.seen}" is not a pose. Poses: ${poses.join(", ")}`);
  if (t.text !== undefined && t.size === undefined && t.wide === undefined) fault.push(`${l}: give size (px) or wide (px from ink to ink)`);
  if (t.text !== undefined && t.s !== undefined) fault.push(`${l}: s is for forms, a text has size or wide`);
  if (t.form && (t.size !== undefined || t.wide !== undefined)) fault.push(`${l}: a form is scaled with s`);
  if (t.align && !["c", "l", "r"].includes(t.align)) fault.push(`${l}: align is "c", "l" or "r"`);
  if (t.lamp !== undefined && !(t.form && t.lamp >= 0.1 && t.lamp <= 1)) fault.push(`${l}: lamp is for a small disc and lies between 0.1 and 1, for example form: disc(8), lamp: 0.6`);
  ink(t.ink, `${l}.ink`); for (const k of t.tint ?? []) { keys(k, "at len to", `${l}.tint`); ink(k.to, `${l}.tint`); num(k.at, `${l}.tint at`); num(k.len, `${l}.tint len`); }
  for (const m of t.move ?? []) { keys(m, "at len x y z size s rot curve seen", `${l}.move`); if (m.seen !== undefined && (!poses.includes(m.seen) || m.x === undefined || m.y === undefined || m.z === undefined)) fault.push(`${l}.move at ${m.at}: seen must be one of ${poses.join(", ")}, and then x, y and z are needed`); num(m.at, `${l}.move at`); num(m.len, `${l}.move len`); curve(m.curve, `${l}.move at ${m.at}`); if (t.text !== undefined && m.s !== undefined) fault.push(`${l}.move: a text changes its size, a form its s`); if (t.form && m.size !== undefined) fault.push(`${l}.move: a form changes its s, a text its size`); if (m.z !== undefined && !(m.z >= 0.11)) fault.push(`${l}.move: z ${m.z} is inside the lens; 0.15 is as near as it goes`); }
  if (t.face) try { faceOf(t.face); } catch (e) { fault.push(`${l}: ${(e as Error).message}`); }
  if (t.text !== undefined) { if (/\d/.test(t.text)) fault.push(`${l}: no digits in this family of films, write "${t.text}" in words`); try { fit(t.text, 100, t.face ?? film.look.face, t.track); } catch (e) { fault.push((e as Error).message); } }
  if ((t.in ?? 0) >= (t.out ?? film.frames)) fault.push(`${l}: in ${t.in ?? 0} is not before out ${t.out ?? film.frames}`);
}
if (!film.focus?.length) fault.push('focus needs at least one key, for example [{ at: 0, on: "hello" }]');
for (const k of film.focus ?? []) { keys(k, "at on z len curve", `focus at ${k.at}`); num(k.at, "focus at"); curve(k.curve, `focus at ${k.at}`); if ((k.on === undefined) === (k.z === undefined)) fault.push(`focus at ${k.at}: give on: the id of a thing, or z: metres from the camera`); if (k.on !== undefined && !ids.includes(k.on)) fault.push(`focus at ${k.at}: no thing "${k.on}"`); }
for (const k of film.stop ?? []) { keys(k, "at f len curve", `stop at ${k.at}`); curve(k.curve, `stop at ${k.at}`); if (!(k.f >= 0.9 && k.f <= 256)) fault.push(`stop at ${k.at}: f ${k.f} must lie between 0.9 (thin plane) and 256 (all sharp); 1.4 is usual, 90 to 180 for "everything"`); }
for (const k of film.camera ?? []) { keys(k, "at pose len curve", `camera at ${k.at}`); curve(k.curve, `camera at ${k.at}`); if (!poses.includes(k.pose)) fault.push(`camera at ${k.at}: no pose "${k.pose}". Poses: ${poses.join(", ")}`); }
for (const [n, l] of [["focus", film.focus], ["stop", film.stop], ["camera", film.camera]] as const) { const a = (l ?? []).map((k) => k.at); a.forEach((v, i) => { if (i && v < a[i - 1]!) fault.push(`${n}: keys must be in order of time, ${v} comes after ${a[i - 1]}`); }); }
if (film.stop?.length && film.stop[0]!.at > 0) note.push("stop: the first key counts from frame 0 whatever its at says");
for (const c of film.sounds ?? []) if (c.f < 0 || c.f >= film.frames) fault.push(`sound ${c.s} at frame ${c.f} is outside the film`);
if (fault.length) stop();
try { piecesAt(film, 0); for (const k of film.camera ?? []) cameraAt(film, k.at + 1); } catch (e) { fault.push((e as Error).message); stop(); }

// 2. frame by frame
const SHARP = 1.3, seen = (p: Piece) => p.box[2] > 0 && p.box[0] < 1080 && p.box[3] > 0 && p.box[1] < 1920;
/** How strongly a piece can be seen at its darkest place, 0 to 1, before its colour. */
const force = (p: Piece) => (seen({ ...p, box: [p.box[0] - p.r, p.box[1] - p.r, p.box[2] + p.r, p.box[3] + p.r] }) ? p.here * Math.min(1, p.r < 0.5 ? 1 : Math.max(p.lamp ?? 0, (0.64 * p.stem) / p.r)) : 0);
type State = { r: number; /** its sharpest letter */ r0: number; box: [number, number, number, number]; force: number; d: number; ink: string; size: number; /** neither gathering nor dissolving */ here: boolean };
const all: Map<string, State>[] = [], lens: { q: number; B: number; cam: [number, number, number] }[] = [];
for (let f = 0; f < film.frames; f++) {
  const m = new Map<string, State>();
  for (const p of piecesAt(film, f)) { const t = film.things.find((q) => q.id === p.id)!, o = m.get(p.id), size = t.text !== undefined ? p.k * 1000 : p.stem; if (!o) m.set(p.id, { r: p.r, r0: p.r, box: p.box, force: force(p), d: p.d, ink: p.ink, size, here: p.here >= 1 && f >= (t.in ?? 0) + (t.gather ?? 0) && f < (t.out ?? film.frames) - (t.scatter ?? 0) }); else m.set(p.id, { ...o, r: Math.max(o.r, p.r), r0: Math.min(o.r0, p.r), box: boxOf([o, p]), force: Math.max(o.force, force(p)) }); }
  all.push(m); const s = focusAt(film, f); lens.push({ q: 1 / s, B: blurOf(film, stopAt(film, f), s, 1 / (1 / s + 1)), cam: cameraAt(film, f) });
}
const where = (b: number[]) => `x ${Math.round(b[0]!)} to ${Math.round(b[2]!)}, y ${Math.round(b[1]!)} to ${Math.round(b[3]!)}`;
// things that begin or end while they can be seen
for (const t of film.things) {
  const a = t.in ?? 0, b = (t.out ?? film.frames) - 1, g = (f: number, s?: State) => (s ? s.force * Math.min(1, Math.log(ratio(s.ink, groundAt(film, f)[0])) / 1.6) : 0);
  if (a > 0) { const v = g(a, all[a]!.get(t.id)); if (v > 0.07) fault.push(`"${t.id}" pops up at frame ${a}: ${Math.round(v * 100)} % of its colour can be seen in that frame. Begin it while it is out of the picture or very soft, or give it gather: 14`); }
  if (b < film.frames - 1) { const v = g(b, all[b]!.get(t.id)); if (v > 0.07) fault.push(`"${t.id}" vanishes at frame ${b + 1} while ${Math.round(v * 100)} % of its colour can be seen. Let it go out of the picture or dissolve first, or give it scatter: 12`); }
}
// what is sharp, from when to when
type Text = { id: string; say: string; in: number; out: number; box: number[]; size: number; set?: boolean; last?: number; stay?: number };
const texts: Text[] = [];
for (const t of film.things) {
  if (t.text === undefined) continue; let from = -1, n = 0;
  for (let f = 0; f <= film.frames; f++) {
    const s = all[f]?.get(t.id), on = !!s && s.r <= SHARP && s.box[0] > -40 && s.box[2] < 1120 && s.box[1] > -40 && s.box[3] < 1960;
    if (on && from < 0) from = f;
    if (!on && from >= 0) {
      if (f - from >= 4) {
        const still = (f: number) => { const p = all[f]?.get(t.id)?.box, q = all[f + 1]?.get(t.id)?.box; return !!p && !!q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 2.5; };
        const rest = Array.from({ length: f - from }, (_, i) => from + i).filter(still), bs = (rest.length ? rest : [Math.round((from + f) / 2)]).map((i) => ({ box: all[i]!.get(t.id)!.box }));
        const mid = all[Math.round((from + f - 1) / 2)]!.get(t.id)!; n++;
        // it can be read a little before and after it is crisp: blur under 7 % of its size
        const legible = (f: number) => { const s = all[f]?.get(t.id); return !!s && s.r < 0.07 * s.size && s.box[0] > 20 && s.box[2] < 1060; }; let a = from, b = f; while (legible(a - 1)) a--; while (legible(b)) b++;
        texts.push({ id: t.id, say: t.text.replace(/\n/g, " "), in: from, out: f, stay: b - a, box: boxOf(bs).map(Math.round), size: Math.round(mid.size), ...(t.set || n > 1 ? { set: true } : {}), ...(t.last !== undefined && n === 1 ? { last: t.last } : {}) });
        if (!t.set) {
          // what lies behind the word: a form that holds it all, else the ground
          const mf = Math.round((from + f - 1) / 2), behind = [...all[mf]!].filter(([k, o]) => film.things.find((q) => q.id === k)!.form && o.d > mid.d && o.force > 0.8 && o.box[0] <= mid.box[0] && o.box[2] >= mid.box[2] && o.box[1] <= mid.box[1] && o.box[3] >= mid.box[3]).sort((a, b) => a[1].d - b[1].d)[0];
          const c = ratio(mid.ink, behind ? behind[1].ink : groundAt(film, from)[0]); if (c < (mid.size < 90 ? 4 : 3)) fault.push(`"${t.id}" has a contrast of ${c.toFixed(1)} when it is sharp, needs ${mid.size < 90 ? 4 : 3}`);
          const q = texts.at(-1)!.box as [number, number, number, number], out = [q[0] < 70 && `left ${q[0]}`, q[2] > 1010 && `right ${q[2]}`, q[1] < 270 && `top ${q[1]}`, q[3] > 1300 && `bottom ${q[3]}`].filter(Boolean);
          if (n === 1 && out.length) fault.push(`"${t.id}" leaves the reading zone (x 70 to 1010, y 270 to 1300) between frames ${from} and ${f}: ${out.join(", ")}. A creeping camera makes it grow: leave 20 px for that, or mark it set: true`);
        }
        // a nearer soft thing lies over the word
        for (const [k, o] of all[Math.round((from + f) / 2)]!) if (k !== t.id && !note.some((q) => q.startsWith(`"${k}" lies in front`)) && o.d < mid.d - 0.02 && o.force > 0.3 && Math.min(o.box[2], mid.box[2]) - Math.max(o.box[0], mid.box[0]) > 0.15 * (mid.box[2] - mid.box[0]) && Math.min(o.box[3], mid.box[3]) - Math.max(o.box[1], mid.box[1]) > 0.3 * (mid.box[3] - mid.box[1])) note.push(`"${k}" lies in front of "${t.id}" while that is sharp (frame ${Math.round((from + f) / 2)}): can it still be read?`);
      }
      from = -1;
    }
  }
  if (!n && !t.set) fault.push(`"${t.id}" is never sharp for four frames inside the picture. Focus on it, or mark it set: true if it is only there to be soft`);
}
const forms: { id: string; in: number; out: number }[] = [];
for (const t of film.things) if (t.form) { let a = -1; for (let f = 0; f <= film.frames; f++) { const s = all[f]?.get(t.id), on = !!s && s.r <= SHARP && s.box[2] > 0 && s.box[0] < 1080 && s.box[3] > 0 && s.box[1] < 1920; if (on && a < 0) a = f; if (!on && a >= 0) { if (f - a >= 4) forms.push({ id: t.id, in: a, out: f }); a = -1; } } }
texts.sort((a, b) => a.in - b.in);
// the same words again within two seconds (a thing that comes back, one line that was three) are one reading
texts.forEach((t, i) => { const first = texts.slice(0, i).find((q) => q.say === t.say && !q.set && t.in - q.out < 60); if (first && !t.set) { first.stay = (first.stay ?? first.out - first.in) + (t.stay ?? t.out - t.in); t.set = true; } else { const own = texts.slice(0, i).find((q) => q.id === t.id && !q.set && t.in - q.out < 60); if (own && t.set) own.stay = (own.stay ?? own.out - own.in) + (t.stay ?? t.out - t.in); } });
// rests: the lens stands still; exactly one plane is sharp
let from = 0;
const calm = (f: number) => { const a = lens[f]!, b = lens[f + 1]; return !!b && Math.abs(a.q - b.q) * b.B < 0.12 && Math.abs(a.B - b.B) / b.B < 0.01 && Math.hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1], (a.cam[2] - b.cam[2]) * 0.3) < 0.0015; };
for (let f = 0; f < film.frames; f++) if (!calm(f)) {
  if (f - from >= 10) {
    const k = Math.round((from + f) / 2), open = stopAt(film, k) < 40, sharp = [...all[k]!].filter(([, s]) => s.r0 <= SHARP && s.force > 0.5), ds = sharp.map(([, s]) => s.d).sort((a, b) => a - b);
    const blind = Array.from({ length: f - from }, (_, i) => from + i).filter((q) => ![...all[q]!].some(([, s]) => s.r0 <= SHARP && s.force > 0.5)).length;
    if (!sharp.length) { if (blind > 0.6 * (f - from)) fault.push(`frames ${from} to ${f}: the lens rests and nothing is sharp`); }
    else if (open && ds.at(-1)! - ds[0]! > 0.12 * ds[0]!) fault.push(`frames ${from} to ${f}: ${sharp.map(([n]) => `"${n}"`).join(", ")} are sharp at different distances (${ds.map((d) => d.toFixed(1)).join(", ")} m). Put them farther apart, or open the lens`);
    if (open) for (const [n, s] of all[k]!) { const t = film.things.find((q) => q.id === n)!, stem = t.text !== undefined ? s.size * 0.09 : s.size; if (sharp.length && s.r0 > SHARP && s.r < Math.min(5, 0.16 * stem) && s.force > 0.6 && s.here) note.push(`frames ${from} to ${f}: "${n}" is only ${s.r.toFixed(1)} px soft: while ${sharp.map(([n]) => `"${n}"`).join(", ")} is sharp: it looks like a mistake. Sharp, or at least ${Math.ceil(Math.min(8, 0.25 * stem))} px`); }
  }
  from = f + 1;
}
// a pull nobody can see, or one that is over in a flash
film.focus.slice(1).forEach((k) => { const a = lens[Math.max(0, k.at - 1)]!, e = Math.min(film.frames - 1, k.at + (k.len ?? 18)), b = lens[e]!, px = Math.abs(a.q - b.q) * b.B; if (px < 6 && stopAt(film, e) < 11 && Math.hypot(...a.cam.map((v, i) => v - b.cam[i]!)) < 0.3) note.push(`the pull at ${k.at} moves the sharp plane by only ${px.toFixed(1)} px of blur: put the two farther apart (20 px and more is a real pull)`); if ((k.len ?? 18) < 8 && k.curve !== "cut") note.push(`the pull at ${k.at} takes ${k.len} frames: under 8 it is a cut`); });
console.log("what is sharp, and when (this is the film as a reader gets it)");
const span = (t: { in: number; out: number }) => `  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  `, set = (id: string) => !!film.things.find((q) => q.id === id)!.set, group = new Map<string, string[]>();
for (const t of forms) { const k = span(t) + "form "; group.set(k, [...(group.get(k) ?? []), t.id]); }
for (const t of texts) if (set(t.id)) { const k = span(t) + "not to be read: "; group.set(k, [...(group.get(k) ?? []), t.say]); }
for (const [k, v] of group) console.log(k + v.slice(0, 6).join(", ") + (v.length > 6 ? ` and ${v.length - 6} more` : ""));
for (const t of texts) if (!set(t.id)) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.say}${t.set ? "  (again)" : ""}   ${Math.round(t.size)} px, ${where(t.box)}`);
// close to the lens: the frames for the sound "by"
const pass: string[] = [];
for (const t of film.things) for (let f = 1, last = -99; f < film.frames; f++) { const a = all[f - 1]!.get(t.id)?.d, b = all[f]!.get(t.id)?.d, at = a !== undefined && a < 0.6 && b === undefined && f > (t.in ?? 0) && f < (t.out ?? film.frames) ? f - 1 : a === undefined && b !== undefined && b < 0.6 && f > (t.in ?? 0) + 1 ? f : a !== undefined && b !== undefined && (a - 0.35) * (b - 0.35) < 0 ? f : -1; if (at >= 0 && at - last > 12) { pass.push(`${t.id} ${at}`); last = at; } }
if (pass.length) console.log("close past the lens (frame for the sound \"by\"): " + pass.join(", "));
const grounds = film.look.ground.map((g) => [g[1], g[0]]), dir = path.resolve(import.meta.dir, "../reels", film.id);
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from ?? texts.filter((t) => !t.set).at(-1)?.in ?? 0, fx_db: film.fx_db, bed_db: film.bed_db, texts, grounds, bed: film.bed ?? [], sounds: film.sounds ?? [] }, null, 1));
stop();
