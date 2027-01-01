/** Reads a film.ts of this skill, works the whole film out as the picture does, says what is wrong and writes reels/<id>/film.json for flow_check.py and flow_sound.py.
 *    cd studio && bun ../tools/tile_check.ts src/v4/reel<NN>/film.ts [--scene] [--quiet]
 *  Exit code 1 when a line starts with FAULT. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { boardOf, camera, colour, type Film, lives, pinned, pose, runnerAt, setWords, toScreen, tracks } from "../studio/src/v4/kits/turning-tiles/film";
import { mod, ports } from "../studio/src/v4/kits/turning-tiles/tiles";

const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--")), scene = args.includes("--scene"), quiet = args.includes("--quiet");
if (!file || !existsSync(file)) { console.error(`usage, from studio/: bun ../tools/tile_check.ts src/v4/reel<NN>/film.ts   (${file ? `no file ${file}` : "no file given"})`); process.exit(2); }
const faults: string[] = [], notes: string[] = [];
const stop = (e: unknown): never => { console.log(`FAULT ${e instanceof Error ? e.message : e}`); process.exit(1); };
const film: Film = await import(path.resolve(file)).then((m) => m.film ?? stop(`${file} exports no "film"`)).catch(stop);
const N = film.frames;
// names nobody reads: a prop that is spelled wrong is silently nothing
const KNOWN: Record<string, string[]> = {
  film: "id frames face palette ground boards runs words camera rest_from scale tile_db roll_db bed sounds fx_db bed_db".split(" "),
  board: "id cols rows size x y ink paper bed width tiles does from until".split(" "),
  act: "do at len step order from ease tuck bed sound cells by block seed goal rest loose to axis lean tries hold knocks beats grow".split(" "),
  run: "id board from at speed r fill start go trail trailFrom tail count every long until turns sound".split(" "),
  words: "text board cell size fill at out in len outLen outBy align valign dx dy pad plate bed screen stuck lies wght track pairs face set last".split(" "),
  camera: "at v len curve".split(" "),
};
const known = (o: object, k: string, name: string) => Object.keys(o).forEach((q) => { if (!KNOWN[k]!.includes(q)) faults.push(`${name}: there is no "${q}"; there are ${KNOWN[k]!.join(" ")}`); });
known(film, "film", "film");
const oneOf = (v: unknown, list: string[], name: string) => { if (v !== undefined && !list.includes(String(v))) faults.push(`${name}: "${v}" is not one of ${list.join(" ")}`); };
for (const b of film.boards) {
  known(b, "board", `board "${b.id}"`);
  for (const [i, a] of (b.does ?? []).entries()) {
    const n = `board "${b.id}", does[${i}]`;
    known(a, "act", n); oneOf(a.ease, ["weight", "soft", "slow", "even"], `${n} ease`);
    if (typeof a.at !== "number" && a.do !== "ratchet") faults.push(`${n}: needs at, the frame`);
    if (a.at >= N) faults.push(`${n}: starts at ${a.at}, the film has ${N} frames`);
  }
  if (!Number.isInteger(b.size)) faults.push(`board "${b.id}": size ${b.size} must be a whole number`);
  if (b.width !== undefined && (b.width < 0.15 || b.width > 0.7)) faults.push(`board "${b.id}": width ${b.width}, use 0.2 to 0.6`);
}
for (const r of film.runs ?? []) known(r, "run", `run "${r.id}"`);
for (const w of film.words ?? []) { known(w, "words", `words "${w.text}"`); oneOf(w.in, ["over", "turn", "cut"], `words "${w.text}" in`); oneOf(w.outBy, ["over", "cut"], `words "${w.text}" outBy`); oneOf(w.align, ["l", "c", "r"], `words "${w.text}" align`); oneOf(w.valign, ["t", "m", "b"], `words "${w.text}" valign`); }
(film.camera ?? []).forEach((k, i) => { known(k, "camera", `camera[${i}]`); oneOf(k.curve, ["hand", "glide", "soft", "even", "cut"], `camera[${i}] curve`); });
if (film.camera?.[0] && film.camera[0].at !== 0) faults.push("camera[0]: the first key is the start, at: 0");

try {
  for (const k of [film.ground, ...film.boards.flatMap((b) => [b.ink, b.paper, b.bed ?? b.ink])]) colour(film, k);
  for (const b of film.boards) for (const l of lives(film, b.id).flat()) for (const t of [l.first, ...l.moves.map((m) => m.b)]) { if (t.ink) colour(film, t.ink); if (t.paper) colour(film, t.paper); }
  tracks(film);
} catch (e) { stop(e); }

/* ways that end nowhere after a solve, and letters that do not stand */
for (const b of film.boards) for (const [i, a] of (b.does ?? []).entries()) {
  if (a.do !== "solve") continue;
  const L = lives(film, b.id), mine = L.flat().flatMap((l) => l.moves.filter((m) => m.act === i && m.how !== "away" && m.how !== "here"));
  if (!mine.length) { notes.push(`board "${b.id}", does[${i}]: the goal is already there, nothing turns`); continue; }
  const done = Math.ceil(Math.max(...mine.map((m) => m.at + m.len))), flips = mine.filter((m) => m.how === "over").length;
  if (!quiet) console.log(`board ${b.id}, solve at ${a.at}: ${mine.length - flips} turn, ${flips} are turned over, stands at ${done}`);
  if (a.loose) continue;
  const open: string[] = [];
  for (const [c, r] of a.goal) {
    const t = pose(L[r]![c]!, c, r, b.size, done).tile;
    for (const p of ports(t)) {
      const nc = c + [0, 1, 0, -1][p]!, nr = r + [-1, 0, 1, 0][p]!, n = L[nr]?.[nc];
      if (n && !ports(pose(n, nc, nr, b.size, done).tile).includes(mod(p + 2))) open.push(`${c},${r} to ${"NESW"[p]}`);
    }
  }
  if (open.length) faults.push(`board "${b.id}", does[${i}] (solve at ${a.at}): ${open.length} open ends: ${open.slice(0, 6).join("; ")}${open.length > 6 ? " ..." : ""}. loose: true if they are meant`);
}
/* too many at once */
const busy = Array.from({ length: N }, (_, f) => film.boards.reduce((n, b) => n + (f >= (b.from ?? 0) && f < (b.until ?? N) ? lives(film, b.id).flat().filter((l) => l.moves.some((m) => m.at <= f && f < m.at + m.len)).length : 0), 0));
const still: [number, number][] = [];
for (let f = 0, a = 0; f <= N; f++) if (f === N || busy[f]! > 0) { if (f - a > 44) still.push([a, f]); a = f + 1; }
if (!quiet) console.log(`no tile moves in frames ${still.map((q) => q.join("-")).join(", ") || "(never 45 or more)"}`);

/* runners */
for (const t of tracks(film)) {
  const name = `${t.run.id}${(t.run.count ?? 1) > 1 ? ` from ${t.at}` : ""}`;
  if (!quiet) console.log(`run ${name}: ${t.visits.map((v) => `${v.c},${v.r}@${v.f0}`).join(" ")}${t.end < N ? ` leaves the board at ${t.end}` : ""}`);
  if (!quiet) for (const [a, b, why] of t.waits) if (b - a > 6 && why !== "queue") console.log(`   waits ${a} to ${b}: ${why}`);
}

/* words: when is each one really readable */
type Text = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean; last?: number };
const texts: Text[] = [];
for (const w of film.words ?? []) {
  let s;
  try { s = setWords(film, pinned(film, w, w.screen?.[w.screen.length - 1]?.[0] ?? 0)); } catch (e) { faults.push(String(e instanceof Error ? e.message : e)); continue; }
  const at = Array.isArray(w.at) ? w.at : [w.at], n = w.text.split(" ").length;
  if (Array.isArray(w.at) && w.at.length !== n && w.at.length !== 1) faults.push(`words "${w.text}": ${w.at.length} frames in at for ${n} words`);
  const [X, , W] = s.field;
  if (!w.set && !w.stuck && (s.box[0] < X - 1 || s.box[2] > X + W + 1)) faults.push(`words "${w.text}": ${Math.round(s.box[2] - s.box[0])} px wide, the field has ${W}. size: "fit", or a wider cell`);
  const arrived = at[0]! + Math.ceil((w.len ?? 10) * (w.in === "cut" || w.stuck ? 0 : 0.6)), b = boardOf(film, w.board);
  const upright = (f: number) => { if (!w.stuck) return true; const l = lives(film, b.id)[w.cell[1]]![w.cell[0]]!, p = pose(l, w.cell[0], w.cell[1], b.size, f); const did = l.moves.reduce((q, m) => (m.at + m.len <= f && (m.how === "turn" || m.how === "ratchet") ? q + m.by : q), 0); return !p.moving && mod(did + (w.lies ?? 0)) === 0; };
  const box = (f: number) => [...toScreen(film, f, s.box[0], s.box[1]), ...toScreen(film, f, s.box[2], s.box[3])];
  const inside = (q: number[]) => q[0]! >= 69.5 && q[2]! <= 1010.5 && q[1]! >= 269.5 && q[3]! <= 1300.5;
  let best: [number, number] = [0, 0], a = -1;
  const end = Math.min(N, w.out ?? N);
  for (let f = Math.max(0, arrived); f <= end; f++) {
    const ok = f < end && upright(f) && (w.set || inside(box(f)));
    if (ok && a < 0) a = f;
    if (!ok && a >= 0) { if (f - a > best[1] - best[0]) best = [a, f]; a = -1; }
  }
  if (best[1] === 0) { if (!w.set) faults.push(`"${w.text}" is never upright and inside the reading zone; at ${Math.min(end - 1, arrived + 10)} it stands at ${box(Math.max(0, Math.min(end - 1, arrived + 10))).map(Math.round)} (left, top, right, bottom; allowed 70, 270, 1010, 1300)`); continue; }
  const mid = Math.floor((best[0] + best[1]) / 2), z = camera(film, mid)[2];
  // words on a way: the tube through each tile as arms from its middle to its open edges
  if (!w.set && !w.stuck && !w.plate) for (const bb of film.boards) {
    if (mid < (bb.from ?? 0) || mid >= (bb.until ?? N)) continue;
    const S = bb.size, hw = ((bb.width ?? 0.3) * S) / 2, gap = S * 0.03, hit: string[] = [];
    lives(film, bb.id).forEach((row, r) => row.forEach((l, c) => {
      const p = pose(l, c, r, S, mid), X0 = bb.x + c * S, Y0 = bb.y + r * S;
      if (p.hidden || p.tile.kind === "flat" || p.tile.kind === "solid" || p.tile.lid) return;
      const arms = ports(p.tile).length ? ports(p.tile).map((d) => d === 0 ? [S / 2 - hw, 0, S / 2 + hw, S / 2] : d === 1 ? [S / 2, S / 2 - hw, S, S / 2 + hw] : d === 2 ? [S / 2 - hw, S / 2, S / 2 + hw, S] : [0, S / 2 - hw, S / 2, S / 2 + hw]) : p.tile.kind === "stop" || p.tile.kind === "dot" ? [[S / 2 - hw * 1.2, S / 2 - hw * 1.4, S / 2 + hw * 1.2, S / 2 + hw * 1.2]] : [[0, 0, S, S]];
      if (arms.some((a) => X0 + a[0]! - gap < s.box[2] && X0 + a[2]! + gap > s.box[0] && Y0 + a[1]! - gap < s.box[3] && Y0 + a[3]! + gap > s.box[1])) hit.push(`${c},${r}`);
    }));
    if (hit.length) faults.push(`"${w.text}" lies on the mark of tile ${hit.slice(0, 5).join(" ")} (board "${bb.id}") at ${mid}: move it to plain tiles, set a plate under it, or set: true if that is the idea`);
  }
  texts.push({ say: w.text, in: best[0], out: best[1], box: box(mid).map(Math.round), size: Math.round(s.size * z), ...(w.set ? { set: true } : {}), ...(Array.isArray(w.at) && at.length > 1 ? { last: at[at.length - 1]! + 6 } : w.last ? { last: w.last } : {}) });
}
texts.sort((a, b) => a.in - b.in);
if (!quiet) { console.log("when each text can be read:"); for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${String(t.size).padStart(3)} px  ${t.set ? "(set) " : ""}${t.say}`); }
for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
  const p = texts[i]!, q = texts[j]!;
  if (Math.min(p.out, q.out) - Math.max(p.in, q.in) > 2 && p.box[0]! < q.box[2]! && q.box[0]! < p.box[2]! && p.box[1]! < q.box[3]! && q.box[1]! < p.box[3]!) faults.push(`"${p.say}" and "${q.say}" lie over each other from ${Math.max(p.in, q.in)}`);
}

/* sound that the picture makes itself */
const scale = film.scale ?? ["D3", "F3", "A3", "C4", "D4", "F4"], db = film.tile_db ?? -25;
const own: Record<string, unknown>[] = [];
for (const b of film.boards) {
  const s = b.size, heard = new Map<string, { f: number; c: number; r: number; how: string; len: number; n: number; z: number }>();
  lives(film, b.id).forEach((row, r) => row.forEach((l, c) => l.moves.forEach((m) => {
    const act = b.does?.[m.act];
    if (act?.sound === false || m.how === "away") return;
    const f0 = m.how === "turn" ? m.at + m.len * 0.62 : m.how === "over" || m.how === "here" ? m.at + m.len * 0.6 : m.at, [x, y] = toScreen(film, Math.max(0, f0), b.x + m.u[0], b.y + m.u[1]), z = camera(film, Math.max(0, f0))[2];
    if (x < -s * z / 2 || x > 1080 + s * z / 2 || y < -s * z / 2 || y > 1920 + s * z / 2 || f0 < (b.from ?? 0) || f0 >= (b.until ?? N)) return;
    const put = (f: number, how: string, len: number) => { const k = `${Math.round(f)}`; const old = heard.get(k); heard.set(k, old ? { ...old, n: old.n + 1 } : { f: Math.round(f), c, r, how, len, n: 1, z: s * z }); };
    if (m.how === "ratchet") m.beats!.forEach((q) => put(q + 1, "ratchet", 4)); else if (m.how === "refuse") { for (let k = 0; k < m.tries!; k++) put(m.at + (m.len / m.tries!) * (k + 0.97), "refuse", 6); m.knocks?.forEach((q) => put(q, "refuse", 6)); } else put(f0, m.how, m.len);
  })));
  const list = [...heard.values()].sort((p, q) => p.f - q.f);
  list.forEach((q, i) => {
    const crowd = list.filter((o) => Math.abs(o.f - q.f) < 12).length, note = scale[mod(b.rows - 1 - q.r + q.c, scale.length)], big = Math.min(1, q.z / 360), pan = Math.max(-0.5, Math.min(0.5, (q.c / Math.max(1, b.cols - 1) - 0.5)));
    const level = db - Math.min(11, (crowd - 1) * 1.1) + 3 * big;
    if (crowd > 7 && i % 2) return;
    own.push({ f: q.f, s: q.how === "ratchet" ? "ratchet" : q.how === "refuse" ? "knock" : q.how === "turn" ? "clack" : "flap", note, db: Math.round(q.how === "ratchet" ? level - 3 : level), pan: Number(pan.toFixed(2)), big: Number(big.toFixed(2)) });
    if (q.how === "turn" && crowd < 3 && q.len >= 10) own.push({ f: Math.round(q.f - q.len * 0.55), s: "scrape", len: Math.round(q.len * 0.6), db: Math.round(level - 9), pan: Number(pan.toFixed(2)) });
  });
}
const roll = Array.from({ length: N }, () => [0, 0.5]);
for (const t of tracks(film)) {
  if (t.run.sound === false) continue;
  for (const h of t.hits) own.push({ f: h.f, s: "bump", note: scale[0], db: Math.round(db - 2 + Math.min(4, h.v / 6)), pan: 0 });
  for (let f = Math.max(1, t.at + 1); f < N; f++) { const p = runnerAt(film, t, f), q = runnerAt(film, t, f - 1); if (p && q) { const [x] = toScreen(film, f, p.x, p.y); if (x > -60 && x < 1140) { roll[f]![0]! += Math.hypot(p.x - q.x, p.y - q.y) * camera(film, f)[2]; roll[f]![1] = Math.max(0, Math.min(1, x / 1080)); } } }
}
/* the last second */
const lastMove = Math.max(0, ...film.boards.flatMap((b) => lives(film, b.id).flat().flatMap((l) => l.moves.map((m) => m.at + m.len)))), rolls = roll.slice(-20).some((q) => q[0]! > 0.5), cam = JSON.stringify(camera(film, N - 20)) !== JSON.stringify(camera(film, N - 1));
if (!(lastMove > N - 20 || rolls || cam)) notes.push(`nothing moves in the last 20 frames (last tile at ${Math.ceil(lastMove)} of ${N})`);
const ids = film.boards.map((b) => b.id); if (new Set(ids).size < ids.length) faults.push("two boards share an id");
const dir = path.resolve(import.meta.dir, "..", "reels", film.id);
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ id: film.id, frames: N, rest_from: film.rest_from, texts, grounds: [["ground", 0]], fx_db: film.fx_db, bed_db: film.bed_db, bed: film.bed ?? [], roll: film.roll_db === false ? undefined : roll.map((q) => [Math.round(q[0]! * 10) / 10, Math.round(q[1]! * 100) / 100]), roll_db: film.roll_db ?? -34, sounds: [...own, ...(film.sounds ?? [])] }).replace(/\},\{/g, "},\n{"));
console.log([...notes.map((q) => "NOTE " + q), ...faults.map((q) => "FAULT " + q)].join("\n") || "clean");
if (!quiet) console.log(`wrote reels/${film.id}/film.json, ${own.length} sounds from the tiles${scene ? " (scene)" : ""}`);
process.exit(faults.length ? 1 : 0);
