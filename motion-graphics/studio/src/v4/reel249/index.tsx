import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Bloom, clamp, Control, Dots, drop, Grow, hand, layout, lin, mix, Part, Scene, Sign, soft, startX, styleOf, tint, Typed, Type } from "../kits/one-control";
import { ADDRESS, DX, EDITS, END, film, HEAT, LINE, S, T } from "./film";
import { letterOf } from "../kits/one-control";

const { look } = film;
const st = styleOf(film, { size: S.state });
const lastDot = (text: string) => { const l = layout(text, st), g = l.glyphs[l.glyphs.length - 1]!; return { l, dx: (g.x0 + g.x1) / 2, r: (g.x1 - g.x0) / 2 }; };
const SPAM = lastDot("Sent to spam."), INBOX = lastDot("Sent to inbox.");
const adr = LINE.st, point = letterOf(LINE, 13);

export const Closer: FC = () => {
  const f = useCurrentFrame();
  const heat = hand(f, T.warm, T.warm + 29);
  return (
    <Scene f={f} film={film}>
      {f >= T.open - 1 && <Control f={f} film={film} name="field" />}
      <Control f={f} film={film} under={(q) => f < T.warm + 30 && <Bloom form={q} x={HEAT.x} y={HEAT.y} v={heat} fill={tint("#FFD2A6", look.live, heat)} />}>
        {(q) => {
          const left = q.x - q.w / 2 + 92, base = q.y + drop("Sent", st), tick = q.x + q.w / 2 - 92 - 44;
          // the tick of "all fine" folds into the full stop of "Sent to spam.", and that stop flies on into the address
          const fold = (at: number, dot: typeof SPAM) => { const go = soft(f, at, 14); return { x: Math.min(mix(tick, startX(dot.l, left, "l") + dot.dx, go), q.x + q.w / 2 - 70), y: mix(q.y + 2, base - dot.r, go), w: mix(0.15, (2 * dot.r) / 92, go) }; };
          const a = fold(T.spam, SPAM), b = fold(T.inbox + 7, INBOX), fly = soft(f, T.dive, 11), home = soft(f, T.far, 12);
          return (
            <>
              {f >= T.tick && f < T.dive && <Sign f={f} x={a.x} y={a.y} w={a.w} size={92} states={[{ at: 0, sign: "tick" }, { at: T.spam, sign: "dot", len: 14 }]} draw={lin(f, T.tick, T.tick + 8)} />}
              {f >= T.dive && f < T.dive + 11 && <circle cx={mix(q.x - q.w / 2 + 92 + SPAM.dx - SPAM.l.x0, point.x, fly)} cy={mix(base - SPAM.r, point.y, fly)} r={mix(SPAM.r, point.w / 2, fly)} fill={look.ink} />}
              <Grow f={f} text="Sent to spam" style={st} x={left} y={base} ats={[-99, T.spam + 5, T.spam + 8]} from={T.spam + 3} to={T.dive + 1} />

              <Part f={f} from={ADDRESS.in} to={T.cut + 4}>{f < T.cut && <Type f={f} text="you@yourbrand.co" x={LINE.x} y={LINE.y} {...adr} fill={look.ink} hide={[...Array(12)].map((_, i) => i + 4)} />}</Part>
              <Part f={f} from={ADDRESS.in} to={T.back + 2}>
                <Typed f={f} base="yourbrand.co" edits={EDITS} seed={4} x={DX} y={LINE.y} style={adr} caretFrom={T.press + 8} caretTo={T.warm - 6}
                  paint={(_i, ch, id) => (id >= 12 ? tint(look.live, look.ink, clamp(heat * 6)) : ch === "." && f < T.dive + 11 ? "none" : undefined)} />
              </Part>

              <Grow f={f} text="Sent to inbox" style={st} x={left} y={base} ats={[T.back + 4, T.inbox + 12, T.inbox + 16]} from={T.back + 4} to={T.far + 1} />
              {f >= T.back + 13 && f < T.far && <Sign f={f} x={b.x} y={b.y} w={b.w} size={92} states={[{ at: 0, sign: "tick" }, { at: T.inbox + 7, sign: "dot", len: 14 }]} draw={lin(f, T.back + 13, T.back + 20)} />}
              {/* the full stop stays behind and becomes the middle one of three */}
              {f >= T.far && f < T.far + 13 && <circle cx={mix(Math.min(left + INBOX.dx - INBOX.l.x0, q.x + q.w / 2 - 70), q.x, home)} cy={mix(base - INBOX.r, q.y + 8, home)} r={mix(INBOX.r, 19, home)} fill={look.ink} opacity={mix(1, 0.35, lin(f, T.far + 6, T.far + 12))} />}
              {f >= T.far + 13 && <Part f={f} from={0} to={T.open + 3}><Dots f={f} from={T.far + 14} x={q.x} y={q.y + 8} r={19} color="on" /></Part>}
              {f < T.far + 13 && f >= T.far + 6 && [-1, 1].map((k) => <circle key={k} cx={q.x + k * 58.9} cy={q.y + 8} r={19} fill={look.ink} opacity={0.35 * clamp((f - T.far - 6) / 6)} />)}

              {f >= T.open + 12 && <Sign f={f} x={q.x + q.w / 2 - END.pad - 40 + 14 * hand(f, T.start - 2, T.start + 4) * (1 - soft(f, T.start + 5, 12))} y={q.y - q.h / 2 + 116} size={104} w={0.13} states={[{ at: 0, sign: "right" }]} draw={lin(f, T.open + 12, T.open + 20)} color="on" />}
            </>
          );
        }}
      </Control>
    </Scene>
  );
};
