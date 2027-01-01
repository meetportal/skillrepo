// bun ../tools/page_check.ts src/v4/reel<NN>/film.ts [--lines] [--fit <block id>]     from studio/. Checks the setting of the page, every camera stop and what can be read when; writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { camera, findIn, layoutPage, poses, prepare, stateAt, toScreen, toneOf, type Film } from "../studio/src/v4/kits/long-page/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/page_check.ts src/v4/reel<NN>/film.ts [--lines] [--fit <block id>]"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, look = film.look, u = film.page.row;
const fault: string[] = [], note: string[] = [];
const stop = (e: unknown) => { console.log("FAULT " + (e as Error).message); process.exit(1); };
let r!: ReturnType<typeof prepare>;
try { r = prepare(film); for (let f = 0; f < film.frames; f++) camera(film, f); poses(film, 0); } catch (e) { stop(e); }

const fitAt = process.argv.indexOf("--fit");
if (fitAt > 0) {
  // which size and span set this text best
  const id = process.argv[fitAt + 1]!, b = film.blocks.find((q) => q.id === id) as { size?: number; span?: number; col?: number } | undefined;
  if (!b) stop(new Error(`--fit: there is no block "${id}"`));
  const size0 = b!.size ?? 44, col = b!.col ?? 1, span0 = b!.span ?? film.page.cols - col + 1, res: { loose: number; size: number; span: number; lines: number; end: number }[] = [];
  for (let size = size0 * 0.88; size <= size0 * 1.12; size += 0.25) for (const span of [span0 - 1, span0, span0 + 1]) { if (span < 2 || col + span - 1 > film.page.cols) continue; const s = Math.round(size * 4) / 4, ls = layoutPage(film.page, look, film.blocks.map((q) => (q.id === id ? { ...q, size: s, span } : q)) as typeof film.blocks).lines.filter((l) => l.block === id); res.push({ loose: Math.max(...ls.map((l) => Math.abs(l.ratio))), size: s, span, lines: ls.length, end: ls[ls.length - 1]!.width / ls[ls.length - 1]!.want }); }
  res.sort((p, q) => p.loose + (p.end < 0.25 ? 1 : 0) - q.loose - (q.end < 0.25 ? 1 : 0));
  console.log(`best settings of "${id}" (worst space, size, span, lines, last line):`);
  for (const q of res.slice(0, 6)) console.log(`  ${Math.round(100 * (1 + q.loose))} %  size ${q.size}  span ${q.span}  ${q.lines} lines  ${Math.round(100 * q.end)} %`);
  process.exit(0);
}
if (process.argv.includes("--lines")) console.log("blocks, first row to last row: " + r.laid.order.map((id) => `${id} ${Math.round(r.laid.boxes[id]!.y0 / u)}-${Math.round(r.laid.boxes[id]!.y1 / u)}`).join(", "));
// 1. the setting
const said = new Set<string>();
const once = (list: string[], s: string) => { if (!said.has(s)) { said.add(s); list.push(s); } };
for (const { laid } of r.states) {
  for (const w of laid.words) if (Math.abs(w.y / u - Math.round(w.y / u)) > 0.01 && w.k === 1 && !w.upside) once(fault, `"${w.block}": the line of "${w.full}" stands off the grid`);
  const by = new Map<string, typeof laid.lines>();
  for (const l of laid.lines) if (l.body) by.set(l.block, [...(by.get(l.block) ?? []), l]);
  for (const [id, ls] of by) {
    if (process.argv.includes("--lines") && laid === r.laid) for (const l of ls) console.log(`  ${id} ${String(l.n + 1).padStart(2)}  ${String(l.chars).padStart(3)} signs  ${l.just && !l.last ? `spaces ${Math.round(100 * (1 + l.ratio))} %` : `${Math.round((100 * l.width) / l.want)} % full`}  ${l.first} ...${l.hyphen ? "-" : ""}`);
    const full = ls.filter((l) => !l.last), avg = full.reduce((s, l) => s + l.chars, 0) / (full.length || 1);
    if (ls.length >= 4 && full.length && (avg < 24 || avg > 78)) once(note, `"${id}" has ${Math.round(avg)} signs to a line; 28 to 66 read well`);
    for (const l of ls) {
      if (l.width > l.want * 1.002 && !(l.just && l.ratio >= -0.241)) once(fault, `"${id}" line ${l.n + 1} ("${l.first} ...") is wider than its column: smaller size, more span or a break in hyphens`);
      if (l.just && l.ratio > 0.75) once(l.ratio > 1.3 ? fault : note, `"${id}" line ${l.n + 1} ("${l.first} ...") is loose, spaces ${Math.round(100 * (1 + l.ratio))} %: allow a break near it with hyphens: ["ad-vice"], or change a word`);
      if (l.last && l.n > 0 && ls.length > 2 && l.width < l.want * 0.18) once(note, `"${id}" ends on a very short line ("${l.first}")`);
    }
    for (let i = 0; i + 2 < ls.length; i++) if (ls[i]!.hyphen && ls[i + 1]!.hyphen && ls[i + 2]!.hyphen) once(fault, `"${id}": three lines in a row end with a hyphen, from line ${i + 1}`);
    const size = laid.words.find((w) => w.block === id)!.size; let river = [0, 0];
    for (let i = 0; i + 3 < ls.length; i++) for (const g of ls[i]!.gaps) { let x = g, n = 1; for (let j = i + 1; j < ls.length; j++) { const m = ls[j]!.gaps.find((q) => Math.abs(q - x) < size * 0.16); if (m === undefined) break; x = m; n++; } if (n > river[0]!) river = [n, i + 1]; }
    if (river[0]! >= 4) once(note, `"${id}": a river of ${river[0]} spaces from line ${river[1]}`);
  }
  // blocks that touch
  const boxes = laid.order.filter((id) => laid.words.some((w) => w.block === id)).map((id) => ({ id, b: laid.boxes[id]!, l: laid.layers[id] }));
  boxes.forEach((p, i) => boxes.slice(i + 1).forEach((q) => { if (!p.l && !q.l && p.b.x0 < q.b.x1 - 2 && q.b.x0 < p.b.x1 - 2 && p.b.y0 < q.b.y1 - 2 && q.b.y0 < p.b.y1 - 2) once(fault, `"${p.id}" and "${q.id}" stand on top of each other`); }));
}

// 2. the camera: what is to be read, how large, how long
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const texts: Record<string, unknown>[] = [];
let read = 0;
const shown: string[] = [];
film.shots.forEach((s, i) => {
  const next = film.shots[i + 1], start = s.at, stop_ = next ? next.at + Math.round((next.len ?? 24) * 0.35) : film.frames, rest = Math.min((i ? s.at + (s.len ?? 24) : 0) + 1, film.frames - 1);
  // a text that is set anew during the stop is read twice: before and after
  for (const sel of s.read ? [s.read].flat() : []) {
   const says = (f: number) => { const l = stateAt(r, f); try { const q = new Set(findIn(l, sel)); return l.words.filter((w) => q.has(w.uid)).map((w) => w.full).join(" "); } catch { return ""; } };
   const edges = [start, ...r.states.map((q) => q.at).filter((f) => f >= rest + 16 && f < stop_ - 1 && says(f - 1) && says(f) !== says(f - 1)), stop_];
   for (let part = 0; part + 1 < edges.length; part++) {
    const from = edges[part]!, to = edges[part + 1]!, laid = stateAt(r, to - 1), names = r.keyOf.get(laid)!;
    read++;
    let ids: string[]; try { ids = findIn(laid, sel); } catch (e) { fault.push(`shot at ${s.at}, read: ${(e as Error).message}`); continue; }
    const words = laid.words.filter((w) => ids.includes(w.uid)), keys = new Set(ids.map((q) => names.get(q)!)), say = words.filter((w) => !w.cont).map((w) => w.full).join(" ");
    let a = -1, b = -1, last = 0, size = 0, box: number[] = [], color = look.ink, fail = ""; const tones = new Set<string>();
    let best: { a: number; b: number; size: number; box: number[]; color: string } | null = null;
    const close = () => { if (a >= 0 && (!best || b - a > best.b - best.a)) best = { a, b, size, box, color }; a = -1; size = 0; };
    for (let f = from; f < to; f++) {
      const ps = poses(film, f).filter((p) => keys.has(p.key)), c = camera(film, f), c1 = camera(film, Math.max(0, f - 1));
      const some = ps.filter((p) => p.alpha > 0.9 && (p.rise ?? 1) > 0.9);
      if (some.length > last) last = some.length;
      if (some.length < words.length) { fail ||= "its words are not all there"; close(); continue; }
      const xs = some.flatMap((p) => [toScreen(c, p.x + p.word.x0 * p.k, p.y - p.word.cap * p.k), toScreen(c, p.x + p.word.x1 * p.k, p.y)]);
      const bx = [Math.min(...xs.map((q) => q[0])), Math.min(...xs.map((q) => q[1])), Math.max(...xs.map((q) => q[0])), Math.max(...xs.map((q) => q[1]))];
      const p0 = some[0]!, q0 = toScreen(c, p0.x, p0.y), q1 = toScreen(c1, p0.x, p0.y), speed = Math.hypot(q0[0] - q1[0], q0[1] - q1[1]);
      const px = Math.min(...some.map((p) => p.word.size * p.k)) * c.z;
      const inside = bx[0]! > 24 && bx[2]! < 1056 && bx[1]! > 200 && bx[3]! < 1400;
      if (!inside || speed > (s.curve === "run" || next?.curve === "run" ? 14 : 9) || px < 40) { if (!inside) fail = `it stands at ${bx.map(Math.round)}`; else if (px < 40) fail = `it is ${Math.round(px)} px`; close(); continue; }
      if (a < 0) a = f;
      b = f + 1; size = px; box = bx.map(Math.round); color = some[0]!.color; tones.add(color);
    }
    close(); if (best) ({ a, b, size, box, color } = best as { a: number; b: number; size: number; box: number[]; color: string });
    if (a < 0) { fault.push(`shot at ${s.at}: "${say}" can never be read whole; ${fail || "it moves all the time"}`); continue; }
    // words that come with a voice: the reader needs them only after the last one
    const lasts = [...keys].flatMap((k) => [...(r.set.get(k) ?? []), ...(r.tones.get(k) ?? [])].map((q) => q.at)).filter((f) => f <= b && f >= from - 20), first = lasts.length ? Math.min(...lasts) : a;
    texts.push({ say, in: Math.min(a, Math.max(first, from)), out: b, box, size: Math.round(size), ...(lasts.length && Math.max(...lasts) > first ? { last: Math.max(...lasts) } : {}) });
    if (box[0]! < 70 || box[2]! > 1010 || box[1]! < 270 || box[3]! > 1300) fault.push(`"${say}" stands at x ${box[0]} to ${box[2]}, y ${box[1]} to ${box[3]} at frame ${b - 1}; safe are x 70 to 1010, y 270 to 1300 (creep takes from the margin)`);
    const band = laid.forms.filter((q) => q.kind === "band" && (r.draw.get(q.block)?.at ?? -1) < b - 8 && words[0]!.x > q.x && words[0]!.x < q.x + q.w && words[0]!.y > q.y && words[0]!.y < q.y + q.h).pop();
    const ground = band ? toneOf(look, band.tone) : look.paper, c = band?.turns ? contrast(toneOf(look, band.turns), ground) : Math.max(...[color, ...tones].map((q) => contrast(q, ground))); // a text may be dimmed again before the camera leaves
    if (c < 4.5) (size > 100 && c >= 3 ? note : fault).push(`"${say}" has a contrast of ${c.toFixed(1)}, needs 4.5 (3 from 100 px)`);
  }
  }
  // the picture at rest
  if (rest < film.frames) {
    const c = camera(film, rest), ps = poses(film, rest).map((p) => { const [x0, y0] = toScreen(c, p.x + p.word.x0 * p.k, p.y - p.word.cap * p.k), [x1, y1] = toScreen(c, p.x + p.word.x1 * p.k, p.y); return { p, x0, y0, x1, y1 }; });
    const seen = ps.filter((q) => q.x1 > 0 && q.x0 < 1080 && q.y1 > 0 && q.y0 < 1920), big = Math.max(0, ...seen.map((q) => q.p.word.size * q.p.k * c.z));
    shown.push(`  ${String(s.at).padStart(4)}  zoom ${c.z.toFixed(2).padStart(5)}  largest ${String(Math.round(big)).padStart(4)} px  ${seen.length} words  ${seen.filter((q) => q.x0 > -4 && q.x1 < 1084).slice(0, 9).map((q) => q.p.word.full).join(" ")}`);
    if (big < 100 && !s.crop) note.push(`shot at ${s.at}: nothing larger than ${Math.round(big)} px in the picture`);
    if (!s.crop) {
      const cut = seen.filter((q) => q.y1 > 200 && q.y0 < 1500 && ((q.x0 < -4 && q.x1 > 10) || (q.x1 > 1084 && q.x0 < 1070)));
      if (cut.length) note.push(`shot at ${s.at}: ${cut.length} word${cut.length > 1 ? "s" : ""} cut by the side of the frame (${cut.slice(0, 4).map((q) => q.p.word.full).join(", ")}); crop: true if it is meant`);
      const near = seen.filter((q) => (q.x0 >= -4 && q.x0 < 26) || (q.x1 <= 1084 && q.x1 > 1054)); if (near.length && !cut.length) note.push(`shot at ${s.at}: "${near[0]!.p.word.full}" almost touches the edge of the frame`);
    }
  }
});
if (!poses(film, 0).some((p) => { const c = camera(film, 0), [x, y] = toScreen(c, p.x, p.y); return p.alpha > 0.5 && (p.rise ?? 1) > 0.5 && x > -400 && x < 1080 && y > 0 && y < 1920; })) fault.push("frame 0 shows no word: the first picture is an empty page. Leave the first line out of the `set`, or give it a frame before 0: frames: [-20, 8]");
if (!read) fault.push("no shot says what is to be read there: read: [\"head\"]");
let still = 0;
film.shots.forEach((s, i) => { let top = 0, when = 0; for (let f = s.at + 1; f <= s.at + (i ? s.len ?? 24 : 0); f++) { const a = camera(film, f - 1), b = camera(film, f), v = Math.hypot(b.cy - a.cy, b.cx - a.cx) * b.z; if (v > top) { top = v; when = f; } } if (top > 520) note.push(`shot at ${s.at}: the page runs ${Math.round(top)} px in one frame at ${when}; above 520 it is only a flash. More frames, more dip, or a shorter way`); });
for (let f = 1; f < film.frames; f++) { const a = camera(film, f - 1), b = camera(film, f); if (a.cy === b.cy && a.z === b.z) still++; }
const ends = Math.max(0, ...texts.map((t) => t.in as number)); if (film.rest_from < ends) fault.push(`rest_from is ${film.rest_from}, but new words can be read at ${ends}`);
for (const s of film.sounds ?? []) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
const top = Math.max(...r.states.flatMap((s) => s.laid.words.map((w) => w.y)));
texts.sort((a, b) => (a.in as number) - (b.in as number));
const out = path.resolve(import.meta.dir, "../reels", film.id);
mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "film.json"), JSON.stringify({ id: film.id, frames: film.frames, rest_from: film.rest_from, grounds: [[look.paper, 0]], texts, bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log(`page ${film.page.w} by ${Math.round(top)}, ${r.laid.words.length} words, camera at rest ${Math.round((100 * still) / film.frames)} % of the time`);
console.log("stops:"); console.log(shown.join("\n"));
console.log("what can be read when:");
for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}`);
console.log([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)].join("\n") || "clean");
process.exit(fault.length ? 1 : 0);
