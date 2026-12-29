import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Bead, colourIn, clamp, Control, drop, Focus, Form, formAt, formIn, inkWidth, joinAll, lin, mix, move, Part, pressed, Scene, Shed, soft, styleOf, tint, Type, Wheel } from "../kits/one-control";
import { DAYS, film, LEFT, PAD, S, SENDW, SPACE, T, WALL, Y } from "./film";

const { look } = film, col = colourIn(look);
const line = styleOf(film, { size: S.line }), big = styleOf(film, { size: S.send }), dayst = styleOf(film, { size: S.day });
const R = 46;

/** the whole list at once: a wall, row behind row, straight out of the frame */
const wall = (f: number, q: Form): Bead[] => WALL.flatMap((at) => {
  const u = f - at + 4;
  if (u <= 0) return [];
  const up = 13 * Math.min(u, 4) + 58 * Math.max(0, u - 4), wide = mix(100, 118, clamp(up / 420));
  return Array.from({ length: 9 }, (_, i) => ({ x: 540 + (i - 4) * wide, y: q.y - q.h / 2 + R + 8 - up, r: R * clamp(0.6 + u / 12) }));
});
/** one drop: swells out of the edge, hangs, lets go on `at`, takes its colour and rises */
const one = (f: number, at: number, x: number, q: Form, calm: boolean): Bead[] => {
  const u = f - at + (calm ? 12 : 7);
  if (u < 0) return [];
  const y0 = q.y - q.h / 2 + R + 14, away = calm ? 134 * soft(u, 0, 15) + 0.42 * Math.max(0, u - 9) ** 2 : 9 * u + 0.75 * u * u;
  return [{ x, y: y0 - away, r: R * clamp(0.6 + u / 20), t: lin(f, at + 1, at + 7) }];
};
const beadsAt = (f: number, q: Form): Bead[] => {
  if (f < T.sent + 22) return wall(f, { ...q, y: Y, h: 372 });
  if (f < T.fold) return [];
  const few = T.drops.flatMap((at, i) => one(f, at, 540 + (i - 1) * 190, q, true));
  const days = DAYS.flatMap(({ at, n }) => Array.from({ length: n }, (_, i) => one(f, at + 4 + i * 4, 540 + (i - (n - 1) / 2) * 122, q, false)).flat());
  const back = f >= T.land - 26 && f < T.land + 6 ? [{ x: 540, y: mix(-90, q.y - q.h / 2 - R - 6, Math.pow(lin(f, T.land - 26, T.land - 2), 1.7)) + 20 * Math.max(0, f - T.land + 2), r: R, t: 1 }] : [];
  return [...few, ...days, ...back].filter((b) => b.y > -120);
};

export const OneControl: FC = () => {
  const f = useCurrentFrame(), q0 = formAt(f, film.forms, col);
  const shake = f >= T.no && f < T.no + 24 ? 26 * Math.sin((f - T.no - 2) * 0.62) * Math.exp(-(Math.max(0, f - T.no - 2)) / 6.5) * lin(f, T.no + 1, T.no + 4) : 0;
  const q = { ...q0, x: q0.x + shake };
  const dead = f >= T.spam && f < T.again + 8 ? soft(f, T.spam, 14) * (1 - soft(f, T.again, 8)) : f >= T.sun && f < T.reply + 8 ? soft(f, T.sun, 14) * (1 - soft(f, T.reply, 8)) : 0;
  const opened = move(f, T.open, 18) * (1 - move(f, T.fold, 16));
  const x2 = q.x - q.w / 2 + PAD + inkWidth("Send", big) + SPACE * S.send;
  const w1 = mix(inkWidth("Sent to", line), inkWidth("Read by", line), move(f, T.read, 14));
  const left = q.x - (q.w - 160) / 2;
  const free = formIn(film, f, "free"), pay = formIn(film, f, "pay");
  // The offer is given out like the letters: one, then the next. Each hangs on the one before by a neck until it is clear of it.
  const hangFree = f >= T.free && f < T.free + 10, hangPay = f >= T.pay && f < T.pay + 10, nudge = pressed(f, T.nudge, 2);
  return (
    <Scene f={f} film={film}>
      {f >= T.pay + 10 && <Control f={f} film={film} name="pay" />}
      {f >= T.free + 10 && <g transform={`translate(540 ${free.y}) scale(${1 - 0.035 * nudge}) translate(-540 ${-free.y})`}><Control f={f} film={film} name="free" d={hangPay ? joinAll(free, [pay], 40) : undefined} /></g>}
      <Shed form={q} beads={beadsAt(f, q)} reach={76}>
        {(d) => (
          <Control f={f} film={film} form={q} d={hangFree ? joinAll(q, [free], 40) : d} lift={1 - 0.85 * dead}
            // the drop brings its colour: it runs through the control from the place where it landed
            under={() => f >= T.land - 2 && f < T.reply + 16 && <circle cx={540} cy={q.y - q.h / 2 - 20} r={64 + 620 * Math.pow(lin(f, T.land - 1, T.land + 13), 1.3)} fill={look.live} />}>
            {() => (
              <>
                <Part f={f} from={T.sent + 5} to={T.spam + 2}>
                  <Wheel f={f} x={left} y={q.y} align="l" items={["Sent to", "Read by"]} stops={[{ at: T.read, to: 1, len: 18 }]} open={0} base="Sent to" row={120} style={line} />
                  <Wheel f={f} x={left + w1 + SPACE * S.line} y={q.y} align="l" items={["everyone.", "no one."]} stops={[{ at: T.read + 4, to: 1, len: 20 }]} open={0} base="Sent to" row={120} style={line} />
                </Part>
                <Part f={f} from={T.open + 5} to={T.enough + 2}>
                  <Type f={f} text="Send" x={q.x - q.w / 2 + PAD} y={q.y + drop("Send", big)} align="l" {...big} fill={look.ink} />
                  <Wheel f={f} x={x2} y={q.y} align="l" items={["all", "most", "some", "a few", "one"]} stops={[{ at: T.stops[0]!, to: 1, len: 14 }, { at: T.stops[1]!, to: 2, len: 14 }, { at: T.stops[2]!, to: 3, len: 24 }]} open={opened} row={196} base="Send" style={big} pick="live" />
                </Part>
                <Part f={f} from={T.tue + 5} to={T.reply + 2}>
                  <Wheel f={f} x={q.x} y={q.y} items={["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday."]} stops={[{ at: T.wed, to: 1, len: 14 }, { at: T.thu, to: 2, len: 14 }, { at: T.sun, to: 5, len: 26 }]} open={0} row={170} base="Wednesday" style={dayst} color={tint(look.ink, look.on, dead)} />
                </Part>
              </>
            )}
          </Control>
        )}
      </Shed>
    </Scene>
  );
};
