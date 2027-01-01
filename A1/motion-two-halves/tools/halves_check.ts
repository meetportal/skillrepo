// bun ../tools/halves_check.ts src/v4/reel<NN>/film.ts      from studio/. Looks at the picture itself: can each word be read on the ground it stands on, is it cut by the border, does one half at a time ask for attention, is the border heard. Writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Act, Film, Half, Item, actsOf, borderAt, halfAt, halvesIn, inHalf, placeOf, quietAt, shareOfA, shown, slideOf, tonesAt, typeOf } from "../studio/src/v4/kits/two-halves/film";
import { Box, M, apply, boxIn, covers, mul, outlinesOf } from "../studio/src/v4/kits/two-halves/shapes";
import { CURVES } from "../studio/src/v4/kits/two-halves/ease";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/halves_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, fault: string[] = [], note: string[] = [];
const stop = () => { console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean"); process.exit(fault.length ? 1 : 0); };
const name = (it: Item, h?: Half) => { const q = h ? inHalf(it, h) : it; return (q.say ? `"${q.say.replace(/\n/g, " ")}"` : `${it.kind}${it.id ? ` "${it.id}"` : ` nr ${film.items.indexOf(it) + 1}`}`) + (h ? ` in ${h}` : ""); };

// 1. names and values
const TYPE = "say size align lead font wght wdth track space pairs".split(" "), OWN: Record<string, string[]> = { word: [...TYPE, "beats"], sheet: [...TYPE, "w", "h", "round", "write", "pad"], disc: ["r"], ring: ["r", "line"], half: ["r", "face"], box: ["w", "h", "round"], path: ["d"] };
const NEED: Record<string, string[]> = { word: ["say", "size"], sheet: ["w", "h"], disc: ["r"], ring: ["r", "line"], half: ["r"], box: ["w", "h"], path: ["d"] };
const PROP = "x y rot s tone keys in out show live".split(" "), BASE = [...PROP, ..."kind side id a b late mirror with turns set last".split(" ")], SIDES = ["both", "a", "b", "across", "over"];
const KEY = "at len curve tone x y rot s w h r line round".split(" "), BKEY = "at len curve x y angle lean apart carry".split(" "), WAYS = ["border", "edge", "left", "right", "top", "bottom", "cut"], TONES = ["ink", "second", "ground", "other"];
const only = (who: string, o: object, list: string[]) => { for (const p of Object.keys(o)) if (!list.includes(p)) fault.push(`${who}: "${p}" means nothing here; it knows ${list.join(", ")}`); };
const curve = (who: string, c: unknown) => { if (c !== undefined && !((c as string) in CURVES)) fault.push(`${who}: no curve "${c}"; there are ${Object.keys(CURVES).join(", ")}`); };
const tone = (who: string, c: unknown) => { if (c !== undefined && !TONES.includes(c as string) && !/^#[0-9A-Fa-f]{6}$/.test(c as string)) fault.push(`${who}: tone "${c}" must be ${TONES.join(", ")} or look like #F6EEDD`); };
const time = (who: string, k: { at?: unknown; len?: unknown }) => { if (typeof k.at !== "number") fault.push(`${who}: "at" (a frame) is missing`); if (k.len !== undefined && !((k.len as number) > 0)) fault.push(`${who}: len must be over 0; for a jump use curve: "cut"`); };
only("film", film, "id frames look border items tones quiet rest_from bed sounds fx_db bed_db".split(" "));
for (const h of ["a", "b"] as const) for (const [k, c] of Object.entries(film.look?.[h] ?? { ground: "missing" })) tone(`look.${h}.${k}`, TONES.includes(c) ? "?" : c);
only("border", film.border, "x y angle lean apart keys line tone live".split(" "));
for (const k of film.border.keys ?? []) { only(`border key at ${k.at}`, k, BKEY); curve("border", k.curve); time("a border key", k); }
for (const k of film.tones ?? []) { only("tones", k, ["at", "len", "curve", "a", "b"]); time("tones", k); for (const h of ["a", "b"] as const) for (const c of Object.values(k[h] ?? {})) tone(`tones at ${k.at}`, TONES.includes(c as string) ? "?" : c); }
for (const k of film.quiet ?? []) { only("quiet", k, ["at", "len", "a", "b"]); time("quiet", k); for (const h of ["a", "b"] as const) if (k[h] !== undefined && !(k[h]! >= 0 && k[h]! <= 1)) fault.push(`quiet at ${k.at}: ${h} is a share from 0 (speaks) to 1 (gone)`); }
const ids = film.items.map((i) => i.id).filter(Boolean);
for (const i of new Set(ids.filter((v, k) => ids.indexOf(v) !== k))) fault.push(`two things are called "${i}"`);
for (const it of film.items) {
  const own = OWN[it.kind], who = name(it);
  if (!own) { fault.push(`no kind "${it.kind}"; there are ${Object.keys(OWN).join(", ")}`); continue; }
  if (!SIDES.includes(it.side)) fault.push(`${who}: side "${it.side}" must be one of ${SIDES.join(", ")}`);
  only(who, it, [...BASE, ...own]);
  for (const h of ["a", "b"] as const) {
    if (it[h]) { only(`${who}, its differences in ${h}`, it[h]!, [...PROP, ...own]); if (it.side !== "both" && it.side !== "across") fault.push(`${who}: differences ("${h}") only make sense with side "both" or "across"`); }
    const q = inHalf(it, h);
    for (const p of NEED[it.kind]!) if ((q as Record<string, unknown>)[p] === undefined) { fault.push(`${name(it, h)}: "${p}" is missing`); }
    tone(who, q.tone); tone(who, q.write);
    for (const k of q.keys ?? []) { only(`${who}, a key`, k, KEY); curve(who, k.curve); tone(who, k.tone); time(`${who}, a key`, k); }
    if (q.in) { only(`${who}, in`, q.in, ["at", "len", "from", "curve"]); curve(who, q.in.curve); if (!q.beats) time(`${who}, in`, q.in); if (q.in.from && !WAYS.includes(q.in.from)) fault.push(`${who}: in.from "${q.in.from}" must be one of ${WAYS.join(", ")}`); }
    if (q.out) { only(`${who}, out`, q.out, ["at", "len", "to", "curve"]); curve(who, q.out.curve); time(`${who}, out`, q.out); if (q.out.to && !WAYS.includes(q.out.to)) fault.push(`${who}: out.to "${q.out.to}" must be one of ${WAYS.join(", ")}`); if (q.in && q.out.at < (q.beats ? Math.min(...q.beats) : q.in.at ?? 0)) fault.push(`${who}: leaves before it arrives`); }
    if (q.show && q.show[1] <= q.show[0]) fault.push(`${who}: show is [first frame, frame after the last]`);
    if (q.beats && q.say && q.beats.length !== q.say.split(/[ \n]/).filter(Boolean).length) fault.push(`${who}: ${q.beats.length} beats for ${q.say.split(/[ \n]/).filter(Boolean).length} words`);
  }
  if (it.with && !ids.includes(it.with)) fault.push(`${who}: nothing is called "${it.with}"`);
  if ((it.late || it.mirror) && it.side !== "both") fault.push(`${who}: late and mirror need side "both"`);
}
if (fault.length) stop();
try { for (const it of film.items) for (const h of ["a", "b"] as const) if (it.kind === "word" || inHalf(it, h).say) typeOf(film, inHalf(it, h), it.kind); } catch (e) { fault.push((e as Error).message); stop(); }

// 2. colours
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), lum = (c: string) => rgb(c).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const memo = new Map<string, number>(), ratio = (a: string, b: string) => { const k = a + b; let v = memo.get(k); if (v === undefined) { const [p, q] = [lum(a), lum(b)].sort((x, y) => y - x); memo.set(k, (v = (p! + 0.05) / (q! + 0.05))); } return v; };
const hue = (c: string) => { const [r, g, b] = rgb(c) as [number, number, number], x = Math.max(r, g, b), d = x - Math.min(r, g, b); return { h: d === 0 ? 0 : ((x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60), s: x === 0 ? 0 : d / x }; };
const red = (c: string) => { const q = hue(c); return q.s > 0.55 && (q.h > 342 || q.h < 12); }, green = (c: string) => { const q = hue(c); return q.s > 0.3 && q.h > 80 && q.h < 165; };
for (const f of [0, ...(film.tones ?? []).map((k) => k.at + (k.len ?? 14))]) {
  const t = tonesAt(film, f);
  console.log(`from ${f}: ink on ground ${ratio(t.a.ink, t.a.ground).toFixed(1)} in a, ${ratio(t.b.ink, t.b.ground).toFixed(1)} in b; the two grounds against each other ${ratio(t.a.ground, t.b.ground).toFixed(1)}`);
  for (const h of ["a", "b"] as const) if (ratio(t[h].ink, t[h].ground) < 3.8) note.push(`half ${h} from ${f}: ink on ground ${ratio(t[h].ink, t[h].ground).toFixed(1)}; 3.8 for large words, 4.5 for anything under 90 px`);
  if ((red(t.a.ground) && green(t.b.ground)) || (green(t.a.ground) && red(t.b.ground))) fault.push(`red against green at ${f}: that is a verdict before the first word. Choose two grounds that are both worth living in`);
}

// 3. words against the picture
const acts = new Map<number, Act[]>(), at = (f: number) => { let p = acts.get(f); if (!p) acts.set(f, (p = actsOf(film, f))); return p; };
const colourAt = (f: number, x: number, y: number) => { const l = borderAt(film, f), h = halfAt(l, x, y), list = at(f); for (let i = list.length - 1; i >= 0; i--) { const q = list[i]!; if (q.half === "over" ? covers(q.d, q.m, x, y) && (!q.clip || covers(q.clip.d, q.clip.m, x, y)) : false) return q.fill; } for (let i = list.length - 1; i >= 0; i--) { const q = list[i]!; if (q.half === h && covers(q.d, q.m, x, y) && (!q.clip || covers(q.clip.d, q.clip.m, x, y))) return q.fill; } return tonesAt(film, f)[h].ground; };
type T = { say: string; in: number; out: number; box: number[]; size: number; low: number; half: string; set?: boolean; last?: number; sp?: number };
const texts: T[] = [], same = (it: Item) => !it.a && !it.b && !it.late;
for (const it of film.items) {
  for (const h of (it.side === "across" || it.side === "over" ? ["a"] : it.side === "both" ? ["a", "b"] : [it.side]) as Half[]) {
    const q = inHalf(it, h); if (!q.say) continue;
    const t = typeOf(film, q, it.kind), one: M = [1, 0, 0, 1, 0, 0], size = q.size ?? 100, e = Math.max(1.6, size * 0.016), edge: number[][] = [];
    for (const p of outlinesOf(t.d)) { let run = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const dx = p[i]! - p[j]!, dy = p[i + 1]! - p[j + 1]!, l = Math.hypot(dx, dy); run += l; if (l < 0.5 || run < size * 0.13) continue; run = 0; const mx = (p[i]! + p[j]!) / 2, my = (p[i + 1]! + p[j + 1]!) / 2, g = [mx - (dy / l) * e, my + (dx / l) * e, mx + (dy / l) * e, my - (dx / l) * e]; if (covers(t.d, one, g[0]!, g[1]!) !== covers(t.d, one, g[2]!, g[3]!)) edge.push(g); } }
    const runs: T[] = []; let best = 0, bestAt = 0, was: readonly number[] | null = null, cutAt = -1;
    for (let f = 0; f < film.frames; f++) {
      if (!shown(film, it, h, f) || (it.side !== "over" && it.side !== "across" && !halvesIn(borderAt(film, f))[h])) { was = null; continue; }
      const time = h === "b" ? f - (it.late ?? 0) : f; if (q.beats && time < Math.max(...q.beats) + (q.in?.from === "cut" ? 0 : 4)) { if (time < Math.min(...q.beats)) continue; }
      const d = q.beats ? [0, 0] : slideOf(film, it, h, f), m = mul([1, 0, 0, 1, d[0]!, d[1]!], placeOf(film, it, h, f)), box: Box = boxIn(m, t.box), mid = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], speed: number = was ? Math.hypot(mid[0]! - was[0]!, mid[1]! - was[1]!) : 0; was = mid;
      if (speed > 12 || (!it.set && (box[0] < 0 || box[2] > 1080 || box[1] < 0 || box[3] > 1920))) continue;
      const ok = edge.map(([x0, y0, x1, y1]) => { const p = apply(m, x0!, y0!), r = apply(m, x1!, y1!); if (it.side !== "across" && it.side !== "over") { const l = borderAt(film, f); if (halfAt(l, p[0], p[1]) !== h) return 1; } const l = borderAt(film, f); if (Math.abs((p[0] - l.x) * l.nx + (p[1] - l.y) * l.ny) < 4) return 9; return ratio(colourAt(f, p[0], p[1]), colourAt(f, r[0], r[1])); });
      const share = ok.filter((v) => v >= 2.2).length / ok.length;
      if (share > best) { best = share; bestAt = f; }
      // a word that is half way in or is being covered is a tease; at rest it is a fault
      if (share < 0.93) { const last = runs[runs.length - 1]; if (last && last.out === f && speed < 0.5 && cutAt < 0) cutAt = f; continue; }
      const free = Math.min(box[0] - 70, 1010 - box[2], box[1] - 270, 1300 - box[3]), hushed = it.side === "a" || it.side === "b" || it.side === "both" ? quietAt(film, h, f) : 0, last = runs[runs.length - 1], low = [...ok].sort((p, r) => p - r)[Math.floor(ok.length * 0.1)]!;
      if (last && last.out >= f - 2) { last.out = f + 1; if (hushed < 0.1) last.low = Math.min(last.low, low); if (Math.min(free, 0) > last.sp!) { last.box = box.map(Math.round); last.sp = Math.min(free, 0); } } else runs.push({ say: q.say.replace(/\n/g, " "), in: f, out: f + 1, sp: Math.min(free, 0), box: box.map(Math.round), size: Math.round(size * Math.hypot(m[0], m[1])), low, half: it.side === "across" || it.side === "over" ? it.side : same(it) && it.side === "both" ? "both" : h, ...(it.set ? { set: true } : {}), ...(it.last !== undefined ? { last: it.last } : q.beats ? { last: Math.max(...q.beats) + (h === "b" ? it.late ?? 0 : 0) } : {}) });
    }
    // read once at rest, a word may move on: what follows within a second belongs to the first reading
    const enough = 10 + 6 * q.say.split(/\s+/).length; for (let k = 1; k < runs.length; k++) { const p = runs[k - 1]!, r = runs[k]!; if (p.out - p.in >= enough && r.in - p.out < 30) { p.out = r.out; if (r.sp! > p.sp!) { p.box = r.box; p.sp = r.sp; } runs.splice(k--, 1); } }
    const long = runs.filter((r) => r.out - r.in > 5);
    if (!long.length && !it.set) fault.push(`${name(it, h)} can never be read: at best ${Math.round(best * 100)} % of its edges show, at frame ${bestAt}. It is cut by the border, covered, off the frame or the colour of its ground. side "across" is for words that cross the border`);
    const need = 10 + 6 * (q.say.split(/\s+/).length), good = long.findIndex((r) => r.out - r.in >= need);
    for (const [k, r] of long.entries()) if (!(good >= 0 && k !== good && r.out - r.in < need)) { if (r.last !== undefined && (r.last < r.in - 12 || r.last > r.out)) delete r.last; if (h === "b" && r.half === "both" && texts.some((p) => p.say === r.say && p.in === r.in)) continue; texts.push(r); }
  }
}
texts.sort((p, q) => p.in - q.in);

// 4. one half at a time
type New = { f: number; half: string; what: string }; const news: New[] = [];
for (const it of film.items) { if (it.set) continue; for (const h of ["a", "b"] as const) { if (it.side !== h && it.side !== "both") continue; const q = inHalf(it, h); if (!q.say) continue; const twin = it.side === "both" && inHalf(it, "a").say === inHalf(it, "b").say && !it.late; if (twin) continue; const late = h === "b" ? it.late ?? 0 : 0; for (const b of q.beats ?? (q.in ? [q.in.at ?? 0] : [])) if (halvesIn(borderAt(film, b + late))[h] && quietAt(film, h, b + late) < 0.4) news.push({ f: b + late, half: h, what: q.say.replace(/\n/g, " ") }); } }
news.sort((p, q) => p.f - q.f);
const told = new Set<string>();
news.forEach((p, i) => { const q = news.slice(i + 1).find((r) => r.half !== p.half && r.what !== p.what); if (q && q.f - p.f < 9) { const k = p.what + q.what; if (!told.has(k)) { told.add(k); fault.push(`both halves say something new at once: "${p.what}" (${p.half}) at ${p.f}, "${q.what}" (${q.half}) at ${q.f}. Nobody reads two halves together: 9 frames between them at least, or one of them quiet`); } } });
const diff = film.items.filter((i) => (i.side === "both" || i.side === "across") && (i.a || i.b || i.late));
console.log("differences between the halves: " + (diff.map((i) => `${name(i)}: ${[...(i.a ? Object.keys(i.a).map((k) => "a." + k) : []), ...(i.b ? Object.keys(i.b).map((k) => "b." + k) : []), ...(i.late ? [`late ${i.late}`] : [])].join(" ")}`).join("; ") || "none"));
if (!film.items.some((i) => i.side === "both")) note.push('nothing has side "both": register is what makes the one difference jump out. Fine when one place is used again and again instead (the same line, one word changed)');

// words of one half that run into each other, letters over letters
const ran = new Set<string>();
for (let f = 0; f < film.frames; f += 5) for (const h of ["a", "b"] as const) {
  const on = film.items.flatMap((it) => { const q = inHalf(it, h); if (it.kind !== "word" || it.set || q.beats || (it.side !== h && it.side !== "both" && it.side !== "across") || !shown(film, it, h, f) || !texts.some((t) => t.say === q.say!.replace(/\n/g, " ") && f > t.in && f < t.out - 1)) return []; const d = slideOf(film, it, h, f); if (Math.abs(d[0]) + Math.abs(d[1]) > 1) return []; const m = placeOf(film, it, h, f); return [{ it, g: typeOf(film, q).lines.flatMap(({ line, x, y }) => line.glyphs.map((p) => boxIn(m, [x + p.x0, y + p.y0, x + p.x1, y + p.y1]))) }]; });
  on.forEach((p, i) => on.slice(i + 1).forEach((q) => { const k = name(p.it, h) + " and " + name(q.it, h); if (!ran.has(k) && p.g.some((a) => q.g.some((b) => a[0] + 2 < b[2] && b[0] + 2 < a[2] && a[1] + 2 < b[3] && b[1] + 2 < a[3]))) { ran.add(k); fault.push(`${k} run into each other at ${f}: more room between their base lines`); } }));
}

// 5. the border
const keys = (film.border.keys ?? []).slice().sort((p, q) => p.at - q.at), heard = (a: number, b: number) => film.sounds.some((s) => s.f + (s.len ?? 0) >= a - 4 && s.f <= b + 4);
if (!keys.length && !film.border.live) note.push("the border never moves");
for (const k of keys) { const end = k.at + (k.curve === "cut" ? 0 : k.len ?? 22); if (end - k.at > 12 && !heard(k.at, end)) note.push(`the border moves from ${k.at} to ${end} without a sound`); }
const rests: string[] = []; let from = 0;
for (let f = 1; f <= film.frames; f++) { const p = borderAt(film, f - 1), q = f < film.frames ? borderAt(film, f) : null; const moved = !q || Math.abs(p.x - q.x) + Math.abs(p.y - q.y) + Math.abs(p.angle - q.angle) > 0.02; if (moved) { if (f - from > 14) { const a = ((p.angle % 90) + 90) % 90, off = Math.min(a, 90 - a), h = borderAt(film, Math.floor((from + f) / 2)), at = Math.round(h.angle / 90) % 2 ? h.x : h.y, fr = off < 0.01 && Math.abs(at - Math.round(at)) > 0.02; rests.push(`${from} to ${f} at ${Math.round(p.angle / 90) % 2 ? `x ${Math.round(p.x)}` : `y ${Math.round(p.y)}`}, angle ${Math.round(p.angle)}, a has ${Math.round(shareOfA(film, f - 1) * 100)} %`); if (off > 0.01 && off < 4) note.push(`the border rests at ${from} nearly level or upright (${p.angle.toFixed(1)}): looks like a mistake, use 0, 90 or at least 6 degrees`); if (fr) note.push(`the border rests between two pixels at ${from}: use a whole number`); } from = f; } }
console.log("the border rests: " + (rests.join("; ") || "never"));
for (const s of film.sounds) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
const { id, frames, rest_from, bed, sounds } = film;
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds: [[film.look.a.ground, 0]], texts: texts.filter((t) => !t.set).map(({ sp, ...t }) => t), bed, sounds, ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log("when each word can be read, size, lowest contrast, half (safe area and ending: flow_check):");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.low.toFixed(1)}  ${t.half.padEnd(6)} ${t.say}${t.set ? "  (set)" : ""}`);
for (const t of texts) if (!t.set && t.low < (t.size < 90 ? 4.2 : 3)) note.push(`"${t.say}" has a contrast of ${t.low.toFixed(1)} at ${t.size} px`);
stop();
