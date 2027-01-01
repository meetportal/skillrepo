// From studio/:  bun ../tools/list_check.ts src/v4/reel<NN>/film.ts
// Plays the list without drawing it: names, reading time, safe area, rows on each other, contrast, order of events, sound on every contact. Writes reels/<id>/film.json.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { contrast } from "../studio/src/v4/kits/plain-list/ease";
import { asideBox, boxOf, build, type Film, inkOf, type Palette, rowAt, type Scene, verbOf } from "../studio/src/v4/kits/plain-list/film";

const file = process.argv[2];
if (!file) { console.error("usage, from studio/: bun ../tools/list_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, fault: string[] = [], note: string[] = [];
const end = (code = 1) => { console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(code); };
const HEX = /^#[0-9a-fA-F]{6}$/, FORMS = /^(#[0-9a-fA-F]{6}|ink|dim|accent)$/;
for (const k of ["ground", "ink", "dim", "accent"] as const) if (!HEX.test(film.look?.[k] ?? "")) fault.push(`look.${k} has to be "#rrggbb", is ${JSON.stringify(film.look?.[k])}`);
const KNOWN = new Set("at len every curve snd add to from beats first last before after tick thru untick refuse strike dim unstrike move swing gap by drop keep out side rename say indent fold into open light only tint color resize grow x y size lines bare over rest back mark unmark remark hole heave hold jolt share place lead sentence aside under set hush flood ink accent".split(" "));
const CURVE = ["glide", "soft", "leave", "fall", "hand", "even", "cut", "knock"];
for (const e of film.events) {
  for (const k of Object.keys(e)) if (!KNOWN.has(k)) fault.push(`event at ${e.at}: there is no property "${k}"`);
  if (!Number.isFinite(e.at) || e.at >= film.frames) fault.push(`event at ${e.at}: at is a frame of the film (0 to ${film.frames - 1})`);
  if (e.len !== undefined && e.len < 1) fault.push(`event at ${e.at}: len is a number of frames, at least 1`);
  if (e.curve && !CURVE.includes(e.curve)) fault.push(`event at ${e.at}: no curve "${e.curve}"; there are: ${CURVE.join(", ")}`);
  for (const k of ["flood"] as const) if (k in e && !HEX.test((e as Record<string, string>)[k]!)) fault.push(`event at ${e.at}: ${k} has to be "#rrggbb"`);
  if ("color" in e && !FORMS.test(e.color)) fault.push(`event at ${e.at}: color is "ink", "dim", "accent" or "#rrggbb", not "${e.color}"`);
  try { verbOf(e); } catch (x) { fault.push((x as Error).message); }
}
if (fault.length) end();
let sc!: Scene;
try { sc = build(film); } catch (x) { fault.push((x as Error).message); end(); }
const F = Array.from({ length: film.frames }, (_, f) => f), rows = [...sc.rows.values()];
const palAt = (f: number): Palette => sc.palettes.filter((p) => f >= p.at + p.len * 0.5).pop()!;
const busy = (f: number, a: string, b?: string) => sc.spans.some((s) => f >= s.f - 1 && f <= s.end + 2 && (s.row === a || (b && s.row === b) || s.what === "place" || s.what === "back" || s.what === "grow" || s.what === "sentence"));

// 1. when each row can be read: whole, in the frame, slower than 9 px a frame
type Text = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean; last?: number };
const texts: Text[] = [], boxes = new Map<string, (ReturnType<typeof boxOf>)[]>();
for (const r of rows) {
  const bs = F.map((f) => boxOf(sc, r, f)); boxes.set(r.id, bs);
  const sayAt = (f: number) => r.says.filter((s) => f >= s.at).pop()!.say; let run: Text | null = null, rest = 0;
  for (const f of F) {
    const b = bs[f], say = sayAt(f).replace(/\|/g, ""), p = bs[f - 1], q = rowAt(sc, r, f), whole = b && q.words.every((w) => Math.abs(w.roll) < 0.06 || w.up > 0) && b[0] >= 0 && b[2] <= 1080 && b[1] >= 0 && b[3] <= 1920;
    const slow = !p || !b || Math.hypot(b[0] - p[0], b[1] - p[1]) < 9;
    if (!whole || !say) { run = null; continue; }
    if (!slow) { rest = 0; continue; }
    if (!run || run.say !== say) { run = { say, in: f, out: f + 1, box: b.map(Math.round), size: Math.round(q.size), ...(r.data.set ? { set: true } : {}) }; texts.push(run); rest = 0; }
    run.out = f + 1; rest++;
    const still = !busy(f, r.id); const bad = (v: number[]) => Math.max(70 - v[0]!, v[2]! - 1010, 270 - v[1]!, v[3]! - 1300, 0);
    if (still && rest > 8 && bad(b) < bad(run.box) + 0.01) run.box = b.map(Math.round);
    run.size = Math.max(run.size, Math.round(q.size));
  }
  // every wording of a row has to stand whole in the frame once, also one that comes by rename or as a poster
  r.says.forEach((q, n) => {
    const say = q.say.replace(/\|/g, ""), to = Math.min(film.frames, r.says[n + 1]?.at ?? r.gone); if (!say || r.data.set || texts.some((t) => t.say === say)) return;
    const poor = F.filter((f) => f >= q.at + 2 && f < to).map((f) => [f, bs[f], bs[f - 1]] as const).filter(([, b, p]) => b && p && Math.hypot(b[0] - p[0], b[1] - p[1]) < 9 && b[2] > 0 && b[0] < 1080 && b[3] > 0 && b[1] < 1920);
    if (poor.length > 11) { const b = poor[poor.length >> 1]![1]!; fault.push(`"${say}" is never whole in the frame: at ${poor[poor.length >> 1]![0]} it reaches from x ${Math.round(b[0])} to ${Math.round(b[2])}, y ${Math.round(b[1])} to ${Math.round(b[3])}`); }
  });
  for (const a of r.aside) { const b = asideBox(r, Math.min(film.frames - 1, a.in + 14), sc, a); texts.push({ say: a.say, in: a.in + 8, out: Math.min(a.out, r.gone, film.frames), box: b.box.map(Math.round), size: Math.round(b.s), ...(a.set ? { set: true } : {}) }); }
}
// words of a sentence made from several rows
for (const e of film.events) if ("sentence" in e) { const ws = e.sentence.map((q) => { const [id, n] = q.split(":"); const r = sc.rows.get(id!)!; return r.words.filter((w) => w.fixed)[0] && r.words.filter((w) => w.fixed).find((w, i, all) => all.length === 1 || i === Number(n ?? 0)); }).filter(Boolean), xs = ws.map((w) => [w!.fixed!.x + w!.word.x0 * e.size, w!.fixed!.y - sc.cap * e.size, w!.fixed!.x + w!.word.x1 * e.size, w!.fixed!.y + 0.2 * e.size]); texts.push({ say: ws.map((w) => w!.word.text).join(" "), in: e.at + 6 + (e.len ?? 24) + ws.length * (e.every ?? 2), out: film.frames, size: e.size, box: [Math.min(...xs.map((x) => x[0]!)), Math.min(...xs.map((x) => x[1]!)), Math.max(...xs.map((x) => x[2]!)), Math.max(...xs.map((x) => x[3]!))].map(Math.round) }); }
texts.sort((a, b) => a.in - b.in);
const needs = (t: Text) => 10 + 6 * t.say.split(/\s+/).length, safe = (t: Text) => t.box[0]! >= 70 && t.box[2]! <= 1010 && t.box[1]! >= 270 && t.box[3]! <= 1300;
// words that could be read once, in full and in the right place, may pass by again anywhere
const kept = texts.filter((t) => t.out - t.in > 7).filter((t) => t.set || !texts.some((q) => q !== t && q.say === t.say && safe(q) && q.out - q.in >= needs(q) && (!safe(t) || t.out - t.in < needs(t)))).filter((t) => t.out - t.in >= needs(t) || !texts.some((q) => q !== t && q.say === t.say && q.out - q.in > t.out - t.in));
for (const t of kept) if (!t.set && (t.box[0]! < 70 || t.box[2]! > 1010 || t.box[1]! < 270 || t.box[3]! > 1300)) fault.push(`"${t.say}" (from ${t.in}) leaves the safe area: x ${t.box[0]} to ${t.box[2]}, y ${t.box[1]} to ${t.box[3]}; allowed are x 70 to 1010 and y 270 to 1300. Smaller, shorter, or set: true on a row nobody has to read`);
// 2. rows on each other, and contrast
for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
  const a = boxes.get(rows[i]!.id)!, b = boxes.get(rows[j]!.id)!; let n = 0, first = 0;
  for (const f of F) { const p = a[f], q = b[f]; if (p && q && p[3] > 0 && q[3] > 0 && p[1] < 1920 && q[1] < 1920 && p[0] < q[2] - 4 && q[0] < p[2] - 4 && p[1] + 4 < q[3] && q[1] + 4 < p[3] && (Math.min(p[3], q[3]) - Math.max(p[1], q[1])) > 0.2 * Math.min(p[3] - p[1], q[3] - q[1])) { if (!n) first = f; n++; } }
  let close = 0, at0 = 0; for (const f of F) { const p = a[f], q = b[f]; if (p && q && p[3] > 0 && q[3] > 0 && p[1] < 1920 && q[1] < 1920 && p[0] < q[2] && q[0] < p[2] && Math.max(p[1], q[1]) - Math.min(p[3], q[3]) < 0.03 * Math.exp(rows[i]!.size.at(f)) && !busy(f, rows[i]!.id, rows[j]!.id)) { if (!close) at0 = f; close++; } }
  if (close > 20 && n <= 11) note.push(`"${rows[i]!.id}" and "${rows[j]!.id}" touch each other for ${close} frames from ${at0}: more lead, or the lists further apart`);
  if (n > 11) fault.push(`"${rows[i]!.id}" and "${rows[j]!.id}" lie on each other for ${n} frames from ${first}`);
}
for (const r of rows) { let n = 0, first = 0, worst = 9, dim = 0; for (const f of F) { if (!boxes.get(r.id)![f]) continue; const p = palAt(f), c = contrast(inkOf(sc, r, f, p), p.ground), lit = r.lit.at(f) > 0.5; if (lit && c < 4.5) { if (!n) first = f; n++; worst = Math.min(worst, c); } if (!lit && c < 1.9) dim++; } if (n > 8) fault.push(`"${r.id}" has ${worst.toFixed(1)} to 1 against its ground from ${first}, needs 4.5`); if (dim > 8) note.push(`dimmed "${r.id}" is under 1.9 to 1: it looks gone, not dimmed`); }
// 3. the drama: one thing at a time, seen before it is changed, and the order means something
const seenFor = (id: string, f: number) => { let n = 0; for (let k = f - 1; k >= 0 && boxes.get(id)![k]; k--) n++; return n; };
for (const s of sc.spans) {
  if (["tick", "strike", "refuse", "move", "drop", "rename"].includes(s.what) && s.f > 0) { const n = seenFor(s.row, s.f), words = sc.rows.get(s.row)!.says.filter((q) => s.f >= q.at).pop()!.say.split(/\s+/).length; const told = rows.some((q) => q.id !== s.row && q.seen < s.f && q.data.say === sc.rows.get(s.row)!.data.say); if (!told && sc.rows.get(s.row)!.words.length && sc.rows.get(s.row)!.says.filter((q) => s.f >= q.at).pop()!.say && n < 3 + 3 * words && n < s.f) note.push(`${s.what} on "${s.row}" at ${s.f}: the row stood only ${n} frames before, nobody has read it yet (3 and 3 a word)`); }
  if (s.what === "move") { if (s.far && s.end - s.f < 12) fault.push(`move of "${s.row}" at ${s.f} into another list: needs 12 frames`); const r = sc.rows.get(s.row)!, way = Math.abs(r.y.at(s.end) - r.y.at(s.f)), step = Math.exp(r.size.at(s.f)) * 1.3, k = Math.round(way / step); if (!s.far && s.end - s.f < 10 + 3 * k) fault.push(`move of "${s.row}" at ${s.f}: passes ${k} rows in ${s.end - s.f} frames, needs ${10 + 3 * k} or nobody sees who passes whom`); }
}
const moves = sc.spans.filter((s) => s.what === "move"); moves.forEach((a, i) => moves.slice(i + 1).forEach((b) => { if (b.f < a.end && a.f < b.end) note.push(`"${a.row}" and "${b.row}" change places at the same time (${b.f}): the eye follows one`); }));
if (!sc.spans.some((s) => ["move", "strike", "refuse", "drop", "rename", "gap", "sentence", "fold"].includes(s.what))) note.push("rows are only added and ticked: what does the order mean? Move, strike, refuse, rename or postpone one");
for (const f of [0, ...sc.contacts.map((c) => Math.min(film.frames - 1, c.f + 20))]) { const n = rows.filter((r) => { const b = boxes.get(r.id)![f]; return b && b[1] >= 0 && b[3] <= 1920; }).length; if (n > 7) { note.push(`${n} rows stand in the frame at ${f}: five or six is a list, more is a page`); break; } }
if (!sc.spans.some((s) => s.f < 12)) fault.push("nothing happens in the first 0.4 s: give an event an at of 0 to 8");
if (!sc.spans.some((s) => s.end > film.frames - 20)) note.push("nothing happens in the last 20 frames: a short act (tick, rename) has to begin in the last 16, or let a place with len 60 or more run through the rest");
const gaps = [...new Set(sc.contacts.map((c) => c.f))].sort((a, b) => a - b); gaps.forEach((f, i) => { const g = (gaps[i + 1] ?? film.rest_from) - f; if (g > 75 && f < film.rest_from) note.push(`nothing happens between ${f} and ${f + g}: on purpose?`); });
// 4. sound: every contact has one, own sounds within 2 frames replace it
const own = film.sounds ?? [], auto = sc.contacts.filter((c) => c.snd && c.f < film.frames && !own.some((s) => Math.abs(s.f - c.f) <= 2)).map((c) => ({ f: c.f, ...(c.snd as object) })) as { f: number; s: string; db?: number }[];
const sounds = [...own, ...auto].sort((a, b) => a.f - b.f);
const grounds = sc.palettes.map((p) => [p.ground, Math.max(0, p.at)]);
const dir = path.resolve(import.meta.dir, "..", "reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ frames: film.frames, rest_from: film.rest_from, grounds, texts: kept, bed: film.bed ?? [], sounds, fx_db: film.fx_db, bed_db: film.bed_db, contact: sc.contacts.map((c) => c.f) }, null, 1));
console.log("the film as a reader gets it (frames, words, size):"); for (const t of kept) console.log(`${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.say}  ${t.size}`);
console.log("what happens:"); for (const s of [...sc.spans].sort((a, b) => a.f - b.f)) console.log(`${String(s.f).padStart(4)} to ${String(Math.round(s.end)).padStart(4)}  ${s.what} ${s.row}`);
end(fault.length ? 1 : 0);
