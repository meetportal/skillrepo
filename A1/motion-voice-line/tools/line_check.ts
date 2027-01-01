// bun ../tools/line_check.ts src/v4/reel<NN>/film.ts      from studio/. Checks the line, the voice in it and the words on it; writes reels/<id>/film.json for the other tools.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Film, blockOf, byeOf, colorOf, gapsOf, groundAt, hear, lineAt, lineOf, ready, alongAt, stateOf, whoOf, wholeAt, yAt } from "../studio/src/v4/kits/voice-line/index";

const file = process.argv[2];
if (!file) { console.error("usage: bun ../tools/line_check.ts src/v4/reel<NN>/film.ts"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, look = film.look, fault: string[] = [], note: string[] = [];
const HOWS = ["bars", "rise", "inline", "ride", "along", "spoken", "cut"], SAY = "say x y size align lead in out how line len bye byeLen color wght track font pairs starts calm u run off moves set keep last on over also hop under".split(" ");
const show = (l: number[]) => { const r: string[] = []; let a = l[0]!, b = a; for (const f of [...l.slice(1), NaN]) { if (f === b + 1) { b = f; continue; } r.push(a === b ? `${a}` : `${a} to ${b}`); a = b = f; } return r.join(", "); };
const lum = (c: string) => { const v = [1, 3, 5].map((i) => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const names = Object.keys(film.lines);
try {
  ready(film);
  // 1. every name and value
  for (const s of film.says) {
    for (const k of Object.keys(s)) if (!SAY.includes(k)) fault.push(`"${s.say}": there is no value "${k}"; there are ${SAY.join(" ")}`);
    if (s.how && !HOWS.includes(s.how)) fault.push(`"${s.say}": there is no how "${s.how}"; there are ${HOWS.join(", ")}`);
    whoOf(film, lineOf(film, s)); blockOf(film, s, s.in);
    if (!(s.out > s.in)) fault.push(`"${s.say}": out ${s.out} must be later than in ${s.in}`);
    if (s.out > film.frames) fault.push(`"${s.say}": out ${s.out} lies behind the last frame ${film.frames}`);
    const words = blockOf(film, s, s.in).words; if (s.starts && s.starts.length !== words) fault.push(`"${s.say}" has ${words} words and ${s.starts.length} starts`);
  }
  for (const n of names) film.lines[n]!.keys.forEach((k, i, all) => { if (i && k.at < all[i - 1]!.at) fault.push(`line ${n}: key at ${k.at} stands behind the one at ${all[i - 1]!.at}; write them in order`); });
  if (film.voice && film.voice.frames < film.rest_from - 30) note.push(`voice.json ends at ${film.voice.frames}, the film at ${film.frames}`);
  for (const n of names) if (film.voice && !film.voice.tracks[whoOf(film, n)]) { const m = `line ${n} listens to speaker "${whoOf(film, n)}", voice.json has ${Object.keys(film.voice.tracks).join(", ")}`; film.voice.words.length ? fault.push(m) : note.push(`${m}: run flow_sound.py, then voice_data.py --mix with one file for each speaker, then this again`); }
  // 2. the line: no jumps, alive while its speaker speaks
  for (const n of names) {
    const cuts = film.lines[n]!.keys.filter((k) => k.curve === "cut").map((k) => k.at), jump: number[] = [], dead: number[] = [], hard: number[] = [];
    for (let f = 1; f < film.frames; f++) {
      const a = lineAt(film, n, f - 1), b = lineAt(film, n, f);
      if (a.op > 0.02 && b.op > 0.02 && !cuts.some((c) => Math.abs(c - f) <= 1)) {
        const on = b.pts.filter((p) => p.bx > 0 && p.bx < 1080 && p.by > 0 && p.by < 1920), base = Math.max(0, ...b.pts.map((p, i) => (p.bx > 0 && p.bx < 1080 ? Math.hypot(p.by - a.pts[i]!.by, 0) : 0)));
        if (on.length && base > 150) jump.push(f);
        if (b.bars < 0.5 && Math.max(0, ...b.pts.map((p, i) => Math.abs(p.push - a.pts[i]!.push))) > 95) hard.push(f);
      }
      const inWord = film.says.some((s) => lineOf(film, s) === n && s.how === "bars" && f >= s.in && f < s.in + 40);
      if (b.op > 0.5 && !inWord && hear(film.voice, whoOf(film, n), "loud", f) > 0.35 && Math.max(b.amp, b.swell) < 8 && !names.some((m) => m !== n && whoOf(film, m) === whoOf(film, n) && lineAt(film, m, f).op > 0.5 && lineAt(film, m, f).amp > 8)) dead.push(f);
    }
    if (jump.length) fault.push(`line ${n} jumps at ${show(jump)}: more than 150 px in a frame; give the key a longer len, or curve: "cut" if it is meant`);
    if (hard.length) fault.push(`line ${n} flickers at ${show(hard)}: the wave moves more than 95 px in a frame; less amp, or wave 1.5`);
    if (dead.length > 12) note.push(`line ${n} lies still while ${whoOf(film, n)} speaks: ${show(dead)}. Right only if that is the point`);
  }
  const still = (f: number) => names.every((n) => { const a = lineAt(film, n, f - 1), b = lineAt(film, n, f); return b.op < 0.02 || b.pts.every((p, i) => Math.hypot(p.x - a.pts[i]!.x, p.y - a.pts[i]!.y) < 0.4) && a.from === b.from && a.to === b.to && a.color === b.color; });
  if (Array.from({ length: 19 }, (_, i) => film.frames - 19 + i).every(still)) note.push("no line moves in the last 20 frames: a small ripple that ends 4 to 10 frames before the end keeps the picture alive (flow_check refuses frozen frames, unless something of your own moves)");
  // 3. words: readable, not cut by a line, on their word of the voice
  const texts: Record<string, unknown>[] = [], bare = (q: string) => q.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");
  for (const s of film.says) {
    const whole = wholeAt(s), gone = s.out - byeOf(s), hit: number[] = [], b0 = blockOf(film, s, Math.min(whole, film.frames - 1)), step = 2; let worst = 99;
    for (let f = Math.max(whole, s.calm ? s.calm[0] + s.calm[1] : 0); f < gone; f += step) {
      const b = blockOf(film, s, f), [x0, y0, x1, y1] = b.box;
      if (s.how !== "along" && !s.over && !s.set) for (const n of names) {
        if (s.under?.line === n) continue;   // cut by this edge on purpose
        const l = lineAt(film, n, f); if (l.op < 0.05 || l.to <= l.from || (l.up > 1 || l.down > 1)) continue;
        const gaps = gapsOf(film, n, f), t = l.w / 2 + (l.form.floor < 0.5 ? 16 : 3);
        if (l.pts.some((p) => { const tall = p.h * l.amp * 1.5, way = film.lines[n]!.grow ?? "both", h = l.bars > 0.5 ? (way === "both" ? tall / 2 : way === "up" ? 0 : tall) : l.swell * p.h, up = l.bars > 0.5 ? (way === "both" ? tall / 2 : way === "up" ? tall : 0) : l.swell * p.h; return p.s >= l.from * l.length - 1 && p.s <= l.to * l.length + 1 && p.x > x0 && p.x < x1 && p.y + h + t > y0 && p.y - up - t < y1 && !gaps.some(([a, c, d, e]) => p.x > a && p.x < c && p.y > d && p.y < e) && b.glyphs.some((g) => { const k = b.size / g.adv > 0 ? b.size / b.lines[0]!.size : 1; return p.x > g.gx + (g.x0 - g.x) * k - 2 && p.x < g.gx + (g.x1 - g.x) * k + 2 && p.y + h + t > g.gy + g.y0 * k && p.y - up - t < g.gy + g.y1 * k; }); })) { hit.push(f); break; }
      }
      const mid = (x0 + x1) / 2, my = (y0 + y1) / 2; let back = groundAt(film, f);
      for (const n of names) { const l = lineAt(film, n, f); if (l.op > 0.5 && l.up + l.down > 20) { const y = yAt(l, mid); if (my > y - l.up && my < y + l.down) back = l.color; } if (l.field && l.fieldOp > 0.5 && !l.form.closed && my > yAt(l, mid)) back = l.field; }
      if (s.under) { const edge = lineAt(film, s.under.line, f), ys = edge.pts.filter((p) => p.x > x0 && p.x < x1).map((p) => p.y); if (ys.some((y) => y > y0)) worst = Math.min(worst, ratio(b.color, groundAt(film, f))); if (ys.some((y) => y < y1)) worst = Math.min(worst, ratio(colorOf(look, s.under.color), edge.field ?? groundAt(film, f))); continue; }
      worst = Math.min(worst, ratio(b.color, s.on ? colorOf(look, s.on) : back));
    }
    if (hit.length > 2) fault.push(`a line runs through "${s.say.replace(/\n/g, " ")}" at ${show(hit.flatMap((f) => [f, f + 1]))}; move one of them, less amp, or over: true if it is meant`);
    if (!s.set && worst < 4.5) fault.push(`"${s.say}" has a contrast of ${worst.toFixed(1)}, needs 4.5`);
    if (film.voice?.words.length && !s.set) { const first = bare(s.say.split(/\s+/)[0]!), w = film.voice.words.filter((q) => bare(q.t) === first).sort((p, q) => Math.abs(p.f - s.in) - Math.abs(q.f - s.in))[0]; if (w && Math.abs(w.f - s.in) > 4 && Math.abs(w.f - s.in) < 40 && !s.starts) note.push(`"${s.say.replace(/\n/g, " ")}" comes at ${s.in}, its first word is said at ${w.f}`); }
    const boxOf = (f: number) => { const b = blockOf(film, s, f); if (s.how !== "along") return b.box.map(Math.round); const p = alongAt(film, s, f, b).filter((q) => q !== null), h = b.size * 0.5; return p.length < b.glyphs.length ? [-999, 0, 999, 0] : [Math.min(...p.map((q) => q.x)) - h, Math.min(...p.map((q) => q.y)) - h * 1.4, Math.max(...p.map((q) => q.x)) + h, Math.max(...p.map((q) => q.y)) + h * 0.4].map(Math.round); };
    const box = boxOf(s.last !== undefined ? Math.min(gone - 1, s.last + 10) : whole), end = boxOf(Math.max(whole, gone - 1)), out = (q: number[]) => q[0]! < 70 || q[2]! > 1010 || q[1]! < 270 || q[3]! > 1300;
    texts.push({ say: s.say.replace(/\n/g, " "), in: Math.min(whole, s.in + (s.starts ? 0 : 6)), out: Math.max(gone, s.in + 1), box: !out(box) && out(end) ? end : box, size: Math.round(Math.min(...[b0.size, blockOf(film, s, gone - 1).size])), ...(s.set ? { set: true } : {}), ...(s.last !== undefined ? { last: s.last } : s.starts ? { last: Math.max(...s.starts) } : {}) });
  }
  for (const s of film.sounds) if (s.f < 0 || s.f >= film.frames) fault.push(`sound ${s.s} at ${s.f} lies outside the film`);
  for (const s of film.says) if (s.how === "bars" && !film.voice?.words.length && !film.sounds.some((q) => Math.abs(q.f - s.in) <= 4)) note.push(`the bars of "${s.say}" at ${s.in} have no sound`);
  for (let f = 0; f < film.frames; f++) for (const n of names) stateOf(film, n, f);
  texts.sort((a, b) => (a.in as number) - (b.in as number));
  const out = path.resolve(import.meta.dir, "../reels", film.id); mkdirSync(out, { recursive: true });
  const { id, frames, rest_from, bed, sounds } = film;
  // grounds: also a line that floods the frame
  const grounds = (film.grounds ?? [[look.ground, 0]]).map(([c, f]) => [colorOf(look, c), f]);
  writeFileSync(path.join(out, "film.json"), JSON.stringify({ id, frames, rest_from, grounds, texts: texts.filter((t) => !t.set), bed, sounds, ...("fx_db" in film ? { fx_db: film.fx_db } : {}), ...("bed_db" in film ? { bed_db: film.bed_db } : {}) }, null, 1));
  console.log("when each word stands:");
  for (const t of texts) console.log(`  ${String(t.in).padStart(4)} to ${String(t.out).padStart(4)}  ${t.size} px  ${t.say}${t.set ? "  (set)" : ""}`);
} catch (e) { fault.push((e as Error).message); }
console.log([...new Set([...note.map((q) => "NOTE " + q), ...fault.map((q) => "FAULT " + q)])].join("\n") || "clean");
process.exit(fault.length ? 1 : 0);
