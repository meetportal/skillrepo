import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const STUDIO_TOP = "#0D2546";
export const STUDIO_BOTTOM = "#06101F";
export const SEA = "#0F3A5A";
export const LAND = "#3C9A6A";
export const LAND_DARK = "#2B7650";
export const BAR = "#1E5AA8";
export const SUN = "#F6C04A";
export const STORM = "#4A5466";
export const RAIN = "#7CC0FF";
export const FRONT = "#E8573C";
export const GREEN = "#36C77A";
export const AMBER = "#F2B230";
export const WHITE = "#F6F8FB";

export const CONTINENT = "M120 180 C260 90 520 120 640 160 C780 200 900 160 930 300 C960 430 870 520 900 640 C930 760 800 860 640 820 C520 790 420 880 300 840 C160 800 80 700 110 560 C130 460 40 380 70 290 C85 230 100 200 120 180 Z";

export const Studio: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${STUDIO_TOP}, ${STUDIO_BOTTOM})` }}>
    <AbsoluteFill style={{ background: `repeating-linear-gradient(115deg, transparent 0 140px, rgba(120,170,255,0.05) 140px 220px)`, transform: `translateX(${(f * 0.6) % 220}px)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(80% 50% at 50% 45%, rgba(60,120,220,0.22), transparent 70%)" }} />
  </AbsoluteFill>
);

export const TitleBar: React.FC<{ f: number; at: number; text: string; x?: number; y?: number }> = ({ f, at, text, x = 40, y = 236 }) => {
  const k = expoOut(lin(f, at, at + 12));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, height: 92, display: "flex", alignItems: "stretch", clipPath: `inset(0 ${(1 - k) * 100}% 0 0 round 18px)`, borderRadius: 18, overflow: "hidden", boxShadow: "0 14px 30px rgba(0,0,0,0.35)" }}>
      <div style={{ width: 18, background: SUN }} />
      <div style={{ background: BAR, padding: "0 34px", display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 52, color: WHITE, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

export const MapPanel: React.FC<{ f: number; at: number; x?: number; y?: number; w?: number; h?: number; children?: React.ReactNode }> = ({ f, at, x = 40, y = 350, w = 1000, h = 940, children }) => {
  const k = expoOut(lin(f, at, at + 14));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 30, overflow: "hidden", clipPath: "inset(0 round 30px)", background: SEA, opacity: k, transform: `scale(${0.94 + 0.06 * k})`, boxShadow: "0 24px 60px rgba(0,0,0,0.45), inset 0 0 0 4px rgba(255,255,255,0.12)" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.06) 2px, transparent 2px)", backgroundSize: "125px 117px" }} />
      <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 40%, rgba(80,160,220,0.18), transparent 70%)" }} />
      {children}
    </div>
  );
};

export const Land: React.FC<{ d?: string; w?: number; h?: number }> = ({ d = CONTINENT, w = 1000, h = 940 }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={LAND} />
        <stop offset="1" stopColor={LAND_DARK} />
      </linearGradient>
    </defs>
    <path d={d} fill="rgba(0,0,0,0.25)" transform="translate(0 12)" />
    <path d={d} fill="url(#land)" stroke="rgba(255,255,255,0.55)" strokeWidth={5} />
  </svg>
);

export const Pin: React.FC<{ f: number; at: number; x: number; y: number; label: string; side?: "above" | "below"; color?: string; outAt?: number }> = ({ f, at, x, y, label, side = "below", color = WHITE, outAt = 1e9 }) => {
  const s = (f < at ? 0 : backOut(clamp((f - at) / 9))) * (1 - lin(f, outAt, outAt + 8));
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      <div style={{ position: "absolute", left: -14, top: -14, width: 28, height: 28, borderRadius: "50%", background: color, border: "6px solid #0B1E3A", boxSizing: "border-box", transform: `scale(${s})` }} />
      <div style={{ position: "absolute", left: 0, [side === "below" ? "top" : "bottom"]: 26, transform: `translateX(-50%) scale(${s})`, transformOrigin: side === "below" ? "50% 0" : "50% 100%", background: "rgba(8,22,44,0.82)", color, padding: "4px 18px", borderRadius: 12, fontFamily: SANS, fontWeight: 800, fontSize: 44, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

const puffs: [number, number, number][] = [[0.22, 0.62, 0.22], [0.42, 0.42, 0.3], [0.66, 0.5, 0.25], [0.82, 0.66, 0.17], [0.5, 0.7, 0.24]];

export const Cloud: React.FC<{ f: number; x: number; y: number; w: number; dark?: boolean; rain?: number; seed?: string; opacity?: number }> = ({ f, x, y, w, dark = false, rain = 0, seed = "c", opacity = 1 }) => {
  const h = w * 0.62;
  const top = dark ? "#6B7488" : "#FFFFFF";
  const bottom = dark ? STORM : "#D9E3EE";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity }}>
      {rain > 0 && (
        <svg width={w} height={h * 2.2} style={{ position: "absolute", left: 0, top: h * 0.55, overflow: "visible" }}>
          {Array.from({ length: 14 }).map((_, i) => {
            const px = w * (0.18 + 0.64 * random(`${seed}-rx${i}`));
            const sp = 14 + random(`${seed}-rs${i}`) * 8;
            const py = ((f * sp + random(`${seed}-ry${i}`) * 300) % (h * 1.6)) + 10;
            return <line key={i} x1={px} y1={py} x2={px - 10} y2={py + 34} stroke={RAIN} strokeWidth={6} strokeLinecap="round" opacity={rain * (1 - py / (h * 1.7))} />;
          })}
        </svg>
      )}
      <svg width={w} height={h} viewBox="0 0 1 0.62" style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 10px 12px rgba(0,0,0,0.35))" }}>
        <defs>
          <linearGradient id={`cg-${seed}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
        </defs>
        {puffs.map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy * 0.62 + Math.sin(f / 18 + i) * 0.004} r={r * 0.62 * 1.15} fill={`url(#cg-${seed})`} />
        ))}
        <rect x={0.12} y={0.4} width={0.78} height={0.18} rx={0.09} fill={`url(#cg-${seed})`} />
      </svg>
    </div>
  );
};

export const Bolt: React.FC<{ f: number; at: number; x: number; y: number; size?: number }> = ({ f, at, x, y, size = 150 }) => {
  const k = f - at;
  if (k < 0 || k > 14) return null;
  const on = k < 3 || (k > 5 && k < 9);
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 10 15" style={{ position: "absolute", left: x, top: y, opacity: on ? 1 : 0.25, filter: "drop-shadow(0 0 18px rgba(255,230,120,0.9))" }}>
      <path d="M6 0 L1 8 L4.6 8 L3 15 L9 5.6 L5.4 5.6 L7.4 0 Z" fill={SUN} stroke="#fff" strokeWidth={0.4} strokeLinejoin="round" />
    </svg>
  );
};

export const Flash: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = f - at;
  if (k < 0 || k > 10) return null;
  return <AbsoluteFill style={{ background: "#EAF2FF", opacity: (k < 3 ? 0.32 : 0.2 * (1 - k / 10)) * (k > 4 && k < 6 ? 0.2 : 1), pointerEvents: "none" }} />;
};

export type Blob = { x: number; y: number; r: number; heat: number };

const heatColor = (h: number) => (h > 0.7 ? "rgba(232,64,60,0.85)" : h > 0.4 ? "rgba(242,178,48,0.85)" : "rgba(60,200,110,0.8)");

export const Radar: React.FC<{ f: number; blobs: Blob[]; grow: number; heat?: number; opacity?: number }> = ({ f, blobs, grow, heat = 0, opacity = 1 }) => (
  <AbsoluteFill style={{ opacity, mixBlendMode: "screen" }}>
    {blobs.map((b, i) => {
      const r = b.r * grow * (1 + Math.sin(f / 10 + i) * 0.04);
      const h = clamp(b.heat + heat);
      return (
        <div key={i} style={{ position: "absolute", left: b.x - r, top: b.y - r * 0.8, width: r * 2, height: r * 1.6, borderRadius: "50%", background: `radial-gradient(circle, ${heatColor(h)} 0%, ${heatColor(h * 0.6)} 45%, rgba(60,200,110,0.55) 70%, transparent 72%)`, filter: "blur(6px)" }} />
      );
    })}
  </AbsoluteFill>
);

export const SunIcon: React.FC<{ f: number; x: number; y: number; size: number; at: number }> = ({ f, x, y, size, at }) => {
  const s = f < at ? 0 : backOut(clamp((f - at) / 12));
  if (s <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${s})`, overflow: "visible", filter: "drop-shadow(0 0 24px rgba(246,192,74,0.7))" }}>
      <g transform={`rotate(${f * 1.2})`}>
        {Array.from({ length: 10 }).map((_, i) => (
          <rect key={i} x={-0.7} y={-9.6} width={1.4} height={3} rx={0.7} fill={SUN} transform={`rotate(${i * 36})`} />
        ))}
      </g>
      <circle r={5.2} fill={SUN} stroke="#FFE7A6" strokeWidth={0.6} />
    </svg>
  );
};

export const HighMarker: React.FC<{ f: number; at: number; x: number; y: number; outAt?: number; size?: number }> = ({ f, at, x, y, outAt = 1e9, size = 96 }) => {
  const s = (f < at ? 0 : backOut(clamp((f - at) / 9))) * (1 - lin(f, outAt, outAt + 8));
  if (s <= 0) return null;
  return <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: BAR, border: `6px solid ${WHITE}`, boxSizing: "border-box", transform: `scale(${s})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: size * 0.56, color: WHITE }}>H</div>;
};

export const Front: React.FC<{ f: number; at: number; dur?: number; h?: number; w?: number; color?: string }> = ({ f, at, dur = 24, h = 940, w = 1000, color = FRONT }) => {
  const p = inOut(lin(f, at, at + dur));
  if (p <= 0 || p >= 1) return null;
  const fx = -120 + p * (w + 240);
  const pts = Array.from({ length: 13 }).map((_, i) => {
    const y = (i / 12) * h;
    return [fx + Math.sin(i * 0.9) * 40, y] as const;
  });
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={color} strokeWidth={12} strokeLinejoin="round" />
      {pts.slice(1, -1).map(([x, y], i) => (
        <path key={i} d={`M${x + 4},${y - 26} A26 26 0 0 1 ${x + 4},${y + 26} Z`} fill={color} />
      ))}
    </svg>
  );
};

export type WxIcon = "storm" | "rain" | "sun" | "empty";

export const Icon: React.FC<{ kind: WxIcon; size: number; f: number }> = ({ kind, size, f }) => {
  if (kind === "empty") return <div style={{ width: size, height: size * 0.7, border: "5px dashed rgba(255,255,255,0.3)", borderRadius: 24 }} />;
  if (kind === "sun")
    return (
      <div style={{ position: "relative", width: size, height: size * 0.7 }}>
        <SunIcon f={f} x={size / 2} y={size * 0.35} size={size * 0.8} at={-100} />
      </div>
    );
  return (
    <div style={{ position: "relative", width: size, height: size * 0.7 }}>
      <Cloud f={f} x={0} y={-size * 0.05} w={size} dark rain={kind === "rain" ? 1 : 0} seed={`icon-${kind}`} />
      {kind === "storm" && (
        <svg width={size * 0.3} height={size * 0.45} viewBox="0 0 10 15" style={{ position: "absolute", left: size * 0.38, top: size * 0.32 }}>
          <path d="M6 0 L1 8 L4.6 8 L3 15 L9 5.6 L5.4 5.6 L7.4 0 Z" fill={SUN} />
        </svg>
      )}
    </div>
  );
};

export type Day = { label: string; steps: { at: number; icon: WxIcon; word: string; color?: string }[] };

export const ForecastStrip: React.FC<{ f: number; at: number; days: Day[]; y?: number; outAt?: number; backAt?: number }> = ({ f, at, days, y = 1330, outAt = 1e9, backAt = 1e9 }) => {
  const k = expoOut(lin(f, at, at + 12)) * (1 - expoOut(lin(f, outAt, outAt + 10)) + expoOut(lin(f, backAt, backAt + 12)));
  if (k <= 0) return null;
  const cw = (1000 - 2 * 20) / days.length;
  return (
    <div style={{ position: "absolute", left: 40, top: y, width: 1000, height: 300, display: "flex", gap: 20, opacity: clamp(k), transform: `translateY(${(1 - clamp(k)) * 80}px)` }}>
      {days.map((d, i) => {
        const idx = d.steps.findLastIndex((s) => f >= s.at);
        const cur = d.steps[idx];
        const squash = cur ? backOut(lin(f, cur.at, cur.at + 9)) : 1;
        return (
          <div key={d.label} style={{ width: cw, height: 300, borderRadius: 26, background: "linear-gradient(180deg, rgba(30,90,168,0.92), rgba(12,40,84,0.95))", boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.14), 0 16px 30px rgba(0,0,0,0.35)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 18, boxSizing: "border-box" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: SUN, letterSpacing: "0.06em" }}>{d.label}</div>
            <div style={{ transform: `scaleY(${Math.max(0.05, squash)})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginTop: 10 }}>
              <Icon kind={cur?.icon ?? "empty"} size={150} f={f} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: cur?.color ?? WHITE, minHeight: 60 }}>{cur?.word ?? ""}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Advisory: React.FC<{ f: number; at: number; title: string; items: { at: number; text: string }[]; y?: number; outAt?: number }> = ({ f, at, title, items, y = 1330, outAt = 1e9 }) => {
  const k = expoOut(lin(f, at, at + 12)) * (1 - expoOut(lin(f, outAt, outAt + 10)));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 40, top: y, width: 1000, height: 300, borderRadius: 26, background: "rgba(8,22,44,0.94)", boxShadow: `inset 0 0 0 4px ${GREEN}, 0 16px 30px rgba(0,0,0,0.4)`, opacity: k, transform: `translateY(${(1 - k) * 80}px)`, padding: "22px 40px", boxSizing: "border-box" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: GREEN, letterSpacing: "0.1em" }}>{title}</div>
      {items.map((it, i) => {
        const r = expoOut(lin(f, it.at - 2, it.at + 8));
        return (
          <div key={it.text} style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 6, opacity: r, transform: `translateX(${(1 - r) * 30}px)` }}>
            <svg width={44} height={44} viewBox="0 0 10 10">
              <circle cx={5} cy={5} r={5} fill={GREEN} />
              <path d="M2.6 5.2 L4.4 7 L7.6 3.4" stroke="#fff" strokeWidth={1.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, lineHeight: 1.15, color: WHITE, whiteSpace: "nowrap" }}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};
