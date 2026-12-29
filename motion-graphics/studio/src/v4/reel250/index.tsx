import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Bead, colourIn, clamp, contrast, Control, drop, Focus, Form, formAt, formIn, hand, inkWidth, joinAll, letterOf, lin, mix, move, Part, place, pressed, Scene, Shed, soft, styleOf, tint, Type, Wheel } from "../kits/one-control";
import { DAYS, film, GROW, PAD, S, SENDW, SPACE, STACK, STEP, T, WALL, Y } from "./film";

const { look } = film, col = colourIn(look);
const line = styleOf(film, { size: S.line }), big = styleOf(film, { size: S.send }), dayst = styleOf(film, { size: S.day });
const R = 46, NIGHT = "#6A3B62", DUSK = "#E08C74";
const PATIENCE = film.says.find((s) => s.say.startsWith("Patience"))!, NAME = film.says.find((s) => s.say === "Mailinfra.co")!;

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
  // Pressed again, the whole row pushes out and is held back, a little less each time.
  if (f < T.no + 4) return T.refuse.flatMap((at, k) => {
    const u = (f - at + 1) / 9, up = u > 0 && u < 1 ? Math.sin(Math.PI * Math.pow(u, 0.75)) * (104 - 18 * k) : 0;
    return up < 1 ? [] : Array.from({ length: 7 }, (_, i) => ({ x: q.x + (i - 3) * (q.w - q.h * 0.72) / 6.6, y: q.y - q.h / 2 + R + 8 - up, r: R * 0.86 }));
  });
  if (f < T.fold) return [];
  if (f > T.nudge) return one(f, T.nudge + 12, 540, q, true);
  const few = T.drops.flatMap((at, i) => one(f, at, 540 + (i - 1) * 190, q, true));
  const days = DAYS.flatMap(({ at, n }) => Array.from({ length: n }, (_, i) => one(f, at + 4 + i * STEP, 540 + (i - (n - 1) / 2) * 108, q, false)).flat());
  const back = f >= T.land - 26 && f < T.land + 6 ? [{ x: 540, y: mix(-90, q.y - q.h / 2 - R - 6, Math.pow(lin(f, T.land - 26, T.land - 2), 1.7)) + 20 * Math.max(0, f - T.land + 2), r: R, t: 1 }] : [];
  return [...few, ...days, ...back].filter((b) => b.y > -120);
};

export const OneControl: FC = () => {
  const f = useCurrentFrame(), q0 = formAt(f, film.forms, col);
  const shake = f >= T.no && f < T.no + 24 ? 26 * Math.sin((f - T.no - 2) * 0.62) * Math.exp(-(Math.max(0, f - T.no - 2)) / 6.5) * lin(f, T.no + 1, T.no + 4) : 0;
  const q = { ...q0, x: q0.x + shake };
  const dead = f >= T.spam && f < T.again + 8 ? soft(f, T.spam, 14) * (1 - soft(f, T.again, 8)) : f >= T.off && f < T.reply + 8 ? soft(f, T.off, 10) * (1 - soft(f, T.reply, 8)) : 0;
  const opened = move(f, T.open, 18) * (1 - move(f, T.fold, 16));
  const x2 = q.x - q.w / 2 + PAD + inkWidth("Send", big) + SPACE * S.send;
  const w1 = mix(inkWidth("Sent to", line), inkWidth("Read by", line), move(f, T.read, 14));
  const left = q.x - (q.w - 160) / 2;
  const free = formIn(film, f, "free");
  // The offer is given out like the letters: one, then the next. Each hangs on the one before by a neck until it is clear of it.
  const hangFree = f >= T.free && f < T.free + 10, nudge = pressed(f, T.nudge, 2);
  const size = 1 + GROW * (move(f, T.wed, 16) + move(f, T.thu, 16) - 2 * move(f, T.sun, 20));
  // One night, after the first day's work.
  const ease = (t: number) => t * t * (3 - 2 * t), dark = ease(lin(f, T.enough + 4, T.enough + 24)) * (1 - ease(lin(f, T.tue - 4, T.tue + 14)));
  // The colour of the answer draws back into the full stop, and the full stop goes on as the point of the address.
  const [, two] = place(film, PATIENCE, q), one2 = letterOf(two!, 8), addr = place(film, NAME, { ...q, y: STACK.name.y })[0]!, dot = letterOf(addr, 9);
  const back = Math.pow(1 - lin(f, T.calm, T.calm + 14), 2.4), go = hand(f, T.name, T.name + 14);
  const point = { x: mix(one2.x, dot.x, go), y: mix(one2.y, dot.y, go) - 60 * Math.sin(Math.PI * go), r: mix(one2.w / 2 + 760 * back, dot.w / 2, go) };
  return (
    <Scene f={f} film={film} ground={dark < 0.5 ? tint(look.ground, DUSK, dark * 2) : tint(DUSK, NIGHT, dark * 2 - 1)}>
      {f >= T.free + 10 && <g transform={`translate(540 ${free.y}) scale(${1 - 0.035 * nudge}) translate(-540 ${-free.y})`}><Control f={f} film={film} name="free" /></g>}
      <Shed form={q} beads={beadsAt(f, q)} reach={76}>
        {(d) => (
          <Control f={f} film={film} form={q} d={hangFree ? joinAll(q, [free], 40) : d} lift={1 - 0.85 * dead}
            // the drop brings its colour: it runs through the control from the place where it landed
            under={() => (
              <>
                <linearGradient id="flood" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={q.y - q.h / 2} y2={q.y + q.h / 2}><stop offset="0" stopColor={tint(look.live, "#FFFFFF", 0.16)} /><stop offset="1" stopColor={tint(look.live, "#000000", 0.028)} /></linearGradient>
                {f >= T.land - 2 && f < T.reply + 22 && <circle cx={540} cy={q.y - q.h / 2 - 20} r={64 + 640 * Math.pow(lin(f, T.land - 1, T.land + 12), 1.1)} fill="url(#flood)" opacity={1 - lin(f, T.reply + 14, T.reply + 22)} />}
                {f >= T.calm - 5 && <circle cx={point.x} cy={point.y} r={point.r} fill={point.r > 60 ? "url(#flood)" : look.live} opacity={lin(f, T.calm - 5, T.calm)} />}
              </>
            )}>
            {() => (
              <>
                <Part f={f} from={T.sent + 5} to={T.spam + 2}>
                  <Wheel f={f} x={left} y={q.y} align="l" items={["Sent to", "Read by"]} stops={[{ at: T.read, to: 1, len: 18 }]} open={0} base="Sent to" row={176} style={line} />
                  <Wheel f={f} x={left + w1 + SPACE * S.line} y={q.y} align="l" items={["everyone.", "no one."]} stops={[{ at: T.read + 4, to: 1, len: 20 }]} open={0} base="Sent to" row={176} style={line} />
                </Part>
                <Part f={f} from={T.open + 5} to={T.enough + 2}>
                  <Type f={f} text="Send" x={q.x - q.w / 2 + PAD} y={q.y + drop("Send", big)} align="l" {...big} fill={look.ink} />
                  <Wheel f={f} x={x2} y={q.y} align="l" items={["it all", "all", "most", "some", "a few", "one"]} start={1} stops={[{ at: T.stops[0]!, to: 2, len: 14 }, { at: T.stops[1]!, to: 3, len: 14 }, { at: T.stops[2]!, to: 4, len: 24 }]} open={opened} row={196} base="Send" style={big} pick="live" />
                </Part>
                <Part f={f} from={T.tue + 5} to={T.reply + 2}>
                  <g transform={`translate(${q.x} ${q.y + (1 - soft(f, T.tue + 5, 12)) * 44}) scale(${size}) translate(${-q.x} ${-q.y})`}>
                  <Wheel f={f} x={q.x - 11 * soft(f, T.sun, 20)} y={q.y} items={["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday."]} stops={[{ at: T.wed, to: 1, len: 14 }, { at: T.thu, to: 2, len: 14 }, { at: T.sun, to: 5, len: 26 }]} open={0} row={236} base="Wednesday" style={dayst} color={contrast(look.on, q.fill) > contrast(look.ink, q.fill) ? "on" : "ink"} />
                  </g>
                </Part>
                {place(film, PATIENCE, q).map((l, i) => <Part key={i} f={f} from={T.calm + 8 + 5 * i} to={T.name + 2}><Type f={f} text={l.text} x={l.x} y={l.y} align={l.align} {...l.st} fill={look.ink} hide={i ? [8] : []} /></Part>)}
                <Part f={f} from={T.name + 11} to={T.end + 9}>{place(film, NAME, q).map((l, i) => <Type key={i} f={f} text={l.text} x={l.x} y={l.y} align={l.align} {...l.st} fill={look.ink} hide={[9]} />)}</Part>
              </>
            )}
          </Control>
        )}
      </Shed>
    </Scene>
  );
};
