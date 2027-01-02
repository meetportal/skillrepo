import { FC, ReactNode, useId } from "react";
import { AbsoluteFill } from "remotion";
import { clamp, CURVES, hand, lin, mix, tint } from "./ease";
import { Film, insideOf, P2, profileOf, shapeOf, Vessel, Word } from "./film";
import { Piece, poseOf, surfaceY, Tide, tideOf, Water } from "./sim";
export * from "./ease";
export * from "./film";
export * from "./sim";
export * from "./type";

const n1 = (v: number) => v.toFixed(1);
const join = (q: P2[]) => q.map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L");
/** a name of look, or hex */
export const colorOf = (film: Film, c: string | undefined, other: string) => { const k = film.look[c ?? ""]; return !c ? other : c.startsWith("#") ? c : typeof k === "string" ? k : other; };
export const groundAt = (film: Film, f: number) => { let g = film.look.ground; film.grounds?.forEach(([c, at, len], i) => { const to = colorOf(film, c, g); g = i === 0 && at <= 0 ? to : f < at ? g : len === undefined || len <= 1 ? to : tint(g, to, hand(f, at, len)); }); return g; };
export const lensAt = (film: Film, f: number): [number, number, number] => {
  let v: [number, number, number] = [540, 820, 1];
  film.lens?.forEach((k, i) => { if (f < k.at) return; const u = i === 0 && k.at <= 0 && !k.len ? 1 : CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 24); v = zoomTo(v, k.v, u); });
  return v;
};
/** the camera comes nearer about one point that stays where it is on the screen, at an even speed for the eye */
const zoomTo = (a: [number, number, number], b: [number, number, number], u: number): [number, number, number] => {
  const z = a[2] * Math.pow(b[2] / a[2], u);
  if (Math.abs(b[2] / a[2] - 1) < 0.01 || u >= 1) return [mix(a[0], b[0], u), mix(a[1], b[1], u), z];
  const s = (1 / z - 1 / a[2]) / (1 / b[2] - 1 / a[2]);
  return [mix(a[0], b[0], s), mix(a[1], b[1], s), z];
};
export const screenOf = (film: Film, f: number, x: number, y: number): P2 => { const v = lensAt(film, f); return [540 + (x - v[0]) * v[2], 820 + (y - v[1]) * v[2]]; };

const put = (p: Piece) => `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) rotate(${p[2].toFixed(3)})`;
const waterPath = (v: Vessel, w: Water, z = 1) => {
  const wide = 700, n = Math.min(360, Math.max(24, Math.round(((w.x1 - w.x0) * z) / 7))), q: P2[] = [[w.x0 - wide, surfaceY(w, w.x0)]];
  for (let i = 0; i <= n; i++) { const x = mix(w.x0, w.x1, i / n); q.push([x, surfaceY(w, x)]); }
  q.push([w.x1 + wide, surfaceY(w, w.x1)]);
  const foot = w.y + (v.form === "frame" ? 700 : 400);
  return `M${join(q)}L${n1(w.x1 + wide)} ${foot}L${n1(w.x0 - wide)} ${foot}Z`;
};
const there = (v: Vessel, f: number) => f >= (v.in ?? -1e9) && f < (v.out ?? 1e9);

/** liquid over the rim: what left the lip at each moment is now so far down the wall, and as thin as its speed makes it */
const Spill: FC<{ film: Film; t: Tide; v: Vessel; f: number; side: "l" | "r" }> = ({ film, t, v, f, side }) => {
  const all = t.water[v.id]!, w = all[f]!, sg = side === "l" ? -1 : 1, line = v.line ?? film.look.line ?? 9, color = colorOf(film, v.color, film.look.water);
  const at = (g: number) => { const r = all[clamp(g, 0, all.length - 1)]!; return g < 0 ? 0 : side === "l" ? r.ql : r.qr; };
  const q = (g: number) => { const i = Math.floor(g), u = g - i; let s = 0; let m = 0; for (let k = -5; k <= 5; k++) { const c = 6 - Math.abs(k); s += c * mix(at(i + k), at(i + k + 1), u); m += c; } return s / m; };
  const tilted = Math.abs(w.tilt) > 8, lip = side === "l" ? w.lipL : w.lipR, pro = profileOf(v), to = v.spill ? t.water[v.spill]?.[f] : undefined;
  const wall: P2[] = tilted ? [] : pro.slice().reverse().filter((p) => p[1] >= Math.min(v.r ?? 28, (v.h ?? 0) / 2) - 1).map((p): P2 => [w.x + sg * (p[0] + line), w.y - p[1]]);
  const g = film.gravity ?? 7, inner: P2[] = [], outer: P2[] = [];
  let x = wall[0]?.[0] ?? lip[0], i = 0;
  const top = w.y - (v.h ?? 1920) * (tilted ? 0 : 1);
  for (let tau = 0; tau < 75; tau += 0.5) {
    const s = 5 * tau + (tilted ? g : g * 0.55) * 0.5 * tau * tau, y = (tilted ? lip[1] : top) + s, vel = 5 + (tilted ? g : g * 0.55) * tau, flow = q(f - tau);
    if (flow < 1.5) { if (inner.length > 2) break; continue; }
    const wd = 5 + 52 * (1 - Math.exp(-flow / vel / 52));
    if (wall.length) { while (i < wall.length - 1 && wall[i + 1]![1] < y) i++; const a = wall[i]!, b = wall[Math.min(i + 1, wall.length - 1)]!; x = b[1] > a[1] ? mix(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]))) : a[0]; } else x = lip[0] + sg * tau * 5;
    const end = to ? surfaceY(to, x) + 6 : 1e9;
    if (y > end) { inner.push([x, end]); outer.push([x + sg * (wd + 5), end]); break; }
    inner.push([x - sg * 1, y]); outer.push([x + sg * (wd + 7), y]);
    if (s > 2600) break;
  }
  if (inner.length < 3) return null;
  // the front runs ahead as a round drop
  if (!to || inner[inner.length - 1]![1] < surfaceY(to, x) - 2) { const last = outer[outer.length - 1]![1]; outer.forEach((p) => { p[0] += sg * 9 * Math.exp(-Math.pow((last - p[1] - 12) / 26, 2)); }); }
  const now = q(f) > 1.5, a = inner[0]!, b = outer[0]!, e = inner[inner.length - 1]!, o = outer[outer.length - 1]!, half = Math.abs(o[0] - e[0]) / 2;
  const body = outer.filter((p) => !now || p[1] > (tilted ? lip[1] + 24 : top + 30)), b1 = tilted ? body[0] ?? b : b;
  const xi = tilted ? lip[0] - sg * 44 : w.x + sg * (pro[pro.length - 1]![0] - 26), yi = surfaceY(w, xi), lead = now && tilted ? `M${n1(xi)} ${n1(yi)}Q${n1(b1[0] - sg * 4)} ${n1(yi)} ${n1(b1[0])} ${n1(b1[1])}` : now ? `M${n1(xi)} ${n1(yi)}C${n1(a[0] + sg * 4)} ${n1(yi - 2)} ${n1(b[0])} ${n1(top - 4)} ${n1(b[0])} ${n1(top + 30)}` : `M${join([b])}`;
  return <path d={`${lead}L${join(body.length ? body : [o])}Q${n1(o[0])} ${n1(o[1] + half)} ${n1((o[0] + e[0]) / 2)} ${n1(o[1] + half)}Q${n1(e[0])} ${n1(e[1] + half)} ${n1(e[0])} ${n1(e[1])}L${join(inner.slice().reverse())}${now ? `L${n1(tilted ? lip[0] : xi)} ${n1(tilted ? lip[1] : top + 3)}` : ""}Z`} fill={color} />;
};

const Stream: FC<{ film: Film; t: Tide; i: number; f: number; id: string }> = ({ film, t, i, f, id }) => {
  const p = film.pours![i]!, q = t.pours[i]!, w = t.water[p.into]![f]!, G = film.gravity ?? 7, W = p.w ?? 50, v = film.vessels!.find((k) => k.id === p.into)!;
  if (!(f > q.start)) return null;
  const at = (tau: number) => q.y0 + 14 * tau + (G / 2) * tau * tau, surf = Math.min(surfaceY(w, q.x), w.y - 2), front = at(f - q.start), tail = f > q.start + p.len ? at(f - q.start - p.len) : q.y0 - 40;
  if (tail >= surf) return null;
  const hit = front >= surf, end = Math.min(front, surf), half = (y: number) => (W / 2) * (1 + 0.16 * (1 - clamp((y - q.y0) / Math.max(1, surf - q.y0)))) * (1 + 0.035 * Math.sin(y / 90 - f * 0.9)), pts = Array.from({ length: 25 }, (_, k) => mix(tail, hit ? end - Math.min(W * 0.8, (end - tail) * 0.5) : end, k / 24)), e = pts[24]!;
  const l = pts.map((y): P2 => [q.x - half(y), y]), r = pts.map((y): P2 => [q.x + half(y), y]).reverse(), grow = clamp((f - p.at) / 4) * clamp((surf - tail) / 200), fl = Math.max(0, Math.min(W * 0.55 * grow, q.x - W / 2 - w.x0, w.x1 - q.x - W / 2)), h = half(e);
  const xl = q.x - h - fl, xr = q.x + h + fl, yl = surfaceY(w, xl) + 2, yr = surfaceY(w, xr) + 2, low = Math.max(yl, yr, surf) + 8;
  const foot = hit ? `Q${n1(q.x - h)} ${n1(yl - 3)} ${n1(xl)} ${n1(yl)}L${n1(q.x - h)} ${n1(low)}L${n1(q.x + h)} ${n1(low)}L${n1(xr)} ${n1(yr)}Q${n1(q.x + h)} ${n1(yr - 3)} ${n1(q.x + h)} ${n1(e)}` : `C${n1(q.x - h)} ${n1(e + h * 1.3)} ${n1(q.x + h)} ${n1(e + h * 1.3)} ${n1(q.x + h)} ${n1(e)}`;
  const t0 = half(tail), d = `M${n1(q.x + t0)} ${n1(tail)}${f > q.start + p.len ? `C${n1(q.x + t0)} ${n1(tail - t0 * 1.3)} ${n1(q.x - t0)} ${n1(tail - t0 * 1.3)} ${n1(q.x - t0)} ${n1(tail)}` : ""}L${join(l)}${foot}L${join(r)}Z`;
  const fill = colorOf(film, p.color ?? v.color, film.look.water);
  let text = null;
  if (p.say) {
    const size = p.size ?? W * 0.62, s = shapeOf(film, { say: p.say, x: 0, y: 0, size } as Word), step = s.w + size * 0.55, run = ((f - q.start) * (p.run ?? 12)) % step;
    text = <g clipPath={`url(#${id}p${i})`}><clipPath id={`${id}p${i}`}><path d={d} /></clipPath>{Array.from({ length: Math.ceil((surf - q.y0) / step) + 2 }, (_, k) => <path key={k} d={s.d} transform={`translate(${n1(q.x - s.cap / 2)} ${n1(q.y0 + run + (k - 0.5) * step)}) rotate(90)`} fill={film.look.wet} />)}</g>;
  }
  return <g><path d={d} fill={fill} />{text}</g>;
};

/** share of the liquid in the letters while a word arrives or leaves, for each of its words */
const filled = (w: Word, f: number, k: number) => {
  const inn = w.beats?.[k] ?? w.in ?? -1e9, out = w.out ?? 1e9, how = w.arrive ?? ((w.in ?? 0) > 0 || w.beats ? "fill" : "cut"), len = w.len ?? 10;
  if (f >= out) return 0;
  const a = how === "fill" ? CURVES.soft(f, inn - 1, len) : how === "cut" ? (f >= inn ? 1 : 0) : f >= inn - (how === "drop" ? 15 : 0) ? 1 : 0;
  return w.leave === "drain" ? a * (1 - CURVES.hand(f, out - 9, 9)) : a;
};
export const WordShape: FC<{ film: Film; w: Word; p: Piece[]; f: number; fill: string }> = ({ film, w, p, f, fill }) => {
  const id = "l" + useId().replace(/[^a-z0-9]/gi, ""), s = shapeOf(film, w);
  const words: number[] = []; let k = -1, n = 0;
  for (const row of w.say.split("\n")) for (const part of row.split(" ")) { if (!part) continue; k++; for (const _ of part) words[n++] = k; }
  const group = Array.from({ length: k + 1 }, (_, i) => filled(w, f, i));
  if (group.every((g) => g <= 0)) return null;
  const paint = (from: number, to: number, key: number, a: number) => {
    const ls = s.letters.slice(from, to).filter((_, i) => p.length === 1 || i >= 0);
    const draw = p.length > 1 ? ls.map((l, i) => { const c = (l.x0 + l.x1) / 2; return <g key={i} transform={put(p[from + i]!)}><path d={l.d} transform={`translate(${(l.x - c).toFixed(2)} 0)`} fill={fill} /></g>; }) : <g transform={put(p[0]!)}>{ls.map((l, i) => <path key={i} d={l.d} transform={`translate(${l.x.toFixed(2)} 0)`} fill={fill} />)}</g>;
    if (a >= 0.999) return <g key={key}>{draw}</g>;
    const row = ls[0]!.line, rows = w.say.split("\n").length, dy = (row - (rows - 1)) * (w.lead ?? 0.92) * s.size, y = p[0]![1] + dy + s.size * 0.26 - a * s.size * 1.24, x0 = p[0]![0] + s.x0 - 400, tilt = (1 - a) * s.size * 0.07;
    return <g key={key} clipPath={`url(#${id}${key})`}><clipPath id={`${id}${key}`}><path d={`M${n1(x0)} ${n1(y + tilt)}C${n1(x0 + 600)} ${n1(y + tilt)} ${n1(x0 + 900)} ${n1(y - tilt)} ${n1(x0 + 2400)} ${n1(y - tilt)}V${n1(y + s.size * 4)}H${n1(x0)}Z`} /></clipPath>{draw}</g>;
  };
  return <>{group.map((a, i) => (a > 0 ? paint(words.indexOf(i), words.lastIndexOf(i) + 1, i, a) : null))}</>;
};

const Pipes: FC<{ film: Film; t: Tide; f: number }> = ({ film, t, f }) => <>{film.pipes?.map((p, i) => {
  const A = t.water[p.a]![f]!, B = t.water[p.b]![f]!, va = film.vessels!.find((v) => v.id === p.a)!, vb = film.vessels!.find((v) => v.id === p.b)!;
  if (!there(va, f) || !there(vb, f) || f < (p.in ?? -1e9)) return null;
  const line = va.line ?? film.look.line ?? 9, w = p.w ?? 40, y = p.y ?? Math.min(A.y, B.y) - 60, half = (v: Vessel, at: Water) => { const q = profileOf(v), h = at.y - y; for (let k = 1; k < q.length; k++) if (q[k]![1] >= h && q[k]![1] > q[k - 1]![1]) return mix(q[k - 1]![0], q[k]![0], clamp((h - q[k - 1]![1]) / (q[k]![1] - q[k - 1]![1]))); return q[q.length - 1]![0]; };
  const a = A.x + half(va, A), b = B.x - half(vb, B), m = (a + b) / 2, water = colorOf(film, va.color, film.look.water), open = clamp((f - p.at) / 6), la = Math.max(A.level, y - w / 2), lb = Math.max(B.level, y - w / 2), bar = (l: number, x0: number, x1: number) => (l < y + w / 2 ? <rect x={x0} y={l} width={Math.max(0, x1 - x0)} height={y + w / 2 - l} fill={water} /> : null), mid = mix(m, b + 1, open);
  return <g key={i}><rect x={a - 2} y={y - w / 2} width={b - a + 4} height={w} fill={groundAt(film, f)} />{bar(la, a - 2, mid)}{f < p.at + 6 ? bar(lb, m, b + 2) : bar(Math.min(la, lb), a - 2, b + 2)}
    <path d={`M${a + line / 2} ${y - w / 2 - line / 2}H${b - line / 2}M${a + line / 2} ${y + w / 2 + line / 2}H${b - line / 2}`} stroke={colorOf(film, va.outline, film.look.ink)} strokeWidth={line} strokeLinecap="round" />
    <g transform={`translate(${m} ${y}) rotate(${90 * hand(f, p.at, 9)})`}><path d={`M0 ${-w / 2 - 22}V${w / 2 + 22}`} stroke={film.look.accent} strokeWidth={line * 1.5} strokeLinecap="round" /></g></g>;
})}</>;

const Outline: FC<{ film: Film; v: Vessel; w: Water; f: number }> = ({ film, v, w, f }) => {
  const line = v.line ?? film.look.line ?? 9;
  if (v.form === "frame" || !line) return null;
  const len = v.len ?? 18, u = v.arrive === "draw" ? CURVES.soft(f, v.in ?? 0, len) : 1, q = insideOf(v, line / 2), m = (q.length - 1) / 2;
  const rim = q.map((p, i): P2 => (i === 0 || i === q.length - 1 ? [p[0], p[1]] : p)), left = rim.slice(0, m + 1).reverse(), right = rim.slice(m);
  return <g transform={put([w.x, w.y, w.tilt])} fill="none" stroke={colorOf(film, v.outline, film.look.ink)} strokeWidth={line} strokeLinecap="round" strokeLinejoin="round">{[left, right].map((s, i) => <path key={i} d={"M" + join(s)} pathLength={1} strokeDasharray={u < 1 ? `${u} 2` : undefined} opacity={u <= 0 ? 0 : 1} />)}</g>;
};

const Marks: FC<{ film: Film; t: Tide; f: number; id: string }> = ({ film, t, f, id }) => <>{film.marks?.filter((m) => m.in === id).map((m, i) => {
  const v = film.vessels!.find((q) => q.id === id)!, w = t.water[id]![f]!;
  if (f < (m.at ?? -1e9) || f >= (m.out ?? 1e9)) return null;
  const h = m.level * (v.h ?? 1920), q = profileOf(v), k = Math.max(1, q.findIndex((p) => p[1] >= h)), half = q[k]![0], a = mix(-half, half, m.from ?? 0), b = mix(-half, half, m.to ?? 1), u = m.at === undefined ? 1 : CURVES.soft(f, m.at, m.len ?? 12);
  return <path key={i} transform={put([w.x, w.y, w.tilt])} d={`M${n1(a)} ${n1(-h)}H${n1(mix(a, b, u))}`} stroke={colorOf(film, m.color, film.look.accent)} strokeWidth={m.weight ?? film.look.line ?? 9} />;
})}</>;

/** everything, in the order: dry words, then vessel after vessel (liquid, words in it, outline, lines), streams, drops, words with `over` */
export const WaterFilm: FC<{ film: Film; f: number; children?: ReactNode; over?: ReactNode }> = ({ film, f: frame, children, over }) => {
  const id = "w" + useId().replace(/[^a-z0-9]/gi, ""), f = clamp(Math.round(frame), 0, film.frames - 1), t = tideOf(film), ground = groundAt(film, f), v = lensAt(film, f);
  const seen = (film.words ?? []).map((w, i) => ({ w, i, p: t.pieces[i]![f]! })).filter(({ w }) => f >= Math.min(w.in ?? -1e9, w.beats?.[0] ?? 1e9) - 16 && f < (w.out ?? 1e9));
  const vessels = (film.vessels ?? []).filter((q) => there(q, f));
  return (
    <AbsoluteFill style={{ backgroundColor: ground }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={`translate(540 820) scale(${v[2]}) translate(${-v[0]} ${-v[1]})`}>
          {seen.map(({ w, i, p }) => { const c = colorOf(film, w.color, film.look.ink); return w.over || c.toLowerCase() === ground.toLowerCase() ? null : <WordShape key={i} film={film} w={w} p={p} f={f} fill={c} />; })}
          {vessels.map((q) => {
            const s = t.water[q.id]![f]!, d = waterPath(q, s, v[2]), c = colorOf(film, q.color, film.look.water), dry = s.share < 0.0005;
            const body = dry ? null : <><path d={d} fill={c} /><clipPath id={`${id}s${q.id}`}><path d={d} /></clipPath><g clipPath={`url(#${id}s${q.id})`}>{seen.map(({ w, i, p }) => { const k = colorOf(film, w.wet, film.look.wet); return w.over || (w.water && w.water !== q.id) || k.toLowerCase() === c.toLowerCase() ? null : <WordShape key={i} film={film} w={w} p={p} f={f} fill={k} />; })}</g></>;
            return (
              <g key={q.id}>
                {q.form === "frame" ? body : <><clipPath id={`${id}v${q.id}`}><path d={`M${join(insideOf(q, 1, s.over > 0.5 ? 90 : 0))}Z`} transform={put([s.x, s.y, s.tilt])} /></clipPath><g clipPath={`url(#${id}v${q.id})`}>{body}</g></>}
                <Outline film={film} v={q} w={s} f={f} />
                <Marks film={film} t={t} f={f} id={q.id} />
                {film.pours?.map((p, i) => (p.into === q.id ? <Stream key={i} film={film} t={t} i={i} f={f} id={id} /> : null))}
                <Spill film={film} t={t} v={q} f={f} side="l" /><Spill film={film} t={t} v={q} f={f} side="r" />
              </g>
            );
          })}
          <Pipes film={film} t={t} f={f} />
          {film.drops?.map((d, i) => {
            const q = t.drops[i]!, r = d.r ?? 14, y = (d.from ?? -80) + 14 * (f - q.start) + ((film.gravity ?? 7) / 2) * (f - q.start) ** 2;
            if (!(f >= q.start) || f >= d.at) return null;
            const sp = clamp((f - q.start) / 14) * 0.16;
            return <ellipse key={i} cx={d.x} cy={Math.min(y, q.y) - r} rx={r * (1 - sp * 0.6)} ry={r * (1 + sp)} fill={colorOf(film, d.color, film.look.water)} />;
          })}
          {seen.map(({ w, i, p }) => (w.over ? <WordShape key={i} film={film} w={w} p={p} f={f} fill={colorOf(film, w.color, film.look.ink)} /> : null))}
          {children}
        </g>
        {over}
      </svg>
    </AbsoluteFill>
  );
};
export { lin, poseOf };
