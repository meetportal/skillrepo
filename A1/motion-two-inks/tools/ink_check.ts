// bun ../tools/ink_check.ts src/v4/reel<NN>/film.ts      from studio/. Looks at the print itself: can each word be read against what really lies round it, when do the plates meet, is it heard. Writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Act, Film, Item, M, Shared, Word, actsOf, covers, find, inkAt, outlinesOf, overprint, placeOf, shown, typeOf, plateOf, mul } from "../studio/src/v4/kits/two-inks/film";
import { CURVES } from "../studio/src/v4/kits/two-inks/ease";
import { ratio } from "./ink_pair";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/ink_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, look = film.look, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const name = (it: Item) => ("say" in it ? `"${it.say.replace(/\n/g, " ")}"` : `${it.kind}${it.id ? ` "${it.id}"` : ` nr ${film.items.indexOf(it) + 1}`}`);

// 1. the list itself
const BASE = "id cut x y rot s keys show on within outside wipe dry live set last kind".split(" "), TYPE = "say size align font wght track pairs lead".split(" ");
const OWN: Record<string, string[]> = { disc: ["ink", "r"], ring: ["ink", "r", "line"], box: ["ink", "w", "h", "round"], half: ["ink", "r", "side"], quarter: ["ink", "r", "side"], arch: ["ink", "w", "h"], path: ["ink", "d"], word: ["ink", ...TYPE], shared: [...TYPE, "split", "bands", "first", "base", "r", "w", "h", "round", "open", "lap", "keysA", "keysB"] };
const NEED: Record<string, string[]> = { disc: ["r"], ring: ["r", "line"], box: ["w", "h"], half: ["r"], quarter: ["r"], arch: ["w", "h"], path: ["d"], word: ["say", "size"], shared: ["say", "size"] };
const KEY = "at len curve x y rot s r line w h round open".split(" ");
for (const c of [look.paper, look.a, look.b, look.both]) if (c !== undefined && !/^#[0-9A-Fa-f]{6}$/.test(c)) fault.push(`colour "${c}" must look like #F6EEDD`);
const ids = film.items.map((i) => i.id).filter(Boolean);
for (const i of new Set(ids.filter((v, k) => ids.indexOf(v) !== k))) fault.push(`two things are called "${i}"`);
for (const it of film.items) {
  const own = OWN[it.kind];
  if (!own) { fault.push(`no kind "${it.kind}"; there are ${Object.keys(OWN).join(", ")}`); continue; }
  for (const p of Object.keys(it)) if (!BASE.includes(p) && !own.includes(p)) fault.push(`${name(it)}: "${p}" means nothing here; a ${it.kind} knows ${own.join(", ")} and what every thing has (${BASE.join(", ")})`);
  for (const p of NEED[it.kind]!) if ((it as never as Record<string, unknown>)[p] === undefined) fault.push(`${name(it)}: "${p}" is missing`);
  if (it.kind !== "shared" && !["a", "b", "both"].includes(it.ink)) fault.push(`${name(it)}: ink must be "a", "b" or "both"`);
  for (const r of [it.on, it.within, it.outside].flat()) if (r && !ids.includes(r)) fault.push(`${name(it)}: nothing is called "${r}"`);
  if (it.show && it.show[1] <= it.show[0]) fault.push(`${name(it)}: show ends before it starts`);
  if (it.kind === "word" && it.cut && it.ink !== "both") { const k = film.items.indexOf(it); if (!film.items.slice(0, k).some((q) => q.kind !== "shared" && !q.cut && (q.ink === it.ink || q.ink === "both"))) fault.push(`${name(it)} is cut out of plate ${it.ink}, but nothing printed on that plate stands before it in the list`); }
}
for (const [who, keys] of [...film.items.flatMap((i): [string, unknown][] => [[name(i), i.keys], ...(i.kind === "shared" ? [[name(i) + " keysA", i.keysA], [name(i) + " keysB", i.keysB]] as [string, unknown][] : [])]), ["plate a", film.plates?.a], ["plate b", film.plates?.b]] as [string, unknown][]) for (const k of (keys ?? []) as Record<string, unknown>[]) {
  for (const p of Object.keys(k)) if (!KEY.includes(p)) fault.push(`${who}: a key knows ${KEY.join(", ")}, not "${p}"`);
  if (typeof k.at !== "number") fault.push(`${who}: a key without "at"`);
  if (k.curve && !(k.curve as string in CURVES)) fault.push(`${who}: no curve "${k.curve}"; there are ${Object.keys(CURVES).join(", ")}`);
}
if (fault.length) stop();
// 2. the four colours
const col = [look.paper, look.a, look.b, overprint(look)];
const show = [["ink a on stock", 1, 0, 3], ["ink b on stock", 2, 0, 3], ["both on stock", 3, 0, 7], ["both on ink a", 3, 1, 3], ["both on ink b", 3, 2, 3]] as const;
console.log(`third colour ${col[3]}; ` + show.map(([n, p, q]) => `${n} ${ratio(col[p]!, col[q]!).toFixed(1)}`).join(", "));
for (const [n, p, q, need] of show) if (ratio(col[p]!, col[q]!) < need * 0.93) note.push(`${n} has ${ratio(col[p]!, col[q]!).toFixed(1)}, ${need} is good; see tools/ink_pair.ts`);
const C = col.map((p) => col.map((q) => ratio(p, q)));
// 3. the words, against the print
const pulls = new Map<number, [Act[], Act[]]>(), pull = (f: number) => { let p = pulls.get(f); if (!p) pulls.set(f, (p = [actsOf(film, "a", f), actsOf(film, "b", f)])); return p; };
const apply = (m: M, x: number, y: number) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]] as const;
const texts: Record<string, unknown>[] = [];
for (const it of film.items.filter((i): i is Word | Shared => i.kind === "word" || i.kind === "shared")) {
  const t = typeOf(film, it), e = Math.max(1.6, it.size * 0.016), edge: number[][] = [], one: M = [1, 0, 0, 1, 0, 0];
  for (const q of outlinesOf(t.d)) { let run = 0; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { const dx = q[i]! - q[j]!, dy = q[i + 1]! - q[j + 1]!, l = Math.hypot(dx, dy); run += l; if (l < 0.5 || run < it.size * 0.11) continue; run = 0; const mx = (q[i]! + q[j]!) / 2, my = (q[i + 1]! + q[j + 1]!) / 2; const g = [mx - (dy / l) * e, my + (dx / l) * e, mx + (dy / l) * e, my - (dx / l) * e]; if (covers(t.d, one, g[0]!, g[1]!) !== covers(t.d, one, g[2]!, g[3]!)) edge.push(g); /* strokes of one letter may lap: that is no edge */ } }
  let gone = 0, goneAt = 0, wanted = 0;
  let best = 0, bestAt = 0, low = 99, was: readonly number[] | null = null;
  const runs: { a: number; b: number; box: number[]; size: number }[] = [];
  for (let f = it.show?.[0] ?? 0; f < Math.min(film.frames, it.show?.[1] ?? film.frames); f++) {
    if (!shown(film, it, f)) { was = null; continue; }
    const m = mul(plateOf(film, it.kind === "word" && it.ink === "b" ? "b" : "a", f), placeOf(film, it, f)), s = Math.hypot(m[0], m[1]);
    const cs = [[t.box[0], t.box[1]], [t.box[2], t.box[1]], [t.box[2], t.box[3]], [t.box[0], t.box[3]]].map(([x, y]) => apply(m, x!, y!)), box = [Math.min(...cs.map((c) => c[0])), Math.min(...cs.map((c) => c[1])), Math.max(...cs.map((c) => c[0])), Math.max(...cs.map((c) => c[1]))];
    const mid = [(box[0]! + box[2]!) / 2, (box[1]! + box[3]!) / 2], speed: number = was ? Math.hypot(mid[0]! - was[0]!, mid[1]! - was[1]!) : 0; was = mid;
    if (speed <= 12 && !it.set) { wanted++; const over = Math.max(-box[0]!, box[2]! - 1080, -box[1]!, box[3]! - 1920); if (over > 0) { gone++; if (!goneAt) goneAt = Math.round(over); } }
    if (speed > 12 || (!it.set && (box[0]! < 0 || box[2]! > 1080 || box[1]! < 0 || box[3]! > 1920))) continue;
    const acts = pull(f), vs = edge.map(([x0, y0, x1, y1]) => { const p = apply(m, x0!, y0!), q = apply(m, x1!, y1!); return C[inkAt(acts, p[0], p[1])]![inkAt(acts, q[0], q[1])]!; });
    const share = vs.filter((v) => v >= 2.4).length / vs.length;
    if (share > best) { best = share; bestAt = f; }
    const pa = plateOf(film, "a", f), pb = plateOf(film, "b", f), slip = it.kind === "word" && it.ink === "both" ? Math.hypot(pa[4] - pb[4], pa[5] - pb[5]) : 0;
    if (share < (slip > 3 ? 0.55 : 0.93)) continue; // out of register each edge is double: the overlap still carries the word
    if (slip <= 3) low = Math.min(low, [...vs].sort((p, q) => p - q)[Math.floor(vs.length * 0.1)]!);
    const last = runs[runs.length - 1], size = Math.round(it.size * s), b = box.map(Math.round), free = (q: number[]) => Math.min(q[0]! - 70, 1010 - q[2]!, q[1]! - 270, 1300 - q[3]!);
    if (last && last.b >= f - 2) { last.b = f; if (free(b) > Math.min(0, free(last.box))) last.box = b; last.size = Math.max(last.size, size); } else runs.push({ a: f, b: f, box: b, size });
  }
  const long = runs.filter((r) => r.b - r.a > 5), need = 10 + 6 * it.say.split(/\s+/).length, first = long.findIndex((r) => r.b - r.a + 1 >= need);
  if (!long.length && !it.set && gone > wanted / 2) fault.push(`${name(it)} runs ${goneAt} px off the frame: make it smaller (fit), break it with \\n, or mark it set: true`);
  else if (!long.length && !it.set) fault.push(`${name(it)} can never be read: at best ${Math.round(best * 100)} % of its edges show, at frame ${bestAt}. What lies behind it has the same colour, covers it or is not there`);
  for (const [k, r] of long.entries()) if (!(first >= 0 && k !== first && r.b - r.a + 1 < need)) texts.push({ say: it.say.replace(/\n/g, " "), in: r.a, out: r.b + 1, box: r.box, size: r.size, low: +low.toFixed(1), ...(it.set ? { set: true } : {}), ...(it.last !== undefined && it.last >= r.a && it.last <= r.b ? { last: it.last } : {}) });
}
texts.sort((p, q) => (p.in as number) - (q.in as number));
// words that run into each other: same plate, on screen together, letters over letters
const said = film.items.filter((i): i is Word => i.kind === "word"), hit = new Set<string>();
for (let f = 0; f < film.frames; f += 6) {
  const on = said.filter((i) => !i.set && texts.some((t) => t.say === i.say.replace(/\n/g, " ") && f >= (t.in as number) && f < (t.out as number)) && shown(film, i, f)).map((i) => { const m = mul(plateOf(film, i.ink === "b" ? "b" : "a", f), placeOf(film, i, f)); return { i, g: typeOf(film, i).lines.flatMap(({ line, x, y }) => line.glyphs.map((q) => { const p = [apply(m, x + q.x0, y + q.y0), apply(m, x + q.x1, y + q.y1)]; return [Math.min(p[0]![0], p[1]![0]), Math.min(p[0]![1], p[1]![1]), Math.max(p[0]![0], p[1]![0]), Math.max(p[0]![1], p[1]![1])]; })) }; });
  on.forEach((p, k) => on.slice(k + 1).forEach((q) => { const key = `${name(p.i)} and ${name(q.i)}`; if (!hit.has(key) && p.g.some((a) => q.g.some((b) => a[0]! < b[2]! && b[0]! < a[2]! && a[1]! < b[3]! && b[1]! < a[3]!))) { hit.add(key); note.push(`${key} run into each other at ${f}`); } }));
}
// 4. the plates: when do they meet, how much of the picture is the third colour
const bare: Film = { ...film, items: film.items.filter((i) => i.kind !== "word" || film.items.some((q) => q.on === i.id || [q.within, q.outside].flat().includes(i.id))).map((i) => (i.kind === "word" ? { ...i, set: true } : i)) as Item[] };
const both: number[] = [];
for (let f = 0; f < film.frames; f++) { const acts: [Act[], Act[]] = [actsOf(bare, "a", f), actsOf(bare, "b", f)]; let k = 0; for (let y = 12; y < 1920; y += 24) for (let x = 12; x < 1080; x += 24) if (inkAt(acts, x, y) === 3) k++; both.push(k / 3600); }
const meets = both.flatMap((v, f) => (v > 0 && (f === 0 || both[f - 1] === 0) && both.slice(f, f + 6).every((q) => q > 0) ? [f] : [])), top = both.indexOf(Math.max(...both));
console.log(`the plates meet at ${meets.join(", ") || "never"}; third colour (forms only) in ${Math.round((100 * both.filter((v) => v > 0.004).length) / both.length)} % of the frames, most at ${top} (${Math.round(both[top]! * 100)} % of the picture)`);
if (Math.max(...both) < 0.01 && !film.items.some((i) => (i.kind === "word" && i.ink === "both") || i.kind === "shared")) fault.push("the plates never meet: without the third colour this is another skill");
for (const f of meets) if (f && !film.sounds.some((s) => Math.abs(s.f - f) <= 4 || (s.s === "slide" && f >= s.f && f <= s.f + (s.len ?? 12)))) note.push(`the plates meet at ${f} without a sound`);
for (const s of film.sounds) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
const out = path.resolve(import.meta.dir, "../reels", film.id);
mkdirSync(out, { recursive: true });
const { id, frames, rest_from, bed, sounds } = film;
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds: [[look.paper, 0]], texts: texts.filter((t) => !t.set), bed, sounds, ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log("when each word can be read, size, lowest contrast (safe area and ending: flow_check):");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.low}  ${t.say}${t.set ? "  (set)" : ""}`);
stop();
