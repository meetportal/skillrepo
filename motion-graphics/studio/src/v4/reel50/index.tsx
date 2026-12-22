import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";
import { calCam, Column, cellBox, CellFill, Chip, Desk, GOOD, GridLines, HEAD_H, heat, INK, kick, Lamp, Pad, Plane, PlaneStamp, PLANE, Rewind, ScreenStamp, SPIKE, Tick, WARM } from "../kits/calendar";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_DAYS, S_FIX, S_READY, S_REWIND, S_SPAM, t } from "./timing";

const DAYS = 30;
const FIRST = 4;
const cellOf = (d: number) => d + FIRST;

const fillAt = (d: number) => {
  if (d < 7) return t(14) + d * 5;
  if (d < 14) return t(18) + (d - 7) * 4;
  if (d < 21) return t(22) + (d - 14) * 10;
  return t(28) + (d - 21) * 3;
};

const barH = (d: number) => 24 + d * 3;

const SpamPill: React.FC<{ f: number }> = ({ f }) => {
  if (f < t(10) || f >= t(12) + 6) return null;
  const p = backOut(lin(f, t(10), t(10) + 12));
  return (
    <div style={{ position: "absolute", right: 40, top: 60, padding: "8px 28px", borderRadius: 999, background: SPIKE, color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 56, transform: `scale(${p})`, transformOrigin: "100% 50%", boxShadow: "0 10px 20px rgba(0,0,0,0.18)" }}>
      SPAM
    </div>
  );
};

export const WarmupCalendar: React.FC = () => {
  const f = useCurrentFrame();
  const rise = expoOut(lin(f, t(3), t(7)));
  const back = inOut(lin(f, t(12), t(12) + 26));
  const spikeH = 640 * rise * (1 - back) * (1 + Math.sin(f / 3) * 0.01 * rise);
  const cam = calCam(f, [
    { at: -20, x: 560, y: 900, s: 1.03, r: -1 },
    { at: t(3), x: 540, y: 780, s: 1.03, r: -0.5 },
    { at: S_SPAM, x: 540, y: 780, s: 1.0, r: 0 },
    { at: t(11) - 4, x: 540, y: 790, s: 1.03, r: -1 },
    { at: S_REWIND + 10, x: 540, y: 1000, s: 1.06, r: 0 },
    { at: S_DAYS + 30, x: 540, y: 1040, s: 1.1, r: 0.6 },
    { at: S_FIX, x: 540, y: 980, s: 1.06, r: 0 },
    { at: S_READY, x: 540, y: 1010, s: 1.09, r: -0.5 },
    { at: t(30), x: 540, y: 990, s: 1.05, r: 0 },
  ]);
  const ready = expoOut(lin(f, t(30), t(30) + 14));
  return (
    <AbsoluteFill style={{ background: "#21150D", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
        <AbsoluteFill style={{ transform: kick(f, [t(11), t(30)], 8) }}>
          <Desk />
          <Plane>
            <Pad>
              <div style={{ position: "absolute", left: 40, top: 40, fontFamily: SANS, fontWeight: 900, fontSize: 88, color: INK, letterSpacing: "-0.01em", lineHeight: 1.1 }}>NAYA INBOX</div>
              <SpamPill f={f} />
              <div style={{ position: "absolute", left: 40, right: 40, top: 152, display: "flex", flexWrap: "wrap", gap: 14 }}>
                {f >= t(22) ? <Chip f={f} at={t(22)} text="ALAG DOMAINS" /> : null}
                {f >= t(24) ? <Chip f={f} at={t(24)} text="WARM-UP" color={WARM} /> : null}
                {f >= t(26) ? <Chip f={f} at={t(26)} text="SAFE LIMITS" /> : null}
              </div>
              <GridLines first={FIRST} days={DAYS} />
              <CellFill i={cellOf(0)} f={f} at={-8} color="#FFC2C7" outAt={t(12) + 4} />
              {Array.from({ length: DAYS }, (_, d) => (
                <CellFill key={d} i={cellOf(d)} f={f} at={fillAt(d)} color={heat(d / (DAYS - 1))} />
              ))}
              {Array.from({ length: DAYS }, (_, d) => (
                <Tick key={d} i={cellOf(d)} f={f} at={d < 7 ? t(18) + d * 2 : fillAt(d) + 5} />
              ))}
              {Array.from({ length: DAYS }, (_, d) => {
                const b = cellBox(cellOf(d));
                const h = barH(d) * expoOut(lin(f, fillAt(d), fillAt(d) + 12));
                return <Column key={d} x={b.cx + 14} y={b.cy + 40} w={52} h={h} />;
              })}
              <Column x={cellBox(cellOf(0)).cx + 24} y={cellBox(cellOf(0)).cy + 40} w={96} h={spikeH} color={SPIKE} top="#FF9AA3">
                {f >= t(6) && f < t(12) + 10 ? (
                  <div style={{ position: "absolute", left: 0, bottom: 16, transform: `translateX(-62%) scale(${backOut(lin(f, t(6), t(6) + 10)) * (1 - back)})`, transformOrigin: "62% 100%", padding: "10px 26px", background: SPIKE, color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 62, borderRadius: 16, whiteSpace: "nowrap", boxShadow: "0 12px 24px rgba(0,0,0,0.3)" }}>HAZAARON EMAILS</div>
                ) : null}
              </Column>
              <PlaneStamp f={f} at={t(11)} x={PLANE.w / 2} y={HEAD_H + 260} text="SPAM" size={190} rot={-12} outAt={t(12) + 6} />
              <div style={{ position: "absolute", inset: -6, borderRadius: 24, boxShadow: `0 0 ${80 * ready}px ${20 * ready}px rgba(48,200,152,${0.55 * ready})`, pointerEvents: "none", opacity: clamp(ready) }} />
            </Pad>
          </Plane>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
        <ScreenStamp f={f} at={t(30)} x={540} y={1170} text="INBOX READY" size={124} />
      </AbsoluteFill>
      <Rewind f={f} at={t(12)} len={28} />
      <Lamp />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Dheere dheere,", "*inbox ready.*"]} proof={["Alag domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};
