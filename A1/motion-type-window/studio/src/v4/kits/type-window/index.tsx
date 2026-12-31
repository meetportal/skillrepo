import React from "react";
import { tint, CURVES, lin, soft } from "./ease";
import { H, W, cutState, groundAt, lensAt, passLen, sheetAt, sizeOf, splitAt, value, view, type CutState, type Film, type Lens, type SaySpec, type SceneSpec, type Side } from "./film";
import { counters, type Box } from "./holes";
import { layout, startX } from "./type";
import { World } from "./worlds";

export * from "./ease";
export * from "./film";
export * from "./holes";
export { addFace, layout, startX, widths, stopOf } from "./type";
export { World, curveThrough, wavePath } from "./worlds";

type Place = { lens: Lens; rot: number };
const lensTransform = ({ lens, rot }: Place) => `translate(${lens.cx} ${lens.cy}) rotate(${rot}) scale(${lens.z}) translate(${-lens.x} ${-lens.y})`;
const cutTransform = (st: CutState) => `translate(${st.m.x} ${st.m.y}) rotate(${st.m.rot}) scale(${st.m.s})`;
/** The part of a box that is open when a blind has gone t of its way. */
const blind = ([x, y, w, h]: Box, t: number, from: Side): Box => from === "down" ? [x, y + h * (1 - t), w, h * t] : from === "up" ? [x, y, w, h * t] : from === "left" ? [x, y, w * t, h] : [x + w * (1 - t), y, w * t, h];
/** Cells of the letters: they meet in the middle of the gap, so a blind never cuts a neighbour. */
const cells = (st: CutState): Box[] => st.letters.map(({ box: [x, y, w, h], dx, dy }, i, all) => {
  const l = all[i - 1], r = all[i + 1], x0 = x + dx, x1 = x0 + w;
  const a = l ? (l.box[0] + l.dx + l.box[2] + x0) / 2 : x0 - 4, b = r ? (x1 + r.box[0] + r.dx) / 2 : x1 + 4;
  return [Math.max(a, x0 - 60), y + dy - 3, Math.min(b, x1 + 60) - Math.max(a, x0 - 60), h + 6];
});

/** A window between letters: flat on top, or a round arch. */
const paneOf = ([x, y, w, h]: Box, arch?: boolean) => { const q = arch ? Math.min(w / 2, h) : 0; return `M${x} ${y + h}L${x} ${y + q}${q ? `A${w / 2} ${q} 0 0 1 ${x + w} ${y + q}` : `L${x + w} ${y}`}L${x + w} ${y + h}Z`; };
/** The side of a line that lies above it (left end first), as a path far beyond the frame; below: the other side. */
const halfPlane = ([a, b]: [[number, number], [number, number]], above: boolean) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n, L = 9000, k = above ? 1 : -1; const p = [a[0] - ux * L, a[1] - uy * L], q = [b[0] + ux * L, b[1] + uy * L]; return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}L${q[0]! + uy * L * k} ${q[1]! - ux * L * k}L${p[0]! + uy * L * k} ${p[1]! - ux * L * k}Z`; };
/** One word or shape as a hole: the world is clipped by its true outline and stays where it is on the screen. */
export const Cut: React.FC<{ film: Film; st: CutState; f: number; place: Place; uid: string; mask?: boolean; without?: number; half?: 1 | -1 }> = ({ film, st, f, place, uid, mask, without, half }) => {
  if (st.slice && !half) return <>{([1, -1] as const).map((k) => <Cut key={k} film={film} st={st} f={f} place={place} uid={`${uid}${k > 0 ? "u" : "d"}`} mask={mask} without={without} half={k} />)}</>;
  const id = `${uid}-${st.spec.id}`, cutBy = half ? ` translate(${st.slice!.dx * half} ${st.slice!.dy * half})` : "", all = `${lensTransform(place)}${cutBy} ${cutTransform(st)}`, cs = cells(st);
  const glyphs = st.letters.filter((l, i) => l.open > 0.001 && i !== without).map((l, i) => <path key={i} d={l.d} transform={`${all} translate(${l.x + l.dx} ${l.dy})`} />);
  const moving = st.letters.some((l) => l.open < 0.999);
  const see = (name: string, k: string) => mask ? <rect width={W} height={H} fill="#000" /> : <World film={film} name={name} f={f} uid={`${id}${k}`} />;
  const rects = (t: number[], from: Side) => t.map((v, i) => { const [x, y, w, h] = blind(cs[i]!, v, from); return v > 0.001 ? <rect key={i} x={x} y={y} width={w} height={h} transform={all} /> : null; });
  const base = <>{see(st.spec.world, "b")}{mask ? null : st.turns.map((t, k) => <g key={k} clipPath={`url(#${id}t${k})`}>{see(t.world, `t${k}`)}</g>)}</>;
  return <g clipPath={half ? `url(#${id}h)` : undefined}>
    <defs>
      {half && <clipPath id={`${id}h`} clipPathUnits="userSpaceOnUse"><path d={halfPlane(st.slice!.line, half > 0)} transform={`${lensTransform(place)}${cutBy}`} /></clipPath>}
      <clipPath id={id} clipPathUnits="userSpaceOnUse">{glyphs}</clipPath>
      {moving && <clipPath id={`${id}m`} clipPathUnits="userSpaceOnUse">{rects(st.letters.map((l) => l.open), st.spec.from ?? "down")}</clipPath>}
      {st.turns.map((t, k) => <clipPath key={k} id={`${id}t${k}`} clipPathUnits="userSpaceOnUse">{rects(t.t, t.from)}</clipPath>)}
      {st.panes.map((p, k) => <clipPath key={k} id={`${id}p${k}`} clipPathUnits="userSpaceOnUse"><path d={paneOf(p.box, p.arch)} transform={all} /></clipPath>)}
    </defs>
    {/* 0.999 makes one layer of all that is behind the letter, so its edge is cut once: clipped piece by piece, lower colours shine through as a hairline */}
    {glyphs.length > 0 && <g clipPath={`url(#${id})`} opacity={mask ? undefined : 0.999}>{moving ? <g clipPath={`url(#${id}m)`}>{base}</g> : base}</g>}
    {!mask && st.panes.map((p, k) => <g key={k} clipPath={`url(#${id}p${k})`}>{see(p.world, `p${k}`)}</g>)}
  </g>;
};

/** A small line of solid type on a sheet. With `words` each word comes on its frame. */
export const Say: React.FC<{ film: Film; q: SaySpec; g: number; skip: [number, number][]; shift?: [number, number]; mask?: boolean }> = ({ film, q, g, skip, shift = [0, 0], mask }) => {
  if (g < q.in || g >= (q.out ?? 1e9) || skip.some(([a, b]) => q.in > a && q.in < b)) return null;
  const x = value(q.keys, "x", q.x, g, skip) + shift[0], y = value(q.keys, "y", q.y, g, skip) + shift[1], s = value(q.keys, "s", 1, g, skip), rot = value(q.keys, "rot", 0, g, skip);
  const size = sizeOf(film, q);
  const away = q.out === undefined ? 0 : lin(g, q.out - 6, q.out);
  let n = 0;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill={mask ? "#000" : q.color ?? film.look.ink} opacity={1 - away}>{q.say.split("\n").map((text, r) => {
    const l = layout(text, { size, font: q.font ?? film.look.font, wght: q.wght ?? 800, wdth: q.wdth, track: q.track, pairs: q.pairs }), x0 = startX(l, 0, q.align ?? "l");
    const ws = text.split(" "), of: number[] = []; ws.forEach((w, i) => { for (let k = 0; k < [...w].length; k++) of.push(n + i); if (i < ws.length - 1) of.push(-1); });
    n += ws.length;
    return l.glyphs.map((p) => {
      const at = q.words?.[of[p.i]!] ?? q.in, t = q.how === "cut" ? (g >= at ? 1 : 0) : soft(g, at, 8);
      return t <= 0.01 ? null : <path key={`${r}-${p.i}`} d={p.d} transform={`translate(${x0 + p.x} ${r * size * (q.lead ?? 1.08) + (1 - t) * size * 0.22})`} opacity={Math.min(1, t * 1.6)} />;
    });
  })}</g>;
};

/** All of one scene: ground, sheets from back to front with their cuts and says. */
export const Scene: React.FC<{ film: Film; scene: SceneSpec; f: number; g: number; skip: [number, number][]; place: Place; uid: string; bare?: boolean; ground?: boolean; mask?: boolean; passing?: boolean; without?: { cut: string; letter: number } }> = ({ film, scene, f, g, skip, place, uid, bare, ground, mask, passing, without }) => {
  const gr = groundAt(scene);
  const flat = gr.flat && (scene.colors ?? []).reduce((c, k) => tint(c, k.color, CURVES.hand(g, k.at, k.len ?? 12)), gr.flat);
  const layer = (on: string | undefined) => {
    const d = on ? sheetAt(scene, scene.sheets!.find((q) => q.id === on)!, g, skip) : null, home = on ? scene.sheets!.find((q) => q.id === on)!.box ?? [0, 0, W, H] : [0, 0];
    return <>
      {scene.cuts.filter((c) => c.on === on).map((c) => { const st = cutState(film, scene, c, g, skip); return st && <Cut key={c.id} film={film} st={st} f={f} place={place} uid={uid} mask={mask} without={without?.cut === c.id ? without.letter : undefined} />; })}
      <g transform={lensTransform(place)}>{(scene.says ?? []).filter((q) => q.on === on).map((q, i) => <Say key={i} film={film} q={q} g={g} skip={skip} shift={d ? [d[0] - home[0]!, d[1] - home[1]!] : undefined} mask={mask} />)}</g>
    </>;
  };
  return <>
    {(!bare || ground) && (mask ? <rect width={W} height={H} fill="#fff" /> : flat ? <rect width={W} height={H} fill={flat} /> : <World film={film} name={gr.world!} f={f} uid={`${uid}g`} />)}
    {layer(undefined)}
    {/* small inside a letter (bare), or while the view flies, a sheet that reaches an edge of the frame goes on beyond it */}
    {(scene.sheets ?? []).map((s) => { const b = sheetAt(scene, s, g, skip); if (!b || (bare && (b[0] >= W || b[1] >= H || b[0] + b[2] <= 0 || b[1] + b[3] <= 0))) return null; /* parked beside the frame: not seen in a pass */ const o = s.box ?? [0, 0, W, H], still = b[0] === o[0] && b[1] === o[1], far = bare || (passing && still) ? 6000 : 0, l = o[0] <= 0 ? far : 0, t = o[1] === 0 ? far : 0, r = o[0] + o[2] >= W ? far : 0, d = o[1] + o[3] >= H ? far : 0; return <React.Fragment key={s.id}><rect x={b[0] - l} y={b[1] - t} width={b[2] + l + r} height={b[3] + t + d} rx={s.r ?? 0} fill={mask ? "#fff" : s.color} transform={lensTransform(place)} />{layer(s.id)}</React.Fragment>; })}
  </>;
};

/** The whole film from its data. `mask` draws what is type in black on white, for tools/window_read.py. Children lie on top. */
export const Windows: React.FC<{ film: Film; f: number; mask?: boolean; children?: React.ReactNode }> = ({ film, f, mask, children }) => {
  const v = view(film, f), place = { lens: v.lens, rot: v.rot };
  let inside: React.ReactNode = null, without: { cut: string; letter: number } | undefined;
  if (v.pass && v.next) {
    const st = cutState(film, v.scene, v.scene.cuts.find((c) => c.id === v.pass!.cut)!, v.g, v.skip)!, l = st.letters[v.pass.letter ?? 0]!;
    const d = v.pass.into === "stroke" ? l.d : counters(st.line!.glyphs[v.pass.letter ?? 0]!);
    const p = v.pass, all = `${lensTransform(place)} ${cutTransform(st)}`, up = soft(p.back ? p.at + passLen(p) - v.g : v.g - p.at, 0, 9), [bx, by, bw, bh] = blind([l.box[0] + l.dx - 2, l.box[1] + l.dy - 2, l.box[2] + 4, l.box[3] + 4], up, "down");
    // once the next scene fills the stroke, the letter itself is not drawn any more: two edges on one line would leave a hairline
    if (p.into === "stroke" && up >= 0.999) without = { cut: p.cut, letter: p.letter ?? 0 };
    const next: Place = { rot: 0, lens: { x: W / 2, y: H / 2, z: v.next.u, cx: v.next.cx, cy: v.next.cy } };
    inside = <><defs><mask id="throughm" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><g fill="#fff"><path d={d} stroke={p.into === "counter" ? "#fff" : undefined} strokeWidth={2} vectorEffect="non-scaling-stroke" transform={`${lensTransform(place)} ${cutTransform(st)} translate(${l.x + l.dx} ${l.dy})`} /></g></mask><clipPath id="through-up" clipPathUnits="userSpaceOnUse">{up > 0 && <rect x={bx} y={by} width={bw} height={bh} transform={all} />}</clipPath></defs><g mask="url(#throughm)"><g clipPath="url(#through-up)"><Scene film={film} scene={v.next.scene} f={f} g={v.g} skip={v.skip} place={next} uid="n" bare ground={p.into === "stroke"} mask={mask} /></g></g></>;
  }
  // a wall cut in two: its halves leave, the world behind the holes stays where it is
  const sp = splitAt(film, v.g, v.skip);
  if (sp) inside = <>{inside}{([1, -1] as const).map((k) => <React.Fragment key={k}><defs><clipPath id={`split${k}`} clipPathUnits="userSpaceOnUse"><path d={halfPlane(sp.split.line, k > 0)} transform={`translate(${sp.dx * k} ${sp.dy * k})`} /></clipPath></defs><g clipPath={`url(#split${k})`}><Scene film={film} scene={sp.scene} f={f} g={v.g} skip={v.skip} place={{ rot: 0, lens: { ...lensAt(sp.scene, v.g, v.skip), cx: W / 2 + sp.dx * k, cy: H / 2 + sp.dy * k } }} uid={`h${k}`} mask={mask} /></g></React.Fragment>)}</>;
  return <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0, display: "block" }}><Scene film={film} scene={v.scene} f={f} g={v.g} skip={v.skip} place={place} uid="s" mask={mask} passing={!!v.pass} without={without} />{inside}{children}</svg>;
};
