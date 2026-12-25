import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const RS = {
  wall: "#12151C",
  night: "#0B0E14",
  desk: "#24272E",
  deskHi: "#3A3E47",
  deskDeep: "#141619",
  strip: "#2C2F36",
  tape: "#F3EDDC",
  ink: "#17171B",
  inkSoft: "#5A5A63",
  onAir: "#E3342A",
  amber: "#F4A833",
  red: "#E5372C",
  green: "#22B567",
  navy: "#1E2A4A",
  screen: "#0F131A",
  screenBar: "#161C27",
  screenText: "#EEF1F6",
  screenSoft: "#94A0B2",
  card: "#FAF6EC",
  cardInk: "#1B1A18",
};

export const TONE = { off: "86,74,70", amber: "244,168,51", red: "229,55,44", green: "34,181,103", white: "238,241,246" };

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const rgb = (tone: string, a = 1) => `rgba(${tone},${a})`;

export const mixTone = (a: string, b: string, t: number) => {
  const pa = a.split(",").map(Number);
  const pb = b.split(",").map(Number);
  return pa.map((v, i) => Math.round(v + ((pb[i] ?? v) - v) * Math.max(0, Math.min(1, t)))).join(",");
};

export const breathe = (f: number, period = 130, depth = 0.12) => 1 - depth / 2 + (depth / 2) * Math.sin((f / period) * Math.PI * 2);

export const shakeAt = (f: number, t: number, amp: number, len = 12) => {
  if (f < t || f > t + len) return { x: 0, y: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.4) * amp * k, y: Math.cos((f - t) * 3.1) * amp * 0.6 * k };
};

export const Push: React.FC<{ s: number; ox?: number; oy?: number; x?: number; y?: number; children?: ReactNode }> = ({ s, ox = 540, oy = 960, x = 0, y = 0, children }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

export const StudioWall: React.FC<{ id: string; w?: number; h?: number; light?: [number, number] }> = ({ id, w = 1080, h = 1920, light = [160, 200] }) => (
  <div style={abs(0, 0, w, h, { background: `linear-gradient(180deg, #171B25 0%, ${RS.wall} 55%, #0B0D12 100%)`, overflow: "hidden" })}>
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id={`${id}gh`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.11)" />
          <stop offset="0.45" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="1" stopColor="rgba(0,0,0,0.42)" />
        </linearGradient>
        <linearGradient id={`${id}gv`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="rgba(255,255,255,0.11)" />
          <stop offset="0.45" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="1" stopColor="rgba(0,0,0,0.42)" />
        </linearGradient>
        <pattern id={`${id}ph`} width="120" height="30" patternUnits="userSpaceOnUse">
          <rect width="120" height="30" fill={`url(#${id}gh)`} />
        </pattern>
        <pattern id={`${id}pv`} width="30" height="120" patternUnits="userSpaceOnUse">
          <rect width="30" height="120" fill={`url(#${id}gv)`} />
        </pattern>
        <pattern id={`${id}foam`} width="240" height="240" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="120" height="120" fill={`url(#${id}ph)`} />
          <rect x="120" y="0" width="120" height="120" fill={`url(#${id}pv)`} />
          <rect x="0" y="120" width="120" height="120" fill={`url(#${id}pv)`} />
          <rect x="120" y="120" width="120" height="120" fill={`url(#${id}ph)`} />
          <path d="M0 0 H240 M0 120 H240 M0 0 V240 M120 0 V240" stroke="rgba(0,0,0,0.45)" strokeWidth="4" />
        </pattern>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}foam)`} />
    </svg>
    <div style={abs(0, 0, w, h, { background: `radial-gradient(ellipse 1000px 900px at ${light[0]}px ${light[1]}px, rgba(255,206,150,0.17), rgba(255,206,150,0) 70%)` })} />
  </div>
);

export const RainWindow: React.FC<{ w: number; h: number; f: number; id: string; frame?: number }> = ({ w, h, f, id, frame = 26 }) => {
  const iw = w - frame * 2;
  const ih = h - frame * 2;
  const bokeh = Array.from({ length: 24 }, (_, i) => ({
    x: random(`${id}bx${i}`) * iw,
    y: ih * 0.3 + random(`${id}by${i}`) * ih * 0.65,
    r: 26 + random(`${id}br${i}`) * 70,
    c: ["255,176,90", "255,110,80", "120,170,255", "255,224,170"][i % 4]!,
    a: 0.22 + random(`${id}ba${i}`) * 0.32,
  }));
  const towers = Array.from({ length: 9 }, (_, i) => ({ x: (i / 9) * iw - 20 + random(`${id}tx${i}`) * 30, w: 90 + random(`${id}tw${i}`) * 80, h: ih * (0.22 + random(`${id}th${i}`) * 0.3) }));
  const streaks = Array.from({ length: 64 }, (_, i) => {
    const sp = 30 + random(`${id}ss${i}`) * 22;
    const len = 50 + random(`${id}sl${i}`) * 90;
    const y = ((random(`${id}sy${i}`) * (ih + 300) + f * sp) % (ih + 300)) - 150;
    return { x: random(`${id}sx${i}`) * (iw + 120) - 40, y, len };
  });
  const drops = Array.from({ length: 54 }, (_, i) => ({ x: random(`${id}dx${i}`) * iw, y: random(`${id}dy${i}`) * ih, r: 3 + random(`${id}dr${i}`) * 8 }));
  const runs = Array.from({ length: 7 }, (_, i) => {
    const sp = 1.4 + random(`${id}rs${i}`) * 2.2;
    const y = (random(`${id}ry${i}`) * ih + f * sp) % (ih + 80);
    return { x: random(`${id}rx${i}`) * iw, y, r: 7 + random(`${id}rr${i}`) * 4 };
  });
  return (
    <div style={{ position: "relative", width: w, height: h, background: "#07080B", borderRadius: 6, boxShadow: "16px 24px 40px rgba(0,0,0,0.5)" }}>
      <div style={abs(frame, frame, iw, ih, { overflow: "hidden", background: "linear-gradient(180deg, #0D1324 0%, #1A1E38 45%, #2C2238 75%, #3D2734 100%)" })}>
        {towers.map((t, i) => (
          <div key={i} style={abs(t.x, ih - t.h, t.w, t.h, { background: "#0A0C15", backgroundImage: "repeating-linear-gradient(180deg, rgba(255,205,140,0.0) 0px, rgba(255,205,140,0.0) 26px, rgba(255,205,140,0.22) 26px, rgba(255,205,140,0.22) 34px), repeating-linear-gradient(90deg, rgba(10,12,21,1) 0px, rgba(10,12,21,1) 14px, rgba(10,12,21,0) 14px, rgba(10,12,21,0) 30px)" })} />
        ))}
        {bokeh.map((b, i) => (
          <div key={i} style={abs(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2, { borderRadius: "50%", background: `radial-gradient(circle, ${rgb(b.c, b.a)} 0%, ${rgb(b.c, b.a * 0.7)} 55%, ${rgb(b.c, 0)} 72%)` })} />
        ))}
        <svg width={iw} height={ih} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <radialGradient id={`${id}drop`} cx="0.35" cy="0.3" r="0.7">
              <stop offset="0" stopColor="rgba(255,255,255,0.75)" />
              <stop offset="0.35" stopColor="rgba(200,215,255,0.25)" />
              <stop offset="1" stopColor="rgba(10,14,30,0.35)" />
            </radialGradient>
          </defs>
          {streaks.map((s, i) => (
            <line key={i} x1={s.x} y1={s.y} x2={s.x - s.len * 0.12} y2={s.y + s.len} stroke="rgba(190,210,255,0.22)" strokeWidth={2} strokeLinecap="round" />
          ))}
          {drops.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={`url(#${id}drop)`} />
          ))}
          {runs.map((d, i) => (
            <g key={i}>
              <line x1={d.x} y1={d.y - 140} x2={d.x} y2={d.y} stroke="rgba(200,215,255,0.16)" strokeWidth={d.r * 0.8} strokeLinecap="round" />
              <circle cx={d.x} cy={d.y} r={d.r} fill={`url(#${id}drop)`} />
            </g>
          ))}
        </svg>
        <div style={abs(0, 0, iw, ih, { background: "linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.07) 42%, rgba(255,255,255,0) 54%)" })} />
      </div>
      <div style={abs(w / 2 - 12, 0, 24, h, { background: "linear-gradient(90deg, #15171C, #2A2D33 50%, #0B0C0F)" })} />
      <div style={abs(0, h * 0.42, w, 22, { background: "linear-gradient(180deg, #2A2D33, #0B0C0F)" })} />
    </div>
  );
};

export const OnAirSign: React.FC<{ w: number; h: number; glow: number; text?: string }> = ({ w, h, glow, text = "ON AIR" }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(-w * 0.35, -h * 1.1, w * 1.7, h * 3.2, { background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,70,50,${0.34 * glow}) 0%, rgba(255,70,50,${0.12 * glow}) 45%, rgba(255,70,50,0) 72%)`, mixBlendMode: "screen" })} />
    <div style={abs(0, 0, w, h, { borderRadius: 22, background: "linear-gradient(160deg, #3A3D44, #17181C 40%, #0C0D10)", boxShadow: "18px 26px 40px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.18)" })} />
    <div style={abs(18, 18, w - 36, h - 36, { borderRadius: 12, background: "radial-gradient(ellipse 80% 90% at 50% 45%, #4A1815, #22090A)", overflow: "hidden" })}>
      <div style={abs(0, 0, w - 36, h - 36, { opacity: glow, background: "radial-gradient(ellipse 75% 85% at 50% 42%, #FF6A52 0%, #E1291D 50%, #8E1410 100%)" })} />
      <div style={abs(0, 0, w - 36, h - 36, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: h * 0.5, letterSpacing: "0.1em", paddingLeft: "0.1em", color: glow > 0.3 ? "#FFF3EE" : "rgba(255,190,180,0.28)", textShadow: glow > 0.3 ? `0 0 ${18 * glow}px rgba(255,170,150,0.95), 0 0 ${44 * glow}px rgba(255,80,60,0.8)` : "none" })}>{text}</div>
      <div style={abs(0, 0, w - 36, (h - 36) * 0.42, { background: "linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0))" })} />
    </div>
  </div>
);

export const Rod: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; tone?: "chrome" | "black" }> = ({ x1, y1, x2, y2, t, tone = "black" }) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const bg = tone === "chrome" ? "linear-gradient(180deg, #F0F2F5, #9DA3AB 45%, #5A5F66 100%)" : "linear-gradient(180deg, #4A4E56, #1B1D21 55%, #0B0C0E 100%)";
  return <div style={abs(x1, y1 - t / 2, len, t, { background: bg, borderRadius: t / 2, transform: `rotate(${ang}deg)`, transformOrigin: `0 ${t / 2}px`, boxShadow: "10px 16px 20px rgba(0,0,0,0.45)" })} />;
};

export const Microphone: React.FC<{ d: number; len: number; id: string; flag?: [string, string] }> = ({ d, len, id, flag }) => {
  const W = d * 1.7;
  const cx = W / 2;
  const grilleH = d * 1.12;
  const gTop = len - grilleH;
  const flagH = d * 0.8;
  const flagW = d * 1.36;
  const fTop = gTop - flagH - d * 0.16;
  const ringY = d * 0.62;
  const ringH = d * 0.36;
  const ring = (front: boolean) => (
    <div style={abs(cx - W / 2 + 8, ringY - ringH / 2, W - 16, ringH, { borderRadius: "50%", border: `${d * 0.045}px solid #B3B9C1`, boxShadow: "inset 0 -6px 10px rgba(0,0,0,0.4), 8px 14px 18px rgba(0,0,0,0.4)", clipPath: front ? "inset(50% -10% -20% -10%)" : "inset(-20% -10% 50% -10%)" })} />
  );
  return (
    <div style={{ position: "relative", width: W, height: len }}>
      {ring(false)}
      <div style={abs(cx - d / 2, -40, d, gTop + 60, { background: "linear-gradient(90deg, #1E2025 0%, #6E747E 15%, #3E424A 32%, #1A1C20 68%, #2E3137 100%)", borderRadius: 16, boxShadow: "22px 30px 46px rgba(0,0,0,0.6)" })}>
        <div style={abs(0, 0, d, gTop + 60, { backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 70px, rgba(0,0,0,0.28) 70px, rgba(0,0,0,0.28) 74px, rgba(255,255,255,0.06) 74px, rgba(255,255,255,0.06) 76px)", borderRadius: 16 })} />
      </div>
      <svg width={W} height={len} style={{ position: "absolute", left: 0, top: 0 }}>
        {[-1, 1].map((s) => (
          <g key={s} stroke="rgba(30,30,34,0.9)" strokeWidth={d * 0.022} strokeLinecap="round">
            <line x1={cx + s * (W / 2 - 16)} y1={ringY} x2={cx + s * d * 0.5} y2={ringY - d * 0.3} />
            <line x1={cx + s * (W / 2 - 16)} y1={ringY} x2={cx + s * d * 0.5} y2={ringY + d * 0.3} />
          </g>
        ))}
      </svg>
      {ring(true)}
      {flag ? (
        <>
          <div style={abs(cx - flagW / 2 + d * 0.1, fTop - d * 0.1, flagW, d * 0.12, { background: "linear-gradient(180deg, #3C4C78, #2B3A62)", transform: "skewX(-40deg)", transformOrigin: "0 100%", borderRadius: 4 })} />
          <div style={abs(cx + flagW / 2, fTop - d * 0.04, d * 0.1, flagH, { background: "linear-gradient(90deg, #121A30, #0B1020)", transform: "skewY(-40deg)", transformOrigin: "0 0" })} />
          <div style={abs(cx - flagW / 2, fTop, flagW, flagH, { background: `linear-gradient(160deg, #2C3D6C, ${RS.navy} 55%, #141C33)`, borderRadius: 10, boxShadow: "16px 22px 30px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.18)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" })}>
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: d * 0.2, letterSpacing: "-0.03em", color: "#F6EBD8", lineHeight: 1 }}>{flag[0]}</div>
            <div style={{ width: flagW * 0.6, height: 4, background: RS.amber, margin: `${d * 0.04}px 0`, borderRadius: 2 }} />
            <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: d * 0.26, color: RS.amber, lineHeight: 0.9 }}>{flag[1]}</div>
          </div>
        </>
      ) : null}
      <div style={abs(cx - d * 0.54, gTop - d * 0.07, d * 1.08, d * 0.12, { background: "linear-gradient(90deg, #8E949C, #F2F4F7 18%, #A9AFB7 40%, #5B6068 75%, #8E949C)", borderRadius: 8, boxShadow: "8px 12px 16px rgba(0,0,0,0.45)" })} />
      <div style={abs(cx - d / 2, gTop + d * 0.04, d, grilleH - d * 0.04, { borderRadius: `${d * 0.1}px ${d * 0.1}px ${d / 2}px ${d / 2}px`, overflow: "hidden", background: "radial-gradient(ellipse 90% 70% at 30% 22%, #E4E8EC 0%, #9AA0A8 40%, #4A4F57 78%, #2A2D33 100%)", boxShadow: "22px 30px 46px rgba(0,0,0,0.6)" })}>
        <svg width={d} height={grilleH} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <pattern id={`${id}mesh`} width={d * 0.034} height={d * 0.058} patternUnits="userSpaceOnUse">
              <circle cx={d * 0.017} cy={d * 0.0145} r={d * 0.0105} fill="rgba(10,12,16,0.62)" />
              <circle cx={0} cy={d * 0.0435} r={d * 0.0105} fill="rgba(10,12,16,0.62)" />
              <circle cx={d * 0.034} cy={d * 0.0435} r={d * 0.0105} fill="rgba(10,12,16,0.62)" />
            </pattern>
          </defs>
          <rect width={d} height={grilleH} fill={`url(#${id}mesh)`} />
        </svg>
        <div style={abs(0, 0, d, grilleH, { background: "linear-gradient(90deg, rgba(0,0,0,0.35) 0%, rgba(255,255,255,0) 10%, rgba(255,255,255,0.32) 22%, rgba(255,255,255,0) 36%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)" })} />
        <div style={abs(0, d * 0.4, d, d * 0.06, { background: "linear-gradient(180deg, #8E949C, #E6E9ED 50%, #6D737B)", opacity: 0.9 })} />
      </div>
    </div>
  );
};

export const LineLamp: React.FC<{ d: number; tone: string; lit: number }> = ({ d, tone, lit }) => {
  const deep = mixTone(tone, "20,10,10", 0.6);
  return (
    <div style={{ position: "relative", width: d, height: d }}>
      <div style={abs(-d, -d, d * 3, d * 3, { borderRadius: "50%", background: `radial-gradient(circle, ${rgb(tone, 0.5 * lit)} 0%, ${rgb(tone, 0.16 * lit)} 32%, ${rgb(tone, 0)} 62%)`, mixBlendMode: "screen" })} />
      <div style={abs(0, 0, d, d, { borderRadius: "50%", background: "linear-gradient(145deg, #EEF0F3, #9AA0A8 45%, #4E535A)", boxShadow: "10px 14px 20px rgba(0,0,0,0.55)" })} />
      <div style={abs(d * 0.11, d * 0.11, d * 0.78, d * 0.78, { borderRadius: "50%", background: `radial-gradient(circle at 40% 35%, ${rgb(mixTone(tone, "60,50,50", 0.7))} 0%, ${rgb(mixTone(tone, "20,14,14", 0.82))} 100%)`, boxShadow: "inset 0 4px 10px rgba(0,0,0,0.6)" })} />
      <div style={abs(d * 0.11, d * 0.11, d * 0.78, d * 0.78, { borderRadius: "50%", opacity: lit, background: `radial-gradient(circle at 40% 35%, #FFFFFF 0%, ${rgb(mixTone(tone, "255,255,255", 0.35))} 18%, ${rgb(tone)} 48%, ${rgb(deep)} 100%)`, boxShadow: `0 0 ${d * 0.25}px ${rgb(tone, 0.8)}` })} />
      <div style={abs(d * 0.24, d * 0.18, d * 0.3, d * 0.16, { borderRadius: "50%", background: "rgba(255,255,255,0.55)", transform: "rotate(-24deg)" })} />
    </div>
  );
};

export const VUMeter: React.FC<{ w: number; h: number; level: number; peak?: number; label?: string }> = ({ w, h, level, peak = 0, label = "VU" }) => {
  const fw = w - 36;
  const fh = h - 36;
  const px = fw / 2;
  const py = fh * 0.98;
  const r = fh * 0.74;
  const A = 50;
  const pt = (t: number, rr: number): [number, number] => {
    const a = ((-A + t * 2 * A) * Math.PI) / 180;
    return [px + Math.sin(a) * rr, py - Math.cos(a) * rr];
  };
  const arc = (t0: number, t1: number, rr: number) => {
    const [x0, y0] = pt(t0, rr);
    const [x1, y1] = pt(t1, rr);
    return `M ${x0} ${y0} A ${rr} ${rr} 0 0 1 ${x1} ${y1}`;
  };
  const lv = Math.max(-0.02, Math.min(1.05, level));
  const [nx, ny] = pt(lv, r * 1.06);
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 20, background: "linear-gradient(160deg, #34373E, #121317 50%, #0A0B0D)", boxShadow: "16px 24px 36px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.14)" }}>
      <div style={abs(18, 18, fw, fh, { borderRadius: 10, overflow: "hidden", background: "radial-gradient(ellipse 90% 90% at 50% 92%, #FFF4D8 0%, #F4E2B6 55%, #D8BC82 100%)", boxShadow: "inset 0 10px 18px rgba(0,0,0,0.45)" })}>
        <svg width={fw} height={fh} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={arc(0, 0.7, r)} fill="none" stroke={RS.ink} strokeWidth={5} />
          <path d={arc(0.7, 1, r + 6)} fill="none" stroke={RS.red} strokeWidth={18} />
          {Array.from({ length: 13 }, (_, i) => {
            const t = i / 12;
            const big = i % 3 === 0;
            const [x0, y0] = pt(t, r + 2);
            const [x1, y1] = pt(t, r + (big ? 44 : 26));
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={t > 0.7 ? RS.red : RS.ink} strokeWidth={big ? 6 : 4} />;
          })}
          <line x1={px} y1={py} x2={nx} y2={ny} stroke="#121214" strokeWidth={6} strokeLinecap="round" />
          <line x1={px + 10} y1={py + 12} x2={nx + 10} y2={ny + 12} stroke="rgba(0,0,0,0.14)" strokeWidth={6} strokeLinecap="round" />
        </svg>
        <div style={abs(0, fh * 0.42, fw, fh * 0.2, { textAlign: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: fh * 0.15, color: RS.ink, letterSpacing: "0.04em" })}>{label}</div>
        <div style={abs(px - fh * 0.11, py - fh * 0.11, fh * 0.22, fh * 0.22, { borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #5A5E66, #121316)", boxShadow: "4px 6px 10px rgba(0,0,0,0.4)" })} />
        <div style={abs(fw - fh * 0.2, fh * 0.07, fh * 0.11, fh * 0.11, { borderRadius: "50%", background: peak > 0.05 ? `radial-gradient(circle at 40% 35%, #FFD9D2, ${RS.red} 45%, #7A120C)` : "radial-gradient(circle at 40% 35%, #6A3A36, #2A1210)", boxShadow: peak > 0.05 ? `0 0 ${22 * peak}px rgba(255,70,50,0.9)` : "none" })} />
        <div style={abs(0, 0, fw, fh, { background: "linear-gradient(115deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.08) 34%, rgba(255,255,255,0) 35%)" })} />
      </div>
    </div>
  );
};

export const Knob: React.FC<{ d: number; angle: number; cap?: string }> = ({ d, angle, cap = "#4C6FA8" }) => (
  <div style={{ position: "relative", width: d, height: d }}>
    <div style={abs(0, 0, d, d, { borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #5B5F68, #1A1C20 70%)", boxShadow: "8px 12px 16px rgba(0,0,0,0.5)" })} />
    <div style={abs(d * 0.2, d * 0.2, d * 0.6, d * 0.6, { borderRadius: "50%", background: `radial-gradient(circle at 38% 32%, ${cap}, #15171B 120%)` })} />
    <div style={abs(d / 2 - 3, d * 0.06, 6, d * 0.32, { background: "#F4F1EA", borderRadius: 3, transform: `rotate(${angle}deg)`, transformOrigin: `3px ${d * 0.44}px` })} />
  </div>
);

export const Tape: React.FC<{ w: number; h: number; lines: string[]; size: number; ink?: string; tone?: string; rot?: number; p?: number; font?: "hand" | "display" }> = ({ w, h, lines, size, ink = RS.ink, tone = RS.tape, rot = 0, p = 1, font = "hand" }) => (
  <div style={{ position: "relative", width: w, height: h, transform: `rotate(${rot}deg)` }}>
    <div style={abs(0, 0, w, h, { background: tone, borderRadius: 3, boxShadow: "4px 7px 10px rgba(0,0,0,0.35)", clipPath: "polygon(0 4%, 3% 0, 97% 2%, 100% 0, 99% 50%, 100% 96%, 96% 100%, 4% 98%, 0 100%, 1% 50%)" })}>
      <div style={abs(0, 0, w, h, { background: "linear-gradient(180deg, rgba(255,255,255,0.25), rgba(0,0,0,0.06))" })} />
    </div>
    <div style={abs(0, 0, w, h, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)` })}>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: font === "hand" ? FONT.hand : FONT.display, fontWeight: 700, fontSize: size, lineHeight: 1.02, color: ink, letterSpacing: font === "hand" ? "0" : "-0.03em", whiteSpace: "nowrap" }}>
          {l}
        </div>
      ))}
    </div>
  </div>
);

export type StripProps = {
  w: number;
  h: number;
  level: number;
  label?: string[];
  labelSize?: number;
  labelP?: number;
  labelInk?: string;
  mute?: number;
  led?: number;
  ledTone?: "auto" | "red" | "green";
  knobs?: [number, number];
  cap?: string;
  cover?: number;
  coverLabel?: string[];
  coverP?: number;
};

export const STRIP = { knob: 26, tape: 196, tapeH: 144, mute: 456, track: 560 };

export const ChannelStrip: React.FC<StripProps> = ({ w, h, level, label = [], labelSize = 52, labelP = 1, labelInk = RS.ink, mute = 0, led = 0, ledTone = "auto", knobs = [-40, 30], cap = "#4C6FA8", cover = 0, coverLabel, coverP = 1 }) => {
  const trackTop = STRIP.track;
  const trackLen = h - trackTop - 40;
  const capH = 124;
  const capW = w * 0.5;
  const tx = w * 0.4;
  const capY = trackTop + (1 - Math.max(0, Math.min(1.02, level))) * (trackLen - capH);
  const segs = 16;
  const segH = (trackLen - 20) / segs;
  const lit = Math.round(Math.max(0, Math.min(1, led)) * segs);
  const kd = Math.min(150, w * 0.4);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(0, 0, w, h, { background: `linear-gradient(90deg, #26292F 0%, ${RS.strip} 18%, #33373F 55%, #25282D 100%)`, borderRight: "4px solid #15171A", borderLeft: "2px solid rgba(255,255,255,0.06)" })} />
      <div style={abs(w * 0.25 - kd / 2, STRIP.knob, kd, kd)}>
        <Knob d={kd} angle={knobs[0]} cap={cap} />
      </div>
      <div style={abs(w * 0.75 - kd / 2, STRIP.knob, kd, kd)}>
        <Knob d={kd} angle={knobs[1]} cap="#6A6E76" />
      </div>
      <div style={abs(12, STRIP.tape, w - 24, STRIP.tapeH)}>
        <Tape w={w - 24} h={STRIP.tapeH} lines={label} size={labelSize} p={labelP} ink={labelInk} rot={(random(`tape${label.join("")}`) - 0.5) * 2} />
      </div>
      <div style={abs(w * 0.2, STRIP.mute, w * 0.6, 76, { borderRadius: 10, background: mute > 0.02 ? `linear-gradient(180deg, #FFD27A, ${RS.amber} 55%, #B86E10)` : "linear-gradient(180deg, #4A4E56, #2A2D33)", boxShadow: mute > 0.02 ? `0 0 ${30 * mute}px rgba(244,168,51,${0.7 * mute}), 6px 10px 14px rgba(0,0,0,0.5)` : "6px 10px 14px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 40, color: mute > 0.02 ? "#2A1A04" : "rgba(255,255,255,0.6)" })}>
        Mute
      </div>
      <div style={abs(tx - 13, trackTop + 10, 26, trackLen - 20, { borderRadius: 13, background: "#07080A", boxShadow: "inset 3px 4px 6px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.1)" })} />
      {Array.from({ length: 12 }, (_, i) => {
        const y = trackTop + 60 + (i * (trackLen - 120)) / 11;
        const unity = i === 3;
        return <div key={i} style={abs(tx - (unity ? 72 : 56), y, unity ? 40 : 26, unity ? 6 : 4, { background: unity ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.32)", borderRadius: 2 })} />;
      })}
      {Array.from({ length: segs }, (_, i) => {
        const on = i < lit;
        const tone = ledTone === "red" ? RS.red : ledTone === "green" ? RS.green : i >= segs - 2 ? RS.red : i >= segs - 5 ? RS.amber : RS.green;
        return <div key={i} style={abs(w * 0.8 - 14, trackTop + trackLen - 20 - (i + 1) * segH + 3, 28, segH - 6, { borderRadius: 4, background: on ? tone : "#17191D", boxShadow: on ? `0 0 12px ${tone}` : "inset 0 1px 2px rgba(0,0,0,0.6)", opacity: on ? 1 : 0.9 })} />;
      })}
      <div style={abs(tx - capW / 2, capY, capW, capH, { borderRadius: 12, background: "linear-gradient(180deg, #F4F5F7 0%, #C3C8CE 38%, #8C9299 48%, #8C9299 52%, #C9CDD3 62%, #A2A8AF 100%)", boxShadow: "12px 22px 24px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.8)" })}>
        <div style={abs(10, capH / 2 - 4, capW - 20, 8, { background: cap, borderRadius: 4 })} />
      </div>
      {cover > 0.001 ? (
        <div style={abs(10, trackTop - 30, w - 20, trackLen + 50, { perspective: 1600 })}>
          <div style={abs(0, 0, w - 20, trackLen + 50, { transformOrigin: "50% 0", transform: `rotateX(${(1 - cover) * 82}deg)`, borderRadius: 18, background: "linear-gradient(135deg, rgba(215,232,255,0.34) 0%, rgba(255,255,255,0.1) 38%, rgba(215,232,255,0.06) 60%, rgba(215,232,255,0.26) 100%)", border: "5px solid rgba(225,238,255,0.6)", boxShadow: "14px 22px 30px rgba(0,0,0,0.35)" })}>
            <div style={abs(-5, -5, w - 20, 34, { background: "linear-gradient(180deg, #F2F4F7, #8E949C)", borderRadius: "16px 16px 4px 4px" })} />
            {coverLabel ? (
              <div style={abs(14, 300, w - 48, 150)}>
                <Tape w={w - 48} h={150} lines={coverLabel} size={56} tone={RS.green} ink="#FFFFFF" rot={-3} p={coverP} font="display" />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const ArmRest: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={abs(0, 0, w, h, { background: "linear-gradient(180deg, #3B3027 0%, #251D17 40%, #120E0B 100%)", borderTop: "3px solid rgba(255,220,180,0.18)", boxShadow: "0 -14px 24px rgba(0,0,0,0.5)" })}>
    <div style={abs(0, 26, w, 0, { borderTop: "3px dashed rgba(255,220,180,0.2)" })} />
  </div>
);

export const BoardScreen: React.FC<{ w: number; h: number; bezel?: number; children?: ReactNode }> = ({ w, h, bezel = 22, children }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 28, background: "linear-gradient(180deg, #25282F, #0C0D10)", boxShadow: "22px 32px 50px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.14)" }}>
    <div style={abs(bezel, bezel, w - bezel * 2, h - bezel * 2, { background: RS.screen, borderRadius: 10, overflow: "hidden" })}>
      {children}
      <div style={abs(0, 0, w - bezel * 2, h - bezel * 2, { background: "linear-gradient(118deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 30%, rgba(255,255,255,0) 31%)", pointerEvents: "none" })} />
    </div>
  </div>
);

export const Chip: React.FC<{ text: string; tone: string; p?: number; size?: number; ink?: string }> = ({ text, tone, p = 1, size = 36, ink = "#FFFFFF" }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3, padding: `${size * 0.2}px ${size * 0.5}px`, borderRadius: size * 0.4, background: tone, color: ink, fontFamily: FONT.ui, fontWeight: 750, fontSize: size, lineHeight: 1.05, whiteSpace: "nowrap", opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: "100% 50%" }}>{text}</div>
);

export const ScreenHeader: React.FC<{ w: number; h?: number; title: string; tone?: string; right?: ReactNode; dot?: string }> = ({ w, h = 104, title, tone = RS.screenText, right, dot }) => (
  <div style={abs(0, 0, w, h, { background: RS.screenBar, borderBottom: "2px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", padding: "0 30px", boxSizing: "border-box", gap: 18 })}>
    {dot ? <div style={{ width: 24, height: 24, borderRadius: 12, background: dot, boxShadow: `0 0 16px ${dot}` }} /> : null}
    <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 700, fontSize: 52, letterSpacing: "-0.03em", color: tone, whiteSpace: "nowrap" }}>{title}</div>
    {right}
  </div>
);

export const InvoiceIcon: React.FC<{ d: number; tone?: string }> = ({ d, tone = "#E9EDF3" }) => (
  <svg width={d} height={d} viewBox="0 0 40 40">
    <path d="M9 4 H25 L32 11 V36 H9 Z" fill={tone} />
    <path d="M25 4 V11 H32" fill="rgba(0,0,0,0.18)" />
    <path d="M13 17 H28 M13 22 H28 M13 27 H22" stroke="rgba(20,24,32,0.55)" strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);

export const MailRow: React.FC<{ w: number; h?: number; initials?: string; avatar?: string; invoice?: boolean; name: string; sub: string; chip?: ReactNode; ghost?: number; hi?: string }> = ({ w, h = 116, initials, avatar = "#4C6FA8", invoice, name, sub, chip, ghost = 0, hi }) => (
  <div style={{ position: "relative", width: w, height: h, display: "flex", alignItems: "center", gap: 24, padding: "0 28px", boxSizing: "border-box", borderBottom: "2px solid rgba(255,255,255,0.06)", background: hi ?? "transparent", opacity: 1 - ghost * 0.72 }}>
    <div style={{ width: 76, height: 76, borderRadius: invoice ? 16 : 38, background: invoice ? "#2A3242" : avatar, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", fontFamily: FONT.ui, fontWeight: 700, fontSize: 32, color: "#FFFFFF" }}>
      {invoice ? <InvoiceIcon d={54} /> : initials}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 42, color: RS.screenText, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "clip", letterSpacing: "-0.01em" }}>{name}</div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 36, color: RS.screenSoft, whiteSpace: "nowrap", overflow: "hidden", letterSpacing: "-0.01em" }}>{sub}</div>
    </div>
    <div style={{ flex: "none" }}>{chip}</div>
    {ghost > 0.01 ? <div style={abs(10, 8, w - 20, h - 16, { border: `3px dashed rgba(229,55,44,${ghost * 0.9})`, borderRadius: 14 })} /> : null}
  </div>
);

export const PhoneKey: React.FC<{ w: number; h: number; text: string; tone: string; lit: number }> = ({ w, h, text, tone, lit }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 22, background: "linear-gradient(180deg, #4A4E57, #2A2D33 60%, #1D1F24)", boxShadow: "12px 20px 26px rgba(0,0,0,0.55), inset 0 3px 0 rgba(255,255,255,0.14)" }}>
    <div style={abs(26, 24, w - 52, 30, { borderRadius: 15, background: lit > 0.02 ? rgb(tone) : "#15171A", boxShadow: lit > 0.02 ? `0 0 ${30 * lit}px ${rgb(tone, 0.9)}` : "inset 0 2px 4px rgba(0,0,0,0.7)", opacity: lit > 0.02 ? 0.35 + lit * 0.65 : 1 })} />
    <div style={abs(0, 70, w, h - 90, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 60, letterSpacing: "-0.02em", color: "rgba(255,255,255,0.86)" })}>{text}</div>
  </div>
);

export const Headphones: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.78;
  return (
    <svg width={w} height={h} viewBox="0 0 100 78" style={{ overflow: "visible", filter: "drop-shadow(14px 20px 18px rgba(0,0,0,0.55))" }}>
      <defs>
        <linearGradient id="hpBand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A4E56" />
          <stop offset="1" stopColor="#141518" />
        </linearGradient>
        <radialGradient id="hpCup" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#50545C" />
          <stop offset="1" stopColor="#101114" />
        </radialGradient>
      </defs>
      <path d="M14 52 C 10 14, 90 14, 86 52" fill="none" stroke="url(#hpBand)" strokeWidth={7} strokeLinecap="round" />
      <path d="M16 46 C 14 20, 86 20, 84 46" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={1.4} />
      <ellipse cx={16} cy={58} rx={13} ry={17} fill="url(#hpCup)" />
      <ellipse cx={84} cy={58} rx={13} ry={17} fill="url(#hpCup)" />
      <ellipse cx={18} cy={58} rx={7} ry={11} fill="#0A0B0D" />
      <ellipse cx={82} cy={58} rx={7} ry={11} fill="#0A0B0D" />
      <ellipse cx={12} cy={50} rx={3} ry={5} fill="rgba(255,255,255,0.16)" />
    </svg>
  );
};

export const DeskTop: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={abs(0, 0, w, h, { background: `linear-gradient(180deg, ${RS.deskHi} 0%, ${RS.desk} 18%, ${RS.deskDeep} 100%)`, borderTop: "3px solid rgba(255,255,255,0.12)" })}>
    <div style={abs(0, 0, w, h, { background: "radial-gradient(ellipse 700px 300px at 260px 0px, rgba(255,206,150,0.16), rgba(255,206,150,0) 70%)" })} />
  </div>
);

export const Clipboard: React.FC<{ w: number; h: number; children?: ReactNode }> = ({ w, h, children }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(0, 0, w, h, { borderRadius: 30, background: "linear-gradient(160deg, #3A332C, #231E19 60%, #17130F)", boxShadow: "24px 36px 56px rgba(0,0,0,0.65), inset 0 2px 0 rgba(255,255,255,0.12)" })} />
    {children}
    <div style={abs(w / 2 - 190, -34, 380, 110, { borderRadius: "40px 40px 16px 16px", background: "linear-gradient(180deg, #F3F5F8 0%, #A8AEB6 45%, #6A7078 100%)", boxShadow: "10px 16px 20px rgba(0,0,0,0.5)" })}>
      <div style={abs(130, 18, 120, 40, { borderRadius: 20, background: "#2A2D33", boxShadow: "inset 0 3px 6px rgba(0,0,0,0.7)" })} />
    </div>
  </div>
);

export const SponsorSheet: React.FC<{ w: number; h: number; children?: ReactNode; tab?: string }> = ({ w, h, children, tab = "Sponsor read" }) => (
  <div style={{ position: "relative", width: w, height: h, background: RS.card, borderRadius: 8, boxShadow: "8px 12px 20px rgba(0,0,0,0.35)", overflow: "hidden" }}>
    <div style={abs(0, 0, w, h, { background: "radial-gradient(ellipse 90% 70% at 25% 15%, rgba(255,255,255,0.7), rgba(255,255,255,0) 70%), linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(80,60,30,0.08))" })} />
    <div style={abs(0, 90, w, 0, { borderTop: `4px solid ${RS.onAir}` })} />
    <div style={abs(44, 22, w - 88, 60, { display: "flex", alignItems: "center", gap: 16, fontFamily: FONT.display, fontWeight: 700, fontSize: 40, letterSpacing: "0.14em", textTransform: "uppercase", color: RS.onAir })}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: RS.onAir }} />
      {tab}
    </div>
    {children}
  </div>
);

export const StatusRow: React.FC<{ w: number; label: string; state: string; p: number; tone?: string }> = ({ w, label, state, p, tone = RS.green }) => (
  <div style={{ width: w, height: 96, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "3px solid rgba(27,26,24,0.1)" }}>
    <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 46, color: RS.cardInk, letterSpacing: "-0.01em" }}>{label}</div>
    <div style={{ opacity: p > 0.01 ? 1 : 0 }}>
      <Chip text={state} tone={tone} p={p} size={42} />
    </div>
  </div>
);

export const BrandLogo: React.FC<{ width: number; variant?: "color" | "white" }> = ({ width, variant = "color" }) => <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ width, display: "block" }} />;

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const RadioCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1200 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(12,13,17,0.95)", borderRadius: 20, padding: "10px 34px 16px 26px", boxShadow: "12px 18px 30px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", gap: 22, border: "2px solid rgba(227,52,42,0.55)" }}>
        <svg width={40} height={52} viewBox="0 0 20 26" style={{ flex: "none", marginTop: 6 }}>
          <rect x={5} y={1} width={10} height={15} rx={5} fill={RS.onAir} />
          <path d="M2 11 a8 8 0 0 0 16 0" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={2} />
          <path d="M10 19 V24 M6 24 H14" stroke="rgba(255,255,255,0.7)" strokeWidth={2} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFFFFF" : "rgba(255,255,255,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
