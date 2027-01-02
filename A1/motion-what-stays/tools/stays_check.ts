/** Checks a what-stays film and writes reels/<id>/film.json for the sound and for flow_check. From studio/:
 *  bun ../tools/stays_check.ts src/v4/reel<NN>/film.ts [--quiet]
 *  Prints "what can be read when": that list is the film with the sound off. Exit code 1 when a line starts with FAULT. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { contrast } from "../studio/src/v4/kits/what-stays/ease";
import { Cell, Film, plan, scene, stateOf, viewAt } from "../studio/src/v4/kits/what-stays/film";
const file = process.argv[2]; if (!file) { console.error("usage: bun ../tools/stays_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, faults: string[] = [], notes: string[] = [], quiet = process.argv.includes("--quiet");
const P = (() => { try { return plan(film); } catch (e) { console.log("FAULT " + (e as Error).message); process.exit(1); } })();
const N = film.frames; if (!N || !film.id) { console.log("FAULT a film needs id and frames"); process.exit(1); }
if (film.rest_from === undefined) faults.push("rest_from is missing: the frame at which the last information stands");
for (const m of P.missing) faults.push(`the face has no sign for "${m}"`);
notes.push(...P.notes);
for (const g of P.grounds) { const a = contrast(g.paper, g.ink), b = contrast(g.bar, g.on), c = contrast(g.paper, g.bar); if (a < 4.5) faults.push(`ink on paper ${a.toFixed(1)} to 1, needs 4.5 (${g.ink} on ${g.paper})`); if (b < 4.5 && P.fields.length) faults.push(`letters on the bar colour ${b.toFixed(1)} to 1, needs 4.5 (${g.on} on ${g.bar})`); if (c < 2.5) notes.push(`bars against the ground only ${c.toFixed(1)} to 1: weak (${g.bar} on ${g.paper})`); }
// what is on the screen, frame by frame
type Seen = { say: string; from: number; to: number; size: number; box: number[]; kind: string; cells: number; order: Cell[] };
const seen: Seen[] = [], live = new Map<string, Seen>(), luma: number[] = [], yOf = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const inZone = new Map<Cell, { f: number; ok: boolean; n: number }>();
const gatherOf = (c: Cell, f: number) => { let g: (typeof P.gathers)[number] | undefined; for (const q of P.gathers) if (q.at <= f && q.lines.some((l) => l.cells.includes(c))) g = q; return g; };
for (let f = 0; f < N; f++) {
  const s = scene(film, f); let A = 0; for (const [x, y, w, h] of s.bars) A += Math.max(0, Math.min(1080, x + w) - Math.max(0, x)) * Math.max(0, Math.min(1920, y + h) - Math.max(0, y)); luma.push(yOf(s.paper) + (yOf(s.bar) - yOf(s.paper)) * Math.min(1, A / (1080 * 1920)));
  const by = new Map<string, { cells: Cell[]; size: number; box: number[] }>();
  for (const l of s.letters) {
    const c = l.cell, st = stateOf(c, f), m = [...c.moves].reverse().find((q) => q.at <= f), away = m && !(m.home && f >= m.at + m.len), flying = m && f < m.at + m.len; if (flying) continue;
    if (!away && (st.bar || (l.clip && st.show && (st.show[0] > c.x0 || st.show[1] < c.x1)))) continue;
    const w = l.k * 2000, key = away ? `*${gatherOf(c, f)?.read}` : c.text, e = by.get(key) ?? { cells: [], size: w, box: [1e9, 1e9, -1e9, -1e9] }; if (!e.cells.includes(c)) e.cells.push(c);
    const q = c.signs.find((z) => z.d === l.d)!; e.box = [Math.min(e.box[0]!, l.x + q.x0 * w - q.x * w), Math.min(e.box[1]!, l.y - w * 0.72), Math.max(e.box[2]!, l.x + (q.x1 - q.x) * w), Math.max(e.box[3]!, l.y + w * 0.2)]; by.set(key, e);
  }
  for (const l of s.letters) { const c = l.cell, t = stateOf(c, f); if (t.bar || c.moves.some((m) => m.at <= f && !(m.home && f >= m.at + m.len))) continue; const w = l.k * 2000, q = c.signs.find((z) => z.d === l.d)!, x0 = l.x + (q.x0 - q.x) * w, x1 = l.x + (q.x1 - q.x) * w; if (q === c.signs[0]) { const ok = x0 >= 69 && l.y - w * 0.55 >= 269 && l.y <= 1301; inZone.set(c, { f, ok, n: inZone.get(c)?.n ?? 0 }); } if (x1 > 1011) { const z = inZone.get(c); if (z) z.ok = false; } } for (const [, z] of inZone) if (z.f === f && z.ok) z.n++;
  const now = new Set<string>();
  for (const [k, e] of by) {
    const all = e.cells.length === P.texts[e.cells[0]!.text]!.cells.length, say = all && !k.startsWith("*") ? film.texts[k]!.text.replace(/\n/g, " ").replace(/~/g, " ") : e.cells.map((c, i) => { const p = e.cells[i - 1]; return (p && p.word !== c.word && !(k.startsWith("*") && glued(c)) ? " " : "") + c.say; }).join("");
    const id = `${k}|${say}`; now.add(id); const r = live.get(id); if (r) { r.to = f + 1; continue; } const n: Seen = { say, from: f, to: f + 1, size: e.size, box: e.box.map(Math.round), kind: k.startsWith("*") ? "gathered" : all ? "whole text" : "open", cells: e.cells.length, order: e.cells }; live.set(id, n); seen.push(n);
  }
  for (const k of [...live.keys()]) if (!now.has(k)) live.delete(k);
}
function glued(c: Cell) { for (const a of film.acts) if (a.do === "gather") { const r = P.reads[a.read]!, k = r.tokens.findIndex((t) => t.includes(c)); if (k > 0) { let n = 0; for (const l of a.lines) for (const w of l.split(" ").filter(Boolean)) for (const [i] of w.split("+").entries()) { if (n++ === k) return i > 0; } } } return false; }
const rest = seen.filter((s) => s.to - s.from >= 8).map((s) => ({ ...s, need: 10 + 6 * s.say.split(" ").length }));
if (!quiet) { console.log("what can be read when (frames; * too short to read)"); for (const s of rest) console.log(`${String(s.from).padStart(5)} to ${String(s.to).padEnd(5)}${s.to - s.from < s.need && s.kind !== "whole text" ? "*" : " "} ${s.kind.padEnd(10)} ${Math.round(s.size)} px  ${s.say.length > 90 ? s.say.slice(0, 86) + " ..." : s.say}`); }
// every read that is named must stand long enough somewhere
const texts: object[] = [], norm = (s: string) => s.toLowerCase().replace(/[^\p{L}.’]+/gu, " ").trim(), plainOf = (n: string) => P.reads[n]!.cells.map((c) => c.say).join(" ").toLowerCase().replace(/\s+/g, "");
for (const n of Object.keys(film.reads ?? {})) {
  const goal = plainOf(n), hit = rest.filter((s) => s.say.toLowerCase().replace(/\s+/g, "") === goal), all = hit.reduce((m, s) => m + s.to - s.from, 0), words = P.reads[n]!.tokens.length, need = 10 + 6 * words;
  if (!hit.length) { notes.push(`read "${n}" never stands alone on the screen: only its words can be read then`); continue; }
  // a sentence that the voice uncovers word by word is read on the way: it only has to stand 15 frames after its last word
  const paced = film.acts.some((a) => a.do === "cover" && (a.pace || a.beats) && a.but === n), steps = (rest.filter((s) => s.to <= (hit[0]?.from ?? 0) + 2 && s.from > hit[0]!.from - 200 && goal.startsWith(s.say.toLowerCase().replace(/\s+/g, ""))).length >= 2);
  if (paced || steps ? all < 15 : all < need) faults.push(`read "${n}" stands ${all} frames, ${words} words need ${need}`);
  const big = hit.reduce((a, b) => (b.size > a.size ? b : a)); const zone = (v: number[]) => [Math.max(70, v[0]!), Math.max(270, v[1]!), Math.min(1010, v[2]!), Math.min(1300, v[3]!)];
  // words of the page are read one after the other: each has to stand in the reading zone for 12 frames, not all at once
  const out = big.kind === "gathered" ? [] : P.reads[n]!.cells.filter((c) => (inZone.get(c)?.n ?? 0) < 12); if (out.length) faults.push(`read "${n}": "${out.map((c) => c.say).join(" ")}" never stands 12 frames in the reading zone (x 70 to 1010, y 270 to 1300): move the view`);
  texts.push({ say: big.say, in: hit[0]!.from, out: Math.max(...hit.map((s) => s.to)), size: Math.round(big.size), box: big.kind === "gathered" ? big.box : zone(big.box), ...(paced || steps ? { last: hit[0]!.from } : {}) });
  const px = P.reads[n]!.cells; for (let i = 1; i < px.length; i++) if (px[i]!.line - px[i - 1]!.line > 4) notes.push(`read "${n}": ${px[i]!.line - px[i - 1]!.line} lines between "${px[i - 1]!.say}" and "${px[i]!.say}": the eye may lose the way`);
}
for (const n of film.check ?? []) { const g = rest.filter((s) => s.kind === "whole text" && norm(s.say) === norm(film.texts[n]?.text ?? "")); if (!film.texts[n]) { faults.push(`check: there is no text "${n}"`); continue; } if (!g.length) { faults.push(`text "${n}" never stands whole`); continue; } const s = g[g.length - 1]!, need = s.need; if (s.to - s.from < need) faults.push(`text "${n}" stands ${s.to - s.from} frames, needs ${need}`); texts.push({ say: s.say, in: s.from, out: s.to, size: Math.round(s.size), box: s.box }); }
for (const s of rest) if (s.kind === "gathered" && (s.box[0]! < 69 || s.box[2]! > 1011 || s.box[1]! < 269 || s.box[3]! > 1301)) faults.push(`"${s.say}" leaves the reading zone: ${s.box} (x 70 to 1010, y 270 to 1300)`);
for (const s of rest) if (s.kind === "open" && s.to - s.from >= 30 && (s.box[0]! < 60 || s.box[2]! > 1020 || s.box[1]! < 200 || s.box[3]! > 1420)) notes.push(`open words "${s.say.slice(0, 50)}" stand outside the reading zone: ${s.box}`);
// letters next to a bar
for (const T of Object.values(P.texts)) for (const l of T.lines) l.cells.forEach((c, i) => { if (c.gap || !i || l.cells[i - 1]!.gap) return; const p = l.cells[i - 1]!, room = c.x0 - p.x1; if (room < -0.005 * c.size && P.grounds.length) notes.push(`"${p.say}|${c.say}": the letters overlap by ${(-room).toFixed(1)} px, a bar between them cuts one`); if (/^[.,:;!?]$/.test(c.say)) { const nx = l.cells[i + 2]; const lone = nx && c.segs.some((s) => s.kind === "cover") && nx.segs.length < c.segs.length; if (lone) notes.push(`"${p.say}${c.say}": a thin bar over the "${c.say}" alone looks like a caret. Write "${p.say}${c.say}" in the sentence if the word after it stays open`); } });
// how busy
const starts = P.strokes.filter((s) => s.kind !== "join" && s.kind !== "split").map((s) => s.at); let most = 0, when = 0; for (const a of starts) { const n = starts.filter((b) => b >= a && b < a + 30).length; if (n > most) { most = n; when = a; } } if (most > 30) notes.push(`${most} bars in the second after ${Math.round(when)}: over 30 it flickers, use by: "run" or "line"`);
const jumps: number[] = []; for (let f = 0; f + 6 < N; f++) if (Math.abs(luma[f + 6]! - luma[f]!) > 45) { jumps.push(f + 3); f += 11; } for (const j of jumps) if (jumps.filter((q) => q >= j && q < j + 30).length > 2) faults.push(`more than two strong changes of brightness in the second after ${j}`);
if (Object.values(film.texts).some((t) => /\d/.test(t.text))) faults.push("digits in a text: write numbers as words");
// sound of every bar: a dry slide and a small block at its end; long bars are low
const scale = film.scale ?? ["D3", "F3", "A3", "C4", "D4"], sounds: object[] = [...(film.sounds ?? [])], lvl = film.bars ?? -27; let prev = -9;
if (lvl !== false) for (const s of P.strokes) { if (s.kind === "join" || s.kind === "split") continue;
  // a bar that nobody sees is not heard: off the frame, or inside a full field
  const T = s.text ? P.texts[s.text] : undefined, v = viewAt(P, s.at + s.len), sy = T && !T.def.fixed ? 960 + ((s.y ?? 0) - v[1]) * v[2] : 960, away = T?.cells.some((c) => c.y === s.y && c.moves.some((m) => m.at <= s.at && !m.home)); if (!away && (sy < -60 || sy > 1990)) continue; if (scene(film, Math.round(s.at)).field >= 1) continue;
  const near = s.at - prev < 1.5; prev = s.at; const k = Math.round((1 - Math.min(1, s.w / 800)) * (scale.length - 1)); sounds.push({ f: Math.max(0, s.at), s: s.kind === "open" ? "unbar" : "bar", len: Math.max(3, s.len), note: scale[k], db: (lvl as number) - (near ? 6 : 0) - (s.kind === "open" ? 2 : 0), pan: Math.max(-0.5, Math.min(0.5, (s.x - 540) / 900)) }); }
for (const s of film.sounds ?? []) if (s.f < 0 || s.f >= N) faults.push(`sound ${s.s} at ${s.f} is outside the film`);
const dir = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ frames: N, rest_from: film.rest_from ?? 0, texts, grounds: [[P.grounds[0]!.paper, 0], ...P.fields.filter((f) => f.to).map((f) => [P.grounds[0]!.bar, f.at + Math.round(f.len / 2)]), ...P.fields.filter((f) => !f.to).map((f) => [P.grounds[0]!.paper, f.at + Math.round(f.len / 2)])].sort((a, b) => (a[1] as number) - (b[1] as number)), bed: film.bed ?? [], sounds }, null, 1) + "\n");
writeFileSync(path.join(dir, "READS.md"), `# ${film.id}\n\n${Object.entries(film.texts).map(([n, t]) => `**${n}**: ${t.text.replace(/\n/g, " / ")}`).join("\n\n")}\n\n${Object.entries(film.reads ?? {}).map(([n, t]) => `- ${n}: ${t}`).join("\n")}\n`);
console.log([...new Set(notes)].map((n) => "NOTE " + n).concat([...new Set(faults)].map((n) => "FAULT " + n)).join("\n") || "clean");
process.exit(faults.length ? 1 : 0);
