import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const WS = {
  ink: "#17121D",
  cream: "#FFF5E6",
  paper: "#FFFBF4",
  tangerine: "#F2682A",
  magenta: "#D93C74",
  violet: "#5A3DCB",
  burgundy: "#651434",
  red: "#D9382F",
  wine: "#9E2129",
  night: "#2A1C33",
  teal: "#0F4D49",
  cobalt: "#2C49C9",
  orange: "#D9612B",
  sky: "#5AB5E3",
  forest: "#0E4834",
  green: "#1E9A5F",
  coral: "#EE7859",
  brand: "#2870BC",
  mint: "#7EE0AE",
  sun: "#FFD04A",
  pink: "#FF9EC4",
  gold: "#F2C230",
  silver: "#C9CED8",
  bronze: "#D58A4C",
  skin: "#E7B18D",
  skinDeep: "#C98D6A",
};

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const shade = (hex: string, k: number) => {
  const n = Number.parseInt(hex.slice(1), 16);
  const t = k < 0 ? 0 : 255;
  const a = Math.abs(k);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (t - v) * a));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const drop = (d = 1) => `${10 * d}px ${16 * d}px ${30 * d}px rgba(10,6,20,${0.2 + 0.06 * d}), ${2 * d}px ${3 * d}px ${6 * d}px rgba(10,6,20,0.14)`;

export type Pattern = "rings" | "stripes" | "dots" | "rays" | "none";

export const Field: React.FC<{ f: number; color: string; pattern?: Pattern; tone?: number; ox?: number; oy?: number }> = ({ f, color, pattern = "none", tone = -0.1, ox = 900, oy = 1500 }) => {
  const ink = shade(color, tone);
  let art: ReactNode = null;
  if (pattern === "rings") {
    const step = 150;
    const off = (f * 0.7) % step;
    art = Array.from({ length: 16 }, (_, k) => <circle key={k} cx={ox} cy={oy} r={60 + k * step + off} fill="none" stroke={ink} strokeWidth={56} />);
  } else if (pattern === "stripes") {
    const off = (f * 0.8) % 200;
    art = (
      <g transform={`rotate(-24 540 960) translate(${off} 0)`}>
        {Array.from({ length: 24 }, (_, k) => (
          <rect key={k} x={-1400 + k * 200} y={-800} width={96} height={3600} fill={ink} />
        ))}
      </g>
    );
  } else if (pattern === "dots") {
    const off = (f * 0.5) % 120;
    art = Array.from({ length: 18 * 12 }, (_, k) => {
      const c = k % 12;
      const r = Math.floor(k / 12);
      return <circle key={k} cx={c * 120 - 60 + off * 0.5} cy={r * 120 - 60 + off} r={20} fill={ink} />;
    });
  } else if (pattern === "rays") {
    const rot = f * 0.12;
    art = (
      <g transform={`rotate(${rot} ${ox} ${oy})`}>
        {Array.from({ length: 18 }, (_, k) => {
          const a0 = (k / 18) * Math.PI * 2;
          const a1 = a0 + Math.PI / 18;
          const R = 3200;
          return <path key={k} d={`M ${ox} ${oy} L ${ox + Math.cos(a0) * R} ${oy + Math.sin(a0) * R} L ${ox + Math.cos(a1) * R} ${oy + Math.sin(a1) * R} Z`} fill={ink} />;
        })}
      </g>
    );
  }
  return (
    <AbsoluteFill style={{ background: color }}>
      {art ? (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          {art}
        </svg>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 62% at 10% 4%, rgba(255,255,255,0.2), rgba(255,255,255,0) 62%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 96% 100%, rgba(8,4,16,0.26), rgba(8,4,16,0) 66%)" }} />
    </AbsoluteFill>
  );
};

export const StatusBar: React.FC<{ fg?: string }> = ({ fg = WS.cream }) => (
  <svg width={1080} height={60} viewBox="0 0 1080 60" style={{ position: "absolute", left: 0, top: 6 }}>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={60 + i * 16} y={40 - i * 7 - 8} width={10} height={i * 7 + 8} rx={2} fill={fg} />
    ))}
    <path d="M 150 30 Q 166 16 182 30 M 156 36 Q 166 27 176 36" fill="none" stroke={fg} strokeWidth={4} strokeLinecap="round" />
    <circle cx={166} cy={41} r={3.5} fill={fg} />
    <rect x={952} y={20} width={56} height={26} rx={7} fill="none" stroke={fg} strokeWidth={3.5} />
    <rect x={957} y={25} width={40} height={16} rx={3} fill={fg} />
    <rect x={1010} y={28} width={4} height={10} rx={2} fill={fg} />
  </svg>
);

export const Progress: React.FC<{ n: number; i: number; p: number; fg?: string; grow?: number[] }> = ({ n, i, p, fg = WS.cream, grow }) => {
  const gap = 10;
  const x0 = 28;
  const wAll = 1080 - x0 * 2;
  const sw = (wAll - gap * (n - 1)) / n;
  return (
    <div style={abs(0, 66, 1080, 12)}>
      {Array.from({ length: n }, (_, k) => {
        const g = grow ? grow[k] ?? 1 : 1;
        const fill = k < i ? 1 : k === i ? Math.max(0, Math.min(1, p)) : 0;
        return (
          <div key={k} style={abs(x0 + k * (sw + gap), 0, sw, 10, { borderRadius: 6, background: "rgba(255,255,255,0.34)", overflow: "hidden", transform: `scaleX(${g})`, transformOrigin: "0 50%", opacity: g > 0 ? 1 : 0 })}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: fg, borderRadius: 6 }} />
          </div>
        );
      })}
    </div>
  );
};

export const StoryHeader: React.FC<{ title: string; sub: string; initials?: string; fg?: string; badge?: string }> = ({ title, sub, initials = "S", fg = WS.cream, badge = WS.ink }) => (
  <div style={abs(40, 104, 1000, 96, { display: "flex", alignItems: "center", gap: 22 })}>
    <div style={{ width: 88, height: 88, borderRadius: 44, background: fg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 0 0 5px rgba(255,255,255,0.4)" }}>
      <span style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 48, color: badge, letterSpacing: "-0.04em", marginTop: -2 }}>{initials}</span>
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 42, color: fg, letterSpacing: "-0.015em", lineHeight: 1.1 }}>{title}</div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 36, color: fg, opacity: 0.86, lineHeight: 1.15 }}>{sub}</div>
    </div>
    <svg width={110} height={60} viewBox="0 0 110 60">
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={10 + k * 16} cy={30} r={5.5} fill={fg} />
      ))}
      <path d="M 74 14 L 104 44 M 104 14 L 74 44" stroke={fg} strokeWidth={6} strokeLinecap="round" />
    </svg>
  </div>
);

export type Wd = { text: string; at: number; accent?: boolean; color?: string; size?: number };

export const Words: React.FC<{ f: number; lines: Wd[][]; x?: number; y?: number; width?: number; size?: number; color?: string; accentColor?: string; weight?: number; lh?: number; align?: "left" | "center" }> = ({ f, lines, x = 70, y = 290, width = 940, size = 130, color = WS.cream, accentColor, weight = 720, lh = 1.0, align = "left" }) => (
  <div style={{ position: "absolute", left: x, top: y, width, textAlign: align }}>
    {lines.map((line, li) => {
      const ls = Math.max(...line.map((w) => w.size ?? size));
      return (
        <div key={li} style={{ lineHeight: lh, height: ls * lh, whiteSpace: "nowrap" }}>
          {line.map((w, k) => {
            const s = w.size ?? size;
            const p = f < w.at - 3 ? 0 : settle(f, w.at - 3);
            return (
              <span key={k} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", padding: `${s * 0.08}px ${s * 0.04}px ${s * 0.22}px`, margin: `${-s * 0.08}px ${k < line.length - 1 ? s * 0.22 : 0}px ${-s * 0.22}px ${-s * 0.04}px` }}>
                <span
                  style={{
                    display: "inline-block",
                    transform: `translateY(${(1 - p) * 118}%)`,
                    fontFamily: w.accent ? FONT.serif : FONT.display,
                    fontStyle: w.accent ? "italic" : "normal",
                    fontWeight: w.accent ? 400 : weight,
                    fontSize: w.accent ? s * 1.08 : s,
                    letterSpacing: w.accent ? "-0.015em" : "-0.048em",
                    color: w.color ?? (w.accent ? accentColor ?? color : color),
                  }}
                >
                  {w.text}
                </span>
              </span>
            );
          })}
        </div>
      );
    })}
  </div>
);

export const Tap: React.FC<{ f: number; at: number; x?: number; y?: number }> = ({ f, at, x = 930, y = 1040 }) => {
  if (f < at || f > at + 16) return null;
  const t = tween(f, at, at + 16, EASE.out);
  const r = 40 + 130 * t;
  return <div style={abs(x - r, y - r, r * 2, r * 2, { borderRadius: "50%", background: `rgba(255,255,255,${0.32 * (1 - t)})`, pointerEvents: "none" })} />;
};

export const Thumb: React.FC<{ x: number; y: number; p: number; press?: number; rot?: number }> = ({ x, y, p, press = 0, rot = -26 }) => {
  if (p <= 0) return null;
  const dx = (1 - p) * 520;
  const dy = (1 - p) * 700;
  return (
    <div style={{ position: "absolute", left: x - 130 + dx, top: y - 14 + dy, width: 260, height: 900, transform: `rotate(${rot}deg) scale(${1 - press * 0.05})`, transformOrigin: "130px 14px", filter: "drop-shadow(14px 22px 26px rgba(10,6,20,0.35))" }}>
      <svg width={260} height={900} viewBox="0 0 260 900">
        <defs>
          <linearGradient id="wsThumb" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={WS.skinDeep} />
            <stop offset="0.35" stopColor={WS.skin} />
            <stop offset="0.8" stopColor="#F0C3A3" />
            <stop offset="1" stopColor={WS.skinDeep} />
          </linearGradient>
        </defs>
        <path d="M 40 120 Q 40 14 130 14 Q 220 14 220 120 L 236 900 L 24 900 Z" fill="url(#wsThumb)" />
        <path d="M 72 70 Q 74 36 130 36 Q 186 36 188 70 L 184 168 Q 130 186 76 168 Z" fill="#F8DCCB" stroke="#D99B80" strokeWidth={4} />
        <path d="M 84 80 Q 100 56 130 54" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={7} strokeLinecap="round" />
        <path d="M 70 300 Q 130 318 196 300" fill="none" stroke={WS.skinDeep} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      </svg>
    </div>
  );
};

export const Envelope: React.FC<{ w: number; h?: number; body?: string; edge?: string; label?: string; labelSize?: number; labelColor?: string; stamp?: string; shadow?: boolean }> = ({ w, h = w * 0.6, body = WS.paper, edge = "rgba(23,18,29,0.75)", label, labelSize, labelColor = WS.ink, stamp, shadow = true }) => {
  const sw = Math.max(2, w * 0.011);
  const ls = labelSize ?? w * 0.075;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible", display: "block" }}>
      {shadow ? <rect x={w * 0.025} y={h * 0.06} width={w} height={h} rx={w * 0.035} fill="rgba(10,6,20,0.26)" /> : null}
      <rect x={0} y={0} width={w} height={h} rx={w * 0.035} fill={body} stroke={edge} strokeWidth={sw} />
      <path d={`M ${sw} ${h - sw} L ${w * 0.4} ${h * 0.5} M ${w - sw} ${h - sw} L ${w * 0.6} ${h * 0.5}`} stroke={edge} strokeWidth={sw * 0.7} fill="none" opacity={0.5} />
      <path d={`M ${sw} ${sw * 1.5} L ${w / 2} ${h * 0.56} L ${w - sw} ${sw * 1.5}`} stroke={edge} strokeWidth={sw} fill="none" strokeLinejoin="round" />
      {stamp ? <rect x={w * 0.8} y={h * 0.1} width={w * 0.12} height={w * 0.12 * 1.15} rx={w * 0.01} fill={stamp} /> : null}
      {label ? (
        <text x={w * 0.06} y={h * 0.88} fontFamily={FONT.ui} fontWeight={720} fontSize={ls} fill={labelColor} letterSpacing="-0.01em">
          {label}
        </text>
      ) : null}
    </svg>
  );
};

export const EnvelopeTower: React.FC<{ f: number; cx: number; bottom: number; w: number; count: number; step: number; lean?: number; label: string; body?: string; stamp?: string; falling?: number }> = ({ f, cx, bottom, w, count, step, lean = 1, label, body = WS.paper, stamp = WS.red, falling = 3 }) => {
  const h = w * 0.58;
  const wob = Math.sin(f / 11) * 0.8 + Math.sin(f / 4.3) * 0.25;
  const items = Array.from({ length: count }, (_, i) => {
    const k = i / (count - 1);
    const x = cx - w / 2 + Math.sin(i * 1.9) * 34 + lean * k * k * 70 + wob * k * 14;
    const y = bottom - h - i * step;
    const rot = Math.sin(i * 2.6) * 2.6 + lean * k * 4 + wob * k * 1.6;
    return { x, y, rot, i };
  });
  const top = items[items.length - 1]!;
  return (
    <>
      {items.map(({ x, y, rot, i }) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }}>
          <Envelope w={w} h={h} body={i % 2 ? body : shade(body.startsWith("#") ? body : "#FFFBF4", -0.04)} stamp={stamp} label={i === count - 1 ? label : undefined} labelSize={w * 0.088} />
        </div>
      ))}
      {Array.from({ length: falling }, (_, j) => {
        const period = 46;
        const t = ((f + j * (period / falling)) % period) / period;
        const sx = top.x + w * (0.55 + j * 0.12);
        const x = sx + t * 520;
        const y = top.y - 30 + t * t * 900;
        const r = top.rot + t * (140 + j * 40);
        const o = Math.min(1, t * 6, (1 - t) * 4);
        return (
          <div key={`f${j}`} style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)`, opacity: o }}>
            <Envelope w={w * 0.42} body={body} stamp={stamp} />
          </div>
        );
      })}
    </>
  );
};

export const EnvelopeGrid: React.FC<{ f: number; x: number; y: number; cols: number; rows: number; cw: number; ch: number; at: number; rate: number; scroll?: number; body?: string; stamp?: string }> = ({ f, x, y, cols, rows, cw, ch, at, rate, scroll = 0, body = WS.paper, stamp }) => {
  const iw = cw * 0.84;
  const cells: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      const t0 = at + k / rate + (random(`g${k}`) - 0.5) * 3;
      if (f < t0) continue;
      const p = Math.min(1.08, snap(f, t0));
      const ry = y + r * ch - scroll;
      if (ry < y - ch || ry > 1940) continue;
      cells.push(
        <div key={k} style={{ position: "absolute", left: x + c * cw + (cw - iw) / 2, top: ry, transform: `scale(${p}) rotate(${(random(`gr${k}`) - 0.5) * 10}deg)` }}>
          <Envelope w={iw} body={body} stamp={stamp} />
        </div>,
      );
    }
  }
  return <>{cells}</>;
};

export const Donut: React.FC<{ cx: number; cy: number; r: number; stroke: number; segs: { color: string; from: number; to: number }[]; track?: string; gap?: number; children?: ReactNode }> = ({ cx, cy, r, stroke, segs, track, gap = 0, children }) => {
  const C = 2 * Math.PI * r;
  const size = (r + stroke) * 2;
  return (
    <div style={abs(cx - size / 2, cy - size / 2, size, size)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={size / 2 + 12} cy={size / 2 + 20} r={r} fill="none" stroke="rgba(10,6,20,0.22)" strokeWidth={stroke} />
        {track ? <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} /> : null}
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {segs.map((s, i) => {
            const len = Math.max(0, (s.to - s.from) * C - gap);
            if (len <= 0.5) return null;
            return <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={stroke} strokeDasharray={`${len} ${C}`} strokeDashoffset={-(s.from * C + gap / 2)} />;
          })}
        </g>
        <circle cx={size / 2} cy={size / 2} r={r - stroke / 2} fill="rgba(10,6,20,0.12)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};

export const LegendRow: React.FC<{ color: string; label: string; value?: string; p: number; fg?: string; size?: number; outline?: boolean; w?: number }> = ({ color, label, value, p, fg = WS.cream, size = 48, outline = false, w = 940 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 26, width: w, height: size * 1.7, opacity: p > 0 ? 1 : 0, transform: `translateX(${(1 - p) * -60}px)` }}>
    <div style={{ width: size * 1.05, height: size * 1.05, borderRadius: size * 0.26, background: outline ? "transparent" : color, border: outline ? `5px dashed ${fg}` : "none", boxShadow: outline ? "none" : drop(0.4), flexShrink: 0 }} />
    <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 720, fontSize: size, color: fg, letterSpacing: "-0.02em" }}>{label}</div>
    {value ? <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: size, color: fg, letterSpacing: "-0.035em" }}>{value}</div> : null}
  </div>
);

export const MysteryCard: React.FC<{ f: number; cx: number; cy: number; w: number; h: number; back: string; face: string; label: string; shake?: number; flip?: number; scale?: number; fg?: string }> = ({ f, cx, cy, w, h, back, face, label, shake = 0, flip = 0, scale = 1, fg = WS.cream }) => {
  const rot = Math.sin(f * 1.7) * shake * 2.2 + Math.sin(f * 0.9) * shake;
  const sx = Math.max(0.002, Math.abs(Math.cos(flip * Math.PI)));
  const showFace = flip >= 0.5;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${scale}) rotate(${rot * (showFace ? 0 : 1)}deg)` }}>
      <div style={{ position: "absolute", inset: 0, transform: `scaleX(${sx})`, borderRadius: 56 / scale, background: showFace ? face : back, boxShadow: showFace && scale > 1.5 ? "none" : drop(1.4), overflow: "hidden" }}>
        {showFace ? null : (
          <>
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
              <g transform={`rotate(-30 ${w / 2} ${h / 2})`}>
                {Array.from({ length: 22 }, (_, k) => (
                  <rect key={k} x={-600 + k * 90} y={-600} width={42} height={h + 1200} fill={shade(back, -0.12)} />
                ))}
              </g>
              <rect x={28} y={28} width={w - 56} height={h - 56} rx={36} fill="none" stroke={fg} strokeWidth={6} strokeDasharray="22 16" opacity={0.9} />
            </svg>
            <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 48, color: fg, letterSpacing: "0.04em", textTransform: "uppercase" }}>{label}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.2, textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: h * 0.62, lineHeight: 1, color: fg }}>?</div>
          </>
        )}
      </div>
    </div>
  );
};

export const BigWord: React.FC<{ f: number; text: string; at: number; size: number; y: number; color?: string; x?: number; width?: number; weight?: number; shadow?: string }> = ({ f, text, at, size, y, color = WS.cream, x = 0, width = 1080, weight = 820, shadow }) => (
  <div style={{ position: "absolute", left: x, top: y, width, textAlign: "center", whiteSpace: "nowrap", lineHeight: 0.9 }}>
    {text.split("").map((ch, i) => {
      const t0 = at + i * 2;
      const p = f < t0 ? 0 : Math.min(1.06, snap(f, t0));
      const sc = f < t0 ? 0 : 1 + (1 - Math.min(1, settle(f, t0))) * 0.5;
      return (
        <span key={i} style={{ display: "inline-block", fontFamily: FONT.display, fontWeight: weight, fontSize: size, letterSpacing: "-0.055em", color, opacity: p > 0 ? 1 : 0, transform: `scale(${sc}) translateY(${(1 - Math.min(1, p)) * -20}%)`, textShadow: shadow }}>
          {ch}
        </span>
      );
    })}
  </div>
);

export const Tray: React.FC<{ x: number; y: number; w: number; h: number; color: string; label: string; labelColor?: string; children?: ReactNode; icon?: ReactNode }> = ({ x, y, w, h, color, label, labelColor = WS.cream, children, icon }) => {
  const lip = 70;
  return (
    <>
      <div style={abs(x + 40, y - lip, w - 80, h + lip, { background: shade(color, -0.32), borderRadius: "28px 28px 0 0" })} />
      {children}
      <div style={abs(x, y, w, h, { background: color, borderRadius: "34px 34px 0 0", boxShadow: `${drop(1.2)}, inset 0 8px 0 rgba(255,255,255,0.22)`, display: "flex", alignItems: "flex-start", justifyContent: "center", gap: 26, paddingTop: 54 })}>
        {icon}
        <span style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 112, color: labelColor, letterSpacing: "-0.05em", lineHeight: 1 }}>{label}</span>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={abs(60, 220 + k * 70, w - 120, 16, { borderRadius: 8, background: "rgba(0,0,0,0.16)", boxShadow: "0 3px 0 rgba(255,255,255,0.12)" })} />
        ))}
      </div>
    </>
  );
};

export const FallingEnvelopes: React.FC<{ f: number; n: number; at: number; gap: number; x0: number; x1: number; yFrom: number; yTo: number; w: number; dur?: number; seed: string; body?: string; stamp?: string; neat?: boolean }> = ({ f, n, at, gap, x0, x1, yFrom, yTo, w, dur = 14, seed, body = WS.paper, stamp, neat = false }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const t0 = at + i * gap;
      if (f < t0) return null;
      const t = tween(f, t0, t0 + dur, neat ? EASE.out : EASE.in);
      const x = x0 + (x1 - x0) * random(`${seed}x${i}`);
      const restY = yTo - random(`${seed}y${i}`) * 60 - (neat ? i * 26 : 0);
      const y = yFrom + (restY - yFrom) * t;
      const o = tween(f, t0, t0 + 3);
      const r0 = (random(`${seed}r${i}`) - 0.5) * (neat ? 8 : 60);
      const r = neat ? r0 * (1 - t) : r0 + t * (random(`${seed}s${i}`) - 0.5) * 120;
      return (
        <div key={i} style={{ position: "absolute", left: x - w / 2, top: y, transform: `rotate(${r}deg) scale(${0.7 + 0.3 * o})`, opacity: o }}>
          <Envelope w={w} body={body} stamp={stamp} />
        </div>
      );
    })}
  </>
);

export const Avatar: React.FC<{ initials: string; size: number; color: string; ink?: string; ring?: string }> = ({ initials, size, color, ink = WS.ink, ring = WS.cream }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: color, border: `${Math.max(4, size * 0.05)}px solid ${ring}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: drop(0.8), flexShrink: 0 }}>
    <span style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: size * 0.4, color: ink, letterSpacing: "-0.04em" }}>{initials}</span>
  </div>
);

export type MailRowData = { from: string; subject: string; initials: string; color: string; tag?: { text: string; color: string } };

export const MailCard: React.FC<{ x: number; y: number; w: number; title: string; dot: string; rows: MailRowData[]; rowAt?: number[]; f: number }> = ({ x, y, w, title, dot, rows, rowAt, f }) => (
  <div style={abs(x, y, w, 1920 - y + 80, { background: WS.paper, borderRadius: 44, boxShadow: drop(1.3), overflow: "hidden" })}>
    <div style={{ display: "flex", alignItems: "center", gap: 20, height: 130, padding: "0 44px", borderBottom: "3px solid rgba(23,18,29,0.08)" }}>
      <div style={{ width: 34, height: 34, borderRadius: 17, background: dot }} />
      <div style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 64, color: WS.ink, letterSpacing: "-0.045em" }}>{title}</div>
    </div>
    {rows.map((r, i) => {
      const at = rowAt?.[i] ?? -100;
      const p = f < at ? 0 : settle(f, at);
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, height: 156, padding: "0 40px", borderBottom: "3px solid rgba(23,18,29,0.07)", opacity: p > 0 ? 1 : 0, transform: `translateY(${(1 - p) * 40}px)` }}>
          <Avatar initials={r.initials} size={92} color={r.color} ring={WS.paper} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 44, color: WS.ink, letterSpacing: "-0.02em", lineHeight: 1.15 }}>{r.from}</div>
            <div style={{ fontFamily: FONT.ui, fontWeight: 540, fontSize: 38, color: "#5E5866", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: 1.2 }}>{r.subject}</div>
          </div>
          {r.tag ? <div style={{ background: r.tag.color, color: WS.cream, fontFamily: FONT.ui, fontWeight: 760, fontSize: 36, padding: "8px 22px 10px", borderRadius: 999 }}>{r.tag.text}</div> : null}
        </div>
      );
    })}
  </div>
);

export const Sticker: React.FC<{ text: string; color?: string; ink?: string; size?: number; rot?: number; p?: number }> = ({ text, color = WS.sun, ink = WS.ink, size = 50, rot = -6, p = 1 }) => (
  <div style={{ display: "inline-block", background: color, color: ink, fontFamily: FONT.display, fontWeight: 760, fontSize: size, letterSpacing: "-0.035em", padding: `${size * 0.22}px ${size * 0.5}px ${size * 0.3}px`, borderRadius: size * 0.36, transform: `rotate(${rot}deg) scale(${p})`, boxShadow: drop(0.8), whiteSpace: "nowrap" }}>{text}</div>
);

export const InvoiceCard: React.FC<{ w: number; to: string; from: string; stamp?: number; ring?: number }> = ({ w, to, from, stamp = 0, ring = 0 }) => {
  const h = w * 0.86;
  return (
    <div style={{ position: "relative", width: w, height: h, background: WS.paper, borderRadius: 30, boxShadow: drop(1.6), padding: "48px 54px", boxSizing: "border-box", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: 104, color: WS.ink, letterSpacing: "-0.05em", lineHeight: 1 }}>Invoice</div>
        <svg width={110} height={110} viewBox="0 0 110 110">
          <circle cx={55} cy={55} r={50} fill={WS.sun} />
          <path d="M 30 56 L 48 74 L 82 38" fill="none" stroke={WS.ink} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 44, color: "#4B4552", marginTop: 26 }}>{to}</div>
      {[0.92, 0.7, 0.82, 0.55].map((k, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", marginTop: i === 0 ? 40 : 22 }}>
          <div style={{ width: `${k * 62}%`, height: 26, borderRadius: 13, background: "rgba(23,18,29,0.13)" }} />
          <div style={{ width: "18%", height: 26, borderRadius: 13, background: "rgba(23,18,29,0.2)" }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 54, bottom: 48, display: "flex", alignItems: "center", gap: 18, padding: "10px 22px 14px", borderRadius: 18, background: ring > 0 ? `rgba(217,56,47,${0.14 * ring})` : "transparent", border: `5px solid rgba(217,56,47,${ring})` }}>
        <span style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 44, color: "#4B4552" }}>From</span>
        <span style={{ fontFamily: FONT.ui, fontWeight: 780, fontSize: 48, color: ring > 0.5 ? WS.red : WS.ink, letterSpacing: "-0.02em" }}>{from}</span>
      </div>
      {stamp > 0 ? (
        <div style={{ position: "absolute", right: 34, top: h * 0.4, transform: `rotate(-14deg) scale(${1 + (1 - Math.min(1, stamp)) * 0.8})`, opacity: Math.min(1, stamp * 2), border: `10px solid ${WS.red}`, borderRadius: 22, padding: "4px 30px 10px", fontFamily: FONT.display, fontWeight: 820, fontSize: 112, color: WS.red, letterSpacing: "-0.04em", lineHeight: 1 }}>SPAM</div>
      ) : null}
    </div>
  );
};

export type PodiumPerson = { initials: string; name: string; color: string; p: number };

export const PODIUM = { left: { x: 50, w: 330 }, centre: { x: 375, w: 330 }, right: { x: 700, w: 330 } };

export const Podium: React.FC<{ tops: [number, number, number]; people?: [PodiumPerson | null, PodiumPerson | null, PodiumPerson | null]; tone?: string; empty?: string; avatar?: number }> = ({ tops, people = [null, null, null], tone = WS.cream, empty = WS.cream, avatar = 190 }) => {
  const order = [
    { ...PODIUM.left, top: tops[0], medal: WS.silver, person: people[0] },
    { ...PODIUM.centre, top: tops[1], medal: WS.gold, person: people[1] },
    { ...PODIUM.right, top: tops[2], medal: WS.bronze, person: people[2] },
  ];
  return (
    <>
      {order.map((s, i) => (
        <div key={i}>
          <div style={abs(s.x, s.top, s.w, 1960 - s.top, { background: i === 1 ? tone : shade(tone.startsWith("#") ? tone : "#FFF5E6", -0.07), borderRadius: "22px 22px 0 0", boxShadow: drop(1.2) })}>
            <div style={abs(0, 0, s.w, 34, { background: "rgba(255,255,255,0.55)", borderRadius: "22px 22px 0 0" })} />
            <div style={abs(s.w / 2 - 62, 74, 124, 124, { borderRadius: 62, background: s.medal, boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.16), inset 0 6px 0 rgba(255,255,255,0.45)", display: "flex", alignItems: "center", justifyContent: "center" })}>
              <svg width={70} height={70} viewBox="0 0 70 70">
                <path d="M 35 6 L 43.5 25 L 64 27 L 48.5 40.5 L 53 61 L 35 50.5 L 17 61 L 21.5 40.5 L 6 27 L 26.5 25 Z" fill="rgba(255,255,255,0.85)" />
              </svg>
            </div>
            {s.person && s.person.p > 0 ? (
              <div style={abs(0, 226, s.w, 60, { textAlign: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 40, color: WS.ink, letterSpacing: "-0.02em", opacity: Math.min(1, s.person.p) })}>{s.person.name}</div>
            ) : null}
          </div>
          {s.person && s.person.p > 0 ? (
            <div style={{ position: "absolute", left: s.x + s.w / 2 - avatar / 2, top: s.top - avatar - 18 - (1 - Math.min(1, s.person.p)) * 260, transform: `scale(${0.6 + 0.4 * Math.min(1.08, s.person.p)})`, transformOrigin: "50% 100%" }}>
              <Avatar initials={s.person.initials} size={avatar} color={s.person.color} />
            </div>
          ) : (
            <div style={abs(s.x + s.w / 2 - avatar / 2, s.top - avatar - 18, avatar, avatar, { borderRadius: "50%", border: `7px dashed ${empty}`, boxSizing: "border-box" })} />
          )}
        </div>
      ))}
    </>
  );
};

export const Tumbleweed: React.FC<{ x: number; y: number; r: number; rot: number }> = ({ x, y, r, rot }) => (
  <svg width={r * 2.4} height={r * 2.4} viewBox={`${-r * 1.2} ${-r * 1.2} ${r * 2.4} ${r * 2.4}`} style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, overflow: "visible" }}>
    <ellipse cx={r * 0.1} cy={r * 1.05} rx={r * 0.9} ry={r * 0.14} fill="rgba(0,0,0,0.25)" />
    <g transform={`rotate(${rot})`} fill="none" stroke="#C9A46A" strokeWidth={r * 0.06} strokeLinecap="round">
      {Array.from({ length: 9 }, (_, k) => (
        <ellipse key={k} cx={0} cy={0} rx={r * (0.95 - (k % 3) * 0.12)} ry={r * (0.55 + (k % 4) * 0.1)} transform={`rotate(${k * 41})`} />
      ))}
      <path d={`M ${-r * 0.6} ${-r * 0.2} Q 0 ${r * 0.5} ${r * 0.7} ${-r * 0.1} M ${-r * 0.3} ${r * 0.6} Q ${r * 0.1} ${-r * 0.5} ${r * 0.5} ${r * 0.5}`} stroke="#A9834C" />
    </g>
  </svg>
);

export const Sunrise: React.FC<{ f: number; horizon: number; sunY: number; r: number; sky: string; sun?: string; bands?: string[] }> = ({ f, horizon, sunY, r, sky, sun = WS.sun, bands = [] }) => (
  <>
    <div style={abs(540 - r * 1.9, sunY - r * 1.9, r * 3.8, r * 3.8, { borderRadius: "50%", background: `radial-gradient(circle, ${sun}55 0%, ${sun}00 62%)` })} />
    <div style={abs(540 - r, sunY - r, r * 2, r * 2, { borderRadius: "50%", background: sun, boxShadow: "inset -30px -40px 0 rgba(0,0,0,0.06)" })} />
    {[0, 1, 2, 3].map((k) => (
      <div key={k} style={abs(540 - r - 40, sunY - r * (0.12 + k * 0.1) + Math.sin(f / 18 + k) * 3, r * 2 + 80, 10 + k * 6, { background: sky })} />
    ))}
    {bands.map((c, k) => (
      <div key={`b${k}`} style={abs(0, horizon + k * 110 + (k ? 0 : 0), 1080, 1920, { background: c })}>
        <div style={abs(0, 0, 1080, 10, { background: "rgba(255,255,255,0.14)" })} />
      </div>
    ))}
  </>
);

export type Day = { label: string; count: number; at: number };

export const DayBars: React.FC<{ f: number; x: number; base: number; w: number; days: Day[]; chipH: number; step: number; limit: number; limitLabel: string; limitAt: number; fg?: string; chip?: string; stamp?: string }> = ({ f, x, base, w, days, chipH, step, limit, limitLabel, limitAt, fg = WS.cream, chip = WS.paper, stamp }) => {
  const n = days.length;
  const gap = 22;
  const bw = (w - gap * (n - 1)) / n;
  const ly = base - limit * step - 16;
  const lp = tween(f, limitAt, limitAt + 18, EASE.inOut);
  return (
    <>
      <div style={abs(x - 20, base + 8, w + 40, 8, { background: fg, borderRadius: 4 })} />
      {days.map((d, i) => (
        <div key={i}>
          <div style={abs(x + i * (bw + gap), base + 30, bw, 60, { textAlign: "center", fontFamily: FONT.ui, fontWeight: 720, fontSize: 40, color: fg })}>{d.label}</div>
          {Array.from({ length: d.count }, (_, k) => {
            const t0 = d.at + k * 4;
            if (f < t0) return null;
            const p = Math.min(1.06, snap(f, t0));
            return (
              <div key={k} style={{ position: "absolute", left: x + i * (bw + gap), top: base - (k + 1) * step + (step - chipH), transform: `translateY(${(1 - Math.min(1, p)) * -80}px) scale(${p})`, transformOrigin: "50% 100%" }}>
                <Envelope w={bw} h={chipH} body={chip} stamp={stamp} />
              </div>
            );
          })}
        </div>
      ))}
      <svg width={w + 40} height={20} viewBox={`0 0 ${w + 40} 20`} style={{ position: "absolute", left: x - 20, top: ly - 10, overflow: "visible" }}>
        <line x1={0} y1={10} x2={(w + 40) * lp} y2={10} stroke={fg} strokeWidth={8} strokeDasharray="26 18" strokeLinecap="round" />
      </svg>
      <div style={abs(x - 20, ly + 26, 600, 70, { fontFamily: FONT.ui, fontWeight: 760, fontSize: 46, color: fg, opacity: lp > 0.2 ? 1 : 0 })}>{limitLabel}</div>
    </>
  );
};

export const Holiday: React.FC<{ f: number; horizon: number; label: string; sign: string; p: number; signP: number }> = ({ f, horizon, label, sign, p, signP }) => {
  const sand = "#F3D59B";
  const sea = "#2F86B8";
  const bob = Math.sin(f / 14) * 4;
  return (
    <>
      <div style={abs(0, horizon, 1080, 260, { background: sea })}>
        {[0, 1, 2].map((k) => (
          <svg key={k} width={1200} height={30} viewBox="0 0 1200 30" style={{ position: "absolute", left: -60 + ((f * (1 + k * 0.4)) % 120) - 60, top: 46 + k * 70 }}>
            <path d={Array.from({ length: 11 }, (_, i) => `${i === 0 ? "M" : "Q"} ${i * 120 - 60} 15 ${i * 120} ${i % 2 ? 4 : 26}`).join(" ")} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={6} strokeLinecap="round" />
          </svg>
        ))}
      </div>
      <svg width={1080} height={1920 - horizon - 200} viewBox={`0 0 1080 ${1920 - horizon - 200}`} style={{ position: "absolute", left: 0, top: horizon + 200 }}>
        <path d={`M 0 60 Q 300 0 620 40 T 1080 30 L 1080 2000 L 0 2000 Z`} fill={sand} />
        {Array.from({ length: 40 }, (_, k) => (
          <circle key={k} cx={random(`sx${k}`) * 1080} cy={120 + random(`sy${k}`) * 800} r={4 + random(`sr${k}`) * 4} fill="rgba(160,110,50,0.25)" />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${(1 - p) * 120}px)`, opacity: p > 0 ? 1 : 0 }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <ellipse cx={560} cy={horizon + 880} rx={560} ry={60} fill="rgba(120,80,30,0.24)" />
          <line x1={150} y1={horizon - 150} x2={220} y2={horizon + 700} stroke="#6B4A2E" strokeWidth={24} strokeLinecap="round" />
          <g transform={`rotate(-8 150 ${horizon - 150})`}>
            <path d={`M -220 ${horizon - 40} Q 150 ${horizon - 420} 520 ${horizon - 40} Z`} fill={WS.red} />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M ${-220 + (k * 2 + 1) * 123} ${horizon - 40} Q ${-220 + (k * 2 + 1.5) * 123} ${horizon - 300 - (k === 1 ? 80 : 0)} ${150} ${horizon - 235} Q ${-220 + (k * 2 + 1.5) * 123} ${horizon - 200} ${-220 + (k * 2 + 2) * 123} ${horizon - 40} Z`} fill={WS.cream} />
            ))}
          </g>
          <g transform={`translate(0 ${horizon + 380})`}>
            <path d="M 170 80 L 430 600 M 910 80 L 650 600 M 120 600 L 960 600" stroke="#8A5A32" strokeWidth={28} strokeLinecap="round" />
            <path d="M 180 0 L 900 0 L 1050 540 L 30 540 Z" fill={WS.cobalt} />
            {[0, 1, 2, 3, 4].map((k) => (
              <path key={k} d={`M ${180 + k * 144 + 40} 0 L ${180 + k * 144 + 100} 0 L ${30 + k * 204 + 140} 540 L ${30 + k * 204 + 56} 540 Z`} fill={WS.cream} />
            ))}
          </g>
        </svg>
        <div style={{ position: "absolute", left: 150, top: horizon + 320 + bob, transform: "rotate(-8deg)", transformOrigin: "50% 50%" }}>
          <Envelope w={780} body={WS.paper} stamp={WS.red} label={label} labelSize={92} />
          <svg width={430} height={150} viewBox="0 0 260 90" style={{ position: "absolute", left: 175, top: 96 }}>
            <path d="M 10 22 L 250 22" stroke={WS.ink} strokeWidth={8} />
            <path d="M 18 18 L 112 18 Q 112 76 64 76 Q 18 76 18 18 Z M 148 18 L 242 18 Q 242 76 196 76 Q 148 76 148 18 Z" fill={WS.ink} />
            <path d="M 34 30 L 60 30" stroke="rgba(255,255,255,0.6)" strokeWidth={6} strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", left: 740, top: horizon - 190, width: 300, transform: `rotate(${4 + (1 - signP) * 12}deg) translateY(${(1 - signP) * -520}px)`, transformOrigin: "50% 100%", opacity: signP > 0 ? 1 : 0 }}>
        <div style={abs(135, 180, 30, 330, { background: "#6B4A2E", borderRadius: 8 })} />
        <div style={{ position: "relative", background: WS.paper, borderRadius: 20, padding: "20px 20px 26px", boxShadow: drop(1), border: `8px solid #6B4A2E`, textAlign: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 58, lineHeight: 1.0, letterSpacing: "-0.045em", color: WS.ink }}>{sign}</div>
      </div>
    </>
  );
};

export const ReplyBubble: React.FC<{ name: string; initials: string; color: string; subject: string; body: string; w?: number; p?: number }> = ({ name, initials, color, subject, body, w = 940, p = 1 }) => (
  <div style={{ width: w, background: WS.paper, borderRadius: 40, borderTopLeftRadius: 12, padding: "30px 38px 36px", boxSizing: "border-box", boxShadow: drop(1.3), transform: `scale(${0.85 + 0.15 * Math.min(1.04, p)})`, transformOrigin: "0 0", opacity: p > 0 ? 1 : 0 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <Avatar initials={initials} size={84} color={color} ring={WS.paper} />
      <div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 42, color: WS.ink, letterSpacing: "-0.02em" }}>{name}</div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 36, color: "#5E5866" }}>{subject}</div>
      </div>
    </div>
    <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 70, color: WS.ink, letterSpacing: "-0.04em", lineHeight: 1.05, marginTop: 20 }}>{body}</div>
  </div>
);

export type PanelRow = { label: string; state: "healthy" | "on" | "protected"; at: number };

export const BrandPanel: React.FC<{ f: number; rows: PanelRow[]; w?: number; logoAt?: number }> = ({ f, rows, w = 960, logoAt = -100 }) => (
  <div style={{ width: w, background: WS.paper, borderRadius: 44, boxShadow: drop(1.5), overflow: "hidden" }}>
    <div style={{ height: 150, display: "flex", alignItems: "center", padding: "0 48px", borderBottom: "3px solid rgba(23,18,29,0.08)", opacity: tween(f, logoAt, logoAt + 10) }}>
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 340 }} />
    </div>
    {rows.map((r, i) => {
      const p = f < r.at ? 0 : settle(f, r.at);
      const on = tween(f, r.at + 4, r.at + 10, EASE.inOut);
      const pill = r.state === "protected" ? { text: "Protected", bg: WS.brand } : r.state === "on" ? null : { text: "Healthy", bg: WS.green };
      return (
        <div key={i} style={{ height: 160, display: "flex", alignItems: "center", gap: 22, padding: "0 44px", borderBottom: i < rows.length - 1 ? "3px solid rgba(23,18,29,0.07)" : "none", opacity: p > 0 ? 1 : 0, transform: `translateX(${(1 - p) * 40}px)` }}>
          <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 720, fontSize: 48, color: WS.ink, letterSpacing: "-0.02em" }}>{r.label}</div>
          {pill ? (
            <div style={{ background: pill.bg, color: WS.cream, fontFamily: FONT.ui, fontWeight: 760, fontSize: 40, padding: "10px 26px 12px", borderRadius: 999, transform: `scale(${0.7 + 0.3 * on})`, opacity: on }}>{pill.text}</div>
          ) : (
            <div style={{ width: 132, height: 74, borderRadius: 37, background: on > 0.5 ? WS.green : "#CFC9D2", position: "relative" }}>
              <div style={{ position: "absolute", top: 7, left: 7 + on * 58, width: 60, height: 60, borderRadius: 30, background: "#fff", boxShadow: "0 3px 6px rgba(0,0,0,0.2)" }} />
            </div>
          )}
        </div>
      );
    })}
  </div>
);

export const ShareButton: React.FC<{ text: string; p: number; press?: number; color?: string; ink?: string; w?: number }> = ({ text, p, press = 0, color = WS.cream, ink = WS.ink, w = 760 }) => (
  <div style={{ width: w, height: 132, borderRadius: 66, background: color, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, boxShadow: drop(1 - press * 0.6), transform: `translateY(${(1 - p) * 60 + press * 6}px) scale(${1 - press * 0.04})`, opacity: p > 0 ? 1 : 0 }}>
    <svg width={56} height={56} viewBox="0 0 56 56">
      <path d="M 28 6 L 28 36 M 16 18 L 28 6 L 40 18" fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 12 28 L 8 28 L 8 50 L 48 50 L 48 28 L 44 28" fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 58, color: ink, letterSpacing: "-0.04em" }}>{text}</span>
  </div>
);

export const Confetti: React.FC<{ f: number; at: number; n?: number; colors?: string[]; seed?: string; dur?: number }> = ({ f, at, n = 34, colors = [WS.sun, WS.pink, WS.mint, WS.cream], seed = "c", dur = 110 }) => {
  if (f < at) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = (f - at - random(`${seed}d${i}`) * 14) / dur;
        if (t < 0 || t > 1) return null;
        const x = random(`${seed}x${i}`) * 1080 + Math.sin(t * 9 + i) * 30;
        const y = -60 + t * (1500 + random(`${seed}v${i}`) * 500);
        const r = t * 540 * (random(`${seed}r${i}`) - 0.5);
        const w = 22 + random(`${seed}w${i}`) * 18;
        return <div key={i} style={abs(x, y, w, w * 0.5, { background: colors[i % colors.length], borderRadius: 4, transform: `rotate(${r}deg) scaleX(${Math.cos(t * 12 + i)})`, opacity: Math.min(1, (1 - t) * 5) })} />;
      })}
    </>
  );
};
