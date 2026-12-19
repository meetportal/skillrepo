import { AbsoluteFill } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, lin } from "../craft";

export const WALL = "#F1E9DA";
export const PANEL = "#E6DCC8";
export const INK = "#22262E";
export const BELT = "#2E333D";
export const STEEL = "#A3ACB8";
export const STEEL_DARK = "#6B7380";
export const YELLOW = "#F2B230";
export const RED = "#E2413B";
export const GREEN = "#2FB36B";
export const BLUE = "#2870BC";
export const ORANGE = "#E88838";
export const TEAL = "#1F8A8A";
export const FLOOR = "#3A3F4B";
export const PAPER = "#FFFDF7";

export const FactoryWall: React.FC = () => (
  <AbsoluteFill style={{ background: WALL }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(90deg, rgba(34,38,46,0.06) 3px, transparent 3px)`, backgroundSize: "270px 100%" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 170, height: 34, background: STEEL, boxShadow: `inset 0 -8px 0 ${STEEL_DARK}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 214, height: 18, background: TEAL, opacity: 0.85 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1660, bottom: 0, background: FLOOR }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1660, height: 26, background: `repeating-linear-gradient(-45deg, ${YELLOW} 0 26px, ${INK} 26px 52px)` }} />
  </AbsoluteFill>
);

export const TitlePlate: React.FC<{ f: number; at: number; text: string; color?: string; x?: number; y?: number }> = ({ f, at, text, color = INK, x = 60, y = 262 }) => {
  const k = expoOut(lin(f, at, at + 12));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateY(${(1 - k) * -40}px)`, opacity: k, display: "flex", alignItems: "center", gap: 18, background: color, color: PAPER, padding: "12px 30px", borderRadius: 14, fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: "0.04em", whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(34,38,46,0.25)" }}>
      <div style={{ width: 26, height: 26, borderRadius: "50%", background: YELLOW }} />
      {text}
    </div>
  );
};

export const Belt: React.FC<{ f: number; x: number; y: number; w: number; speed: number; h?: number; legs?: boolean; offset?: number }> = ({ f, x, y, w, speed, h = 44, legs = true, offset }) => {
  const shift = offset ?? f * speed;
  const rollers = Math.floor(w / 110);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      {legs &&
        [0.12, 0.5, 0.88].map((p) => (
          <div key={p} style={{ position: "absolute", left: w * p - 14, top: h, width: 28, height: 1660 - y - h, background: STEEL_DARK, borderLeft: `6px solid ${STEEL}` }} />
        ))}
      <div style={{ position: "absolute", inset: 0, borderRadius: h / 2, background: BELT, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0 6px, transparent 6px 46px)", backgroundPosition: `${shift % 46}px 0`, boxShadow: `inset 0 6px 0 rgba(255,255,255,0.12), 0 6px 0 ${INK}` }} />
      {Array.from({ length: rollers }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: (i + 0.5) * (w / rollers) - 15, top: h / 2 - 15, width: 30, height: 30, borderRadius: "50%", background: STEEL, border: `5px solid ${INK}`, boxSizing: "border-box", transform: `rotate(${shift * 3}deg)` }}>
          <div style={{ position: "absolute", left: 8, top: -2, width: 4, height: 24, background: INK }} />
        </div>
      ))}
    </div>
  );
};

export const Envelope: React.FC<{ x: number; y: number; w?: number; seal?: string; tint?: string; rot?: number; opacity?: number }> = ({ x, y, w = 110, seal, tint, rot = 0, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.66, transform: `rotate(${rot}deg)`, opacity }}>
    <svg width={w} height={w * 0.66} viewBox="0 0 100 66" style={{ position: "absolute", inset: 0, overflow: "visible", filter: tint ? `drop-shadow(0 0 10px ${tint})` : undefined }}>
      <rect x={3} y={3} width={94} height={60} rx={7} fill={PAPER} stroke={INK} strokeWidth={6} />
      <path d="M7 9 L50 38 L93 9" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {seal && <circle cx={50} cy={40} r={11} fill={seal} stroke={INK} strokeWidth={4} />}
    </svg>
  </div>
);

export const Hopper: React.FC<{ f: number; x: number; y: number; w?: number; h?: number; label: string; color?: string; shake?: number; at?: number; labelSize?: number }> = ({ f, x, y, w = 260, h = 230, label, color = STEEL, shake = 0, at = -100, labelSize = 44 }) => {
  const k = f < at ? 0 : backOut(clamp((f - at) / 10));
  if (k <= 0) return null;
  const dx = shake ? Math.sin(f * 2.3) * shake : 0;
  return (
    <div style={{ position: "absolute", left: x + dx, top: y, width: w, height: h, transform: `scale(${k})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", inset: 0, background: color, clipPath: "polygon(0 0, 100% 0, 72% 100%, 28% 100%)", boxShadow: `inset 0 -10px 0 ${STEEL_DARK}` }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <polygon points={`3,3 ${w - 3},3 ${w * 0.72 - 2},${h - 3} ${w * 0.28 + 2},${h - 3}`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: "50%", top: h * 0.2, transform: "translateX(-50%)", background: INK, color: PAPER, padding: "4px 16px", borderRadius: 10, fontFamily: SANS, fontWeight: 800, fontSize: labelSize, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

export type ScanState = "idle" | "red" | "green";

export const Scanner: React.FC<{ f: number; x: number; y: number; h?: number; w?: number; state: ScanState; label?: string }> = ({ f, x, y, h = 300, w = 150, state, label }) => {
  const c = state === "red" ? RED : state === "green" ? GREEN : STEEL;
  const pulse = state === "idle" ? 0.2 : 0.45 + 0.25 * Math.sin(f / 3);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h }}>
      <div style={{ position: "absolute", left: 18, right: 18, top: 70, bottom: 0, background: c, opacity: pulse * 0.6, clipPath: "polygon(10% 0, 90% 0, 100% 100%, 0 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 40, width: 26, bottom: -10, background: STEEL, border: `6px solid ${INK}`, borderRadius: 8, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", right: 0, top: 40, width: 26, bottom: -10, background: STEEL, border: `6px solid ${INK}`, borderRadius: 8, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: -10, right: -10, top: 0, height: 74, background: INK, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <div style={{ width: 30, height: 30, borderRadius: "50%", background: c, boxShadow: state === "idle" ? undefined : `0 0 22px ${c}` }} />
        {label && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: PAPER, whiteSpace: "nowrap" }}>{label}</div>}
      </div>
    </div>
  );
};

export const Bin: React.FC<{ f: number; x: number; y: number; w?: number; h?: number; label: string; color?: string; fill: number; flashAt?: number }> = ({ f, x, y, w = 300, h = 250, label, color = RED, fill, flashAt = 1e9 }) => {
  const flash = f >= flashAt && f < flashAt + 16 && Math.floor((f - flashAt) / 3) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      {Array.from({ length: fill }).map((_, i) => (
        <Envelope key={i} x={20 + ((i * 67) % (w - 140))} y={h * 0.32 - 40 - Math.floor((i * 67) / (w - 140)) * 30} w={96} rot={((i * 37) % 30) - 15} />
      ))}
      <div style={{ position: "absolute", left: 0, top: h * 0.32, right: 0, bottom: 0, background: color, border: `6px solid ${INK}`, borderRadius: "0 0 22px 22px", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, color: flash ? YELLOW : PAPER, letterSpacing: "0.06em" }}>{label}</div>
    </div>
  );
};

export const Chute: React.FC<{ x: number; y: number; h: number; w?: number; open: number }> = ({ x, y, h, w = 150, open }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: h }}>
    <div style={{ position: "absolute", inset: 0, background: "rgba(34,38,46,0.14)", borderLeft: `8px solid ${STEEL_DARK}`, borderRight: `8px solid ${STEEL_DARK}` }} />
    <div style={{ position: "absolute", left: -20, top: -8, width: w / 2 + 20, height: 14, background: STEEL, border: `5px solid ${INK}`, transformOrigin: "0 50%", transform: `rotate(${open * 60}deg)` }} />
    <div style={{ position: "absolute", right: -20, top: -8, width: w / 2 + 20, height: 14, background: STEEL, border: `5px solid ${INK}`, transformOrigin: "100% 50%", transform: `rotate(${-open * 60}deg)` }} />
  </div>
);

export const Door: React.FC<{ f: number; x: number; y: number; w: number; h: number; open: number; label: string; lamp?: string; labelAt?: number; popAt?: number }> = ({ f, x, y, w, h, open, label, lamp = GREEN, labelAt = -100, popAt = 1e9 }) => {
  const lk = (f < labelAt ? 0 : backOut(clamp((f - labelAt) / 9))) * (1 + 0.25 * Math.sin(Math.PI * clamp((f - popAt) / 10)));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, background: "#151820", border: `8px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 8, right: 8, top: 8, height: (h - 16) * (1 - open), background: `repeating-linear-gradient(0deg, ${STEEL} 0 22px, ${STEEL_DARK} 22px 26px)` }} />
      <div style={{ position: "absolute", left: "50%", top: -96, transform: `translateX(-50%) scale(${lk})`, background: lamp, color: PAPER, padding: "6px 22px", borderRadius: 12, fontFamily: SANS, fontWeight: 900, fontSize: 52, border: `6px solid ${INK}`, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

export const Machine: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; label: string; color: string; kind: "oven" | "gate" | "stamp"; lanes?: number[]; outAt?: number }> = ({ f, at, x, y, w, h, label, color, kind, lanes = [], outAt = 1e9 }) => {
  const k = f < at ? 0 : backOut(clamp((f - at) / 10));
  if (k <= 0 || f >= outAt) return null;
  const drop = (1 - k) * -700;
  return (
    <div style={{ position: "absolute", left: x, top: y + drop, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, background: color, border: `8px solid ${INK}`, borderRadius: 24, boxSizing: "border-box", boxShadow: "0 12px 0 rgba(34,38,46,0.25)" }} />
      {lanes.map((ly) => (
        <div key={ly} style={{ position: "absolute", left: -4, right: -4, top: ly - y - 96, height: 120, background: "#1B1E25", borderTop: `6px solid ${INK}`, borderBottom: `6px solid ${INK}` }}>
          {kind === "oven" && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, rgba(232,136,56,${0.55 + 0.25 * Math.sin(f / 4 + ly)}), transparent)` }} />}
          {kind === "gate" && <div style={{ position: "absolute", left: "50%", top: 0, width: 14, marginLeft: -7, height: Math.floor(f / 15) % 2 ? 110 : 30, background: YELLOW, borderBottom: `6px solid ${INK}` }} />}
        </div>
      ))}
      <div style={{ position: "absolute", left: "50%", top: 22, transform: "translateX(-50%)", background: INK, color: PAPER, padding: "6px 18px", borderRadius: 12, fontFamily: SANS, fontWeight: 800, fontSize: 44, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

export const Beacon: React.FC<{ f: number; x: number; y: number; on: boolean; color?: string }> = ({ f, x, y, on, color = RED }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 70, height: 90 }}>
    {on && <div style={{ position: "absolute", left: -160, top: -100, width: 390, height: 290, background: `conic-gradient(from ${f * 24}deg at 50% 50%, ${color}55 0deg, transparent 50deg, transparent 180deg, ${color}55 180deg, transparent 230deg)`, borderRadius: "50%" }} />}
    <div style={{ position: "absolute", left: 8, top: 0, width: 54, height: 60, borderRadius: "27px 27px 6px 6px", background: on ? color : STEEL, border: `6px solid ${INK}`, boxSizing: "border-box" }} />
    <div style={{ position: "absolute", left: 0, top: 56, width: 70, height: 26, background: INK, borderRadius: 6 }} />
  </div>
);

export type Item = { id: number; spawn: number; x: number; age: number };

export const beltItems = (f: number, spawns: number[], x0: number, speed: number, x1: number) =>
  spawns.map((s, id) => ({ id, spawn: s, age: f - s, x: x0 + (f - s) * speed })).filter((it) => it.age >= 0 && it.x <= x1);

export const spawnTimes = (from: number, to: number, every: number, phase = 0) => {
  const out: number[] = [];
  for (let s = from + phase; s < to; s += every) out.push(s);
  return out;
};
