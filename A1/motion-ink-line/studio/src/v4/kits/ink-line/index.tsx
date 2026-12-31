import { CSSProperties, FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { chance, clamp, tint } from "./ease";
import { Film, Look, moved, Seen, seen, view } from "./film";

export * from "./curve"; export * from "./ease"; export * from "./film"; export * from "./hands"; export * from "./pen"; export * from "./shapes"; export * from "./meander";

const TONES = 14;
export const inkOf = (look: Look, ink = "ink"): [string, string] => {
  if (ink === "ink") return [look.ink, look.dry];
  if (ink === "second") { if (!look.second) throw new Error('ink "second" needs look.second'); return [look.second, look.secondDry ?? look.second]; }
  if (ink === "paper") return [look.paper, look.paper];
  // "#1E0A33/#7559A3": wet and dry of one mark, for forms that shall lie back behind the writing
  if (/^#[0-9a-f]{6}\/#[0-9a-f]{6}$/i.test(ink)) return ink.split("/") as [string, string];
  if (!/^#[0-9a-f]{6}$/i.test(ink)) throw new Error(`ink "${ink}" is neither "ink", "second", "paper" nor a colour like #3B1D14`);
  return [ink, tint(ink, look.paper, 0.28)];
};
/** Draws one line with its width, its tones and its dry places. */
export const paint = (c: CanvasRenderingContext2D, v: Seen, wet: string, dry: string, paper: string, drying = 40, fresh = true) => {
  const light = (c0: string) => parseInt(c0.slice(1, 3), 16) + 2 * parseInt(c0.slice(3, 5), 16) + parseInt(c0.slice(5, 7), 16), shine = light(paper) > light(wet) ? tint(wet, paper, 0.55) : tint(wet, "#ffffff", 0.6);
  const i0 = Math.ceil(v.from), i1 = Math.floor(v.to), pts: number[] = [];
  const at = (q: number) => { const i = Math.floor(q), u = q - i, j = Math.min(i + 1, v.x.length - 1), g = v.up[j] ? 0 : u; return { x: v.x[i]! + (v.x[j]! - v.x[i]!) * g, y: v.y[i]! + (v.y[j]! - v.y[i]!) * g, w: v.w[i]! + (v.w[j]! - v.w[i]!) * g, h: v.h[i]!, i }; };
  if (v.from < i0) pts.push(v.from); for (let i = i0; i <= i1; i++) pts.push(i); if (v.to > i1) pts.push(v.to);
  if (!pts.length) return;
  const P = pts.map(at), tone = P.map((p) => { const a = Math.max(0, v.age[p.i]!); return Math.round(clamp(Math.exp(-Math.pow(a / (drying * 0.55), 1.3)) + 0.42 * Math.pow(v.slow[p.i]!, 1.5)) * TONES); });
  const jump = (k: number) => k > 0 && v.up[P[k]!.i]! && P[k]!.i !== P[k - 1]!.i;
  const ribbon = (a: number, b: number, grow: number) => {
    c.beginPath();
    for (let k = a; k <= b; k++) { const p = P[k]!, r = Math.max(0.3, p.w / 2 + grow), x = p.x - Math.sin(p.h) * r, y = p.y + Math.cos(p.h) * r; if (k === a) c.moveTo(x, y); else c.lineTo(x, y); }
    for (let k = b; k >= a; k--) { const p = P[k]!, r = Math.max(0.3, p.w / 2 + grow); c.lineTo(p.x + Math.sin(p.h) * r, p.y - Math.cos(p.h) * r); }
    c.closePath(); c.fill();
    c.beginPath();
    let last = -99;
    for (let k = a; k <= b; k++) { const p = P[k]!, q = P[k - 1], turn = q ? Math.abs(Math.sin((p.h - q.h) / 2)) : 1; if (k === a || k === b || turn > 0.05 || k - last > 12) { const r = Math.max(0.3, p.w / 2 + grow); c.moveTo(p.x + r, p.y); c.arc(p.x, p.y, r, 0, 7); last = k; } }
    c.fill();
  };
  // twice: a darker rim, as ink leaves it when it dries, then the tone itself
  for (const pass of [0, 1]) for (let a = 0; a < P.length; ) {
    let b = a; while (b + 1 < P.length && tone[b + 1] === tone[a] && !jump(b + 1)) b++;
    const k = tone[a]! / TONES, over = b + 1 < P.length && !jump(b + 1) ? 1 : 0;
    c.fillStyle = pass ? tint(dry, wet, k) : tint(dry, wet, clamp(k + 0.32)); ribbon(a, b + over, pass ? -Math.min(1.3, P[a]!.w * 0.06) : 0);
    a = b + 1;
  }
  // dry brush: hairs that carry no ink leave the paper free
  c.strokeStyle = paper; c.lineCap = "round";
  for (let a = 0; a < P.length; ) {
    let b = a; while (b + 1 < P.length && !jump(b + 1)) b++;
    const wide = Math.max(...P.slice(a, b + 1).map((p) => p.w)), n = Math.max(3, Math.round(wide / 2.8));
    if (P.slice(a, b + 1).some((p) => v.dry[p.i]! > 0.08)) for (let j = 0; j < n; j++) {
      const lane = (j + 0.5) / n - 0.5 + (chance(j, 5) - 0.5) / n; let on = false; c.beginPath(); c.lineWidth = Math.max(0.8, (wide / n) * (0.3 + 0.55 * chance(j, 9)));
      for (let k = a; k <= b; k++) { const p = P[k]!, s = p.i / 34, q = Math.floor(s), u = s - q, e = u * u * (3 - 2 * u), z = chance(q + j * 61, 3) * (1 - e) + chance(q + 1 + j * 61, 3) * e, open = z < v.dry[p.i]! * (0.75 + 0.6 * Math.abs(lane)); if (open) { const x = p.x - Math.sin(p.h) * lane * p.w, y = p.y + Math.cos(p.h) * lane * p.w; if (on) c.lineTo(x, y); else c.moveTo(x, y); } on = open; }
      c.stroke();
    }
    a = b + 1;
  }
  // light on wet ink, gone after a third of a second
  if (fresh) for (let k = 1; k < P.length; k++) { const p = P[k]!, q = P[k - 1]!, age = v.age[p.i]!; if (age < 10 && p.w > 7 && !jump(k)) { const r = p.w * 0.2, g = p.h; c.strokeStyle = shine; c.globalAlpha = 0.5 * (1 - age / 10) * clamp((p.w - 7) / 9); c.lineWidth = p.w * 0.11; c.beginPath(); c.moveTo(q.x + Math.sin(g) * r, q.y - Math.cos(g) * r); c.lineTo(p.x + Math.sin(g) * r, p.y - Math.cos(g) * r); c.stroke(); } }
  c.globalAlpha = 1;
};
/** All marks of a film, or some of them, on a transparent ground. */
export const Ink: FC<{ film: Film; f: number; only?: string[]; without?: string[]; style?: CSSProperties }> = ({ film, f, only, without, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!, Q = 2, [cx, cy, z] = view(film, f);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080 * Q, 1920 * Q);
    for (const m of film.marks) {
      if ((only && !only.includes(m.id)) || without?.includes(m.id)) continue;
      const v = seen(film, m.id, f); if (!v) continue;
      const p = moved(film, m, f), [wet, dry] = inkOf(film.look, m.ink);
      c.setTransform(Q * z, 0, 0, Q * z, Q * (540 - cx * z), Q * (960 - cy * z)); c.translate(p.x, p.y); c.rotate((p.rot * Math.PI) / 180); c.scale(p.s, p.s); c.translate(-p.ox, -p.oy);
      if (m.cover) { c.fillStyle = film.look.paper; c.beginPath(); for (let i = Math.ceil(v.from); i <= Math.floor(v.to); i++) if (i === Math.ceil(v.from) || v.up[i]) c.moveTo(v.x[i]!, v.y[i]!); else c.lineTo(v.x[i]!, v.y[i]!); c.fill(); }
      paint(c, v, wet, dry, film.look.paper, film.look.drying ?? 40, m.wet !== false);
    }
  });
  return <canvas ref={ref} width={2160} height={3840} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, ...style }} />;
};
export const InkFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => <AbsoluteFill style={{ background: film.look.paper }}><Ink film={film} f={f} />{children}</AbsoluteFill>;
