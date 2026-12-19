import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS } from "../../lib/brand";
import { EndCard } from "../../lib/end-card";
import { Logo } from "../../lib/logo";
import { clamp, drift, expoIn, expoOut, heavy, inOut, mix, pop, ramp, snap } from "../motion";
import { GlossEnvelope, GlossFolder, GlossShield, IconCanvas, at as worldAt } from "./icons3d";
import { Bar, Cursor, Headline, Icon, INK, LightBackdrop, MorphGlass, Pill, Row, Shine, Sparkles, Toggle, type HBlock, type Seg, type Way } from "./ui";
import { END_AT, t } from "./timing";

const TOP = 720;
const SEND2 = t(43);
const rowY = (i: number) => TOP + 120 + i * 136 + 60;
const TOGGLE_X = 802;
const SEND: [number, number] = [824, TOP + 494];

const BLOCKS: HBlock[] = [
  { lines: [[{ text: "Cold", at: -12 }, { text: "email", at: -6 }], [{ text: "spam", at: t(2), accent: C.danger }, { text: "mein", at: t(3) }, { text: "ja", at: t(4) }], [{ text: "rahi", at: t(5) }, { text: "hai?", at: t(6) }]], out: t(7) - 9 },
  { lines: [[{ text: "Problem", at: t(7) }, { text: "aapki", at: t(8) }], [{ text: "copy", at: t(9), accent: INK }, { text: "nahi,", at: t(10) }]], out: t(11) - 9 },
  { lines: [[{ text: "setup", at: t(11), accent: C.danger }, { text: "hai.", at: t(12) }]], out: t(13) - 9 },
  { lines: [[{ text: "Mail Infra", at: t(13), accent: C.brandBlue, serif: false }], [{ text: "alag", at: t(17) }, { text: "domains", at: t(18), accent: C.success }]], out: t(21) - 9 },
  { lines: [[{ text: "inboxes", at: t(21) }], [{ text: "warm", at: t(22), accent: C.success }, { text: "karta", at: t(23) }, { text: "hai,", at: t(24) }]], out: t(25) - 9 },
  { lines: [[{ text: "SPF,", at: t(25) }, { text: "DKIM,", at: t(26) }, { text: "DMARC", at: t(27) }], [{ text: "set", at: t(28), accent: C.success }, { text: "karta", at: t(29) }, { text: "hai,", at: t(30) }]], out: t(31) - 9 },
  { lines: [[{ text: "har", at: t(32) }, { text: "inbox", at: t(33) }, { text: "pe", at: t(34) }], [{ text: "safe", at: t(35), accent: C.success }, { text: "limit", at: t(36), accent: C.success }]], out: t(39) - 9 },
  { lines: [[{ text: "Aap", at: t(39) }, { text: "bas", at: t(40) }, { text: "likho", at: t(41), accent: INK }], [{ text: "aur", at: t(42) }, { text: "bhejo.", at: t(43), accent: C.success }]], out: END_AT + 2 },
];

const Compose: React.FC<{ typing?: number; sendAt: number }> = ({ typing, sendAt }) => {
  const f = useCurrentFrame();
  const press = f >= sendAt - 1 && f <= sendAt + 6 ? 1 - 0.08 * Math.sin(clamp((f - sendAt + 1) / 7) * Math.PI) : 1;
  const lines = [700, 760, 520];
  return (
    <div style={{ position: "absolute", left: 56, right: 56, top: 112 }}>
      {[
        ["To", 420],
        ["Subject", 360],
      ].map(([label, w]) => (
        <div key={label as string} style={{ display: "flex", alignItems: "center", height: 78, borderBottom: "2px solid rgba(20,24,40,0.07)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: "#5A6478", width: 210 }}>{label}</div>
          <Bar w={w as number} h={24} />
        </div>
      ))}
      <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 22 }}>
        {lines.map((w, i) => {
          const g = typing === undefined ? 1 : clamp((f - typing - i * 9) / 10);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Bar w={w} h={22} grow={g} color="rgba(20,24,40,0.13)" />
              {typing !== undefined && g > 0 && g < 1 ? <div style={{ width: 4, height: 40, background: C.brandBlue, borderRadius: 2 }} /> : null}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", right: 0, top: 336, width: 220, height: 92, borderRadius: 46, background: `linear-gradient(180deg, #3A86D8 0%, ${C.brandBlue} 100%)`, boxShadow: "0 14px 30px rgba(40,112,188,0.35), inset 0 2px 0 rgba(255,255,255,0.35)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "#FFFFFF", transform: `scale(${press})` }}>
        Send
        <Icon name="reply" size={0} color="#FFFFFF" />
      </div>
    </div>
  );
};

const CopyCard: React.FC = () => {
  const f = useCurrentFrame();
  const ok = f - t(10);
  return (
    <div style={{ position: "absolute", left: 56, right: 56, top: 120 }}>
      {[760, 700, 780, 420].map((w, i) => (
        <Bar key={i} w={w} h={24} grow={clamp((f - t(7) + 10 - i * 5) / 10)} color="rgba(20,24,40,0.13)" style={{ marginBottom: 26 }} />
      ))}
      <div style={{ position: "absolute", right: 0, top: 210 }}>
        <Pill text="Copy" icon="check" tone={C.success} s={ok > 0 ? clamp(pop(ok), 0, 1.3) : 0} />
      </div>
    </div>
  );
};

const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const bad = (i: number) => f - (t(11) + i * 4);
  const split = snap(f - t(17));
  const warm = ramp(f, t(21) + 2, t(23) - 2, inOut);
  const logo = heavy(f - t(13) + 2);
  return (
    <>
      <div style={{ position: "absolute", right: 44, top: 26, height: 72, padding: "0 26px", borderRadius: 36, background: "rgba(255,255,255,0.9)", boxShadow: "0 10px 26px rgba(40,56,100,0.14)", display: "flex", alignItems: "center", transform: `translateY(${(1 - logo) * -80}px) scale(${0.6 + 0.4 * clamp(logo, 0, 1.2)})`, opacity: clamp(logo * 2) }}>
        <Logo variant="color" width={230} />
      </div>
      <div style={{ position: "absolute", left: 28, right: 28, top: 120 }}>
        <Row icon="globe" label="Domains" bad={f < t(13) ? bad(0) : -1} pending={f >= t(13)} ok={f - (t(18) + 8)} lit={f >= t(16) && f < t(21) ? ramp(f, t(16), t(16) + 8) : 0}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ position: "absolute", right: 130 + (2 - k) * 96 * split, opacity: k === 2 ? 1 : clamp(split * 1.5) }}>
              <Pill text="@" tone={C.brandBlue} s={k === 2 ? 1 : clamp(split, 0, 1.2)} />
            </div>
          ))}
        </Row>
        <Row icon="thermo" label="Warm-up" bad={f < t(13) ? bad(1) : -1} pending={f >= t(13)} ok={f - t(23)} lit={f >= t(21) - 4 && f < t(25) - 4 ? ramp(f, t(21) - 4, t(21) + 4) : 0}>
          <div style={{ position: "relative", width: 250, height: 26, borderRadius: 13, background: "rgba(20,24,40,0.10)", overflow: "hidden" }}>
            <div style={{ width: `${warm * 100}%`, height: "100%", borderRadius: 13, background: `linear-gradient(90deg, ${C.accent}, ${warm > 0.98 ? C.success : C.brandOrange})` }} />
            <Shine at={t(22)} w={250} h={26} r={13} />
          </div>
        </Row>
        <Row icon="shield" label="SPF, DKIM, DMARC" bad={f < t(13) ? bad(2) : -1} ok={-1} pending={f >= t(13)} />
        <Row icon="inbox" label="Limits" bad={f < t(13) ? bad(3) : -1} ok={-1} pending={f >= t(13)} />
      </div>
    </>
  );
};

const AUTH = [
  { name: "SPF", at: t(25) - 3 },
  { name: "DKIM", at: t(26) - 3 },
  { name: "DMARC", at: t(27) - 3 },
];

const Auth: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 28, right: 28, top: 120 }}>
      {AUTH.map((a) => (
        <Row key={a.name} icon="shield" label={a.name} bad={-1} ok={f - (a.at + 6)} lit={f >= a.at - 6 && f < a.at + 14 ? 1 - Math.abs(f - a.at - 4) / 10 : 0}>
          <Toggle on={f - a.at} />
        </Row>
      ))}
    </div>
  );
};

const KNOB_L = 150;
const KNOB_R = 850;
const knobValue = (f: number) => (f < t(35) - 6 ? 0.9 : mix(0.9, 0.3, inOut(clamp((f - (t(35) - 6)) / 16))) + (f > t(35) + 10 ? -0.03 * Math.exp(-(f - t(35) - 10) / 5) * Math.sin((f - t(35) - 10) * 0.9) : 0));
const knobX = (f: number) => 90 + mix(KNOB_L, KNOB_R, knobValue(f));

const Limits: React.FC = () => {
  const f = useCurrentFrame();
  const v = knobValue(f);
  return (
    <div style={{ position: "absolute", left: 28, right: 28, top: 120 }}>
      <Row icon="inbox" label="Per inbox" bad={f >= t(32) ? 99 : -1} ok={f - (t(36) + 2)}>
        <Pill text="Safe" tone={C.success} s={f > t(35) + 6 ? clamp(pop(f - t(35) - 6), 0, 1.3) : 0} />
      </Row>
      <div style={{ position: "absolute", left: KNOB_L - 28 - 60, width: KNOB_R - KNOB_L + 120, top: 190, height: 120 }}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 48, height: 24, borderRadius: 12, background: `linear-gradient(90deg, ${C.success} 0%, ${C.success} 55%, ${C.warning} 62%, ${C.warning} 75%, ${C.danger} 82%, ${C.danger} 100%)`, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: 60 + v * (KNOB_R - KNOB_L) - 40, top: 20, width: 80, height: 80, borderRadius: 40, background: "#FFFFFF", boxShadow: `0 8px 22px rgba(20,24,40,0.25), 0 0 0 6px ${v < 0.56 ? C.success : C.danger}55` }} />
      </div>
    </div>
  );
};

const SEGS: Seg[] = [
  { id: "compose", from: -10, h: 580, kicker: "NEW EMAIL", content: <Compose sendAt={5} /> },
  { id: "copy", from: t(7) - 8, h: 470, kicker: "YOUR COPY", content: <CopyCard /> },
  { id: "setup", from: t(11) - 8, h: 700, kicker: "YOUR SETUP", kickerColor: C.danger, content: <Setup /> },
  { id: "setup", from: t(13) - 6, h: 700, kicker: "SET UP FOR YOU", kickerColor: C.brandBlue, content: <Setup /> },
  { id: "auth", from: t(25) - 14, h: 560, kicker: "AUTHENTICATION", kickerColor: C.brandBlue, content: <Auth /> },
  { id: "limits", from: t(31) - 8, h: 470, kicker: "DAILY LIMITS", kickerColor: C.brandBlue, content: <Limits /> },
  { id: "compose2", from: t(39) - 8, h: 580, kicker: "NEW EMAIL", content: <Compose typing={t(41) - 4} sendAt={t(43)} /> },
];



const hidden = (f: number) => {
  const a = ramp(f, 5, 14, expoIn);
  const back = ramp(f, t(7) - 10, t(7) + 2, expoOut);
  const b = ramp(f, SEND2 + 1, SEND2 + 11, expoIn);
  if (f < t(7) - 10) return a;
  if (f < SEND2) return 1 - back;
  return b;
};

const push = (f: number) => {
  const kicks = [12, t(17), t(22), AUTH[0]!.at, AUTH[1]!.at, AUTH[2]!.at, t(35), SEND2];
  return 0.012 * Math.sin(f * 0.02) + kicks.reduce((acc, k) => {
    const d = f - k;
    return d < 0 || d > 16 ? acc : acc + 0.018 * Math.exp(-d / 5) * Math.min(1, d / 2);
  }, 0);
};

const WAYS: Way[] = [
  { f: -14, x: 900, y: 1400 },
  { f: 3, x: SEND[0], y: SEND[1] },
  { f: 5, x: SEND[0], y: SEND[1], click: true },
  { f: 40, x: 1000, y: 1560 },
  { f: t(13) - 4, x: 940, y: 1420 },
  { f: t(17) - 6, x: 780, y: rowY(0) + 10 },
  { f: t(17) - 4, x: 780, y: rowY(0) + 10, click: true },
  { f: t(21) - 6, x: 780, y: rowY(1) + 10 },
  { f: t(21) - 4, x: 780, y: rowY(1) + 10, click: true },
  { f: AUTH[0]!.at - 2, x: TOGGLE_X, y: rowY(0) + 8 },
  { f: AUTH[0]!.at, x: TOGGLE_X, y: rowY(0) + 8, click: true },
  { f: AUTH[1]!.at - 2, x: TOGGLE_X, y: rowY(1) + 8 },
  { f: AUTH[1]!.at, x: TOGGLE_X, y: rowY(1) + 8, click: true },
  { f: AUTH[2]!.at - 2, x: TOGGLE_X, y: rowY(2) + 8 },
  { f: AUTH[2]!.at, x: TOGGLE_X, y: rowY(2) + 8, click: true },
  { f: t(31) - 10, x: 980, y: 1400 },
  { f: t(35) - 10, x: knobX(0) + 6, y: TOP + 120 + 190 + 64 },
  { f: t(35) - 7, x: knobX(0) + 6, y: TOP + 120 + 190 + 64 },
  ...Array.from({ length: 9 }, (_, i) => {
    const f = t(35) - 6 + i * 2;
    return { f, x: knobX(f) + 6, y: TOP + 120 + 190 + 64 };
  }),
  { f: t(39) - 4, x: 980, y: 1450 },
  { f: t(41) - 6, x: 560, y: 1010 },
  { f: SEND2 - 4, x: SEND[0], y: SEND[1] },
  { f: SEND2, x: SEND[0], y: SEND[1], click: true },
  { f: SEND2 + 24, x: 1010, y: 1560 },
];

const win = (f: number, a: number, b: number) => ramp(f, a, a + 8, inOut) * (1 - ramp(f, b - 8, b, inOut));

const cursorShow = (f: number) => {
  if (f < 40) return 1 - ramp(f, 26, 36, inOut);
  return Math.max(
    win(f, t(16) - 8, t(21) + 14),
    win(f, t(25) - 14, t(27) + 14),
    win(f, t(35) - 22, t(35) + 22),
    win(f, t(40), SEND2 + 20),
  );
};

const Flight: React.FC<{ start: number; from: [number, number]; to: [number, number]; color: string }> = ({ start, from, to, color }) => {
  const f = useCurrentFrame();
  const k = f - start;
  if (k < 0 || k > 20) return null;
  const e = inOut(clamp(k / 13));
  const x = mix(from[0], to[0], e);
  const y = mix(from[1], to[1], e) - Math.sin(Math.PI * e) * 160 + clamp((k - 10) / 6) * 70;
  const s = clamp(pop(k), 0, 1.15) * (1 - clamp((k - 8) / 8) * 0.38);
  const z = mix(1.2, 0.14, inOut(clamp((k - 4) / 9)));
  return (
    <group position={worldAt(x, y, z)} rotation={[0.3 - e * 0.5, -0.4 + e * 0.72, (1 - e) * 0.3]} scale={[s * 0.95, s * 0.95, s * 0.55]}>
      <GlossEnvelope color={color} flap="#CFE0FB" />
    </group>
  );
};

const Folder: React.FC<{ inAt: number; outAt: number; land: number; pos: [number, number]; back: string; front: string; emblem: string }> = ({ inAt, outAt, land, pos, back, front, emblem }) => {
  const f = useCurrentFrame();
  if (f < inAt || f > outAt + 12) return null;
  const s = clamp(pop(f - inAt), 0, 1.2) * (1 - ramp(f, outAt, outAt + 10, expoIn));
  const open = f < land ? ramp(f, inAt + 2, land - 8, inOut) * 1.1 : 1.1 * (1 - snap(f - land));
  const bounce = f >= land ? Math.exp(-(f - land) / 6) * Math.sin((f - land) * 0.9) * 0.12 : 0;
  return (
    <group position={worldAt(pos[0], pos[1] + drift(f, 3, 8), 0)} rotation={[0.18 + drift(f, 2, 0.04), -0.32 + drift(f, 5, 0.06), 0]} scale={s * (1 + bounce) * 1.45}>
      <GlossFolder back={back} front={front} emblem={emblem} open={clamp(open, 0, 1.4)} />
    </group>
  );
};

const Shield: React.FC = () => {
  const f = useCurrentFrame();
  const inAt = t(28) - 4;
  if (f < inAt || f > t(31)) return null;
  const s = clamp(pop(f - inAt), 0, 1.2) * (1 - ramp(f, t(31) - 18, t(31) - 10, expoIn));
  return (
    <group position={worldAt(540, 1440 + drift(f, 4, 6), 1)} rotation={[0.1, -0.5 + (1 - clamp(heavy(f - inAt))) * 3 + drift(f, 6, 0.1), 0.08]} scale={s * 0.72}>
      <GlossShield color="#22B07F" mark="✓" />
    </group>
  );
};

const Chip: React.FC<{ at: number; out: number; x: number; y: number; text: string; tone: string; icon: "x" | "check" }> = ({ at, out, x, y, text, tone, icon }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 10) return null;
  const s = clamp(pop(f - at), 0, 1.25) * (1 - ramp(f, out, out + 8, expoIn));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "0% 50%" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 12, height: 76, padding: "0 30px", borderRadius: 38, background: "#FFFFFF", boxShadow: "0 16px 36px rgba(40,56,100,0.18)", fontFamily: SANS, fontWeight: 700, fontSize: 44, color: INK }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: tone, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name={icon} size={28} color="#FFFFFF" stroke={3.4} />
        </div>
        {text}
      </div>
    </div>
  );
};

const FOCUS = [
  { a: t(16) - 6, b: t(25) - 16, x: 540, y: rowY(1), k: 0.09 },
  { a: t(25) - 10, b: t(31) - 10, x: 540, y: rowY(1), k: 0.1 },
  { a: t(35) - 16, b: t(39) - 10, x: 540, y: TOP + 120 + 190 + 64, k: 0.1 },
  { a: SEND2 - 14, b: SEND2 + 4, x: 540, y: SEND[1], k: 0.08 },
];

const focusAt = (f: number) => {
  const w = FOCUS.find((z) => f >= z.a && f <= z.b);
  if (!w) return { amount: 0, x: 540, y: 960 };
  return { amount: w.k * inOut(clamp((f - w.a) / 14)) * (1 - inOut(clamp((f - (w.b - 12)) / 12))), x: w.x, y: w.y };
};

const END_WAYS: Way[] = [
  { f: 18, x: 900, y: 1500 },
  { f: 42, x: 600, y: 1190 },
  { f: 46, x: 600, y: 1190, click: true },
  { f: 70, x: 600, y: 1200 },
];

const endCursorShow = (f: number) => ramp(f, 18, 26, inOut) * (1 - ramp(f, 58, 66, inOut));

export const GlassUI: React.FC = () => {
  const f = useCurrentFrame();
  const warmth = ramp(f, t(21), t(24)) * (1 - ramp(f, t(25), t(25) + 20));
  const cam = 1 + 0.03 * ramp(f, 0, END_AT, inOut);
  const focus = focusAt(f);
  return (
    <AbsoluteFill>
      <LightBackdrop warmth={warmth} />
      <AbsoluteFill style={{ transform: `scale(${cam}) translateY(${drift(f, 9, 6)}px)` }}>
        {BLOCKS.map((b, i) => (
          <Headline key={i} block={b} top={b.lines.length === 1 ? 386 : b.lines.length === 3 ? 262 : 330} />
        ))}
        <AbsoluteFill style={{ transform: `scale(${1 + focus.amount})`, transformOrigin: `${focus.x}px ${focus.y}px` }}>
        <MorphGlass segs={SEGS} top={TOP} hidden={hidden} push={push} />
        <AbsoluteFill>
          <IconCanvas>
            <Flight start={7} from={[540, TOP + 280]} to={[540, 1460]} color="#5C9BEA" />
            <Folder inAt={6} outAt={t(7) - 12} land={26} pos={[540, 1500]} back="#F07A8A" front="#E8485C" emblem="!" />
            <Shield />
            <Flight start={SEND2 + 2} from={[540, TOP + 280]} to={[540, 1460]} color="#5C9BEA" />
            <Folder inAt={SEND2 - 2} outAt={END_AT + 30} land={SEND2 + 15} pos={[540, 1500]} back="#7FDDB8" front="#25B886" emblem="" />
          </IconCanvas>
        </AbsoluteFill>
        <Chip at={28} out={t(7) - 12} x={680} y={1330} text="Spam" tone={C.danger} icon="x" />
        <Chip at={SEND2 + 16} out={END_AT + 30} x={680} y={1330} text="Inbox" tone={C.success} icon="check" />
        <Sparkles at={t(28)} x={540} y={1440} color={C.success} />
        <Sparkles at={SEND2 + 15} x={540} y={1430} color={C.success} />
        <Cursor ways={WAYS} show={cursorShow} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Grain />
      <Sequence from={END_AT}>
        <EndCard reveal="fade" pulseAt={46} origin={[50, 74]} headline={["Cold email,", "set up *right.*"]} proof={["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} secondary="Link bio mein hai" />
      </Sequence>
    </AbsoluteFill>
  );
};
