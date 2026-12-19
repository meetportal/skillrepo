import { AbsoluteFill } from "remotion";
import {  SANS, SERIF } from "../../lib/brand";
import { expoOut, inOut, jit, lin, step, typed } from "../craft";

export const DESK = "#E2474D";
export const CREAM = "#F6F1E8";
export const SCREEN = "#857B72";
export const SLEEVE = "#F289A6";
export const SKIN = "#F0C3A0";
export const INK = "#1D1B1A";
export const PAPER = "drop-shadow(0 10px 0 rgba(120,20,30,0.28))";

export const LX = 110;
export const LW = 860;
export const LID_Y = 560;
export const LID_H = 500;
export const DECK_Y = LID_Y + LID_H;
export const DECK_H = 430;
export const SX = LX + 44;
export const SY = LID_Y + 40;
export const SW = LW - 88;
export const SH = LID_H - 80;

export const Cursor: React.FC<{ f: number }> = ({ f }) => <span style={{ display: "inline-block", width: 6, height: "0.9em", marginLeft: 6, background: CREAM, opacity: Math.floor(f / 8) % 2 ? 0 : 1, verticalAlign: "-0.1em" }} />;

export const Envelope: React.FC<{ w: number; color?: string }> = ({ w, color = CREAM }) => (
  <svg width={w} height={w * 0.66} viewBox="0 0 120 80" style={{ display: "block", filter: "drop-shadow(0 4px 0 rgba(0,0,0,0.2))" }}>
    <rect x={2} y={2} width={116} height={76} rx={8} fill={color} />
    <path d="M4 6 L60 46 L116 6" stroke="#B8AE9F" strokeWidth={5} fill="none" strokeLinejoin="round" />
  </svg>
);

export const Mug: React.FC<{ f: number; kind: "plain" | "heart"; heat: number; x?: number; y?: number }> = ({ f, kind, heat, x = 40, y = 300 }) => {
  const sf = step(f, 3);
  const body = kind === "heart" ? "#F07A3A" : "#F6C93C";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 220, height: 220 }}>
      {[0, 1, 2, 3].slice(0, 2 + Math.round(heat * 2)).map((i) => {
        const life = ((sf + i * 9) % 36) / 36;
        return (
          <div key={i} style={{ position: "absolute", left: 60 + (i % 2 ? 40 : -10) + jit(sf, `st${i}`, 6), top: 20 - life * 300, width: 70 + heat * 30, height: 50 + heat * 20, borderRadius: 40, background: "#FFFFFF", opacity: (1 - life) * 0.95, filter: PAPER, boxShadow: "30px 10px 0 -6px #fff, -24px 14px 0 -10px #fff" }} />
        );
      })}
      <div style={{ position: "absolute", left: 20, top: 40, width: 170, height: 170, borderRadius: "50%", background: body, filter: PAPER }} />
      <div style={{ position: "absolute", left: 42, top: 62, width: 126, height: 126, borderRadius: "50%", background: kind === "heart" ? "#6B3B22" : "#5A3420" }} />
      {kind === "heart" && <div style={{ position: "absolute", left: 74, top: 96, fontSize: 60, lineHeight: 1, color: "#F6C93C" }}>♥</div>}
      <div style={{ position: "absolute", left: 178, top: 102, width: 54, height: 42, borderRadius: 18, border: `14px solid ${body}`, borderLeft: "none" }} />
    </div>
  );
};

export const Notebook: React.FC = () => (
  <div style={{ position: "absolute", left: 830, top: 300, width: 280, height: 360, transform: "rotate(18deg)", background: "#FBF8F1", filter: PAPER, padding: 24 }}>
    {[0, 1, 2].map((r) => (
      <div key={r} style={{ display: "flex", gap: 12, marginBottom: 18 }}>
        {[0, 1].map((c) => (
          <div key={c} style={{ width: 100, height: 80, border: "4px solid #3A3A3A", borderRadius: 6, background: r === 1 && c === 0 ? "rgba(40,112,188,0.25)" : "transparent" }} />
        ))}
      </div>
    ))}
    <div style={{ position: "absolute", left: -80, top: 380, width: 300, height: 26, background: "#7FB54A", borderRadius: 13, transform: "rotate(-28deg)" }} />
    <div style={{ position: "absolute", left: -40, top: 430, width: 260, height: 24, background: "#8A4B2A", borderRadius: 12, transform: "rotate(-14deg)" }} />
  </div>
);

export const Bin: React.FC<{ f: number; inAt: number; outAt: number; label?: string; x?: number; y?: number }> = ({ f, inAt, outAt, label = "SPAM", x = 830, y = 1540 }) => {
  const inP = expoOut(lin(f, inAt - 6, inAt + 6));
  const out = expoOut(lin(f, outAt - 4, outAt + 8));
  if (inP <= 0 || out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateX(${(1 - inP) * 400 + out * 400}px)` }}>
      <div style={{ width: 230, height: 230, borderRadius: "50%", background: "#3B3F4A", filter: PAPER, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 186, height: 186, borderRadius: "50%", background: "#23262E", backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0 4px, transparent 4px 20px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.12) 0 4px, transparent 4px 20px)" }} />
      </div>
      <div style={{ position: "absolute", left: -60, right: -60, top: -86, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "4px 22px 8px", borderRadius: 16, background: INK, fontFamily: SANS, fontWeight: 900, fontSize: Math.min(60, (300 / Math.max(1, label.length)) * 1.6), color: CREAM, whiteSpace: "nowrap", lineHeight: 1.1 }}>{label}</div>
      </div>
    </div>
  );
};

export const Hands: React.FC<{ f: number; typing: boolean; reach?: number }> = ({ f, typing, reach = 0 }) => {
  const sf = step(f, 2);
  const side = (k: number) => {
    const lift = typing ? (Math.floor(sf / 2 + k) % 2 ? -24 : 0) : 0;
    return lift + jit(sf, `h${k}`, typing ? 3 : 1);
  };
  const arm = (x: number, rot: number, k: number) => (
    <div key={k} style={{ position: "absolute", left: x, top: 1260 + side(k) - reach * 60, transform: `rotate(${rot}deg)`, transformOrigin: "50% 0%", filter: PAPER }}>
      <div style={{ position: "relative", width: 170, height: 760 }}>
        <div style={{ position: "absolute", left: 22, top: 150, width: 126, height: 640, background: SLEEVE, borderRadius: "40px 40px 0 0" }} />
        <div style={{ position: "absolute", left: 16, top: 140, width: 138, height: 46, background: "#FFFFFF", borderRadius: 14 }} />
        <div style={{ position: "absolute", left: 26, top: 0, width: 118, height: 160, background: SKIN, borderRadius: "48px 48px 30px 30px" }} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: 26 + i * 28, top: -38 + (i === 1 || i === 2 ? -8 : 4) + (typing && Math.floor(sf / 2 + i + k) % 3 === 0 ? 18 : 0), width: 26, height: 70, background: SKIN, borderRadius: 13 }} />
        ))}
        {[1, 2].map((i) => (
          <div key={`r${i}`} style={{ position: "absolute", left: 32 + i * 28, top: -30, width: 14, height: 14, borderRadius: 5, background: "#F6C93C", opacity: 0 }} />
        ))}
      </div>
    </div>
  );
  return (
    <>
      {arm(290, 10, 0)}
      {arm(620, -10, 1)}
    </>
  );
};

export const Keyboard: React.FC = () => (
  <div style={{ position: "absolute", left: LX, top: DECK_Y, width: LW, height: DECK_H, background: "#E7E3DA", borderRadius: "0 0 40px 40px", filter: PAPER, padding: "34px 50px" }}>
    {[0, 1, 2, 3].map((r) => (
      <div key={r} style={{ display: "flex", gap: 12, marginBottom: 12, paddingLeft: r * 14 }}>
        {Array.from({ length: 12 - (r === 3 ? 4 : 0) }).map((_, i) => (
          <div key={i} style={{ width: r === 3 && i === 3 ? 260 : 50, height: 46, borderRadius: 10, background: "#F7F4EE", boxShadow: "0 4px 0 #C9C4B9" }} />
        ))}
      </div>
    ))}
    <div style={{ position: "absolute", left: LW / 2 - 130, bottom: 30, width: 260, height: 110, borderRadius: 16, background: "#DCD7CC" }} />
  </div>
);

export const Lid: React.FC<{ children: React.ReactNode; bg: string }> = ({ children, bg }) => (
  <div style={{ position: "absolute", left: LX, top: LID_Y, width: LW, height: LID_H, background: "#D8D3C9", borderRadius: "40px 40px 0 0", filter: PAPER }}>
    <div style={{ position: "absolute", left: 44, top: 40, width: SW, height: SH, borderRadius: 18, background: bg, overflow: "hidden" }}>
      {children}
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.08) 1px, transparent 1.4px)", backgroundSize: "6px 6px" }} />
    </div>
  </div>
);

export const Lines: React.FC<{ f: number; lines: { text: string; at: number; color?: string; size?: number; font?: string }[] }> = ({ f, lines }) => {
  const last = [...lines].reverse().find((l) => f >= l.at - 2);
  return (
    <div style={{ position: "absolute", left: 50, top: 50, right: 40, display: "flex", flexDirection: "column", gap: 10 }}>
      {lines.map((l) =>
        f >= l.at - 2 ? (
          <div key={l.text} style={{ fontFamily: l.font ?? SANS, fontStyle: l.font === SERIF ? "italic" : "normal", fontWeight: 700, fontSize: l.size ?? 68, lineHeight: 1.12, color: l.color ?? CREAM }}>
            {typed(l.text, f, l.at - 2, 1.4)}
            {last === l && <Cursor f={f} />}
          </div>
        ) : null,
      )}
    </div>
  );
};

export const Tags: React.FC<{ f: number; names: string[]; at: number; outAt: number; x?: number; y?: number; gap?: number }> = ({ f, names, at, outAt, x = 300, y = 250, gap = 4 }) => {
  const out = inOut(lin(f, outAt - 6, outAt + 10));
  return (
    <>
      {names.map((n, i) => {
        const p = expoOut(lin(f, at + i * gap - 4, at + i * gap + 6));
        return (
          <div key={n} style={{ position: "absolute", left: x + i * 22, top: y + i * 84, opacity: p > 0 && out < 1 ? 1 : 0, transform: `translateX(${(1 - p) * 500 + out * 900}px) rotate(${-6 + i * 5}deg)`, padding: "10px 24px", background: CREAM, borderRadius: 12, fontFamily: SANS, fontWeight: 700, fontSize: 44, color: INK, filter: PAPER }}>
            {n}
          </div>
        );
      })}
    </>
  );
};
