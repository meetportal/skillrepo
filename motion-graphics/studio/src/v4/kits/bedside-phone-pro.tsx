import type { ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const TEX = "bedside-phone";

export const PHONE = { cx: 540, cy: 960, w: 900, h: 1880, r: 132, bezel: 20, tilt: -2 };
export const SCREEN = { w: PHONE.w - PHONE.bezel * 2, h: PHONE.h - PHONE.bezel * 2, r: 114 };
export const CARD_W = 800;
export const CARD_X = (SCREEN.w - CARD_W) / 2;

export const INK = {
  ink: "#16151A",
  soft: "#5E5A62",
  card: "#F7F4EF",
  red: "#E0393E",
  redDeep: "#B4262C",
  amber: "#F2A33A",
  green: "#1FA463",
  greenDeep: "#147A48",
  blue: "#2F7CF6",
  brand: "#2870BC",
  chat: "#22B36B",
  snow: "#FAF8F5",
};

export type Look = { light: number; x: number; y: number; rot: number; dusk: number; night: number; sx: number; sy: number };

export const LOOKS = {
  dawn: { light: 0.95, x: -140, y: -60, rot: 0, dusk: 0.32, night: 0, sx: 34, sy: 46 },
  noon: { light: 0.62, x: 180, y: -360, rot: 16, dusk: 0, night: 0, sx: 10, sy: 22 },
  dusk: { light: 0.8, x: 560, y: 120, rot: 30, dusk: 0.75, night: 0.12, sx: -42, sy: 40 },
  night: { light: 0, x: 760, y: 240, rot: 34, dusk: 0, night: 1, sx: 0, sy: 14 },
  predawn: { light: 0.04, x: -520, y: -180, rot: -12, dusk: 0.2, night: 0.7, sx: 22, sy: 30 },
} satisfies Record<string, Look>;

export type LookName = keyof typeof LOOKS;

export const mixLook = (a: Look, b: Look, t: number): Look => {
  const m = (k: keyof Look) => a[k] + (b[k] - a[k]) * t;
  return { light: m("light"), x: m("x"), y: m("y"), rot: m("rot"), dusk: m("dusk"), night: m("night"), sx: m("sx"), sy: m("sy") };
};

export const lookAt = (f: number, steps: { at: number; dur: number; to: LookName }[]) => {
  let cur: Look = LOOKS[steps[0]!.to];
  for (const s of steps) {
    if (f < s.at) break;
    cur = mixLook(cur, LOOKS[s.to], tween(f, s.at, s.at + s.dur, EASE.inOut));
  }
  return cur;
};

export type CamKey = { at: number; dur: number; s: number; x: number; y: number };

export const camAt = (f: number, keys: CamKey[]) => {
  let cur = { s: keys[0]!.s, x: keys[0]!.x, y: keys[0]!.y };
  for (const k of keys) {
    if (f < k.at) break;
    const p = EASE.inOut(Math.min(1, Math.max(0, (f - k.at) / Math.max(1, k.dur))));
    cur = { s: cur.s + (k.s - cur.s) * p, x: cur.x + (k.x - cur.x) * p, y: cur.y + (k.y - cur.y) * p };
  }
  return cur;
};

export const camCss = (c: { s: number; x: number; y: number }) => `translate(540px, 960px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`;

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), `${TEX}/wood.jpg`, `${TEX}/gobo-light.png`, "logos/mailinfra-logo-color.svg", "logos/mailinfra-icon-white.svg", ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const Table: React.FC<{ look: Look }> = ({ look }) => {
  const gobo = { position: "absolute" as const, left: -160, top: -240, width: 1400, height: 2400, transform: `translate(${look.x}px, ${look.y}px) rotate(${look.rot}deg) scale(1.15)`, transformOrigin: "700px 1200px" };
  return (
    <>
      <Img src={staticFile(`${TEX}/wood.jpg`)} style={{ position: "absolute", left: -160, top: -240, width: 1400, height: 2400 }} />
      <Img src={staticFile(`${TEX}/gobo-light.png`)} style={{ ...gobo, opacity: look.light * 0.62 }} />
    </>
  );
};

export const LightOver: React.FC<{ look: Look; amount: number }> = ({ look, amount }) =>
  amount > 0.01 ? (
    <Img src={staticFile(`${TEX}/gobo-light.png`)} style={{ position: "absolute", left: -160, top: -240, width: 1400, height: 2400, transform: `translate(${look.x}px, ${look.y}px) rotate(${look.rot}deg) scale(1.15)`, transformOrigin: "700px 1200px", opacity: look.light * amount }} />
  ) : null;

export const Grade: React.FC<{ look: Look }> = ({ look }) => (
  <>
    {look.dusk > 0.01 ? <AbsoluteFill style={{ background: `rgba(150,62,14,${look.dusk * 0.2})`, pointerEvents: "none" }} /> : null}
    {look.night > 0.01 ? <AbsoluteFill style={{ background: `rgba(8,12,34,${look.night * 0.62})`, pointerEvents: "none" }} /> : null}
  </>
);

export const ChaiCup: React.FC<{ x: number; y: number; look: Look; f: number }> = ({ x, y, look, f }) => {
  const saucer = 196;
  const cup = 138;
  const sx = look.sx * 0.8;
  const sy = look.sy * 0.8;
  const swirl = (f * 0.6) % 360;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <div style={{ position: "absolute", left: -saucer, top: -saucer, width: saucer * 2, height: saucer * 2, borderRadius: "50%", background: "radial-gradient(circle at 38% 34%, #FBF7F0 0%, #ECE4D8 52%, #CFC3B2 78%, #F2ECE2 86%, #BFB2A0 100%)", boxShadow: `${sx}px ${sy}px 40px rgba(30,14,4,0.5), ${sx * 0.3}px ${sy * 0.3}px 8px rgba(30,14,4,0.35)` }} />
      <div style={{ position: "absolute", left: cup * 0.62, top: cup * 0.42, width: 120, height: 64, borderRadius: 40, background: "linear-gradient(160deg, #FAF6EF, #D9CFC0)", transform: "rotate(28deg)", boxShadow: `${sx * 0.4}px ${sy * 0.4}px 14px rgba(30,14,4,0.4)` }} />
      <div style={{ position: "absolute", left: -cup, top: -cup, width: cup * 2, height: cup * 2, borderRadius: "50%", background: "radial-gradient(circle at 36% 32%, #FFFFFF 0%, #F1EBE1 60%, #D6CBBB 100%)", boxShadow: `${sx * 0.6}px ${sy * 0.6}px 22px rgba(30,14,4,0.45)` }} />
      <div style={{ position: "absolute", left: -cup + 16, top: -cup + 16, width: (cup - 16) * 2, height: (cup - 16) * 2, borderRadius: "50%", background: "radial-gradient(circle at 60% 66%, #B98652 0%, #A06F3F 46%, #7D532C 86%, #5B3A1E 100%)", boxShadow: "inset 6px 10px 18px rgba(40,18,4,0.55)" }} />
      <div style={{ position: "absolute", left: -cup + 40, top: -cup + 40, width: (cup - 40) * 2, height: (cup - 40) * 2, borderRadius: "50%", border: "6px solid rgba(230,196,150,0.35)", transform: `rotate(${swirl}deg)`, borderTopColor: "rgba(240,214,176,0.6)" }} />
      <div style={{ position: "absolute", left: -cup * 0.55, top: -cup * 0.62, width: 70, height: 28, borderRadius: "50%", background: "rgba(255,240,215,0.5)", transform: "rotate(-30deg)" }} />
    </div>
  );
};

export const Cable: React.FC<{ look: Look }> = ({ look }) => {
  const d = "M540 1914 C540 2010, 330 2000, 190 1975 C60 1952, 34 1820, 44 1620 C54 1420, 30 1240, -80 1120";
  return (
    <svg width={1400} height={2400} viewBox="-160 -240 1400 2400" style={{ position: "absolute", left: -160, top: -240, overflow: "visible" }}>
      <path d={d} transform={`translate(${look.sx * 0.35} ${look.sy * 0.35})`} stroke="rgba(28,12,4,0.42)" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#ECE8E2" strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d={d} transform="translate(-3 -3)" stroke="rgba(255,255,255,0.9)" strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect x={512} y={1896} width={56} height={58} rx={12} fill="#E6E2DB" />
      <rect x={516} y={1898} width={48} height={20} rx={6} fill="#F7F5F1" />
    </svg>
  );
};

export const RedSpill: React.FC<{ amount: number }> = ({ amount }) =>
  amount > 0.01 ? (
    <div style={{ position: "absolute", left: -260, top: -200, width: 1600, height: 2320, background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,50,40,0.5) 0%, rgba(230,30,40,0.26) 42%, rgba(200,20,30,0) 72%)", opacity: amount }} />
  ) : null;

const SideButtons: React.FC = () => (
  <>
    {[
      { left: -7, top: 300, h: 92 },
      { left: -7, top: 430, h: 150 },
      { left: -7, top: 610, h: 150 },
      { left: PHONE.w - 1, top: 470, h: 220 },
    ].map((b, i) => (
      <div key={i} style={{ position: "absolute", left: b.left, top: b.top, width: 8, height: b.h, borderRadius: 4, background: "linear-gradient(90deg, #4A4845, #8E8B86 50%, #3A3836)" }} />
    ))}
  </>
);

export const PhoneBack: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, borderRadius: PHONE.r, background: "linear-gradient(150deg, #3B4049 0%, #2A2E35 45%, #1E2127 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.05) 100%)" }} />
    <div style={{ position: "absolute", left: 54, top: 54, width: 300, height: 300, borderRadius: 78, background: "linear-gradient(150deg, #474C56, #2A2E35)", boxShadow: "10px 14px 26px rgba(0,0,0,0.45), inset 2px 2px 0 rgba(255,255,255,0.12)" }}>
      {[
        [34, 34],
        [34, 162],
        [162, 98],
      ].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 104, height: 104, borderRadius: "50%", background: "radial-gradient(circle at 40% 38%, #3C4A66 0%, #121722 46%, #05070C 70%, #5C616B 74%, #23262C 100%)", boxShadow: "4px 6px 10px rgba(0,0,0,0.5)" }} />
      ))}
      <div style={{ position: "absolute", left: 196, top: 40, width: 40, height: 40, borderRadius: "50%", background: "radial-gradient(circle, #FFF6DE, #CBB98F)" }} />
    </div>
  </div>
);

export const Phone: React.FC<{ look: Look; flip: number; lift: number; on: number; children: ReactNode }> = ({ look, flip, lift, on, children }) => {
  const sx = Math.max(0.07, Math.abs(Math.cos(flip * Math.PI)));
  const back = flip > 0.5;
  const up = 1 + lift * 0.05;
  const shx = look.sx * (1 + lift * 1.6);
  const shy = look.sy * (1 + lift * 1.6);
  return (
    <div style={{ position: "absolute", left: PHONE.cx - PHONE.w / 2, top: PHONE.cy - PHONE.h / 2, width: PHONE.w, height: PHONE.h, transform: `rotate(${PHONE.tilt}deg) scale(${up})` }}>
      <div style={{ position: "absolute", inset: 0, transform: `scaleX(${sx})` }}>
        <div style={{ position: "absolute", left: 7, top: 10, width: PHONE.w, height: PHONE.h, borderRadius: PHONE.r, background: "#1A1918", boxShadow: `${shx}px ${shy}px ${54 + lift * 40}px rgba(26,10,2,${0.62 - lift * 0.15}), ${shx * 0.25}px ${shy * 0.25}px 10px rgba(26,10,2,0.5)` }} />
        <SideButtons />
        {back ? (
          <PhoneBack />
        ) : (
          <div style={{ position: "absolute", inset: 0, borderRadius: PHONE.r, background: "linear-gradient(140deg, #9C9893 0%, #55524E 22%, #7E7A75 52%, #3E3C39 78%, #8A8681 100%)" }}>
            <div style={{ position: "absolute", inset: 5, borderRadius: PHONE.r - 5, background: "#060608" }} />
            <div style={{ position: "absolute", left: PHONE.bezel, top: PHONE.bezel, width: SCREEN.w, height: SCREEN.h, borderRadius: SCREEN.r, overflow: "hidden", background: "#050507" }}>
              <div style={{ position: "absolute", inset: 0, opacity: on }}>{children}</div>
              <div style={{ position: "absolute", left: SCREEN.w / 2 - 118, top: 26, width: 236, height: 68, borderRadius: 34, background: "#000" }} />
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(122deg, rgba(255,246,228,${0.1 + look.light * 0.08}) 0%, rgba(255,246,228,0.02) 26%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 72%, rgba(255,255,255,0.05) 100%)`, pointerEvents: "none" }} />
            </div>
          </div>
        )}
        {sx < 0.98 ? <div style={{ position: "absolute", inset: 0, borderRadius: PHONE.r, background: `rgba(14,12,12,${(1 - sx) * 0.75})` }} /> : null}
      </div>
    </div>
  );
};

export const Wallpaper: React.FC<{ red: number; calm: number; setup: number; f: number }> = ({ red, calm, setup, f }) => {
  const drift = Math.sin(f / 70) * 30;
  const pulse = 0.94 + 0.06 * Math.sin(f / 11);
  return (
    <AbsoluteFill>
      {red < 0.99 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${30 + drift * 0.2}% 92%, rgba(255,148,76,0.85) 0%, rgba(214,92,70,0.5) 38%, rgba(214,92,70,0) 70%), radial-gradient(ellipse 70% 45% at 80% 40%, rgba(132,70,150,0.55) 0%, rgba(132,70,150,0) 70%), linear-gradient(180deg, #120F24 0%, #24183A 46%, #3A1E30 100%)` }} /> : null}
      {setup > 0.01 ? <AbsoluteFill style={{ opacity: setup, background: "radial-gradient(ellipse 90% 50% at 50% 100%, rgba(84,140,200,0.55) 0%, rgba(84,140,200,0) 70%), linear-gradient(180deg, #0F1620 0%, #1A2534 60%, #22324A 100%)" }} /> : null}
      {calm > 0.01 ? (
        <AbsoluteFill style={{ opacity: calm, background: `radial-gradient(ellipse 85% 50% at ${60 - drift * 0.2}% 96%, rgba(255,196,140,0.9) 0%, rgba(255,170,130,0.45) 40%, rgba(255,170,130,0) 72%), radial-gradient(ellipse 70% 40% at 20% 30%, rgba(98,170,190,0.55) 0%, rgba(98,170,190,0) 70%), linear-gradient(180deg, #13263A 0%, #1F4058 50%, #3D5466 100%)` }} />
      ) : null}
      {red > 0.01 ? <AbsoluteFill style={{ opacity: red * pulse, background: "radial-gradient(ellipse 90% 70% at 50% 62%, rgba(255,70,60,0.95) 0%, rgba(214,34,44,0.85) 40%, rgba(120,10,20,0.9) 100%)" }} /> : null}
    </AbsoluteFill>
  );
};

export const StatusBar: React.FC<{ battery?: number; charging?: boolean }> = ({ battery = 0.82, charging = true }) => (
  <div style={{ position: "absolute", right: 64, top: 44, display: "flex", alignItems: "center", gap: 16 }}>
    <svg width={52} height={34} viewBox="0 0 52 34">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 13} y={26 - i * 8} width={9} height={8 + i * 8} rx={2.5} fill="#fff" />
      ))}
    </svg>
    <div style={{ position: "relative", width: 66, height: 32, borderRadius: 10, border: "3px solid rgba(255,255,255,0.55)", padding: 3 }}>
      <div style={{ width: `${battery * 100}%`, height: "100%", borderRadius: 5, background: charging ? "#4CD964" : "#fff" }} />
      <div style={{ position: "absolute", right: -9, top: 8, width: 5, height: 11, borderRadius: 3, background: "rgba(255,255,255,0.55)" }} />
    </div>
  </div>
);

export const LockGlyph: React.FC<{ y?: number }> = ({ y = 112 }) => (
  <svg width={44} height={56} viewBox="0 0 44 56" style={{ position: "absolute", left: SCREEN.w / 2 - 22, top: y }}>
    <path d="M10 24 V16 a12 12 0 0 1 24 0 V24" stroke="#fff" strokeWidth={5} fill="none" />
    <rect x={4} y={24} width={36} height={30} rx={8} fill="#fff" />
  </svg>
);

export const LockClock: React.FC<{ time: string; date: string; y?: number; size?: number }> = ({ time, date, y = 168, size = 300 }) => (
  <div style={{ position: "absolute", left: 0, width: SCREEN.w, top: y, textAlign: "center", color: "rgba(255,255,255,0.96)" }}>
    <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 52, letterSpacing: "-0.01em", lineHeight: 1.1 }}>{date}</div>
    <div style={{ fontFamily: FONT.display, fontWeight: 620, fontSize: size, letterSpacing: "-0.045em", lineHeight: 0.92, marginTop: 4, textShadow: "0 6px 30px rgba(0,0,0,0.25)" }}>{time}</div>
  </div>
);

export const BottomControls: React.FC = () => (
  <>
    {[78, SCREEN.w - 78 - 122].map((x, i) => (
      <div key={i} style={{ position: "absolute", left: x, top: SCREEN.h - 250, width: 122, height: 122, borderRadius: "50%", background: "rgba(20,18,26,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {i === 0 ? (
          <svg width={44} height={60} viewBox="0 0 44 60">
            <path d="M8 4 H36 V16 L28 28 V56 H16 V28 L8 16 Z" stroke="#fff" strokeWidth={4} fill="none" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width={62} height={50} viewBox="0 0 62 50">
            <path d="M4 14 H18 L24 6 H38 L44 14 H58 V46 H4 Z" stroke="#fff" strokeWidth={4} fill="none" strokeLinejoin="round" />
            <circle cx={31} cy={29} r={10} stroke="#fff" strokeWidth={4} fill="none" />
          </svg>
        )}
      </div>
    ))}
    <div style={{ position: "absolute", left: SCREEN.w / 2 - 150, top: SCREEN.h - 34, width: 300, height: 11, borderRadius: 6, background: "rgba(255,255,255,0.9)" }} />
  </>
);

export type IconKind = "mail" | "bounce" | "chat" | "mailinfra" | "reply";

export const AppIcon: React.FC<{ kind: IconKind; size?: number }> = ({ kind, size = 84 }) => {
  const r = size * 0.24;
  const bg = { mail: `linear-gradient(160deg, #5AA2FF, ${INK.blue})`, reply: `linear-gradient(160deg, #5AA2FF, ${INK.blue})`, bounce: "#FFFFFF", chat: `linear-gradient(160deg, #4ED98C, ${INK.chat})`, mailinfra: `linear-gradient(160deg, #3D8BDA, ${INK.brand})` }[kind];
  const stroke = kind === "bounce" ? INK.red : "#fff";
  return (
    <div style={{ position: "relative", width: size, height: size, borderRadius: r, background: bg, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.18)" }}>
      {kind === "mailinfra" ? (
        <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: size * 0.6, height: size * 0.6 }} />
      ) : kind === "chat" ? (
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 40 40">
          <path d="M8 6 H32 a5 5 0 0 1 5 5 V24 a5 5 0 0 1 -5 5 H18 L10 36 V29 H8 a5 5 0 0 1 -5 -5 V11 a5 5 0 0 1 5 -5 Z" fill="#fff" />
        </svg>
      ) : (
        <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 40 40">
          <rect x={4} y={9} width={32} height={23} rx={4} stroke={stroke} strokeWidth={3.6} fill="none" />
          <path d="M5 11 L20 22 L35 11" stroke={stroke} strokeWidth={3.6} fill="none" strokeLinejoin="round" />
          {kind === "bounce" ? <circle cx={32} cy={30} r={8} fill={INK.red} stroke="#fff" strokeWidth={2.5} /> : null}
          {kind === "bounce" ? <path d="M28.5 26.5 L35.5 33.5 M35.5 26.5 L28.5 33.5" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" /> : null}
          {kind === "reply" ? <path d="M30 24 L36 30 L30 36" stroke="#fff" strokeWidth={0} fill="none" /> : null}
        </svg>
      )}
    </div>
  );
};

export type Tone = "plain" | "red" | "dark";

const toneStyle = (tone: Tone) =>
  ({
    plain: { background: INK.card, color: INK.ink, meta: "rgba(22,21,26,0.5)", sub: "rgba(22,21,26,0.72)" },
    red: { background: `linear-gradient(180deg, ${INK.red} 0%, ${INK.redDeep} 100%)`, color: "#fff", meta: "rgba(255,255,255,0.72)", sub: "rgba(255,255,255,0.9)" },
    dark: { background: "rgba(24,22,30,0.82)", color: "#fff", meta: "rgba(255,255,255,0.6)", sub: "rgba(255,255,255,0.82)" },
  })[tone];

export const NOTE_H = { row: 214, hero: 390 };

export const NoteCard: React.FC<{ kind: IconKind; tone?: Tone; title: string; body: ReactNode; meta?: string; app?: string; hero?: boolean; h?: number; bodySize?: number; titleSize?: number; extra?: ReactNode }> = ({ kind, tone = "plain", title, body, meta = "now", app, hero = false, h, bodySize, titleSize, extra }) => {
  const t = toneStyle(tone);
  const height = h ?? (hero ? NOTE_H.hero : NOTE_H.row);
  return (
    <div style={{ position: "relative", width: CARD_W, height, borderRadius: 46, background: t.background, color: t.color, boxShadow: "0 18px 40px rgba(10,4,12,0.32), 0 2px 6px rgba(10,4,12,0.2), inset 0 2px 0 rgba(255,255,255,0.35)", overflow: "hidden", fontFamily: FONT.ui }}>
      {hero ? (
        <div style={{ position: "absolute", left: 34, right: 34, top: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <AppIcon kind={kind} size={78} />
            <div style={{ fontSize: 54, fontWeight: 600, color: t.meta, flex: 1, whiteSpace: "nowrap", letterSpacing: "-0.015em" }}>{app}</div>
            <div style={{ fontSize: 54, fontWeight: 550, color: t.meta }}>{meta}</div>
          </div>
          <div style={{ marginTop: 22, fontSize: titleSize ?? 64, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.05, whiteSpace: "nowrap" }}>{title}</div>
          <div style={{ marginTop: 12, fontSize: bodySize ?? 66, fontWeight: 650, letterSpacing: "-0.025em", lineHeight: 1.08, color: t.color }}>{body}</div>
          {extra}
        </div>
      ) : (
        <div style={{ position: "absolute", left: 28, right: 30, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 24 }}>
          <AppIcon kind={kind} size={96} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <div style={{ flex: 1, fontSize: titleSize ?? 62, fontWeight: 700, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{title}</div>
              <div style={{ fontSize: 54, fontWeight: 550, color: t.meta, whiteSpace: "nowrap" }}>{meta}</div>
            </div>
            <div style={{ marginTop: 4, fontSize: bodySize ?? 56, fontWeight: 550, color: t.sub, whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{body}</div>
            {extra}
          </div>
        </div>
      )}
    </div>
  );
};

export type StackItem = { id: string; at: number; h: number; node: ReactNode; drop?: number };

export const NoteStack: React.FC<{ f: number; items: StackItem[]; top: number; gap?: number; pileAt?: number; squeeze?: number; maxPile?: number; leave?: number }> = ({ f, items, top, gap = 16, pileAt = 1160, squeeze = 0.1, maxPile = 5, leave = 0 }) => {
  const live = items.filter((it) => f >= it.at - 1).sort((a, b) => b.at - a.at);
  const rows = live.map((it, i) => {
    let y = top;
    for (let k = 0; k < i; k++) {
      const newer = live[k]!;
      y += (newer.h + gap) * settle(f, newer.at);
    }
    const enter = snap(f, it.at);
    const drop = it.drop ?? 90;
    y -= (1 - enter) * drop;
    const over = Math.max(0, y + it.h - pileAt);
    const depth = over / Math.max(1, it.h);
    const yy = over > 0 ? pileAt - it.h + over * squeeze : y;
    const scale = (0.94 + 0.06 * enter) * (1 - Math.min(0.16, depth * 0.05));
    const shade = Math.min(0.6, depth * 0.14);
    const fadeIn = Math.min(1, (f - it.at + 2) / 3);
    return { it, i, yy: yy + leave, scale, shade, depth, fadeIn };
  });
  return (
    <>
      {rows
        .filter((r) => r.depth < maxPile && r.yy < SCREEN.h)
        .map((r) => (
          <div key={r.it.id} style={{ position: "absolute", left: CARD_X, top: r.yy, transform: `scale(${r.scale})`, transformOrigin: "50% 100%", opacity: r.fadeIn, zIndex: 500 - r.i }}>
            {r.it.node}
            {r.shade > 0.01 ? <div style={{ position: "absolute", inset: 0, borderRadius: 46, background: `rgba(12,6,10,${r.shade})` }} /> : null}
          </div>
        ))}
    </>
  );
};

export const GroupPile: React.FC<{ layers: number; tone: Tone; children: ReactNode; h: number }> = ({ layers, tone, children, h }) => (
  <div style={{ position: "relative", width: CARD_W, height: h + layers * 22 }}>
    {Array.from({ length: layers }, (_, k) => layers - k).map((k) => (
      <div key={k} style={{ position: "absolute", left: CARD_W * 0.04 * k, top: h - 60 + k * 22, width: CARD_W * (1 - 0.08 * k), height: 60, borderRadius: 34, background: tone === "red" ? `rgba(${200 - k * 30},${44 - k * 6},${50 - k * 6},0.96)` : "rgba(240,236,230,0.8)", boxShadow: "0 8px 18px rgba(0,0,0,0.25)" }} />
    ))}
    <div style={{ position: "absolute", left: 0, top: 0 }}>{children}</div>
  </div>
);

export const Chip: React.FC<{ text: string; color: string; size?: number; icon?: "check" | "none"; textColor?: string }> = ({ text, color, size = 44, icon = "none", textColor = "#fff" }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: `${size * 0.22}px ${size * 0.5}px`, borderRadius: 999, background: color, color: textColor, fontFamily: FONT.ui, fontWeight: 700, fontSize: size, letterSpacing: "-0.015em", whiteSpace: "nowrap", lineHeight: 1.1 }}>
    {icon === "check" ? (
      <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24">
        <path d="M5 12.5 L10 17.5 L19 7.5" stroke={textColor} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : null}
    {text}
  </div>
);

export const Widget: React.FC<{ title: string; icon?: ReactNode; h: number; children: ReactNode; accent?: string; dark?: boolean }> = ({ title, icon, h, children, accent, dark = false }) => (
  <div style={{ position: "relative", width: CARD_W, height: h, borderRadius: 54, background: dark ? "rgba(22,20,28,0.84)" : "rgba(250,248,244,0.95)", color: dark ? "#fff" : INK.ink, boxShadow: "0 20px 44px rgba(6,4,14,0.34), 0 2px 6px rgba(6,4,14,0.2)", overflow: "hidden", fontFamily: FONT.ui, border: accent ? `5px solid ${accent}` : "none" }}>
    <div style={{ position: "absolute", left: 38, right: 38, top: 30, display: "flex", alignItems: "center", gap: 18 }}>
      {icon ?? <AppIcon kind="mailinfra" size={66} />}
      <div style={{ fontSize: 58, fontWeight: 680, color: dark ? "rgba(255,255,255,0.7)" : "rgba(22,21,26,0.56)", letterSpacing: "-0.01em" }}>{title}</div>
    </div>
    <div style={{ position: "absolute", left: 38, right: 38, top: 128, bottom: 28 }}>{children}</div>
  </div>
);

export const RepliesWidget: React.FC<{ f: number; at: number; zeroAt: number }> = ({ f, at, zeroAt }) => {
  const z = snap(f, zeroAt);
  return (
    <Widget title="Replies" dark h={310} icon={<AppIcon kind="mail" size={66} />}>
      <div style={{ display: "flex", alignItems: "center", gap: 36, height: "100%" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 136, lineHeight: 0.9, letterSpacing: "-0.05em", color: "#fff", transform: `scale(${0.8 + 0.2 * Math.min(1, settle(f, at))})`, transformOrigin: "0 60%" }}>
          Replies: <span style={{ display: "inline-block", color: "#FF6B66", transform: `scale(${1 + 0.18 * z * (1 - tween(f, zeroAt + 4, zeroAt + 18))})` }}>0</span>
        </div>
      </div>
    </Widget>
  );
};

const Globe: React.FC<{ size?: number; color?: string }> = ({ size = 48, color = INK.blue }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <circle cx={12} cy={12} r={9.5} stroke={color} strokeWidth={2.2} fill="none" />
    <path d="M2.5 12 H21.5 M12 2.5 C8 7, 8 17, 12 21.5 M12 2.5 C16 7, 16 17, 12 21.5" stroke={color} strokeWidth={2} fill="none" />
  </svg>
);

export const DomainsWidget: React.FC<{ f: number; rows: { name: string; at: number }[]; chipAt: number }> = ({ f, rows, chipAt }) => (
  <Widget title="Sending domains" h={396}>
    {rows.map((r, i) => {
      const p = settle(f, r.at);
      return (
        <div key={r.name} style={{ position: "absolute", left: 0, top: i * 76, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, (f - r.at + 3) / 4), transform: `translateX(${(1 - p) * 60}px)` }}>
          <Globe size={50} />
          <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: "-0.025em" }}>{r.name}</div>
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 0, top: 160, transform: `scale(${0.6 + 0.4 * snap(f, chipAt)})`, transformOrigin: "0 50%", opacity: Math.min(1, Math.max(0, (f - chipAt + 2) / 3)) }}>
      <Chip text="cold email only" color={INK.blue} size={46} />
    </div>
    {f < rows[0]!.at ? <div style={{ position: "absolute", left: 0, top: 18, width: 520, height: 34, borderRadius: 17, background: "rgba(22,21,26,0.08)" }} /> : null}
  </Widget>
);

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const WarmupWidget: React.FC<{ f: number; from: number; to: number; dotsAt: number; dotsTo: number }> = ({ f, from, to, dotsAt, dotsTo }) => {
  const segW = 96;
  const gap = 8;
  return (
    <Widget title="Warm-up" h={410} icon={<FlameIcon />}>
      {DAYS.map((d, i) => {
        const at = from + ((to - from) * i) / (DAYS.length - 1);
        const fill = tween(f, at - 4, at + 6);
        const dots = [1, 1, 2, 2, 3, 3, 4][i]!;
        const dotAt = dotsAt + ((dotsTo - dotsAt) * i) / (DAYS.length - 1);
        return (
          <div key={d} style={{ position: "absolute", left: i * (segW + gap), top: 0, width: segW }}>
            <div style={{ position: "relative", height: 104, display: "flex", flexDirection: "column-reverse", alignItems: "center", gap: 6 }}>
              {Array.from({ length: dots }, (_, k) => {
                const p = snap(f, dotAt + k * 2);
                return f >= dotAt + k * 2 - 1 ? <Envelope key={k} scale={p} /> : null;
              })}
            </div>
            <div style={{ position: "relative", height: 34, borderRadius: 17, background: "rgba(22,21,26,0.1)", overflow: "hidden", marginTop: 10 }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: `linear-gradient(90deg, #F6B04A, #EE7A2E)` }} />
            </div>
            <div style={{ marginTop: 10, marginLeft: -6, marginRight: -6, textAlign: "center", fontSize: 50, fontWeight: 700, color: fill > 0.5 ? INK.ink : "rgba(22,21,26,0.45)", letterSpacing: "-0.04em" }}>{d}</div>
          </div>
        );
      })}
    </Widget>
  );
};

const Envelope: React.FC<{ scale: number }> = ({ scale }) => (
  <svg width={46} height={32} viewBox="0 0 46 32" style={{ transform: `scale(${scale})` }}>
    <rect x={2} y={2} width={42} height={28} rx={5} fill="#EE7A2E" />
    <path d="M4 5 L23 18 L42 5" stroke="#fff" strokeWidth={3} fill="none" strokeLinejoin="round" />
  </svg>
);

const FlameIcon: React.FC = () => (
  <div style={{ width: 66, height: 66, borderRadius: 16, background: "linear-gradient(160deg, #FFB65A, #EE6A2A)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={34} height={38} viewBox="0 0 24 28">
      <path d="M12 2 C14 8, 20 10, 20 18 a8 8 0 0 1 -16 0 C4 13, 8 11, 9 6 C10 9, 11 10, 12 10 C12 7, 11 5, 12 2 Z" fill="#fff" />
    </svg>
  </div>
);

export const InvoiceWidget: React.FC<{ f: number; at: number; checkAt: number }> = ({ f, at, checkAt }) => {
  const p = snap(f, checkAt);
  const on = f >= checkAt - 1;
  return (
    <Widget title="Main domain" h={346} accent={on ? INK.green : undefined}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: Math.min(1, Math.max(0.35, (f - at + 3) / 4)) }}>
        <Globe size={56} color={INK.greenDeep} />
        <div style={{ fontSize: 64, fontWeight: 750, letterSpacing: "-0.03em" }}>willowrig.co</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 104, display: "flex", alignItems: "center", gap: 20 }}>
        <InvoiceDoc />
        <div style={{ transform: `scale(${on ? 0.6 + 0.4 * p : 0.6})`, transformOrigin: "0 50%", opacity: on ? 1 : 0 }}>
          <Chip text="sirf invoices" color={INK.green} size={48} icon="check" />
        </div>
      </div>
      <div style={{ position: "absolute", right: 0, top: -8, width: 96, height: 96, borderRadius: "50%", background: on ? INK.green : "rgba(22,21,26,0.08)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.5 + 0.5 * p : 1})` }}>
        {on ? (
          <svg width={58} height={58} viewBox="0 0 24 24">
            <path d="M5 12.5 L10 17.5 L19 7.5" stroke="#fff" strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </div>
    </Widget>
  );
};

const InvoiceDoc: React.FC = () => (
  <svg width={70} height={84} viewBox="0 0 70 84" style={{ flexShrink: 0 }}>
    <path d="M6 4 H48 L64 20 V80 H6 Z" fill="#fff" stroke="#C9C3BA" strokeWidth={3} strokeLinejoin="round" />
    <path d="M48 4 V20 H64" fill="#ECE7DF" stroke="#C9C3BA" strokeWidth={3} strokeLinejoin="round" />
    {[34, 46, 58].map((y, i) => (
      <rect key={y} x={16} y={y} width={i === 2 ? 22 : 38} height={6} rx={3} fill="#BFB8AD" />
    ))}
    <rect x={44} y={64} width={14} height={8} rx={3} fill={INK.green} />
  </svg>
);

export const OfferWidget: React.FC<{ f: number; t: { free: number; start: number; karo: number; url: number; paise: number; kare: number } }> = ({ f, t }) => {
  const word = (text: string, at: number, size: number) => {
    const p = settle(f, at - 2);
    return (
      <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: size * 0.08 }}>
        <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 105}%)`, marginRight: "0.22em" }}>{text}</span>
      </span>
    );
  };
  const url = snap(f, t.url);
  const line = tween(f, t.kare - 2, t.kare + 14);
  return (
    <div style={{ position: "relative", width: CARD_W, height: 720, borderRadius: 60, background: "#FBF9F5", boxShadow: "0 26px 60px rgba(6,4,14,0.4), 0 2px 8px rgba(6,4,14,0.2)", overflow: "hidden", fontFamily: FONT.ui, color: INK.ink }}>
      <div style={{ position: "absolute", left: 48, top: 46 }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 380 }} />
      </div>
      <div style={{ position: "absolute", left: 48, top: 150, fontFamily: FONT.display, fontWeight: 700, fontSize: 124, letterSpacing: "-0.05em", lineHeight: 0.98 }}>
        <div>
          {word("Free", t.free, 124)}
          {word("mein", t.free + 4, 124)}
        </div>
        <div>
          {word("start", t.start, 124)}
          {word("karo", t.karo, 124)}
        </div>
      </div>
      <div style={{ position: "absolute", left: 48, top: 432, transform: `scale(${0.7 + 0.3 * url})`, transformOrigin: "0 50%", opacity: Math.min(1, Math.max(0, (f - t.url + 2) / 3)) }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "20px 40px", borderRadius: 999, background: INK.brand, color: "#fff", fontSize: 62, fontWeight: 700, letterSpacing: "-0.02em", boxShadow: "0 10px 24px rgba(40,112,188,0.35)" }}>
          mailinfra.co
          <svg width={40} height={40} viewBox="0 0 24 24">
            <path d="M5 12 H19 M13 6 L19 12 L13 18" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", left: 48, top: 590, fontSize: 60, fontWeight: 650, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
        {word("Paise", t.paise, 60)}
        {word("tab,", t.paise + 8, 60)}
        {word("jab", t.paise + 22, 60)}
        {word("kaam", t.paise + 28, 60)}
        {word("kare", t.kare, 60)}
        <div style={{ position: "absolute", left: 0, top: 78, height: 8, width: `${line * 100}%`, borderRadius: 4, background: INK.green }} />
      </div>
    </div>
  );
};

export const Touch: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  if (f < at - 4 || f > at + 18) return null;
  const inP = tween(f, at - 4, at);
  const ring = tween(f, at, at + 16);
  const out = 1 - tween(f, at + 8, at + 18);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, zIndex: 900 }}>
      <div style={{ position: "absolute", left: -60, top: -60, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.42)", opacity: inP * out, transform: `scale(${0.8 + 0.2 * inP - 0.1 * ring})` }} />
      <div style={{ position: "absolute", left: -60, top: -60, width: 120, height: 120, borderRadius: "50%", border: "4px solid rgba(255,255,255,0.7)", opacity: (1 - ring) * (f >= at ? 1 : 0), transform: `scale(${1 + ring * 1.2})` }} />
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const BedCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1206 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)`, zIndex: 80 }}>
      <div style={{ background: "rgba(16,14,20,0.9)", borderRadius: 28, padding: "14px 34px 18px", fontFamily: FONT.ui, fontWeight: 660, fontSize: 58, lineHeight: 1.16, letterSpacing: "-0.02em", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
        {cur.words.map((w, i) => (
          <span key={i} style={{ color: f >= w.at - 1 ? INK.snow : "rgba(250,248,245,0.4)" }}>
            {w.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Dust: React.FC<{ f: number; look: Look }> = ({ f, look }) => (
  <>
    {Array.from({ length: 18 }, (_, i) => {
      const x = random(`dx${i}`) * 1100 - 40 + Math.sin((f + i * 40) / 90) * 30;
      const y = ((random(`dy${i}`) * 2000 + f * (0.4 + random(`ds${i}`) * 0.5)) % 2100) - 90;
      const r = 3 + random(`dr${i}`) * 5;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: "rgba(255,236,200,0.55)", opacity: look.light * (0.3 + 0.5 * random(`do${i}`)) }} />;
    })}
  </>
);
