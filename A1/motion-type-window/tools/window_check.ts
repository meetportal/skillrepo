// Checks the data of a motion-type-window film without drawing it, and writes reels/<id>/film.json for flow_check.py and flow_sound.py.
//   cd studio && bun ../tools/window_check.ts src/v4/reel<NN>/film.ts        exit code 1 when a line starts with FAULT
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { H, W, colorsOf, contrast, cutState, distance, groundAt, layout, lineOf, onScreen, passLen, passScenes, passTarget, sceneOf, sheetAt, sizeOf, standsOn, startX, value, view, type Film } from "../studio/src/v4/kits/type-window/film";

const given = process.argv[2], file = given && !existsSync(given) && existsSync(given + "x") ? given + "x" : given;   // film.tsx when film.ts is not there
if (!file) { console.error("usage: bun ../tools/window_check.ts src/v4/reel<NN>/film.ts   (from studio)"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film;
const bad: string[] = [], note: string[] = [];
const tell = (list: string[], s: string) => { if (!list.includes(s)) list.push(s); };

// frames
for (let f = 0; f < film.frames; f++) { try { view(film, f); } catch (e) { tell(bad, `frame ${f}: ${(e as Error).message}`); break; } }
const ids = film.scenes.map((s) => s.id);
if (new Set(ids).size < ids.length) bad.push("two scenes have the same id");
for (const s of film.scenes) if (new Set(s.cuts.map((c) => c.id)).size < s.cuts.length) bad.push(`scene "${s.id}": two cuts have the same id`);

/** Colour of a flat ground once a change that begins about then is done. */
const flatAt = (s: Film["scenes"][number], f: number) => [...(s.colors ?? [])].filter((k) => k.at <= f + 10).sort((a, b) => a.at - b.at).at(-1)?.color ?? s.ground;
// each cut by itself: does the letter shape fit, do the colours stand off the sheet
for (const s of film.scenes) for (const c of s.cuts) {
  try {
    const { line, short } = lineOf(film, c), name = c.say ?? c.id;
    if (Math.abs(short) > 2) bad.push(`"${name}" cannot be ${c.w} wide and ${c.h} high: ${short > 0 ? `${Math.round(short)} px are missing, the widest letters end there; make h ${Math.round(c.h! * c.w! / (c.w! - short))}` : `it is ${Math.round(-short)} px too wide, the narrowest letters end there; make h ${Math.round(c.h! * c.w! / (c.w! - short))}`} or leave h out`);
    if (c.shape && c.set) continue;
    const sheet = c.on ? s.sheets?.find((q) => q.id === c.on)?.color : groundAt(s).flat;
    if (c.on && !sheet) { bad.push(`cut "${c.id}" lies on "${c.on}", scene "${s.id}" has no such sheet`); continue; }
    for (const [w, at] of [[c.world, c.in], ...(c.turns ?? []).map((t) => [t.world, t.at])] as [string, number][]) {
      const under = sheet ? [c.on ? sheet : flatAt(s, at)] : colorsOf(film, groundAt(s).world!);
      const cs = colorsOf(film, w), low = Math.min(...cs.flatMap((q) => under.map((u) => contrast(q, u))));
      const inner = Math.max(1, ...cs.flatMap((a) => cs.map((b) => distance(a, b)))), rim = cs.flatMap((q) => under.map((u) => distance(q, u))).reduce((m, v, _, l) => m + v / l.length, 0);
      const weak = cs.filter((q) => under.some((u) => contrast(q, u) < 2.6));
      if (weak.length) bad.push(`"${name}": ${weak.join(", ")} of world "${w}" stands only ${low.toFixed(1)} to 1 off its sheet, needs 2.6: the letter loses its edge there`);
      else if (!c.shape && rim / inner < 1.3) note.push(`"${name}": the colours of "${w}" are as far from each other (${Math.round(inner)}) as from the sheet (${Math.round(rim)}), hue counted; the word can break into pieces. Bring them nearer to each other, or prove it with window_read`);
    }
    if (line && c.say!.replace(/\s/g, "").length > 11) note.push(`"${name}" is long for a window: strokes get thin; two lines are two cuts`);
    if (c.open?.length && s.cuts.length) { const last = [...c.open].sort((a, b) => a.at - b.at).at(-1)!; if (last.by !== 0 && !c.set && !c.out) note.push(`"${name}" stays open after ${last.at}`); }
  } catch (e) { bad.push((e as Error).message); }
}

// passes
for (const p of film.passes ?? []) try {
  const t = passTarget(film, p), q0 = passScenes(p), end = p.at + passLen(p);
  if (sceneOf(film, p.from).to !== end) bad.push(`pass at ${p.at} ends at ${end}, scene "${p.from}" must end there too (to: ${sceneOf(film, p.from).to})`);
  if (sceneOf(film, p.to).from !== p.at) bad.push(`scene "${p.to}" must begin with the pass, from: ${p.at}`);
  const a = sceneOf(film, q0.outer), b = sceneOf(film, q0.inner), c = a.cuts.find((q) => q.id === p.cut)!;
  const A = groundAt(a), under = c.on ? a.sheets!.find((q) => q.id === c.on)!.color : A.flat ?? A.world;
  const turned = [...(c.turns ?? [])].filter((q) => q.at <= p.at).sort((x, y) => x.at - y.at).at(-1)?.world ?? c.world;
  const lands = p.into === "counter" ? under! : turned, ground = standsOn(b, p.back ? p.at : end), same = lands === ground || colorsOf(film, lands).length === 1 && colorsOf(film, lands)[0]!.toLowerCase() === ground.toLowerCase();
  if (!same) bad.push(`pass at ${p.at} flies into ${lands}, but scene "${b.id}" stands on ${ground}: it would jump at ${p.back ? p.at : end}. Give the scene inside ground: "${lands}" or a sheet of that colour that covers the frame`);
  if (t.w < 14) note.push(`pass at ${p.at}: the free place in the letter is only ${Math.round(t.w)} px wide, ${Math.round(t.z)} times closer; a wider letter flies calmer`);
  if (Math.abs(t.rot) > 1) note.push(`pass at ${p.at}: the word is turned by ${Math.round(t.rot)} degrees; the pass turns it straight`);
  if (p.back) continue;
  const first = b.cuts.filter((q) => q.in <= p.at + 4).length; if (!first) note.push(`pass at ${p.at}: nothing is in the letter yet (right if the next picture is meant to be empty); let the next word be there from ${p.at} (in: ${p.at}, how: "cut")`);
  if (b.lens?.some((k) => k.at <= end)) note.push(`pass at ${p.at}: scene "${b.id}" moves its lens before ${end}; it is only used after the pass`);
} catch (e) { bad.push((e as Error).message); }
for (const p of film.splits ?? []) try {
  if (sceneOf(film, p.from).to !== p.at) bad.push(`split at ${p.at}: scene "${p.from}" must end at ${p.at} (to: ${sceneOf(film, p.from).to})`);
  if (sceneOf(film, p.to).from !== p.at) bad.push(`split at ${p.at}: scene "${p.to}" must begin at ${p.at}`);
  if (p.line[0][0] > p.line[1][0]) bad.push(`split at ${p.at}: write the left end of the line first`);
} catch (e) { bad.push((e as Error).message); }
for (const r of film.rewind ?? []) {
  if (!(r.to < r.from && r.from <= r.at)) bad.push(`rewind at ${r.at}: needs to < from <= at`);
  if (r.from < r.at - 3) note.push(`rewind at ${r.at} begins with picture ${r.from}: it jumps unless the film stands still since then`);
}

// reading: when is each text whole, still and uncovered
type Run = { a: number; b: number; box: number[]; size: number };
const texts: Record<string, unknown>[] = [], covered = (sheets: ([number, number, number, number] | null)[], b: number[]) => { const A = (b[2]! - b[0]!) * (b[3]! - b[1]!); return sheets.reduce((s, q) => q ? s + Math.max(0, Math.min(q[0] + q[2], b[2]!) - Math.max(q[0], b[0]!)) * Math.max(0, Math.min(q[1] + q[3], b[3]!) - Math.max(q[1], b[1]!)) : s, 0) / A; };
const follow = (at: (f: number) => { box: number[]; size: number; ok: boolean } | null) => {
  const runs: Run[] = []; let cur: Run | null = null, prev: number[] | null = null, seen = false, inFrame = false, widest: number[] | null = null;
  for (let f = 0; f < film.frames; f++) {
    const q = at(f); seen ||= !!q;
    const still = q && (!prev || Math.max(...q.box.map((v, i) => Math.abs(v - prev![i]!))) < 7);
    prev = q?.box ?? null; if (q && (!widest || q.box[2]! - q.box[0]! > widest[2]! - widest[0]!)) widest = q.box;
    const inside = q && q.box[0]! >= 40 && q.box[2]! <= W - 40 && q.box[1]! > 60 && q.box[3]! < H - 60; inFrame ||= !!inside;
    if (q?.ok && still && inside) { if (!cur) runs.push((cur = { a: f, b: f + 1, box: q.box, size: q.size })); cur.b = f + 1; if (f - cur.a < 14) cur.box = q.box; } else cur = null;
  }
  return { runs, seen, inFrame, box: widest };
};
/** The run a reader uses: the first inside the safe area that is long enough, else the longest. */
const pick = (runs: Run[], say: string) => runs.find((r) => r.b - r.a >= 10 + 6 * say.split(/\s+/).length && r.box[0]! >= 69.5 && r.box[2]! <= 1010.5 && r.box[1]! >= 270 && r.box[3]! <= 1300) ?? [...runs].sort((a, b) => b.b - b.a - (a.b - a.a))[0];
for (const s of film.scenes) {
  const order = (s.sheets ?? []).map((q) => q.id), z = (on?: string) => (on ? order.indexOf(on) : -1);
  const front = (on: string | undefined, g: number, skip: [number, number][]) => (s.sheets ?? []).filter((q) => z(q.id) > z(on)).map((q) => sheetAt(s, q, g, skip));
  for (const c of s.cuts) {
    if (!c.say) continue;
    try {
    const r = follow((f) => {
      const v = view(film, f); if (v.scene.id !== s.id || v.pass) return null;
      const st = cutState(film, s, c, v.g, v.skip); if (!st) return null;
      const xs = st.letters.flatMap((l) => [l.box[0] + l.dx, l.box[0] + l.box[2] + l.dx]), ys = st.letters.flatMap((l) => [l.box[1] + l.dy, l.box[1] + l.box[3] + l.dy]);
      const pts = [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)], [Math.min(...xs), Math.max(...ys)], [Math.max(...xs), Math.min(...ys)]].map(([x, y]) => { const a = (st.m.rot * Math.PI) / 180; return [st.m.x + st.m.s * (x! * Math.cos(a) - y! * Math.sin(a)), st.m.y + st.m.s * (x! * Math.sin(a) + y! * Math.cos(a))] as [number, number]; });
      const b0 = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
      const p0 = onScreen(v.lens, [b0[0]!, b0[1]!]), p1 = onScreen(v.lens, [b0[2]!, b0[3]!]);
      return { box: [...p0, ...p1], size: st.line!.cap * st.m.s * v.lens.z, ok: st.letters.every((l) => l.open > 0.97) && covered(front(c.on, v.g, v.skip), b0) < 0.03 };
    });
    const best = pick(r.runs, c.say);
    if (!best) { if (!c.set) tell(r.inFrame || !r.seen ? note : bad, `"${c.say}" (${s.id}) ${r.seen ? "is never whole, still and inside the frame" : "is only seen inside a pass or never"}; mark it set: true if that is meant`); if (!r.seen || c.set) continue; continue; }
    texts.push({ say: c.say, in: best.a, out: best.b, box: best.box.map(Math.round), size: Math.round(best.size), ...(c.last !== undefined ? { last: c.last } : {}), ...(c.set ? { set: true } : {}), window: true });
    } catch (e) { tell(bad, (e as Error).message); }
  }
  for (const q of s.says ?? []) {
    const color = q.color ?? film.look.ink, sheet = q.on ? [s.sheets!.find((x) => x.id === q.on)!.color] : groundAt(s).flat ? [flatAt(s, q.in)] : colorsOf(film, groundAt(s).world!);
    const low = Math.min(...sheet.map((u) => contrast(color, u))); if (low < 4.5) bad.push(`"${q.say}": ${color} on ${sheet.join(", ")} is ${low.toFixed(1)} to 1, needs 4.5`);
    const sz = sizeOf(film, q), n = q.say.split(/\s+/).length; if (q.words && q.words.length !== n) bad.push(`"${q.say}" has ${n} words and ${q.words.length} frames in words`);
    const last = q.words ? Math.max(...q.words) : q.in, lines = q.say.split("\n").map((t) => { const l = layout(t, { size: sz, font: q.font ?? film.look.font, wght: q.wght ?? 800, wdth: q.wdth, track: q.track, pairs: q.pairs }); const x = startX(l, 0, q.align ?? "l"); return [x + l.x0, x + l.x1, l.top, l.bottom]; });
    const r = follow((f) => {
      const v = view(film, f); if (v.scene.id !== s.id || v.pass || v.g < q.in || v.g >= (q.out ?? 1e9) || v.skip.some(([a, b]) => q.in > a && q.in < b)) return null;
      const home = q.on ? s.sheets!.find((x) => x.id === q.on)! : null, d = home ? sheetAt(s, home, v.g, v.skip) : null, x = value(q.keys, "x", q.x, v.g, v.skip) + (d ? d[0] - (home!.box?.[0] ?? 0) : 0), y = value(q.keys, "y", q.y, v.g, v.skip) + (d ? d[1] - (home!.box?.[1] ?? 0) : 0), k = value(q.keys, "s", 1, v.g, v.skip), lead = sz * (q.lead ?? 1.08);
      const b0 = [x + k * Math.min(...lines.map((l) => l[0]!)), y + k * lines[0]![2]!, x + k * Math.max(...lines.map((l) => l[1]!)), y + k * (lines.at(-1)![3]! + lead * (lines.length - 1))];
      return { box: [...onScreen(v.lens, [b0[0]!, b0[1]!]), ...onScreen(v.lens, [b0[2]!, b0[3]!])], size: sz * k * v.lens.z, ok: covered(front(q.on, v.g, v.skip), b0) < 0.03 };
    });
    const best = pick(r.runs, q.say);
    if (!best) { if (!q.set) bad.push(`"${q.say}" (${s.id}) is never still, uncovered and inside the frame${r.box && (r.box[0]! < 40 || r.box[2]! > W - 40) ? `: it runs from x ${Math.round(r.box[0]!)} to ${Math.round(r.box[2]!)}; w: 940 instead of size fits it` : ""}`); continue; }
    texts.push({ say: q.say.replace(/\n/g, " "), in: best.a, out: best.b, box: best.box.map(Math.round), size: Math.round(best.size), ...(q.words || q.last !== undefined ? { last: q.last ?? last } : {}), ...(q.set ? { set: true } : {}) });
  }
}
texts.sort((a, b) => (a.in as number) - (b.in as number));

// first frame, turns of ground
const g: [string, number][] = []; film.scenes.forEach((s) => { const q = groundAt(s).flat ?? groundAt(s).world!; if (!g.length || g.at(-1)![0] !== q) g.push([q, g.length ? s.from + (film.passes?.find((p) => p.to === s.id) ? passLen(film.passes!.find((p) => p.to === s.id)!) : 0) : 0]); });
for (const q of film.sounds ?? []) if (q.f < 0 || q.f >= film.frames) bad.push(`sound ${q.s} at ${q.f} is outside the film`);
const dir = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, texts, grounds: g, bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
writeFileSync(path.join(dir, "shots.json"), JSON.stringify(film.scenes.map((s, i) => ({ id: `${i + 1}_${s.id}`, from: s.from, to: (film.scenes[i + 1]?.from ?? film.frames) - 1 }))));
console.log("the film as a reader gets it (whole, still, uncovered):");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.window ? "WINDOW" : "      "} ${t.say}   ${(t.box as number[]).join(" ")}  ${t.size} px`);
console.log([...note.map((q) => "NOTE " + q), ...bad.map((q) => "FAULT " + q)].join("\n") || "clean");
process.exit(bad.length ? 1 : 0);
