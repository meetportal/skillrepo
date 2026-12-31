// bun ../tools/stripe_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks bands, edges and words frame by frame, writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { BandAt, CURVES, FH, FW, Film, Say, actFor, blindLen, colorOf, contrast, lensAt, place, showing, solve } from "../studio/src/v4/kits/stripes/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/stripe_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = ((await import(path.resolve(file))) as { film: Film }).film;
if (!film?.acts?.length) { console.error("FAULT the file has no `export const film` with acts"); process.exit(1); }
const bad: string[] = [], note: string[] = [], N = film.frames;
const once = (list: string[], s: string) => { if (!list.includes(s)) list.push(s); };
const SLIM = 24;   // px: slimmest band at rest (found by tools/flicker_test.py)

// words of the file itself
const keys = (o: object, ok: string[], where: string) => { for (const k of Object.keys(o)) if (!ok.includes(k)) once(bad, `${where}: "${k}" is not a name the kit knows; it knows ${ok.join(" ")}`); };
for (const q of film.says ?? []) {
  keys(q, "say x y size align in out act on side fill pad squeeze wide how leave words color inks rot lead font wght wdth track pairs keys ride near plate below set last".split(" "), `say "${q.say}"`);
  if (q.how && !["rise", "drop", "cut", "wipe", "edge", "stems"].includes(q.how)) bad.push(`say "${q.say}": how "${q.how}" does not exist; there are rise drop cut wipe edge stems`);
  if (typeof q.in !== "number") bad.push(`say "${q.say}" needs in: <frame>`);
  if (q.out !== undefined && q.out <= q.in) bad.push(`say "${q.say}": out ${q.out} is not after in ${q.in}`);
}
for (const a of film.acts) {
  keys(a, ["name", "axis", "at", "bands", "keys", "turns", "spans", "shifts"], `act "${a.name}"`);
  const want = a.axis === "h" ? FH : FW;
  for (const b of a.bands) { colorOf(film, b.color); if (b.under) colorOf(film, b.under); if (a.bands.filter((q) => q.id === b.id).length > 1) once(bad, `act "${a.name}": two bands are called "${b.id}"`); }
  for (const k of a.keys) {
    const sum = Object.values(k.w).reduce((s, v) => s + v, 0);
    if (Math.abs(sum - want) > 0.6) bad.push(`act "${a.name}", key at ${k.at}: the widths add up to ${+sum.toFixed(1)}, the frame is ${want} ${a.axis === "h" ? "high" : "wide"}`);
    for (const [id, v] of Object.entries(k.w)) if (v > 0 && v < SLIM && !(a.spans ?? []).length) bad.push(`act "${a.name}", key at ${k.at}: band "${id}" rests ${v} px wide, at least ${SLIM} or 0`);
    if (k.curve && !CURVES[k.curve]) bad.push(`act "${a.name}": no curve "${k.curve}"; there are ${Object.keys(CURVES).join(" ")}`);
  }
}
// a stagger can pinch a slim band that travels between two wide ones
for (const a of film.acts) for (const [i, k] of a.keys.entries()) {
  if (!i || !k.len || !k.stagger) continue;
  const old = a.keys[i - 1]!.w, sum = (w: Record<string, number>) => Object.values(w).reduce((s, v) => s + v, 0);
  for (const id of Object.keys(k.w)) {
    const rest = Math.min((k.w[id] ?? 0) / sum(k.w), (old[id] ?? 0) / sum(old)), low = Math.min(...Array.from({ length: k.len + 12 }, (_, f) => { const s = solve(film, a.name, k.at + f); return s.bands.find((b) => b.id === id)!.w / s.size; }));
    if (rest > 0 && low < rest * 0.6) note.push(`act "${a.name}", key at ${k.at}: stagger pinches band "${id}" to ${(low * (a.axis === "h" ? FH : FW)).toFixed(0)} px on its way; take stagger 0`);
  }
}
for (const b of film.blinds ?? []) {
  const n = b.n ?? 6, w = (b.axis === "h" ? FH : FW) / n;
  if (!b.cut && w < 80) bad.push(`blind at ${b.at}: ${n} slats are ${w.toFixed(0)} px wide, at least 80 (n ${Math.floor(w * n / 80)})`);
  if (!b.cut && b.at + blindLen(b) > N) bad.push(`blind at ${b.at} is not finished at the end of the film`);
}
for (const a of film.blinds ?? []) for (const b of film.blinds ?? []) if (b.at > a.at && b.at < a.at + blindLen(a)) bad.push(`blind at ${b.at} starts before the one at ${a.at} is finished (${a.at + blindLen(a)})`);

// frame by frame
const seen = new Map<Say, { n: number; first: number; last: number; box: number[]; now: number[]; size: number; low: number; cut: number }>();
let was: { act: string; bands: BandAt[] } | undefined;
const slim = new Set<string>();
const ground: [string, number][] = [];
let hue = "", since = 0;
const hollow = new Map<Say, number>();
for (let f = 0; f < N; f++) {
  const now = showing(film, f), name = now.act, st = solve(film, name, f);
  const sum = st.bands.reduce((s, b) => s + b.w, 0);
  if (Math.abs(sum - st.size) > 0.05) bad.push(`frame ${f}: bands cover ${sum.toFixed(1)} of ${st.size.toFixed(1)}`);
  const open = st.bands.filter((b) => b.w > 0.5);
  if (was && was.act === name && !now.blind) {
    const old = new Map(was.bands.map((b) => [b.id, b])), all = open.filter((b) => old.has(b.id));
    const moved = all.map((b) => Math.abs(b.mid - old.get(b.id)!.mid)), still = Math.max(0, ...moved) < 0.02;
    if (still) for (const b of open) if (b.w < SLIM - 0.5 && !(st.act.spans ?? []).length && !slim.has(b.id)) { slim.add(b.id); bad.push(`band "${b.id}" stands only ${b.w.toFixed(1)} px wide at ${f}, at least ${SLIM} or 0`); }
    // equal neighbours that move by about half a period (two bands) look as if they stood, ran back or flickered
    if (all.length >= 5) {
      const w = all.slice(1, -1).map((b) => b.w), mean = w.reduce((s, v) => s + v, 0) / w.length, step = moved.reduce((s, v) => s + v, 0) / moved.length;
      if (Math.max(...w) - Math.min(...w) < mean * 0.15 && step > mean * 0.5 && step < mean * 3.5) once(bad, `strobing near ${Math.round(f / 10) * 10}: ${all.length} bands of ${mean.toFixed(0)} px move ${step.toFixed(0)} px a frame, stay under ${(mean * 0.5).toFixed(0)}`);
    }
  }
  was = { act: name, bands: st.bands };
  // the largest colour is the ground
  if (!now.blind) {
    const area: Record<string, number> = {};
    for (const r of st.regions) if (r.color) { const [x0, y0, x1, y1] = r.box, a = Math.max(0, Math.min(FW, x1) - Math.max(0, x0)) * Math.max(0, Math.min(FH, y1) - Math.max(0, y0)); area[r.color] = (area[r.color] ?? 0) + a; }
    const top = Object.entries(area).sort((a, b) => b[1] - a[1])[0];
    const lead = top && top[1] > FW * FH * 0.55 ? film.look.colors[top[0]]! : "";
    if (lead !== hue) { hue = lead; since = f; }
    // a colour is the ground when it rules for twelve frames
    if (hue && f - since === 12 && ground[ground.length - 1]?.[0] !== hue) ground.push([hue, since]);
  }
  for (const q of film.says ?? []) {
    if (f < q.in || f >= (q.out ?? N)) continue;
    const act = q.act === "*" ? name : actFor(film, q);
    if (act !== name || now.blind) continue;
    const own = q.fill ?? q.on;
    if (q.act === "*" && own && !st.act.bands.some((b) => b.id === own)) continue;
    const p = place(film, q.act === "*" ? { ...q, act: name } : q, f), id = q.fill ?? q.on, [zx, zy, z] = lensAt(film, f);
    let box = p.box.map((v, i) => (i % 2 ? FH / 2 + (v - zy) * z : FW / 2 + (v - zx) * z)), area = p.box;
    if (p.ride) continue;
    const parts = st.regions.filter((r) => (id ? r.id === id : !(r.kind === "sheet" && q.below)));
    // how much of the ink box lies in regions where the word is drawn, and the poorest contrast there
    const size = (area[2] - area[0]) * (area[3] - area[1]);
    let shown = id ? 0 : 1, low = 21;
    const inks = new Set<string>();
    for (const r of parts) {
      const w = Math.min(area[2], r.box[2]) - Math.max(area[0], r.box[0]), h = Math.min(area[3], r.box[3]) - Math.max(area[1], r.box[1]);
      if (w <= 0 || h <= 0) continue;
      if (id) shown += (w * h) / size;
      if (r.ink) inks.add(r.ink);
      if ((w * h) / size > 0.04 && r.color && q.how !== "stems") low = Math.min(low, q.plate ? contrast(colorOf(film, q.plate.color), colorOf(film, q.color ?? film.look.on[q.plate.color]!)) : contrast(colorOf(film, r.color), colorOf(film, q.color ?? r.ink)));
    }
    if (q.how === "stems" && !q.color && inks.size > 1 && hollow.set(q, (hollow.get(q) ?? 0) + 1).get(q)! > 24) once(bad, `say "${q.say}" grows out of its stems and lies on bands with different inks: give it color: "<colour of the stem bands>", or the letters come out hollow`);
    if (!id) { const w = Math.min(FW, area[2]) - Math.max(0, area[0]), h = Math.min(FH, area[3]) - Math.max(0, area[1]); shown = Math.max(0, (w * h) / size); }
    const readable = shown > 0.985 && p.size * z > 30 && p.press > 0.5, s = seen.get(q);
    if (!readable) { if (!s) seen.set(q, { n: 0, first: -1, last: -1, box, now: box, size: p.size * z, low, cut: shown }); continue; }
    if (!s || s.n === 0) seen.set(q, { n: 1, first: f, last: f, box, now: box, size: p.size * z, low, cut: 1 });
    else { s.n++; s.last = f; s.low = Math.min(s.low, low); const far = Math.max(...box.map((v, i) => Math.abs(v - s.now[i]!))); s.now = box; if (far < 3) { s.box = box; s.size = p.size * z; } }
  }
}
const texts: object[] = [];
for (const q of film.says ?? []) {
  const s = seen.get(q);
  if (!q.set && q.ride === undefined && (!s || s.n === 0)) { bad.push(`"${q.say.replace("\n", " / ")}" is never whole: ${s ? `at most ${(s.cut * 100).toFixed(0)} % lies inside "${q.fill ?? q.on ?? "the frame"}"` : "its act is not on screen between in and out"}`); continue; }
  if (!s || s.n === 0) continue;
  if (!q.set && s.low < 3.5) bad.push(`"${q.say}" has a contrast of ${s.low.toFixed(1)} on one of its bands, needs 3.5: change look.on or its color`);
  const last = q.last ?? (q.words && q.words.length > 1 ? q.words[q.words.length - 1] : undefined);
  texts.push({ say: q.say.replace(/\n/g, " "), in: s.first, out: s.last + 1, box: s.box.map(Math.round), size: Math.round(s.size), ...(last !== undefined ? { last } : {}), ...(q.set ? { set: true } : {}) });
}
texts.sort((a, b) => (a as { in: number }).in - (b as { in: number }).in);
console.log("when each word can be read:");
for (const t of texts as { say: string; in: number; out: number; size: number; set?: boolean }[]) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${String(t.size).padStart(4)} px  ${t.say}${t.set ? "   (set piece)" : ""}`);
if (ground.length < 2) note.push("one colour rules the whole film: let another band take the frame once");
const dir = path.resolve(import.meta.dir, "..", "reels", film.id);
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ frames: N, rest_from: film.rest_from, grounds: ground, texts, bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}) }, null, 1));
console.log([...note.map((s) => "NOTE " + s), ...bad.map((s) => "FAULT " + s)].join("\n") || "clean");
process.exit(bad.length ? 1 : 0);
