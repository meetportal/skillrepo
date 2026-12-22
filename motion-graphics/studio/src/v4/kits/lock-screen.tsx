import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { C, SANS } from "../../lib/brand";
import { IconName } from "../../lib/icons";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";
import { Icon } from "./launch";

export const WHITE = "#FFFFFF";
export const GLASS = "rgba(24,22,44,0.42)";
export const GLASS_EDGE = "rgba(255,255,255,0.22)";
export const RED = "#E8384A";
export const RED_DEEP = "#9E1426";
export const GREEN = C.success;
export const AMBER = "#F2A93B";
export const BLUE = C.brandBlue;

export type Tone = "send" | "reply" | "bounce" | "spam" | "good" | "brand";
export const TONES: Record<Tone, { icon: IconName | "brand"; color: string; glass: string }> = {
  send: { icon: "mail", color: BLUE, glass: GLASS },
  reply: { icon: "reply", color: GREEN, glass: GLASS },
  bounce: { icon: "alert", color: AMBER, glass: "rgba(70,40,20,0.46)" },
  spam: { icon: "x", color: RED, glass: "rgba(110,16,30,0.55)" },
  good: { icon: "check", color: GREEN, glass: "rgba(14,52,50,0.5)" },
  brand: { icon: "brand", color: BLUE, glass: "rgba(16,36,80,0.55)" },
};

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixHex = (a: string, b: string, k: number) => {
  const A = rgb(a);
  const B = rgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + ((B[i] ?? v) - v) * clamp(k))).join(",")})`;
};

export const track = (f: number, keys: [number, number][], ease: (x: number) => number = inOut) => {
  if (keys.length === 0) return 0;
  const first = keys[0] as [number, number];
  if (f <= first[0]) return first[1];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1] as [number, number];
    const b = keys[i] as [number, number];
    if (f <= b[0]) return a[1] + (b[1] - a[1]) * ease(lin(f, a[0], b[0]));
  }
  return (keys[keys.length - 1] as [number, number])[1];
};

export const SKIES: { day: number; c: [string, string, string]; sun: string }[] = [
  { day: 0, c: ["#F6B597", "#DE93BC", "#6F86DA"], sun: "#FFE6B8" },
  { day: 0.4, c: ["#7FC6EE", "#5C9BEA", "#3654B8"], sun: "#FFFFFF" },
  { day: 0.7, c: ["#F2B865", "#DC6E55", "#6C3F92"], sun: "#FFD08A" },
  { day: 1, c: ["#1E2160", "#5B2F74", "#D9654C"], sun: "#FF9F70" },
];

const skyAt = (day: number) => {
  let i = 0;
  while (i < SKIES.length - 2 && day > (SKIES[i + 1] as (typeof SKIES)[number]).day) i++;
  const a = SKIES[i] as (typeof SKIES)[number];
  const b = SKIES[i + 1] as (typeof SKIES)[number];
  const k = clamp((day - a.day) / (b.day - a.day));
  return { c: a.c.map((x, j) => mixHex(x, b.c[j] as string, k)), sun: mixHex(a.sun, b.sun, k) };
};

export const Wallpaper: React.FC<{ f: number; day: number; alarm?: number }> = ({ f, day, alarm = 0 }) => {
  const sky = skyAt(day);
  const sx = 160 + day * 760;
  const sy = 900 - Math.sin(Math.PI * Math.min(1, day * 0.9 + 0.08)) * 520;
  const drift = (k: number, a: number) => Math.sin(f / 70 + k) * a;
  return (
    <div style={{ position: "absolute", left: -120, top: -120, width: 1320, height: 2160, background: `linear-gradient(180deg, ${sky.c[0]} 0%, ${sky.c[1]} 48%, ${sky.c[2]} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${sx + 120}px ${sy + 120}px, ${sky.sun} 0px, ${sky.sun}AA 90px, transparent 520px)`, opacity: 0.75 }} />
      <div style={{ position: "absolute", left: -260 + drift(1, 60), top: 980 + drift(2, 40), width: 900, height: 900, borderRadius: "50%", background: sky.c[0], filter: "blur(120px)", opacity: 0.55 }} />
      <div style={{ position: "absolute", left: 520 + drift(3, 50), top: 1240 + drift(4, 50), width: 820, height: 820, borderRadius: "50%", background: sky.c[1], filter: "blur(130px)", opacity: 0.6 }} />
      <div style={{ position: "absolute", left: 380 + drift(5, 70), top: -300 + drift(6, 40), width: 900, height: 700, borderRadius: "50%", background: sky.c[2], filter: "blur(150px)", opacity: 0.35 }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 85%, ${RED} 0%, ${RED_DEEP} 45%, #2A0610 100%)`, opacity: alarm * 0.82 }} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.16, mixBlendMode: "overlay" }}>
        <filter id="lock-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={7} />
          <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.4 -0.2" />
        </filter>
        <rect width="100%" height="100%" filter="url(#lock-grain)" />
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.28) 100%)" }} />
    </div>
  );
};

export const StatusBar: React.FC<{ battery?: number }> = ({ battery = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120 }}>
    <div style={{ position: "absolute", left: 528, top: 38, width: 26, height: 26, borderRadius: 13, background: "#06060A", boxShadow: "inset 0 0 0 3px #15151D" }} />
    <div style={{ position: "absolute", right: 70, top: 40, display: "flex", alignItems: "center", gap: 16 }}>
      <svg width={44} height={28} viewBox="0 0 44 28">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 11} y={20 - i * 6} width={8} height={8 + i * 6} rx={2} fill={WHITE} />
        ))}
      </svg>
      <div style={{ position: "relative", width: 62, height: 30, borderRadius: 9, border: `3px solid rgba(255,255,255,0.6)`, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 3, top: 3, bottom: 3, width: `calc(${clamp(battery) * 100}% - 6px)`, borderRadius: 5, background: battery < 0.25 ? RED : WHITE }} />
        <div style={{ position: "absolute", right: -9, top: 8, width: 5, height: 9, borderRadius: 2, background: "rgba(255,255,255,0.6)" }} />
      </div>
    </div>
  </div>
);

export const Padlock: React.FC<{ y?: number; color?: string }> = ({ y = 205, color = WHITE }) => (
  <div style={{ position: "absolute", left: 540 - 26, top: y - 26 }}>
    <Icon name="lock" size={52} color={color} stroke={2.4} />
  </div>
);

export type Tick = { at: number; text: string; back?: boolean };

const fitClock = (text: string, max: number) => Math.min(max, 900 / (text.length * 0.58));

export const Clock: React.FC<{ f: number; times: Tick[]; date?: string; y?: number; max?: number; roll?: number; color?: string }> = ({ f, times, date = "Monday", y = 300, max = 230, roll = 10, color = WHITE }) => {
  const idx = times.reduce((acc, tk, i) => (f >= tk.at ? i : acc), 0);
  const cur = times[idx] as Tick;
  const prev = idx > 0 ? (times[idx - 1] as Tick) : undefined;
  const p = idx > 0 ? expoOut(lin(f, cur.at, cur.at + roll)) : 1;
  const dir = cur.back ? -1 : 1;
  const face = (tk: Tick, k: number, off: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 260, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${off}px)`, opacity: k }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: fitClock(tk.text, max), letterSpacing: "-0.04em", color, whiteSpace: "nowrap", textShadow: "0 6px 30px rgba(0,0,0,0.25)" }}>{tk.text}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 340 }}>
      <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 50, color, opacity: 0.92, letterSpacing: "0.01em", textShadow: "0 3px 14px rgba(0,0,0,0.2)" }}>{date}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 64, height: 260, overflow: "hidden" }}>
        {prev && p < 1 ? face(prev, 1 - p, -dir * 200 * p) : null}
        {face(cur, idx > 0 ? clamp(p * 1.4) : 1, dir * 200 * (1 - p))}
      </div>
    </div>
  );
};

const AppIcon: React.FC<{ tone: Tone; size?: number; color?: string }> = ({ tone, size = 104, color }) => {
  const t = TONES[tone];
  const bg = color ?? t.color;
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.26, background: `linear-gradient(160deg, ${mixHex(bg, "#FFFFFF", 0.18)}, ${bg})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px rgba(0,0,0,0.25)", flexShrink: 0 }}>
      {t.icon === "brand" ? <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: size * 0.62, height: "auto" }} /> : <Icon name={t.icon} size={size * 0.54} color={WHITE} stroke={2.6} />}
    </div>
  );
};

export type Note = { at: number; tone: Tone; title: string; body?: string; app?: string; time?: string };

export const NoteCard: React.FC<{ note: Note; red?: number; w?: number; h?: number }> = ({ note, red = 0, w = 960, h = 200 }) => {
  const t = TONES[note.tone];
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 48, overflow: "hidden", boxShadow: "0 18px 40px rgba(0,0,0,0.22)", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", inset: 0, background: t.glass, backdropFilter: "blur(34px) saturate(1.5)" }} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(150,14,32,0.72)", opacity: red }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 48, boxShadow: `inset 0 0 0 2px ${GLASS_EDGE}, inset 0 2px 0 rgba(255,255,255,0.25)` }} />
      <div style={{ position: "absolute", left: 30, top: 0, bottom: 0, right: 34, display: "flex", alignItems: "center", gap: 28 }}>
        <AppIcon tone={note.tone} color={red > 0.5 ? RED : undefined} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: "0.06em", color: "rgba(255,255,255,0.72)" }}>
            <span>{(note.app ?? "MAIL").toUpperCase()}</span>
            <span style={{ letterSpacing: 0 }}>{note.time ?? "now"}</span>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 58, lineHeight: 1.12, color: WHITE, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{note.title}</div>
          {note.body ? <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 40, lineHeight: 1.15, color: "rgba(255,255,255,0.86)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{note.body}</div> : null}
        </div>
      </div>
    </div>
  );
};

export const NotificationStack: React.FC<{ f: number; notes: Note[]; top?: number; open?: number; cardH?: number; gap?: number; clearAt?: number[]; redAt?: number; redUntil?: number; x?: number; w?: number }> = ({ f, notes, top = 660, x = 80, w = 920, open = 4, cardH = 200, gap = 20, clearAt = [], redAt, redUntil }) => {
  const live = notes.filter((n) => f >= n.at);
  const clearFor = (n: Note) => clearAt.find((c) => n.at < c && f >= c);
  const red = redAt === undefined || (redUntil !== undefined && f >= redUntil) ? 0 : inOut(lin(f, redAt, redAt + 10));
  const slot = (r: number) => {
    const step = cardH + gap;
    if (r <= open - 1) return { y: r * step, s: 1, o: 1 };
    const k = r - (open - 1);
    return { y: (open - 1) * step + k * 30, s: 1 - k * 0.05, o: clamp(1 - (k - 2) * 0.8) };
  };
  return (
    <div style={{ position: "absolute", left: x, top, width: w, height: 0 }}>
      {live.map((n, i) => {
        const clearing = clearFor(n);
        const newer = live.filter((m) => m.at > n.at && (clearFor(m) ?? Infinity) === (clearing ?? Infinity));
        const rank = newer.reduce((acc, m) => acc + expoOut(lin(f, m.at, m.at + 12)), 0);
        const a = Math.floor(rank);
        const b = slot(a);
        const c = slot(a + 1);
        const k = rank - a;
        const pos = { y: b.y + (c.y - b.y) * k, s: b.s + (c.s - b.s) * k, o: b.o + (c.o - b.o) * k };
        const enter = backOut(lin(f, n.at, n.at + 14));
        const fade = clamp((f - n.at) / 5);
        const out = clearing === undefined ? 0 : inOut(lin(f, clearing, clearing + 13));
        if (pos.o <= 0.01 || out >= 1) return null;
        const y = pos.y - (1 - enter) * 70 + out * 1100;
        const s = pos.s * (0.9 + 0.1 * enter);
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: 0, zIndex: 100 - Math.round(rank), transform: `translateY(${y}px) scale(${s})`, transformOrigin: "50% 0%", opacity: fade * pos.o * clamp(1 - out * 1.7) }}>
            <NoteCard note={n} red={red} h={cardH} w={w} />
          </div>
        );
      })}
    </div>
  );
};

export const AlertBanner: React.FC<{ f: number; at: number; title: string; body?: string; y?: number; color?: string; icon?: IconName; outAt?: number }> = ({ f, at, title, body, y = 640, color = RED, icon = "lock", outAt }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 7));
  const out = outAt === undefined ? 0 : inOut(lin(f, outAt, outAt + 14));
  if (out >= 1) return null;
  const pulse = 1 + Math.sin((f - at) / 5) * 0.006 * (1 - out);
  return (
    <div style={{ position: "absolute", left: 80, top: y, width: 920, zIndex: 200, transform: `translateY(${out * 1100}px) scale(${(1.55 - 0.55 * p) * pulse})`, transformOrigin: "50% 50%", opacity: clamp((f - at) / 3) * clamp(1 - out * 1.8) }}>
      <div style={{ position: "relative", borderRadius: 54, padding: "40px 40px 40px 40px", background: `linear-gradient(170deg, ${mixHex(color, "#FFFFFF", 0.12)}, ${mixHex(color, "#000000", 0.25)})`, boxShadow: `0 30px 80px rgba(60,0,10,0.55), 0 0 0 3px rgba(255,255,255,0.25) inset`, display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ width: 150, height: 150, borderRadius: 40, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon name={icon} size={92} color={WHITE} stroke={2.6} />
        </div>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 76, lineHeight: 1.02, color: WHITE, letterSpacing: "-0.02em" }}>{title}</div>
          {body ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 46, lineHeight: 1.2, color: "rgba(255,255,255,0.9)", marginTop: 8 }}>{body}</div> : null}
        </div>
      </div>
    </div>
  );
};

export const Flash: React.FC<{ f: number; at: number; color?: string; dur?: number; max?: number }> = ({ f, at, color = RED, dur = 18, max = 0.55 }) => {
  if (f < at || f > at + dur) return null;
  const k = 1 - (f - at) / dur;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 45%, transparent 30%, ${color} 100%)`, opacity: k * max, pointerEvents: "none" }} />;
};

export const Swipe: React.FC<{ f: number; at: number; from?: [number, number]; to?: [number, number]; dur?: number }> = ({ f, at, from = [540, 760], to = [560, 1640], dur = 16 }) => {
  if (f < at - 4 || f > at + dur + 8) return null;
  const p = inOut(lin(f, at, at + dur));
  const show = clamp((f - (at - 4)) / 4) * (1 - lin(f, at + dur, at + dur + 8));
  const x = from[0] + (to[0] - from[0]) * p;
  const y = from[1] + (to[1] - from[1]) * p;
  return (
    <>
      <div style={{ position: "absolute", left: x - 8, top: y, width: 16, height: Math.abs(from[1] - y) * 0.5, borderRadius: 8, background: "linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0))", transform: from[1] < to[1] ? "scaleY(-1)" : undefined, transformOrigin: "50% 0%", opacity: show, zIndex: 300 }} />
      <div style={{ position: "absolute", left: x - 56, top: y - 56, width: 112, height: 112, borderRadius: 56, background: "rgba(255,255,255,0.4)", boxShadow: "0 0 0 4px rgba(255,255,255,0.5), 0 10px 30px rgba(0,0,0,0.2)", opacity: show, zIndex: 301 }} />
    </>
  );
};

export const BottomBar: React.FC<{ f: number }> = ({ f }) => {
  const btn = (x: number, name: "flash" | "camera") => (
    <div style={{ position: "absolute", left: x - 64, top: 1712, width: 128, height: 128, borderRadius: 64, background: "rgba(20,20,40,0.35)", backdropFilter: "blur(24px)", boxShadow: `inset 0 0 0 2px ${GLASS_EDGE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke={WHITE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {name === "flash" ? (
          <path d="M8 2h8v4l-2 4v11a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V10L8 6z M12 13v2" />
        ) : (
          <>
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
            <circle cx={12} cy={13} r={3.5} />
          </>
        )}
      </svg>
    </div>
  );
  return (
    <>
      {btn(170, "flash")}
      {btn(910, "camera")}
      <div style={{ position: "absolute", left: 540 - 150, top: 1872, width: 300, height: 12, borderRadius: 6, background: WHITE, opacity: 0.85 + Math.sin(f / 20) * 0.05 }} />
    </>
  );
};

export type Shot = { at: number; s: number; x?: number; y?: number; r?: number };

export const screenCam = (f: number, shots: Shot[], len = 26) => {
  let cur = shots[0] ?? { at: 0, s: 1 };
  let prev = cur;
  for (const s of shots) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + len));
  const m = (a: number, b: number) => a + (b - a) * p;
  const s = m(prev.s, cur.s);
  const x = m(prev.x ?? 540, cur.x ?? 540);
  const y = m(prev.y ?? 960, cur.y ?? 960);
  const r = m(prev.r ?? 0, cur.r ?? 0);
  return `translate(540px, 960px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)`;
};

export const Shake: React.FC<{ f: number; at: number; amount?: number; len?: number; children: React.ReactNode }> = ({ f, at, amount = 12, len = 10, children }) => {
  const k = f >= at && f < at + len ? (1 - (f - at) / len) * amount : 0;
  const dx = k ? (random(`lsx${f}`) - 0.5) * 2 * k : 0;
  const dy = k ? (random(`lsy${f}`) - 0.5) * 2 * k : 0;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>{children}</AbsoluteFill>;
};
