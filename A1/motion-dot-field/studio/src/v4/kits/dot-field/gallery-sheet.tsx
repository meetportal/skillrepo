import { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { board, convoy, over } from "./convoy";
import { band, box, closed, crowd, disc, Dots, dotsOf, grid, inside, Layout, lightSource, Look, minus, most, ring, ripple, rows, swell, textSource, waveSource, word } from ".";

const look: Look = { ground: "#E8E4DA", dot: "#26313F", accent: "#E2553A" };
/** Every layout of the kit once, with its call. */
export const DotFieldGallery: FC = () => {
  const field = grid({ cols: 46, rows: 26, gap: 23, kind: "offset", dot: 3 });
  const train = convoy({ path: [[-300, 860], [900, 860], [900, 1060], [-300, 1060]], wide: 138, cars: [{ len: 230 }, { len: 230, c: "accent" }, { len: 230 }, { len: 230 }], head: () => 2100 });
  const cells: [string, Layout][] = [
    ["word, gap 11", word("Late", { width: 900, gap: 11, wght: 800 })], ["word, long", word("remember", { width: 900, gap: 11, wght: 800 })],
    ["swell + textSource", swell(field, textSource("slow", { width: 900, y: 960, soft: 24 }), { min: 3, max: 12 })],
    ["swell + most(wave, ripple)", swell(field, most(waveSource({ angle: 20 }), ripple({ at: -14, x: 700, y: 900 })), { min: 3, max: 11 })],
    ["swell + lightSource, c", swell(field, lightSource({ x: 620, y: 960, r: 170 }), { min: 3, max: closed(23), c: "accent", on: lightSource({ x: 620, y: 960, r: 90, soft: 60 }) })],
    ["swell, ring: 0.7", swell(grid({ cols: 22, rows: 11, gap: 46, dot: 9 }), textSource("Go", { width: 760, y: 960, soft: 50 }), { max: 16, ring: 0.72 })],
    ["ring, rows 3", ring({ r: 180, rows: 3, gap: 22, dot: 6.5 })], ["board + convoy", board(field, [{ at: 0, state: (x, y, f) => over({ r: 3 }, train(x, y, f, 3, 11)) }])],
    ["crowd", crowd({ n: 380, gap: 25 })], ["rows", rows([{ n: 48, x: 120, y: 740, cols: 12, gap: 26 }, { n: 48, x: 500, y: 740, cols: 12, gap: 26, c: "accent" }, { n: 20, x: 880, y: 740, cols: 5, gap: 26, h: 0.7 }])],
    ["band", band({ head: () => 900, path: (x) => 820 + 40 * Math.sin(x / 150), n: 30, rows: 3, gap: 24 })],
    ["inside(minus(..))", inside(minus(box(540, 820, 700, 420, 60), disc(660, 820, 130)), { gap: 20 })],
  ];
  const cell = (k: number, name: string, l: Layout): ReactNode => (
    <g key={name} transform={`translate(${20 + (k % 3) * 350} ${30 + Math.floor(k / 3) * 470}) scale(0.32)`}>
      <g transform={`translate(0 ${-280 - (l.name === "grid" ? 120 : 0)})`}><Dots dots={dotsOf(l, 0)} look={look} /></g>
      <text x={40} y={1330} fontSize={62} fill={look.dot} fontFamily="monospace">{name}</text>
    </g>
  );
  return <AbsoluteFill style={{ background: look.ground }}><svg width={1080} height={1920}>{cells.map(([n, l], k) => cell(k, n, l))}</svg></AbsoluteFill>;
};
