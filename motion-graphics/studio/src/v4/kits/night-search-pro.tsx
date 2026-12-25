import React, { type CSSProperties, type ReactNode } from "react";
import { Img, interpolateColors, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const NS = {
  night: "#06080C",
  page: "#0E1015",
  pageDay: "#F3F1EC",
  box: "#FBFBFC",
  ink: "#111216",
  muted: "#6A6F7B",
  line: "rgba(17,18,22,0.09)",
  red: "#E2373A",
  redSoft: "#FDE1DF",
  green: "#139E62",
  greenSoft: "#DCF3E7",
  blue: "#2C6BEA",
  select: "#B9D2FF",
  glow: "176,200,255",
};

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const SCREEN = { w: 1800, h: 1150 };
export const COL = { x: 420, w: 960 };

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const mix = (a: string, b: string, t: number) => interpolateColors(Math.max(0, Math.min(1, t)), [0, 1], [a, b]);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Cam = { s: number; x: number; y: number };
export type CamKey = Cam & { at: number };

export const camAt = (f: number, path: CamKey[], ease = EASE.inOut): Cam => {
  if (f <= path[0]!.at) return path[0]!;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    if (f <= b.at) {
      const t = ease((f - a.at) / Math.max(1, b.at - a.at));
      const la = Math.log(a.s);
      const lb = Math.log(b.s);
      const ls = lerp(la, lb, t);
      const k = Math.abs(lb - la) < 1e-4 ? t : (ls - la) / (lb - la);
      return { s: Math.exp(ls), x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
    }
  }
  return path[path.length - 1]!;
};

export const worldStyle = (c: Cam, shake = { x: 0, y: 0 }): CSSProperties => ({
  position: "absolute",
  left: 0,
  top: 0,
  width: 0,
  height: 0,
  transformOrigin: "0 0",
  transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`,
});

export const shakeAt = (f: number, at: number, amp: number, len = 12) => {
  const t = f - at;
  if (t < 0 || t > len) return 0;
  return Math.sin(t * 2.6) * amp * (1 - t / len);
};

export type TypePart = [string, number, number?];

export const typeParts = (parts: TypePart[], gap = 1.6) => {
  let text = "";
  const times: number[] = [];
  let last = -99;
  parts.forEach(([word, at, g], i) => {
    if (i > 0) {
      const t = Math.max(last + 1, at - 3);
      text += " ";
      times.push(t);
      last = t;
    }
    for (let j = 0; j < word.length; j++) {
      const t = Math.max(last + 1, Math.round(at + j * (g ?? gap)));
      text += word[j];
      times.push(t);
      last = t;
    }
  });
  return { text, times };
};

export const deleteTimes = (n: number, at: number, hold = 7, perFrame = 2) => {
  const times: number[] = [at];
  let t = at + hold;
  while (times.length < n) {
    for (let k = 0; k < perFrame && times.length < n; k++) times.push(t);
    t += 1;
  }
  return times;
};

export const countAt = (times: number[], f: number) => {
  let n = 0;
  while (n < times.length && times[n]! <= f) n++;
  return n;
};

export type Press = { at: number; key: string };

export const keyFor = (ch: string) => (ch === " " ? "space" : ch.toLowerCase());

export const pressGlow = (f: number, presses: Press[], key: string) => {
  let g = 0;
  for (const p of presses) {
    if (p.key !== key) continue;
    const t = f - p.at;
    if (t >= 0 && t < 9) g = Math.max(g, 1 - t / 9);
  }
  return g;
};

export const MagIcon: React.FC<{ size: number; color?: string; stroke?: number }> = ({ size, color = NS.ink, stroke = 0.12 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none", display: "block" }}>
    <circle cx="42" cy="42" r="28" fill="none" stroke={color} strokeWidth={stroke * 100} />
    <line x1="63" y1="63" x2="88" y2="88" stroke={color} strokeWidth={stroke * 100} strokeLinecap="round" />
  </svg>
);

const ClockIcon: React.FC<{ size: number; color?: string }> = ({ size, color = NS.muted }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none", display: "block" }}>
    <circle cx="50" cy="50" r="38" fill="none" stroke={color} strokeWidth="9" />
    <path d="M50 28 V52 L66 62" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TextCaret: React.FC<{ f: number; size: number; mode: "blink" | "solid" | "none"; color?: string }> = ({ f, size, mode, color = NS.blue }) => {
  if (mode === "none") return null;
  const on = mode === "solid" || Math.floor(f / 15) % 2 === 0;
  return <span style={{ display: "inline-block", width: Math.max(4, size * 0.055), height: size * 1.06, marginLeft: size * 0.04, marginBottom: -size * 0.2, background: color, borderRadius: 2, opacity: on ? 1 : 0 }} />;
};

export const SearchBox: React.FC<{
  f: number;
  text: string;
  size: number;
  caret?: "blink" | "solid" | "none";
  selected?: boolean;
  open?: boolean;
  placeholder?: string;
  day?: boolean;
  glow?: number;
}> = ({ f, text, size, caret = "none", selected = false, open = false, placeholder = "Search", day = false, glow = 1 }) => {
  const pad = Math.max(30, size * 0.42);
  const r = Math.max(40, size * 0.62);
  return (
    <div
      style={{
        position: "relative",
        background: NS.box,
        borderRadius: open ? `${r}px ${r}px 0 0` : r,
        padding: `${pad}px ${pad * 1.15}px`,
        display: "flex",
        alignItems: "flex-start",
        gap: size * 0.34,
        boxShadow: day ? "0 2px 0 rgba(0,0,0,0.04), 0 18px 40px rgba(60,40,20,0.12), inset 0 0 0 2px rgba(17,18,22,0.08)" : `0 0 ${120 * glow}px rgba(${NS.glow},${0.22 * glow}), 0 30px 60px rgba(0,0,0,0.5)`,
      }}
    >
      <div style={{ paddingTop: size * 0.2 }}>
        <MagIcon size={size * 0.7} color={NS.ink} />
      </div>
      <div style={{ flex: 1, minWidth: 0, fontFamily: FONT.ui, fontWeight: 600, fontSize: size, lineHeight: 1.14, letterSpacing: "-0.025em", color: NS.ink }}>
        {text ? <span style={{ background: selected ? NS.select : "transparent", borderRadius: 6, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{text}</span> : null}
        <TextCaret f={f} size={size} mode={caret} />
        {!text ? <span style={{ color: "rgba(17,18,22,0.36)", fontWeight: 500 }}>{placeholder}</span> : null}
      </div>
    </div>
  );
};

export const Dropdown: React.FC<{ children: ReactNode; day?: boolean }> = ({ children, day = false }) => (
  <div style={{ background: NS.box, borderRadius: "0 0 52px 52px", borderTop: `2px solid ${NS.line}`, overflow: "hidden", boxShadow: day ? "0 18px 40px rgba(60,40,20,0.12)" : "0 40px 80px rgba(0,0,0,0.55)" }}>{children}</div>
);

export const HistoryRow: React.FC<{ text: string; when: string; p?: number; h?: number }> = ({ text, when, p = 1, h = 164 }) => (
  <div style={{ height: h * p, overflow: "hidden" }}>
    <div style={{ height: h, display: "flex", alignItems: "center", gap: 30, padding: "0 50px", opacity: p }}>
      <ClockIcon size={56} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 58, letterSpacing: "-0.02em", color: NS.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{text}</div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 42, color: NS.muted, marginTop: 2 }}>{when}</div>
      </div>
    </div>
  </div>
);

export const SuggestRow: React.FC<{ prefix: string; text: string; hot: string; p: number; hotP: number; active?: boolean; h?: number; size?: number }> = ({ prefix, text, hot, p, hotP, active = false, h = 214, size = 92 }) => {
  const i = text.indexOf(hot);
  const before = i >= 0 ? text.slice(0, i) : text;
  const after = i >= 0 ? text.slice(i + hot.length) : "";
  return (
    <div style={{ height: h * Math.min(1, p), overflow: "hidden" }}>
      <div style={{ height: h, display: "flex", alignItems: "center", gap: 34, padding: "0 50px", transform: `translateY(${(1 - Math.min(1, p)) * -46}px)`, background: active ? "rgba(44,107,234,0.07)" : "transparent" }}>
        <MagIcon size={56} color={NS.muted} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 40, color: NS.muted, letterSpacing: "-0.01em" }}>{prefix}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: size, letterSpacing: "-0.035em", color: NS.ink, lineHeight: 1.08, whiteSpace: "nowrap" }}>
            {before}
            {i >= 0 ? (
              <span style={{ position: "relative", color: mix(NS.ink, NS.red, hotP) }}>
                {hot}
                <span style={{ position: "absolute", left: 0, right: 0, bottom: -4, height: 9, borderRadius: 5, background: NS.red, transform: `scaleX(${hotP})`, transformOrigin: "0 50%" }} />
              </span>
            ) : null}
            {after}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Card: React.FC<{ children: ReactNode; style?: CSSProperties; day?: boolean }> = ({ children, style, day = false }) => (
  <div style={{ position: "relative", background: NS.box, borderRadius: 40, padding: "38px 44px", boxShadow: day ? "0 2px 0 rgba(0,0,0,0.03), 6px 22px 44px rgba(70,45,20,0.13), inset 0 0 0 2px rgba(17,18,22,0.05)" : "0 0 70px rgba(176,200,255,0.10), 6px 26px 50px rgba(0,0,0,0.55)", ...style }}>{children}</div>
);

export const SourceLine: React.FC<{ label: string; color?: string; dot?: string; right?: ReactNode }> = ({ label, color = NS.muted, dot, right }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color, letterSpacing: "-0.01em" }}>
    {dot ? <span style={{ width: 22, height: 22, borderRadius: 11, background: dot, flex: "none" }} /> : null}
    <span style={{ flex: 1 }}>{label}</span>
    {right}
  </div>
);

export type TitleWord = { text: string; at: number; accent?: boolean };

export const TopResult: React.FC<{
  f: number;
  at: number;
  openAt: number;
  words: TitleWord[];
  snippet: string;
  snippetAt: number;
  diagramAt: number;
  diagram: ReactNode;
  footer: string;
  footerAt: number;
}> = ({ f, at, openAt, words, snippet, snippetAt, diagramAt, diagram, footer, footerAt }) => {
  const p = settle(f, at);
  const open = tween(f, openAt, openAt + 16, EASE.inOut);
  const dg = tween(f, diagramAt, diagramAt + 22, EASE.inOut);
  const size = lerp(150, 76, dg);
  const titleH = lerp(2 * size * 1.02 + 10, size * 1.1, dg);
  const snipH = 86 * (1 - dg);
  const foot = tween(f, footerAt, footerAt + 10);
  return (
    <Card style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 60}px)`, boxShadow: `0 0 0 4px rgba(226,55,58,${0.35 * open}), 0 0 90px rgba(226,55,58,${0.18 * open}), 6px 26px 50px rgba(0,0,0,0.55)` }}>
      <SourceLine
        label="Top result"
        color={NS.red}
        dot={NS.red}
        right={<span style={{ color: NS.muted, fontWeight: 500 }}>deliverability guide</span>}
      />
      <div style={{ height: open * (titleH + 24 + snipH + (dg > 0 ? 720 * dg : 0)), overflow: "hidden" }}>
        <div style={{ height: titleH, marginTop: 24, fontFamily: FONT.display, fontWeight: 700, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.05em", color: NS.ink, whiteSpace: dg > 0.5 ? "nowrap" : "normal" }}>
          {words.map((w, k) => {
            const q = settle(f, w.at);
            if (f < w.at) return <span key={k} style={{ display: "inline-block", marginRight: "0.22em", opacity: 0 }}>{w.text}</span>;
            return (
              <span key={k} style={{ display: "inline-block", marginRight: "0.22em", color: w.accent ? NS.red : NS.ink, transform: `translateY(${(1 - q) * 30}px)`, opacity: Math.min(1, q * 2) }}>
                {w.text}
              </span>
            );
          })}
        </div>
        <div style={{ height: snipH, overflow: "hidden", fontFamily: FONT.ui, fontWeight: 560, fontSize: 54, color: NS.muted, letterSpacing: "-0.02em", opacity: tween(f, snippetAt, snippetAt + 8) }}>{snippet}</div>
        {dg > 0 ? (
          <div style={{ position: "relative", height: 720 * dg, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 872, height: 720, opacity: tween(f, diagramAt + 6, diagramAt + 16) }}>
              {diagram}
              <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: FONT.display, fontWeight: 660, fontSize: 58, letterSpacing: "-0.04em", color: NS.red, opacity: foot, transform: `translateY(${(1 - foot) * 16}px)` }}>{footer}</div>
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  );
};

export const TrickResult: React.FC<{ f: number; at: number; strikeAt: number; outAt: number; source?: string; title?: string }> = ({ f, at, strikeAt, outAt, source = "growth tips blog", title = "One trick that beats every spam filter" }) => {
  const p = settle(f, at);
  const s = tween(f, strikeAt, strikeAt + 8);
  const out = tween(f, outAt, outAt + 12, EASE.in);
  if (out >= 1) return null;
  return (
    <div style={{ height: 300 * (1 - out), overflow: "visible" }}>
      <Card style={{ opacity: Math.min(1, p * 1.4) * (1 - out), transform: `translateY(${(1 - p) * 70 + out * 140}px)` }}>
        <SourceLine label={source} right={s > 0.5 ? <span style={{ background: NS.ink, color: "#fff", borderRadius: 14, padding: "6px 18px", fontSize: 38, fontWeight: 700 }}>not it</span> : null} />
        <div style={{ position: "relative", marginTop: 16, fontFamily: FONT.ui, fontWeight: 720, fontSize: 66, lineHeight: 1.1, letterSpacing: "-0.035em", color: mix(NS.ink, "#A4A7AF", s) }}>
          {title}
          <svg width="872" height="140" viewBox="0 0 872 140" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <path d="M-6 42 L860 34 M-6 114 L620 108" stroke={NS.red} strokeWidth="9" strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - s} />
          </svg>
        </div>
      </Card>
    </div>
  );
};

const LoadIcon: React.FC<{ kind: "mail" | "receipt" | "person" | "chat"; size: number; color: string }> = ({ kind, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block" }}>
    {kind === "mail" ? (
      <>
        <rect x="10" y="24" width="80" height="54" rx="9" fill="none" stroke={color} strokeWidth="8" />
        <path d="M14 30 L50 56 L86 30" fill="none" stroke={color} strokeWidth="8" strokeLinejoin="round" />
      </>
    ) : null}
    {kind === "receipt" ? (
      <>
        <path d="M24 10 H76 V90 L66 82 L58 90 L50 82 L42 90 L34 82 L24 90 Z" fill="none" stroke={color} strokeWidth="8" strokeLinejoin="round" />
        <path d="M36 34 H64 M36 50 H64 M36 66 H54" stroke={color} strokeWidth="8" strokeLinecap="round" />
      </>
    ) : null}
    {kind === "person" ? (
      <>
        <circle cx="50" cy="34" r="17" fill="none" stroke={color} strokeWidth="8" />
        <path d="M18 88 C20 64 34 56 50 56 C66 56 80 64 82 88" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />
      </>
    ) : null}
    {kind === "chat" ? (
      <path d="M14 22 H86 V68 H46 L28 84 V68 H14 Z" fill="none" stroke={color} strokeWidth="8" strokeLinejoin="round" />
    ) : null}
  </svg>
);

export type Load = { label: string; kind: "mail" | "receipt" | "person" | "chat"; at: number; x: number; y: number };

export const LoadDiagram: React.FC<{ f: number; nodeAt: number; loads: Load[]; overAt: number; domain?: string }> = ({ f, nodeAt, loads, overAt, domain = DOMAIN.main }) => {
  const node = settle(f, nodeAt);
  const over = tween(f, overAt, overAt + 8);
  const sag = loads.reduce((s, l) => s + snap(f, l.at) * 14, 0);
  const shake = shakeAt(f, overAt, 10, 16);
  const nx = 436 + shake;
  const ny = 40 + sag;
  const nodeW = 560;
  const nodeH = 130;
  const strokeC = mix("#C9CCD3", NS.red, over);
  const pulse = over > 0 ? 0.5 + 0.5 * Math.sin((f - overAt) / 4) : 0;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width="872" height="640" viewBox="0 0 872 640" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {loads.map((l, k) => {
          const p = snap(f, l.at);
          if (f < l.at) return null;
          const drop = (1 - Math.min(1, p)) * -80;
          const swing = Math.sin((f - l.at) / 3.2) * 9 * Math.exp(-(f - l.at) / 14);
          const bx = l.x + swing;
          const by = l.y + drop + sag * 0.7;
          return (
            <path key={k} d={`M${nx} ${ny + nodeH} Q ${(nx + bx) / 2} ${(ny + nodeH + by) / 2 + 30} ${bx} ${by}`} stroke={strokeC} strokeWidth={6 + over * 3} fill="none" strokeLinecap="round" opacity={Math.min(1, p * 2)} />
          );
        })}
      </svg>
      {loads.map((l, k) => {
        if (f < l.at) return null;
        const p = snap(f, l.at);
        const swing = Math.sin((f - l.at) / 3.2) * 9 * Math.exp(-(f - l.at) / 14);
        const drop = (1 - Math.min(1, p)) * -80;
        return (
          <div
            key={k}
            style={{
              ...abs(l.x - 140 + swing, l.y + drop + sag * 0.7, 280, 150),
              transform: `rotate(${swing * 0.5}deg)`,
              transformOrigin: "50% 0",
              borderRadius: 28,
              background: mix("#F1F2F5", NS.redSoft, over),
              boxShadow: `inset 0 0 0 3px ${mix("rgba(17,18,22,0.08)", "rgba(226,55,58,0.45)", over)}, 4px 12px 18px rgba(0,0,0,0.16)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              opacity: Math.min(1, p * 2),
            }}
          >
            <LoadIcon kind={l.kind} size={54} color={mix(NS.ink, NS.red, over)} />
            <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 44, letterSpacing: "-0.03em", color: NS.ink }}>{l.label}</div>
          </div>
        );
      })}
      <div
        style={{
          ...abs(nx - nodeW / 2, ny, nodeW, nodeH),
          borderRadius: 65,
          background: mix(NS.ink, NS.red, over),
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          fontFamily: FONT.ui,
          fontWeight: 720,
          fontSize: 62,
          letterSpacing: "-0.03em",
          transform: `scale(${0.6 + 0.4 * node})`,
          opacity: Math.min(1, node * 2),
          boxShadow: `0 0 ${50 + pulse * 40}px rgba(226,55,58,${over * (0.35 + pulse * 0.25)}), 6px 16px 26px rgba(0,0,0,0.3)`,
        }}
      >
        <svg width="56" height="56" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="38" fill="none" stroke="#fff" strokeWidth="8" />
          <path d="M12 50 H88 M50 12 C30 34 30 66 50 88 M50 12 C70 34 70 66 50 88" fill="none" stroke="#fff" strokeWidth="7" />
        </svg>
        {domain}
      </div>
    </div>
  );
};

export const IconTile: React.FC<{ children: ReactNode; size?: number }> = ({ children, size = 196 }) => (
  <div
    style={{
      width: size,
      height: size,
      flex: "none",
      borderRadius: 36,
      background: "radial-gradient(circle at 30% 22%, #343943 0%, #1B1E24 62%, #121418 100%)",
      boxShadow: "inset 0 2px 0 rgba(255,255,255,0.12), inset 0 -6px 12px rgba(0,0,0,0.5), 5px 12px 20px rgba(0,0,0,0.28)",
      position: "relative",
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);

export const DomainSigns: React.FC<{ f: number; at: number; size?: number }> = ({ f, at, size = 226 }) => {
  const colors = [
    ["#5B8CFF", "#2D5BD6"],
    ["#34C38F", "#16895F"],
    ["#B88CFF", "#7A4FD6"],
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: "block" }}>
      <defs>
        {colors.map(([a, b], k) => (
          <linearGradient key={k} id={`sign${k}`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <linearGradient id="rod" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9EBEF" />
          <stop offset="1" stopColor="#8D929B" />
        </linearGradient>
      </defs>
      <rect x="18" y="34" width="164" height="10" rx="5" fill="url(#rod)" />
      {[0, 1, 2].map((k) => {
        const t = f - at - k * 4;
        const drop = t < 0 ? 0 : Math.min(1, snap(f, at + k * 4));
        const ang = t < 0 ? 0 : Math.sin(t / 3.4) * 16 * Math.exp(-t / 16);
        const cx = 46 + k * 54;
        return (
          <g key={k} transform={`translate(${cx} 44) rotate(${ang}) translate(0 ${(1 - drop) * -40})`} opacity={drop}>
            <line x1="-12" y1="0" x2="-12" y2="26" stroke="#B9BEC7" strokeWidth="3" />
            <line x1="12" y1="0" x2="12" y2="26" stroke="#B9BEC7" strokeWidth="3" />
            <rect x="-22" y="26" width="44" height="96" rx="8" fill={`url(#sign${k})`} />
            <rect x="-22" y="26" width="44" height="10" rx="5" fill="rgba(255,255,255,0.25)" />
            <rect x="-13" y="58" width="26" height="19" rx="3" fill="none" stroke="#fff" strokeWidth="4" />
            <path d="M-12 60 L0 69 L12 60" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="-12" y="90" width="24" height="5" rx="2.5" fill="rgba(255,255,255,0.55)" />
            <rect x="-9" y="101" width="18" height="5" rx="2.5" fill="rgba(255,255,255,0.4)" />
          </g>
        );
      })}
      <ellipse cx="100" cy="182" rx="74" ry="8" fill="rgba(0,0,0,0.35)" />
    </svg>
  );
};

export const SandTimer: React.FC<{ f: number; at: number; size?: number; run?: number }> = ({ f, at, size = 226, run = 260 }) => {
  const flip = settle(f, at);
  const rot = (1 - flip) * 180;
  const t = Math.max(0, Math.min(1, (f - at - 8) / run));
  const top = 1 - t;
  const stream = f > at + 8 && t < 1;
  const topY = 58 + (1 - top) * 34;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: "block" }}>
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D49A5C" />
          <stop offset="1" stopColor="#8B5A2E" />
        </linearGradient>
        <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7D58B" />
          <stop offset="1" stopColor="#D9A54A" />
        </linearGradient>
        <clipPath id="bulbTop">
          <path d="M62 52 H138 C138 80 112 92 104 100 H96 C88 92 62 80 62 52 Z" />
        </clipPath>
        <clipPath id="bulbBot">
          <path d="M96 100 H104 C112 108 138 120 138 148 H62 C62 120 88 108 96 100 Z" />
        </clipPath>
      </defs>
      <g transform={`rotate(${rot} 100 100)`}>
        <rect x="58" y="146" width="84" height="8" rx="2" fill="#6B4425" />
        <g clipPath="url(#bulbTop)">
          <rect x="60" y={topY} width="80" height="60" fill="url(#sand)" />
        </g>
        <g clipPath="url(#bulbBot)">
          <path d={`M60 150 L60 ${150 - t * 22} Q100 ${150 - t * 48} 140 ${150 - t * 22} L140 150 Z`} fill="url(#sand)" />
        </g>
        {stream ? <rect x="98.5" y="98" width="3" height={50 - t * 30} fill="#E9BE6A" /> : null}
        <path d="M62 52 H138 C138 80 112 92 104 100 C112 108 138 120 138 148 H62 C62 120 88 108 96 100 C88 92 62 80 62 52 Z" fill="rgba(200,225,255,0.10)" stroke="rgba(225,238,255,0.75)" strokeWidth="3.5" />
        <path d="M72 58 C74 74 84 84 92 92" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" fill="none" />
        <rect x="48" y="38" width="104" height="16" rx="5" fill="url(#wood)" />
        <rect x="48" y="146" width="104" height="16" rx="5" fill="url(#wood)" />
        <rect x="54" y="54" width="7" height="92" rx="3" fill="#A8713D" />
        <rect x="139" y="54" width="7" height="92" rx="3" fill="#7E4F26" />
      </g>
      <ellipse cx="100" cy="182" rx="62" ry="7" fill="rgba(0,0,0,0.35)" />
    </svg>
  );
};

export const SpeedDial: React.FC<{ f: number; at: number; size?: number }> = ({ f, at, size = 226 }) => {
  const sweep = tween(f, at + 4, at + 16, EASE.out);
  const back = snap(f, at + 16);
  const ang = f < at + 16 ? -120 + sweep * 210 : 90 - back * 135;
  const wob = Math.sin(f / 7) * 1.2;
  const arc = (a0: number, a1: number, r: number) => {
    const p = (a: number) => [100 + r * Math.sin((a * Math.PI) / 180), 112 - r * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: "block" }}>
      <defs>
        <radialGradient id="dialFace" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#2E333C" />
          <stop offset="1" stopColor="#101216" />
        </radialGradient>
        <linearGradient id="bezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1F3F6" />
          <stop offset="1" stopColor="#7C818A" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="112" r="78" fill="url(#bezel)" />
      <circle cx="100" cy="112" r="70" fill="url(#dialFace)" />
      <path d={arc(-120, -10, 56)} stroke="#2FBF7E" strokeWidth="12" fill="none" />
      <path d={arc(-6, 50, 56)} stroke="#F1B33C" strokeWidth="12" fill="none" />
      <path d={arc(54, 120, 56)} stroke="#E5484B" strokeWidth="12" fill="none" />
      {Array.from({ length: 13 }, (_, k) => {
        const a = -120 + k * 20;
        const x0 = 100 + 40 * Math.sin((a * Math.PI) / 180);
        const y0 = 112 - 40 * Math.cos((a * Math.PI) / 180);
        const x1 = 100 + 46 * Math.sin((a * Math.PI) / 180);
        const y1 = 112 - 46 * Math.cos((a * Math.PI) / 180);
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" />;
      })}
      <g transform={`rotate(${f < at ? -120 : ang + wob * (f > at + 30 ? 1 : 0)} 100 112)`}>
        <path d="M97 116 L100 52 L103 116 Z" fill="#F4F5F7" />
        <path d="M100 52 L103 116 L100 118 Z" fill="#B9BDC4" />
      </g>
      <circle cx="100" cy="112" r="10" fill="#E8EAEE" />
      <circle cx="100" cy="112" r="4" fill="#5E636C" />
      <ellipse cx="100" cy="194" rx="60" ry="5" fill="rgba(0,0,0,0.35)" />
    </svg>
  );
};

export const CheckBadge: React.FC<{ p: number; size?: number }> = ({ p, size = 70 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: NS.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: "3px 8px 14px rgba(19,158,98,0.35)", flex: "none" }}>
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 100 100">
      <path d="M18 52 L40 74 L84 28" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

export const FixCard: React.FC<{ f: number; at: number; icon: ReactNode; title: string; snippet: string; checkAt: number; h?: number }> = ({ f, at, icon, title, snippet, checkAt, h = 300 }) => {
  const p = settle(f, at);
  if (f < at) return <div style={{ height: 0 }} />;
  return (
    <div style={{ height: h * Math.min(1, p * 1.3), overflow: "visible" }}>
      <Card style={{ height: h - 26, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 36, padding: "0 34px", transform: `translateX(${(1 - p) * 160}px)`, opacity: Math.min(1, p * 1.6) }}>
        <IconTile size={226}>{icon}</IconTile>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 72, lineHeight: 1.02, letterSpacing: "-0.045em", color: NS.ink }}>{title}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 540, fontSize: 44, marginTop: 12, color: NS.muted, letterSpacing: "-0.01em" }}>{snippet}</div>
        </div>
        <div style={{ position: "absolute", right: 30, top: 26 }}>
          <CheckBadge p={f < checkAt ? 0 : snap(f, checkAt)} size={64} />
        </div>
      </Card>
    </div>
  );
};

export const Avatar: React.FC<{ initials: string; size: number }> = ({ initials, size }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, flex: "none", background: "radial-gradient(circle at 35% 30%, #F6C9A6, #D9875E)", color: "#4A2412", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: size * 0.38, letterSpacing: "-0.02em", boxShadow: "inset 0 -4px 8px rgba(0,0,0,0.12)" }}>{initials}</div>
);

export const ReplyResult: React.FC<{ f: number; at: number; replyAt: number; name: string; initials: string; subject: string; body: string }> = ({ f, at, replyAt, name, initials, subject, body }) => {
  const p = settle(f, at);
  const chip = f < replyAt ? 0 : snap(f, replyAt);
  const ring = tween(f, replyAt, replyAt + 16);
  return (
    <Card day style={{ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 80}px)`, boxShadow: `0 0 0 ${4 * ring}px ${NS.green}, 6px 22px 44px rgba(70,45,20,0.14)` }}>
      <SourceLine label="your inbox" dot={NS.green} color={NS.green} right={<span style={{ display: "inline-flex", alignItems: "center", gap: 10, background: NS.green, color: "#fff", borderRadius: 18, padding: "8px 22px 8px 16px", fontSize: 42, fontWeight: 760, transform: `scale(${chip})`, transformOrigin: "100% 50%" }}><svg width="34" height="34" viewBox="0 0 100 100"><path d="M18 52 L40 74 L84 28" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" /></svg>Reply</span>} />
      <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 30 }}>
        <Avatar initials={initials} size={120} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 62, letterSpacing: "-0.035em", color: NS.ink }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 520, fontSize: 40, color: NS.muted, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{subject}</div>
        </div>
      </div>
      <div style={{ marginTop: 30, fontFamily: FONT.ui, fontWeight: 600, fontSize: 64, lineHeight: 1.16, letterSpacing: "-0.035em", color: NS.ink }}>{body}</div>
    </Card>
  );
};

export const BrandResult: React.FC<{ f: number; at: number; outAt?: number; items: string[] }> = ({ f, at, outAt = 99999, items }) => {
  const p = settle(f, at);
  const out = tween(f, outAt, outAt + 12, EASE.in);
  if (f < at || out >= 1) return null;
  return (
    <Card day style={{ opacity: Math.min(1, p * 1.5) * (1 - out), transform: `translateY(${(1 - p) * 90 + out * 200}px)`, padding: "34px 44px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300 }} />
        <span style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 40, color: NS.muted }}>mailinfra.co</span>
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 60, letterSpacing: "-0.04em", color: NS.ink, marginTop: 14 }}>Sets it all up for you</div>
      <div style={{ display: "flex", gap: 16, marginTop: 18 }}>
        {items.map((t, k) => {
          const q = f < at + 8 + k * 4 ? 0 : snap(f, at + 8 + k * 4);
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px 10px 12px", borderRadius: 20, background: NS.greenSoft, fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: "#0C6A42", transform: `scale(${q})`, transformOrigin: "0 50%" }}>
              <CheckBadge p={1} size={40} />
              {t}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export const CtaResult: React.FC<{ f: number; at: number; pay: TitleWord[]; items?: string[] }> = ({ f, at, pay, items = [] }) => {
  const p = settle(f, at);
  if (f < at) return null;
  const glow = 0.5 + 0.5 * Math.sin(f / 14);
  return (
    <Card day style={{ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 90}px) scale(${0.96 + 0.04 * p})`, padding: "44px 48px 52px", boxShadow: `0 0 0 4px ${NS.blue}, 0 0 ${60 + glow * 30}px rgba(44,107,234,0.22), 6px 22px 44px rgba(70,45,20,0.15)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 320 }} />
        <span style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 44, color: NS.blue }}>mailinfra.co</span>
      </div>
      <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 196, letterSpacing: "-0.055em", lineHeight: 1.0, color: NS.ink, marginTop: 30 }}>Start free</div>
      <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 100, letterSpacing: "-0.045em", lineHeight: 1.08, color: NS.ink, marginTop: 18, minHeight: 110 }}>
        {pay.map((w, k) => {
          const q = settle(f, w.at);
          return (
            <span key={k} style={{ display: "inline-block", marginRight: "0.24em", opacity: f < w.at ? 0 : Math.min(1, q * 2), transform: `translateY(${(1 - q) * 24}px)`, color: w.accent ? NS.green : NS.ink, fontFamily: w.accent ? FONT.serif : FONT.display, fontStyle: w.accent ? "italic" : "normal", fontWeight: w.accent ? 400 : 640, fontSize: w.accent ? 114 : 100, letterSpacing: w.accent ? "-0.01em" : "-0.045em" }}>
              {w.text}
            </span>
          );
        })}
      </div>
      {items.length ? (
        <div style={{ display: "flex", gap: 14, marginTop: 30, flexWrap: "wrap" }}>
          {items.map((t, k) => {
            const q = f < at + 10 + k * 4 ? 0 : snap(f, at + 10 + k * 4);
            return (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px 10px 12px", borderRadius: 20, background: NS.greenSoft, fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: "#0C6A42", transform: `scale(${q})`, transformOrigin: "0 50%" }}>
                <CheckBadge p={1} size={40} />
                {t}
              </div>
            );
          })}
        </div>
      ) : null}
    </Card>
  );
};

export const ReplyRow: React.FC<{ f: number; at: number; name: string; initials: string; body: string }> = ({ f, at, name, initials, body }) => {
  const p = settle(f, at);
  if (f < at) return null;
  return (
    <Card day style={{ display: "flex", alignItems: "center", gap: 26, padding: "28px 36px", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>
      <Avatar initials={initials} size={92} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 48, letterSpacing: "-0.03em", color: NS.ink }}>{name}</div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 520, fontSize: 40, color: NS.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{body}</div>
      </div>
      <span style={{ background: NS.green, color: "#fff", borderRadius: 18, padding: "8px 20px", fontFamily: FONT.ui, fontSize: 40, fontWeight: 760 }}>Reply</span>
    </Card>
  );
};

export const BrowserBar: React.FC<{ day?: boolean }> = ({ day = false }) => (
  <div style={{ ...abs(0, 0, SCREEN.w, 64), background: day ? "#E7E4DE" : "#16181D", borderBottom: `2px solid ${day ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)"}`, display: "flex", alignItems: "center", gap: 26, padding: "0 40px", boxSizing: "border-box" }}>
    <svg width="32" height="32" viewBox="0 0 100 100"><path d="M64 18 L32 50 L64 82" fill="none" stroke={day ? "#8A8780" : "#5A606B"} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <svg width="32" height="32" viewBox="0 0 100 100"><path d="M36 18 L68 50 L36 82" fill="none" stroke={day ? "#B4B1AA" : "#3C414A"} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <div style={{ flex: 1, height: 40, borderRadius: 20, background: day ? "#F6F4F0" : "#0F1115", marginLeft: 20 }} />
    <div style={{ width: 40, height: 40, borderRadius: 20, background: day ? "#D9D5CE" : "#262A31" }} />
  </div>
);

export const Page: React.FC<{ day?: boolean; children?: ReactNode }> = ({ day = false, children }) => (
  <div style={{ ...abs(0, 0, SCREEN.w, SCREEN.h), background: day ? `radial-gradient(ellipse 70% 60% at 50% 30%, #FAF8F4 0%, ${NS.pageDay} 70%)` : `radial-gradient(ellipse 60% 55% at 50% 28%, #171A21 0%, ${NS.page} 70%)`, overflow: "hidden" }}>
    {children}
    <BrowserBar day={day} />
  </div>
);

export const Column: React.FC<{ top: number; children: ReactNode; gap?: number }> = ({ top, children, gap = 0 }) => (
  <div style={{ position: "absolute", left: COL.x, top, width: COL.w, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

const ROWS: { keys: [string, number][]; h: number }[] = [
  { keys: [...Array.from({ length: 13 }, (_, i) => [`blank${i}`, 1] as [string, number]), ["delete", 2]], h: 62 },
  { keys: [["tab", 1.5], ..."qwertyuiop".split("").map((c) => [c, 1] as [string, number]), ["[", 1], ["]", 1], ["\\", 1.5]], h: 72 },
  { keys: [["caps", 1.8], ..."asdfghjkl".split("").map((c) => [c, 1] as [string, number]), [";", 1], ["'", 1], ["return", 2.2]], h: 78 },
  { keys: [["shift", 2.3], ..."zxcvbnm".split("").map((c) => [c, 1] as [string, number]), [",", 1], [".", 1], ["/", 1], ["rshift", 2.7]], h: 84 },
  { keys: [["fn", 1], ["ctrl", 1], ["opt", 1], ["cmd", 1.3], ["space", 5.4], ["rcmd", 1.3], ["ropt", 1], ["left", 1], ["updown", 1], ["right", 1]], h: 90 },
];

const LEGEND: Record<string, string> = { delete: "delete", tab: "tab", caps: "caps", return: "return", shift: "shift", rshift: "shift", fn: "fn", ctrl: "ctrl", opt: "opt", ropt: "opt", cmd: "cmd", rcmd: "cmd" };

export const Keyboard: React.FC<{ f: number; presses: Press[]; light: number; dawn: number }> = ({ f, presses, light, dawn }) => {
  const top = 1262;
  const gap = 9;
  let y = top;
  const totalH = ROWS.reduce((s, r) => s + r.h + gap, 0);
  return (
    <>
      {ROWS.map((row, ri) => {
        const t0 = (y - top) / totalH;
        const left = lerp(-56, -150, t0);
        const right = lerp(1856, 1950, t0);
        const width = right - left;
        const units = row.keys.reduce((s, k) => s + k[1], 0);
        const u = (width - gap * (row.keys.length - 1)) / units;
        let x = left;
        const rowY = y;
        y += row.h + gap;
        return row.keys.map(([key, span]) => {
          const kx = x;
          const kw = span * u + gap * (span - 1);
          x += kw + gap;
          const g = pressGlow(f, presses, key);
          const label = key.startsWith("blank") || ["left", "right", "updown"].includes(key) ? "" : (LEGEND[key] ?? key);
          const small = label.length > 1;
          const lit = light * (1 - t0 * 0.55);
          return (
            <div
              key={`${ri}-${key}`}
              style={{
                ...abs(kx, rowY + g * 4, kw, row.h),
                borderRadius: 12,
                background: g > 0 ? mix("#191B20", "#4B5260", g) : mix("#17191D", "#2A2C31", dawn),
                boxShadow: `inset 0 3px 0 rgba(255,255,255,${0.05 + 0.08 * lit + 0.05 * dawn}), inset 0 -5px 0 rgba(0,0,0,0.45), 0 ${6 - g * 3}px 6px rgba(0,0,0,0.45)${g > 0 ? `, 0 0 ${30 * g}px rgba(${NS.glow},${0.5 * g})` : ""}`,
                display: "flex",
                alignItems: small ? "flex-end" : "center",
                justifyContent: small ? (key.startsWith("r") && key !== "return" ? "flex-end" : "flex-start") : "center",
                padding: small ? "0 14px 10px" : 0,
                boxSizing: "border-box",
                fontFamily: FONT.ui,
                fontWeight: 500,
                fontSize: small ? row.h * 0.3 : row.h * 0.42,
                color: g > 0 ? `rgba(255,255,255,${0.6 + 0.4 * g})` : `rgba(205,214,228,${0.28 + 0.3 * lit + 0.25 * dawn})`,
              }}
            >
              {label}
            </div>
          );
        });
      })}
    </>
  );
};

export const LID = { x: -64, y: -62, w: 1928, h: 1300 };

export const Laptop: React.FC<{ f: number; presses: Press[]; light: number; dawn: number; sleep?: number; children?: ReactNode }> = ({ f, presses, light, dawn, sleep = 0, children }) => (
  <>
    <div style={{ ...abs(-260, 1640, 2320, 220), borderRadius: "50%", background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0.75), rgba(0,0,0,0) 70%)" }} />
    <div style={{ ...abs(LID.x, LID.y, LID.w, LID.h), borderRadius: "46px 46px 20px 20px", background: mix("#2A2D33", "#9DA1A9", dawn), boxShadow: "inset 0 2px 0 rgba(255,255,255,0.18)" }} />
    <div style={{ ...abs(LID.x + 10, LID.y + 10, LID.w - 20, LID.h - 22), borderRadius: "38px 38px 14px 14px", background: "#040506" }} />
    <div style={{ ...abs(SCREEN.w / 2 - 9, -38, 18, 18), borderRadius: 9, background: "#14171C", boxShadow: "inset 0 0 0 3px #1E2229" }} />
    <div style={{ ...abs(0, 0, SCREEN.w, SCREEN.h), overflow: "hidden", borderRadius: 10, background: "#000" }}>
      {children}
      <div style={{ ...abs(0, 0, SCREEN.w, SCREEN.h), background: "#000", opacity: sleep }} />
      <div style={{ ...abs(0, 0, SCREEN.w, SCREEN.h), background: "linear-gradient(118deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.015) 28%, rgba(255,255,255,0) 46%, rgba(255,255,255,0) 100%)", pointerEvents: "none" }} />
      <div style={{ ...abs(0, 0, SCREEN.w, SCREEN.h), background: `linear-gradient(115deg, rgba(255,200,150,${0.07 * dawn}) 0%, rgba(255,200,150,0) 40%)`, pointerEvents: "none" }} />
    </div>
    <div style={{ ...abs(-40, 1226, 1880, 30), borderRadius: "0 0 10px 10px", background: "linear-gradient(180deg, #0D0E11, #26282D)" }} />
    <div
      style={{
        ...abs(-210, 1250, 2220, 520),
        clipPath: "polygon(150px 0, 2070px 0, 2220px 470px, 2200px 520px, 20px 520px, 0 470px)",
        background: `linear-gradient(180deg, ${mix("#2E3137", "#A6AAB2", dawn)} 0%, ${mix("#1F2126", "#7D8189", dawn)} 100%)`,
      }}
    />
    <div style={{ ...abs(-210, 1250, 2220, 520), clipPath: "polygon(150px 0, 2070px 0, 2220px 470px, 0 470px)", background: `linear-gradient(180deg, rgba(${NS.glow},${0.16 * light}) 0%, rgba(${NS.glow},0) 60%)` }} />
    <div style={{ ...abs(-210, 1716, 2220, 54), clipPath: "polygon(0 0, 2220px 0, 2200px 54px, 20px 54px)", background: mix("#16171B", "#5B5F66", dawn), boxShadow: "inset 0 2px 0 rgba(255,255,255,0.12)" }} />
    <Keyboard f={f} presses={presses} light={light} dawn={dawn} />
  </>
);

export const Room: React.FC<{ f: number; dawn: number; screen: number }> = ({ f, dawn, screen }) => {
  const stars = Array.from({ length: 26 }, (_, i) => ({ x: 70 + random(`sx${i}`) * 720, y: -990 + random(`sy${i}`) * 560, r: 2 + random(`sr${i}`) * 4, tw: random(`st${i}`) }));
  return (
    <>
      <div style={{ ...abs(-3200, -3200, 8200, 4450), background: `linear-gradient(180deg, ${mix("#0A0D14", "#5B4438", dawn)} 0%, ${mix("#0D1119", "#3D2E29", dawn)} 100%)` }} />
      <div style={{ ...abs(-3200, -3200, 8200, 4450), background: `radial-gradient(ellipse 1500px 1100px at 900px 500px, rgba(${NS.glow},${0.13 * screen * (1 - dawn * 0.6)}), rgba(0,0,0,0) 70%)` }} />
      <div style={{ ...abs(20, -1040, 840, 840), borderRadius: 10, background: mix("#151A24", "#D9C3A6", dawn), boxShadow: "8px 16px 30px rgba(0,0,0,0.5)" }} />
      <div style={{ ...abs(48, -1012, 784, 784), overflow: "hidden", borderRadius: 4 }}>
        <div style={{ ...abs(0, 0, 784, 784), background: "linear-gradient(180deg, #050A1C 0%, #0E1A3A 70%, #1A2850 100%)" }} />
        {stars.map((s, i) => (
          <div key={i} style={{ ...abs(s.x - 48, s.y + 1012, s.r, s.r), borderRadius: s.r, background: "#DCE6FF", opacity: (0.45 + 0.55 * Math.abs(Math.sin(f / 18 + s.tw * 6))) * (1 - dawn) }} />
        ))}
        <div style={{ ...abs(560, 396, 110, 110), borderRadius: 55, background: "radial-gradient(circle at 38% 36%, #FFFFFF, #CBD6F2 70%)", boxShadow: "0 0 80px 20px rgba(200,215,255,0.35)", opacity: 1 - dawn }} />
        <div style={{ ...abs(0, 0, 784, 784), background: "linear-gradient(180deg, #86A7D8 0%, #C9B9C4 42%, #F8BE86 74%, #FF9B5A 100%)", opacity: dawn }} />
        <div style={{ ...abs(150, 520 - dawn * 130, 190, 190), borderRadius: 95, background: "radial-gradient(circle, #FFF6DA 0%, #FFD08A 55%, rgba(255,190,110,0) 72%)", opacity: dawn }} />
        <svg width="784" height="784" viewBox="0 0 784 784" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M0 640 L70 640 L70 590 L150 590 L150 620 L230 620 L230 560 L290 560 L290 610 L380 610 L380 575 L470 575 L470 630 L560 630 L560 545 L620 545 L620 600 L700 600 L700 625 L784 625 L784 784 L0 784 Z" fill={mix("#04060C", "#5A3E4A", dawn)} />
        </svg>
        <div style={{ ...abs(386, 0, 12, 784), background: mix("#151A24", "#D9C3A6", dawn) }} />
        <div style={{ ...abs(0, 386, 784, 12), background: mix("#151A24", "#D9C3A6", dawn) }} />
      </div>
      <div style={{ ...abs(-340, -1200, 420, 2400), background: `repeating-linear-gradient(90deg, ${mix("#0C0F16", "#6E4F43", dawn)} 0px, ${mix("#141925", "#8A6555", dawn)} 50px, ${mix("#0A0D13", "#5E4338", dawn)} 105px)`, boxShadow: "20px 0 40px rgba(0,0,0,0.45)" }} />
      <div style={{ ...abs(1700, -980, 16, 340), background: mix("#1A1E26", "#7E6A5C", dawn) }} />
      <div style={{ ...abs(1520, -660, 196, 16), background: mix("#1A1E26", "#7E6A5C", dawn), transform: "rotate(-24deg)", transformOrigin: "100% 50%" }} />
      <div style={{ ...abs(1380, -640, 300, 170), clipPath: "polygon(22% 0, 78% 0, 100% 100%, 0 100%)", background: `linear-gradient(180deg, ${mix("#1C2029", "#B49A86", dawn)}, ${mix("#11141A", "#7F6656", dawn)})` }} />
      <div style={{ ...abs(-3200, 1180, 8200, 2400), background: `linear-gradient(180deg, ${mix("#120F0E", "#7A5238", dawn)} 0%, ${mix("#0A0908", "#5A3C2A", dawn)} 100%)` }} />
      <div style={{ ...abs(-3200, 1180, 8200, 2400), background: `repeating-linear-gradient(176deg, rgba(255,255,255,0) 0px, rgba(255,255,255,${0.02 + dawn * 0.03}) 3px, rgba(255,255,255,0) 9px, rgba(0,0,0,0.04) 22px)` }} />
      <div style={{ ...abs(-3200, 1180, 8200, 2400), background: `radial-gradient(ellipse 1500px 700px at 900px 640px, rgba(${NS.glow},${0.2 * screen * (1 - dawn * 0.7)}), rgba(0,0,0,0) 70%)` }} />
      <div style={{ ...abs(-3200, -3200, 8200, 6800), clipPath: "polygon(3220px 2180px, 4060px 2180px, 6400px 6800px, 3600px 6800px)", background: `linear-gradient(160deg, rgba(255,186,120,${0.34 * dawn}) 0%, rgba(255,186,120,0) 70%)`, mixBlendMode: "screen" }} />
      <div style={{ ...abs(-3200, -3200, 8200, 6800), clipPath: "polygon(3220px 2180px, 4060px 2180px, 6400px 6800px, 3600px 6800px)", background: `linear-gradient(160deg, rgba(150,180,255,${0.09 * (1 - dawn)}) 0%, rgba(150,180,255,0) 70%)`, mixBlendMode: "screen" }} />
    </>
  );
};

export const DeskFront: React.FC<{ f: number; dawn: number; screen: number }> = ({ f, dawn, screen }) => {
  const steam = dawn;
  return (
    <>
      <div style={{ ...abs(60, 1900, 340, 660), borderRadius: 54, transform: "rotate(-11deg)", background: `linear-gradient(150deg, ${mix("#202329", "#5C5F66", dawn)}, ${mix("#101216", "#34363B", dawn)})`, boxShadow: "14px 26px 40px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.12)" }}>
        <div style={{ ...abs(30, 30, 130, 130), borderRadius: 34, background: mix("#16181C", "#3E4046", dawn), boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.06)" }} />
      </div>
      <div style={{ ...abs(1330, 2210, 380, 70), borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)", transform: "translateX(40px)" }} />
      <div style={{ ...abs(1360, 1960, 270, 290), borderRadius: "16px 16px 70px 70px", background: `linear-gradient(90deg, ${mix("#26272C", "#F2EBDD", dawn)} 0%, ${mix("#1A1B1F", "#D9CFBF", dawn)} 60%, ${mix("#101114", "#A99E8E", dawn)} 100%)`, boxShadow: `inset 10px 0 20px rgba(${NS.glow},${0.12 * screen * (1 - dawn)})` }} />
      <div style={{ ...abs(1605, 2020, 110, 150), borderRadius: "0 60px 60px 0", border: `24px solid ${mix("#1A1B1F", "#CFC5B5", dawn)}`, borderLeft: "none", boxSizing: "border-box" }} />
      <div style={{ ...abs(1360, 1938, 270, 50), borderRadius: "50%", background: mix("#2E2F35", "#EFE7D9", dawn) }} />
      <div style={{ ...abs(1380, 1946, 230, 36), borderRadius: "50%", background: mix("#0B0A09", "#4A2C1A", dawn) }} />
      {[0, 1, 2].map((k) => {
        const t = (f / 40 + k / 3) % 1;
        return (
          <div
            key={k}
            style={{
              ...abs(1450 + k * 30 + Math.sin(f / 14 + k) * 20, 1900 - t * 300, 40, 150),
              borderRadius: 30,
              background: "rgba(255,248,238,0.55)",
              filter: "blur(16px)",
              opacity: steam * Math.sin(t * Math.PI) * 0.8,
            }}
          />
        );
      })}
    </>
  );
};

export type TileSpec = { cx: number; cy: number; scale: number; phone: boolean; start: number; dim: number; warm: number; seed: string };

export const TILE_W = 2300;
export const TILE_H = 2150;

export const tilesFor = (cam: Cam, home = { x: 900, y: 820 }) => {
  const halfW = 540 / cam.s + TILE_W;
  const halfH = 960 / cam.s + TILE_H;
  const c0 = Math.floor((cam.x - halfW - home.x) / TILE_W);
  const c1 = Math.ceil((cam.x + halfW - home.x) / TILE_W);
  const r0 = Math.floor((cam.y - halfH - home.y) / TILE_H);
  const r1 = Math.ceil((cam.y + halfH - home.y) / TILE_H);
  const out: TileSpec[] = [];
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      if (r === 0 && c === 0) continue;
      const seed = `${c}:${r}`;
      out.push({
        cx: home.x + c * TILE_W + (random(`jx${seed}`) - 0.5) * 260,
        cy: home.y + r * TILE_H + (random(`jy${seed}`) - 0.5) * 220,
        scale: 0.86 + random(`js${seed}`) * 0.2,
        phone: random(`jp${seed}`) < 0.2,
        start: 200 + random(`jt${seed}`) * 180,
        dim: 0.55 + random(`jd${seed}`) * 0.45,
        warm: random(`jw${seed}`),
        seed,
      });
    }
  }
  return out;
};

const TileBar: React.FC<{ text: string; w: number; size: number; rows: number; flipped: boolean; hot: number }> = ({ text, w, size, rows, flipped, hot }) => {
  if (flipped) {
    return (
      <div style={{ width: w }}>
        <div style={{ background: NS.box, borderRadius: 50, padding: "24px 34px", fontFamily: FONT.ui, fontWeight: 600, fontSize: size * 0.55, color: NS.ink, whiteSpace: "nowrap", overflow: "hidden" }}>{text}</div>
        <div style={{ marginTop: 30, background: NS.box, borderRadius: 40, padding: "34px 40px", boxShadow: "0 0 0 6px rgba(226,55,58,0.5)" }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: NS.red }}>Top result</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: size * 1.25, lineHeight: 1.02, letterSpacing: "-0.05em", color: NS.ink, marginTop: 14 }}>
            It's your <span style={{ color: NS.red }}>setup.</span>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: w }}>
      <div style={{ background: NS.box, borderRadius: rows > 0 ? "56px 56px 0 0" : 56, padding: "34px 40px", fontFamily: FONT.ui, fontWeight: 600, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.025em", color: NS.ink, minHeight: size * 1.14 }}>
        {text}
        <span style={{ display: "inline-block", width: size * 0.06, height: size, background: NS.blue, marginLeft: 6, verticalAlign: "-0.12em" }} />
      </div>
      {rows > 0 ? (
        <div style={{ background: NS.box, borderRadius: "0 0 56px 56px", borderTop: `2px solid ${NS.line}`, padding: "6px 0 16px" }}>
          {["go to spam", "get no replies", "stop working"].slice(0, rows).map((t, k) => (
            <div key={t} style={{ padding: "14px 44px", fontFamily: FONT.ui, fontWeight: 760, fontSize: size * 0.85, letterSpacing: "-0.035em", color: k === 0 ? mix(NS.ink, NS.red, hot) : NS.ink, whiteSpace: "nowrap" }}>{t}</div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export const WallTile: React.FC<{ f: number; t: TileSpec; query: string; flipAt: number; home: { x: number; y: number } }> = ({ f, t, query, flipAt, home }) => {
  const dist = Math.hypot((t.cx - home.x) / TILE_W, (t.cy - home.y) / TILE_H);
  const flipped = f >= flipAt + dist * 1.3;
  const typedN = Math.max(0, Math.min(query.length, Math.floor((f - t.start) / 1.7)));
  const text = query.slice(0, typedN);
  const doneAt = t.start + query.length * 1.7;
  const rows = f >= doneAt ? Math.min(3, Math.floor((f - doneAt) / 10) + 1) : 0;
  const tint = t.warm > 0.7 ? "255,214,170" : t.warm < 0.3 ? "160,190,255" : NS.glow;
  const shade = (1 - t.dim) * 0.6;
  if (t.phone) {
    return (
      <div style={{ ...abs(t.cx - 480, t.cy - 900, 960, 1900), transform: `scale(${t.scale})` }}>
        <div style={{ ...abs(-460, -460, 1880, 2820), background: `radial-gradient(ellipse at 50% 45%, rgba(${tint},${0.3 * t.dim}), rgba(0,0,0,0) 60%)` }} />
        <div style={{ ...abs(0, 0, 960, 1900), borderRadius: 130, background: "#1C1E23", boxShadow: "inset 0 0 0 6px #2C2F36" }} />
        <div style={{ ...abs(34, 34, 892, 1832), borderRadius: 100, background: `radial-gradient(ellipse 80% 60% at 50% 30%, rgba(${tint},0.34), #121827 75%)`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 50, top: 260 }}>
            <TileBar text={text} w={792} size={78} rows={rows} flipped={flipped} hot={tween(f, doneAt + 4, doneAt + 14)} />
          </div>
          <div style={{ ...abs(0, 0, 892, 1832), background: "#000", opacity: shade }} />
        </div>
      </div>
    );
  }
  return (
    <div style={{ ...abs(t.cx - 960, t.cy - 880, 1920, 1760), transform: `scale(${t.scale})` }}>
      <div style={{ ...abs(-500, -500, 2920, 2500), background: `radial-gradient(ellipse at 50% 38%, rgba(${tint},${0.3 * t.dim}), rgba(0,0,0,0) 60%)` }} />
      <div style={{ ...abs(0, 0, 1920, 1290), borderRadius: "46px 46px 20px 20px", background: "#24272D" }} />
      <div style={{ ...abs(10, 10, 1900, 1268), borderRadius: "38px 38px 14px 14px", background: "#040506" }} />
      <div style={{ ...abs(60, 60, 1800, 1150), background: `radial-gradient(ellipse 70% 70% at 50% 30%, rgba(${tint},0.34), #121827 75%)`, overflow: "hidden", borderRadius: 8, boxShadow: `0 0 0 10px rgba(${tint},0.18)` }}>
        <div style={{ ...abs(0, 0, 1800, 96), background: "#16181D" }} />
        <div style={{ position: "absolute", left: 420, top: 170 }}>
          <TileBar text={text} w={960} size={92} rows={rows} flipped={flipped} hot={tween(f, doneAt + 4, doneAt + 14)} />
        </div>
        <div style={{ ...abs(0, 0, 1800, 1150), background: "#000", opacity: shade }} />
      </div>
      <div style={{ ...abs(-150, 1310, 2220, 450), clipPath: "polygon(150px 0, 2070px 0, 2220px 450px, 0 450px)", background: "linear-gradient(180deg, #2A2D33, #17181C)" }} />
      <div style={{ ...abs(-150, 1310, 2220, 450), clipPath: "polygon(170px 30px, 2050px 30px, 2160px 400px, 60px 400px)", background: "repeating-linear-gradient(90deg, #101114 0px, #101114 118px, rgba(0,0,0,0) 118px, rgba(0,0,0,0) 132px), repeating-linear-gradient(180deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 64px, #2A2D33 64px, #2A2D33 76px)", opacity: 0.9 }} />
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const SearchCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1168 }) => {
  const line = lines.find((l) => f >= l.from && f < l.to);
  if (!line) return null;
  const p = tween(f, line.from, line.from + 6);
  const out = tween(f, line.to - 5, line.to, EASE.in);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p * (1 - out), transform: `translateY(${(1 - p) * 12}px)` }}>
      <div style={{ maxWidth: 960, padding: "16px 34px 18px", borderRadius: 26, background: "rgba(10,12,16,0.86)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.10), 0 16px 34px rgba(0,0,0,0.45)", fontFamily: FONT.ui, fontWeight: 650, fontSize: 54, lineHeight: 1.15, letterSpacing: "-0.02em", textAlign: "center" }}>
        {line.words.map((w, k) => (
          <span key={k} style={{ color: f >= w.at - 1 ? "#FFFFFF" : "rgba(255,255,255,0.38)" }}>
            {w.text}
            {k < line.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
