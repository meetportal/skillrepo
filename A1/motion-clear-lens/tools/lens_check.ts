// What each lens enlarges, when and how long; names, values, digits, safe area; writes reels/<id>/film.json for the other tools.
//   cd studio && bun ../tools/lens_check.ts src/v4/reel<NN>/film.ts
// Exit code 1: at least one line begins with FAULT.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { inFlat, band } from "../studio/src/v4/kits/clear-lens/optics";
import { cameraAt, lensAt, pagesOf, papersAt, rowAt, wordBox, type Film, type LensSpec } from "../studio/src/v4/kits/clear-lens/film";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/lens_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film;
const bad: string[] = [], note: string[] = [], KEYS = {
  film: "id frames look pages lenses words camera ground rest_from bed sounds slide fx_db bed_db spoken", look: "paper ink faint accent glass rim shadow face wght fringe",
  lens: "id at out layer from moves on x y dx dy size form strength fill flat rim turn mirror lift shade inside", move: "at len how bow past layer on x y dx dy size form strength fill flat rim turn mirror lift shade inside",
  word: "on all page at len out ink only line", block: "id x y size rows text fill grid w h lead gap align wght track face pairs ink seed in out slide move dim set", camera: "at len v on zoom through curve", ground: "at len paper glass",
};
const names = (o: object, kind: keyof typeof KEYS, who: string) => { const ok = KEYS[kind].split(" "); for (const k of Object.keys(o)) if (!ok.includes(k)) bad.push(`${who}: no "${k}" here; there are ${ok.join(", ")}`); };
const end = (m: string) => { for (const n of note) console.log("NOTE " + n); for (const b of [...new Set(bad)]) console.log("FAULT " + b); if (m) console.log("FAULT " + m); process.exit(bad.length || m ? 1 : 0); };
names(film, "film", "film"); names(film.look, "look", "look");
for (const [k, v] of Object.entries(film.look)) if (!["face", "wght", "fringe"].includes(k) && !/^#[0-9A-Fa-f]{6}$/.test(String(v))) bad.push(`look.${k} must be a colour like #1D2B2A, it is ${v}`);
for (const k of ["paper", "ink", "faint", "accent", "glass"]) if (!(k in film.look)) bad.push(`look needs ${k}`);
if (!Number.isInteger(film.frames)) bad.push("frames must be a whole number (30 a second)");
if (!Number.isInteger(film.rest_from)) bad.push("rest_from must be the frame at which the last information has arrived");
const order = (l: { at: number }[], who: string) => l.forEach((q, i) => { if (typeof q.at !== "number") bad.push(`${who} ${i} needs at, a frame`); if (i && q.at < l[i - 1]!.at) bad.push(`${who}: at ${q.at} stands after at ${l[i - 1]!.at}; put them in order`); });
for (const [p, bs] of Object.entries(film.pages)) for (const b of bs) names(b, "block", `page ${p}, block ${b.id}`);
for (const l of film.lenses) { names(l, "lens", `lens ${l.id}`); order(l.moves ?? [], `lens ${l.id}, moves`); for (const m of l.moves ?? []) names(m, "move", `lens ${l.id}, move at ${m.at}`); }
for (const w of film.words ?? []) names(w, "word", `words "${w.on}"`);
for (const c of film.camera ?? []) names(c, "camera", `camera at ${c.at}`); order(film.camera ?? [], "camera");
for (const g of film.ground ?? []) names(g, "ground", `ground at ${g.at}`); order(film.ground ?? [], "ground");
if (bad.length) end("");
try {
  pagesOf(film);
  for (const w of film.words ?? []) wordBox(film, w.on, w.page ?? "main");
} catch (e) { end((e as Error).message); }

const Z = (f: number) => cameraAt(film, f).z, round = (q: number[]) => q.map(Math.round);
type Text = { say: string; in: number; out: number; box: number[]; size: number; set?: boolean; lens?: string };
const texts: Text[] = [], pen: number[][] = [];
try {
  // the word a lens is sent to: from when can it be read whole, till when, how large
  for (const L of film.lenses) {
    let lay = L.layer ?? lensAt(film, L.id, L.at)?.layer ?? "main";
    const goals = [L, ...(L.moves ?? [])].flatMap((q) => { lay = q.layer ?? lay; return q.on ? [{ on: q.on, at: q.at, layer: lay }] : []; });
    goals.forEach((g, i) => {
      const until = Math.min(goals[i + 1]?.at ?? film.frames, L.out ?? film.frames, film.frames), name = g.on.replace(/[#@][\d,-]+$/, "").replace(/^[^/]+\/(?=.)/, "");
      let a = -1, b = -1, A = -1, B = -1, at: number[] = [], size = 0, cut = "";
      for (let f = Math.max(0, g.at); f < until + 24 && f < film.frames; f++) {
        const l = lensAt(film, L.id, f), before = lensAt(film, L.id, f - 1); if (!l) break;
        const page = g.layer; if (l.layer !== page || l.next) continue;
        const z = Z(f), q = wordBox(film, g.on, page, f), grid = !!q.row.block.grid, w = [[q.x0, q.y0], [q.x1, q.y0], [q.x0, q.y1], [q.x1, q.y1]].map(([x, y]) => [(x! - l.px) * z, (y! - l.py) * z] as const);
        const whole = w.every(([x, y]) => inFlat(x, y, l, band(l) * 0.2));
        const c = before ? [(q.x - l.px) * z * l.m - (q.x - before.px) * z * before.m, (q.y - l.py) * z * l.m - (q.y - before.py) * z * before.m] : [0, 0], speed = Math.hypot(c[0]! + (before ? l.sx - before.sx : 0), c[1]! + (before ? l.sy - before.sy : 0));
        if (whole && speed < 14) { if (a < 0) a = f; b = f + 1; if (l.m * q.size * z >= size) { size = l.m * q.size * z; at = [l.sx + w[0]![0] * l.m, l.sy + w[0]![1] * l.m, l.sx + w[3]![0] * l.m, l.sy + w[3]![1] * l.m]; } if (grid) cut = "grid"; }
        else if (a >= 0) { if (b - a > B - A) { A = a; B = b; } a = -1; }
      }
      if (a >= 0 && b - a > B - A) { A = a; B = b; } a = A; b = B; // the longest look counts
      if (L.moves?.some((m) => m.how === "read" && ((m.on === g.on && m.at === g.at) || (g.at <= m.at && m.at - g.at < 9)))) return void note.push(`lens ${L.id} reads along "${name}" from ${g.at}: judge the pace on a sheet`);
      if (a < 0) return void bad.push(`lens ${L.id}: "${name}" is never whole in the flat middle (sent there at ${g.at}, next order at ${until}). Use strength: "fit", a wider lens, or more time`);
      if (cut !== "grid") texts.push({ say: name, in: a, out: b, box: round(at), size: Math.round(size), lens: L.id });
    });
  }
  // large text on the page itself
  for (const page of Object.keys(film.pages)) for (const r of pagesOf(film)[page]!) {
    if (r.block.set || r.block.grid || r.block.fill) continue;
    const phrase = (f: number) => { const c = cameraAt(film, f), at = rowAt(r, f); if (c.page !== page || !at.on || r.size * c.z < 44) return null; const x = (v: number) => 540 + (at.x + v - c.x) * c.z, y = (v: number) => 960 + (at.y + v - c.y) * c.z; const q = [x(r.words[0]!.x0), y(-r.cap), x(r.words[r.words.length - 1]!.x1), y(0)]; return q[2]! > 0 && q[0]! < 1080 && q[3]! > 0 && q[1]! < 1920 ? { q, s: r.size * c.z } : null; };
    let a = -1, last: ReturnType<typeof phrase> = null, most = 0, box: number[] = [];
    for (let f = 0; f <= film.frames; f++) {
      const p = f < film.frames ? phrase(f) : null;
      if (p) { if (a < 0) { a = f; most = Infinity; } const off = Math.max(0, 70 - p.q[0]!) + Math.max(0, p.q[2]! - 1010) + Math.max(0, 270 - p.q[1]!) + Math.max(0, p.q[3]! - 1300); if (off <= most) { most = off; box = p.q; last = p; } }
      else if (a >= 0) { texts.push({ say: r.text, in: a, out: f, box: round(box), size: Math.round(last!.s) }); a = -1; }
    }
  }
  for (let f = 0; f < film.frames; f++) {
    let v = 0, x = 0.5, firm = 0.5;
    for (const L of film.lenses) { const l = lensAt(film, L.id, f), q = f ? lensAt(film, L.id, f - 1) : null; if (!l || !q || l.w > 2400) continue; const d = Math.hypot(l.sx - q.sx, l.sy - q.sy); if (d > v) { v = d; x = Math.min(1, Math.max(0, l.sx / 1080)); firm = 1 - l.lift * 0.8; } if (d > 210 && d < 2000) note.push(`lens ${L.id} moves ${Math.round(d)} px from frame ${f - 1} to ${f}: too quick to follow`); }
    pen.push([+v.toFixed(1), +firm.toFixed(2), +x.toFixed(2)]);
  }
  const still = (L: LensSpec, f: number) => { const a = lensAt(film, L.id, f), b = lensAt(film, L.id, f - 1); return !a || !b || (Math.hypot(a.sx - b.sx, a.sy - b.sy) < 0.3 && Math.abs(a.w - b.w) < 0.4 && Math.abs(a.m / b.m - 1) < 0.001); };
  let run = 0; for (let f = 1; f < film.frames; f++) { run = film.lenses.every((L) => still(L, f)) && Math.abs(Z(f) - Z(f - 1)) < 1e-4 ? run + 1 : 0; if (run === 75) note.push(`no lens and no camera moves from ${f - 75} to ${f}`); }
} catch (e) { end((e as Error).message); }
texts.sort((a, b) => a.in - b.in);
console.log("frame  till  px    what can be read");
for (const t of texts) console.log(`${String(t.in).padStart(5)} ${String(t.out).padStart(5)} ${String(t.size).padStart(4)}   ${t.say}${t.lens ? `   (lens ${t.lens})` : ""}`);
for (const t of texts) {
  if (t.size < 44) bad.push(`"${t.say}" is ${t.size} px in the lens, needs 44; key words 110 and more`);
  if (t.out - t.in < 10 + 6 * t.say.split(" ").length && !(film.spoken as string[] | undefined)?.includes(t.say)) bad.push(`"${t.say}" can be read for ${t.out - t.in} frames (${t.in} to ${t.out}), needs ${10 + 6 * t.say.split(" ").length}`);
  else if ((film.spoken as string[] | undefined)?.includes(t.say) && t.out - t.in < 9) bad.push(`"${t.say}" is spoken, but stands only ${t.out - t.in} frames, needs 9`);
}
for (const f of [0, 1]) if (!film.lenses.some((L) => lensAt(film, L.id, f)) && f === 0) note.push("no lens in the first picture");
for (const s of film.sounds ?? []) if (typeof s.f !== "number" || typeof s.s !== "string") bad.push(`a sound needs f (frame) and s (name): ${JSON.stringify(s)}`);
const grounds: [string, number][] = [[papersAt(film, 0).paper, 0]];
for (const g of [...(film.ground ?? []).map((q) => q.at), ...(film.camera ?? []).filter((c) => c.through).map((c) => c.at)].sort((a, b) => a - b)) if (g > 0 && g - grounds[grounds.length - 1]![1] > 0) grounds.push([papersAt(film, Math.min(film.frames - 1, g + 12)).paper, g]);
const dir = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(dir, { recursive: true });
const spoken = new Set(film.spoken as string[] | undefined);
writeFileSync(path.join(dir, "film.json"), JSON.stringify({ frames: film.frames, rest_from: film.rest_from, grounds, texts: texts.map((t) => (spoken.has(t.say) ? { ...t, last: t.out - 9 } : t)), bed: film.bed ?? [], sounds: film.sounds ?? [], ...(film.fx_db !== undefined ? { fx_db: film.fx_db } : {}), ...(film.bed_db !== undefined ? { bed_db: film.bed_db } : {}), scratch: film.slide ?? -30, pen }, null, 0));
console.log(`wrote reels/${film.id}/film.json`);
end("");
