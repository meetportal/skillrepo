import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Body, Control, Dots, drop, Edit, Focus, formAt, colourIn, hand, keysOf, leave, lin, mix, move, Outline, Pair, Part, Ring, Scene, Sign, Slider, soft, styleOf, Toggle, Typed, Wheel } from "../kits/one-control";
import { film, T } from "./film";

const WORDS = ["cold", "bright", "warm", "candle", "off"];
const EDITS: Edit[] = [{ at: T.field + 10, type: "ten more pages" }];
export const typing = keysOf(EDITS); // give each key its sound

export const StarterOneControl: FC = () => {
  const f = useCurrentFrame(), form = formAt(f, film.forms, colourIn(film.look));
  // The send button leaves the field, waits beside it and comes home.
  const away = move(f, T.split, 20) * (1 - move(f, T.wait, 20)), split = f >= T.split && f < T.wait + 20;
  const left = { ...form, x: form.x - 90 * away }, right = { ...form, w: 200, h: 200, r: 100, x: mix(form.x + form.w / 2 - 110, 540 + 330, away) };
  return (
    <Scene f={f} film={film}>
      {split ? (
        <Pair a={left} b={right} k={110}>
          <Part f={f} from={T.split + 5} to={T.wait + 2}><Ring x={left.x} y={left.y} r={52} w={13} v={hand(f, T.split + 6, T.wait - 4)} track={0.2} /></Part>
          <Focus t={1 - leave(f, T.wait - 2, 5)}><Sign f={f} x={right.x} y={right.y} size={96} states={[{ at: 0, sign: "up" }]} color="live" /></Focus>
        </Pair>
      ) : (
        <Control f={f} film={film}>
          {(q) => (
            <>
              <Part f={f} from={T.ring + 5} to={T.sw + 2}><Ring x={q.x} y={q.y} r={72} w={15} v={hand(f, T.ring + 6, T.tick)} track={0.18} /><Sign f={f} x={q.x} y={q.y} size={82} states={[{ at: 0, sign: "tick" }]} draw={lin(f, T.tick, T.tick + 8)} color="live" /></Part>
              <Part f={f} from={T.sw + 5} to={T.slide + 2}><Toggle f={f} x={q.x + q.w / 2 - 172} y={q.y} w={212} flips={[T.flip]} /></Part>
              <Part f={f} from={T.slide + 5} to={T.wheel + 2}><Slider x={q.x} y={q.y} w={660} v={mix(0.9, 0.3, hand(f, T.slide + 14, T.slide + 34))} /></Part>
              <Part f={f} from={T.wheel + 5} to={T.field + 2}><Wheel f={f} x={q.x} y={q.y} items={WORDS} start={0} stops={[{ at: T.wheel + 14, to: 2, len: 30 }]} row={170} style={styleOf(film, { size: 128 })} pick="live" /></Part>
              <Part f={f} from={T.field + 5} to={T.split + 2}>
                  <Typed f={f} edits={EDITS} x={q.x - q.w / 2 + 76} y={q.y + drop("ten more pages", styleOf(film, { size: 84 }))} style={styleOf(film, { size: 84 })} />
                </Part>
              {f >= T.field && f < T.split && <Body form={{ x: q.x + q.w / 2 - 82, y: q.y, w: 116, h: 116, r: 58 }} fill="live" lift={0.3} o={soft(f, T.field + 40, 9)}><Sign f={f} x={q.x + q.w / 2 - 82} y={q.y} size={60} states={[{ at: 0, sign: "up" }]} color="on" /></Body>}
              <Part f={f} from={T.wait + 20} to={T.say + 2}><Dots f={f} from={T.wait + 24} x={q.x} y={q.y} r={17} /></Part>
              {f >= T.end - 6 && <Outline form={{ ...q, w: q.w - 16, h: q.h - 16, r: q.r - 8 }} from={0} to={hand(f, T.end - 6, T.end + 30)} w={7} />}
            </>
          )}
        </Control>
      )}
    </Scene>
  );
};
