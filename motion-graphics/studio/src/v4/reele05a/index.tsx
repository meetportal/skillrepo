import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { clamp, drift, expoIn, expoOut, hexMix, inOut, mix, pop, ramp, snap } from "../../v3/motion";
import { Bubble, COMPOSER_TOP, Composer, FONT, GAP, HEADER, Header, Icon, Karaoke, ME_BOTTOM, SCREEN_BG, SH, SW, Ticks, VoiceNote, textHeight } from "./phone";
import { ChatEnd } from "./endcard";
import { END_AT, t } from "./timing";

const SEND = -24;
const VOICE = 0;
const TR1 = t(0) - 1;
const DIAG = t(5) - 5;
const BURN = t(13) + 6;
const TR3 = t(14) - 4;
const CARD_IN = t(14) + 4;
const CARD_BURN = t(15);
const STAMP = t(16) + 2;
const CHECK = t(18) - 4;
const CARD_OUT = CHECK - 8;
const REPLY = t(40) - 3;
const TR5 = t(44) - 4;
const BLOOM = END_AT - 16;

const END_HIT = 44;
const CONTACT = "Nora";
const REPLY_FROM = "Priya:";
const REPLY_TEXT = "payment bhej diya!";

const DIAG_H = textHeight(2) + 420;
const CHECK_PAD = 34;
const CHECK_TITLE = 96;
const ROW_H = 178;
const CHECK_H = CHECK_PAD + CHECK_TITLE + 16 + ROW_H * 4 + 20;
const ROW_AT = [t(23), t(27), t(31), t(36)];

type Msg = { id: string; at: number; h: number };

const MSGS: Msg[] = [
  { id: "old0", at: -210, h: textHeight(1) },
  { id: "old00", at: -180, h: textHeight(1) },
  { id: "old1", at: -150, h: textHeight(1) },
  { id: "old2", at: -120, h: textHeight(1) },
  { id: "old3", at: -90, h: textHeight(1) },
  { id: "old4", at: -60, h: textHeight(1) },
  { id: "me1", at: SEND, h: textHeight(2) },
  { id: "voice", at: VOICE, h: 150 },
  { id: "tr1", at: TR1, h: textHeight(2) },
  { id: "diag", at: DIAG, h: DIAG_H },
  { id: "tr3", at: TR3, h: textHeight(2) },
  { id: "check", at: CHECK, h: CHECK_H },
  { id: "me2", at: REPLY, h: textHeight(2) },
  { id: "tr5", at: TR5, h: textHeight(1) },
];

const layout = (f: number) => {
  const tops: Record<string, number> = {};
  let y = COMPOSER_TOP - 26;
  for (const m of [...MSGS].reverse()) {
    if (f < m.at) continue;
    const g = 1 - Math.pow(1 - clamp((f - m.at) / 13), 3);
    y -= (m.h + GAP) * g;
    tops[m.id] = y + GAP * g;
  }
  return tops;
};

type Cam = { fx: number; fy: number; s: number; rx: number; ry: number; ox: number; oy: number };

const FULL: Cam = { fx: SW / 2, fy: SH / 2, s: 0.915, rx: 0, ry: 0, ox: 0, oy: 4 };
const OPEN: Cam = { ...FULL, s: 0.88, oy: 60 };
const BACK: Cam = { ...FULL, rx: 3, ry: -4 };

const rowY = (f: number, i: number) => (layout(f).check ?? COMPOSER_TOP) + CHECK_PAD + CHECK_TITLE + 16 + i * ROW_H + ROW_H / 2;
const tilt = (rx: number, ry: number) => (): Cam => ({ ...FULL, rx, ry });

type Key = { at: number; dur: number; to: (f: number) => Cam; ease: (x: number) => number };

const KEYS: Key[] = [
  { at: -3, dur: 30, to: () => FULL, ease: expoOut },
  { at: DIAG + 4, dur: 26, to: tilt(3, -3), ease: inOut },
  { at: TR3 - 4, dur: 24, to: () => BACK, ease: inOut },
  { at: CHECK - 2, dur: 22, to: tilt(0, 2), ease: inOut },
  { at: ROW_AT[0]! - 18, dur: 20, to: tilt(2, -1), ease: inOut },
  { at: ROW_AT[2]! - 16, dur: 18, to: tilt(-1, 2), ease: inOut },
  { at: ROW_AT[3]! + 12, dur: 18, to: () => FULL, ease: inOut },
];

const lerpCam = (a: Cam, b: Cam, p: number): Cam => ({
  fx: mix(a.fx, b.fx, p),
  fy: mix(a.fy, b.fy, p),
  s: mix(a.s, b.s, p),
  rx: mix(a.rx, b.rx, p),
  ry: mix(a.ry, b.ry, p),
  ox: mix(a.ox, b.ox, p),
  oy: mix(a.oy, b.oy, p),
});

const pulse = (k: number, len: number) => (k >= 0 && k < len ? Math.sin((k / len) * Math.PI) * (1 - k / len) : 0);

const camAt = (f: number): Cam => {
  let c = OPEN;
  for (const k of KEYS) {
    if (f < k.at) break;
    c = lerpCam(c, k.to(f), k.ease(clamp((f - k.at) / k.dur)));
  }
  const punch = ROW_AT.reduce((a, at) => a + pulse(f - at, 16), 0) + pulse(f - BURN, 14) * 0.6 + pulse(f - STAMP, 14) * 0.5;
  const b = f - BURN;
  const shake = b >= 0 && b < 14 ? Math.exp(-b / 4.5) : 0;
  return {
    ...c,
    s: c.s * (1 + 0.012 * punch),
    rx: c.rx + drift(f, 1, 0.8),
    ry: c.ry + drift(f, 2, 1),
    ox: c.ox + drift(f, 3, 3) + Math.sin(b * 2.3) * 9 * shake,
    oy: c.oy + drift(f, 4, 3) + Math.cos(b * 2.9) * 7 * shake,
  };
};

const toCanvas = (cam: Cam, x: number, y: number) => [540 + cam.ox + (x - cam.fx) * cam.s, 960 + cam.oy + (y - cam.fy) * cam.s] as const;

const BOKEH = Array.from({ length: 17 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const warm = r(5) < 0.62;
  return { x: r(1) * 1180 - 50, y: r(2) * 2000 - 40, size: 110 + r(3) * 240, o: 0.12 + r(4) * 0.2, warm, color: warm ? (r(6) < 0.5 ? "240,156,72" : "255,214,170") : "120,160,240", depth: 0.4 + r(7) * 0.8 };
});

const Room = ({ cam, f }: { cam: Cam; f: number }) => {
  const zoom = Math.pow(cam.s / 0.84, 0.3);
  const warmth = ramp(f, ROW_AT[3]! - 10, REPLY + 6, inOut);
  const mid = hexMix("#1F1C30", "#3A2A24", warmth);
  const edge = hexMix("#06070C", "#140D0B", warmth);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 44%, ${mid} 0%, ${hexMix("#100F1C", "#21160F", warmth)} 50%, ${edge} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 12% 8%, rgba(240,156,72,${0.22 + warmth * 0.2}), transparent 46%)` }} />
      <AbsoluteFill style={{ filter: "blur(7px)" }}>
        {BOKEH.map((b, i) => {
          const x = 540 + (b.x - 540) * zoom - cam.ox * 0.18 * b.depth - cam.ry * 3 * b.depth + drift(f * 0.6, i + 9, 10);
          const y = 960 + (b.y - 960) * zoom - cam.oy * 0.12 * b.depth + cam.rx * 3 * b.depth + drift(f * 0.6, i + 31, 8);
          const size = b.size * zoom;
          const color = !b.warm && warmth > 0 ? "240,170,110" : b.color;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - size / 2,
                top: y - size / 2,
                width: size,
                height: size,
                borderRadius: "50%",
                opacity: b.o * (0.85 + 0.15 * Math.sin(f * 0.04 + i)) * (1 + warmth * 0.4),
                background: `radial-gradient(circle, rgba(${color},0.5) 0%, rgba(${color},0.45) 56%, rgba(${color},0.7) 65%, rgba(${color},0) 72%)`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const EMBERS = Array.from({ length: 22 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 91.7 + n * 47.3) * 24634.6345;
    return x - Math.floor(x);
  };
  return { x: 140 + r(1) * 480, phase: r(2) * 30, life: 22 + r(3) * 18, size: 6 + r(4) * 9, sway: (r(5) - 0.5) * 60 };
});

const Diagram = ({ f }: { f: number }) => {
  const W = 764;
  const cx = W / 2;
  const cy = 160;
  const heat = ramp(f, t(9), BURN + 2, inOut);
  const burned = pop(f - BURN + 1);
  const char = ramp(f, BURN - 2, BURN + 10);
  let bump = 0;
  const envs = Array.from({ length: 18 }, (_, k) => {
    const spawn = DIAG + 8 + k * 3.2;
    const p = clamp((f - spawn) / 15);
    const side = k % 2 === 0 ? -1 : 1;
    const sy = 60 + ((k * 67) % 220);
    const e = p * p;
    const x = mix(cx + side * 320, cx + side * 150, e);
    const y = mix(sy, cy, e) - Math.sin(p * Math.PI) * 30;
    const hit = f - (spawn + 15);
    if (hit >= 0 && hit < 8) bump += (1 - hit / 8) * 0.025;
    return { k, x, y, show: p > 0 && p < 1 && spawn < BURN - 4, o: clamp(p * 4) * (1 - clamp((p - 0.8) * 5)), s: 1 - e * 0.35 };
  });
  const flash = clamp(1 - (f - BURN) / 8) * (f >= BURN ? 1 : 0);
  const shimmer = heat * 7;
  return (
    <div style={{ position: "relative", width: W, height: 400, marginTop: 20 }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="heat05" x="-10%" y="-40%" width="120%" height="180%">
          <feTurbulence type="turbulence" baseFrequency="0.012 0.07" numOctaves={2} seed={Math.floor(f / 2) % 97} />
          <feDisplacementMap in="SourceGraphic" scale={shimmer} />
        </filter>
      </svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: `radial-gradient(ellipse at 50% 42%, rgba(240,84,104,${heat * 0.22}), rgba(8,12,24,0.55) 62%)`, border: "2px solid rgba(255,255,255,0.05)" }} />
      {envs.map((e) =>
        e.show ? (
          <div key={e.k} style={{ position: "absolute", left: e.x - 30, top: e.y - 30, opacity: e.o, transform: `scale(${e.s})` }}>
            <Icon name="mail" size={60} color={hexMix(C.text, "#FFB3BD", heat)} stroke={2} />
          </div>
        ) : null,
      )}
      {EMBERS.map((m, i) => {
        if (heat < 0.35) return null;
        const age = (f + m.phase) % m.life;
        const p = age / m.life;
        const x = m.x + Math.sin(p * 5 + i) * m.sway * p;
        const y = cy + 20 - p * 190;
        const o = Math.sin(p * Math.PI) * clamp((heat - 0.35) * 3) * (1 + flash);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: m.size, height: m.size, borderRadius: "50%", background: i % 3 ? "#FFB066" : "#FF6A3D", boxShadow: `0 0 ${m.size * 2}px rgba(255,140,60,0.9)`, opacity: o }} />;
      })}
      <div style={{ position: "absolute", left: cx - 290, top: cy - 70, width: 580, height: 140, filter: heat > 0.05 ? "url(#heat05)" : undefined }}>
        <div
          style={{
            position: "absolute",
            left: 20,
            top: 12,
            width: 540,
            height: 116,
            borderRadius: 58,
            background: char > 0 ? `radial-gradient(ellipse 70% 90% at 50% 45%, ${hexMix("#2A3552", C.danger, heat)} 45%, ${hexMix(C.danger, "#6E1622", char)} 78%, ${hexMix(C.danger, "#22080C", char)} 100%)` : hexMix("#2A3552", C.danger, heat),
            boxShadow: `0 0 ${40 + heat * 70}px rgba(255,90,70,${heat * 0.6}), inset 0 0 ${26 * char}px rgba(30,6,8,${0.9 * char}), inset 0 2px 0 rgba(255,255,255,0.15)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 52,
            color: C.text,
            textShadow: "0 2px 10px rgba(40,0,6,0.7)",
            transform: `scale(${1 + bump + flash * 0.06})`,
          }}
        >
          <Icon name="globe" size={50} color={C.text} stroke={2.2} />
          willowrig.co
        </div>
      </div>
      <div style={{ position: "absolute", left: cx - 240, top: cy - 120, width: 480, height: 240, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,150,0.75), transparent 62%)", opacity: flash, mixBlendMode: "screen" }} />
      <div
        style={{
          position: "absolute",
          left: cx - 190,
          top: 280,
          width: 380,
          height: 104,
          borderRadius: 52,
          background: "#3A1E24",
          border: `3px solid ${C.danger}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 62,
          color: C.danger,
          opacity: clamp((f - BURN + 1) / 3),
          transform: `scale(${0.4 + 0.6 * burned})`,
        }}
      >
        <Icon name="flame" size={46} color={C.danger} stroke={2.4} />
        burned
      </div>
    </div>
  );
};

const Ring = ({ f, at }: { f: number; at: number }) => {
  const done = pop(f - at);
  const draw = ramp(f, at + 2, at + 12);
  return (
    <div style={{ position: "relative", width: 76, height: 76, flexShrink: 0 }}>
      <svg width={76} height={76} viewBox="0 0 76 76" style={{ position: "absolute", transform: `rotate(${f * 1.6}deg)`, opacity: 1 - clamp((f - at) / 4) }}>
        <circle cx={38} cy={38} r={33} stroke="#6B7590" strokeWidth={4} fill="none" strokeDasharray="10 9" />
      </svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: 38, background: C.success, transform: `scale(${done})`, boxShadow: `0 0 30px rgba(48,200,152,${0.5 * clamp(done)})` }} />
      <div style={{ position: "absolute", left: 14, top: 14 }}>
        <Icon name="check" size={48} color={C.ink} stroke={3.4} draw={draw} />
      </div>
      {f >= at && f < at + 16 ? <div style={{ position: "absolute", inset: -clamp((f - at) / 16) * 40, borderRadius: "50%", border: `4px solid ${C.success}`, opacity: 1 - clamp((f - at) / 16) }} /> : null}
    </div>
  );
};

const RowVisual = ({ f, i, at }: { f: number; i: number; at: number }) => {
  if (i === 0) {
    const split = pop(f - at + 3);
    const c = hexMix("#3A4560", C.success, ramp(f, at, at + 10));
    return (
      <div style={{ position: "relative", height: 40, width: 520 }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ position: "absolute", left: k * 180 * split, top: 2, width: 160, height: 36, borderRadius: 18, background: c, opacity: k === 0 ? 1 : clamp(split * 3), boxShadow: "inset 0 2px 0 rgba(255,255,255,0.2)" }} />
        ))}
      </div>
    );
  }
  if (i === 1) {
    const fill = ramp(f, at - 16, at + 16, inOut);
    return (
      <div style={{ position: "relative", height: 40, width: 520 }}>
        <div style={{ position: "absolute", top: 7, left: 0, width: 520, height: 26, borderRadius: 13, background: "#26304A" }} />
        <div style={{ position: "absolute", top: 7, left: 0, width: 520 * fill, height: 26, borderRadius: 13, background: `linear-gradient(90deg, ${C.warning}, ${hexMix(C.warning, C.success, fill)})`, boxShadow: `0 0 24px rgba(48,200,152,${0.4 * fill})` }} />
      </div>
    );
  }
  if (i === 2) {
    return (
      <div style={{ display: "flex", gap: 26, height: 40, alignItems: "center" }}>
        {[0, 1, 2].map((k) => {
          const on = ramp(f, at - 14 + k * 6, at - 6 + k * 6);
          return (
            <div key={k} style={{ transform: `scale(${0.8 + 0.2 * pop(f - (at - 14 + k * 6))})` }}>
              <Icon name="shield" size={46} color={hexMix("#5C6478", C.success, on)} stroke={2.2} />
            </div>
          );
        })}
      </div>
    );
  }
  const k = snap(f - at + 8);
  const x = mix(470, 200, k);
  const safe = clamp((470 - x) / 200);
  return (
    <div style={{ position: "relative", height: 40, width: 520 }}>
      <div style={{ position: "absolute", top: 12, left: 0, width: 312, height: 16, borderRadius: 8, background: "rgba(48,200,152,0.45)" }} />
      <div style={{ position: "absolute", top: 12, left: 320, width: 200, height: 16, borderRadius: 8, background: "rgba(240,84,104,0.45)" }} />
      <div style={{ position: "absolute", top: -2, left: x - 22, width: 44, height: 44, borderRadius: 22, background: hexMix(C.danger, C.success, safe), boxShadow: "0 6px 16px rgba(0,0,0,0.4), inset 0 2px 0 rgba(255,255,255,0.4)" }} />
    </div>
  );
};

const ROWS = ["Alag domains", "Inboxes warm", "SPF, DKIM, DMARC set", "Har inbox pe safe limit"];

const Checklist = ({ f }: { f: number }) => {
  const named = ramp(f, t(18) - 2, t(18) + 8);
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, height: CHECK_TITLE, whiteSpace: "nowrap" }}>
        <Logo variant="white" width={330} style={{ filter: `drop-shadow(0 0 ${18 * named}px rgba(74,142,219,0.9))` }} />
        <span style={{ fontWeight: 600, color: C.muted, fontSize: 60 }}>setup</span>
      </div>
      <div style={{ height: 2, background: "rgba(255,255,255,0.08)", margin: "6px 0 8px" }} />
      {ROWS.map((label, i) => {
        const at = ROW_AT[i]!;
        const lit = ramp(f, at, at + 8);
        const glow = pulse(f - at, 18);
        return (
          <div key={label} style={{ height: ROW_H, display: "flex", alignItems: "center", gap: 30, transform: `scale(${1 + 0.05 * glow})`, transformOrigin: "20% 50%", background: `rgba(48,200,152,${0.1 * glow})`, borderRadius: 30, margin: "0 -16px", padding: "0 16px" }}>
            <Ring f={f} at={at} />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ fontSize: 54, lineHeight: "66px", fontWeight: 600, color: hexMix("#7C88A0", C.text, lit) }}>{label}</div>
              <RowVisual f={f} i={i} at={at} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const statusAt = (f: number) => {
  const typing = [DIAG, TR3, CHECK, TR5].some((a) => f >= a - 10 && f < a);
  if (typing) return { text: "typing...", color: C.accent };
  return { text: "online", color: C.success };
};

const Mine = ({ f, at, text }: { f: number; at: number; text: string }) => (
  <Bubble side="me" f={f} at={at} height={textHeight(1)} style={{ paddingRight: 110 }}>
    <div>{text}</div>
    <div style={{ position: "absolute", right: 30, bottom: 20 }}>
      <Ticks f={f} at={at} />
    </div>
  </Bubble>
);

const Screen = ({ f, cam }: { f: number; cam: Cam }) => {
  const tops = layout(f);
  const msg = (id: string, node: ReactNode) => (tops[id] === undefined ? null : <div key={id} style={{ position: "absolute", left: 0, top: tops[id]! - HEADER, width: SW, opacity: id.startsWith("old") ? 0.3 + 0.7 * reveal : 1 }}>{node}</div>);
  const reveal = clamp((f - 40) / 14);
  const sweep = ((f + 40) % 150) / 150;
  return (
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #0D1222, ${SCREEN_BG} 40%, #090C17)`, overflow: "hidden", borderRadius: 108 }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.5, background: "radial-gradient(circle at 80% 20%, rgba(240,156,72,0.08), transparent 50%), radial-gradient(circle at 10% 80%, rgba(74,142,219,0.08), transparent 50%)" }} />
      <div style={{ position: "absolute", left: 0, top: HEADER, width: SW, height: COMPOSER_TOP - HEADER, overflow: "hidden" }}>
      {msg("old0", <Mine f={f} at={-210} text="Cold emails bhej diye" />)}
      {msg("old00", <Bubble side="them" f={f} at={-180} height={textHeight(1)}>Replies aaye?</Bubble>)}
      {msg("old1", <Bubble side="them" f={f} at={-150} height={textHeight(1)}>Spam check kiya?</Bubble>)}
      {msg("old2", <Mine f={f} at={-120} text="Haan, spam mein hain" />)}
      {msg("old3", <Bubble side="them" f={f} at={-90} height={textHeight(1)}>Priya ka invoice?</Bubble>)}
      {msg("old4", <Mine f={f} at={-60} text="Kal bheja tha" />)}
      {msg(
        "me1",
        <Bubble side="me" f={f} at={SEND} height={textHeight(2)} style={{ paddingRight: 110 }}>
          <div>yaar invoice bhi</div>
          <div>Priya ke spam mein!</div>
          <div style={{ position: "absolute", right: 30, bottom: 20 }}>
            <Ticks f={f} at={SEND} />
          </div>
        </Bubble>,
      )}
      {msg(
        "voice",
        <Bubble side="them" f={f} at={VOICE} height={150} style={{ padding: "28px 34px" }}>
          <VoiceNote f={f} />
        </Bubble>,
      )}
      {msg(
        "tr1",
        <Bubble side="them" f={f} at={TR1} height={textHeight(2)}>
          <Karaoke f={f} lines={[[0, 1, 2], [3, 4]]} accent={{ 1: C.accent, 3: C.danger }} />
        </Bubble>,
      )}
      {msg(
        "diag",
        <Bubble side="them" f={f} at={DIAG} height={DIAG_H} width={840} calm>
          <Karaoke f={f} lines={[[5, 6, 7, 8], [9, 10, 11, 12, 13]]} accent={{ 6: C.accent, 7: C.accent, 9: C.accent, 10: C.accent }} />
          <Diagram f={f} />
        </Bubble>,
      )}
      {msg(
        "tr3",
        <Bubble side="them" f={f} at={TR3} height={textHeight(2)}>
          <Karaoke f={f} lines={[[14, 15], [16, 17]]} accent={{ 14: C.danger, 15: C.danger, 16: C.accent }} />
        </Bubble>,
      )}
      {msg(
        "check",
        <Bubble side="them" f={f} at={CHECK} height={CHECK_H} width={880} style={{ padding: `${CHECK_PAD}px 40px 20px` }} calm>
          <Checklist f={f} />
        </Bubble>,
      )}
      {msg(
        "me2",
        <Bubble side="me" f={f} at={REPLY} height={textHeight(2)} style={{ paddingRight: 110 }}>
          <div style={{ fontWeight: 800 }}>{REPLY_FROM}</div>
          <div>{REPLY_TEXT}</div>
          <div style={{ position: "absolute", right: 30, bottom: 20 }}>
            <Ticks f={f} at={REPLY} />
          </div>
        </Bubble>,
      )}
      {msg(
        "tr5",
        <Bubble side="them" f={f} at={TR5} height={textHeight(1)}>
          <Karaoke f={f} lines={[[44, 45, 46]]} accent={{ 46: C.accent }} />
        </Bubble>,
      )}
      </div>
      <Header f={f} status={statusAt(f)} name={CONTACT} />
      <Composer f={f} text={[""]} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `linear-gradient(${112 + cam.ry * 1.5}deg, transparent ${sweep * 160 - 60}%, rgba(255,255,255,0.09) ${sweep * 160 - 48}%, transparent ${sweep * 160 - 36}%)` }} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `linear-gradient(${118 + cam.ry * 1.5}deg, transparent 30%, rgba(255,255,255,0.05) 44%, transparent 58%)` }} />
    </div>
  );
};

const Phone = ({ f, cam, dim }: { f: number; cam: Cam; dim: number }) => {
  const dx = -cam.ry * 1.6 + 10;
  const dy = cam.rx * 1.6 + 14;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - cam.fx,
        top: 960 - cam.fy,
        width: SW,
        height: SH,
        transformOrigin: `${cam.fx}px ${cam.fy}px`,
        transform: `translate(${cam.ox}px, ${cam.oy}px) perspective(2600px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) scale(${cam.s})`,
        filter: dim > 0.01 ? `brightness(${1 - 0.6 * dim}) blur(${dim * 6}px)` : undefined,
      }}
    >
      <div style={{ position: "absolute", left: 60, right: 60, top: SH + 30, height: 120, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.7), rgba(0,0,0,0.25) 50%, transparent 72%)" }} />
      <div style={{ position: "absolute", inset: -150, borderRadius: 300, background: "radial-gradient(ellipse at center, rgba(120,150,255,0.2), transparent 65%)" }} />
      <div style={{ position: "absolute", inset: -26, borderRadius: 134, transform: `translate(${dx}px, ${dy}px)`, background: "linear-gradient(160deg, #23252E, #08090C 60%)", boxShadow: "0 70px 140px rgba(0,0,0,0.7)" }} />
      <div
        style={{
          position: "absolute",
          inset: -26,
          borderRadius: 134,
          background: "linear-gradient(145deg, #565B6B 0%, #1C1E26 20%, #0B0C11 60%, #34374A 100%)",
          boxShadow: "inset 3px 3px 0 rgba(255,255,255,0.22), inset -3px -3px 0 rgba(0,0,0,0.6), inset -6px 0 14px rgba(240,156,72,0.28), 0 0 0 1px rgba(255,255,255,0.06)",
        }}
      />
      <Screen f={f} cam={cam} />
    </div>
  );
};

const ITEMS = [
  ["Design", 0.62],
  ["Setup", 0.44],
  ["Support", 0.54],
] as const;

const InvoiceCard = ({ f }: { f: number }) => {
  const local = f - CARD_IN;
  if (local < 0) return null;
  const p = expoOut(clamp(local / 16));
  const out = Math.max(0, f - CARD_OUT);
  const leave = expoIn(clamp(out / 6));
  const o = clamp(local / 3) * (1 - clamp(out / 6));
  if (o <= 0) return null;
  const burn = ramp(f, CARD_BURN - 2, CARD_BURN + 6);
  const burnPop = pop(f - CARD_BURN);
  const s = f - STAMP;
  const slam = s >= 0 ? expoOut(clamp(s / 7)) : 0;
  const shake = s >= 0 && s < 14 ? Math.exp(-s / 4) : 0;
  const tint = clamp(s / 10) * (s >= 0 ? 1 : 0);
  const x = 540 + drift(f, 51, 5) + Math.sin(s * 2.4) * 14 * shake;
  const y = mix(1500, 900, p) + drift(f, 52, 4) + Math.cos(s * 3.1) * 10 * shake - leave * 900;
  const W = 780;
  return (
    <AbsoluteFill style={{ perspective: 1800 }}>
      <div
        style={{
          position: "absolute",
          left: x - W / 2,
          top: y - 575,
          width: W,
          height: 1150,
          transform: `translateZ(${(1 - p) * -360 + leave * 300}px) rotateX(${(1 - p) * 18 + 6}deg) rotateY(-8deg) rotateZ(${-3 * (1 - p) - 2 + leave * -8}deg) scale(${0.66 + 0.46 * p})`,
          opacity: o,
          borderRadius: 40,
          background: `linear-gradient(170deg, #FFFDF8, ${hexMix("#F2EBDD", "#F6D9D9", tint * 0.6)})`,
          boxShadow: `0 50px 110px rgba(0,0,0,0.6), 0 0 ${60 * tint}px rgba(240,84,104,${0.45 * tint}), inset 0 2px 0 rgba(255,255,255,0.9)`,
          padding: "64px 66px",
          boxSizing: "border-box",
          fontFamily: SANS,
          color: C.ink,
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontWeight: 800, fontSize: 104, letterSpacing: "-0.03em", lineHeight: 1 }}>Invoice</div>
          <div style={{ width: 104, height: 104, borderRadius: 28, background: `linear-gradient(140deg, #F7C08A, ${C.brandOrange})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 60 }}>W</div>
        </div>
        <div style={{ height: 3, background: "rgba(20,24,40,0.1)", margin: "40px 0 34px" }} />
        <div style={{ fontWeight: 600, fontSize: 40, color: "#7A7F8E" }}>To</div>
        <div style={{ fontWeight: 700, fontSize: 64, lineHeight: 1.2 }}>Priya Nair</div>
        <div style={{ height: 26 }} />
        <div style={{ fontWeight: 600, fontSize: 40, color: "#7A7F8E" }}>From</div>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, fontWeight: 700, fontSize: 56, lineHeight: 1.25, color: hexMix(C.ink, "#D63850", burn) }}>
          <Icon name={burn > 0.5 ? "flame" : "mail"} size={58} color={hexMix(C.ink, "#D63850", burn)} stroke={2.4} />
          sam@willowrig.co
          <div style={{ position: "absolute", left: 76, top: "50%", height: 6, borderRadius: 3, width: 470 * ramp(f, CARD_BURN + 2, CARD_BURN + 10, inOut), background: "#D63850" }} />
        </div>
        <div style={{ height: 84, marginTop: 16, display: "flex", alignItems: "flex-start", justifyContent: "flex-start", paddingLeft: 76 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 30px 12px 22px", borderRadius: 40, background: "#3A1E24", border: `3px solid ${C.danger}`, color: C.danger, fontWeight: 800, fontSize: 46, opacity: clamp((f - CARD_BURN) / 3), transform: `scale(${0.5 + 0.5 * burnPop})`, transformOrigin: "0% 0%" }}>
            <Icon name="flame" size={42} color={C.danger} stroke={2.4} />
            Domain gira
          </div>
        </div>
        <div style={{ height: 30 }} />
        {ITEMS.map(([label, w]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 92, borderBottom: "2px solid rgba(20,24,40,0.07)" }}>
            <div style={{ fontWeight: 600, fontSize: 50 }}>{label}</div>
            <div style={{ width: 260 * w, height: 26, borderRadius: 13, background: "rgba(20,24,40,0.16)" }} />
          </div>
        ))}
        <div style={{ height: 50 }} />
        <div style={{ height: 120, borderRadius: 60, background: `linear-gradient(180deg, #F6AE62, ${C.brandOrange})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 60, boxShadow: "0 14px 30px rgba(232,136,56,0.35)" }}>Pay now</div>
        {s >= 0 ? (
          <div
            style={{
              position: "absolute",
              left: W / 2 - 300,
              top: 650,
              width: 600,
              height: 230,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              border: "14px solid #D63850",
              borderRadius: 34,
              color: "#D63850",
              fontWeight: 800,
              fontSize: 168,
              letterSpacing: "0.04em",
              background: "rgba(255,240,240,0.55)",
              transform: `rotate(-14deg) scale(${mix(2.3, 1, slam)})`,
              opacity: clamp(s / 3) * 0.94,
              boxShadow: "0 10px 30px rgba(214,56,80,0.25)",
            }}
          >
            SPAM
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const ReplyBloom = ({ f, cam }: { f: number; cam: Cam }) => {
  const k = f - BLOOM;
  if (k < 0) return null;
  const p = inOut(clamp(k / 14));
  const top = layout(f).me2 ?? COMPOSER_TOP - 300;
  const w = REPLY_TEXT.length * FONT * 0.55 + 148;
  const [x0, y0] = toCanvas(cam, SW - 36 - w, top);
  const [x1, y1] = toCanvas(cam, SW - 36, top + textHeight(2));
  const left = mix(x0, -40, p);
  const right = mix(x1, 1120, p);
  const tp = mix(y0, -40, p);
  const bt = mix(y1, 1960, p);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left, top: tp, width: right - left, height: bt - tp, borderRadius: mix(46 * cam.s, 0, p), background: hexMix(ME_BOTTOM, C.cream, clamp(p * 1.4)), boxShadow: `0 0 ${60 * (1 - p)}px rgba(240,156,72,0.6)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: mix(FONT * cam.s, 84, p), lineHeight: 1.3, textAlign: "center", color: C.ink, whiteSpace: "nowrap", opacity: 1 - clamp((p - 0.75) / 0.25) }}>
          <div style={{ fontWeight: 800 }}>{REPLY_FROM}</div>
          <div>{REPLY_TEXT}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ChatStory = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const dim = ramp(f, CARD_IN - 4, CARD_IN + 8) * (1 - ramp(f, CARD_OUT, CARD_OUT + 8));
  return (
    <AbsoluteFill style={{ background: "#06070C" }}>
      <Room cam={cam} f={f} />
      <Phone f={f} cam={cam} dim={dim} />
      {f >= CARD_IN && f < CHECK + 4 ? <InvoiceCard f={f} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 46%, transparent 55%, rgba(0,0,0,0.45) 100%)", pointerEvents: "none" }} />
      <ReplyBloom f={f} cam={cam} />
      <Grain opacity={0.08} />
      <Sequence from={BLOOM + 8}>
        <AbsoluteFill style={{ opacity: clamp((f - BLOOM - 8) / 5) }}>
        <ChatEnd hitAt={END_HIT} origin={[50, 50]} proof={["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
