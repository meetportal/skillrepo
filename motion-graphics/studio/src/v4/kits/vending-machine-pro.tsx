import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, keys, tween } from "./premium";

export const V = {
  room: "#05070D",
  wall: "#141B28",
  wallDeep: "#0B1019",
  floor: "#0D1016",
  red: "#FF3B30",
  redDeep: "#8A1410",
  oldBody: "#A42A21",
  oldDark: "#5A120D",
  oldLight: "#D2503F",
  newBody: "#14606B",
  newDark: "#0A3239",
  newLight: "#2A93A0",
  steel: "#D3D7DE",
  steelMid: "#9AA1AC",
  steelDark: "#4E545E",
  amber: "#FFB547",
  green: "#25C46E",
  greenDeep: "#0F7A42",
  cream: "#F6EFDF",
  ink: "#15161B",
  grey: "#666A74",
  brand: "#2870BC",
  invoice: "#F4C431",
  tube: "#F2F7FF",
};

export type Kind = "main" | "try" | "get" | "email";

export const DOMAIN: Record<Kind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const BAG: Record<Kind | "invoice" | "reply", { body: string; dark: string; band: string; text: string }> = {
  main: { body: "#EEF2F8", dark: "#AEB8C8", band: "#C8372D", text: "#1A1D24" },
  try: { body: "#FFE9C7", dark: "#E0A95A", band: "#E8731E", text: "#3A1E05" },
  get: { body: "#E4DBFF", dark: "#9C88E0", band: "#6A4CD6", text: "#1E1240" },
  email: { body: "#D3F4EC", dark: "#6FC7B0", band: "#14907A", text: "#06332A" },
  invoice: { body: "#FBD54B", dark: "#C89A12", band: "#1A1D24", text: "#1A1D24" },
  reply: { body: "#D5F7E2", dark: "#58C28A", band: "#16A35B", text: "#073A1F" },
};

export const M = {
  w: 1200,
  h: 2400,
  header: { x: 40, y: 36, w: 1120, h: 500 },
  glass: { x: 60, y: 600, w: 760, h: 1260 },
  panel: { x: 850, y: 600, w: 310, h: 1260 },
  display: { x: 868, y: 620, w: 274, h: 176 },
  button: { x: 868, y: 822, w: 274, h: 118 },
  slot: { x: 868, y: 966, w: 274, h: 146 },
  keypad: { x: 868, y: 1140, w: 274, h: 262 },
  cup: { x: 898, y: 1436, w: 214, h: 128 },
  tray: { x: 60, y: 1900, w: 760, h: 280 },
};

export type Layout = "old" | "new";

export const GRID: Record<Layout, { rows: number; cols: number; rowH: number; strip: number }> = {
  old: { rows: 4, cols: 2, rowH: 315, strip: 58 },
  new: { rows: 3, cols: 2, rowH: 420, strip: 70 },
};

export const cell = (layout: Layout, r: number, c: number) => {
  const g = GRID[layout];
  const w = M.glass.w / g.cols;
  return { x: M.glass.x + c * w, y: M.glass.y + r * g.rowH, w, h: g.rowH, shelf: M.glass.y + (r + 1) * g.rowH - g.strip };
};

export type Cam = { x: number; y: number; zoom: number; rot: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = {
      x: prev.x + (target.x - prev.x) * p,
      y: prev.y + (target.y - prev.y) * p,
      zoom: prev.zoom + (target.zoom - prev.zoom) * p,
      rot: prev.rot + (target.rot - prev.rot) * p,
    };
  }
  return cur;
};

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: V.room, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) rotate(${cam.rot + shake.r}deg) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const Place: React.FC<{ x: number; y: number; rot?: number; s?: number; o?: number; origin?: string; children: ReactNode }> = ({ x, y, rot = 0, s = 1, o = 1, origin = "50% 50%", children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: o }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, transformOrigin: origin }}>{children}</div>
  </div>
);

export const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

export const buzz = (f: number, seed = "bz") => {
  const phase = random(seed) * 6;
  return 0.96 + 0.025 * Math.sin(f * 0.21 + phase) + 0.015 * Math.sin(f * 0.53 + phase * 2);
};

export const tubeStart = (f: number, on: number, off = 0.12) =>
  keys(f, [
    [on, off],
    [on + 8, 0.72],
    [on + 15, 0.5],
    [on + 22, 0.86],
    [on + 29, 0.66],
    [on + 40, 1],
  ]);

export const Room: React.FC<{ glow?: string; glowO?: number }> = ({ glow = "rgba(190,220,255,1)", glowO = 0.22 }) => (
  <>
    <div style={abs(-3000, -1600, 8000, 4000, { background: `linear-gradient(180deg, ${V.wallDeep} 0%, ${V.wall} 55%, #18202E 100%)` })} />
    <div
      style={abs(-3000, -1600, 8000, 4000, {
        backgroundImage: "linear-gradient(rgba(255,255,255,0.045) 3px, transparent 3px), linear-gradient(90deg, rgba(255,255,255,0.035) 3px, transparent 3px)",
        backgroundSize: "240px 120px",
        backgroundPosition: "0 0, 120px 0",
      })}
    />
    <div style={abs(-3000, 2290, 8000, 110, { background: "linear-gradient(180deg, #262E3C, #1A202B)", boxShadow: "0 6px 0 rgba(0,0,0,0.5)" })} />
    <div
      style={abs(-3000, 2400, 8000, 2600, {
        background: `linear-gradient(180deg, #1A1F29 0%, ${V.floor} 40%, #07090D 100%)`,
      })}
    />
    <div
      style={abs(-3000, 2400, 8000, 2600, {
        backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0.04) 4px, transparent 4px), linear-gradient(rgba(255,255,255,0.035) 4px, transparent 4px)",
        backgroundSize: "300px 300px",
      })}
    />
    <div style={abs(-900, 200, 3000, 3200, { borderRadius: "50%", background: `radial-gradient(ellipse at 50% 45%, ${glow.replace(",1)", `,${glowO})`)} 0%, rgba(0,0,0,0) 62%)` })} />
  </>
);

export const FloorGlow: React.FC<{ color: string; o?: number }> = ({ color, o = 0.5 }) => (
  <div style={abs(-260, 2380, 1720, 900, { borderRadius: "50%", background: `radial-gradient(ellipse at 50% 0%, ${color} 0%, rgba(0,0,0,0) 65%)`, opacity: o })} />
);

const Screw: React.FC<{ x: number; y: number; d?: number }> = ({ x, y, d = 22 }) => (
  <div style={abs(x - d / 2, y - d / 2, d, d, { borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #F4F6F9 0%, #9AA1AC 55%, #4E545E 100%)", boxShadow: "2px 3px 3px rgba(0,0,0,0.45)" })}>
    <div style={abs(d * 0.18, d * 0.44, d * 0.64, d * 0.12, { background: "rgba(40,44,52,0.7)", transform: "rotate(35deg)" })} />
  </div>
);

export const Envelope: React.FC<{ w: number; paper?: string; line?: string; style?: CSSProperties }> = ({ w, paper = "#FFFFFF", line = V.ink, style }) => (
  <svg width={w} height={w * 0.68} viewBox="0 0 100 68" style={style}>
    <rect x={3} y={3} width={94} height={62} rx={7} fill={paper} stroke={line} strokeWidth={5} />
    <path d="M6 9 L50 40 L94 9" fill="none" stroke={line} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

export const Packet: React.FC<{ w?: number; h?: number; kind: Kind | "invoice" | "reply"; label?: string; dim?: number; id: string }> = ({ w = 262, h = 244, kind, label, dim = 0, id }) => {
  const c = BAG[kind];
  const text = label ?? (kind === "invoice" ? "Invoice" : kind === "reply" ? "Reply" : DOMAIN[kind]);
  const crimp = (y: number, up: boolean) => {
    const n = 14;
    let d = `M 6 ${y}`;
    for (let i = 0; i <= n; i++) d += ` L ${6 + ((w - 12) * i) / n} ${y + (i % 2 === 0 ? 0 : up ? -9 : 9)}`;
    return d;
  };
  const body = `M 10 22 Q ${w / 2} 10 ${w - 10} 22 Q ${w + 4} ${h / 2} ${w - 10} ${h - 22} Q ${w / 2} ${h - 10} 10 ${h - 22} Q -4 ${h / 2} 10 22 Z`;
  const size = text.length > 13 ? 33 : text.length > 10 ? 40 : 46;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={`pk${id}`} x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor={c.body} />
            <stop offset="0.55" stopColor={c.body} />
            <stop offset="1" stopColor={c.dark} />
          </linearGradient>
          <linearGradient id={`pg${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.75" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={body} fill={`url(#pk${id})`} />
        <path d={`M 8 16 L ${w - 8} 16 L ${w - 10} 40 L 10 40 Z`} fill={c.band} />
        <path d={`M 10 ${h - 40} L ${w - 10} ${h - 40} L ${w - 8} ${h - 16} L 8 ${h - 16} Z`} fill={c.band} />
        <path d={crimp(16, true)} fill="none" stroke={c.band} strokeWidth={8} strokeLinejoin="round" />
        <path d={crimp(h - 16, false)} fill="none" stroke={c.band} strokeWidth={8} strokeLinejoin="round" />
        <rect x={w * 0.14} y={44} width={w * 0.12} height={h - 90} fill={`url(#pg${id})`} opacity={0.55} />
        <path d={`M ${w * 0.78} 50 Q ${w * 0.86} ${h / 2} ${w * 0.8} ${h - 50}`} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={10} />
      </svg>
      <div style={abs(0, 40, w, h - 80, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: 4 })}>
        {kind === "invoice" ? (
          <svg width={70} height={70} viewBox="0 0 70 70">
            <path d="M14 4 H56 V66 L49 60 L42 66 L35 60 L28 66 L21 60 L14 66 Z" fill="#FFFFFF" stroke={V.ink} strokeWidth={4} strokeLinejoin="round" />
            <path d="M23 20 H47 M23 31 H47 M23 42 H38" stroke={V.ink} strokeWidth={4} strokeLinecap="round" />
          </svg>
        ) : kind === "reply" ? (
          <svg width={86} height={70} viewBox="0 0 86 70">
            <rect x={4} y={10} width={78} height={54} rx={8} fill="#FFFFFF" stroke={c.text} strokeWidth={4} />
            <path d="M8 16 L43 40 L78 16" fill="none" stroke={c.text} strokeWidth={4} />
            <circle cx={70} cy={14} r={13} fill={V.green} stroke="#FFFFFF" strokeWidth={3} />
            <path d="M64 14 L69 19 L77 9" fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <Envelope w={74} line={c.text} />
        )}
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: size, letterSpacing: "-0.035em", color: c.text, lineHeight: 1, whiteSpace: "nowrap" }}>{text}</div>
      </div>
      {dim > 0 ? <div style={abs(0, 0, w, h, { background: "#000", opacity: dim, borderRadius: 30 })} /> : null}
    </div>
  );
};

const Loop: React.FC<{ cx: number; cy: number; r: number; turn: number; tone: number; part?: "full" | "back" | "front"; id: string }> = ({ cx, cy, r, turn, tone, part = "full", id }) => {
  const a = turn * Math.PI * 2;
  const tip = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  const tipFront = Math.sin(a) >= 0;
  const len = Math.PI * r;
  const lower = `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`;
  const upper = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const grad = (
    <defs>
      <linearGradient id={`cl${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={`rgba(255,255,255,${tone})`} />
        <stop offset="0.5" stopColor={`rgba(170,178,190,${tone})`} />
        <stop offset="1" stopColor={`rgba(80,86,98,${tone})`} />
      </linearGradient>
    </defs>
  );
  if (part === "full") return <g>{grad}<circle cx={cx} cy={cy} r={r} fill="none" stroke={`url(#cl${id})`} strokeWidth={6} /></g>;
  if (part === "back")
    return (
      <g>
        {grad}
        <path d={upper} fill="none" stroke={`url(#cl${id})`} strokeWidth={7} />
        {!tipFront ? <circle cx={tip.x} cy={tip.y} r={7} fill="#C9CED6" /> : null}
      </g>
    );
  return (
    <g>
      {grad}
      <path d={lower} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={10} transform="translate(4 6)" />
      <path d={lower} fill="none" stroke={`url(#cl${id})`} strokeWidth={9} strokeLinecap="round" />
      <path d={lower} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={3} strokeDasharray={`${len * 0.18} ${len * 2}`} strokeDashoffset={-((turn * 2) % 1) * len * 1.2 + len * 0.1} strokeLinecap="round" />
      {tipFront ? <circle cx={tip.x} cy={tip.y} r={9} fill="#E9EDF2" stroke="#59606B" strokeWidth={2} /> : null}
    </g>
  );
};

export type SlotPacket = { kind: Kind | "invoice" | "reply"; label?: string };

export const Slot: React.FC<{
  w: number;
  h: number;
  strip: number;
  packets: SlotPacket[];
  turn?: number;
  advance?: number;
  jam?: number;
  fall?: number;
  sway?: number;
  depth?: number;
  id: string;
}> = ({ w, h, strip, packets, turn = 0, advance = 0, jam = 0, fall = 0, sway = 0, depth = 3, id }) => {
  const shelf = h - strip;
  const pw = Math.min(262, w * 0.72);
  const ph = Math.min(244, (h - strip) * 0.86);
  const r = pw * 0.44;
  const cx = w / 2;
  const cy = shelf - r * 0.78;
  const back = packets.slice(1, depth + 1);
  const front = packets[0];
  const fy = shelf - ph - 4 + advance * 16;
  const fs = 1 + advance * 0.06;
  const hang = jam;
  const fallY = fall * fall * 900;
  return (
    <div style={{ position: "absolute", width: w, height: h, left: 0, top: 0 }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {[3, 2, 1].map((k) => (
          <Loop key={k} cx={cx} cy={cy - k * 15} r={r * (1 - k * 0.07)} turn={turn} tone={0.35 + 0.15 * (3 - k)} id={`${id}b${k}`} />
        ))}
        <Loop cx={cx} cy={cy} r={r} turn={turn} tone={1} part="back" id={`${id}u0`} />
      </svg>
      {back
        .map((p, i) => ({ p, i }))
        .reverse()
        .map(({ p, i }) => {
          const k = i + 1 - advance;
          const s = 1 - k * 0.075;
          return (
            <div key={i} style={{ position: "absolute", left: cx - (pw * s) / 2, top: shelf - ph * s - 4 - k * 20, transform: `scale(${s})`, transformOrigin: "0 0" }}>
              <Packet w={pw} h={ph} kind={p.kind} label={p.label} dim={0.18 + k * 0.12} id={`${id}k${i}`} />
            </div>
          );
        })}
      {front ? (
        <div
          style={{
            position: "absolute",
            left: cx - (pw * fs) / 2,
            top: fy + hang * ph * 0.42 + fallY,
            transformOrigin: "12% 6%",
            transform: `scale(${fs}) rotate(${hang * 33 + sway + fall * 50}deg)`,
          }}
        >
          <Packet w={pw} h={ph} kind={front.kind} label={front.label} id={`${id}f`} />
        </div>
      ) : null}
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <Loop cx={cx} cy={cy} r={r} turn={turn} tone={1} part="front" id={`${id}f0`} />
      </svg>
    </div>
  );
};

export const LabelStrip: React.FC<{ w: number; h: number; text: string; lit?: number; color?: string; size?: number; dot?: string }> = ({ w, h, text, lit = 0, color = V.red, size = 44, dot }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(0, 0, w, 10, { background: "linear-gradient(180deg, #E9ECF1, #8C939E)" })} />
    <div style={abs(8, 12, w - 16, h - 16, { background: lit > 0 ? color : "#F3F4F6", borderRadius: 6, boxShadow: lit > 0 ? `0 0 ${24 * lit}px ${color}` : "inset 0 2px 4px rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center", gap: 12 })}>
      {dot ? <div style={{ width: size * 0.5, height: size * 0.5, borderRadius: "50%", background: dot, boxShadow: `0 0 10px ${dot}` }} /> : null}
      <div style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: size, letterSpacing: "-0.03em", color: lit > 0.5 ? "#FFFFFF" : V.ink, whiteSpace: "nowrap", lineHeight: 1 }}>{text}</div>
    </div>
  </div>
);

export const Display: React.FC<{ w?: number; h?: number; text: string; color?: string; sub?: string; pips?: number[]; blink?: boolean; f: number; size?: number }> = ({ w = M.display.w, h = M.display.h, text, color = V.amber, sub, pips, blink = false, f, size }) => {
  const on = !blink || Math.floor(f / 8) % 2 === 0;
  const fs = size ?? (text.length > 7 ? 54 : text.length > 5 ? 66 : 84);
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 14, background: "linear-gradient(160deg, #11161D, #050709)", boxShadow: "inset 0 4px 12px rgba(0,0,0,0.9), 0 0 0 6px #2A2F37, 0 0 0 9px #0C0E12", overflow: "hidden" }}>
      <div style={abs(0, 0, w, h, { background: `radial-gradient(ellipse at 50% 50%, ${color}33 0%, rgba(0,0,0,0) 70%)`, opacity: on ? 1 : 0.3 })} />
      <div style={abs(0, sub || pips ? 16 : 0, w, sub || pips ? h * 0.56 : h, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: fs, letterSpacing: "0.04em", color, textShadow: `0 0 18px ${color}, 0 0 4px ${color}`, opacity: on ? 1 : 0.15, lineHeight: 1, whiteSpace: "nowrap" })}>{text}</div>
      {sub ? <div style={abs(0, h * 0.62, w, 50, { textAlign: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 40, color, opacity: 0.85, letterSpacing: "0.02em", textShadow: `0 0 10px ${color}` })}>{sub}</div> : null}
      {pips ? (
        <div style={abs(0, h * 0.64, w, 44, { display: "flex", justifyContent: "center", gap: 14 })}>
          {pips.map((p, i) => (
            <div key={i} style={{ width: 34, height: 34, borderRadius: 8, background: p > 0.5 ? color : "rgba(255,255,255,0.1)", boxShadow: p > 0.5 ? `0 0 12px ${color}` : "none", transform: `scale(${0.8 + 0.2 * p})` }} />
          ))}
        </div>
      ) : null}
      <div style={abs(0, 0, w, h, { backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0px, rgba(0,0,0,0.35) 2px, transparent 2px, transparent 5px)" })} />
      <div style={abs(-w * 0.2, -h * 0.6, w * 0.8, h * 1.1, { background: "linear-gradient(120deg, rgba(255,255,255,0.12), rgba(255,255,255,0))", transform: "rotate(-12deg)" })} />
    </div>
  );
};

export const ReplyButton: React.FC<{ press: number; glow: number; label?: string; color?: string }> = ({ press, glow, label = "Replies", color = V.amber }) => {
  const { w, h } = M.button;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(0, 0, w, h, { borderRadius: 22, background: "linear-gradient(180deg, #3A3F48, #1B1E24)", boxShadow: "inset 0 3px 0 rgba(255,255,255,0.15), 4px 8px 12px rgba(0,0,0,0.5)" })} />
      <div
        style={abs(12, 12 + press * 6, w - 24, h - 30, {
          borderRadius: 16,
          background: `linear-gradient(180deg, #FFF3D6 0%, ${color} 60%, #C07A10 100%)`,
          boxShadow: `0 ${8 - press * 6}px 0 #8A5306, 0 0 ${30 * glow}px ${color}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT.display,
          fontWeight: 780,
          fontSize: 50,
          letterSpacing: "-0.03em",
          color: "#3A2000",
        })}
      >
        {label}
      </div>
    </div>
  );
};

export const Keypad: React.FC<{ lit?: number; press?: number }> = ({ lit = -1, press = 0 }) => {
  const keys = ["A", "B", "C", "D", "E", "F"];
  const { w, h } = M.keypad;
  const kw = (w - 40) / 3;
  const kh = (h - 30) / 2;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {keys.map((k, i) => {
        const c = i % 3;
        const r = Math.floor(i / 3);
        const on = i === lit;
        return (
          <div
            key={k}
            style={abs(c * (kw + 20), r * (kh + 30) + (on ? press * 5 : 0), kw, kh, {
              borderRadius: 16,
              background: on ? "linear-gradient(180deg, #FFFFFF, #CFD6E0)" : "linear-gradient(180deg, #EEF1F5, #A9B0BB)",
              boxShadow: `0 ${on ? 7 - press * 5 : 7}px 0 #59606B, 3px 10px 12px rgba(0,0,0,0.4)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT.display,
              fontWeight: 760,
              fontSize: 54,
              color: V.ink,
            })}
          >
            {k}
          </div>
        );
      })}
    </div>
  );
};

export const ListSlot: React.FC<{ label?: string; glow?: number; jam?: number }> = ({ label = "emails in", glow = 0, jam = 0 }) => {
  const { w, h } = M.slot;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(0, 0, w, h, { borderRadius: 18, background: "linear-gradient(160deg, #F2F4F7 0%, #B9C0CA 45%, #7E8692 100%)", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.8), 4px 8px 12px rgba(0,0,0,0.45)" })} />
      <div style={abs(26, 26, w - 52, 34, { borderRadius: 17, background: "#07080B", boxShadow: `inset 0 6px 8px rgba(0,0,0,0.9), 0 0 ${18 * glow}px ${jam > 0 ? V.red : V.green}` })} />
      <div style={abs(0, 76, w, 50, { textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 40, letterSpacing: "-0.02em", color: "#2A2F38" })}>{label}</div>
    </div>
  );
};

export const Machine: React.FC<{
  f: number;
  layout: Layout;
  header: ReactNode;
  headerLight?: number;
  headerColor?: string;
  glass: ReactNode;
  display: ReactNode;
  press?: number;
  buttonGlow?: number;
  keyLit?: number;
  slotGlow?: number;
  slotJam?: number;
  light?: number;
  red?: number;
  tray?: ReactNode;
  flap?: number;
  front?: ReactNode;
}> = ({ f, layout, header, headerLight = 1, headerColor = "#FFF7E6", glass, display, press = 0, buttonGlow = 0.6, keyLit = -1, slotGlow = 0, slotJam = 0, light = 1, red = 0, tray, flap = 0, front }) => {
  const old = layout === "old";
  const body = old ? V.oldBody : V.newBody;
  const dark = old ? V.oldDark : V.newDark;
  const hi = old ? V.oldLight : V.newLight;
  const g = M.glass;
  const tube = light;
  return (
    <div style={{ position: "relative", width: M.w, height: M.h }}>
      <div style={abs(80, 120, M.w + 40, M.h - 60, { background: "rgba(0,0,0,0.55)", borderRadius: 40, filter: "blur(40px)" })} />
      <div style={abs(M.w - 6, 30, 86, M.h - 40, { background: `linear-gradient(90deg, ${dark}, #050505)`, clipPath: "polygon(0 0, 100% 3%, 100% 98%, 0 100%)" })} />
      <div style={abs(0, 0, M.w, M.h, { borderRadius: 34, background: `linear-gradient(135deg, ${hi} 0%, ${body} 30%, ${body} 62%, ${dark} 100%)`, boxShadow: "inset 0 4px 0 rgba(255,255,255,0.22), inset 0 -6px 0 rgba(0,0,0,0.35)" })} />
      <div style={abs(0, 0, M.w, M.h, { borderRadius: 34, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 2px, transparent 2px, transparent 7px)" })} />
      <div style={abs(M.header.x - 10, M.header.y - 10, M.header.w + 20, M.header.h + 20, { borderRadius: 26, background: "#0B0C10", boxShadow: "inset 0 3px 8px rgba(0,0,0,0.9)" })} />
      <div
        style={abs(M.header.x, M.header.y, M.header.w, M.header.h, {
          borderRadius: 18,
          overflow: "hidden",
          background: `radial-gradient(ellipse at 40% 40%, ${headerColor} 0%, ${headerColor} 45%, #D9CDB6 100%)`,
          filter: `brightness(${0.22 + 0.78 * headerLight})`,
          boxShadow: `0 0 ${80 * headerLight}px rgba(255,240,210,${0.35 * headerLight})`,
        })}
      >
        {header}
        <div style={abs(0, 0, M.header.w, M.header.h, { background: "linear-gradient(115deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.1) 100%)" })} />
      </div>
      {[70, 1130].map((x) => [70, 510].map((y) => <Screw key={`${x}${y}`} x={x} y={y} />))}
      <div style={abs(g.x - 18, g.y - 18, g.w + 36, g.h + 36, { borderRadius: 20, background: "#0A0B0E", boxShadow: "inset 0 4px 10px rgba(0,0,0,0.9)" })} />
      <div style={abs(g.x, g.y, g.w, g.h, { overflow: "hidden", borderRadius: 8, background: `linear-gradient(180deg, rgba(225,235,248,${0.85 * tube + 0.1}) 0%, rgba(160,175,196,${0.8 * tube + 0.1}) 100%)` })}>
        <div style={abs(0, 0, g.w, g.h, { background: "linear-gradient(90deg, rgba(0,0,0,0.25), rgba(0,0,0,0) 20%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.3))" })} />
        {glass}
        {red > 0 ? <div style={abs(0, 0, g.w, g.h, { background: "radial-gradient(ellipse at 50% 40%, rgba(255,60,40,0), rgba(255,30,20,0.6))", opacity: red, mixBlendMode: "multiply" })} /> : null}
        {red > 0 ? <div style={abs(0, 0, g.w, g.h, { background: "rgba(255,50,30,0.12)", opacity: red })} /> : null}
        <div style={abs(10, 0, 22, g.h, { background: `linear-gradient(90deg, rgba(255,255,255,${0.95 * tube}), rgba(220,235,255,${0.4 * tube}))`, boxShadow: `0 0 ${50 * tube}px rgba(220,235,255,${0.8 * tube})` })} />
        <div style={abs(-200, -100, 300, g.h + 300, { background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.16), rgba(255,255,255,0))", transform: "rotate(18deg)" })} />
        <div style={abs(380, -100, 120, g.h + 300, { background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.1), rgba(255,255,255,0))", transform: "rotate(18deg)" })} />
        <div style={abs(0, 0, g.w, g.h, { opacity: 1 - tube, background: "rgba(5,8,14,0.55)" })} />
      </div>
      <div style={abs(M.panel.x - 8, M.panel.y - 8, M.panel.w + 16, M.panel.h + 16, { borderRadius: 22, background: `linear-gradient(180deg, ${dark}, rgba(0,0,0,0.25))`, boxShadow: "inset 0 3px 6px rgba(0,0,0,0.6)" })} />
      <div style={abs(M.display.x, M.display.y, M.display.w, M.display.h)}>{display}</div>
      <div style={abs(M.button.x, M.button.y, M.button.w, M.button.h)}>
        <ReplyButton press={press} glow={buttonGlow} />
      </div>
      <div style={abs(M.slot.x, M.slot.y, M.slot.w, M.slot.h)}>
        <ListSlot glow={slotGlow} jam={slotJam} />
      </div>
      <div style={abs(M.keypad.x, M.keypad.y, M.keypad.w, M.keypad.h)}>
        <Keypad lit={keyLit} press={press} />
      </div>
      <div style={abs(M.cup.x, M.cup.y, M.cup.w, M.cup.h, { borderRadius: 18, background: "linear-gradient(180deg, #050608, #2A2E36)", boxShadow: "inset 0 10px 14px rgba(0,0,0,0.9), 0 0 0 8px #9AA1AC, 0 0 0 11px #4E545E" })} />
      <div style={abs(M.panel.x + 30, 1620, M.panel.w - 60, 210, { borderRadius: 14, backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.6) 6px, transparent 7px)", backgroundSize: "28px 28px", opacity: 0.8 })} />
      <div style={abs(M.tray.x - 14, M.tray.y - 14, M.tray.w + 28, M.tray.h + 28, { borderRadius: 24, background: "#0A0B0E" })} />
      <div style={abs(M.tray.x, M.tray.y, M.tray.w, M.tray.h, { borderRadius: 14, overflow: "hidden", background: "linear-gradient(180deg, #030405, #1A1D23)" })}>
        {tray}
        <div
          style={abs(0, 0, M.tray.w, M.tray.h, {
            background: "linear-gradient(180deg, #4B515B 0%, #2A2E35 50%, #15171B 100%)",
            transformOrigin: "50% 100%",
            transform: `perspective(1200px) rotateX(${-flap * 62}deg)`,
            boxShadow: "inset 0 4px 0 rgba(255,255,255,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT.display,
            fontWeight: 780,
            fontSize: 64,
            letterSpacing: "0.16em",
            color: "rgba(255,255,255,0.55)",
          })}
        >
          PUSH
        </div>
      </div>
      <div style={abs(40, 2220, M.w - 80, 140, { borderRadius: 14, background: "#0C0D11", backgroundImage: "repeating-linear-gradient(90deg, #2A2E36 0px, #2A2E36 18px, #0C0D11 18px, #0C0D11 34px)", opacity: 0.9 })} />
      {[90, 1110].map((x) => (
        <div key={x} style={abs(x - 50, M.h - 6, 100, 50, { borderRadius: 8, background: "#111317" })} />
      ))}
      <div style={abs(0, 0, M.w, M.h, { borderRadius: 34, pointerEvents: "none", background: "radial-gradient(ellipse at 15% 5%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 45%)" })} />
      {front}
      <div style={abs(-60, M.h - 10, M.w + 200, 80, { background: `radial-gradient(ellipse at 50% 0%, rgba(220,235,255,${0.25 * tube}) 0%, rgba(0,0,0,0) 70%)` })} />
    </div>
  );
};

export const HeaderBrand: React.FC<{ title?: string; tag?: string; color?: string; flick?: number[] }> = ({ title = "REPLIES", tag = "fresh, every single day", color = V.redDeep, flick }) => (
  <div style={abs(0, 0, M.header.w, M.header.h, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 })}>
    <div style={{ fontFamily: FONT.display, fontWeight: 820, fontSize: 230, letterSpacing: "-0.05em", color, lineHeight: 0.9 }}>
      {title.split("").map((ch, i) => (
        <span key={i} style={{ opacity: flick ? flick[i % flick.length] : 1 }}>
          {ch}
        </span>
      ))}
    </div>
    <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 78, color: "#3A2A20", letterSpacing: "-0.01em", lineHeight: 1 }}>{tag}</div>
  </div>
);

export const HeaderOffer: React.FC<{ free: number; url: number; under: number; pay: number }> = ({ free, url, under, pay }) => {
  const payText = "Paise tab, jab kaam kare.";
  const n = Math.round(payText.length * pay);
  return (
    <div style={abs(0, 0, M.header.w, M.header.h, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" })}>
      <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 108, letterSpacing: "-0.05em", color: V.ink, lineHeight: 1, opacity: Math.min(1, free * 1.4), transform: `translateY(${(1 - free) * 30}px) scale(${0.92 + 0.08 * free})` }}>Free mein start karo</div>
      <div style={{ position: "relative", marginTop: 24, fontFamily: FONT.display, fontWeight: 800, fontSize: 138, letterSpacing: "-0.055em", color: V.brand, lineHeight: 1, opacity: Math.min(1, url * 1.4), transform: `scale(${0.85 + 0.15 * url})` }}>
        mailinfra.co
        <div style={abs(6, 146, 680 * under, 12, { borderRadius: 6, background: V.brand })} />
      </div>
      <div style={{ marginTop: 34, height: 92, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 92, letterSpacing: "-0.01em", color: "#3A2A20", lineHeight: 1, whiteSpace: "nowrap" }}>
        <span>{payText.slice(0, n)}</span>
        <span style={{ opacity: 0 }}>{payText.slice(n)}</span>
      </div>
    </div>
  );
};

export const EnvelopeStack: React.FC<{ w?: number; count?: number; label?: string; tag?: string; band?: string; splay?: number; f: number }> = ({ w = 300, count = 18, label = "willowrig.co", tag = "", band = V.red, splay = 0, f }) => {
  const h = w * 0.66;
  const step = 9;
  return (
    <div style={{ position: "relative", width: w, height: h + count * step }}>
      {Array.from({ length: count }, (_, i) => {
        const k = count - 1 - i;
        const dx = (random(`es${k}`) - 0.5) * (10 + splay * 120);
        const rot = (random(`er${k}`) - 0.5) * (3 + splay * 30);
        return (
          <div key={i} style={{ position: "absolute", left: dx, top: k * step, transform: `rotate(${rot}deg)`, filter: `brightness(${1 - k * 0.025})` }}>
            <Envelope w={w} paper={k % 2 ? "#F4F1EA" : "#FFFFFF"} line="#3A3F48" />
          </div>
        );
      })}
      <div style={abs(-12, h * 0.36, w + 24, 64, { background: band, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 44, color: "#FFFFFF", letterSpacing: "-0.03em", boxShadow: "3px 6px 10px rgba(0,0,0,0.35)" })}>{label}</div>
      {tag ? <div style={abs(w * 0.55, -70 + Math.sin(f * 0.2) * 3, 210, 76, { background: V.cream, borderRadius: 10, transform: "rotate(8deg)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.hand, fontWeight: 700, fontSize: 46, color: V.ink, boxShadow: "4px 8px 12px rgba(0,0,0,0.4)" })}>{tag}</div> : null}
    </div>
  );
};

export const Padlock: React.FC<{ w?: number; lock: number; color?: string }> = ({ w = 120, lock, color = "#D8A93A" }) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 100 130" style={{ overflow: "visible" }}>
    <path d={`M28 ${62 - (1 - lock) * 26} V36 a22 22 0 0 1 44 0 V${62 - (1 - lock) * 0}`} fill="none" stroke="#B9C0CA" strokeWidth={11} strokeLinecap="round" transform={`translate(${(1 - lock) * -8} ${(1 - lock) * -18})`} />
    <rect x={10} y={56} width={80} height={66} rx={12} fill={color} stroke="#7A5A12" strokeWidth={4} />
    <rect x={18} y={62} width={20} height={52} rx={6} fill="rgba(255,255,255,0.3)" />
    <circle cx={50} cy={84} r={9} fill="#3A2A08" />
    <rect x={46} y={86} width={8} height={18} rx={3} fill="#3A2A08" />
  </svg>
);

export const WallCabinet: React.FC<{ lock: number; glow: number; tag: number; f: number }> = ({ lock, glow, tag, f }) => {
  const w = 600;
  const h = 820;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(40, 60, w, h, { background: "rgba(0,0,0,0.55)", filter: "blur(30px)", borderRadius: 20 })} />
      <div style={abs(0, 0, w, h, { borderRadius: 20, background: "linear-gradient(135deg, #5C4632 0%, #3E2C1E 50%, #24180F 100%)", boxShadow: "inset 0 3px 0 rgba(255,255,255,0.18)" })} />
      <div style={abs(36, 36, w - 72, h - 72, { borderRadius: 10, background: "linear-gradient(180deg, #2B1B12, #170E09)", boxShadow: "inset 0 10px 20px rgba(0,0,0,0.8)" })} />
      <div style={abs(36, 36, w - 72, h - 72, { borderRadius: 10, background: `radial-gradient(ellipse at 50% 40%, rgba(255,214,140,${0.5 * glow}) 0%, rgba(0,0,0,0) 65%)` })} />
      <div style={abs(70, 560, w - 140, 26, { background: "linear-gradient(180deg, #8A6A48, #4A3320)", borderRadius: 4, boxShadow: "0 10px 16px rgba(0,0,0,0.6)" })} />
      <div style={abs((w - 262 * 1.15) / 2, 560 - 244 * 1.15 - 4, 262 * 1.15, 244 * 1.15)}>
        <div style={{ transform: "scale(1.15)", transformOrigin: "0 0" }}>
          <Packet kind="main" id="cab" />
        </div>
      </div>
      <div style={abs(36, 36, w - 72, h - 72, { borderRadius: 10, background: "linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 35%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.08) 100%)", border: "4px solid rgba(255,255,255,0.15)" })} />
      <div style={abs(80, 620, w - 160, 110, { borderRadius: 12, background: V.cream, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "4px 8px 10px rgba(0,0,0,0.5)" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 46, color: V.ink, letterSpacing: "-0.03em", lineHeight: 1.05 }}>main domain</div>
        <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 34, color: V.grey, letterSpacing: "-0.02em", lineHeight: 1.1 }}>invoices, team mail</div>
      </div>
      <div style={abs(w - 24, h * 0.42, 48, 150, { borderRadius: 8, background: "linear-gradient(90deg, #D3D7DE, #6E747E)" })} />
      <div style={abs(w - 100, h * 0.42 + 60, 0, 0)}>
        <div style={{ transform: `translate(0, 0) rotate(${(1 - lock) * -14}deg)` }}>
          <Padlock w={190} lock={lock} />
        </div>
      </div>
      {tag > 0 ? (
        <div style={abs(w - 120, h * 0.42 + 300, 0, 0)}>
          <div style={{ transformOrigin: "50% 0", transform: `rotate(${Math.sin(f * 0.08) * 4 - 6}deg) scale(${tag})` }}>
            <svg width={60} height={60} style={{ position: "absolute", left: 40, top: -40 }}>
              <path d="M10 0 Q 30 30 30 50" fill="none" stroke="#C9B58A" strokeWidth={4} />
            </svg>
            <div style={{ width: 190, height: 96, borderRadius: 14, background: V.green, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: FONT.display, fontWeight: 780, fontSize: 48, color: "#FFFFFF", boxShadow: "6px 10px 14px rgba(0,0,0,0.5)", letterSpacing: "-0.03em" }}>
              <svg width={40} height={40} viewBox="0 0 40 40">
                <path d="M8 21 L17 30 L33 11" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              safe
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const ReplyCard: React.FC<{ name: string; initials: string; role: string; subject: string; text: string; w?: number; tick?: number }> = ({ name, initials, role, subject, text, w = 900, tick = 1 }) => (
  <div style={{ position: "relative", width: w, borderRadius: 30, background: "#FFFFFF", boxShadow: "14px 24px 40px rgba(0,0,0,0.55)", overflow: "hidden" }}>
    <div style={abs(0, 0, 18, 2000, { background: V.green })} />
    <div style={{ padding: "36px 44px 40px 60px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 104, height: 104, borderRadius: "50%", background: "#1D3557", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: 44 }}>{initials}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 52, color: V.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 520, fontSize: 40, color: V.grey, lineHeight: 1.2 }}>{role}</div>
        </div>
        <div style={{ width: 92, height: 92, borderRadius: "50%", background: V.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})`, boxShadow: "0 6px 14px rgba(15,122,66,0.5)" }}>
          <svg width={52} height={52} viewBox="0 0 52 52">
            <path d="M11 27 L22 38 L42 15" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ marginTop: 22, fontFamily: FONT.ui, fontWeight: 560, fontSize: 40, color: V.grey, letterSpacing: "-0.01em" }}>{subject}</div>
      <div style={{ marginTop: 14, fontFamily: FONT.ui, fontWeight: 760, fontSize: 80, color: V.ink, letterSpacing: "-0.035em", lineHeight: 1.05 }}>{text}</div>
    </div>
  </div>
);

export const ServiceTag: React.FC<{ rows: number[]; warm: number; limit: number; w?: number }> = ({ rows, warm, limit, w = 860 }) => {
  const kinds: Kind[] = ["try", "get", "email"];
  return (
    <div style={{ position: "relative", width: w, borderRadius: 28, background: "#FFFFFF", boxShadow: "14px 24px 40px rgba(0,0,0,0.55)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "30px 40px 24px", borderBottom: "3px solid #EDEFF3" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300 }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: V.grey }}>machine check</div>
      </div>
      <div style={{ padding: "12px 40px 16px" }}>
        {kinds.map((k, i) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 0", borderBottom: "2px solid #F1F2F5" }}>
            <div style={{ width: 26, height: 26, borderRadius: 13, background: BAG[k].band }} />
            <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: V.ink, letterSpacing: "-0.02em" }}>{DOMAIN[k]}</div>
            <div style={{ padding: "8px 22px", borderRadius: 30, background: rows[i]! > 0.5 ? V.green : "#E5E7EB", color: "#FFFFFF", fontFamily: FONT.ui, fontWeight: 720, fontSize: 38, transform: `scale(${0.85 + 0.15 * rows[i]!})` }}>Healthy</div>
          </div>
        ))}
        <div style={{ display: "flex", gap: 20, padding: "22px 0 10px" }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 16, fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: V.ink }}>
            <div style={{ width: 92, height: 52, borderRadius: 26, background: warm > 0.5 ? V.green : "#D5D8DE", position: "relative" }}>
              <div style={{ position: "absolute", top: 6, left: 6 + 40 * warm, width: 40, height: 40, borderRadius: 20, background: "#FFFFFF", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }} />
            </div>
            Warm-up on
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: V.ink, opacity: 0.3 + 0.7 * limit }}>
            {[0, 1, 2].map((n) => (
              <div key={n} style={{ width: 18, height: 40, borderRadius: 4, background: n < 2 ? V.green : "#D5D8DE" }} />
            ))}
            Daily limit
          </div>
        </div>
      </div>
    </div>
  );
};

export const WaterCooler: React.FC<{ w?: number; f: number }> = ({ w = 360, f }) => {
  const h = w * 3.4;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(w * 0.1, h * 0.05, w * 1.1, h, { background: "rgba(0,0,0,0.5)", filter: "blur(30px)" })} />
      <div style={abs(w * 0.12, 0, w * 0.76, h * 0.36, { borderRadius: `${w * 0.3}px ${w * 0.3}px ${w * 0.1}px ${w * 0.1}px`, background: "linear-gradient(90deg, rgba(120,190,255,0.55), rgba(190,230,255,0.85) 35%, rgba(70,140,220,0.6))", boxShadow: "inset 0 0 30px rgba(255,255,255,0.4)" })} />
      <div style={abs(w * 0.12, h * 0.12 + Math.sin(f * 0.04) * 3, w * 0.76, 6, { background: "rgba(255,255,255,0.6)" })} />
      <div style={abs(0, h * 0.35, w, h * 0.65, { borderRadius: w * 0.06, background: "linear-gradient(90deg, #E9ECF1, #B7BEC9 60%, #7F8794)" })} />
      <div style={abs(w * 0.2, h * 0.45, w * 0.6, h * 0.14, { borderRadius: 10, background: "#1A1D23" })} />
      <div style={abs(w * 0.28, h * 0.47, w * 0.12, w * 0.12, { borderRadius: "50%", background: "#3B82F6" })} />
      <div style={abs(w * 0.6, h * 0.47, w * 0.12, w * 0.12, { borderRadius: "50%", background: "#EF4444" })} />
    </div>
  );
};

export const Plant: React.FC<{ w?: number; f: number }> = ({ w = 420, f }) => (
  <svg width={w} height={w * 2} viewBox="0 0 200 400" style={{ overflow: "visible" }}>
    {Array.from({ length: 9 }, (_, i) => {
      const a = -70 + i * 17 + Math.sin(f * 0.03 + i) * 2;
      const len = 150 + (i % 3) * 40;
      const rad = (a * Math.PI) / 180;
      const x2 = 100 + Math.sin(rad) * len;
      const y2 = 270 - Math.cos(rad) * len;
      return <path key={i} d={`M100 270 Q ${100 + Math.sin(rad) * len * 0.4 - 20} ${270 - Math.cos(rad) * len * 0.7} ${x2} ${y2}`} fill="none" stroke={i % 2 ? "#1F5C3A" : "#2E7A4C"} strokeWidth={22} strokeLinecap="round" />;
    })}
    <path d="M52 260 H148 L136 392 H64 Z" fill="#8C4B2E" />
    <rect x={46} y={252} width={108} height={22} rx={6} fill="#A85C38" />
  </svg>
);

export const Bin: React.FC<{ w?: number }> = ({ w = 300 }) => (
  <div style={{ position: "relative", width: w, height: w * 1.3 }}>
    <div style={abs(w * 0.08, w * 0.1, w, w * 1.25, { background: "rgba(0,0,0,0.5)", filter: "blur(20px)" })} />
    <div style={abs(0, 0, w, w * 1.3, { clipPath: "polygon(0 0, 100% 0, 90% 100%, 10% 100%)", background: "linear-gradient(90deg, #4A505A, #2A2E35 60%, #15171B)" })} />
    <div style={abs(-8, 0, w + 16, 24, { borderRadius: 8, background: "#6A717C" })} />
    <div style={abs(w * 0.3, -40, w * 0.4, 60, { background: "#F4F1EA", transform: "rotate(-14deg)", borderRadius: 4 })} />
  </div>
);

export const Extinguisher: React.FC<{ w?: number }> = ({ w = 170 }) => (
  <div style={{ position: "relative", width: w, height: w * 3.6 }}>
    <div style={abs(w * 0.3, -w * 0.4, w * 0.5, w * 0.5, { borderRadius: 10, background: "#20232A" })} />
    <div style={abs(0, 0, w, w * 3.6, { borderRadius: `${w * 0.45}px ${w * 0.45}px ${w * 0.15}px ${w * 0.15}px`, background: "linear-gradient(90deg, #FF5A4C, #C81E14 55%, #7A0E09)" })} />
    <div style={abs(w * 0.15, w * 1.2, w * 0.7, w * 0.9, { borderRadius: 8, background: "#F4F1EA" })} />
  </div>
);

export const NoticeBoard: React.FC<{ w?: number }> = ({ w = 520 }) => {
  const h = w * 0.72;
  const notes = [
    { x: 0.08, y: 0.1, w: 0.36, h: 0.4, c: "#FFF4B8", r: -4 },
    { x: 0.52, y: 0.08, w: 0.4, h: 0.32, c: "#FFFFFF", r: 3 },
    { x: 0.14, y: 0.56, w: 0.3, h: 0.34, c: "#CDE7FF", r: 2 },
    { x: 0.54, y: 0.48, w: 0.36, h: 0.42, c: "#FFD9D2", r: -3 },
  ];
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(20, 30, w, h, { background: "rgba(0,0,0,0.5)", filter: "blur(18px)" })} />
      <div style={abs(0, 0, w, h, { borderRadius: 10, background: "#8B6A45", boxShadow: "inset 0 0 0 16px #5A4128" })} />
      {notes.map((n, i) => (
        <div key={i} style={abs(n.x * w, n.y * h, n.w * w, n.h * h, { background: n.c, transform: `rotate(${n.r}deg)`, boxShadow: "3px 6px 8px rgba(0,0,0,0.35)" })}>
          {[0, 1, 2].map((l) => (
            <div key={l} style={abs(14, 22 + l * 22, n.w * w - 40 - l * 14, 6, { background: "rgba(0,0,0,0.18)", borderRadius: 3 })} />
          ))}
          <div style={abs(n.w * w * 0.5 - 8, -6, 16, 16, { borderRadius: 8, background: i % 2 ? "#E5322B" : "#2870BC" })} />
        </div>
      ))}
    </div>
  );
};

export const NightWindow: React.FC<{ w?: number; h?: number; f: number }> = ({ w = 700, h = 900, f }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(-24, -24, w + 48, h + 48, { borderRadius: 10, background: "#252C38" })} />
    <div style={abs(0, 0, w, h, { overflow: "hidden", background: "linear-gradient(180deg, #0B1530 0%, #1B2547 60%, #33304F 100%)" })}>
      {Array.from({ length: 9 }, (_, i) => {
        const bw = 60 + random(`bw${i}`) * 90;
        const bh = 200 + random(`bh${i}`) * 420;
        const x = i * 80 - 20;
        return (
          <div key={i} style={abs(x, h - bh, bw, bh, { background: "#0A0F1E" })}>
            {Array.from({ length: 14 }, (_, k) => (
              <div key={k} style={abs(10 + (k % 3) * 18, 14 + Math.floor(k / 3) * 34, 10, 16, { background: random(`lw${i}-${k}`) > 0.55 ? `rgba(255,210,130,${0.5 + 0.3 * Math.sin(f * 0.02 + k)})` : "transparent" })} />
            ))}
          </div>
        );
      })}
      <div style={abs(0, 0, w, h, { background: "linear-gradient(125deg, rgba(255,255,255,0.12), rgba(255,255,255,0) 40%)" })} />
    </div>
    <div style={abs(w / 2 - 10, 0, 20, h, { background: "#252C38" })} />
    <div style={abs(0, h / 2 - 10, w, 20, { background: "#252C38" })} />
  </div>
);

export const DrinksMachine: React.FC<{ f: number }> = ({ f }) => {
  const w = 1100;
  const h = 2400;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(0, 0, w, h, { borderRadius: 30, background: "linear-gradient(135deg, #3A4352 0%, #262C37 50%, #161A21 100%)" })} />
      <div style={abs(50, 60, w - 100, 1500, { borderRadius: 12, background: `rgba(200,225,255,${0.55 * buzz(f, "dm")})`, overflow: "hidden" })}>
        {Array.from({ length: 5 }, (_, r) =>
          Array.from({ length: 5 }, (_, c) => (
            <div key={`${r}${c}`} style={abs(40 + c * 200, 60 + r * 290, 110, 230, { borderRadius: "40px 40px 16px 16px", background: ["#E5322B", "#2870BC", "#F4C431", "#25C46E", "#F07A2A"][(r + c) % 5], boxShadow: "inset -14px 0 0 rgba(0,0,0,0.2), inset 12px 0 0 rgba(255,255,255,0.25)" })} />
          )),
        )}
      </div>
      <div style={abs(50, 1640, w - 100, 300, { borderRadius: 12, background: "#0B0D11" })} />
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const MachineCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1222 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(8,10,14,0.94)", border: `3px solid rgba(255,181,71,0.8)`, borderRadius: 22, padding: "10px 32px 14px 24px", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>
        <div style={{ width: 18, height: 18, borderRadius: 4, background: V.amber, boxShadow: `0 0 14px ${V.amber}`, opacity: 0.6 + 0.4 * Math.abs(Math.sin(f * 0.12)) }} />
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFF6E6" : "rgba(255,246,230,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Thump: React.FC<{ p: number; color?: string }> = ({ p, color = "rgba(255,255,255,0.9)" }) => (
  <svg width={600} height={600} viewBox="-300 -300 600 600" style={{ overflow: "visible", opacity: 1 - p }}>
    {[0, 1, 2].map((k) => (
      <circle key={k} cx={0} cy={0} r={40 + p * (180 + k * 70)} fill="none" stroke={color} strokeWidth={10 - k * 3} />
    ))}
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const r0 = 60 + p * 140;
      const r1 = r0 + 70;
      return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={color} strokeWidth={10} strokeLinecap="round" />;
    })}
  </svg>
);

export const Counter: React.FC<{ w?: number; f: number }> = ({ w = 760, f }) => {
  const h = 860;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(30, 40, w, h, { background: "rgba(0,0,0,0.5)", filter: "blur(24px)" })} />
      <div style={abs(0, 60, w, h - 60, { background: "linear-gradient(135deg, #3C4250 0%, #272C36 60%, #181B22 100%)" })} />
      <div style={abs(-20, 40, w + 40, 34, { borderRadius: 6, background: "linear-gradient(180deg, #C9CDD4, #7E8692)" })} />
      {[0, 1].map((i) => (
        <div key={i} style={abs(30 + i * (w / 2), 110, w / 2 - 60, h - 180, { borderRadius: 8, border: "4px solid rgba(255,255,255,0.08)" })}>
          <div style={abs(i ? 20 : w / 2 - 110, (h - 180) / 2 - 40, 16, 80, { borderRadius: 8, background: "#9AA1AC" })} />
        </div>
      ))}
      <div style={abs(80, -150, 170, 190, { borderRadius: "40px 40px 16px 16px", background: "linear-gradient(90deg, #E9ECF1, #8C939E)" })}>
        <div style={abs(150, 40, 60, 90, { borderRadius: 30, border: "14px solid #8C939E", borderLeft: "none" })} />
        <div style={abs(60, -20, 50, 24, { borderRadius: 10, background: "#2A2E36" })} />
      </div>
      {[0, 1].map((i) => (
        <div key={i} style={abs(360 + i * 170, -86, 110, 126, { borderRadius: "10px 10px 26px 26px", background: i ? "#E5322B" : "#F4F1EA", boxShadow: "inset -14px 0 0 rgba(0,0,0,0.15)" })}>
          <div style={abs(100, 30, 40, 56, { borderRadius: 20, border: `10px solid ${i ? "#E5322B" : "#F4F1EA"}`, borderLeft: "none" })} />
          {i === 0 ? <div style={abs(30, -50 - Math.sin(f * 0.07) * 6, 10, 40, { borderRadius: 5, background: "rgba(255,255,255,0.18)", filter: "blur(4px)" })} /> : null}
        </div>
      ))}
    </div>
  );
};

export const CeilingLamp: React.FC<{ w?: number; f: number }> = ({ w = 1400, f }) => (
  <div style={{ position: "relative", width: w, height: 120 }}>
    <div style={abs(0, 0, w, 70, { borderRadius: 12, background: "linear-gradient(180deg, #3A404B, #1C2027)" })} />
    <div style={abs(30, 56, w - 60, 30, { borderRadius: 15, background: `rgba(240,246,255,${0.85 * buzz(f, "cl")})`, boxShadow: `0 0 60px rgba(220,235,255,${0.6 * buzz(f, "cl")})` })} />
  </div>
);

export const SpamHeader: React.FC<{ f: number; p: number; title?: string; tag?: string }> = ({ f, p, title = "SPAM", tag = "machine ko bharosa nahi" }) => (
  <div style={abs(0, 0, M.header.w, M.header.h, { background: "radial-gradient(ellipse at 50% 45%, #3A0806 0%, #160302 75%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 })}>
    <div style={{ fontFamily: FONT.display, fontWeight: 840, fontSize: 250, letterSpacing: "-0.04em", lineHeight: 0.9, color: V.red, opacity: p * (Math.floor(f / 9) % 5 === 0 ? 0.75 : 1), textShadow: `0 0 30px ${V.red}, 0 0 80px rgba(255,40,30,0.7)`, transform: `scale(${1.12 - 0.12 * p})` }}>{title}</div>
    <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 58, letterSpacing: "-0.02em", color: "#FFB3AA", opacity: p }}>{tag}</div>
  </div>
);
