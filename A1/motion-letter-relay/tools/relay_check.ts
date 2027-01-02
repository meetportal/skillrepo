// bun ../tools/relay_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks a letter relay film, writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { alphabet, box, Film, Form, inkOf, leftAt, Pose, ready, strokesOf, view } from "../studio/src/v4/kits/letter-relay/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/relay_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, look = film.look, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...new Set(note)].map((q) => "NOTE " + q).concat([...new Set(fault)].map((q) => "FAULT " + q)).join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };

// 1. the list itself: names, unknown keys, values of the wrong kind
const set = (s: string) => new Set(s.split(" ")), CURVE = set("even glide soft hand fall land cut"), FACE = set("round tall square");
const KEYS: Record<string, Set<string>> = { film: set("id frames rest_from look forms grounds camera bed sounds fx_db bed_db"), look: set("ground ink accent pale face weight"), form: set("id ink at pose enter steps exit out read"), pose: set("write draw x y align size s track face weight rot ink only without lean shift spread"), step: set("at len to ride curve lean arc leave refuse each order via supple match"), show: set("how from to len each order back curve at"), ride: set("on stroke from to up"), camera: set("at len v curve"), ground: set("at color x y len") };
const keys = (o: object, kind: string, where: string) => { for (const k of Object.keys(o)) if (!KEYS[kind]!.has(k)) fault.push(`${where}: "${k}" is not a key here. Keys: ${[...KEYS[kind]!].join(" ")}`); };
const num = (v: unknown, where: string, name: string) => { if (typeof v !== "number" || !Number.isFinite(v)) fault.push(`${where}: "${name}" must be a number, it is ${JSON.stringify(v)}`); };
const curve = (c: unknown, where: string) => { if (c !== undefined && !CURVE.has(c as string)) fault.push(`${where}: curve "${c}" does not exist. Use ${[...CURVE].join(", ")}`); };
const color = (c: unknown, where: string) => { if (c !== undefined && !/^#[0-9a-f]{6}$/i.test(inkOf(look, c as string))) fault.push(`${where}: "${c}" is not an ink. Use ink, accent, pale, ground or a colour like #17201B`); };
keys(film, "film", "film"); keys(look, "look", "look"); for (const k of ["frames", "rest_from"] as const) num(film[k], "film", k);
for (const k of ["ground", "ink", "accent", "pale"] as const) if (look[k] !== undefined && !/^#[0-9a-f]{6}$/i.test(look[k]!)) fault.push(`look.${k} "${look[k]}" is not a colour like #17201B`);
if (look.face && !FACE.has(look.face)) fault.push(`look.face "${look.face}" does not exist. Use ${[...FACE].join(", ")}`);
if (look.weight !== undefined && !(look.weight >= 0.04 && look.weight <= 0.24)) fault.push(`look.weight ${look.weight}: it is a share of the size, 0.04 to 0.24 (usual 0.13), not px`);
const pose = (p: Pose, where: string, first: boolean) => {
  keys(p, "pose", where); color(p.ink, where);
  for (const k of ["x", "y", "size", "s", "track", "weight", "rot", "spread"] as const) if (p[k] !== undefined) num(p[k], where, k);
  if (first && p.write === undefined && p.draw === undefined) fault.push(`${where}: give "write" (letters) or "draw" (a shape)`);
  if (p.write !== undefined && p.draw !== undefined) fault.push(`${where}: "write" and "draw" at once`);
  if (p.write !== undefined && p.s !== undefined) fault.push(`${where}: "s" is for "draw"; letters have "size" (cap height in px)`);
  if (p.draw !== undefined && p.size !== undefined) fault.push(`${where}: "size" is for "write"; a shape is made in px and scaled with "s"`);
  if (p.face && !FACE.has(p.face)) fault.push(`${where}: face "${p.face}" does not exist. Use ${[...FACE].join(", ")}`);
  if (p.align && !"clr".includes(p.align)) fault.push(`${where}: align "${p.align}" does not exist. Use c, l or r`);
  if (p.write !== undefined) { const no = [...new Set([...p.write].filter((c) => c !== " " && !alphabet(p.face ?? look.face ?? "round")[c]))]; if (no.length) fault.push(`${where}: the alphabet has no ${no.join(" ")}`); if (!p.write.trim()) fault.push(`${where}: empty text`); for (const i of [...(p.only ?? []), ...(p.without ?? [])]) if (i < 0 || i >= p.write.length) fault.push(`${where}: letter ${i} does not exist in "${p.write}", 0 is the first`); }
};
const ids = film.forms.map((m) => m.id); ids.forEach((n, i) => { if (ids.indexOf(n) !== i) fault.push(`two forms are called "${n}"`); });
for (const m of film.forms) {
  const w = `form "${m.id}"`; keys(m, "form", w); num(m.at, w, "at"); color(m.ink, w); pose(m.pose, `${w}, pose`, true);
  for (const [n, s] of [["enter", m.enter], ["exit", m.exit]] as const) if (s) { keys(s, "show", `${w}, ${n}`); curve(s.curve, `${w}, ${n}`); if (s.how && !["grow", "middle", "move"].includes(s.how)) fault.push(`${w}, ${n}: how "${s.how}" does not exist. Use grow, middle or move`); if (n === "exit") num(m.exit!.at, `${w}, exit`, "at"); }
  let end = m.at; for (const [i, s] of (m.steps ?? []).entries()) {
    const q = `${w}, step ${i} at ${s.at}`; keys(s, "step", q); num(s.at, q, "at"); curve(s.curve, q); if (s.to) pose(s.to, `${q}, to`, false); if (!s.to && !s.ride) fault.push(`${q}: give "to" (a pose) or "ride"`);
    if (s.refuse !== undefined && !(s.refuse > 0.2 && s.refuse < 1)) fault.push(`${q}: refuse is the share of the way it gets, 0.3 to 0.95`);
    if (s.via && !["dot", "bar"].includes(s.via)) fault.push(`${q}: via "${s.via}" does not exist. Use dot or bar`);
    if (s.ride) { keys(s.ride, "ride", `${q}, ride`); if (!ids.includes(s.ride.on)) fault.push(`${q}: ride.on "${s.ride.on}" is not a form`); for (const k of ["from", "to"] as const) if (s.ride[k] !== undefined && !(s.ride[k]! >= 0 && s.ride[k]! <= 1)) fault.push(`${q}: ride.${k} is a share of the line, 0 to 1`); }
    if (s.match !== undefined && s.match !== "letters" && !Array.isArray(s.match)) fault.push(`${q}: match is "letters" or a list of numbers`);
    color(typeof s.leave === "string" ? s.leave : s.leave?.ink, `${q}, leave`);
    if (s.at < end) fault.push(`${q}: the step before ends at ${end}, they overlap`); end = s.at + (s.len ?? 16);
  }
}
for (const k of film.camera ?? []) { keys(k, "camera", `camera at ${k.at}`); curve(k.curve, `camera at ${k.at}`); if (!Array.isArray(k.v) || k.v.length !== 3) fault.push(`camera at ${k.at}: v needs three numbers, x, y, zoom`); }
for (const g of film.grounds ?? []) { keys(g, "ground", `ground at ${g.at}`); color(g.color, `ground at ${g.at}`); }
if (fault.length) stop();

// 2. each form: overlaps with stagger, tangles, speed, rests of single letters, contrast at the time
const groundAt = (f: number) => { let c = look.ground; for (const g of film.grounds ?? []) if (f >= g.at + 6) c = g.color; return c; };
type Text = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean };
const texts: Text[] = [], rests: [string, number, number][] = [];
const onScreen = (b: number[], f: number) => { const [x, y, z] = view(film, f); return [540 + (b[0]! - x) * z, 960 + (b[1]! - y) * z, 540 + (b[2]! - x) * z, 960 + (b[3]! - y) * z].map(Math.round); };
const gone = (m: Form) => Math.min(m.out ?? film.frames, m.exit?.at ?? film.frames, film.frames);
for (const m of film.forms) {
  const r = ready(film, m.id); let prev = m.at; r.steps.forEach((s, i) => {
    if (s.at < prev) fault.push(`form "${m.id}": the step at ${s.at} begins before the last one has ended (${prev}), strokes still on their way with "each"`); prev = s.end;
    if (s.step.ride || s.back) return;
    for (const q of s.m) { const far = Math.hypot(q.A.cx - q.B.cx, q.A.cy - q.B.cy) * view(film, s.at)[2] / s.len; if (far > 75) note.push(`form "${m.id}" at ${s.at}: a stroke travels ${Math.round(far)} px a frame on average, the eye loses it over 75. Give it ${Math.ceil(far * s.len / 60)} frames`); }
    const worst = Math.max(...s.m.filter((q) => q.A.len > 30 && q.B.len > 30).map((q) => q.cost), 0); if (worst > 2.2) note.push(`form "${m.id}" at ${s.at}: the strokes have little in common (${worst.toFixed(1)}), look at frames ${s.at + Math.round(s.len * 0.3)} to ${s.at + Math.round(s.len * 0.7)}; via: "dot" is cleaner`);
    void i;
  });
  // phases of text: consecutive poses with the same words are one
  let p = m.pose, from = m.at + (m.enter ? (m.enter.len ?? 10) + (m.enter.each ?? 0) * Math.max(0, r.first.length - 1) : 0); const run: { p: Pose; from: number; to: number; out: boolean }[] = [];
  const steps = m.steps ?? []; steps.forEach((s) => { if (!s.to || s.refuse !== undefined) return; const len = s.len ?? 16, n = { ...(s.to.write === undefined && s.to.draw === undefined ? p : {}), ...s.to, x: s.to.x ?? p.x, y: s.to.y ?? p.y, size: s.to.size ?? p.size }, same = n.write === p.write && String(n.only) === String(p.only); if (!same) { run.push({ p, from, to: s.at, out: false }); from = s.at + len; } p = n; });
  run.push({ p, from, to: gone(m), out: true });
  for (const q of run) {
    if (q.p.write === undefined || q.to <= q.from) { if (q.p.write !== undefined && q.to < q.from) fault.push(`form "${m.id}": "${q.p.write}" is taken away at ${q.to} before it stands at ${q.from}`); continue; }
    const st = strokesOf(look, { ...q.p, only: undefined, without: undefined, lean: 0, shift: undefined }, m.ink), w0 = box(st), single = !!q.p.only || q.p.write.trim().length === 1;
    // read only while the camera shows it whole: the longest such time counts
    let f0 = q.from, f1 = q.from, a0 = -1; for (let g = q.from; g <= q.to; g++) { const c = onScreen(w0, g), whole = g < q.to && c[0]! >= 0 && c[2]! <= 1080 && c[1]! >= 0 && c[3]! <= 1920; if (whole && a0 < 0) a0 = g; if (!whole && a0 >= 0) { if (g - a0 > f1 - f0) { f0 = a0; f1 = g; } a0 = -1; } }
    if (m.read === false) continue;
    if (!single) { if (f1 === f0) { fault.push(`"${q.p.write}" at ${q.from} is never whole in the picture`); continue; } q.from = f0; q.to = f1; }
    const f = q.from, b = onScreen(w0, f), size = Math.round((q.p.size ?? 400) * view(film, f)[2]), ink = inkOf(look, q.p.ink ?? m.ink), c = ratio(ink, groundAt(Math.round((q.from + q.to) / 2))), need = size < 90 ? 4.5 : 2.9;
    if (c < need) fault.push(`"${q.p.write}" at ${q.from}: ${ink} on ${groundAt(f)} has a contrast of ${c.toFixed(1)}, needs ${need}`);
    if (size * (look.weight ?? 0.13) < 5) note.push(`"${q.p.write}": strokes of ${(size * (look.weight ?? 0.13)).toFixed(1)} px are lost on a phone`);
    if (q.p.only || q.p.write.trim().length === 1) { const say = (q.p.only ?? [0]).map((i) => q.p.write![i]).join(""); rests.push([say, q.from, q.to]); if (q.to - q.from < 4) note.push(`form "${m.id}": the letter "${say}" rests ${q.to - q.from} frames at ${q.from}, needs 4 (5 to 8 is good)`); continue; }
    texts.push({ say: q.p.write, in: q.from, out: q.to, box: b, size });
  }
  // a relay that leaves its letters: the word stands when the last one has arrived
  const word = m.pose.only ? m.pose.write : undefined, left = steps.filter((s) => s.leave && s.to?.write === word);
  if (word) { const last = steps.filter((s) => s.to?.write === word && s.to.only).pop(); if (left.length >= word.replace(/ /g, "").length - 1 && last) { const until = Math.min(...left.map((s) => (typeof s.leave === "object" ? s.leave.until : undefined) ?? gone(m)), film.frames), st = strokesOf(look, { ...m.pose, only: undefined }, m.ink), at = last.at + (last.len ?? 16); texts.push({ say: word, in: at, out: until, box: onScreen(box(st), Math.round((at + until) / 2)), size: Math.round((m.pose.size ?? 400) * view(film, at)[2]) }); } else if (word.length > 5 && steps.filter((s) => s.to?.write === word && s.to.only).length > 4) fault.push(`"${word}" comes letter by letter and leaves nothing: more than five letters are not read. Use leave`); }
  void leftAt;
}
texts.sort((a, b) => a.in - b.in);
// one form hands a standing word to the next: that is one reading
for (let i = 1; i < texts.length; i++) { const b = texts[i]!, a = texts.slice(0, i).find((q) => q.say === b.say && Math.abs(q.out - b.in) < 2 && Math.abs(q.box[0]! - b.box[0]!) < 4 && Math.abs(q.box[1]! - b.box[1]!) < 4); if (a) { a.out = b.out; texts.splice(i--, 1); } }
for (const [i, a] of texts.entries()) for (const b of texts.slice(i + 1)) if (a.say !== b.say && Math.max(a.in, b.in) < Math.min(a.out, b.out)) { const w = Math.min(a.box[2]!, b.box[2]!) - Math.max(a.box[0]!, b.box[0]!), h = Math.min(a.box[3]!, b.box[3]!) - Math.max(a.box[1]!, b.box[1]!); if (w > 0 && h > 0) note.push(`"${a.say}" and "${b.say}" touch: look at frame ${Math.max(a.in, b.in)}`); }
for (const s of film.sounds ?? []) if (!(s.f >= 0 && s.f < film.frames)) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, grounds: [[look.ground, 0], ...(film.grounds ?? []).map((g) => [inkOf(look, g.color), g.at])], texts, bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }).replace(/"texts":|"bed":|"sounds":/g, "\n$&"));
console.log("when each word stands and can be read:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}   x ${t.box[0]} to ${t.box[2]}, y ${t.box[1]} to ${t.box[3]}`);
if (rests.length) console.log("single letters: " + rests.sort((a, b) => a[1] - b[1]).map(([c, a, b]) => `${c} ${a}-${b}`).join("  "));
stop();
