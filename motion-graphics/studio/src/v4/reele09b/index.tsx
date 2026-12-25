import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { EndCard } from "./endcard";
import { CREAM, Check, Choice, DEEP_GREEN, Dots, GREEN, Gauge, INK, NAVY, Panel, RED, Rays, Ring, Shake, Splat, Stamp, Toggle, Word, YELLOW, clamp, expoOut, inOut, pop, ramp, snap } from "./parts";
import { END_AT, FACT, FWD, Q1, Q2, Q3, t, tEnd } from "./timing";

const Banner: React.FC<{ f: number; inAt: number; out: number }> = ({ f, inAt, out }) => {
  const s = snap(f - inAt);
  const gone = ramp(f, out, out + 8, inOut);
  if (f < inAt || gone >= 1) return null;
  const dip = ramp(f, Q3 - 9, Q3 - 4, inOut) * (1 - ramp(f, Q3 + 6, Q3 + 12, inOut));
  return (
    <div style={{ position: "absolute", top: 268, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - dip, transform: `translateY(${(1 - s) * -160 - gone * 160 - dip * 40}px)` }}>
      <div style={{ height: 124, padding: "0 54px", borderRadius: 62, background: NAVY, border: "3px solid rgba(255,255,255,0.16)", display: "flex", alignItems: "center", gap: 20, fontFamily: SANS, fontWeight: 900, fontSize: 66, color: CREAM, boxShadow: "0 14px 34px rgba(8,16,36,0.35)" }}>
        <span style={{ color: RED }}>MYTH</span>
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 62 }}>ya</span>
        <span style={{ color: GREEN }}>FACT</span>
        <span style={{ color: C.accent, marginLeft: -12 }}>?</span>
      </div>
    </div>
  );
};

const Title: React.FC<{ f: number }> = ({ f }) => {
  const slam = (at: number) => {
    const k = f - at;
    return { s: k < 0 ? 0 : 1.7 - 0.7 * clamp(snap(k)), op: clamp(k / 2) };
  };
  const a = slam(-3);
  const b = slam(t(1) - 2);
  const c = slam(t(2) - 2);
  const lift = ramp(f, Q1 - 9, Q1 + 1, inOut);
  return (
    <Panel color={NAVY}>
      <Rays f={f} color={C.navyTop} count={20} cy={900} speed={0.25} />
      <Dots color="#FFFFFF" opacity={0.05} shift={f * 0.6} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", transform: `translateY(${-lift * 520}px) scale(${1 - lift * 0.3})`, transformOrigin: "50% 0%" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 230, lineHeight: 1, color: RED, letterSpacing: "-0.02em", transform: `scale(${a.s}) rotate(-4deg)`, opacity: a.op, textShadow: "0 18px 0 rgba(0,0,0,0.25)" }}>MYTH</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 130, lineHeight: 1.15, color: CREAM, transform: `scale(${b.s})`, opacity: b.op }}>ya</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 216, lineHeight: 1, color: GREEN, letterSpacing: "-0.02em", transform: `scale(${c.s}) rotate(3deg)`, opacity: c.op, textShadow: "0 18px 0 rgba(0,0,0,0.25)" }}>
          FACT<span style={{ color: C.accent }}>?</span>
        </div>
      </div>
    </Panel>
  );
};

const Strike: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  if (f < at) return null;
  const k = ramp(f, at, at + 7);
  return <div style={{ position: "absolute", left: -10, top: "50%", height: 12, width: `calc(${k * 100}% - ${k * 6}px)`, background: RED, borderRadius: 6, transform: "rotate(-1.5deg)", transformOrigin: "0 50%" }} />;
};

const Envelope: React.FC<{ x: number; y: number; s: number; r: number; color: string }> = ({ x, y, s, r, color }) => (
  <svg width={110} height={78} viewBox="0 0 110 78" style={{ position: "absolute", left: x - 55, top: y - 39, transform: `scale(${s}) rotate(${r}deg)` }}>
    <rect x={3} y={3} width={104} height={72} rx={12} fill="#FFFFFF" stroke={color} strokeWidth={6} />
    <path d="M 8 12 L 55 46 L 102 12" fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

const CARD_LINES = [
  { words: ["Reply", "nahi,"], accent: -1 },
  { words: ["toh", "copy"], accent: 1 },
  { words: ["kharab?"], accent: -1 },
];

const Question1: React.FC<{ f: number }> = ({ f }) => {
  const wipe = ramp(f, Q1 - 10, Q1 - 1, inOut);
  const flipIn = pop(f - (Q1 - 6));
  const flipOut = ramp(f, Q2 - 12, Q2 - 2, (x) => x * x);
  const stamp = t(8);
  const burn = ramp(f, t(10), t(10) + 10);
  const send = t(5);
  const chipShake = f >= send && f < stamp ? Math.sin(f * 1.9) * 4 * ramp(f, send, send + 10) : 0;
  const fadeAll = 1 - ramp(f, Q2 - 10, Q2 - 2, inOut);
  if (f < Q1 - 12 || f >= Q2 + 2) return null;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }}>
      <Panel color={CREAM}>
        <Dots color={INK} opacity={0.06} />
        <div style={{ position: "absolute", inset: 0, transform: Shake(f, stamp, 16) }}>
          <div style={{ position: "absolute", left: 80, top: 430, width: 920, height: 590, perspective: 1800 }}>
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 46,
                background: "#FFFFFF",
                boxShadow: `0 ${18 + 22 * flipIn}px ${36 + 40 * flipIn}px rgba(20,24,40,${0.08 + 0.1 * flipIn}), 0 2px 0 rgba(20,24,40,0.05)`,
                transform: `rotateY(${(1 - flipIn) * -95 + flipOut * 92}deg)`,
                transformOrigin: "50% 50%",
                padding: "48px 64px",
                boxSizing: "border-box",
                opacity: clamp(flipIn * 3) * (1 - clamp((flipOut - 0.85) * 8)),
              }}
            >
              <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 150, lineHeight: 0.6, color: C.accent, height: 60 }}>“</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 100, lineHeight: 1.1, color: INK, marginTop: 22 }}>
                {CARD_LINES.map((line, li) => (
                  <div key={li}>
                    <div style={{ position: "relative", display: "inline-block" }}>
                      {line.words.map((w, wi) => (
                        <Word key={w} text={w} f={f} at={Q1 - 4 + li * 2 + wi} color={wi === line.accent ? C.brandOrange : INK} />
                      ))}
                      <Strike f={f} at={stamp + 3 + li * 4} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {Array.from({ length: 9 }, (_, i) => {
            const at = send + i * 3;
            const k = ramp(f, at, at + 12, expoOut);
            if (f < at || f >= stamp + 6) return null;
            const fromX = i % 2 === 0 ? -80 : 1160;
            const fromY = 980 + (i % 3) * 80;
            const x = fromX + (540 - fromX) * k;
            const y = fromY + (1136 - fromY) * k;
            return <Envelope key={i} x={x} y={y} s={1.3 - 0.9 * k} r={(1 - k) * (i % 2 ? -30 : 30)} color={INK} />;
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", justifyContent: "center", opacity: fadeAll }}>
            <div
              style={{
                height: 112,
                padding: "0 48px",
                borderRadius: 56,
                background: burn > 0 ? `color-mix(in srgb, ${RED} ${burn * 100}%, ${INK})` : INK,
                color: CREAM,
                display: "flex",
                alignItems: "center",
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 70,
                transform: `translateX(${chipShake}px) scale(${pop(f - (Q1 + 2)) * (1 + 0.08 * Math.sin(burn * Math.PI))})`,
                boxShadow: burn > 0 ? `0 0 ${50 * burn}px ${RED}AA` : "0 14px 30px rgba(20,24,40,0.25)",
              }}
            >
              willowrig.co
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center", alignItems: "center", gap: 36, transform: "translateX(-40px) scale(0.78)", opacity: 1 - ramp(f, t(9) - 10, t(9) - 2, inOut) }}>
            <Choice label="MYTH" color={RED} f={f} inAt={Q1 + 4} pickAt={stamp - 4} />
            <div style={{ width: 232, height: 232, position: "relative" }}>
              <Ring f={f} inAt={Q1 + 6} from={t(6)} to={stamp - 4} out={stamp - 2} x={116} y={116} r={94} stroke={16} color={C.accent} track="rgba(20,24,40,0.1)">
                <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: INK }}>?</span>
              </Ring>
            </div>
            <Choice label="FACT" color={DEEP_GREEN} f={f} inAt={Q1 + 7} dimAt={stamp - 4} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1236, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: fadeAll }}>
            {f >= t(9) - 4 ? <Check f={f} at={t(9) - 4} size={96} color={RED} mark="x" /> : <div style={{ height: 96 }} />}
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 80, color: INK, textAlign: "center", lineHeight: 1.15 }}>
              <div>
                <Word text="Wajah" f={f} at={t(9)} />
                <Word text="domain" f={f} at={t(10)} color={RED} />
                <Word text="hai." f={f} at={t(11)} />
              </div>
            </div>
          </div>
          <Splat f={f} at={stamp} x={680} y={955} color={RED} spread={220} seed={2} up={0.25} out={Q2 - 12} />
          <Stamp text="MYTH" color={RED} f={f} at={stamp} x={680} y={955} w={470} rotate={-8} seed={4} out={Q2 - 12} />
        </div>
      </Panel>
    </div>
  );
};

const LimitMark: React.FC<{ f: number; at: number; hit: number }> = ({ f, at, hit }) => {
  if (f < at) return null;
  const s = pop(f - at);
  const a = Math.PI + 0.72 * Math.PI;
  const cx = 540;
  const cy = 1400;
  const x0 = cx + Math.cos(a) * 330;
  const y0 = cy + Math.sin(a) * 330;
  const x1 = cx + Math.cos(a) * 486;
  const y1 = cy + Math.sin(a) * 486;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: clamp(s * 2) }}>
        <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * clamp(s)} y2={y0 + (y1 - y0) * clamp(s)} stroke={hit > 0 ? RED : "#FFFFFF"} strokeWidth={12} strokeLinecap="round" strokeDasharray="22 16" />
      </svg>
      <div style={{ position: "absolute", left: x1 - 40, top: y1 - 112, height: 84, padding: "0 30px", borderRadius: 42, background: hit > 0 ? RED : CREAM, color: hit > 0 ? "#FFFFFF" : INK, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 900, fontSize: 48, letterSpacing: "0.06em", transform: `scale(${s * (1 + 0.1 * Math.sin(Math.PI * clamp(hit * 1.4)))})`, transformOrigin: "20% 100%", boxShadow: hit > 0 ? `0 0 ${36 * hit}px ${RED}AA` : "0 10px 24px rgba(0,0,0,0.35)" }}>
        LIMIT
      </div>
    </>
  );
};

const Question2: React.FC<{ f: number }> = ({ f }) => {
  if (f < Q2 - 10 || f >= Q3 + 14) return null;
  const wipe = ramp(f, Q2 - 10, Q2 + 4, inOut);
  const part = ramp(f, Q3 - 7, Q3 + 5, (x) => x * x);
  const split = ramp(f, Q2 + 2, Q2 + 16);
  const stamp = t(16);
  const more = t(15);
  const build = ramp(f, t(12), more, inOut);
  const slam = clamp(snap(f - more));
  const cross = clamp(snap(f - t(18)));
  let value = 0.06 + build * 0.42 + slam * 0.4;
  if (f >= t(18)) value = 0.88 + cross * 0.11;
  const shaking = f >= more && f < Q3;
  value += shaking ? Math.sin(f * 2.3) * 0.025 + Math.sin(f * 5.1) * 0.01 : 0;
  const hit = ramp(f, t(18), t(18) + 6);
  const spam = ramp(f, t(19) - 2, t(19) + 6);
  const timerFrom = more + 8;
  const timer = 1 - clamp((f - timerFrom) / (stamp - 4 - timerFrom));
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `polygon(0 0, ${wipe * 140}% 0, ${wipe * 140 - 40}% 100%, 0 100%)` }}>
      <div style={{ position: "absolute", inset: 0, transform: `${Shake(f, stamp, 14)} ${Shake(f, t(19), 18)}` }}>
        <div style={{ position: "absolute", left: -60, right: -60, top: -60, height: 940, background: YELLOW, overflow: "hidden", transform: `translateY(${-part * 980}px)` }}>
          <Dots color={INK} opacity={0.07} size={4} gap={30} />
          <div style={{ position: "absolute", left: 150, top: 520, width: 920, fontFamily: SANS, fontWeight: 800, fontSize: 112, lineHeight: 1.08, color: INK }}>
            <div>
              <Word text="Zyada" f={f} at={t(12)} />
              <Word text="bhejo," f={f} at={t(13)} />
            </div>
            <div>
              <Word text="zyada" f={f} at={t(14)} color={RED} />
              <Word text="reply?" f={f} at={t(15)} color={RED} />
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: -60, right: -60, top: 880, height: 1100, background: spam > 0 ? `color-mix(in srgb, #3A0F1A ${spam * 100}%, ${NAVY})` : NAVY, overflow: "hidden", transform: `translateY(${part * 980}px)` }}>
          <Dots color="#FFFFFF" opacity={0.04} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${part * 980 + (1 - split) * 300}px)` }}>
          <Gauge f={f} value={value} x={540} y={1400} r={420} inAt={Q2 - 2} redFlash={f >= more ? 1 : 0} greenGlow={0} />
          <LimitMark f={f} at={t(17) - 2} hit={hit} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1418, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 84, color: CREAM }}>
            <Word text="Limit" f={f} at={t(17)} color={CREAM} serif />
            <Word text="cross," f={f} at={t(18)} color={CREAM} serif />
            <Word text="spam." f={f} at={t(19)} color={RED} serif style={{ fontFamily: SANS, fontStyle: "normal", fontWeight: 900 }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, top: 868 - part * 980, height: 24, width: 1080 * timer, background: f >= timerFrom && f < stamp ? C.accent : "transparent", borderRadius: "0 12px 12px 0" }} />
        <Splat f={f} at={stamp} x={360} y={936} color={RED} spread={200} seed={5} count={16} up={0.15} out={t(17) + 4} />
        <Stamp text="MYTH" color={RED} f={f} at={stamp} x={360} y={936} w={400} rotate={-5} seed={9} out={t(17) + 4} start={1.45} />
        <Splat f={f} at={t(19)} x={540} y={1250 + part * 980} color={RED} spread={300} count={20} seed={31} out={Q3 - 8} />
        <Stamp text="SPAM" color={RED} f={f} at={t(19)} x={540} y={1250 + part * 980} w={560} rotate={7} seed={33} start={1.6} out={Q3 - 6} />
      </div>
    </div>
  );
};

const ROWS = [
  { label: "SPF", at: () => t(20) },
  { label: "DKIM", at: () => t(20) + 4 },
  { label: "DMARC", at: () => t(20) + 8 },
];

const Question3: React.FC<{ f: number }> = ({ f }) => {
  if (f < Q3 - 10 || f >= FACT + 14) return null;
  const stamp = t(23);
  const timerFrom = t(22) + 4;
  const timer = 1 - clamp((f - timerFrom) / (stamp - 4 - timerFrom));
  const scrim = ramp(f, stamp - 1, stamp + 2) * (1 - ramp(f, stamp + 6, stamp + 10, inOut));
  return (
    <Panel color={NAVY}>
      <Rays f={f} color={C.navyTop} count={16} cy={1900} speed={-0.15} opacity={0.8} />
      <div style={{ position: "absolute", inset: 0, transform: `${Shake(f, stamp, 26)} scale(${1 + 0.03 * ramp(f, Q3, stamp, inOut)})` }}>
        {ROWS.map((row, i) => {
          const enter = Q3 - 6 + i * 4;
          const at = row.at();
          const s = clamp(snap(f - enter));
          const named = clamp(snap(f - at));
          const wig = f >= t(21) && f < stamp ? Math.sin((f - t(21)) * 0.9 + i) * 4 : 0;
          const on = stamp + 6 + i * 2;
          const lit = ramp(f, on, on + 6);
          return (
            <div
              key={row.label}
              style={{
                position: "absolute",
                left: 90,
                width: 900,
                top: 410 + i * 284,
                height: 256,
                borderRadius: 34,
                background: C.navyTile,
                border: `4px solid ${lit > 0 ? GREEN : named > 0.5 ? C.border : "rgba(255,255,255,0.08)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 46px",
                boxSizing: "border-box",
                opacity: clamp((f - enter) / 3),
                transform: `translateY(${(1 - s) * -120}px) rotate(${wig * 0.3}deg) scale(${1 + 0.04 * Math.sin(Math.PI * clamp((f - at) / 8))})`,
                boxShadow: lit > 0 ? `0 0 ${40 * lit}px ${GREEN}55` : "0 18px 36px rgba(0,0,0,0.35)",
              }}
            >
              <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 128, color: CREAM, letterSpacing: "0.02em", opacity: 0.55 + 0.45 * named, transform: `translateX(${(1 - named) * -16}px)`, display: "inline-block" }}>{row.label}</span>
              <Toggle f={f} inAt={enter + 2} onAt={on} scale={1.4} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1268, textAlign: "center" }}>
          <Word text="baad" f={f} at={t(21)} color={C.accent} serif size={132} />
          <Word text="mein?" f={f} at={t(22)} color={C.accent} serif size={132} />
        </div>
        <div style={{ position: "absolute", left: 240, top: 1440, width: 600, height: 18, borderRadius: 8, background: "rgba(255,255,255,0.1)", opacity: f >= timerFrom && f < stamp + 2 ? 1 : 0 }}>
          <div style={{ width: `${timer * 100}%`, height: "100%", borderRadius: 8, background: C.accent }} />
        </div>
        <div style={{ position: "absolute", inset: -60, background: NAVY, opacity: scrim * 0.82 }} />
        <Splat f={f} at={stamp} x={540} y={920} color={RED} spread={380} count={26} seed={11} out={stamp + 1} />
        <Stamp text="MYTH" color={RED} f={f} at={stamp} x={540} y={920} w={960} rotate={-9} seed={13} out={stamp + 1} />
      </div>
    </Panel>
  );
};

const LIST = [
  { text: "Warm-up", at: () => t(27) },
  { text: "SPF, DKIM, DMARC", at: () => t(28) },
  { text: "Safe limits", at: () => t(30) },
];

const Typing: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 48, top: 190, display: "flex", gap: 22, padding: "30px 40px", borderRadius: 50, background: "rgba(20,24,40,0.07)" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: 34, height: 34, borderRadius: 17, background: "rgba(20,24,40,0.45)", transform: `translateY(${-12 * Math.max(0, Math.sin((f * 0.32) - i * 0.9))}px)` }} />
    ))}
  </div>
);

const ForwardCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < FWD) return null;
  const s = snap(f - FWD);
  const land = clamp(s);
  const tagIn = pop(f - (t(34) - 4));
  const draw = ramp(f, t(34), t(34) + 12, inOut);
  const fly = ramp(f, t(34) + 2, t(36) + 2, inOut);
  const pt = (k: number) => {
    const u = 1 - k;
    return { x: u * u * 20 + 2 * u * k * 120 + k * k * 220, y: u * u * 110 + 2 * u * k * -30 + k * k * 60 };
  };
  const p = pt(fly);
  const ahead = pt(Math.min(1, fly + 0.03));
  const ang = (Math.atan2(ahead.y - p.y, ahead.x - p.x) * 180) / Math.PI;
  const doneAt = t(36) + 2;
  return (
    <div style={{ position: "absolute", left: 70, top: 1080, width: 940, transform: `translateY(${(1 - land) * 760}px) rotate(${2 + (1 - land) * 8}deg) scale(${0.94 + 0.06 * Math.min(1.08, s)})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "relative", borderRadius: 44, background: "#FFFFFF", padding: "38px 48px 40px", boxShadow: "0 34px 70px rgba(8,60,44,0.34), 0 3px 0 rgba(20,24,40,0.06)", border: `5px solid ${C.brandBlue}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 104, height: 104, borderRadius: 52, background: C.brandOrange, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 56, flex: "none" }}>D</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, color: INK, lineHeight: 1.1 }}>Daniel Okafor</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: "rgba(20,24,40,0.5)", marginTop: 4 }}>Fwd: Sam at Willowrig</div>
          </div>
          <div style={{ height: 76, padding: "0 30px", borderRadius: 38, background: C.brandBlue, color: "#FFFFFF", display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 800, fontSize: 40, transform: `scale(${tagIn})`, flex: "none" }}>
            Fwd
            <svg width={38} height={32} viewBox="0 0 38 32">
              <path d="M 23 4 L 34 15 L 23 26 M 33 15 L 16 15 C 8 15 4 20 4 28" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 108, color: INK, lineHeight: 1.02, marginTop: 26 }}>
          <div>
            {f < t(34) - 2 ? <Typing f={f} /> : null}
            <Word text="Forward" f={f} at={t(34) - 2} color={C.brandBlue} style={{ fontWeight: 900 }} />
          </div>
          <div>
            <Word text="kar" f={f} at={t(35) - 2} color={INK} style={{ fontWeight: 900 }} />
            <Word text="diya!" f={f} at={t(36) - 2} color={INK} style={{ fontWeight: 900 }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 640, top: 230, width: 280, height: 180 }}>
          <svg width={280} height={180} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d="M 20 110 Q 120 -30 220 60" fill="none" stroke={C.brandBlue} strokeOpacity={0.35} strokeWidth={10} strokeLinecap="round" strokeDasharray="0.04 0.03" pathLength={1} opacity={draw > 0 ? 1 : 0} style={{ clipPath: `inset(0 ${(1 - draw) * 100}% 0 0)` }} />
          </svg>
          {f >= t(34) + 2 && f < doneAt ? <Envelope x={p.x} y={p.y} s={0.8} r={ang} color={C.brandBlue} /> : null}
          {f >= doneAt ? (
            <div style={{ position: "absolute", left: 220 - 56, top: 60 - 56 }}>
              <Check f={f} at={doneAt} size={112} color={GREEN} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const Fact: React.FC<{ f: number }> = ({ f }) => {
  if (f < FACT - 6) return null;
  const burst = ramp(f, FACT - 6, FACT + 8, inOut);
  const factAt = FACT + 2;
  const cardAt = t(25) - 6;
  const card = snap(f - cardAt);
  const lift = ramp(f, cardAt, cardAt + 9, inOut);
  const shrink = ramp(f, cardAt - 7, cardAt, inOut);
  const rise = ramp(f, FWD - 6, FWD + 8, inOut);
  const zoom = 1 + 0.03 * ramp(f, t(30), END_AT - 14, inOut);
  const grow = ramp(f, END_AT - 14, END_AT - 4, inOut);
  const content = 1 - ramp(f, END_AT - 12, END_AT - 8, inOut);
  const top = 600 - 340 * rise;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `circle(${burst * 1500}px at 540px 960px)` }}>
      <Panel color={GREEN}>
        <Rays f={f} color="#3FD6A6" count={22} cy={380} speed={0.3} />
        <div style={{ position: "absolute", inset: 0, transform: `${Shake(f, t(24), 12)} scale(${zoom})` }}>
          <div style={{ position: "absolute", inset: 0, opacity: content * (1 - rise) }}>
            <Splat f={f} at={factAt} x={540} y={900} color="#FFFFFF" spread={420} count={18} seed={21} out={factAt + 6} />
            <Stamp text="FACT" color="#FFFFFF" f={f} at={factAt} x={540} y={900 - 490 * shrink} w={940 - 380 * shrink} rotate={-5} seed={17} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 90 * (1 - grow) - 40 * grow,
              width: 900 + 260 * grow,
              top: top * (1 - grow) - 40 * grow,
              height: 900 + 1100 * grow,
              borderRadius: 50 * (1 - grow),
              background: CREAM,
              boxShadow: `0 ${20 + 30 * lift}px ${40 + 50 * lift}px rgba(8,60,44,${0.2 + 0.18 * lift})`,
              transform: `translateY(${(1 - Math.min(1, card)) * 1500}px) rotate(${(1 - Math.min(1, card)) * 6}deg)`,
              padding: "64px 70px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ opacity: content, transform: `translate(${130 * grow}px, ${(top + 40) * grow}px)` }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 112, color: C.brandBlue, lineHeight: 1 }}>
                <Word text="Mail" f={f} at={t(25) - 2} color={C.brandBlue} />
                <Word text="Infra" f={f} at={t(26) - 2} color={C.brandBlue} />
              </div>
              <div style={{ height: 4, background: "rgba(20,24,40,0.1)", margin: "40px 0 26px", width: 760 * ramp(f, t(25), t(26) + 6) }} />
              {LIST.map((item) => {
                const at = item.at();
                const s = clamp(snap(f - at));
                return (
                  <div key={item.text} style={{ display: "flex", alignItems: "center", gap: 30, height: 136, opacity: clamp((f - at) / 3), transform: `translateX(${(1 - s) * -40}px)` }}>
                    <Check f={f} at={at + 2} size={92} color={GREEN} />
                    <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 66, color: INK }}>{item.text}</span>
                  </div>
                );
              })}
              <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 72, color: INK, marginTop: 26 }}>
                <Word text="sambhalta" f={f} at={t(31)} serif color={DEEP_GREEN} ghost />
                <Word text="hai." f={f} at={t(32)} serif color={DEEP_GREEN} ghost />
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: content }}>
            <Splat f={f} at={FWD + 4} x={540} y={1300} color="#FFFFFF" spread={360} count={16} seed={27} out={FWD + 14} />
            <ForwardCard f={f} />
          </div>
        </div>
      </Panel>
    </div>
  );
};

export const ReplyMyth: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      {f < Q1 + 4 ? <Title f={f} /> : null}
      <Question1 f={f} />
      <Question3 f={f} />
      <Question2 f={f} />
      <Fact f={f} />
      <Banner f={f} inAt={Q1 - 5} out={FACT - 8} />
      <Grain opacity={0.07} />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" pulseAt={50} origin={[50, 60]} headline={["Domain ready.", "Replies *aate hain.*"]} proof={["Inbox warm-up", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} secondary="Link bio mein hai" />
      </Sequence>
    </AbsoluteFill>
  );
};
