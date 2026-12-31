import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { boxOf, Cursor, Field, glide, hand, mix, pointer, press, Ripple, Select, soft, Stage, Style, Type } from "../kits/gradient-flow";

/** Five seconds: a quiet line, a cursor takes hold of the key word, the word becomes a pill, the pill opens into the card. Change the palette and the words first. */
const PALETTE = { deep: "#0B0A1E", mid: "#2A2478", lit: "#5A62D8", glow: "#5A62D8" };
const CARD = "#F6F7FB", INK = "#1C1957", WHITE = "#FFFFFF";
const quiet: Style = { size: 92, wght: 500, track: -0.022 };
const KEY: Style = { size: 230, wght: 700, italic: true, track: -0.045 };
const Y = 860;
const box = boxOf("quiet", KEY, 540, Y, 34);
const middle = (box.y0 + box.y1) / 2;

export const Starter: FC = () => {
  const f = useCurrentFrame();
  const drag = hand(f, 26, 48);
  const pill = soft(f, 62, 12);
  const open = glide(f, 92, 22);
  const p = pointer(f, [
    { at: 0, x: 900, y: 1500 },
    { at: 24, x: box.x0, y: box.y0, len: 22, arc: -90 },
    { at: 48, x: box.x1, y: box.y1, len: 22 },
    { at: 84, x: 1200, y: 1500, len: 18, arc: -50 },
  ]);
  const w = mix(box.x1 - box.x0 + 60, 1300, open), h = mix(box.y1 - box.y0, 2300, open);
  return (
    <AbsoluteFill style={{ background: PALETTE.deep, overflow: "hidden" }}>
      <Field f={f} palette={PALETTE} seed={5} calm={[540, 800, 560, 420]} />
      <Stage>
        <Type f={f} text="Keep it" x={540} y={560} {...quiet} fill={WHITE} in={{ at: [3, 9] }} out={{ at: 88 }} />
        {f < 62 && <Type f={f} text="quiet" x={540} y={Y} {...KEY} fill={WHITE} />}
        {f >= 26 && f < 62 && <Select box={{ ...box, x1: mix(box.x0, box.x1, drag), y1: mix(box.y0, box.y1, drag) }} color={WHITE} handles={soft(f, 46, 8)} />}
        {f >= 62 && (
          <g transform={`translate(540 ${mix(middle, 960, open)}) scale(${press(f, 60, 0.06)})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={mix(mix(8, h / 2, pill), 0, open)} fill={CARD} />
          </g>
        )}
        {f >= 62 && <Type f={f} text="quiet" x={540} y={Y} {...KEY} fill={INK} out={{ at: 94, len: 6 }} />}
        <Type f={f} text="and be heard." x={540} y={860} {...quiet} size={112} fill={INK} in={{ at: [104, 108, 112] }} />
        <Ripple f={f} at={60} x={p.x} y={p.y} color={WHITE} />
        {f < 84 && <Cursor f={f} {...p} clicks={[26, 60]} ink={INK} />}
      </Stage>
    </AbsoluteFill>
  );
};
