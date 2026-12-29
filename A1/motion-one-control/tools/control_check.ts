/** Check a motion-one-control film frame by frame and write its film.json.
 *
 *   cd studio && bun ../tools/control_check.ts src/v4/reel<NN>/film.ts [--starter]
 *
 * Measured from the data, without a render: words inside the form with air on every side, size and place on screen after the camera, two texts on top of
 * each other, contrast, words that arrive before the form is there, forms that never rest, presses without a sound. Writes reels/<id>/film.json,
 * which flow_check.py (reading time, digits, safe area, rests) and flow_sound.py read. A say with loose: true may run through the edge. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
const file = path.resolve(process.argv[2]!), starter = process.argv.includes("--starter");
const root = path.resolve(import.meta.dir, "..");
const { colourIn, frameOf, place } = await import(path.join(root, "studio/src/v4/kits/one-control/film.ts"));
const { contrast, tint } = await import(path.join(root, "studio/src/v4/kits/one-control/form.ts"));
const { film } = await import(file);
const bad: string[] = [], note: string[] = [], c = colourIn(film.look);
const view = Array.from({ length: film.frames }, (_, f) => frameOf(film, f));
const first = (s: any) => (Array.isArray(s.in) ? s.in[0] : s.in), box = (f: number, s: any) => {
  const { lens: [lx, ly, z] } = view[f]!, form = s.within ? frameOf(film, f, s.within).form : view[f]!.form, l = place(film, s, form);
  const b = [Math.min(...l.map((q: any) => q.x0)), Math.min(...l.map((q: any) => q.y0)), Math.max(...l.map((q: any) => q.x1)), Math.max(...l.map((q: any) => q.y1))] as [number, number, number, number];
  return { form, z, b, on: [540 + (b[0] - lx) * z, 960 + (b[1] - ly) * z, 540 + (b[2] - lx) * z, 960 + (b[3] - ly) * z].map(Math.round) as [number, number, number, number] };
};
const texts = film.says.map((s: any) => {
  const a = Math.max(0, first(s)), z = Math.min(s.out, film.frames), name = `"${s.say.replace("\n", " / ")}"`;
  if (z <= a) { bad.push(`${name} is never on screen`); return null; }
  let tight = Infinity, tightAt = 0;
  // the last five frames it is already leaving, the first four it is still sharpening
  const whole = Array.isArray(s.in) ? s.in[s.in.length - 1] : a; // word by word: measured once the line is complete
  for (let f = Math.min(whole + 4, z - 1); f < Math.max(a + 5, z - 5); f++) {
    const { form: q, b } = box(Math.min(f, film.frames - 1), s);
    const air = Math.min(b[0] - q.x + q.w / 2, q.x + q.w / 2 - b[2], b[1] - q.y + q.h / 2, q.y + q.h / 2 - b[3]);
    if (air < tight) { tight = air; tightAt = f; }
  }
  const need = Math.max(10, s.size * 0.2);
  if (!s.loose && tight < need) bad.push(`${name} has ${Math.round(tight)} px of air in the form at frame ${tightAt}, needs ${Math.round(need)}: widen the form, or bring the words in later or out earlier`);
  // the frame on which it is read: the last moment of the camera's rest
  const mid = Math.max(a, z - 7), r = box(mid, s), col = s.color === "quiet" ? film.look.quiet ?? tint(r.form.fill, film.look.ink, 0.62) : c(s.color ?? "ink"), k = contrast(col, r.form.fill);
  if (k < (s.size * r.z >= 90 ? 3 : 4.5)) bad.push(`${name} has contrast ${k.toFixed(1)} on its ground`);
  return { say: s.say.replace("\n", " "), in: a, out: s.out >= film.frames ? film.frames : s.out, size: Math.round(s.size * r.z), box: r.on, ...(s.last !== undefined ? { last: s.last } : Array.isArray(s.in) ? { last: s.in[s.in.length - 1] } : {}), ...(s.loose ? { set: true } : {}), ...(s.color === "ink" || !s.color ? {} : { color: s.color }) };
});
film.says.forEach((s: any, i: number) => film.says.slice(i + 1).forEach((t: any) => {
  for (let f = Math.max(first(s), first(t)) + 3; f < Math.min(s.out, t.out, film.frames) - 3; f++) {
    const p = box(f, s).b, q = box(f, t).b;
    if (Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > 4 && Math.min(p[3], q[3]) - Math.max(p[1], q[1]) > 4) { bad.push(`"${s.say}" and "${t.say}" lie on each other at frame ${f}`); return; }
  }
}));
// The form: rest, and room for the finger to be believed
let run = 0, longest = 0; const moving: number[] = [];
view.forEach((v, f) => {
  const p = view[f - 1]; if (!p) return;
  const d = Math.abs(v.form.w - p.form.w) + Math.abs(v.form.h - p.form.h) + Math.abs(v.form.x - p.form.x) + Math.abs(v.form.y - p.form.y) + 400 * Math.abs(Math.log(v.lens[2] / p.lens[2]));
  if (d > 3) { moving.push(f); run++; longest = Math.max(longest, run); } else run = 0;
});
if (longest > 45) bad.push(`the form or the camera moves for ${longest} frames without a rest`);
film.forms.slice(1).forEach((k: any, i: number) => { const n = film.forms[i + 2]; if (n && k.w !== undefined && n.w !== undefined && k.curve !== "cut" && n.at - k.at < 10) note.push(`forms at ${k.at} and ${n.at} are ${n.at - k.at} frames apart: the first is never seen`); });
(film.presses ?? []).forEach((p: any) => { if (!film.sounds.some((s: any) => Math.abs(s.f - p.at) <= 2)) bad.push(`the press at ${p.at} has no sound`); });
film.sounds.forEach((s: any) => { if (!Number.isInteger(s.f) || s.f < 0 || s.f >= film.frames) bad.push(`sound ${s.s} on frame ${s.f}`); });
const early = (f: number) => f >= -2 && f <= 9;
if (!moving.some((f) => f <= 12) && !(film.presses ?? []).some((p: any) => early(p.at)) && !film.sounds.some((s: any) => early(s.f)) && !film.says.some((s: any) => first(s) > 0 && early(first(s)))) note.push("no form, press or word moves in the first 12 frames: the film must start with a movement");
if (starter) note.push("starter: no film.json written");
else {
  const out = path.join(root, "reels", film.id); mkdirSync(out, { recursive: true });
  const { frames, rest_from, grounds, bed, sounds, fx_db, bed_db } = film;
  writeFileSync(path.join(out, "film.json"), JSON.stringify({ frames, rest_from, texts: texts.filter(Boolean), grounds, bed, sounds, fx_db, bed_db }, null, 1) + "\n");
}
console.log(`${film.says.length} texts, ${film.forms.length} forms, moving in ${Math.round((100 * moving.length) / film.frames)} % of the frames, longest move ${longest}`);
texts.filter(Boolean).forEach((t: any) => console.log(`${String(t.in).padStart(4)} to ${String(t.out).padEnd(4)} ${String(t.size).padStart(4)} px  ${t.box.join(" ").padEnd(22)} ${t.say}`));
console.log([...note.map((n) => "NOTE " + n), ...bad.map((b) => "FAULT " + b)].join("\n") || "clean");
process.exit(bad.length ? 1 : 0);
