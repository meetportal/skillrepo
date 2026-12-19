import type { ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, SANS, SERIF } from "../../lib/brand";
import { ICONS } from "../../lib/icons";
import { clamp, drift, expoOut, inOut, mix, pop, ramp, snap } from "../motion";

export const INK = "#141828";
export const SOFT = "#5A6478";

export const LightBackdrop: React.FC<{ warmth: number }> = ({ warmth }) => {
  const f = useCurrentFrame();
  const orb = (x: number, y: number, r: number, c: string, o: number, seed: number) => (
    <div style={{ position: "absolute", left: x + drift(f, seed, 60) - r, top: y + drift(f, seed + 3, 50) - r, width: r * 2, height: r * 2, borderRadius: "50%", background: c, opacity: o, filter: "blur(120px)" }} />
  );
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #F7F5F1 0%, #EEF1F7 100%)", overflow: "hidden" }}>
      {orb(180, 420, 420, C.creamGlowBlue, 0.9, 1)}
      {orb(940, 1250, 460, C.creamGlowPeach, 0.6 + warmth * 0.35, 2)}
      {orb(820, 260, 300, "#DCE8FF", 0.7, 3)}
      {orb(160, 1650, 360, "#E3F3EC", 0.55, 4)}
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(20,24,40,0.07) 2px, transparent 2.5px)", backgroundSize: "44px 44px", backgroundPosition: `0px ${-f * 0.3}px`, maskImage: "radial-gradient(ellipse 80% 65% at 50% 55%, black 20%, transparent 80%)" }} />
    </AbsoluteFill>
  );
};

export type HWord = { text: string; at: number; accent?: string; serif?: boolean };
export type HBlock = { lines: HWord[][]; out: number };

let probe: CanvasRenderingContext2D | null = null;
const lineScale = (line: HWord[]) => {
  probe = probe ?? document.createElement("canvas").getContext("2d");
  if (!probe) return 1;
  let total = 0;
  line.forEach((w) => {
    const serif = w.serif ?? Boolean(w.accent);
    const size = serif ? 104 : 96;
    probe!.font = serif ? `italic 700 ${size}px Lora` : `700 ${size}px Poppins`;
    total += probe!.measureText(w.text).width * (serif ? 1 : 0.965) + size * 0.24;
  });
  return Math.min(1, 880 / total);
};

export const Headline: React.FC<{ block: HBlock; top?: number }> = ({ block, top = 250 }) => {
  const f = useCurrentFrame();
  const first = block.lines[0]?.[0]?.at ?? 0;
  if (f < first - 3 || f > block.out + 10) return null;
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center" }}>
      {block.lines.map((line, li) => {
        const k = lineScale(line);
        return (
        <div key={li} style={{ height: 112, whiteSpace: "nowrap" }}>
          {line.map((w, wi) => {
            const lineAt = line[0]?.at ?? w.at;
            const p = expoOut(clamp((f - lineAt - wi * 2 + 3) / 14));
            const o = clamp((f - block.out) / 5);
            const serif = w.serif ?? Boolean(w.accent);
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  margin: "0 0.12em",
                  fontFamily: serif ? SERIF : SANS,
                  fontStyle: serif ? "italic" : "normal",
                  fontWeight: serif ? 700 : 700,
                  fontSize: (serif ? 104 : 96) * k,
                  letterSpacing: serif ? "-0.01em" : "-0.035em",
                  lineHeight: "112px",
                  color: w.accent ?? INK,
                  opacity: p * (1 - o),
                  transform: `translateY(${(1 - p) * 46 - o * 40}px)`,
                  filter: p < 1 || o > 0 ? `blur(${(1 - p) * 14 + o * 10}px)` : undefined,
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
        );
      })}
    </div>
  );
};

export const Icon: React.FC<{ name: keyof typeof ICONS; size: number; color: string; stroke?: number; draw?: number }> = ({ name, size, color, stroke = 2.2, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[name].map((d, i) => (
      <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(draw)} />
    ))}
  </svg>
);

export const Glass: React.FC<{ children: ReactNode; style?: React.CSSProperties; radius?: number }> = ({ children, style, radius = 48 }) => (
  <div
    style={{
      position: "absolute",
      borderRadius: radius,
      background: "linear-gradient(160deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.58) 100%)",
      backdropFilter: "blur(28px) saturate(1.6)",
      border: "2px solid rgba(255,255,255,0.95)",
      boxShadow: "0 40px 90px rgba(40,56,100,0.16), 0 8px 22px rgba(40,56,100,0.08), inset 0 2px 0 rgba(255,255,255,0.9)",
      ...style,
    }}
  >
    {children}
  </div>
);

export type Seg = { id: string; from: number; h: number; kicker: string; kickerColor?: string; content: ReactNode };

export const MorphGlass: React.FC<{ segs: Seg[]; top: number; hidden: (f: number) => number; push: (f: number) => number }> = ({ segs, top, hidden, push }) => {
  const f = useCurrentFrame();
  const idx = Math.max(0, segs.findLastIndex((s) => f >= s.from));
  const cur = segs[idx]!;
  const prev = segs[idx - 1];
  const hp = prev ? inOut(clamp((f - cur.from) / 12)) : 1;
  const h = prev ? mix(prev.h, cur.h, hp) : cur.h;
  const hide = hidden(f);
  const sameContent = prev && prev.id === cur.id;
  const inP = prev && !sameContent ? expoOut(clamp((f - cur.from - 3) / 10)) : 1;
  const outP = prev && !sameContent ? clamp((f - cur.from) / 4) : 1;
  const kickOut = prev ? clamp((f - cur.from) / 4) : 1;
  const kickP = prev ? clamp((f - cur.from - 4) / 6) : 1;
  const s = (1 - hide * 0.75) * (1 + push(f));
  return (
    <div style={{ position: "absolute", left: 90, top, width: 900, height: h, transform: `translateY(${drift(f, 4, 6)}px) scale(${s})`, transformOrigin: "50% 40%", opacity: 1 - clamp(hide * 1.4) }}>
      <Glass style={{ inset: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 56, top: 44, fontFamily: SANS, fontWeight: 600, fontSize: 36, letterSpacing: "0.16em", color: cur.kickerColor ?? SOFT }}>
          {prev && kickOut < 1 ? <span style={{ position: "absolute", opacity: 1 - kickOut, color: prev.kickerColor ?? SOFT, whiteSpace: "nowrap" }}>{prev.kicker}</span> : null}
          <span style={{ opacity: kickP, whiteSpace: "nowrap" }}>{cur.kicker}</span>
        </div>
        {prev && !sameContent && outP < 1 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - outP, transform: `translateY(${-outP * 70}px)` }}>{prev.content}</div> : null}
        <div style={{ position: "absolute", inset: 0, opacity: inP, transform: `translateY(${(1 - inP) * 80}px)` }}>{cur.content}</div>
      </Glass>
    </div>
  );
};

export type Way = { f: number; x: number; y: number; click?: boolean };

export const cursorAt = (f: number, ways: Way[]) => {
  const first = ways[0]!;
  if (f <= first.f) return { x: first.x, y: first.y };
  for (let i = 0; i < ways.length - 1; i++) {
    const a = ways[i]!;
    const b = ways[i + 1]!;
    if (f >= a.f && f <= b.f) {
      const e = inOut(clamp((f - a.f) / Math.max(1, b.f - a.f)));
      const bow = Math.sin(Math.PI * e) * Math.min(90, Math.hypot(b.x - a.x, b.y - a.y) * 0.18);
      const nx = -(b.y - a.y);
      const ny = b.x - a.x;
      const nl = Math.hypot(nx, ny) || 1;
      return { x: mix(a.x, b.x, e) + (nx / nl) * bow, y: mix(a.y, b.y, e) + (ny / nl) * bow };
    }
  }
  const last = ways[ways.length - 1]!;
  return { x: last.x, y: last.y };
};

export const Cursor: React.FC<{ ways: Way[]; show: (f: number) => number }> = ({ ways, show }) => {
  const f = useCurrentFrame();
  const o = show(f);
  if (o <= 0) return null;
  const { x, y } = cursorAt(f, ways);
  const clicks = ways.filter((w) => w.click);
  const press = clicks.reduce((acc, c) => {
    const k = f - c.f;
    return k >= -2 && k <= 6 ? Math.min(acc, 1 - 0.16 * Math.sin((clamp((k + 2) / 8)) * Math.PI)) : acc;
  }, 1);
  return (
    <>
      {clicks.map((c, i) => {
        const k = (f - c.f) / 16;
        if (k < 0 || k > 1) return null;
        const r = 20 + expoOut(k) * 70;
        return <div key={i} style={{ position: "absolute", left: c.x - r, top: c.y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `4px solid ${C.brandBlue}`, opacity: (1 - k) * 0.55 * o }} />;
      })}
      <div style={{ position: "absolute", left: x - 4, top: y - 4, transform: `scale(${press})`, transformOrigin: "4px 4px", opacity: o, filter: "drop-shadow(0 8px 14px rgba(20,24,40,0.3))" }}>
        <svg width="62" height="74" viewBox="0 0 31 37">
          <path d="M2 2 L2 29 L9 22.5 L13.6 33.5 L18.2 31.6 L13.7 20.9 L23 20.9 Z" fill="#141828" stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

export const Bar: React.FC<{ w: number; h?: number; color?: string; grow?: number; style?: React.CSSProperties }> = ({ w, h = 22, color = "rgba(20,24,40,0.10)", grow = 1, style }) => (
  <div style={{ width: w * clamp(grow), height: h, borderRadius: h / 2, background: color, ...style }} />
);

export const Status: React.FC<{ ok: number; bad: number; pending?: boolean }> = ({ ok, bad, pending }) => {
  if (pending && ok <= 0) return <div style={{ width: 76, height: 76, borderRadius: 38, border: "4px dashed rgba(40,112,188,0.45)" }} />;
  const b = pop(bad);
  const g = pop(ok);
  const showOk = ok > 0;
  const s = showOk ? g : b;
  const color = showOk ? C.success : C.danger;
  return (
    <div style={{ width: 76, height: 76, borderRadius: 38, background: showOk ? "rgba(48,200,152,0.16)" : "rgba(240,84,104,0.14)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${clamp(s, 0, 1.4)})`, opacity: bad > 0 || showOk ? 1 : 0 }}>
      <Icon name={showOk ? "check" : "x"} size={42} color={color} stroke={3} draw={showOk ? clamp(ok / 10) : clamp(bad / 8)} />
    </div>
  );
};

export const Row: React.FC<{ icon: keyof typeof ICONS; label: string; children?: ReactNode; ok: number; bad: number; lit?: number; pending?: boolean }> = ({ icon, label, children, ok, bad, lit = 0, pending }) => (
  <div style={{ display: "flex", alignItems: "center", height: 120, padding: "0 28px", borderRadius: 32, background: `rgba(255,255,255,${0.35 + lit * 0.5})`, boxShadow: lit > 0 ? `0 10px 30px rgba(40,56,100,${0.1 * lit})` : undefined, marginBottom: 16, transform: `scale(${1 + lit * 0.015})` }}>
    <div style={{ width: 72, height: 72, borderRadius: 22, background: "rgba(40,112,188,0.10)", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 24 }}>
      <Icon name={icon} size={40} color={C.brandBlue} />
    </div>
    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 50, color: INK, flex: "0 0 auto", marginRight: 20 }}>{label}</div>
    <div style={{ flex: "1 1 0", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12, marginRight: 18 }}>{children}</div>
    <Status ok={ok} bad={bad} pending={pending} />
  </div>
);

export const Toggle: React.FC<{ on: number }> = ({ on }) => {
  const k = snap(on);
  const v = on > 0 ? clamp(k, 0, 1.08) : 0;
  return (
    <div style={{ width: 132, height: 76, borderRadius: 38, background: on > 0 ? `rgba(48,200,152,${0.3 + 0.7 * clamp(v)})` : "rgba(20,24,40,0.14)", position: "relative", boxShadow: "inset 0 2px 6px rgba(20,24,40,0.12)" }}>
      <div style={{ position: "absolute", top: 6, left: 6 + v * 56, width: 64, height: 64, borderRadius: 32, background: "#FFFFFF", boxShadow: "0 4px 12px rgba(20,24,40,0.22)", transform: `scaleX(${1 + Math.sin(clamp(on / 8) * Math.PI) * 0.18})` }} />
    </div>
  );
};

export const Pill: React.FC<{ text?: string; icon?: keyof typeof ICONS; tone: string; s?: number; style?: React.CSSProperties }> = ({ text, icon, tone, s = 1, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, height: 60, padding: text ? "0 22px" : "0 16px", borderRadius: 30, background: `${tone}22`, border: `2px solid ${tone}55`, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: tone, transform: `scale(${s})`, opacity: clamp(s * 1.5), ...style }}>
    {icon ? <Icon name={icon} size={32} color={tone} stroke={2.6} /> : null}
    {text}
  </div>
);

export const Shine: React.FC<{ at: number; w: number; h: number; r?: number }> = ({ at, w, h, r = 30 }) => {
  const f = useCurrentFrame();
  const x = ramp(f, at, at + 20) * (w + 300) - 200;
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -h, left: x, width: 120, height: h * 3, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", transform: "rotate(18deg)" }} />
    </div>
  );
};

export const Sparkles: React.FC<{ at: number; x: number; y: number; color: string }> = ({ at, x, y, color }) => {
  const f = useCurrentFrame();
  const k = (f - at) / 18;
  if (k < 0 || k > 1) return null;
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + random(`sp${at}${i}`);
        const d = expoOut(k) * (110 + random(`sd${at}${i}`) * 90);
        const s = (1 - k) * (14 + random(`sz${at}${i}`) * 12);
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * d - s / 2, top: y + Math.sin(a) * d - s / 2, width: s, height: s, borderRadius: "50%", background: color }} />;
      })}
    </>
  );
};
