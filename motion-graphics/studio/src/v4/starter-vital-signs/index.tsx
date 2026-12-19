import { AbsoluteFill, random, Sequence, useCurrentFrame } from "remotion";
import { clamp, inOut, lin } from "../craft";
import { ALERT, AlarmRow, DIM, Flash, Heart, lastBeat, MONO, Monitor, OK, Readout, rhythm, Trace, WARN } from "../kits/vitals";
import { EndCard } from "../reel09/endcard";
import { DURATION, END_AT, S_FIX, S_FLAT, SHOCK, t } from "./timing";

const RHYTHM = rhythm(
  [
    { from: -200, interval: 24 },
    { from: t(12), interval: 16, amp: 1.1 },
    { from: t(14), interval: 12, amp: 1.15 },
    { from: t(16), interval: [8, 22], amp: 1.1 },
    { from: t(18), interval: 9, amp: 1.2 },
    { from: SHOCK + 14, interval: 26 },
    { from: t(35), interval: 23 },
  ],
  DURATION,
  [[t(21) - 4, SHOCK + 14]],
  [SHOCK],
);

const ROWS = [
  { at: t(11), text: "ONE DOMAIN", fixAt: t(30), fix: "SEPARATE DOMAINS" },
  { at: t(16), text: "NO WARM-UP", fixAt: t(32), fix: "WARM-UP" },
  { at: t(18), text: "NO LIMITS", fixAt: t(33), fix: "SAFE LIMITS" },
];

export const VitalSigns: React.FC = () => {
  const f = useCurrentFrame();
  const color = f < t(12) ? OK : f < t(18) ? WARN : f < SHOCK ? ALERT : OK;
  const flat = f >= t(21) - 4 && f < SHOCK;
  const alarm = f >= t(18) && f < SHOCK ? (Math.floor(f / 8) % 2 ? 1 : 0.35) : 0;
  const zoomIn = 1.14 - 0.14 * inOut(lin(f, 0, S_FLAT - 120));
  const flatPush = 0.08 * inOut(lin(f, S_FLAT, S_FLAT + 24)) * (1 - inOut(lin(f, S_FIX, S_FIX + 20)));
  const scale = zoomIn + flatPush;
  const jolt = f >= SHOCK && f < SHOCK + 9 ? (1 - (f - SHOCK) / 9) * 16 : 0;
  const charge = clamp((f - t(26)) / (SHOCK - t(26)));
  return (
    <AbsoluteFill style={{ background: "#0E1013", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "540px 650px", transform: `translate(${jolt ? (random(`vx${f}`) - 0.5) * 2 * jolt : 0}px, ${jolt ? (random(`vy${f}`) - 0.5) * 2 * jolt : 0}px) scale(${scale})` }}>
        <Monitor alarm={alarm}>
          <div style={{ position: "absolute", left: 40, top: 34, fontFamily: MONO, fontWeight: 800, fontSize: 46, color: OK, opacity: 0.85, letterSpacing: "0.04em" }}>PATIENT: YOUR DOMAIN</div>
          <div style={{ position: "absolute", left: 30, right: 30, top: 110, height: 2, background: "rgba(57,255,138,0.25)" }} />
          <Trace f={f} rhythm={RHYTHM} x={30} y={130} w={860} h={500} color={color} />
          <div style={{ position: "absolute", left: 30, right: 30, top: 670, height: 2, background: "rgba(57,255,138,0.25)" }} />
          <Heart f={f} beat={lastBeat(f, RHYTHM)} color={flat ? DIM : color} x={40} y={718} size={110} />
          <Readout
            f={f}
            x={190}
            y={708}
            items={[
              { at: 0, text: "STEADY", color: OK },
              { at: t(12), text: "STRAINED", color: WARN },
              { at: t(16), text: "IRREGULAR", color: WARN },
              { at: t(18), text: "CRITICAL", color: ALERT, blink: true },
              { at: t(21), text: "FLATLINE", color: ALERT, blink: true },
              { at: t(24), text: "SENT TO SPAM", color: ALERT },
              { at: t(25), text: "CHARGING", color: WARN },
              { at: SHOCK, text: "RECOVERING", color: OK },
              { at: t(36), text: "HEALTHY", color: OK },
            ]}
          />
          {f >= t(25) && f < SHOCK + 4 ? (
            <div style={{ position: "absolute", left: 190, top: 826, width: 660, height: 22, borderRadius: 11, background: "rgba(255,197,61,0.18)" }}>
              <div style={{ width: `${charge * 100}%`, height: "100%", borderRadius: 11, background: WARN, boxShadow: `0 0 16px ${WARN}` }} />
            </div>
          ) : null}
          {ROWS.map((r, i) => (
            <AlarmRow key={r.text} f={f} at={r.at} text={r.text} fixAt={r.fixAt} fix={r.fix} x={30} y={920 + i * 130} w={860} />
          ))}
        </Monitor>
      </AbsoluteFill>
      <Flash f={f} at={SHOCK} />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email with", "a *steady pulse.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};
