// bun ../tools/lay_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks spacing, overlaps, words and rests, writes reels/<id>/film.json for the other tools (with the sound of every landing).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Film, Pose, carriesPrint, colorOf, drawnOf, fitBox, fitSlot, groundAt, homeOf, landings, layOf, lensAt, poseOf, stepsOf } from "../studio/src/v4/kits/laid-out/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/lay_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const fault: string[] = [], note: string[] = [];
const stopNow = (e: unknown): never => { console.log("FAULT " + (e as Error).message); process.exit(1); };
let film!: Film;
try { film = (await import(path.resolve(file))).film as Film; } catch (e) { stopNow(e); }
if (!film) stopNow(new Error("the file exports no `film`"));
const ids = Object.keys(film.things), G = film.grid?.gap ?? 20;
// 0. names and value types, with an answer that says what to write
const known: Record<string, string[]> = { film: "id frames rest_from look grid things lays acts moves sweeps lens grounds rooms bed sounds tune fx_db bed_db".split(" "), thing: "kind word span size body mark dark color say align wght track z over back turns mat quiet set last noShadow by".split(" "), act: "at lay how step len order origin from out room tilt curve quiet db but".split(" "), move: "at id len curve back step x y rot s lift flat turn peel".split(" "), sweep: "at len dir tool to from ids curve chain quiet".split(" "), lens: "at v len curve follow".split(" "), sound: "f s note to db len pan room".split(" ") };
const keys = (what: string, where: string, o: object) => { for (const k of Object.keys(o)) if (!known[what]!.includes(k)) fault.push(`${where}: no field "${k}". There are: ${known[what]!.join(" ")}`); };
keys("film", "film", film); ids.forEach((k) => keys("thing", `thing ${k}`, film.things[k]!)); film.acts.forEach((a) => keys("act", `act at ${a.at}`, a)); film.moves?.forEach((a) => keys("move", `move at ${a.at}`, a)); film.sweeps?.forEach((a) => keys("sweep", `sweep at ${a.at}`, a)); film.lens?.forEach((a) => keys("lens", `lens at ${a.at}`, a)); film.sounds?.forEach((a) => keys("sound", `sound at ${a.f}`, a));
const hows = "slide place drop push stand fall cut".split(" ");
for (const a of film.acts) if (a.how && !hows.includes(a.how)) fault.push(`act at ${a.at}: how is "${a.how}". There are: ${hows.join(" ")}`);
if (film.acts[0] && film.acts[0].at > 0) note.push(`nothing lies on the table before frame ${film.acts[0].at}: the first picture is empty`);
try { for (const n of Object.keys(film.lays)) layOf(film, n); for (const k of ids) { homeOf(film, k); drawnOf(film, k); colorOf(film, film.things[k]!.body, "paper"); colorOf(film, film.things[k]!.mark, "a"); colorOf(film, film.things[k]!.color, "ink"); if (film.things[k]!.back) drawnOf(film, k, true); } poseOf(film, ids[0]!, film.frames - 1); lensAt(film, 0); } catch (e) { stopNow(e); }
if (fault.length) { console.log(fault.map((q) => "FAULT " + q).join("\n")); process.exit(1); }

// 1. the lays: equal gaps, nothing over another
for (const n of Object.keys(film.lays)) {
  const l = layOf(film, n);
  for (const k of l.order) { const f = fitSlot(homeOf(film, k), l.slots[k]!); if (f.off > 0.6) fault.push(`lay ${n}: "${k}" is ${homeOf(film, k).map(Math.round).join(" by ")} px and does not fit its place of ${Math.round(l.slots[k]!.w)} by ${Math.round(l.slots[k]!.h)}. A thing has one form in the whole film: give it the same number of cells everywhere`); else if (l.kind === "grid" && Math.abs(f.s - 1) > 0.01) note.push(`lay ${n}: "${k}" is drawn at ${f.s.toFixed(2)} of its size`); }
  if (l.kind === "heap" || l.kind === "word") continue;
  const box = l.order.map((k) => { const s = l.slots[k]!; return { k, x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2 }; }), gaps = new Set<number>();
  for (const a of box) for (const b of box) { if (a === b) continue; const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0), free = (k: string, o: string) => { const v = film.things[k]!.over; return v === true || [v].flat().includes(o); }; if (ox > 0.5 && oy > 0.5 && a.k < b.k && !free(a.k, b.k) && !free(b.k, a.k)) fault.push(`lay ${n}: "${a.k}" and "${b.k}" lie over each other`); if (oy > 0.5 && b.x0 >= a.x1 && !box.some((c) => c !== a && c !== b && c.x0 >= a.x1 - 0.5 && c.x1 <= b.x0 + 0.5 && Math.min(a.y1, c.y1, b.y1) - Math.max(a.y0, c.y0, b.y0) > 0.5)) gaps.add(+(b.x0 - a.x1).toFixed(1)); if (ox > 0.5 && b.y0 >= a.y1 && !box.some((c) => c !== a && c !== b && c.y0 >= a.y1 - 0.5 && c.y1 <= b.y0 + 0.5 && Math.min(a.x1, c.x1, b.x1) - Math.max(a.x0, c.x0, b.x0) > 0.5)) gaps.add(+(b.y0 - a.y1).toFixed(1)); }
  const cell = l.cell, bad = [...gaps].filter((g) => Math.abs(g - l.gap) > 0.5 && !cell.some((c) => Math.abs(((g - l.gap) % (c + l.gap) + (c + l.gap)) % (c + l.gap)) < 0.5)); if (bad.length && l.kind !== "row") fault.push(`lay ${n}: gaps of ${bad.join(", ")} px beside ${l.gap}`);
}
// 2. drawings and words fill their cells
for (const k of ids) { const d = drawnOf(film, k), t = film.things[k]!; if (d.word && Math.abs(d.word.miss) > 1 && !(d.word.miss > 0 && t.align)) {
    const c = Array.isArray(film.grid?.cell) ? film.grid!.cell as [number, number] : [film.grid?.cell ?? 120, film.grid?.cell ?? 120] as [number, number], fits: string[] = [];
    for (let r = 1; r <= 4; r++) for (let q = 1; q <= 9; q++) if (q * c[0] + (q - 1) * G <= 960 && fitBox(t.word!, q * c[0] + (q - 1) * G, r * c[1] + (r - 1) * G, { font: film.look.font, wght: t.wght ?? film.look.wght ?? 700, track: t.track }).miss === 0) fits.push(`${q} by ${r}`);
    fault.push(`the word "${t.word}" is ${Math.round(Math.abs(d.word.miss))} px ${d.word.miss < 0 ? "too wide" : "too narrow"} for its ${Math.round(d.w)} by ${Math.round(d.h)} px. It fills ${fits.length ? fits.join(", ") + " cells" : "no whole cells at this grid"} exactly; or set align: "l" and let it be shorter than its cells`);
  } for (const l of d.lines) if (l.over > 1) fault.push(`"${l.t}" on "${k}" stands ${Math.round(l.over)} px out of the print area: leave out its size, or use a wider thing`); }

// 3. what can be read, when
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const N = film.frames, poses: Record<string, Pose[]> = Object.fromEntries(ids.map((k) => [k, Array.from({ length: N }, (_, f) => poseOf(film, k, f))])), lens = Array.from({ length: N }, (_, f) => lensAt(film, f));
const z = (k: string, f: number) => (film.things[k]!.z ?? ids.indexOf(k)) + (poses[k]![f]!.lift > 30 ? 1000 : 0);
const inBox = (k: string, f: number, x: number, y: number) => { const p = poses[k]![f]!; if (!p.show) return false; const [w, h] = homeOf(film, k), a = (-p.rot * Math.PI) / 180, dx = x - p.x, dy = y - p.y; return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < (w / 2) * p.s * p.flat && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < (h / 2) * p.s; };
const texts: Record<string, unknown>[] = [];
type Item = { id: string; t: string; x0: number; y0: number; x1: number; y1: number; size: number; color: string; back: boolean };
const items: Item[] = [];
for (const id of ids) for (const back of film.things[id]!.back ? [false, true] : [false]) { const d = drawnOf(film, id, back); if (back && !d.lines.length && !d.word) continue; if (d.word && !(back && !film.things[id]!.back?.kind)) { const l = d.word.line; items.push({ id, t: film.things[id]!.word!, x0: d.word.x + l.x0, x1: d.word.x + l.x1, y0: h0(d.word.y + l.top), y1: d.word.y + l.bottom, size: l.size, color: colorOf(film, film.things[id]!.color, "ink"), back }); } for (const l of d.lines) items.push({ id, t: l.t, x0: l.x + l.line.x0, x1: l.x + l.line.x1, y0: l.y + l.line.top, y1: l.y + l.line.bottom, size: l.size, color: colorOf(film, l.color, "ink"), back }); }
function h0(v: number) { return v; }
for (const it of items) {
  const t = film.things[it.id]!, runs: { a: number; b: number; box: number[]; size: number }[] = [], [w, h] = homeOf(film, it.id), d = drawnOf(film, it.id, it.back); let still = 0, low = 99;
  for (let f = 0; f < N; f++) {
    const p = poses[it.id]![f]!, [lx, ly, lz] = lens[f]!, q = poses[it.id]![Math.max(0, f - 1)]!, [mx, my, mz] = lens[Math.max(0, f - 1)]!;
    if (!p.show || p.flat < 0.98 || p.peel > 0.03 || Math.abs(Math.cos(p.turn * Math.PI)) < 0.95 || (Math.cos(p.turn * Math.PI) < 0) !== it.back || Math.abs(((p.rot + 540) % 360) - 180) > 6) { still = 0; continue; }
    const sp = Math.hypot((p.x - lx) * lz - (q.x - mx) * mz, (p.y - ly) * lz - (q.y - my) * mz); if (sp > 9) { still = 0; continue; } still++;
    const S = (x: number, y: number) => [540 + (p.x + (x - w / 2) * p.s - lx) * lz, 820 + (p.y + (y - h / 2) * p.s - ly) * lz] as const, [a, b] = S(it.x0, it.y0), [c, e] = S(it.x1, it.y1), box = [a, b, c, e].map(Math.round);
    if (box[2]! < 0 || box[0]! > 1080 || box[3]! < 0 || box[1]! > 1920) { still = 0; continue; }
    const cover = [0.05, 0.25, 0.5, 0.75, 0.95].flatMap((u) => [0.25, 0.75].map((v) => [p.x + (it.x0 + (it.x1 - it.x0) * u - w / 2) * p.s, p.y + (it.y0 + (it.y1 - it.y0) * v - h / 2) * p.s])).filter(([x, y]) => ids.some((k) => k !== it.id && z(k, f) > z(it.id, f) && !["pane", "frame"].includes(film.things[k]!.kind ?? "") && inBox(k, f, x!, y!))).length;
    if (cover > 1) { still = 0; continue; }
    const under = ids.filter((k) => k !== it.id && z(k, f) < z(it.id, f) && poses[k]![f]!.show && film.things[k]!.word === undefined && inBox(k, f, p.x, p.y)).sort((x, y) => z(y, f) - z(x, f))[0], room = film.rooms?.find((r) => p.x >= r.box[0] && p.x < r.box[0] + r.box[2] && p.y >= r.box[1] && p.y < r.box[1] + r.box[3]);
    const def = it.back ? { ...t, ...t.back } : t, on = t.word !== undefined && !it.back ? (under ? colorOf(film, film.things[under]!.body, "paper") : room?.ground ?? groundAt(film, f)) : def.kind === "sticker" ? colorOf(film, def.mark, "a") : colorOf(film, def.body, "paper"); void d;
    low = Math.min(low, ratio(it.color, on));
    const last = runs[runs.length - 1], size = Math.round(it.size * p.s * lz), free = (r: number[]) => Math.min(r[0]! - 70, 1010 - r[2]!, r[1]! - 270, 1300 - r[3]!);
    if (last && last.b === f - 1) { last.b = f; if (free(box) > free(last.box)) last.box = box; last.size = Math.max(last.size, size); } else runs.push({ a: f, b: f, box, size });
  }
  if (t.set) continue;
  const need = 10 + 6 * it.t.split(/\s+/).length;
  if (!runs.some((r) => r.b - r.a > 5)) fault.push(`"${it.t}" on "${it.id}" can never be read: it is covered, crooked, moving or outside (set: true if that is meant)`);
  else if (low < 4.5) fault.push(`"${it.t}" has a contrast of ${low.toFixed(1)}, needs 4.5`);
  const safe = (r: { box: number[] }) => r.box[0]! >= 70 && r.box[2]! <= 1010 && r.box[1]! >= 270 && r.box[3]! <= 1300; let long = runs.filter((r) => r.b - r.a + 1 >= need); if (long.some(safe)) long = long.filter(safe); // read once in a good place, it may stand elsewhere later
  for (const r of (long.length ? long : runs.sort((x, y) => y.b - y.a - x.b + x.a).slice(0, 1))) texts.push({ say: it.t, in: r.a, out: r.b + 1, box: r.box, size: r.size, ...(t.last !== undefined && t.last >= r.a - 12 && t.last <= r.b ? { last: t.last } : {}) });
}
texts.sort((a, b) => (a.in as number) - (b.in as number));
// 4. resting pictures: crooked or touching where nobody meant it
const calm: [number, number][] = []; let from = -1;
for (let f = 1; f < N; f++) { const ok = ids.every((k) => { const p = poses[k]![f]!, q = poses[k]![f - 1]!; return p.show === q.show && (!p.show || (Math.hypot(p.x - q.x, p.y - q.y) < 0.05 && Math.abs(p.rot - q.rot) < 0.02)); }); if (ok && from < 0) from = f; if ((!ok || f === N - 1) && from >= 0) { if (f - from >= 8) calm.push([from, f]); from = -1; } }
console.log("resting pictures:", calm.map(([a, b]) => `${a} to ${b}`).join(", ") || "none");
const crooked = calm.flatMap(([a]) => ids.filter((k) => { const p = poses[k]![a]!, r = Math.abs(((p.rot + 45) % 90 + 90) % 90 - 45), l = film.acts.filter((q) => q.at <= a).pop(); return p.show && r > 0.05 && r < 1.2 && l && layOf(film, l.lay).kind !== "heap"; }).map((k) => `${k} at ${a}`)); if (crooked.length) fault.push(`almost straight, which looks like a mistake: ${crooked.join(", ")}. Square it or turn it by 3 degrees or more`);
// flight: two things that pass through each other
let hits = 0, worst = ""; for (let f = 1; f < N; f += 2) for (let i = 0; i < ids.length; i++) { const a = ids[i]!, p = poses[a]![f]!; if (!p.show || p.lift > 20 || film.things[a]!.over || film.things[a]!.word !== undefined) continue; const mv = Math.hypot(p.x - poses[a]![f - 1]!.x, p.y - poses[a]![f - 1]!.y); if (mv < 6) continue; for (const b of ids) { const q = poses[b]![f]!; if (b === a || !q.show || q.lift > 20 || film.things[b]!.over || film.things[b]!.word !== undefined) continue; const act = film.acts.filter((v) => v.at <= f).pop(); if (act && layOf(film, act.lay).kind === "heap") continue; const [w, h] = homeOf(film, a), [c, d] = homeOf(film, b); if (Math.abs(p.x - q.x) < (Math.min(w, h) + Math.min(c, d)) * 0.4 && Math.abs(p.y - q.y) < (Math.min(w, h) + Math.min(c, d)) * 0.4) { hits++; worst ||= `${a} and ${b} at ${f}`; } } }
if (hits > 3) note.push(`things slide through each other on ${hits} frames, first ${worst}: another side in \`from\`, more \`room\`, or how: "place"`);
const count = Math.max(...Array.from({ length: Math.ceil(N / 10) }, (_, i) => ids.filter((k) => poses[k]![i * 10]!.show && film.things[k]!.word === undefined).length)); if (count > 26) note.push(`${count} things at once: over 26 it becomes a pattern`);
const cols = new Set(ids.flatMap((k) => { const t = film.things[k]!; return t.word !== undefined ? [] : [colorOf(film, t.body, "paper")]; })); if (cols.size > 5) note.push(`${cols.size} body colours, three or four are a family`);
// 5. sound of the landings
const land = landings(film), tune = film.tune ?? ["D3", "A3", "F3", "C4", "D4", "A3"], sounds = [...(film.sounds ?? [])]; let k = 0, prev = -9;
for (const l of land) { if (l.f - prev < 1) continue; const near = land.filter((q) => Math.abs(q.f - l.f) < 6).length; sounds.push({ f: l.f, s: "set_" + l.mat, note: tune[k++ % tune.length], db: Math.round((l.db ?? -23 + l.big * 5) - Math.min(7, near)), pan: +((l.x - lens[Math.min(N - 1, l.f)]![0]) / 900).toFixed(2) }); prev = l.f; }
for (const w of film.sweeps ?? []) if (!w.quiet) sounds.push({ f: w.at + 1, s: "sweep", len: w.len ?? 24, db: -21 });
for (const m of film.moves ?? []) if (m.peel) sounds.push({ f: m.at, s: "peel", len: m.len ?? 12, db: -20 });
for (const s of sounds) if (s.f < 0 || s.f >= N) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
sounds.sort((a, b) => a.f - b.f); void stepsOf; void carriesPrint; void G;
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: N, rest_from: film.rest_from, grounds: [[film.look.ground, 0], ...(film.grounds ?? [])], texts, bed: film.bed ?? [], sounds, ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log("when each word can be read:"); for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}`);
console.log(`${land.length} landings, ${sounds.length} sounds`);
console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean");
process.exit(fault.length ? 1 : 0);
