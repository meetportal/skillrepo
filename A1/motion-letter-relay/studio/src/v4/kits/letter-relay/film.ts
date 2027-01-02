import { clamp, Curve, CURVES, lin, mix, tint } from "./ease";
import { along, Face, lengths, Line, part, Pt, setText, alphabet } from "./letters";
import { between, even, matches, N, Stroke } from "./morph";
export type Ink = string;
export type Look = { ground: string; ink: string; accent: string; pale?: string; face?: Face; /** share of the size */ weight?: number };
export type Pose = {
  write?: string; draw?: Line[]; x?: number; y?: number; align?: "c" | "l" | "r";
  /** cap height in px (write) */ size?: number; /** scale (draw) */ s?: number; track?: number; face?: Face; weight?: number; rot?: number; ink?: Ink;
  /** letters by place, 0 first; they keep their place in the word */ only?: number[]; without?: number[];
  /** degrees to the right about the foot, for all or letter by letter */ lean?: number | number[]; /** px, letter by letter */ shift?: Pt[];
  /** very wide: the word fills this many px from middle of the first to middle of the last letter */ spread?: number;
};
export type Ride = { on: string; stroke?: number; from?: number; to?: number; up?: number };
export type Step = { at: number; len?: number; to?: Pose; ride?: Ride; curve?: Curve; lean?: number; arc?: number; leave?: Ink | { ink?: Ink; until?: number }; refuse?: number; each?: number; order?: number[]; via?: "dot" | "bar"; supple?: number; /** "letters": letter 0 becomes letter 0, and so on; or for each new stroke the old one */ match?: "letters" | number[] };
export type Show = { how?: "grow" | "middle" | "move"; from?: Pt; to?: Pt; len?: number; each?: number; order?: number[]; back?: number[]; curve?: Curve };
export type Form = { id: string; ink?: Ink; at: number; pose: Pose; enter?: Show; steps?: Step[]; exit?: Show & { at: number }; /** frame it is gone without a movement */ out?: number; /** false: no reading, not checked */ read?: boolean };
export type Cam = { at: number; len?: number; v: [number, number, number]; curve?: Curve };
export type Film = { id: string; frames: number; rest_from: number; look: Look; forms: Form[]; grounds?: { at: number; color: string; x: number; y: number; len?: number }[]; camera?: Cam[]; bed?: unknown[]; sounds?: { f: number; s: string; [k: string]: unknown }[]; fx_db?: number; bed_db?: number };

export const inkOf = (look: Look, i?: Ink): string => (i === undefined || i === "ink" ? look.ink : i === "accent" ? look.accent : i === "ground" ? look.ground : i === "pale" ? look.pale ?? tint(look.ground, look.ink, 0.2) : i);
export const WEIGHT = 0.13;
/** Width of a text in px at a size, ink edge to ink edge. */
export const widthOf = (text: string, size: number, look: Partial<Look> = {}, track = 0) => (setText(text, look.face ?? "round", track).width / 100) * size + size * (look.weight ?? WEIGHT);
/** The size at which a text is `width` px wide. */
export const fit = (text: string, width: number, look: Partial<Look> = {}, track = 0) => Math.floor(width / widthOf(text, 1, look, track));
/** Every stroke of a pose, in px, where it stands. */
export const strokesOf = (look: Look, p: Pose, ink?: Ink): Stroke[] => {
  const x0 = p.x ?? 540, y0 = p.y ?? 960, color = inkOf(look, p.ink ?? ink), face = p.face ?? look.face ?? "round", out: { p: Pt[]; ring?: boolean; letter: number }[] = [];
  const size = p.size ?? 400, w = p.weight ?? size * (look.weight ?? WEIGHT), al = p.align ?? "c";
  if (p.write !== undefined) {
    const k = size / 100, set = setText(p.write, face, p.track ?? 0), n = p.write.length; let at = set.at.map((q) => q * k), width = set.width * k;
    if (p.spread !== undefined && n > 1) { const mid = [...p.write].map((c, i) => { const xs = (alphabet(face)[c] ?? []).flatMap((l) => l.p.map((q) => q[0])); return xs.length ? ((Math.min(...xs) + Math.max(...xs)) / 2) * k : 0 * i; }); at = at.map((_, i) => (p.spread! * i) / (n - 1) - mid[i]!); width = p.spread; }
    const left = al === "l" ? x0 + w / 2 : al === "r" ? x0 - width - w / 2 : x0 - width / 2;
    [...p.write].forEach((c, i) => {
      if (c === " " || (p.only && !p.only.includes(i)) || p.without?.includes(i)) return;
      const lean = Math.tan(((Array.isArray(p.lean) ? p.lean[i] ?? 0 : p.lean ?? 0) * Math.PI) / 180), [dx, dy] = p.shift?.[i] ?? [0, 0];
      for (const g of alphabet(face)[c]!) out.push({ ring: g.ring, letter: i, p: g.p.map(([x, y]): Pt => [left + at[i]! + (x - y * lean) * k + dx, y0 + y * k + dy]) });
    });
  } else for (const [i, g] of (p.draw ?? []).entries()) { const lean = Math.tan(((typeof p.lean === "number" ? p.lean : 0) * Math.PI) / 180), s = p.s ?? 1; out.push({ ring: g.ring, letter: i, p: g.p.map(([x, y]): Pt => [x0 + (x - y * lean) * s, y0 + y * s]) }); }
  const r = ((p.rot ?? 0) * Math.PI) / 180;
  const cx = p.write !== undefined ? x0 : x0, cy = p.write !== undefined ? y0 - size / 2 : y0;
  return out.map((o) => { const { x, y } = even(r ? o.p.map(([a, b]): Pt => [cx + (a - cx) * Math.cos(r) - (b - cy) * Math.sin(r), cy + (a - cx) * Math.sin(r) + (b - cy) * Math.cos(r)]) : o.p); return { x, y, ring: !!o.ring, w: p.draw ? p.weight ?? 50 : o.p.length < 3 && Math.hypot(o.p[1]![0] - o.p[0]![0], o.p[1]![1] - o.p[0]![1]) < 1e-3 ? w * 1.16 : w, letter: o.letter, ink: color }; });
};
const middle = (q: Stroke[]): Pt => { const xs = q.flatMap((s) => [Math.min(...s.x), Math.max(...s.x)]), ys = q.flatMap((s) => [Math.min(...s.y), Math.max(...s.y)]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
export const moved = (q: Stroke[], dx: number, dy: number): Stroke[] => (dx || dy ? q.map((s) => ({ ...s, x: s.x.map((v) => v + dx), y: s.y.map((v) => v + dy) })) : q);
type Ready = { at: number; end: number; len: number; step: Step; a: Stroke[]; b: Stroke[]; m: ReturnType<typeof matches>; back: boolean };
const store = new WeakMap<Film, Map<string, { first: Stroke[]; steps: Ready[] }>>();
export const ready = (film: Film, id: string): { first: Stroke[]; steps: Ready[] } => {
  let map = store.get(film); if (!map) store.set(film, (map = new Map())); const have = map.get(id); if (have) return have;
  const form = film.forms.find((q) => q.id === id); if (!form) throw new Error(`there is no form "${id}"`);
  const first = strokesOf(film.look, form.pose, form.ink), steps: Ready[] = []; let now = first, pose = form.pose, alike = false;
  const push = (step: Step, a: Stroke[], b: Stroke[]) => { const len = step.len ?? 16, m = matches(a, b, step.match ?? (alike && a.length === b.length ? "same" : undefined)); steps.push({ at: step.at, len, end: step.at + len + (step.each ?? 0) * Math.max(0, m.length - 1), step, a, b, m, back: step.refuse !== undefined }); };
  for (const s of form.steps ?? []) {
    let b = now;
    alike = false; if (s.to) { const old = pose; pose = { ...(s.to.write === undefined && s.to.draw === undefined ? pose : {}), ...s.to, x: s.to.x ?? pose.x, y: s.to.y ?? pose.y, size: s.to.size ?? pose.size, ...(s.to.write === undefined && s.to.draw === undefined ? {} : { weight: s.to.weight ?? (s.to.write !== undefined && pose.write !== undefined ? pose.weight : s.to.weight) }) }; b = strokesOf(film.look, pose, form.ink); alike = old.write !== undefined && old.write === pose.write && String(old.only) === String(pose.only) && String(old.without) === String(pose.without); }
    if (s.ride) { const q = rail(film, s, s.ride, 1), c = middle(now); b = moved(now, q[0] - c[0], q[1] - c[1]); }
    if (s.via && !s.ride) {
      const [ax, ay] = middle(now), [bx, by] = middle(b), len = s.len ?? 18, one = Math.round(len * 0.42), w = b[0]!.w, far = Math.hypot(bx - ax, by - ay), u = far > 1 ? [(bx - ax) / far, (by - ay) / far] : [1, 0], l = s.via === "bar" ? w * 2.2 : 0, mx = mix(ax, bx, 0.45), my = mix(ay, by, 0.45) - (s.arc ?? 0);
      const small = strokesOf(film.look, { draw: [{ p: [[mx - u[0]! * l / 2, my - u[1]! * l / 2], [mx + u[0]! * l / 2, my + u[1]! * l / 2]] }], x: 0, y: 0, weight: w }, pose.ink ?? form.ink);
      push({ at: s.at, len: one, leave: s.leave, curve: "fall", lean: s.lean }, now, small); push({ ...s, at: s.at + one, len: len - one, arc: 0, leave: undefined, lean: 0, curve: s.curve ?? "land" }, small, b);
    } else push(s, now, b);
    if (s.refuse === undefined) now = b;
  }
  const r = { first, steps }; map.set(id, r); return r;
};
const rail = (film: Film, s: Step, ride: Ride, t: number): Pt => {
  const other = formAt(film, film.forms.find((q) => q.id === ride.on)!, s.at + (s.len ?? 16) * t), o = other[ride.stroke ?? 0]; if (!o) return [540, 960];
  const u = clamp(mix(ride.from ?? 0, ride.to ?? 1, t)) * N, i = Math.min(N - 1, Math.floor(u)), a = Math.max(0, i - 2), b = Math.min(N, i + 3), h = Math.atan2(o.y[b]! - o.y[a]!, o.x[b]! - o.x[a]!), up = ride.up ?? 0;
  return [mix(o.x[i]!, o.x[i + 1]!, u - i) + Math.sin(h) * up, mix(o.y[i]!, o.y[i + 1]!, u - i) - Math.cos(h) * up];
};
const places = (n: number, order?: number[]) => { const r = Array.from({ length: n }, (_, i) => i); if (!order) return r; const o = [...order, ...r.filter((i) => !order.includes(i))]; return r.map((i) => o.indexOf(i)); };
const show = (q: Stroke[], e: Show, f: number, at: number, out: boolean): Stroke[] => {
  const pl = places(q.length, e.order), len = e.len ?? 10, c = CURVES[e.curve ?? (out ? "fall" : e.how === "move" ? "land" : "soft")];
  return q.flatMap((s, i) => {
    const t0 = at + pl[i]! * (e.each ?? 0), raw = lin(f, t0, t0 + len); if (!out && f < t0) return []; if (out && raw >= 1) return [];
    let t = c(f, t0, len); if (out) t = 1 - t;
    if (e.how === "move") { const [dx, dy] = (out ? e.to : e.from) ?? [0, out ? 1600 : -1600]; return moved([s], dx * (1 - t), dy * (1 - t)); }
    t = clamp(t); const back = e.back?.includes(i), [a, b] = e.how === "middle" ? [0.5 - t / 2, 0.5 + t / 2] : back ? [1 - t, 1] : [0, t];
    if (a === 0 && b === 1) return [s];
    const pts: Pt[] = Array.from({ length: N + 1 }, (_, k) => [s.x[k]!, s.y[k]!]), cut = even(part(pts, a, b)), frames = out ? t0 + len - f : f - t0 + 1;
    return [{ ...s, ...cut, ring: false, w: s.w * clamp(frames / 3, 0.25, 1) }];
  });
};
/** The strokes of a form at a frame, without copies it has left. */
export const formAt = (film: Film, form: Form, f: number): Stroke[] => {
  if (f < form.at || f >= (form.out ?? 1e9) || (form.exit && f >= form.exit.at + (form.exit.len ?? 10) + (form.exit.each ?? 0) * 99)) return [];
  const r = ready(film, form.id); let q = r.first, k = -1; r.steps.forEach((s, i) => { if (f >= s.at) k = i; });
  if (k >= 0) {
    const s = r.steps[k]!, st = s.step; 
    if (f >= s.end) q = s.back ? s.a : s.b;
    else if (st.ride) { const t = CURVES[st.curve ?? "hand"](f, s.at, s.len), p = rail(film, { ...st, at: f, len: 0 }, { ...st.ride, from: mix(st.ride.from ?? 0, st.ride.to ?? 1, t), to: mix(st.ride.from ?? 0, st.ride.to ?? 1, t) }, 1), c = middle(s.a); q = moved(s.a, p[0] - c[0], p[1] - c[1]); }
    else {
      const pl = places(s.m.length, st.order), c = CURVES[st.curve ?? "glide"];
      q = s.m.map((m, i) => {
        const at = s.at + pl[i]! * (st.each ?? 0), raw = lin(f, at, at + s.len); let t = c(f, at, s.len);
        if (s.back) { const max = st.refuse!, n = s.len; t = raw < 0.34 ? max * CURVES.glide(f, at, n * 0.34) : raw < 0.56 ? max * (1 - 0.03 * Math.sin((raw - 0.34) * 60)) : max * (1 - CURVES.land(f, at + n * 0.56, n * 0.44)); }
        let g = between(m, t, st.supple ?? 1); const hump = Math.sin(Math.PI * clamp(raw)); if (t > 0 && m.a.ink !== m.b.ink) g = { ...g, ink: tint(m.a.ink, m.b.ink, clamp(t)) };
        if (st.arc) g = { ...g, y: g.y.map((v) => v - st.arc! * hump) };
        return { g, raw };
      }).map(({ g, raw }, _, all) => {
        // the lean: it bends towards where it goes, before it has left, and stands up as it arrives; all strokes about one foot
        if (!st.lean) return g; const foot = Math.max(...all.map((o) => Math.max(...o.g.y))), k2 = Math.tan((st.lean * Math.PI) / 180) * Math.sin(Math.PI * Math.pow(clamp(raw), 0.7));
        return { ...g, x: g.x.map((v, j) => v + (foot - g.y[j]!) * k2) };
      });
    }
  }
  if (form.enter) q = f < form.at + (form.enter.len ?? 10) + (form.enter.each ?? 0) * q.length ? show(q, form.enter, f, form.at, false) : q;
  if (form.exit && f >= form.exit.at) q = show(q, form.exit, f, form.exit.at, true);
  return q;
};
/** Copies a form has left standing. */
export const leftAt = (film: Film, form: Form, f: number): Stroke[] => ready(film, form.id).steps.flatMap((s) => { const l = s.step.leave; if (!l || f < s.at) return []; const o = typeof l === "string" ? { ink: l } : l; if (f >= (o.until ?? form.out ?? 1e9)) return []; return s.a.map((q) => (o.ink ? { ...q, ink: inkOf(film.look, o.ink) } : q)); });
/** One stroke walks through a word, letter by letter. `leave` lets each letter stand when it goes on. */
export const relay = (o: { id: string; word: string; at: number; beat?: number; /** rest of single letters: frames added after letter i */ wait?: Record<number, number>; len?: number; lean?: number; arc?: number; leave?: Step["leave"]; ink?: Ink; enter?: Show; curve?: Curve; via?: Step["via"]; /** letters all in one place instead of side by side */ stay?: boolean } & Pose): Form => {
  const { id, word, at, beat = 15, wait = {}, len = 9, lean = 10, arc = 0, leave, ink, enter, curve = "land", via, stay, ...p } = o, steps: Step[] = []; let t = at;
  const pose = (i: number): Pose => (stay ? { ...p, write: word[i]! } : { ...p, write: word, only: [i] });
  for (let i = 1; i < word.length; i++) { t += beat + (wait[i - 1] ?? 0); if (word[i] === " ") { t -= beat; continue; } steps.push({ at: t, len, lean, arc, leave, curve, via, to: pose(i) }); }
  return { id, ink, at, enter, pose: pose(0), steps };
};
/** When each letter of a `relay` stands: the frame its stroke has arrived. */
export const arrivals = (form: Form) => [form.at + (form.enter?.len ?? 0), ...(form.steps ?? []).map((s) => s.at + (s.len ?? 16))];
export const view = (film: Film, f: number): [number, number, number] => {
  const keys = film.camera ?? []; let v: [number, number, number] = keys[0]?.v ?? [540, 960, 1];
  for (const k of keys.slice(1)) { if (f < k.at) break; const t = CURVES[k.curve ?? "hand"](f, k.at, k.len ?? 24), z = Math.exp(mix(Math.log(v[2]), Math.log(k.v[2]), t)), q = Math.abs(k.v[2] - v[2]) < 1e-3 ? t : (1 / z - 1 / v[2]) / (1 / k.v[2] - 1 / v[2]); v = [mix(v[0], k.v[0], q), mix(v[1], k.v[1], q), z]; }
  return v;
};
export const allAt = (film: Film, f: number) => film.forms.flatMap((m) => [...leftAt(film, m, f), ...formAt(film, m, f)].map((s) => ({ form: m.id, s })));
export const box = (q: Stroke[]): [number, number, number, number] => q.reduce((b, s) => [Math.min(b[0], Math.min(...s.x) - s.w / 2), Math.min(b[1], Math.min(...s.y) - s.w / 2), Math.max(b[2], Math.max(...s.x) + s.w / 2), Math.max(b[3], Math.max(...s.y) + s.w / 2)], [1e9, 1e9, -1e9, -1e9] as [number, number, number, number]);
export { lengths };
