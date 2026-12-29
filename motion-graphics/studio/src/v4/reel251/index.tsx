import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Body, clamp, Control, drop, Focus, formIn, inkWidth, leave, lin, mix, move, Part, pathOf, Scene, settle, Sign, soft, styleOf, tint, Type, Typed, Wheel } from "../kits/one-control";
import { DOMAINS, EDITS, film, STOPS, T } from "./film";

const st = (size: number) => styleOf(film, { size });
const { body, ink, ground } = film.look;
const QUIET = tint(body, ink, 0.66), FLUSH = tint(ground, body, 0.07), PALE = tint(ground, body, 0.94);
/** A line set on its optical middle, not on its baseline. */
const Word: FC<{ f: number; text: string; x: number; y: number; size: number; align?: "l" | "c" | "r"; fill?: string; hide?: number[] }> = ({ f, text, x, y, size, align = "c", fill = ink, hide }) => (
  <Type f={f} text={text} x={x} y={y + drop(text, st(size))} align={align} {...st(size)} fill={fill} hide={hide} />
);
const LABEL = "OK mat dabao.", at = [...LABEL].map((_, i) => i), WORDS = [[3, 4, 5], [7, 8, 9, 10, 11, 12]];
const okShift = inkWidth(LABEL, st(92)) / 2 - inkWidth("OK", st(92)) / 2;

export const OkMatDabao: FC = () => {
  const f = useCurrentFrame(), card = formIn(film, f), btn = formIn(film, f, "btn");
  const flush = clamp(settle(f, T.flush, 16)), gone = move(f, T.leave, 18), one = settle(f, T.one, 16), big = move(f, T.main, 20);
  // rows of the open card
  const rows = [{ t: "Cold email", y: 675 }, { t: "Invoice", y: mix(825, 902, gone) }, { t: "Support", y: mix(975, 1018, gone) }];
  const details = f < T.drain + 16 ? { x: 540, y: card.y + card.h / 2 - 95 } : { x: btn.x, y: btn.y };
  const isMain = f >= T.main && f < T.reply, dColor = f < T.drain ? QUIET : tint(QUIET, ink, soft(f, T.drain, 12));
  return (
    <Scene f={f} film={film}>
      {f >= T.reply && f < T.reply + 8 && <path d={pathOf({ w: 900, h: 360, r: 104 })} transform="translate(540 810)" fill={FLUSH} opacity={1 - lin(f, T.reply, T.reply + 8)} />}
      <Control f={f} film={film} form={isMain ? { ...card, fill: tint(body, FLUSH, flush) } : undefined} lift={isMain ? 1 - flush : 1} kind={isMain && flush > 0.995 ? "flat" : "raised"}>
        {(q) => (
          <>
            {f < T.shrink + 2 && <Focus t={1 - leave(f, T.shrink - 3, 5)}><Typed f={f} base="Cold" edits={EDITS} x={q.x - q.w / 2 + 92} y={q.y + drop("Cold email", st(108))} style={st(108)} caret="ink" caretTo={T.send} /></Focus>}
            <Part f={f} from={T.mat - 12} to={T.details + 2}><Body form={{ x: 540, y: q.y + q.h / 2 - 290, w: 720, h: 196, r: 98 }} kind="well" /></Part>
            {rows.map((r, i) => {
              const a = T.details + 12 + 6 * i, t = soft(f, a, 12);
              return f < a || (i === 0 && f >= T.lift) ? null : <Focus key={r.t} t={(1 - leave(f, T.main - 3, 5)) * t}><Word f={f} text={r.t} x={152} y={r.y + (1 - t) * 22} size={62} align="l" /></Focus>;
            })}
            {[750, 900].map((y, i) => <rect key={y} x={152} y={y} width={776 * soft(f, T.details + 14 + 6 * i, 16)} height={2.5} fill={ink} opacity={0.14 * (1 - clamp(settle(f, T.one, 12)))} />)}
          </>
        )}
      </Control>
      <Control f={f} film={film} name="btn">
        {(b) => (
          <>
            {f < T.shrink + 6 && <Focus t={1 - leave(f, T.shrink, 6)}><Sign f={f} x={b.x} y={b.y - 150 * leave(f, T.send + 2, 8)} size={88} states={[{ at: 0, sign: "up" }]} color="on" /></Focus>}
            <Part f={f} from={T.wheel + 3} to={T.main + 2}><Wheel f={f} x={b.x} y={b.y} items={DOMAINS} stops={STOPS} row={148} style={st(94)} /></Part>
            <Part f={f} from={T.main + 5} to={T.reply + 3}><Word f={f} text={DOMAINS[2]!} x={b.x} y={b.y} size={62} /></Part>
          </>
        )}
      </Control>
      {/* words that the live button passes under */}
      {f >= T.mat && f < T.details + 2 && (
        <Focus t={1 - leave(f, T.details - 3, 5)}>
          <Word f={f} text={LABEL} x={540 + okShift * (1 - settle(f, T.mat, 12))} y={890} size={92} hide={at.slice(2)} />
          {WORDS.map((w, i) => <Focus key={i} t={soft(f, [307, 311][i]! - 1, 8)}><Word f={f} text={LABEL} x={540} y={890} size={92} hide={at.filter((k) => !w.includes(k))} /></Focus>)}
        </Focus>
      )}
      {[[T.err1 + 6, T.close1 + 2], [T.err2, T.close2 + 2], [T.err3, T.one + 2]].map(([a, z]) => (
        <Part key={a} f={f} from={a!} to={z!}>
          <Word f={f} text="Details" x={details.x - 28} y={details.y} size={56} fill={dColor} />
          <Sign f={f} x={details.x + 98} y={details.y + 4} size={40} w={0.17} turn={180 * settle(f, T.details, 18)} states={[{ at: 0, sign: "fold" }]} color={dColor} />
        </Part>
      ))}
      {/* the domain: three times, then once, then the only thing left */}
      {f >= T.details + 12 && f < T.reply && [675, 825, 975].map((y, i) => {
        const a = T.details + 14 + 6 * i, t = soft(f, a, 12);
        if (f < a || (i !== 1 && f >= T.one + 16)) return null;
        return <Focus key={i} t={t * (1 - leave(f, T.reply - 5, 5))}><Word f={f} text="yourbrand.co" x={mix(733.5, 540, big)} y={mix(y + (1 - t) * 22, mix(mix(825, 960, gone), 846, big), one)} size={mix(62, 118, big)} fill={big > 0 ? tint(ink, PALE, flush) : ink} /></Focus>;
      })}
      {f >= T.lift && f < T.wheel + 2 && <Focus t={1 - leave(f, T.wheel - 3, 5)}><Word f={f} text="Cold email" x={mix(303.5, 540, gone)} y={mix(675, 520, gone)} size={mix(62, 116, gone)} /></Focus>}
      <Part f={f} from={T.main + 7} to={T.flush + 1}><Word f={f} text="Main domain" x={540} y={card.y - 84} size={60} fill={QUIET} /></Part>
      <Part f={f} from={T.flush + 1} to={T.reply}><Word f={f} text="Haath mat lagao." x={540} y={card.y - 84} size={68} fill={tint(ink, PALE, flush)} /></Part>
    </Scene>
  );
};
