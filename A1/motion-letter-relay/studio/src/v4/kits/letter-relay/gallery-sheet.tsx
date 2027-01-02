// Frame 0 round, 1 tall, 2 square; 3 words; 4 and 5 what turns into what, step by step.
import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { between, Face, Look, matches, strokesOf, Stroke } from ".";
import { N } from "./morph";
const L: Look = { ground: "#F4F3EE", ink: "#17201B", accent: "#00A651" };
const P: FC<{ q: Stroke[] }> = ({ q }) => <>{q.map((s, i) => <path key={i} d={"M" + Array.from({ length: N + 1 }, (_, k) => `${s.x[k]!.toFixed(1)} ${s.y[k]!.toFixed(1)}`).join("L") + "l0.01 0"} fill="none" stroke={s.ink} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />)}</>;
export const Gallery: FC = () => {
  const f = useCurrentFrame(), face = (["round", "tall", "square"] as Face[])[f] ?? "round", rows = ["abcdefgh", "ijklmnop", "qrstuvwxyz", "ABCDEFGH", "IJKLMNOP", "QRSTUVW", "XYZ?!.,-'", "0123456789", "@&:/+()"];
  const pairs = f === 4 ? ["you", "l?@", "roa", "fil", "hmi", "ter", "aeg", "LTE", "NOS"] : ["ABC", "xkz", "wvs", "R8P", "MWE", "tdb", "iro", "GQU", "jyp"];
  return <AbsoluteFill style={{ background: L.ground }}><svg width={1080} height={1920}>{f < 3 ? rows.map((r, i) => <P key={i} q={strokesOf({ ...L, face }, { write: r, x: 540, y: 190 + i * 205, size: face === "tall" ? 130 : 112, track: 10 })} />)
    : f === 3 ? ["filter", "who?", "them", "Mailinfra", "mailinfra.co", "start free", "pay when it works", "AVATAR Type", "hm, hi!"].map((w, i) => <P key={w} q={strokesOf({ ...L, face: i > 5 ? "tall" : i === 4 ? "square" : "round" }, { write: w, x: 540, y: 200 + i * 205, size: w.length > 9 ? 110 : 150 })} />)
    : pairs.map((w, r) => [0, 1].map((h) => { const a = strokesOf(L, { write: w[h]!, x: 0, y: 0, size: 100 }, "accent"), b = strokesOf(L, { write: w[h + 1]!, x: 0, y: 0, size: 100 }), m = matches(a, b); return [0, 0.2, 0.4, 0.6, 0.8, 1].slice(0, h ? 6 : 6).map((t, k) => <g key={`${r}${h}${k}`} transform={`translate(${60 + h * 530 + k * 86} ${190 + r * 205}) scale(.72)`}><P q={t === 0 ? a : m.map((q) => between(q, t))} /></g>); }))}</svg></AbsoluteFill>;
};
