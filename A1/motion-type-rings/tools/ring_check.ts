/** What a viewer can read at each reading place, and everything that can go wrong with rings.
 *  bun ../tools/ring_check.ts src/v4/reel<NN>/film.ts      from studio; writes reels/<id>/film.json; exit code 1 if a line starts with FAULT */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Film, Reading, Ring, eyeOf, groundOf, indexOf, inkOf, layout, readAt, rotOf, settingOf, startX, stateOf, styleOf, toScreen } from "../studio/src/v4/kits/type-rings";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/ring_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const { film } = (await import(path.resolve(file))) as { film: Film };
const bad: string[] = [], note: string[] = [];
const texts: Record<string, unknown>[] = [];
const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const groundAt = (f: number) => {   // the ground, or the disc that covers the middle of the picture
  let g = groundOf(film, f);
  for (const d of film.discs ?? []) { const s = stateOf<{ name: string; r: number }>(film, f, d.name); if (s.on && s.alpha > 0.9 && s.r * eyeOf(film, f).zoom > 1000) g = s.color; }
  return g.startsWith("#") ? g : inkOf(film, g);
};
const onDisc = (f: number, x: number, y: number) => { let g = groundAt(f); for (const d of film.discs ?? []) { const s = stateOf<{ name: string; r: number }>(film, f, d.name), e = eyeOf(film, f), c = toScreen(e, s.at); if (s.on && s.alpha > 0.9 && Math.hypot(c[0] - x, c[1] - y) < s.r * e.zoom) g = s.color; } for (const d of film.covers ?? []) { const s = stateOf<{ name: string; r0: number; r1: number; hole: [number, number] }>(film, f, d.name), e = eyeOf(film, f), c = toScreen(e, s.at), q = Math.hypot(x - c[0], y - c[1]) / e.zoom, a = (Math.atan2(x - c[0], c[1] - y) * 180) / Math.PI, m = (v: number) => ((v % 360) + 360) % 360; if (s.on && s.alpha > 0.9 && q > s.r0 && q < s.r1 && !(m(a - s.hole[0] - s.rot) < s.hole[1] - s.hole[0])) g = s.color; } return g; };

// rings: every stretch in which a word stands still at its reading place
for (const r of film.rings ?? []) {
  let run: { say: string; from: number; at: Reading; f: number } | null = null;
  const shut = (f: number) => {
    if (!run) return;
    const { say, from, at } = run, stay = f - from;
    if (r.reads !== false && stay >= 5) {
      texts.push({ say, in: from, out: f, box: at.box.map(Math.round), size: Math.round(at.size), ring: r.name });
      if (Math.abs(at.tilt) > 1.2 && Math.abs(eyeOf(film, run.f).rot) > 0.5) note.push(`"${say}" on ${r.name} is read at ${run.f} while the view is tilted ${eyeOf(film, run.f).rot.toFixed(0)} degrees; if that is not meant, rot: 0`);
      else if (Math.abs(at.tilt) > 1.2) bad.push(`"${say}" on ${r.name} stands ${at.tilt.toFixed(1)} degrees off level at ${run.f}; turn it with "to", not with "by"`);
      if (at.arc > 75 && r.reads !== "run") bad.push(`"${say}" on ${r.name} is bent over ${at.arc.toFixed(0)} degrees at ${run.f}: larger r, smaller size, or flat: true (up to 60 reads at once, 75 is the limit); a sentence that is meant to be read round the ring gets reads: "run"`);
const c = Math.max(...[0.2, 0.5, 0.8].map((q) => Math.round(from + (stay - 1) * q)).map((g) => contrast(stateOf<Ring>(film, g, r.name).color, onDisc(g, (at.box[0] + at.box[2]) / 2, (at.box[1] + at.box[3]) / 2))));   // a word that is dimmed afterwards has been read
      if (c < 2.5) { texts.pop(); note.push(`"${say}" on ${r.name} rests at ${run.f} with contrast ${c.toFixed(1)}: taken as texture, nobody can read it`); }
      else if (c < 4.5) bad.push(`"${say}" on ${r.name}: contrast ${c.toFixed(1)} at ${run.f}, needs 4.5`);
    }
    run = null;
  };
  let gone = 0;
  for (let f = 0; f <= film.frames; f++) {
    const at = f < film.frames ? readAt(film, f, r.name) : null, alpha = at ? stateOf<Ring>(film, f, r.name).alpha : 0;
    const good = at && at.whole && at.speed < 0.7 && Math.abs(at.off) < 1.2 && alpha > 0.9 && at.box[2] > 0 && at.box[0] < 1080 && at.box[3] > 0 && at.box[1] < 1920;
    if (good && run && run.say === at.say) { gone = 0; if (at.size > run.at.size || at.arc < run.at.arc - 1) { run.at = at; run.f = f; } continue; }
    if (run && !good && gone < 1 && f < film.frames) { gone++; continue; }
    shut(f - gone); gone = 0;
    if (good) run = { say: at.say, from: f, at, f };
  }
  const mine = texts.filter((t) => t.ring === r.name);
  if (r.reads === "run" && mine.length > 1) {   // one sentence: the words of the first way round, together
    const first = mine.filter((t, i) => mine.findIndex((q) => q.say === t.say) === i), box = first.map((t) => t.box as number[]);
    for (const t of mine) texts.splice(texts.indexOf(t), 1);
    texts.push({ say: r.items.map((i) => (typeof i === "string" ? i : i.say)).join(" "), in: first[0]!.in, out: mine.at(-1)!.out, last: first.at(-1)!.in, box: [Math.min(...box.map((b) => b[0]!)), Math.min(...box.map((b) => b[1]!)), Math.max(...box.map((b) => b[2]!)), Math.max(...box.map((b) => b[3]!))], size: first[0]!.size, ring: r.name });
  }
  if (r.reads !== false && !texts.some((t) => t.ring === r.name)) note.push(`nothing on ${r.name} is ever still at its reading place; if that is meant, reads: false`);
}
// rings that lie over each other, at every rest
const seen = new Set<string>();
for (let f = 0; f < film.frames; f += 5) {
  const on = (film.rings ?? []).map((r) => stateOf<Ring>(film, f, r.name)).filter((r) => r.on && r.alpha > 0.3 && Math.abs(rotOf(film, f + 1, r.name) - r.rot) < 0.4 && Math.abs(stateOf<Ring>(film, f + 1, r.name).r - r.r) < 1 && (r.open ?? 0) < 0.02 && (r.part ?? 1) > 0.05);
  const span = (r: Ring): [number, number] => { const s = settingOf(film, r), l = s.words.map((w) => w.line); if (r.set === "spoke") { const w = Math.max(...l.map((q) => q.x1 - q.x0)); return r.read === "left" ? [r.r, r.r + w] : [r.r, r.r + w]; } const up = Math.max(...l.map((q) => -q.top)), dn = Math.max(0, ...l.map((q) => q.bottom)) * 0.4; return r.read === "bottom" ? [r.r - up, r.r + dn] : [r.r - dn, r.r + up]; };
  // short rings may share a radius as long as their words stand at different angles
  const arcs = (r: Ring & { rot?: number }): [number, number][] => { const s = settingOf(film, r), side = r.set === "spoke" ? { top: 0, right: 90, bottom: 180, left: 270 }[r.read ?? "right"] : r.read === "bottom" ? 180 : 0; return s.words.map((w) => [side + w.angle * s.sign + (r.rot ?? 0), r.set === "spoke" ? ((r.size * 0.4) / r.r) * 57.3 : ((w.line.x1 - w.line.x0 + (w.line.glyphs.length - 1) * s.extra) / 2 / s.mid) * 57.3]); };
  const twin = (a: Ring & { rot?: number }, b: Ring & { rot?: number }) => a.r === b.r && a.size === b.size && JSON.stringify(a.items) === JSON.stringify(b.items) && Math.abs((a.rot ?? 0) - (b.rot ?? 0)) < 0.5;   // copies that have not parted yet
  const meet = (a: Ring, b: Ring) => !twin(a, b) && arcs(a).some(([x, p]) => arcs(b).some(([y, q]) => Math.abs(((((x - y) % 360) + 540) % 360) - 180) < p + q));
  for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
    const a = on[i]!, b = on[j]!, k = `${a.name}|${b.name}`;
    if (seen.has(k) || a.at[0] !== b.at[0] || a.at[1] !== b.at[1]) continue;
    const [a0, a1] = span(a), [b0, b1] = span(b);
    if (a0 < b1 - 2 && b0 < a1 - 2 && meet(a, b)) { seen.add(k); bad.push(`rings ${a.name} (${Math.round(a0)} to ${Math.round(a1)}) and ${b.name} (${Math.round(b0)} to ${Math.round(b1)}) lie over each other at ${f}; the outer one needs r ${Math.ceil(a0 < b0 ? b.r + a1 - b0 + 0.35 * a.size : a.r + b1 - a0 + 0.35 * b.size)}${a.set === "spoke" ? " (or r: outside(film, ring))" : ""}`); }
  }
  for (const r of on) if (r.set === "spoke" && !seen.has(r.name)) {
    const n = r.items.length * Number(r.copies ?? 1), need = n * r.size * 0.92, have = 2 * Math.PI * r.r;
    if (need > have) { seen.add(r.name); bad.push(`${r.name}: ${n} spokes of ${r.size} px touch at the inner end; at most ${Math.floor(have / r.size / 0.92)}, or r ${Math.ceil(need / 2 / Math.PI)}`); }
  }
  for (const r of on) if (r.set !== "spoke" && (r.spread ?? "even") === "even" && !seen.has(r.name)) {
    const s = settingOf(film, r), w = s.words.reduce((q, x) => q + x.line.x1 - x.line.x0 + 0.2 * r.size, 0), widest = Math.max(...s.words.map((x) => x.line.x1 - x.line.x0)) + 0.2 * r.size;
    if (widest * s.words.length > 2 * Math.PI * s.mid * 1.02 && w > 0) { seen.add(r.name); bad.push(`${r.name}: at equal angles the longest words touch; r at least ${Math.ceil((widest * s.words.length) / 2 / Math.PI)}, fewer words, or spread: "run"`); }
  }
}
// brakes and speeds
for (const [name, p] of indexOf(film).parts) for (const t of p.turns) {
  if (t.curve === "brake") {
    const ratio = Math.abs(t.end - t.from) / Math.abs(t.v0) / t.len;
    if (ratio > 0.62) note.push(`the brake of ${name} at ${t.at} has to run ${Math.round(Math.abs(t.end - t.from))} degrees and first gets faster: len ${Math.round(Math.abs(t.end - t.from) / 0.42 / Math.abs(t.v0))} lands like a wheel`);
  }
  if ((t.curve === "click" || t.curve === "soft" || t.curve === "glide") && p.kind === "ring") {
    const d = Math.abs(t.end - t.from), r = Number(p.part.r) * eyeOf(film, t.at + t.len).zoom * (Math.PI / 180) * d;
    if (t.curve !== "glide" && r / t.len > 130) note.push(`${name} at ${t.at}: ${Math.round(r)} px of travel in ${t.len} frames cannot be followed; len ${Math.ceil(r / 110)} or curve "glide"`);
  }
}
for (const r of film.rings ?? []) for (let f = 1; f < film.frames; f++) {
  if (indexOf(film).parts.get(r.name)!.turns.some((t) => t.curve === "cut" && Math.abs(t.at - f) < 2)) continue;
  const v = Math.abs(rotOf(film, f, r.name) - rotOf(film, f - 1, r.name)), n = r.items.length === 1 || new Set(r.items.map((i) => JSON.stringify(i))).size === 1 ? r.items.length * Number(r.copies ?? 1) : Number(r.copies ?? 1);
  const pitch = 360 / n, st = stateOf<Ring>(film, f, r.name);
  if (st.on && n > 3 && v > pitch * 0.38) { note.push(`${r.name} at ${f}: ${v.toFixed(1)} degrees a frame with the same words every ${pitch.toFixed(0)} degrees seems to run backwards; at most ${(pitch * 0.33).toFixed(1)}`); break; }
}
// level words
for (const s0 of film.says ?? []) {
  const part = s0.with ? stateOf<{ name: string }>(film, Math.min((s0.out ?? film.frames) - 8, s0.in + 14), s0.with) : null;
  const s = part ? { ...s0, x: s0.x + part.at[0], y: s0.y + part.at[1], on: "world" as const } : s0;
  const rows = s.say.split("\n"), st = styleOf(film, { ...s, track: s.track ?? (s.size > 110 ? -0.03 : -0.015) }), f = Math.min((s.out ?? film.frames) - 8, s.in + 14), e = s.on === "world" ? eyeOf(film, f) : { zoom: 1, b: [0, 0] as [number, number], rot: 0, to: [0, 0] as [number, number] };
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  rows.forEach((row, i) => { const l = layout(row, st), x = startX(l, s.x, s.align ?? "c"), y = s.y + i * (s.lead ?? 1.06) * s.size; box[0] = Math.min(box[0]!, x + l.x0); box[2] = Math.max(box[2]!, x + l.x1); box[1] = Math.min(box[1]!, y + l.top); box[3] = Math.max(box[3]!, y + l.bottom); });
  const b = [box[0]! * e.zoom + e.b[0], box[1]! * e.zoom + e.b[1], box[2]! * e.zoom + e.b[0], box[3]! * e.zoom + e.b[1]];
  texts.push({ say: rows.join(" "), in: s.in, out: s.out ?? film.frames, box: b.map(Math.round), size: Math.round(s.size * e.zoom), ...(s.last !== undefined ? { last: s.last } : {}), ...(s.set ? { set: true } : {}) });
  const under = s.ground ? inkOf(film, s.ground) : onDisc(f, (b[0]! + b[2]!) / 2, (b[1]! + b[3]!) / 2), c = contrast(inkOf(film, s.color), under);
  if (c < (s.size * e.zoom >= 72 ? 3 : 4.5) && !s.set) bad.push(`"${rows.join(" ")}": contrast ${c.toFixed(1)} of ${inkOf(film, s.color)} on ${under} at ${f}, needs ${s.size * e.zoom >= 72 ? 3 : 4.5}`);
}
{   // something has to happen in the first 0.4 s
  const look = (f: number) => JSON.stringify([[...indexOf(film).parts.keys()].map((n) => { const p = stateOf<Record<string, unknown> & { name: string }>(film, f, n); return p.on ? [n, +p.rot.toFixed(1), p.at, p.r, p.part, p.open, p.alpha, p.size, p.hole, p.r0, p.color] : n; }), eyeOf(film, f), (film.says ?? []).map((s) => f >= s.in + (s.how === "rise" ? 6 : 0))]);
  if (look(0) === look(11)) bad.push("nothing moves in the first 12 frames; for a wheel: { at: 0, ring, by: -24, len: 1, curve: \"cut\" }, { at: 1, ring, to: 0, len: 12 }");
}
texts.sort((a, b) => (a.in as number) - (b.in as number));
console.log("what a viewer can read, in order:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.ring ? `[${t.ring}] ` : ""}${t.say}  (${t.size} px, x ${(t.box as number[])[0]} to ${(t.box as number[])[2]}, y ${(t.box as number[])[1]} to ${(t.box as number[])[3]})`);
const dir = path.resolve(import.meta.dir, "../reels", film.id);
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, ...(film.voice ? { voice: true } : {}), grounds: film.grounds.map(([c, at]) => [c, at]), texts, bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log([...note.map((q) => "NOTE " + q), ...bad.map((q) => "FAULT " + q)].join("\n") || "rings clean");
process.exit(bad.length ? 1 : 0);
