/** Check a motion-live-edit film from its data, without a render, and write its film.json.
 *
 *   cd studio && bun ../tools/edit_check.ts src/v4/reel<NN>/film.ts [--starter] [--quiet]
 *
 * Prints the text as it stands after every edit. FAULT: words that are not there, digits, too small, outside the safe area, too short to read,
 * lines or notes or names that cover letters, weak contrast. NOTE: things to look at. film.json holds the texts for flow_check.py and all sounds,
 * those of keys, clicks and notes made from the edits, for flow_sound.py. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
const file = path.resolve(process.argv[2]!), starter = process.argv.includes("--starter"), quiet = process.argv.includes("--quiet"), root = path.resolve(import.meta.dir, "..");
const kit = path.join(root, "studio/src/v4/kits/live-edit");
const { compile } = await import(path.join(kit, "model.ts")), g = await import(path.join(kit, "geometry.ts")), { contrast } = await import(path.join(kit, "ease.ts"));
const { film } = await import(file);
const bad: string[] = [], note: string[] = [];
let play: any;
try { play = compile(film); g.sceneOf(film); } catch (e) { console.log("FAULT " + (e as Error).message); process.exit(1); }
const oneOf = (v: unknown, all: unknown[], what: string) => { if (v !== undefined && !all.includes(v)) bad.push(`${what} is ${JSON.stringify(v)}, may be ${all.map((q) => JSON.stringify(q)).join(", ")}`); };
for (const [w, p] of Object.entries(film.cast) as [string, any][]) { oneOf(p.edge, ["l", "r"], `cast.${w}.edge`); oneOf(p.side, ["right", "over", "under", "over left", "under left"], `cast.${w}.side`); if (typeof p.hand !== "number") oneOf(p.hand, ["quick", "calm", "slow"], `cast.${w}.hand`); if (!Array.isArray(p.flag)) oneOf(p.flag, ["active", "always", "never"], `cast.${w}.flag`); }
for (const p of [film.look, ...film.text, ...film.edits] as any[]) { oneOf(p.align, ["l", "c", "r"], `align of ${JSON.stringify(p.id ?? p.open ?? p.split ?? "look")}`); if (p.gap > 6) bad.push(`gap ${p.gap}: it is a share of the type size, 0.35 is usual`); if (p.lead > 3) bad.push(`lead ${p.lead}: it is a share of the type size, 1.2 is usual`); if (Math.abs(p.track ?? 0) > 0.3) bad.push(`track ${p.track}: it is a share of the type size, -0.02 is usual`); }
if (film.look.noteSize < 20) bad.push(`noteSize ${film.look.noteSize}: it is in pixels, 60 to 80 is usual`);
const N = film.frames, str = (ids: number[]) => ids.map((i) => play.chars[i].ch).join("").replace(/\n/g, " "), words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const boxAt = (ids: number[], f: number) => { const r = g.rowsOf(film, ids, f); if (!r.length) return null; const b = [Math.min(...r.map((q: any) => q.x0)), Math.min(...r.map((q: any) => q.y - q.size * 0.7)), Math.max(...r.map((q: any) => q.x1)), Math.max(...r.map((q: any) => q.y + q.size * 0.05))]; return { on: g.onScreen(film, f, b).map(Math.round) as number[], size: Math.round(Math.max(...r.map((q: any) => q.size)) * g.cameraAt(film, f).z) }; };
/** first frame on which one of these letters leaves the text, is covered or is struck */
const goneAt = (ids: number[], from: number) => {
  let out = N; const sp = g.sceneOf(film).spans;
  for (const i of ids) { if (/[ \n]/.test(play.chars[i].ch)) continue; for (const s of sp[i]) if (s.to > from && s.to < out && s.exit !== "hop") out = s.to; }
  for (const m of play.marks) if (m.kind === "blot") m.ids.forEach((i: number, k: number) => { if (ids.includes(i) && m.starts[k] > from) out = Math.min(out, m.starts[k]); });
  return Math.round(out);
};
const texts: any[] = [];
const text = (say: string, ids: number[], a: number, last: number, typed: boolean) => {
  say = say.trim(); if (!say || a >= N) return;
  const out = goneAt(ids, last), read = Math.min(out - 1, Math.max(last, Math.min(out - 1, last + 20))), b = boxAt(ids, Math.min(N - 1, Math.round(read)));
  if (!b) return;
  if (/\d/.test(say)) bad.push(`digit in "${say}"`);
  const rest = out - last, need = typed ? Math.min(24, 8 + 2 * words(say)) : 10 + 6 * words(say);
  if (rest < need) bad.push(`"${say}" stands ${Math.round(rest)} frames after its last letter at ${Math.round(last)}, needs ${need}`);
  let ok = false; for (let f = Math.round(last); f <= Math.min(out, N) - 1; f += 4) { const q = boxAt(ids, f)?.on; if (q && q[0]! >= 60 && q[2]! <= 1020 && q[1]! >= 262 && q[3]! <= 1308) { ok = true; break; } }
  if (!ok) bad.push(`"${say}" is never whole inside x 70 to 1010, y 270 to 1300: ${b.on.join(" ")} at frame ${Math.round(read)}`);
  if (b.size < 44) bad.push(`"${say}" is ${b.size} px`);
  texts.push({ say, in: Math.max(0, Math.round(a)), out, size: b.size, box: b.on, last: Math.round(last), set: true });
};
play.snaps[0].paras.forEach((p: any) => { if (play.paras[p.id].tone !== "pale") { const one = goneAt(p.ids, 0); if (one < N || true) text(str(p.ids), p.ids, 0, 0, words(str(p.ids)) > 8); } });
for (const d of play.done) {
  const a = film.edits[d.act];
  if (["type", "open", "split", "put"].includes(d.what) && d.ids.length) text(str(d.ids), d.ids, d.at, d.end, d.what !== "put");
  if ((d.at < 0 && !["enter", "hide", "pale"].includes(d.what)) || d.end > N) bad.push(`edit at ${d.at} (${d.what}) runs to ${Math.round(d.end)}, the film has ${N} frames`);
  if (!quiet) console.log(`${String(Math.round(d.at)).padStart(4)} to ${String(Math.round(d.end)).padEnd(4)} ${(d.by ?? "-").padEnd(8)} ${d.what.padEnd(7)} ${JSON.stringify(d.said).slice(0, 44).padEnd(34)} = ${d.stand}`);
  if (a.by && d.what === "select" && a.select && !film.edits.some((b: any) => b.by === a.by && b.at > a.at)) note.push(`the selection at ${a.at} is never let go`);
}
for (const n of play.notes) { const end = n.keys[n.keys.length - 1].f, out = Math.min(N, n.to); if (out - end < 8 + 3 * words(n.full)) bad.push(`note "${n.full.replace("\n", " ")}" stands ${Math.round(out - end)} frames after its last letter, needs ${8 + 3 * words(n.full)}`); if (/\d/.test(n.full)) bad.push(`digit in note "${n.full.replace("\n", " ")}"`); const f = Math.min(N - 1, Math.round(end + 6)), q = g.notesAt(film, f).find((v: any) => v.data.id === n.id), z = g.cameraAt(film, f).z; if (q) { const b = g.onScreen(film, f, [q.x, q.y, q.x + q.w, q.y + q.h]).map(Math.round); if (b[0] < 40 || b[2] > 1040 || b[1] < 200 || b[3] > 1340) bad.push(`note "${n.full.replace("\n", " ")}" leaves the picture: ${b.join(" ")}`); if (q.style.size * z < 44) bad.push(`note "${n.full.replace("\n", " ")}" is ${Math.round(q.style.size * z)} px`); texts.push({ say: n.full.replace("\n", " "), in: Math.round(n.from), out: Math.round(out), size: Math.round(q.style.size * z), box: b, last: Math.round(end), set: true }); } }
// what lies on what: letters of two lines, notes and names over letters
const run = new Map<string, { n: number; f: number }>(), told = new Set<string>();
const hit = (key: string, f: number, max: number, say: string) => { const r = run.get(key); const n = r && r.f === f - 2 ? r.n + 1 : 1; run.set(key, { n, f }); if (n * 2 > max && !told.has(key)) { told.add(key); (key.startsWith("name") ? note : bad).push(`${say} from frame ${f - n * 2 + 2}`); } };
for (let f = 0; f < N; f += 2) {
  const l = g.lettersAt(film, f).filter((q: any) => q.o > 0.5 && q.live && !q.meets && q.scale === 1 && g.toneOf(film, play.marks, q.id, q.para, f).hide < 0.5), z = g.cameraAt(film, f).z;
  const cross = (q: any, b: number[]) => q.x + q.glyph.x1 > b[0]! + 2 && q.x + q.glyph.x0 < b[2]! - 2 && q.y + q.glyph.y1 > b[1]! + 2 && q.y + q.glyph.y0 < b[3]! - 2;
  const rows = new Map<number, any[]>(); l.forEach((q: any) => rows.set(q.row, [...(rows.get(q.row) ?? []), q]));
  const ks = [...rows.keys()].sort((a, b) => a - b);
  ks.forEach((k, i) => { const next = rows.get(ks[i + 1]!); if (next) for (const p of rows.get(k)!) for (const q of next) if (Math.abs(p.y - q.y) < 0.6 * Math.min(p.size, q.size) && cross(q, [p.x + p.glyph.x0, p.y + p.glyph.y0, p.x + p.glyph.x1, p.y + p.glyph.y1])) { hit(`rows${k}`, f, 10, `two lines lie on each other near "${p.ch}" and "${q.ch}"`); return; } });
  for (const n of g.notesAt(film, f)) if (n.o > 0.5 && n.grow > 0.9 && l.some((q: any) => cross(q, [n.x, n.y, n.x + n.w, n.y + n.h]))) hit(`note${n.data.id}`, f, 14, `note "${n.data.full.replace("\n", " ")}" covers letters`);
  for (const w of Object.keys(film.cast)) { const c = g.caretAt(film, w, f), t = g.flagAt(film, w, f); if (!c || t.t < 0.6 || c.room < 0.5 || g.pointerAt(film, w, f)?.o > 0.5 || g.notesAt(film, f).some((n: any) => n.data.by === w)) continue; const b = g.flagBox(film, w, c, z, t.side), over = l.filter((q: any) => cross(q, b)).length; if (over > 0) hit(`name ${w}`, f, 10, `the name "${film.cast[w].name}" covers ${over} letters`); const s = g.onScreen(film, f, b); if (s[2] > 1078 || s[0] < 2) hit(`name ${w} edge`, f, 6, `the name "${film.cast[w].name}" is cut by the edge`); }
}
const { look, cast } = film;
if (contrast(look.ink, look.ground) < 7) bad.push(`ink on ground ${contrast(look.ink, look.ground).toFixed(1)}, needs 7`);
if (contrast(look.pale, look.ground) < 1.5) bad.push(`pale on ground ${contrast(look.pale, look.ground).toFixed(1)}, needs 1.5`);
for (const w of Object.keys(cast)) { if (contrast(cast[w].color, look.ground) < 3) bad.push(`colour of ${w} on ground ${contrast(cast[w].color, look.ground).toFixed(1)}, needs 3`); if (contrast(cast[w].on ?? look.ground, cast[w].color) < 3.4) bad.push(`words on the colour of ${w} ${contrast(cast[w].on ?? look.ground, cast[w].color).toFixed(1)}, needs 3.4: set "on"`); }
for (const h of film.hours ?? []) { if (contrast(h.ink, h.ground) < 7) bad.push(`hour at ${h.at}: ink on ground ${contrast(h.ink, h.ground).toFixed(1)}, needs 7`); for (const w of Object.keys(cast)) { const c = contrast(h.cast?.[w] ?? cast[w].color, h.ground); if (c < 3) bad.push(`hour at ${h.at}: colour of ${w} on ground ${c.toFixed(1)}, needs 3`); } }
const hops = new Map<string, number>(); g.sceneOf(film).spans.forEach((s: any[]) => s.forEach((q) => { if (q.enter === "hop") hops.set(`${Math.round(q.from)}`, (hops.get(`${Math.round(q.from)}`) ?? 0) + 1); }));
[...hops].filter(([, n]) => n > 14).forEach(([f, n]) => note.push(`${n} letters change their line at once at frame ${f}: look at it frame by frame, or put the words in lines of their own`));
if (!play.done.some((d: any) => d.at <= 10)) note.push("nothing is edited in the first 10 frames");
const sounds = [...play.auto.filter((s: any) => s.f >= 0 && s.f < N), ...(film.sounds ?? [])].sort((a: any, b: any) => a.f - b.f);
sounds.forEach((s: any) => { if (!Number.isInteger(s.f) || s.f < 0 || s.f >= N) bad.push(`sound ${s.s} on frame ${s.f}`); });
if (!starter) { const out = path.join(root, "reels", film.id); mkdirSync(out, { recursive: true }); writeFileSync(path.join(out, "film.json"), JSON.stringify({ frames: N, rest_from: film.rest_from, texts: texts.sort((a, b) => a.in - b.in), grounds: [["ground", 0], ...(film.hours ?? []).map((h: any, i: number) => [`hour ${i + 1}`, h.at])], bed: film.bed ?? [], sounds, fx_db: film.fx_db, bed_db: film.bed_db }, null, 1) + "\n"); }
const end = play.done.reduce((v: number, d: any) => Math.max(v, d.end), 0);
console.log(`${film.edits.length} edits, ${texts.length} texts, ${sounds.length} sounds, last edit ends at ${Math.round(end)} of ${N}`);
console.log([...note.map((n) => "NOTE " + n), ...bad.map((b) => "FAULT " + b)].join("\n") || "clean");
process.exit(bad.length ? 1 : 0);
