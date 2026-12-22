import React from "react";
import { random } from "remotion";
import { SANS } from "../../lib/brand";
import { ICONS } from "../../lib/icons";
import { clamp, expoOut, inOut, lin } from "../craft";

export const WALL = "#E4EAF2";
export const FLOOR = "#CCD5E2";
export const INK = "#1E2433";
export const MUTED = "#8189A0";
export const PAPER = "#FFFFFF";
export const SCREEN_BG = "#F3F5FA";
export const RACK = "#2A3142";
export const RAIL = "#3A4358";
export const BLUE = "#2870BC";
export const RED = "#F05468";
export const GREEN = "#30C898";
export const ORANGE = "#F09C48";
export const YELLOW = "#F4C424";
export const HUES = ["#8E7CC3", "#E3A64F", "#5FA8A0", "#D9777A", "#7A8DB8", "#B5A57A", "#9C8AA8"];

export type Win = { x: number; y: number; w: number; clip?: { x: number; y: number; w: number; h: number; r?: number }; r?: number; hidden?: boolean };
export type Plate = { render: () => React.ReactNode; win?: Win };

const PW = 1080;
const PH = 1920;

const top = (z: number, plates: Plate[]) => {
  const k = Math.max(0, Math.min(plates.length - 2, Math.floor(z)));
  const u = z - k;
  const win = plates[k]?.win ?? { x: 0, y: 0, w: PW };
  const a = win.w / PW;
  const fx = win.x / (1 - a);
  const fy = win.y / (1 - a);
  const s = Math.pow(a, -u);
  return { k, u, s, ox: fx * (1 - s), oy: fy * (1 - s) };
};

export const project = (z: number, plates: Plate[], level: number, x: number, y: number) => {
  const t = top(z, plates);
  let px = x;
  let py = y;
  let sc = 1;
  if (level >= t.k) {
    for (let j = level - 1; j >= t.k; j--) {
      const w = plates[j]?.win;
      if (!w) break;
      const a = w.w / PW;
      px = w.x + a * px;
      py = w.y + a * py;
      sc *= a;
    }
  } else {
    for (let j = level; j < t.k; j++) {
      const w = plates[j]?.win;
      if (!w) break;
      const a = w.w / PW;
      px = (px - w.x) / a;
      py = (py - w.y) / a;
      sc /= a;
    }
  }
  return { x: t.s * px + t.ox, y: t.s * py + t.oy, s: t.s * sc };
};

const Node: React.FC<{ plates: Plate[]; level: number; open: number; scale: number }> = ({ plates, level, open, scale }) => {
  const plate = plates[level];
  if (!plate) return null;
  const win = plate.win;
  const a = win ? win.w / PW : 1;
  const inner = win && !win.hidden && level + 1 < plates.length && scale * a > 0.003;
  let clip = null as null | { x: number; y: number; w: number; h: number; r: number };
  if (win && inner) {
    const full = { x: win.x, y: win.y, w: win.w, h: (win.w * PH) / PW, r: 0 };
    const c = win.clip ? { ...win.clip, r: win.clip.r ?? 0 } : { ...full, r: win.r ?? 0 };
    const e = inOut(lin(open, 0.5, 0.97));
    clip = { x: c.x + (full.x - c.x) * e, y: c.y + (full.y - c.y) * e, w: c.w + (full.w - c.w) * e, h: c.h + (full.h - c.h) * e, r: c.r * (1 - e) };
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH }}>
      {plate.render()}
      {win && inner && clip ? (
        <div style={{ position: "absolute", left: clip.x, top: clip.y, width: clip.w, height: clip.h, overflow: "hidden", borderRadius: clip.r }}>
          <div style={{ position: "absolute", left: win.x - clip.x, top: win.y - clip.y, width: PW, height: PH, transformOrigin: "0 0", transform: `scale(${a})` }}>
            <Node plates={plates} level={level + 1} open={0} scale={scale * a} />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const ZoomStack: React.FC<{ z: number; plates: Plate[] }> = ({ z, plates }) => {
  const t = top(z, plates);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transformOrigin: "0 0", transform: `translate(${t.ox}px, ${t.oy}px) scale(${t.s})` }}>
      <Node plates={plates} level={t.k} open={t.u} scale={t.s} />
    </div>
  );
};

export const zTrack = (f: number, keys: { at: number; z: number; len?: number }[]) => {
  let z = keys[0]?.z ?? 0;
  let from = z;
  let start = keys[0]?.at ?? 0;
  let len = 1;
  for (const k of keys.slice(1)) {
    if (f < k.at) break;
    from = from + (z - from) * inOut(lin(k.at, start, start + len));
    z = k.z;
    start = k.at;
    len = k.len ?? 30;
  }
  return from + (z - from) * inOut(lin(f, start, start + len));
};

const EXTRA: Record<string, readonly string[]> = {
  search: ["M21 21l-4.34-4.34", "M11 3a8 8 0 1 0 0 16a8 8 0 1 0 0-16z"],
  back: ["m15 18-6-6 6-6"],
  users: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8z", "M22 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  folder: ["M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"],
  forward: ["m15 17 5-5-5-5", "M4 18v-2a4 4 0 0 1 4-4h12"],
};

export const Glyph: React.FC<{ name: string; size: number; color: string; stroke?: number }> = ({ name, size, color, stroke = 2.3 }) => {
  const paths = (ICONS as Record<string, readonly string[]>)[name] ?? EXTRA[name] ?? [];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0 }}>
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
};

const Bar: React.FC<{ x: number; y: number; w: number; h?: number; c?: string }> = ({ x, y, w, h = 30, c = "#E3E7EF" }) => <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h / 2, background: c }} />;

export const EmailPage: React.FC<{ good: number; ours?: boolean; seed?: number }> = ({ good, ours = true, seed = 0 }) => {
  const hue = ours ? BLUE : HUES[seed % HUES.length]!;
  const tag = good > 0.5 ? { text: "Inbox", c: GREEN, icon: "inbox" } : { text: "Spam", c: RED, icon: "alert" };
  const widths = [880, 820, 900, 640, 860, 780, 520];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, background: PAPER, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 420, background: ours ? `linear-gradient(180deg, ${good > 0.5 ? "#E6F8F1" : "#FDECEE"}, #FFFFFF)` : "#F7F8FB" }} />
      <div style={{ position: "absolute", right: 70, top: 256, display: "flex", alignItems: "center", gap: 16, padding: "16px 34px", borderRadius: 999, background: tag.c, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: 60, boxShadow: `0 10px 24px ${tag.c}55` }}>
        <Glyph name={tag.icon} size={58} color="#FFFFFF" stroke={2.6} />
        {tag.text}
      </div>
      <div style={{ position: "absolute", left: 70, top: 470, width: 170, height: 170, borderRadius: "50%", background: hue, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Glyph name="mail" size={92} color="#FFFFFF" />
      </div>
      {ours ? (
        <>
          <div style={{ position: "absolute", left: 280, top: 480, fontFamily: SANS, fontWeight: 800, fontSize: 70, color: INK }}>Cold email</div>
          <div style={{ position: "absolute", left: 280, top: 572, fontFamily: SANS, fontWeight: 600, fontSize: 50, color: MUTED }}>from one domain</div>
          <div style={{ position: "absolute", left: 70, top: 730, width: 940, fontFamily: SANS, fontWeight: 800, fontSize: 96, lineHeight: 1.05, letterSpacing: "-0.03em", color: INK }}>Quick question for your team</div>
        </>
      ) : (
        <>
          <Bar x={280} y={500} w={360} h={52} c="#C9CFDB" />
          <Bar x={280} y={584} w={260} h={40} />
          <Bar x={70} y={740} w={900} h={84} c="#D3D8E3" />
          <Bar x={70} y={850} w={640} h={84} c="#D3D8E3" />
        </>
      )}
      {widths.map((w, i) => (
        <Bar key={i} x={70} y={1010 + i * 74} w={w * (ours ? 1 : 0.9 + 0.1 * random(`w${seed}${i}`))} h={34} />
      ))}
      <div style={{ position: "absolute", left: 70, top: 1600, display: "flex", gap: 30 }}>
        {[
          ["reply", "Reply"],
          ["forward", "Forward"],
        ].map(([icon, text]) => (
          <div key={text} style={{ display: "flex", alignItems: "center", gap: 16, padding: "22px 40px", borderRadius: 999, border: "4px solid #DDE2EB", fontFamily: SANS, fontWeight: 700, fontSize: 52, color: INK }}>
            <Glyph name={icon!} size={52} color={INK} />
            {text}
          </div>
        ))}
      </div>
    </div>
  );
};

export const CARD_W = 270;
export const CARD_H = 480;
export const GRID = { x: [99, 405, 711], y: [420, 936, 1452] };

export const MailScreen: React.FC<{ good: number; ring?: number }> = ({ good, ring = 1 }) => {
  const ok = good > 0.5;
  const c = ok ? GREEN : RED;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, background: SCREEN_BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 390, background: ok ? "#E3F6EF" : "#FBE6E9" }} />
      <div style={{ position: "absolute", right: 99, top: 236, display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 112, letterSpacing: "-0.03em", color: c }}>{ok ? "Inbox" : "Spam"}</div>
      </div>
      {GRID.y.map((y, r) =>
        GRID.x.map((x, col) => {
          const center = r === 1 && col === 1;
          return (
            <div key={`${r}${col}`} style={{ position: "absolute", left: x, top: y, width: CARD_W, height: CARD_H, borderRadius: 26, overflow: "hidden", boxShadow: "0 14px 30px rgba(30,36,51,0.12)", background: PAPER }}>
              {center ? null : (
                <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transformOrigin: "0 0", transform: `scale(${CARD_W / PW})` }}>
                  <EmailPage good={good} ours={false} seed={r * 3 + col} />
                </div>
              )}
            </div>
          );
        }),
      )}
      <div style={{ position: "absolute", left: GRID.x[1]! - 14, top: GRID.y[1]! - 14, width: CARD_W + 28, height: CARD_H + 28, borderRadius: 36, border: `8px solid ${c}`, opacity: ring }} />
    </div>
  );
};

export type BladeKind = "ours" | "other" | "mi" | "empty";
export type BladeState = { kind: BladeKind; hue?: string; label?: string; burn?: number; warm?: number; safe?: number; slide?: number; dy?: number };

export const BLADE = { x: 60, w: 960, h: 400, pitch: 420, y0: 760 };
export const SCREEN = { dx: 716, dy: 26, w: 196, h: 348 };

export const Blade: React.FC<{ y: number; st: BladeState; f: number; seed: number }> = ({ y, st, f, seed }) => {
  const { x, w, h } = BLADE;
  if (st.kind === "empty") {
    return (
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, background: "#222838", boxShadow: "inset 0 6px 16px rgba(0,0,0,0.45)" }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: i ? w - 44 : 24, top: h / 2 - 10, width: 20, height: 20, borderRadius: "50%", background: "#3A4358" }} />
        ))}
      </div>
    );
  }
  const burn = st.burn ?? 0;
  const mi = st.kind === "mi";
  const ours = st.kind === "ours";
  const body = mi ? BLUE : ours ? "#F4F6FA" : st.hue ?? HUES[0]!;
  const text = mi ? "#FFFFFF" : INK;
  const off = (st.slide ?? 0) * 1200;
  const blinkOn = (i: number) => (Math.floor((f + seed * 7 + i * 5) / (6 + ((seed + i) % 5))) % 3 !== 0 ? 1 : 0.25);
  return (
    <div style={{ position: "absolute", left: x + off, top: y + (st.dy ?? 0) * BLADE.pitch, width: w, height: h, opacity: 1 - Math.abs(st.slide ?? 0) * 0.6 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: body, boxShadow: "0 10px 20px rgba(0,0,0,0.35), inset 0 4px 0 rgba(255,255,255,0.25), inset 0 -8px 0 rgba(0,0,0,0.12)" }} />
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 22 + i * 26, top: 70, width: 14, height: h - 140, borderRadius: 7, background: "rgba(0,0,0,0.16)" }} />
      ))}
      <div style={{ position: "absolute", left: 96, top: h / 2 - 70, width: 140, height: 140, borderRadius: "50%", background: mi ? "#FFFFFF" : ours ? BLUE : "rgba(255,255,255,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Glyph name={ours || mi ? "globe" : "mail"} size={84} color={mi ? BLUE : "#FFFFFF"} />
      </div>
      {st.label ? (
        <div style={{ position: "absolute", left: 270, top: 70, fontFamily: SANS, fontWeight: 800, fontSize: 68, letterSpacing: "-0.02em", color: text, whiteSpace: "nowrap" }}>{st.label}</div>
      ) : (
        <>
          <Bar x={270} y={92} w={300} h={50} c="rgba(255,255,255,0.55)" />
          <Bar x={270} y={162} w={200} h={36} c="rgba(255,255,255,0.35)" />
        </>
      )}
      {mi ? (
        <>
          <div style={{ position: "absolute", left: 270, top: 196, width: 410, height: 36, borderRadius: 18, background: "rgba(255,255,255,0.25)", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${clamp(st.warm ?? 0) * 100}%`, borderRadius: 18, background: `linear-gradient(90deg, ${ORANGE}, ${YELLOW} 60%, ${GREEN})` }} />
          </div>
          <div style={{ position: "absolute", left: 270, top: 262, display: "flex", alignItems: "center", gap: 12, padding: "8px 22px", borderRadius: 999, background: "#FFFFFF", color: GREEN, fontFamily: SANS, fontWeight: 800, fontSize: 48, opacity: clamp(st.safe ?? 0), transform: `scale(${0.7 + 0.3 * expoOut(clamp(st.safe ?? 0))})`, transformOrigin: "0 50%" }}>
            <Glyph name="shield" size={46} color={GREEN} stroke={2.6} />
            Safe limit
          </div>
        </>
      ) : (
        <div style={{ position: "absolute", left: 270, top: 260, display: "flex", gap: 22 }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const c = ours ? (burn > 0.3 ? RED : GREEN) : i % 2 ? YELLOW : GREEN;
            return <div key={i} style={{ width: 34, height: 34, borderRadius: "50%", background: c, opacity: blinkOn(i), boxShadow: `0 0 16px ${c}` }} />;
          })}
        </div>
      )}
      <div style={{ position: "absolute", left: SCREEN.dx - 10, top: SCREEN.dy - 10, width: SCREEN.w + 20, height: SCREEN.h + 20, borderRadius: 26, background: "#141824" }} />
      <div style={{ position: "absolute", left: SCREEN.dx, top: SCREEN.dy, width: SCREEN.w, height: SCREEN.h, borderRadius: 16, background: mi ? "#E3F6EF" : ours ? "#FBE6E9" : "#2E3650", overflow: "hidden" }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 18, top: 30 + i * 62, width: 160 - (i % 2) * 40, height: 22, borderRadius: 11, background: mi ? GREEN : ours ? RED : "rgba(255,255,255,0.25)", opacity: 0.6 }} />
        ))}
      </div>
      {burn > 0 ? <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "radial-gradient(ellipse 70% 90% at 40% 50%, rgba(40,10,10,0.85), rgba(70,20,20,0.6))", opacity: burn }} /> : null}
    </div>
  );
};

export const RACK_TOP = BLADE.y0 - BLADE.pitch * 3 - 40;
export const RACK_BOTTOM = BLADE.y0 + BLADE.pitch * 3 + BLADE.h + 40;

export const RackBody: React.FC<{ f: number; blades: (slot: number) => BladeState; slots?: number[]; sign?: React.ReactNode }> = ({ f, blades, slots = [-3, -2, -1, 0, 1, 2, 3], sign }) => (
  <>
    <div style={{ position: "absolute", left: -20, top: RACK_TOP - 120, width: 1120, height: RACK_BOTTOM - RACK_TOP + 160, borderRadius: 30, background: RACK, boxShadow: "0 40px 60px rgba(30,36,51,0.35)" }} />
    <div style={{ position: "absolute", left: 20, top: RACK_TOP, width: 1040, height: RACK_BOTTOM - RACK_TOP, background: "#1D2231", overflow: "hidden" }}>
      {slots.map((s) => {
        const st = blades(s);
        return (
          <div key={s} style={{ position: "absolute", left: -20, top: BLADE.y0 + s * BLADE.pitch - RACK_TOP, width: 1080, height: BLADE.h }}>
            <Blade y={0} st={{ kind: "empty" }} f={f} seed={s + 5} />
            {st.kind === "empty" ? null : <Blade y={0} st={st} f={f} seed={s + 5} />}
          </div>
        );
      })}
    </div>
    {[-20, 1060].map((x) => (
      <div key={x} style={{ position: "absolute", left: x, top: RACK_TOP, width: 40, height: RACK_BOTTOM - RACK_TOP, background: RAIL, backgroundImage: "radial-gradient(circle, #1D2231 5px, transparent 6px)", backgroundSize: "40px 60px" }} />
    ))}
    <div style={{ position: "absolute", left: 40, top: RACK_TOP - 112, width: 1000, height: 104, display: "flex", alignItems: "center", justifyContent: "center" }}>{sign}</div>
  </>
);

export const Room: React.FC<{ floorY: number }> = ({ floorY }) => (
  <>
    <div style={{ position: "absolute", left: -3000, top: -3000, width: 7080, height: 3000 + floorY, background: WALL }} />
    <div style={{ position: "absolute", left: -3000, top: floorY, width: 7080, height: 4000, background: FLOOR }} />
    <div style={{ position: "absolute", left: -3000, top: floorY, width: 7080, height: 10, background: "rgba(30,36,51,0.12)" }} />
  </>
);

export const Flames: React.FC<{ f: number; x: number; y: number; w: number; p: number }> = ({ f, x, y, w, p }) => {
  if (p <= 0.01) return null;
  const n = 8;
  const base = 200;
  const tongue = (cx: number, hh: number, ww: number, lean: number, color: string, key: string) => (
    <path key={key} d={`M ${cx - ww} ${base} C ${cx - ww * 1.1} ${base - hh * 0.35}, ${cx - ww * 0.2 + lean * 0.4} ${base - hh * 0.6}, ${cx + lean} ${base - hh} C ${cx + ww * 0.3 + lean * 0.4} ${base - hh * 0.55}, ${cx + ww * 1.1} ${base - hh * 0.35}, ${cx + ww} ${base} Z`} fill={color} />
  );
  return (
    <svg style={{ position: "absolute", left: x - w * 0.4, top: y - w * 1.9, width: w * 1.8, height: w * 2.3, overflow: "visible", pointerEvents: "none", filter: `drop-shadow(0 0 ${w * 0.08}px rgba(240,120,72,0.8))` }} viewBox="0 0 180 230">
      <ellipse cx={90} cy={base} rx={62 * p} ry={16 * p} fill={RED} />
      {Array.from({ length: n }, (_, i) => {
        const cx = 36 + (i / (n - 1)) * 108;
        const mid = 1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
        const flick = 0.8 + 0.2 * Math.sin(f / 2.6 + i * 2.1) + 0.08 * Math.sin(f / 1.3 + i);
        const hgt = (55 + 135 * mid * (0.7 + 0.5 * random(`fh${i}`))) * p * flick;
        const lean = 10 * Math.sin(f / 4 + i * 1.3);
        const ww = 13 + 9 * mid;
        return (
          <g key={i}>
            {tongue(cx, hgt, ww, lean, RED, "a")}
            {tongue(cx, hgt * 0.7, ww * 0.72, lean * 0.7, ORANGE, "b")}
            {tongue(cx, hgt * 0.4, ww * 0.45, lean * 0.4, YELLOW, "c")}
          </g>
        );
      })}
      <ellipse cx={90} cy={base - 4} rx={44 * p} ry={9 * p} fill={ORANGE} />
      <ellipse cx={90} cy={base - 6} rx={24 * p} ry={5 * p} fill={YELLOW} />
      {Array.from({ length: 10 }, (_, i) => {
        const life = 26 + 10 * random(`ek${i}`);
        const k = ((f + i * 9) % life) / life;
        const ex = 40 + 100 * random(`ex${i}`) + Math.sin(k * 5 + i) * 8;
        const ey = base - 40 - k * 170 * p;
        return <circle key={`e${i}`} cx={ex} cy={ey} r={2.4 * (1 - k)} fill={YELLOW} opacity={p * (1 - k)} />;
      })}
    </svg>
  );
};

export const Smoke: React.FC<{ f: number; x: number; y: number; w: number; p: number }> = ({ f, x, y, w, p }) => {
  if (p <= 0.01) return null;
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const life = 60;
        const k = ((f + i * 6) % life) / life;
        const r = w * (0.18 + 0.3 * k);
        const px = x + w * (0.2 + 0.6 * random(`sm${i}`)) + Math.sin(k * 4 + i) * w * 0.08;
        const py = y - w * 0.6 - k * w * 2.2;
        return <div key={i} style={{ position: "absolute", left: px - r, top: py - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#5A6070", opacity: p * 0.35 * Math.sin(Math.PI * k) }} />;
      })}
    </>
  );
};

export const Readout: React.FC<{ z: number; levels: string[]; x?: number; y?: number; opacity?: number }> = ({ z, levels, x = 60, y = 262, opacity = 1 }) => {
  const idx = Math.max(0, Math.min(levels.length - 1, Math.round(z)));
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 22, padding: "18px 30px 18px 24px", borderRadius: 26, background: "rgba(20,24,40,0.86)", boxShadow: "0 14px 30px rgba(20,24,40,0.25)", opacity }}>
      <Glyph name="search" size={52} color="#FFFFFF" stroke={2.6} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {levels.map((_, i) => {
          const d = Math.abs(z - i);
          return <div key={i} style={{ width: 16 + 30 * clamp(1 - d), height: 8, borderRadius: 4, background: d < 0.5 ? "#FFFFFF" : "rgba(255,255,255,0.3)" }} />;
        })}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: "#FFFFFF", whiteSpace: "nowrap", minWidth: 260 }}>{levels[idx]}</div>
    </div>
  );
};

export const Caption: React.FC<{ f: number; items: { at: number; text: string; color?: string }[]; y?: number; outAt?: number }> = ({ f, items, y = 1500, outAt }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), -1);
  if (idx < 0) return null;
  const it = items[idx]!;
  const p = expoOut(lin(f, it.at, it.at + 14));
  const gone = outAt === undefined ? 0 : lin(f, outAt, outAt + 10);
  const words = it.text.split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", justifyContent: "center", opacity: 1 - gone }}>
      <div style={{ padding: "24px 44px", borderRadius: 30, background: "rgba(255,255,255,0.94)", boxShadow: "0 18px 40px rgba(20,24,40,0.22)", transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`, fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: "-0.02em", color: INK, textAlign: "center", lineHeight: 1.1 }}>
        {words.map((w, i) => {
          const hl = w.includes("*");
          const q = clamp((f - it.at - i * 2) / 6);
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 0.12em", opacity: q, color: hl ? it.color ?? BLUE : INK }}>
              {w.replace(/\*/g, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Callout: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; icon?: string; outAt?: number; below?: boolean }> = ({ f, at, x, y, text, color = RED, icon = "flame", outAt, below }) => {
  const p = expoOut(lin(f, at, at + 16));
  const gone = outAt === undefined ? 0 : lin(f, outAt, outAt + 10);
  if (p <= 0 || gone >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, ${below ? 0 : -100}%) scale(${0.8 + 0.2 * p})`, transformOrigin: below ? "50% 0" : "50% 100%", opacity: p * (1 - gone), display: "flex", flexDirection: below ? "column-reverse" : "column", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 36px", borderRadius: 999, background: color, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: 60, whiteSpace: "nowrap", boxShadow: `0 14px 30px ${color}66` }}>
        <Glyph name={icon} size={58} color="#FFFFFF" stroke={2.6} />
        {text}
      </div>
      <div style={{ width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", ...(below ? { borderBottom: `26px solid ${color}` } : { borderTop: `26px solid ${color}` }) }} />
    </div>
  );
};
