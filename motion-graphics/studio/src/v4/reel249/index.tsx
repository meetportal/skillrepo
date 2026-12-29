import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { clamp, Control, Dots, drop, Focus, hand, layout, leave, lin, mix, Part, Scene, Sign, soft, startX, styleOf, tint, Typed, Type } from "../kits/one-control";
import { ADDRESS, CARD, DX, EDITS, film, LINE, S, T } from "./film";

const { look } = film;
const st = styleOf(film, { size: S.state });
const spamLine = layout("Sent to spam.", st), stop = spamLine.glyphs[spamLine.glyphs.length - 1]!;
const adr = LINE.st, name = styleOf(film, { size: S.name, wght: 640 });

/** A state that goes on being written: the first word stays, the others sharpen on their frame. */
const Sentence: FC<{ f: number; text: string; x: number; y: number; ats: number[]; from: number; to: number }> = ({ f, text, x, y, ats, from, to }) => {
  if (f < from || f >= to) return null;
  const words = text.split(" ");
  return (
    <>
      {words.map((w, n) => {
        const at = words.slice(0, n).join(" ").length + (n ? 1 : 0), hide = [...text].map((_, i) => i).filter((i) => i < at || i >= at + w.length);
        return f < ats[n]! ? null : <Focus key={n} t={soft(f, ats[n]! - 1, 9) * (1 - leave(f, to - 5, 5))}><Type f={f} text={text} x={x} y={y} align="l" {...st} fill={look.ink} hide={hide} /></Focus>;
      })}
    </>
  );
};

export const Closer: FC = () => {
  const f = useCurrentFrame();
  const heat = hand(f, T.warm, T.warm + 28);
  return (
    <Scene f={f} film={film}>
      {f >= T.open - 1 && (
        <Control f={f} film={film} name="card">
          {(q) => (
            <Part f={f} from={T.open + 9} to={T.end + 9}>
              <Typed f={f} base="Mailinfra" edits={[{ at: T.dotco, type: ".co", pace: 3.4 }]} seed={2} x={q.x - q.w / 2 + CARD.pad} y={q.y - q.h / 2 + 222 + drop("Mailinfra.co", name)} style={name} caretFrom={T.dotco - 14} />
            </Part>
          )}
        </Control>
      )}
      <Control
        f={f}
        film={film}
        under={(q) => heat > 0 && f < T.back + 30 && (
          <g opacity={1 - lin(f, T.back + 12, T.back + 20)}>
            <rect x={q.x - q.w / 2 - 300} y={q.y - q.h / 2 - 4} width={300 + (q.w + 100) * heat} height={q.h + 8} rx={90} fill={look.live} />
          </g>
        )}
      >
        {(q) => {
          const left = q.x - q.w / 2 + 92, base = q.y + drop("Sent", st), go = soft(f, T.spam, 14);
          const dotX = startX(spamLine, left, "l") + (stop.x0 + stop.x1) / 2, dotY = base - (stop.x1 - stop.x0) / 2;
          const near = Array.from("yourbrand.co");
          return (
            <>
              {/* the tick of "all fine" folds up into the full stop of "Sent to spam." */}
              <Part f={f} from={T.tick - 4} to={T.dive + 4}>
                <Sign f={f} x={Math.min(mix(q.x + q.w / 2 - 92 - 44, dotX, go), q.x + q.w / 2 - 70)} y={mix(q.y + 2, dotY, go)} size={92} w={mix(0.15, (stop.x1 - stop.x0) / 92, go)} states={[{ at: 0, sign: "tick" }, { at: T.spam, sign: "dot", len: 14 }]} draw={lin(f, T.tick, T.tick + 8)} color={tint(look.ink, look.live, clamp(go))} />
              </Part>
              <Sentence f={f} text="Sent to spam" x={left} y={base} ats={[-99, T.spam + 3, T.spam + 8]} from={T.spam + 3} to={T.dive + 4} />
              <Sentence f={f} text="Sent to the inbox." x={left} y={base} ats={[T.back + 6, T.inbox + 4, T.inbox + 11, T.inbox + 18]} from={T.back + 6} to={T.far + 2} />
              <Part f={f} from={ADDRESS.in} to={T.cut + 4}><Type f={f} text="you@yourbrand.co" x={LINE.x} y={LINE.y} {...adr} fill={look.ink} hide={[...Array(12)].map((_, i) => i + 4)} /></Part>
              <Part f={f} from={ADDRESS.in} to={T.back + 2}>
                <Typed f={f} base="yourbrand.co" edits={EDITS} seed={4} x={DX} y={LINE.y} style={adr} caretFrom={T.press + 8} caretTo={T.warm - 6} caret="live"
                  paint={(i, _c, id) => id >= near.length ? tint(look.live, look.ink, heat) : tint(look.ink, look.live, soft(f, T.real + 3 + i * 1.2, 10) * (1 - soft(f, T.press, 8)))} />
              </Part>
              <Part f={f} from={T.far + 6} to={T.open + 3}><Dots f={f} from={T.far + 12} x={q.x} y={q.y + 8} r={19} color="on" /></Part>
            </>
          );
        }}
      </Control>
    </Scene>
  );
};
