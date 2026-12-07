import { AbsoluteFill, random } from "remotion";
import { C, SANS, SERIF } from "../../lib/brand";
import { backOut, clamp, expoOut, lin } from "../craft";

export const PURPLE = "linear-gradient(160deg, #9A4EE0 0%, #7330C4 55%, #4F1E92 100%)";
export const TEAL = "linear-gradient(160deg, #1D8E8E 0%, #0E6A72 60%, #084A55 100%)";
export const WIN = "#C6C6C6";
export const TITLE = "linear-gradient(90deg, #0A1F8F, #2F7FD8)";
export const BEVEL = "inset 3px 3px 0 #FFFFFF, inset -3px -3px 0 #6E6E6E";
export const SW = 800;
export const SH = 600;

export const Win: React.FC<{ title: string; w: number; children: React.ReactNode; x?: number; y?: number; titleColor?: string; scale?: number }> = ({ title, w, children, x, y, titleColor = TITLE, scale = 1 }) => (
  <div style={{ position: x === undefined ? "relative" : "absolute", left: x, top: y, width: w, background: WIN, boxShadow: `${BEVEL}, 8px 10px 0 rgba(0,0,0,0.35)`, padding: 5, transform: `scale(${scale})`, transformOrigin: "50% 50%" }}>
    <div style={{ height: 64, background: titleColor, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px 0 14px" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: "#fff", whiteSpace: "nowrap", overflow: "hidden" }}>{title}</div>
      <div style={{ display: "flex", gap: 4 }}>
        {["_", "□", "×"].map((s) => (
          <div key={s} style={{ width: 42, height: 40, background: WIN, boxShadow: BEVEL, fontFamily: SANS, fontWeight: 800, fontSize: 28, lineHeight: "38px", textAlign: "center", color: "#111" }}>{s}</div>
        ))}
      </div>
    </div>
    <div style={{ padding: "22px 24px" }}>{children}</div>
  </div>
);

export const Button: React.FC<{ label: string; pressed?: boolean; w?: number }> = ({ label, pressed, w = 200 }) => (
  <div style={{ width: w, height: 76, background: WIN, boxShadow: pressed ? "inset 3px 3px 0 #6E6E6E, inset -3px -3px 0 #FFFFFF" : `${BEVEL}, 0 0 0 3px #111`, fontFamily: SANS, fontWeight: 700, fontSize: 44, lineHeight: "76px", textAlign: "center", color: "#111", transform: pressed ? "translate(2px,2px)" : undefined }}>{label}</div>
);

export const ErrIcon: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FF7A7A, #D21E1E 60%, #8A0E0E)", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: size * 0.62, lineHeight: `${size}px`, textAlign: "center", flexShrink: 0, boxShadow: "0 2px 0 rgba(0,0,0,0.3)" }}>×</div>
);

export const Cursor: React.FC<{ x: number; y: number; down?: boolean }> = ({ x, y, down }) => (
  <svg width={52} height={76} viewBox="0 0 26 38" style={{ position: "absolute", left: x, top: y, transform: `scale(${down ? 0.9 : 1})`, filter: "drop-shadow(2px 3px 0 rgba(0,0,0,0.35))" }}>
    <path d="M1 1 L1 31 L8 24 L13 36 L18 34 L13 22 L23 22 Z" fill="#fff" stroke="#111" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

export const DESKTOP_ICONS = [{ c: "#F6C93C", l: "Inbox" }, { c: "#E8EEF6", l: "Mail" }, { c: "#7FD1F0", l: "Web" }, { c: "#BFC6D0", l: "Bin" }];

export const Icons: React.FC<{ items?: { c: string; l: string }[] }> = ({ items = DESKTOP_ICONS }) => (
  <div style={{ position: "absolute", left: 22, top: 22, display: "flex", flexDirection: "column", gap: 26 }}>
    {items.map((i) => (
      <div key={i.l} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 120 }}>
        <div style={{ width: 74, height: 60, background: i.c, borderRadius: 6, boxShadow: "inset -4px -4px 0 rgba(0,0,0,0.2)" }} />
        {i.l ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "#fff", marginTop: 6 }}>{i.l}</div> : null}
      </div>
    ))}
  </div>
);

export const ERRORS = ["Delivery failed", "Domain flagged", "Reputation low", "No warm-up", "SPF missing", "Rate limit hit", "DKIM not set", "Inbox suspended"];

export const Popup: React.FC<{ i: number; x: number; y: number; w?: number; messages?: string[] }> = ({ i, x, y, w = 470, messages = ERRORS }) => (
  <Win title="Error" w={w} x={x} y={y} titleColor="linear-gradient(90deg, #7A0E0E, #D23A3A)">
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <ErrIcon size={58} />
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: "#111", lineHeight: 1.1 }}>{messages[i % messages.length]}</div>
    </div>
  </Win>
);

export const Bricks: React.FC = () => (
  <AbsoluteFill style={{ background: "#231E2B" }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="brick" width="220" height="110" patternUnits="userSpaceOnUse">
          <rect width="220" height="110" fill="#3A3142" />
          <rect x="4" y="4" width="212" height="47" fill="#4A3F55" />
          <rect x="-106" y="59" width="212" height="47" fill="#433A4E" />
          <rect x="114" y="59" width="212" height="47" fill="#4D4258" />
        </pattern>
      </defs>
      <rect width="100%" height="1300" fill="url(#brick)" />
      <rect y="1300" width="100%" height="620" fill="#1C1720" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${540 + (i - 4) * 40} 1300 L${540 + (i - 4) * 360} 1920`} stroke="rgba(255,255,255,0.06)" strokeWidth={4} />
      ))}
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(190,150,255,0.35) 0%, rgba(30,20,40,0) 45%), radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

export const CRT: React.FC<{ f: number; children: React.ReactNode; rotY: number; rotX: number }> = ({ f, children, rotY, rotX }) => {
  const D = 520;
  const W = 960;
  const H = 820;
  const flicker = 0.94 + random(`fl${Math.floor(f / 2)}`) * 0.06;
  const face = (style: React.CSSProperties) => ({ position: "absolute" as const, ...style });
  return (
    <div style={{ position: "relative", width: W, height: H + 420, transformStyle: "preserve-3d", transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)` }}>
      <div style={face({ left: 0, top: 0, width: W, height: H, background: "linear-gradient(180deg, #E6DFCF, #CFC6B2)", borderRadius: 40, transform: `translateZ(${D / 2}px)`, boxShadow: "inset 0 -14px 0 rgba(0,0,0,0.12)" })}>
        <div style={{ position: "absolute", left: 64, top: 60, width: SW + 32, height: SH + 32, borderRadius: 40, background: "#3B3730", padding: 16 }}>
          <div style={{ position: "relative", width: SW, height: SH, borderRadius: 28, overflow: "hidden", filter: `brightness(${flicker})` }}>
            {children}
            <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 5px)" }} />
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.28), transparent 50%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,0.45) 100%)" }} />
          </div>
        </div>
        <div style={{ position: "absolute", right: 70, bottom: 26, width: 26, height: 26, borderRadius: "50%", background: "#3ADF6A", boxShadow: "0 0 18px #3ADF6A" }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 80 + i * 40, bottom: 30, width: 26, height: 10, background: "#B5AC98", borderRadius: 4 }} />
        ))}
      </div>
      <div style={face({ left: W - D / 2, top: 30, width: D, height: H - 60, background: "linear-gradient(90deg, #BDB4A0, #9E957F)", transform: `rotateY(90deg)`, borderRadius: 30 })} />
      <div style={face({ left: -D / 2, top: 30, width: D, height: H - 60, background: "linear-gradient(90deg, #9E957F, #BDB4A0)", transform: `rotateY(-90deg)`, borderRadius: 30 })} />
      <div style={face({ left: 30, top: -D / 2, width: W - 60, height: D, background: "linear-gradient(180deg, #D9D1BE, #EAE3D3)", transform: `rotateX(90deg)`, borderRadius: 30, backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 8px, transparent 8px 30px)" })} />
      <div style={face({ left: 140, top: H, width: W - 280, height: 70, background: "#CFC6B2", transform: `translateZ(${D / 4}px)` })} />
      <div style={face({ left: -40, top: H + 70, width: W + 80, height: 220, background: "linear-gradient(180deg, #E1D9C6, #C2B8A2)", borderRadius: 16, transform: `translateZ(${D / 2}px)`, boxShadow: "inset 0 -10px 0 rgba(0,0,0,0.12)" })}>
        <div style={{ position: "absolute", left: 60, top: 60, width: 360, height: 36, background: "#2E2A25", borderRadius: 6 }} />
        <div style={{ position: "absolute", right: 70, top: 56, width: 40, height: 40, borderRadius: "50%", background: "#9A917C" }} />
      </div>
      <div style={face({ left: -40, top: H + 290, width: W + 80, height: 420, background: "linear-gradient(180deg, #DAD2BF, #B9AF98)", transform: `translateZ(${D / 2 + 40}px) rotateX(78deg)`, transformOrigin: "50% 0%", borderRadius: 18, padding: 30 })}>
        {[0, 1, 2, 3, 4].map((r) => (
          <div key={r} style={{ display: "flex", gap: 10, marginBottom: 12 }}>
            {Array.from({ length: 14 }).map((__, i) => (
              <div key={i} style={{ flex: 1, height: 52, background: "#EDE7D9", borderRadius: 6, boxShadow: "0 5px 0 #A89F89" }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Glitch: React.FC<{ f: number; amount: number; band?: boolean }> = ({ f, amount, band }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: 26 }).map((_, i) => {
      const r = (k: number) => random(`g${i}-${Math.floor(f / 2)}-${k}`);
      if (r(0) > amount) return null;
      const y = band ? (r(1) > 0.5 ? r(6) * 220 : 1720 + r(6) * 180) : r(1) * 1920;
      const x = r(2) * 1080 - 200;
      const w = 80 + r(3) * 360;
      const color = ["#FF2A6D", "#2AE8FF", "#5CFF5C", "#FFE14D", "#6B5CFF"][i % 5];
      return (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: 6 + r(4) * 8, background: color, boxShadow: `0 0 12px ${color}` }}>
          <div style={{ position: "absolute", right: -40, top: 0, width: 40, height: "100%", background: color, transform: `translateY(${r(5) > 0.5 ? 18 : -18}px)` }} />
        </div>
      );
    })}
  </AbsoluteFill>
);

export const Chrome: React.FC<{ f: number; at: number; title?: string; subtitle?: string; subtitleAt?: number; top?: number }> = ({ f, at, title = "MAIL INFRA", subtitle, subtitleAt = at, top = 300 }) => {
  const k = f - at;
  const s = 0.6 + 0.4 * backOut(clamp(k / 10));
  const spin = (1 - expoOut(clamp(k / 18))) * 70;
  const sheen = ((f * 3) % 200) - 50;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${s}) rotateY(${spin}deg)` }}>
      <div style={{ position: "relative", width: 360, height: 260, borderRadius: 40, background: `linear-gradient(135deg, #F7F9FC 0%, #9AA3B5 ${30 + Math.sin(f * 0.1) * 8}%, #FFFFFF 50%, #6D7690 70%, #E4E8F0 100%)`, boxShadow: "inset 0 6px 0 rgba(255,255,255,0.9), inset 0 -10px 0 rgba(0,0,0,0.35), 0 20px 40px rgba(0,0,0,0.6)" }}>
        <svg width={360} height={260} viewBox="0 0 360 260" style={{ position: "absolute", inset: 0 }}>
          <path d="M40 50 L180 150 L320 50" stroke="#3D4558" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 46 L180 146 L320 46" stroke="#F4F6FA" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
        </svg>
        <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: `linear-gradient(110deg, transparent ${sheen}%, rgba(255,255,255,0.7) ${sheen + 8}%, transparent ${sheen + 16}%)` }} />
      </div>
      <div style={{ marginTop: 40, fontFamily: SANS, fontWeight: 900, fontSize: 120, letterSpacing: "-0.02em", backgroundImage: "linear-gradient(180deg, #FFFFFF 0%, #B9C1D0 45%, #59627A 55%, #E9EDF4 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.5))" }}>{title}</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 64, color: "#E4D7FF", opacity: clamp(lin(f, subtitleAt - 2, subtitleAt + 4)) }}>{subtitle}</div>
    </div>
  );
};

export const Wizard: React.FC<{ f: number; items: { at: number; label: string }[]; at: number; endAt: number; title?: string; x?: number; y?: number }> = ({ f, items, at, endAt, title = "Mail Infra setup wizard", x = 90, y = 1010 }) => {
  const inP = expoOut(lin(f, at - 10, at));
  const done = items.filter((w) => f >= w.at + 8).length;
  const prog = clamp(lin(f, at, endAt));
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: inP, transform: `translateY(${(1 - inP) * 200}px)` }}>
      <Win title={title} w={900}>
        {items.map((w) => (
          <div key={w.label} style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 14, opacity: f >= w.at - 3 ? 1 : 0.35 }}>
            <div style={{ width: 54, height: 54, background: "#fff", boxShadow: "inset 3px 3px 0 #6E6E6E, inset -3px -3px 0 #FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 44, lineHeight: "54px", textAlign: "center", color: C.success }}>{f >= w.at + 8 ? "✓" : ""}</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: "#111" }}>{w.label}</div>
          </div>
        ))}
        <div style={{ marginTop: 10, height: 50, background: "#fff", boxShadow: "inset 3px 3px 0 #6E6E6E", padding: 6, display: "flex", gap: 6 }}>
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: "100%", background: i < Math.round(prog * 20) ? "#0A1F8F" : "transparent" }} />
          ))}
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: "#333", marginTop: 10 }}>{done < items.length || prog < 1 ? "Setting up..." : "Done."}</div>
      </Win>
    </div>
  );
};

export const FloodWord: React.FC<{ f: number; words: { at: number; w: string; sub: string }[]; top?: number }> = ({ f, words, top = 760 }) => {
  const cur = [...words].reverse().find((x) => f >= x.at - 2);
  if (!cur) return null;
  const k = f - cur.at + 2;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${k < 6 ? 1.06 - 0.06 * backOut(k / 6) : 1})` }}>
      <Win title="Error" w={860} titleColor="linear-gradient(90deg, #7A0E0E, #D23A3A)">
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <ErrIcon size={120} />
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: "#111", lineHeight: 1 }}>{cur.w}</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: "#333", marginTop: 8 }}>{cur.sub}</div>
          </div>
        </div>
      </Win>
    </div>
  );
};
