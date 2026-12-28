import { staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

export const FACE = "Hanken Flow";
/** Letters are placed by measuring, so nothing may be drawn before the face is there. */
export const faceReady = Promise.all([
  loadFont({ family: FACE, url: staticFile("fonts/flow-b-HankenGrotesk-Variable.woff2"), weight: "100 900", style: "normal" }),
  loadFont({ family: FACE, url: staticFile("fonts/flow-b-HankenGrotesk-Italic-Variable.woff2"), weight: "100 900", style: "italic" }),
]);

let ctx: CanvasRenderingContext2D | null = null;
export type Face = { size: number; weight?: number; italic?: boolean; track?: number };

/** Left edge of every letter with real kerning, and the ink box of the whole line. */
export const layout = (text: string, { size, weight = 600, italic, track = -0.025 }: Face) => {
  ctx ??= document.createElement("canvas").getContext("2d")!;
  ctx.font = `${italic ? "italic " : ""}${Math.round(weight)} 200px "${FACE}"`;
  const k = size / 200;
  const w = (s: string) => ctx!.measureText(s).width * k;
  const xs = [...text].map((c, i) => w(text.slice(0, i + 1)) - w(c) + i * track * size);
  const m = ctx.measureText(text);
  const left = -m.actualBoundingBoxLeft * k;
  const right = m.actualBoundingBoxRight * k + (text.length - 1) * track * size;
  return { xs, left, right, width: right - left };
};

export type LetterState = { o?: number; dx?: number; dy?: number };
/** One line of type. x is the ink edge (left) or the ink centre. y is the baseline. */
export const Line: React.FC<Face & { text: string; x: number; y: number; fill: string; center?: boolean; letter?: (i: number, n: number) => LetterState; skip?: number[]; o?: number }> = ({ text, x, y, fill, center, letter, skip, o = 1, ...face }) => {
  const l = layout(text, face);
  const x0 = center ? x - l.left - l.width / 2 : x - l.left;
  return (
    <g opacity={o} fill={fill} fontFamily={FACE} fontSize={face.size} fontWeight={Math.round(face.weight ?? 600)} fontStyle={face.italic ? "italic" : "normal"} style={{ fontVariantLigatures: "none" }}>
      {[...text].map((c, i) => {
        const s = letter?.(i, text.length) ?? {};
        if (c === " " || s.o === 0 || skip?.includes(i)) return null;
        return <text key={i} x={x0 + (l.xs[i] ?? 0) + (s.dx ?? 0)} y={y + (s.dy ?? 0)} opacity={s.o ?? 1}>{c}</text>;
      })}
    </g>
  );
};
