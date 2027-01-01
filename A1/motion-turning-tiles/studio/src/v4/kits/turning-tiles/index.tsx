import { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { clamp, leave, lin } from "./ease";
import { Board, boardOf, camera, colour, eased, Film, lives, pinned, placeAt, pose, Pose, runnerAt, setWords, Track, tracks, Words } from "./film";
import { mark, mod, Tile, wayPath } from "./tiles";
export * from "./data";
export { camera, runnerAt, toScreen, tracks } from "./film";

type Here = { c: number; r: number; p: Pose };
const spin = (p: Pose, c: number, r: number, s: number) =>
  `translate(${p.u[0]} ${p.u[1]}) rotate(${p.rot}) scale(${p.sx} ${p.sy}) translate(${-p.u[0]} ${-p.u[1]}) translate(${c * s} ${r * s})`;

/** the coloured tube behind a runner, in the axes of its tile */
const Trails: FC<{ film: Film; b: Board; list: Track[]; f: number; c: number; r: number; from: number }> = ({ b, film, list, f, c, r, from }) => (
  <>
    {list.map((t, n) => t.visits.map((v, i) => {
      if (!t.run.trail || f < v.f0 || v.f0 < from || v.f1 <= (t.run.trailFrom ?? -1e9) || f < (t.run.trailFrom ?? -1e9) || f >= (t.run.until ?? Infinity)) return null;
      const [hc, hr] = placeAt(film, b.id, v.c, v.r, v.f0, f);
      if (hc !== c || hr !== r) return null;
      const s = b.size, w = (b.width ?? 0.3) * s, now = v.u[clamp(Math.floor(f - v.f0), 0, v.u.length - 1)]!;
      const L = v.L, u1 = f >= v.f1 ? L : now;
      let u0 = i === 0 ? v.u[0]! : 0;
      if (t.run.trailFrom !== undefined && v.f0 < t.run.trailFrom) u0 = v.u[clamp(Math.floor(t.run.trailFrom - v.f0), 0, v.u.length - 1)]!;
      if (t.run.tail) { const gone = t.visits.filter((q) => q.f0 > v.f0 && q.f0 <= f).reduce((sum, q) => sum + (f >= q.f1 ? q.L : q.u[clamp(Math.floor(f - q.f0), 0, q.u.length - 1)]!), 0); u0 = Math.max(u0, u1 + gone - t.run.tail); }
      if (u0 >= Math.min(u1, L)) return null;
      return <path key={`${n}-${i}`} d={wayPath(v.kind, v.a, v.b, u0 <= 0 ? -1 : u0, u1 >= L ? L + 1 : u1, s)} fill="none" stroke={colour(film, t.run.trail)} strokeWidth={w + 0.5} />;
    }))}
  </>
);
const Mark: FC<{ film: Film; b: Board; t: Tile; o: number }> = ({ film, b, t, o }) => {
  const s = b.size, ink = colour(film, t.ink ?? b.ink), paper = colour(film, t.paper ?? b.paper);
  return <>{mark(t.kind, s, (b.width ?? 0.3) * s, o).map((q, i) => <path key={i} d={q.d} fill={q.paper ? paper : ink} transform={`rotate(${mod(q.turn + t.turn) * 90} ${s / 2} ${s / 2})`} />)}</>;
};
/** since when the tile has its present face: what ran over the other side is not on this one */
const faceSince = (film: Film, b: Board, c: number, r: number, f: number) =>
  lives(film, b.id)[r]![c]!.moves.reduce((q, m) => (m.how === "over" && m.at + m.len / 2 <= f ? m.at + m.len / 2 : q), -1e9);

/** these must close up with their neighbours without a hair of ground: blocks, and tiles that are turned over */
const lap = (p: Pose) => p.n > 1 || p.move?.how === "over";

const Under: FC<{ film: Film; b: Board; f: number; z: number; list: Here[]; runs: Track[] }> = ({ film, b, f, z, list, runs }) => {
  const s = b.size, o = 0.6 / z, rest = list.filter((q) => !q.p.moving), moving = list.filter((q) => q.p.moving).sort((p, q) => Math.abs(mod(p.p.rot, 90) - 45) < Math.abs(mod(q.p.rot, 90) - 45) ? 1 : -1);
  const papers = new Map<string, string>();
  for (const { c, r, p } of rest) { const k = colour(film, p.tile.paper ?? b.paper); papers.set(k, (papers.get(k) ?? "") + `M${c * s - o} ${r * s - o}h${s + 2 * o}v${s + 2 * o}h${-s - 2 * o}Z`); }
  const beds = new Map<string, string>();
  for (const { c, r, p } of moving) { const k = colour(film, p.move!.bed === "own" || (Math.min(p.sx, p.sy) > 0.985 && Math.abs(mod(p.rot + 45, 90) - 45) < 0.8) ? p.tile.paper ?? b.paper : p.move!.bed ?? b.bed ?? b.ink); beds.set(k, (beds.get(k) ?? "") + `M${c * s - o} ${r * s - o}h${s + 2 * o}v${s + 2 * o}h${-s - 2 * o}Z`); }
  return (
    <>
      {[...papers].map(([k, d]) => <path key={k} d={d} fill={k} />)}
      {[...beds].map(([k, d]) => <path key={"b" + k} d={d} fill={k} />)}
      {rest.map(({ c, r, p }) => p.tile.kind !== "flat" && (
        <g key={`${c},${r}`} transform={`translate(${c * s} ${r * s})`}>
          {mark(p.tile.kind, s, (b.width ?? 0.3) * s, o).map((q, i) => <path key={i} d={q.d} fill={colour(film, q.paper ? p.tile.paper ?? b.paper : p.tile.ink ?? b.ink)} transform={`rotate(${mod(q.turn + p.tile.turn) * 90} ${s / 2} ${s / 2})`} />)}
        </g>
      ))}
      {rest.map(({ c, r, p }) => <g key={`t${c},${r}`} transform={`translate(${c * s} ${r * s}) rotate(${p.tile.turn * 90} ${s / 2} ${s / 2})`}><Trails film={film} b={b} list={runs} f={f} c={c} r={r} from={faceSince(film, b, c, r, f)} /></g>)}
      {moving.map(({ c, r, p }) => (
        <g key={`m${c},${r}`} transform={spin(p, c, r, s)}>
          <rect x={lap(p) ? -o : 0} y={lap(p) ? -o : 0} width={s + (lap(p) ? 2 * o : 0)} height={s + (lap(p) ? 2 * o : 0)} fill={colour(film, p.tile.paper ?? b.paper)} />
          <Mark film={film} b={b} t={p.tile} o={o} />
          <g transform={`rotate(${p.tile.turn * 90} ${s / 2} ${s / 2})`}><Trails film={film} b={b} list={runs} f={f} c={c} r={r} from={faceSince(film, b, c, r, f)} /></g>
        </g>
      ))}
    </>
  );
};

const Word: FC<{ film: Film; w: Words; f: number }> = ({ film, w: given, f }) => {
  const w = pinned(film, given, f);
  const at = Array.isArray(w.at) ? w.at : [w.at];
  if (f < at[0]!) return null;
  const q = setWords(film, w), len = w.len ?? 10, outLen = w.outLen ?? 6, [X, Y, W, H] = q.field;
  const gone = w.out === undefined ? 0 : w.outBy === "cut" ? (f >= w.out ? 1 : 0) : leave(f, w.out, outLen);
  if (gone >= 1 && !(w.plate && f < w.out! + outLen)) return null;
  const how = w.in ?? "over", out = Math.cos((Math.PI / 2) * clamp(gone));
  let turn = "";
  if (w.stuck) {
    const b = boardOf(film, w.board), [c, r] = w.cell, l = lives(film, b.id)[r]![c]!, p = pose(l, c, r, b.size, f);
    // a quarter for every quarter the tile has made since the film began; turning over takes the words along
    const did = l.moves.reduce((n, m) => (m.at + m.len <= f && (m.how === "turn" || m.how === "ratchet") ? n + m.by : n), 0);
    const ux = b.x + p.u[0], uy = b.y + p.u[1];
    turn = `translate(${ux} ${uy}) rotate(${p.rot}) scale(${p.sx} ${p.sy}) translate(${-ux} ${-uy}) rotate(${(did + (w.lies ?? 0)) * 90} ${X + W / 2} ${Y + H / 2})`;
  } else if (how === "turn") { const k = (1 - eased("weight", (f - at[0]!) / (w.len ?? 13))) * -90; turn = `rotate(${k} ${X + Math.min(W, H) / 2} ${Y + H / 2})`; }
  const wordOf = (i: number) => (w.text.slice(0, i).match(/ /g) ?? []).length;
  const axis = q.y - q.l.cap / 2;
  const open = (a: number) => (how === "over" && !w.stuck ? Math.sin((Math.PI / 2) * eased("soft", (f - a) / len)) : f >= a ? 1 : 0);
  const plate = w.plate ? lin(f, at[0]! - 0.01, at[0]! + len) : 1, px = w.plate ? Math.sin((Math.PI / 2) * eased("soft", plate)) * out : 1;
  if (w.plate) turn = `translate(0 ${Y + H / 2}) scale(1 ${px}) translate(0 ${-Y - H / 2})`;
  return (
    <>
      {w.plate && px < 0.999 && <rect x={X} y={Y} width={W} height={H} fill={colour(film, w.bed ?? boardOf(film, w.board).bed ?? boardOf(film, w.board).ink)} />}
      <g transform={turn}>
        {w.plate && <rect x={X - 0.4} y={Y - 0.4} width={W + 0.8} height={H + 0.8} fill={colour(film, w.plate)} />}
        <g fill={colour(film, w.fill)}>
          {q.l.glyphs.map((g) => {
            const a = at[Math.min(wordOf(g.i), at.length - 1)]!, k = w.plate ? (f >= a ? 1 : 0) : open(a) * out;
            return k > 0.002 && <path key={g.i} d={g.d} transform={`translate(${q.x + g.x} ${axis}) scale(1 ${k}) translate(0 ${q.y - axis})`} />;
          })}
        </g>
      </g>
    </>
  );
};

/** The whole film. Children are drawn above everything in px of the world. */
export const Tiles: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const [cx, cy, z] = camera(film, f), view = [cx - 540 / z, cy - 960 / z, cx + 540 / z, cy + 960 / z] as const;
  const all = tracks(film);
  const shown = film.boards.filter((b) => f >= (b.from ?? -1) && f < (b.until ?? Infinity)).map((b) => {
    const s = b.size, list: Here[] = [];
    lives(film, b.id).forEach((row, r) => row.forEach((l, c) => {
      const p = pose(l, c, r, s, f), m = (p.n + 0.5) * s, x = b.x + c * s, y = b.y + r * s;
      if (!p.hidden && x + m > view[0] && x - m < view[2] && y + m > view[1] && y - m < view[3]) list.push({ c, r, p });
    }));
    return { b, list, runs: all.filter((t) => t.run.board === b.id) };
  });
  return (
    <AbsoluteFill style={{ backgroundColor: colour(film, film.ground) }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${540 - cx * z} ${960 - cy * z}) scale(${z})`}>
          {shown.map(({ b, list, runs }) => <g key={b.id} transform={`translate(${b.x} ${b.y})`}><Under film={film} b={b} f={f} z={z} list={list} runs={runs} /></g>)}
          {all.map((t, i) => {
            const p = f < t.end ? runnerAt(film, t, f) : null;
            if (!p) return null;
            const r = t.run.r, L = t.run.long ?? 0, fill = colour(film, (t.run.turns ?? []).reduce((c, [a, k]) => (f >= a ? k : c), t.run.fill));
            const wide = t.run.trail && f >= (t.run.trailFrom ?? -1e9) ? ((boardOf(film, t.run.board).width ?? 0.3) * boardOf(film, t.run.board).size) / 2 : 0;
            const body = L > 2 * r ? <rect key={i} x={-L / 2} y={-r} width={L} height={2 * r} rx={r} fill={fill} transform={`translate(${p.x} ${p.y}) scale(${p.sx} ${p.sy}) rotate(${p.rot})`} /> : <ellipse key={i} cx={p.x} cy={p.y} rx={r * p.sx} ry={r * p.sy} fill={fill} />;
            return wide > r && !p.lid ? <g key={i}><ellipse cx={p.x} cy={p.y} rx={wide * p.sx} ry={wide * p.sy} fill={colour(film, t.run.trail!)} />{body}</g> : body;
          })}
          {shown.map(({ b, list }) => list.filter((q) => q.p.tile.lid).map(({ c, r, p }) => (
            <rect key={`${b.id}${c},${r}`} x={-0.2 / z} y={-0.2 / z} width={b.size + 0.4 / z} height={b.size + 0.4 / z} fill={colour(film, p.tile.ink ?? b.ink)} transform={`translate(${b.x} ${b.y}) ${spin(p, c, r, b.size)}`} />
          )))}
          {(film.words ?? []).map((w, i) => <Word key={i} film={film} w={w} f={f} />)}
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
