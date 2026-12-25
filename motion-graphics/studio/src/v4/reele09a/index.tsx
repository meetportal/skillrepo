import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { EndCard } from "./endcard";
import { CREAM, Check, Choice, DEEP_GREEN, Dots, GREEN, Gauge, INK, NAVY, Panel, RED, Rays, Ring, Shake, Splat, Stamp, Word, YELLOW, clamp, expoOut, inOut, pop, ramp, snap } from "./parts";
import { END_AT, FACT, Q1, Q2, Q3, REPLY, t } from "./timing";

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
  { words: ["Launch", "pe"], accent: 0 },
  { words: ["poori", "list"], accent: -1 },
  { words: ["ek", "saath?"], accent: -1 },
];

const Question1: React.FC<{ f: number }> = ({ f }) => {
  const wipe = ramp(f, Q1 - 10, Q1 - 1, inOut);
  const flipIn = pop(f - (Q1 - 6));
  const stamp = t(9);
  const burn = ramp(f, stamp + 1, stamp + 9);
  const flood = t(5);
  const chipShake = f >= flood && f < stamp ? Math.sin(f * 1.9) * 4 * ramp(f, flood, flood + 10) : 0;
  const chipGrow = 1 + 0.08 * ramp(f, flood, stamp, inOut);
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
                transform: `rotateY(${(1 - flipIn) * -95}deg)`,
                transformOrigin: "50% 50%",
                padding: "48px 64px",
                boxSizing: "border-box",
                opacity: clamp(flipIn * 3),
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
          {Array.from({ length: 11 }, (_, i) => {
            const at = flood + i * 3;
            const k = ramp(f, at, at + 12, expoOut);
            if (f < at || f >= stamp + 6) return null;
            const fromX = i % 2 === 0 ? -80 : 1160;
            const fromY = 980 + (i % 3) * 80;
            const x = fromX + (540 - fromX) * k;
            const y = fromY + (1136 - fromY) * k;
            return <Envelope key={i} x={x} y={y} s={1.3 - 0.9 * k} r={(1 - k) * (i % 2 ? -30 : 30)} color={INK} />;
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", justifyContent: "center" }}>
            <div
              style={{
                height: 112,
                padding: "0 48px",
                borderRadius: 56,
                background: burn > 0 ? `color-mix(in srgb, ${RED} ${burn * 100}%, ${INK})` : INK,
                color: CREAM,
                display: "flex",
                alignItems: "center",
                gap: 22,
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 70,
                transform: `translateX(${chipShake}px) scale(${pop(f - (Q1 + 2)) * chipGrow * (1 + 0.05 * Math.sin(burn * Math.PI))})`,
                boxShadow: burn > 0 ? `0 0 ${50 * burn}px ${RED}AA` : "0 14px 30px rgba(20,24,40,0.25)",
              }}
            >
              willowrig.co
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center", alignItems: "center", gap: 36, transform: "translateX(-40px) scale(0.78)" }}>
            <Choice label="MYTH" color={RED} f={f} inAt={Q1 + 4} pickAt={stamp - 4} />
            <div style={{ width: 232, height: 232, position: "relative" }}>
              <Ring f={f} inAt={Q1 + 6} from={t(6)} to={stamp - 4} out={Q2 + 20} x={116} y={116} r={94} stroke={16} color={C.accent} track="rgba(20,24,40,0.1)">
                <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: INK }}>?</span>
              </Ring>
            </div>
            <Choice label="FACT" color={DEEP_GREEN} f={f} inAt={Q1 + 7} dimAt={stamp - 4} />
          </div>
          <Splat f={f} at={stamp} x={680} y={955} color={RED} spread={220} seed={2} up={0.25} />
          <Stamp text="MYTH" color={RED} f={f} at={stamp} x={680} y={955} w={470} rotate={-8} seed={4} />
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
  const stamp = t(16);
  const speed = t(15);
  const slam = clamp(snap(f - speed));
  const dropBack = ramp(f, t(17) - 2, t(17) + 10, inOut);
  const climb = ramp(f, t(18), Q3 - 6, inOut);
  let value = 0.06 + slam * 0.86;
  if (f >= t(17) - 2) value = 0.92 - dropBack * 0.86 + climb * 0.36;
  value += f >= speed && f < stamp ? Math.sin(f * 2.3) * 0.03 + Math.sin(f * 5.1) * 0.012 : 0;
  const timerFrom = speed + 8;
  const timer = 1 - clamp((f - timerFrom) / (stamp - 4 - timerFrom));
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `polygon(0 0, ${wipe * 140}% 0, ${wipe * 140 - 40}% 100%, 0 100%)` }}>
      <div style={{ position: "absolute", inset: 0, transform: Shake(f, stamp, 14) }}>
        <div style={{ position: "absolute", left: -60, right: -60, top: -60, height: 940, background: YELLOW, overflow: "hidden", transform: `translateY(${-part * 980}px)` }}>
          <Dots color={INK} opacity={0.07} size={4} gap={30} />
          <div style={{ position: "absolute", left: 150, top: 470, width: 920, fontFamily: SANS, fontWeight: 800, fontSize: 104, lineHeight: 1.08, color: INK }}>
            <div>
              <Word text="Naya" f={f} at={t(10)} />
              <Word text="domain," f={f} at={t(11)} />
            </div>
            <div>
              <Word text="usi" f={f} at={t(12)} />
              <Word text="din" f={f} at={t(13)} />
            </div>
            <div>
              <Word text="full" f={f} at={t(14)} color={RED} />
              <Word text="speed?" f={f} at={t(15)} color={RED} />
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: -60, right: -60, top: 880, height: 1100, background: NAVY, overflow: "hidden", transform: `translateY(${part * 980}px)` }}>
          <Dots color="#FFFFFF" opacity={0.04} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${part * 980 + (1 - split) * 300}px)` }}>
          <Gauge f={f} value={value} x={540} y={1400} r={420} inAt={Q2 - 2} redFlash={f >= speed && f < t(17) ? 1 : 0} greenGlow={climb} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1418, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 80, color: CREAM }}>
            <Word text="Pehle" f={f} at={t(17)} color={CREAM} serif />
            <Word text="warm-up." f={f} at={t(18)} color={GREEN} serif />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, top: 868 - part * 980, height: 24, width: 1080 * timer, background: f >= timerFrom && f < stamp ? C.accent : "transparent", borderRadius: "0 12px 12px 0" }} />
        <Splat f={f} at={stamp} x={360} y={936} color={RED} spread={200} seed={5} count={16} up={0.15} out={t(17) + 6} />
        <Stamp text="MYTH" color={RED} f={f} at={stamp} x={360} y={936} w={400} rotate={-5} seed={9} out={t(17) + 6} start={1.45} />
      </div>
    </div>
  );
};

const ROWS = [
  { label: "Launch list", named: () => Q3 - 4 },
  { label: "Follow-ups", named: () => Q3 - 1 },
  { label: "Invoices", named: () => t(19), hot: true },
];

const DomainTag: React.FC<{ f: number; at: number; hot: boolean; danger: number }> = ({ f, at, hot, danger }) => {
  const s = pop(f - at);
  if (f < at) return <div style={{ height: 64, alignSelf: "flex-start" }} />;
  const bg = danger > 0 ? `color-mix(in srgb, ${RED} ${danger * 100}%, ${hot ? C.brandOrange : "rgba(255,255,255,0.14)"})` : hot ? C.brandOrange : "rgba(255,255,255,0.14)";
  return (
    <div style={{ height: 64, alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 14, padding: "0 26px", borderRadius: 32, background: bg, color: "#FFFFFF", fontFamily: SANS, fontWeight: 700, fontSize: 44, transform: `scale(${s})`, transformOrigin: "0% 50%", boxShadow: danger > 0 ? `0 0 ${30 * danger}px ${RED}88` : "none" }}>
      <svg width={44} height={32} viewBox="0 0 110 78">
        <rect x={5} y={5} width={100} height={68} rx={12} fill="none" stroke="#FFFFFF" strokeWidth={9} />
        <path d="M 10 14 L 55 46 L 100 14" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      willowrig.co
    </div>
  );
};

const Question3: React.FC<{ f: number }> = ({ f }) => {
  if (f < Q3 - 10 || f >= FACT + 14) return null;
  const stamp = t(24);
  const timerFrom = t(23) + 6;
  const timer = 1 - clamp((f - timerFrom) / (stamp - 4 - timerFrom));
  const scrim = ramp(f, stamp - 1, stamp + 2) * (1 - ramp(f, stamp + 7, stamp + 12, inOut));
  const danger = ramp(f, t(22), t(22) + 8);
  return (
    <Panel color={NAVY}>
      <Rays f={f} color={C.navyTop} count={16} cy={1900} speed={-0.15} opacity={0.8} />
      <div style={{ position: "absolute", inset: 0, transform: `${Shake(f, stamp, 26)} scale(${1 + 0.03 * ramp(f, Q3, stamp, inOut)})` }}>
        {ROWS.map((row, i) => {
          const enter = Q3 - 6 + i * 4;
          const at = row.named();
          const s = clamp(snap(f - enter));
          const named = clamp(snap(f - at));
          const wig = f >= t(23) && f < stamp ? Math.sin((f - t(23)) * 0.9 + i) * 4 : 0;
          const hot = row.hot === true && named > 0.5;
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
                border: `4px solid ${hot ? C.brandOrange : named > 0.5 ? C.border : "rgba(255,255,255,0.08)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 46px",
                boxSizing: "border-box",
                opacity: clamp((f - enter) / 3),
                transform: `translateY(${(1 - s) * -120}px) rotate(${wig * 0.3}deg) scale(${1 + 0.04 * Math.sin(Math.PI * clamp((f - at) / 8))})`,
                boxShadow: hot ? `0 0 40px ${C.brandOrange}44` : "0 18px 36px rgba(0,0,0,0.35)",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 104, lineHeight: 1, color: CREAM, opacity: 0.55 + 0.45 * named, transform: `translateX(${(1 - named) * -16}px)`, display: "inline-block" }}>{row.label}</span>
                <DomainTag f={f} at={t(21) + i * 2} hot={row.hot === true} danger={danger} />
              </div>
              {f >= stamp + 2 ? <Check f={f} at={stamp + 2 + i * 2} size={110} color={RED} mark="x" /> : <div style={{ width: 110 }} />}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1268, textAlign: "center" }}>
          <Word text="usi" f={f} at={t(21)} color={C.accent} serif size={124} />
          <Word text="domain" f={f} at={t(22)} color={C.accent} serif size={124} />
          <Word text="se?" f={f} at={t(23)} color={C.accent} serif size={124} />
        </div>
        <div style={{ position: "absolute", left: 240, top: 1440, width: 600, height: 18, borderRadius: 8, background: "rgba(255,255,255,0.1)", opacity: f >= timerFrom && f < stamp + 2 ? 1 : 0 }}>
          <div style={{ width: `${timer * 100}%`, height: "100%", borderRadius: 8, background: C.accent }} />
        </div>
        <div style={{ position: "absolute", inset: -60, background: NAVY, opacity: scrim * 0.82 }} />
        <Splat f={f} at={stamp} x={540} y={920} color={RED} spread={380} count={26} seed={11} out={stamp + 2} />
        <Stamp text="MYTH" color={RED} f={f} at={stamp} x={540} y={920} w={960} rotate={-9} seed={13} out={stamp + 2} />
      </div>
    </Panel>
  );
};

const LIST = [
  { text: "Alag domains", at: () => t(28) },
  { text: "Warm-up", at: () => t(30) },
  { text: "Safe limits", at: () => t(32) },
];

const Typing: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 48, bottom: 52, display: "flex", gap: 22, padding: "30px 40px", borderRadius: 50, background: "rgba(20,24,40,0.07)" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: 34, height: 34, borderRadius: 17, background: "rgba(20,24,40,0.45)", transform: `translateY(${-12 * Math.max(0, Math.sin((f * 0.32) - i * 0.9))}px)` }} />
    ))}
  </div>
);

const ReplyCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < REPLY) return null;
  const s = snap(f - REPLY);
  const land = clamp(s);
  const tagIn = pop(f - (t(37) - 2));
  return (
    <div style={{ position: "absolute", left: 70, top: 1150, width: 940, transform: `translateY(${(1 - land) * 700}px) rotate(${-2.5 + (1 - land) * -8}deg) scale(${0.94 + 0.06 * Math.min(1.08, s)})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "relative", borderRadius: 44, background: "#FFFFFF", padding: "40px 48px 44px", boxShadow: "0 34px 70px rgba(8,60,44,0.34), 0 3px 0 rgba(20,24,40,0.06)", border: `5px solid ${GREEN}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 104, height: 104, borderRadius: 52, background: NAVY, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 56, flex: "none" }}>N</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, color: INK, lineHeight: 1.1 }}>Nora Lind</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: "rgba(20,24,40,0.5)", marginTop: 4 }}>Re: Launch</div>
          </div>
          <div style={{ height: 76, padding: "0 30px", borderRadius: 38, background: GREEN, color: "#FFFFFF", display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 800, fontSize: 40, transform: `scale(${tagIn})`, flex: "none" }}>
            <svg width={38} height={32} viewBox="0 0 38 32">
              <path d="M 15 4 L 4 15 L 15 26 M 5 15 L 22 15 C 30 15 34 20 34 28" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Reply
          </div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 116, color: INK, lineHeight: 1, marginTop: 30 }}>
          {f < t(37) - 2 ? <Typing f={f} /> : null}
          <Word text="Demo" f={f} at={t(37) - 2} color={INK} style={{ fontWeight: 900 }} />
          <Word text="bhejo!" f={f} at={t(38) - 2} color={DEEP_GREEN} style={{ fontWeight: 900 }} />
        </div>
      </div>
    </div>
  );
};

const Fact: React.FC<{ f: number }> = ({ f }) => {
  if (f < FACT - 6) return null;
  const burst = ramp(f, FACT - 6, FACT + 8, inOut);
  const factAt = FACT + 2;
  const cardAt = t(26) - 6;
  const card = snap(f - cardAt);
  const lift = ramp(f, cardAt, cardAt + 9, inOut);
  const shrink = ramp(f, cardAt - 7, cardAt, inOut);
  const rise = ramp(f, REPLY - 6, REPLY + 8, inOut);
  const zoom = 1 + 0.03 * ramp(f, t(32), END_AT - 14, inOut);
  const grow = ramp(f, END_AT - 14, END_AT - 4, inOut);
  const content = 1 - ramp(f, END_AT - 12, END_AT - 8, inOut);
  const top = 600 - 300 * rise;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `circle(${burst * 1500}px at 540px 960px)` }}>
      <Panel color={GREEN}>
        <Rays f={f} color="#3FD6A6" count={22} cy={380} speed={0.3} />
        <div style={{ position: "absolute", inset: 0, transform: `${Shake(f, t(25), 12)} scale(${zoom})` }}>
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
                <Word text="Mail" f={f} at={t(26) - 2} color={C.brandBlue} />
                <Word text="Infra" f={f} at={t(27) - 2} color={C.brandBlue} />
              </div>
              <div style={{ height: 4, background: "rgba(20,24,40,0.1)", margin: "40px 0 26px", width: 760 * ramp(f, t(26), t(27) + 6) }} />
              {LIST.map((item) => {
                const at = item.at();
                const s = clamp(snap(f - at));
                return (
                  <div key={item.text} style={{ display: "flex", alignItems: "center", gap: 30, height: 136, opacity: clamp((f - at) / 3), transform: `translateX(${(1 - s) * -40}px)` }}>
                    <Check f={f} at={at + 2} size={92} color={GREEN} />
                    <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 68, color: INK }}>{item.text}</span>
                  </div>
                );
              })}
              <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 72, color: INK, marginTop: 26 }}>
                <Word text="deta" f={f} at={t(34)} serif color={DEEP_GREEN} ghost />
                <Word text="hai." f={f} at={t(35)} serif color={DEEP_GREEN} ghost />
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: content }}>
            <Splat f={f} at={REPLY + 4} x={540} y={1300} color="#FFFFFF" spread={360} count={16} seed={27} out={REPLY + 14} />
            <ReplyCard f={f} />
          </div>
        </div>
      </Panel>
    </div>
  );
};

export const LaunchMyth: React.FC = () => {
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
        <EndCard reveal="dissolve" pulseAt={50} origin={[50, 60]} headline={["Alag domains.", "Safe *launch.*"]} proof={["Alag sending domains", "Warm-up built in", "Safe limits per inbox"]} secondary="Link bio mein hai" />
      </Sequence>
    </AbsoluteFill>
  );
};
