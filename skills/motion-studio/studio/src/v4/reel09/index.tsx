import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { EndCard } from "./endcard";
import { heavy } from "../../v3/motion";
import { CREAM, Check, Choice, DEEP_GREEN, Dots, GREEN, Gauge, INK, NAVY, Panel, RED, Rays, Ring, Shake, Splat, Stamp, Toggle, Word, YELLOW, clamp, expoOut, inOut, pop, ramp, snap } from "./parts";
import { END_AT, FACT, Q1, Q2, Q3, t, tEnd } from "./timing";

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

const Question1: React.FC<{ f: number }> = ({ f }) => {
  const wipe = ramp(f, Q1 - 10, Q1 - 1, inOut);
  const flipIn = pop(f - (Q1 - 6));
  const flipOut = ramp(f, Q2 - 12, Q2 - 2, (x) => x * x);
  const stamp = t(9);
  const burn = ramp(f, t(11), t(11) + 10);
  const chipShake = f >= t(6) && f < t(9) ? Math.sin(f * 1.9) * 4 * ramp(f, t(6), t(8)) : 0;
  const fadeAll = 1 - ramp(f, Q2 - 10, Q2 - 2, inOut);
  if (f < Q1 - 12 || f >= Q2 + 2) return null;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }}>
      <Panel color={CREAM}>
        <Dots color={INK} opacity={0.06} />
        <div style={{ position: "absolute", inset: 0, transform: Shake(f, stamp, 16) }}>
          <div style={{ position: "absolute", left: 80, top: 430, width: 880, height: 560, perspective: 1800 }}>
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 46,
                background: "#FFFFFF",
                boxShadow: `0 ${18 + 22 * flipIn}px ${36 + 40 * flipIn}px rgba(20,24,40,${0.08 + 0.1 * flipIn}), 0 2px 0 rgba(20,24,40,0.05)`,
                transform: `rotateY(${(1 - flipIn) * -95 + flipOut * 92}deg)`,
                transformOrigin: "50% 50%",
                padding: "56px 64px",
                boxSizing: "border-box",
                opacity: clamp(flipIn * 3) * (1 - clamp((flipOut - 0.85) * 8)),
              }}
            >
              <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 150, lineHeight: 0.6, color: C.accent, height: 60 }}>“</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 96, lineHeight: 1.12, color: INK, marginTop: 30 }}>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <Word text="Ek" f={f} at={Q1 - 4} color={C.brandOrange} />
                  <Word text="domain" f={f} at={Q1 - 3} color={C.brandOrange} />
                  <Word text="se" f={f} at={Q1 - 2} />
                  <Strike f={f} at={stamp + 3} />
                </div>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <Word text="sab" f={f} at={Q1 - 1} />
                  <Word text="bhej" f={f} at={Q1} />
                  <Word text="do?" f={f} at={Q1 + 1} />
                  <Strike f={f} at={stamp + 8} />
                </div>
              </div>
            </div>
          </div>
          {Array.from({ length: 9 }, (_, i) => {
            const at = t(6) + i * 3;
            const k = ramp(f, at, at + 12, expoOut);
            if (f < at || f >= t(9) + 6) return null;
            const fromX = i % 2 === 0 ? -80 : 1160;
            const fromY = 960 + (i % 3) * 70;
            const x = fromX + (540 - fromX) * k;
            const y = fromY + (1116 - fromY) * k;
            return <Envelope key={i} x={x} y={y} s={1.25 - 0.85 * k} r={(1 - k) * (i % 2 ? -30 : 30)} color={INK} />;
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", opacity: fadeAll }}>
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
                transform: `translateX(${chipShake}px) scale(${pop(f - (t(4) - 2)) * (1 + 0.05 * Math.sin(burn * Math.PI))})`,
                boxShadow: burn > 0 ? `0 0 ${50 * burn}px ${RED}AA` : "0 14px 30px rgba(20,24,40,0.25)",
              }}
            >
              yourdomain.com
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1236, display: "flex", justifyContent: "center", alignItems: "center", gap: 36, transform: "translateX(-40px) scale(0.72)", opacity: 1 - ramp(f, t(10) - 10, t(10) - 2, inOut) }}>
            <Choice label="MYTH" color={RED} f={f} inAt={tEnd(8) - 6} pickAt={stamp - 4} />
            <div style={{ width: 232, height: 232, position: "relative" }}>
              <Ring f={f} inAt={tEnd(8) - 4} from={tEnd(8)} to={stamp - 4} out={stamp - 2} x={116} y={116} r={94} stroke={16} color={C.accent} track="rgba(20,24,40,0.1)">
                <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: INK }}>?</span>
              </Ring>
            </div>
            <Choice label="FACT" color={DEEP_GREEN} f={f} inAt={tEnd(8) - 3} dimAt={stamp - 4} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1218, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: fadeAll }}>
            {f >= t(10) - 4 ? <Check f={f} at={t(10) - 4} size={96} color={RED} mark="x" /> : <div style={{ height: 96 }} />}
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 72, color: INK, textAlign: "center", lineHeight: 1.15 }}>
              <div>
                <Word text="Domain" f={f} at={t(10)} />
                <Word text="burn" f={f} at={t(11)} color={RED} />
              </div>
              <div>
                <Word text="ho" f={f} at={t(12)} />
                <Word text="jaata" f={f} at={t(13)} />
                <Word text="hai." f={f} at={t(14)} />
              </div>
            </div>
          </div>
          <Splat f={f} at={stamp} x={650} y={940} color={RED} spread={220} seed={2} up={0.25} out={Q2 - 12} />
          <Stamp text="MYTH" color={RED} f={f} at={stamp} x={650} y={940} w={450} rotate={-8} seed={4} out={Q2 - 12} />
        </div>
      </Panel>
    </div>
  );
};

const Question2: React.FC<{ f: number }> = ({ f }) => {
  if (f < Q2 - 10 || f >= Q3 + 14) return null;
  const wipe = ramp(f, Q2 - 10, Q2 + 4, inOut);
  const part = ramp(f, Q3 - 7, Q3 + 5, (x) => x * x);
  const split = ramp(f, Q2 + 2, Q2 + 16);
  const stamp = t(20);
  const speed = t(19);
  const slam = clamp(snap(f - speed));
  const dropBack = ramp(f, t(21) - 2, t(21) + 10, inOut);
  const climb = ramp(f, t(22), tEnd(22) + 6, inOut);
  let value = 0.06 + slam * 0.86;
  if (f >= t(21) - 2) value = 0.92 - dropBack * 0.86 + climb * 0.36;
  value += f >= speed && f < stamp ? Math.sin(f * 2.3) * 0.03 + Math.sin(f * 5.1) * 0.012 : 0;
  const timer = 1 - clamp((f - tEnd(19)) / (stamp - 4 - tEnd(19)));
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `polygon(0 0, ${wipe * 140}% 0, ${wipe * 140 - 40}% 100%, 0 100%)` }}>
      <div style={{ position: "absolute", inset: 0, transform: Shake(f, stamp, 14) }}>
        <div style={{ position: "absolute", left: -60, right: -60, top: -60, height: 940, background: YELLOW, overflow: "hidden", transform: `translateY(${-part * 980}px)` }}>
          <Dots color={INK} opacity={0.07} size={4} gap={30} />
          <div style={{ position: "absolute", left: 150, top: 490, width: 900, fontFamily: SANS, fontWeight: 800, fontSize: 104, lineHeight: 1.08, color: INK }}>
            <div>
              <Word text="Naya" f={f} at={t(15)} />
              <Word text="inbox," f={f} at={t(16)} />
            </div>
            <div>
              <Word text="turant" f={f} at={t(17)} />
            </div>
            <div>
              <Word text="full" f={f} at={t(18)} color={RED} />
              <Word text="speed?" f={f} at={t(19)} color={RED} />
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: -60, right: -60, top: 880, height: 1100, background: NAVY, overflow: "hidden", transform: `translateY(${part * 980}px)` }}>
          <Dots color="#FFFFFF" opacity={0.04} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${part * 980 + (1 - split) * 300}px)` }}>
          <Gauge f={f} value={value} x={540} y={1400} r={420} inAt={Q2 - 2} redFlash={f >= speed && f < t(21) ? 1 : 0} greenGlow={climb} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1418, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 80, color: CREAM }}>
            <Word text="Pehle" f={f} at={t(21)} color={CREAM} serif />
            <Word text="warm-up." f={f} at={t(22)} color={GREEN} serif />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, top: 868 - part * 980, height: 24, width: 1080 * timer, background: f >= tEnd(19) && f < stamp ? C.accent : "transparent", borderRadius: "0 12px 12px 0" }} />
        <Splat f={f} at={stamp} x={360} y={936} color={RED} spread={200} seed={5} count={16} up={0.15} out={t(21) + 6} />
        <Stamp text="MYTH" color={RED} f={f} at={stamp} x={360} y={936} w={400} rotate={-5} seed={9} out={t(21) + 6} start={1.45} />
      </div>
    </div>
  );
};

const ROWS = [
  { label: "SPF", at: 23 },
  { label: "DKIM", at: 24 },
  { label: "DMARC", at: 25 },
];

const Question3: React.FC<{ f: number }> = ({ f }) => {
  if (f < Q3 - 10 || f >= FACT + 14) return null;
  const stamp = t(27);
  const timer = 1 - clamp((f - tEnd(26)) / (stamp - 4 - tEnd(26)));
  const scrim = ramp(f, stamp - 1, stamp + 2) * (1 - ramp(f, stamp + 7, stamp + 12, inOut));
  return (
    <Panel color={NAVY}>
      <Rays f={f} color={C.navyTop} count={16} cy={1900} speed={-0.15} opacity={0.8} />
      <div style={{ position: "absolute", inset: 0, transform: `${Shake(f, stamp, 26)} scale(${1 + 0.03 * ramp(f, Q3, stamp, inOut)})` }}>
        {ROWS.map((row, i) => {
          const enter = Q3 - 6 + i * 4;
          const at = t(row.at);
          const s = clamp(snap(f - enter));
          const named = clamp(snap(f - at));
          const wig = f >= t(26) && f < stamp ? Math.sin((f - t(26)) * 0.9 + i) * 4 : 0;
          const on = stamp + 9 + i * 3;
          const lit = ramp(f, on, on + 6);
          return (
            <div
              key={row.label}
              style={{
                position: "absolute",
                left: 90,
                width: 900,
                top: 400 + i * 262,
                height: 228,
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
              <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 112, color: CREAM, letterSpacing: "0.02em", opacity: 0.55 + 0.45 * named, transform: `translateX(${(1 - named) * -16}px)`, display: "inline-block" }}>{row.label}</span>
              <Toggle f={f} inAt={enter + 2} onAt={on} scale={1.25} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1196, textAlign: "center" }}>
          <Word text="optional?" f={f} at={t(26)} color={C.accent} serif size={120} />
        </div>
        <div style={{ position: "absolute", left: 290, top: 1356, width: 500, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.1)", opacity: f >= t(26) && f < stamp + 2 ? 1 : 0 }}>
          <div style={{ width: `${timer * 100}%`, height: "100%", borderRadius: 8, background: C.accent }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1384, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 84, color: CREAM, opacity: ramp(f, stamp + 10, stamp + 15), transform: `translateY(${(1 - ramp(f, stamp + 10, stamp + 18)) * 24}px)` }}>
          Teeno <span style={{ color: GREEN }}>zaroori.</span>
        </div>
        <div style={{ position: "absolute", inset: -60, background: NAVY, opacity: scrim * 0.82 }} />
        <Splat f={f} at={stamp} x={540} y={920} color={RED} spread={380} count={26} seed={11} out={stamp + 2} />
        <Stamp text="MYTH" color={RED} f={f} at={stamp} x={540} y={920} w={960} rotate={-9} seed={13} out={stamp + 2} />
      </div>
    </Panel>
  );
};

const LIST = [
  { text: "Alag domains", at: () => t(30) + 2 },
  { text: "Warm inboxes", at: () => t(30) + 8 },
  { text: "SPF, DKIM, DMARC", at: () => t(30) + 14 },
  { text: "Safe limits", at: () => t(36) },
];

const Fact: React.FC<{ f: number }> = ({ f }) => {
  if (f < FACT - 6) return null;
  const burst = ramp(f, FACT - 6, FACT + 8, inOut);
  const factAt = FACT + 2;
  const cardAt = t(29) - 6;
  const card = snap(f - cardAt);
  const lift = ramp(f, cardAt, cardAt + 9, inOut);
  const shrink = ramp(f, cardAt - 7, cardAt, inOut);
  const zoom = 1 + 0.03 * ramp(f, t(36), END_AT - 14, inOut);
  const grow = ramp(f, END_AT - 14, END_AT - 4, inOut);
  const content = 1 - ramp(f, END_AT - 12, END_AT - 8, inOut);
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `circle(${burst * 1500}px at 540px 960px)` }}>
      <Panel color={GREEN}>
        <Rays f={f} color="#3FD6A6" count={22} cy={380} speed={0.3} />
        <div style={{ position: "absolute", inset: 0, transform: `${Shake(f, t(28), 12)} scale(${zoom})` }}>
          <div style={{ position: "absolute", inset: 0, opacity: content }}>
            <Splat f={f} at={factAt} x={540} y={900} color="#FFFFFF" spread={420} count={18} seed={21} out={factAt + 6} />
            <Stamp text="FACT" color="#FFFFFF" f={f} at={factAt} x={540} y={900 - 490 * shrink} w={940 - 380 * shrink} rotate={-5} seed={17} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 90 * (1 - grow) - 40 * grow,
              width: 900 + 260 * grow,
              top: 600 * (1 - grow) - 40 * grow,
              height: 900 + 1100 * grow,
              borderRadius: 50 * (1 - grow),
              background: CREAM,
              boxShadow: `0 ${20 + 30 * lift}px ${40 + 50 * lift}px rgba(8,60,44,${0.2 + 0.18 * lift})`,
              transform: `translateY(${(1 - Math.min(1, card)) * 1500}px) rotate(${(1 - Math.min(1, card)) * 6}deg)`,
              padding: "64px 70px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ opacity: content, transform: `translate(${130 * grow}px, ${640 * grow}px)` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 108, color: C.brandBlue, lineHeight: 1 }}>
              <Word text="Mail" f={f} at={t(29) - 2} color={C.brandBlue} />
              <Word text="Infra" f={f} at={t(30) - 2} color={C.brandBlue} />
            </div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 62, color: INK, marginTop: 18 }}>
              <Word text="ye" f={f} at={t(31)} serif color={INK} />
              <Word text="sab" f={f} at={t(32)} serif color={INK} />
              <Word text="set" f={f} at={t(33)} serif color={DEEP_GREEN} />
              <Word text="karta" f={f} at={t(34)} serif color={INK} />
              <Word text="hai" f={f} at={t(35)} serif color={INK} />
            </div>
            <div style={{ height: 4, background: "rgba(20,24,40,0.1)", margin: "40px 0 26px", width: 760 * ramp(f, t(29), t(30) + 6) }} />
            {LIST.map((item, i) => {
              const at = item.at();
              const s = clamp(snap(f - at));
              return (
                <div key={item.text} style={{ display: "flex", alignItems: "center", gap: 30, height: 128, opacity: clamp((f - at) / 3), transform: `translateX(${(1 - s) * -40}px)` }}>
                  <Check f={f} at={at + 2} size={84} color={GREEN} />
                  <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: INK }}>{item.text}</span>
                </div>
              );
            })}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
};

export const MythOrFact: React.FC = () => {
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
        <EndCard reveal="dissolve" pulseAt={50} origin={[50, 60]} headline={["Safe domains.", "Scalable *sending.*"]} proof={["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} secondary="Link bio mein hai" />
      </Sequence>
    </AbsoluteFill>
  );
};
