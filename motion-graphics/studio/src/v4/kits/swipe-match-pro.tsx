import type React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const C = {
  night: "#120F16",
  nightRaised: "#1D1923",
  nightLine: "rgba(255,255,255,0.09)",
  card: "#FFFDF9",
  cardLine: "rgba(23,20,28,0.09)",
  ink: "#17141C",
  inkSoft: "#5E5866",
  inkFaint: "#9C96A3",
  white: "#FFFFFF",
  apricot: "#FF8A4C",
  apricotDeep: "#E8682A",
  nope: "#E23B47",
  nopeDeep: "#B8232F",
  nopeSoft: "#FDE4E5",
  like: "#1FA463",
  likeDeep: "#137A47",
  likeSoft: "#DDF4E7",
  brand: "#2870BC",
  skin: "#D99B76",
  skinLight: "#EDBC98",
  skinDark: "#B57552",
};

export const PHONE = { x: 58, y: 46, w: 964, h: 1960, bezel: 12, radius: 112 };
export const SCREEN = { x: PHONE.x + PHONE.bezel, y: PHONE.y + PHONE.bezel, w: PHONE.w - PHONE.bezel * 2, h: PHONE.h - PHONE.bezel * 2 };
export const CARD = { x: 22, y: 190, w: 896, h: 1150, photo: 500 };

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const shake = (f: number, at: number, amp = 14, dur = 14) => {
  const k = f - at;
  if (k < 0 || k > dur) return { x: 0, y: 0 };
  const d = (1 - k / dur) ** 2;
  return { x: (random(`sx${at}-${k}`) - 0.5) * 2 * amp * d, y: (random(`sy${at}-${k}`) - 0.5) * 2 * amp * d };
};

export const Backdrop: React.FC<{ f: number }> = ({ f }) => {
  const lights = Array.from({ length: 22 }, (_, i) => ({
    x: random(`bx${i}`) * 1080,
    y: random(`by${i}`) * 1920,
    r: 40 + random(`br${i}`) * 120,
    c: random(`bc${i}`) > 0.75 ? "120,190,200" : "255,180,110",
    a: 0.18 + random(`ba${i}`) * 0.3,
  }));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 22% 18%, #4A3226 0%, #24171A 46%, #0F0B0E 100%)" }}>
      {lights.map((l, i) => {
        const tw = 0.85 + 0.15 * Math.sin(f * 0.05 + i);
        return <div key={i} style={{ position: "absolute", left: l.x - l.r, top: l.y - l.r, width: l.r * 2, height: l.r * 2, borderRadius: "50%", background: `radial-gradient(circle, rgba(${l.c},${l.a * tw}) 0%, rgba(${l.c},${l.a * 0.5 * tw}) 45%, rgba(${l.c},0) 70%)` }} />;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, bottom: 0, background: "linear-gradient(180deg, rgba(60,36,24,0) 0%, rgba(74,46,30,0.9) 30%, #3A2418 100%)" }} />
    </AbsoluteFill>
  );
};

export const Phone: React.FC<{ children: React.ReactNode; background?: string }> = ({ children, background = C.night }) => (
  <>
    <div style={{ position: "absolute", left: PHONE.x, top: PHONE.y, width: PHONE.w, height: PHONE.h, borderRadius: PHONE.radius, background: "linear-gradient(135deg, #8E8A92 0%, #3A373E 18%, #232126 50%, #1A181C 82%, #4A464E 100%)", boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.35), inset -2px -2px 0 rgba(0,0,0,0.6), 30px 44px 70px rgba(0,0,0,0.6), 8px 12px 20px rgba(0,0,0,0.4)" }} />
    <div style={{ position: "absolute", left: PHONE.x + 5, top: PHONE.y + 5, width: PHONE.w - 10, height: PHONE.h - 10, borderRadius: PHONE.radius - 5, background: "#050506" }} />
    <div style={{ position: "absolute", left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, borderRadius: PHONE.radius - PHONE.bezel, overflow: "hidden", background }}>
      {children}
      <div style={{ position: "absolute", left: SCREEN.w / 2 - 20, top: 22, width: 40, height: 40, borderRadius: 20, background: "#050506", boxShadow: "inset 0 0 0 3px #16151A" }} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(118deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 22%, rgba(255,255,255,0) 34%, rgba(255,255,255,0) 100%)" }} />
    </div>
  </>
);

export const StatusBar: React.FC<{ light?: boolean }> = ({ light = true }) => {
  const c = light ? C.white : C.ink;
  return (
    <div style={{ position: "absolute", left: 52, right: 52, top: 26, height: 34, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>
        {[12, 18, 24, 30].map((h, i) => (
          <div key={i} style={{ width: 8, height: h, borderRadius: 2, background: c, opacity: i < 3 ? 1 : 0.35 }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <div style={{ width: 54, height: 28, borderRadius: 8, border: `3px solid ${c}`, padding: 3, opacity: 0.9 }}>
          <div style={{ width: "72%", height: "100%", borderRadius: 3, background: c }} />
        </div>
        <div style={{ width: 4, height: 10, borderRadius: 2, background: c, opacity: 0.9 }} />
      </div>
    </div>
  );
};

export const LogoMark: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x="4" y="10" width="30" height="38" rx="9" fill={C.apricot} transform="rotate(-12 19 29)" />
    <rect x="22" y="8" width="30" height="38" rx="9" fill={C.white} transform="rotate(10 37 27)" />
    <path d="M30 27 C30 22 37 21 37 26 C37 21 44 22 44 27 C44 32 37 36 37 36 C37 36 30 32 30 27 Z" fill={C.apricot} transform="rotate(10 37 27)" />
  </svg>
);

export const AppHeader: React.FC<{ title: string; large?: boolean; right?: React.ReactNode }> = ({ title, large = false, right }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: large ? 84 : 92, display: "flex", alignItems: "center", gap: 18 }}>
    {!large && <LogoMark />}
    <div style={{ flex: 1, fontFamily: large ? FONT.display : FONT.ui, fontWeight: large ? 700 : 760, fontSize: large ? 92 : 50, color: C.white, letterSpacing: large ? "-0.045em" : "-0.02em", lineHeight: 1 }}>{title}</div>
    {right ?? (
      <svg width={52} height={52} viewBox="0 0 52 52">
        {[14, 26, 38].map((y, i) => (
          <g key={y}>
            <line x1={6} y1={y} x2={46} y2={y} stroke={C.white} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
            <circle cx={[34, 16, 28][i]} cy={y} r={6} fill={C.night} stroke={C.white} strokeWidth={4} />
          </g>
        ))}
      </svg>
    )}
  </div>
);

export const FlagIcon: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = C.white }) => (
  <svg width={size} height={size} viewBox="0 0 28 28">
    <line x1={7} y1={4} x2={7} y2={25} stroke={color} strokeWidth={3.2} strokeLinecap="round" />
    <path d="M8 5 L22 5 L18 10.5 L22 16 L8 16 Z" fill={color} />
  </svg>
);

export const TickIcon: React.FC<{ size?: number; color?: string; width?: number }> = ({ size = 28, color = C.white, width = 4 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28">
    <path d="M5 14.5 L11.5 21 L23 8" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CrossIcon: React.FC<{ size?: number; color?: string; width?: number }> = ({ size = 28, color = C.nope, width = 4.5 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28">
    <path d="M7 7 L21 21 M21 7 L7 21" stroke={color} strokeWidth={width} strokeLinecap="round" />
  </svg>
);

export const HeartIcon: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = C.like }) => (
  <svg width={size} height={size} viewBox="0 0 28 28">
    <path d="M14 24 C14 24 3 17.5 3 10.2 C3 6.4 6 4 9.2 4 C11.4 4 13 5.2 14 7 C15 5.2 16.6 4 18.8 4 C22 4 25 6.4 25 10.2 C25 17.5 14 24 14 24 Z" fill={color} />
  </svg>
);

export const VerifiedBadge: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = C.brand }) => (
  <svg width={size} height={size} viewBox="0 0 44 44">
    <path d="M22 3 L27 7 L33.5 6.5 L35.5 12.5 L41 16 L39 22 L41 28 L35.5 31.5 L33.5 37.5 L27 37 L22 41 L17 37 L10.5 37.5 L8.5 31.5 L3 28 L5 22 L3 16 L8.5 12.5 L10.5 6.5 L17 7 Z" fill={color} />
    <path d="M14 22.5 L19.5 28 L30 16.5" fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export type ChipKind = "flag" | "ok" | "info";
export type ChipSpec = { text: string; kind: ChipKind; at?: number };

export const Chip: React.FC<{ f: number; chip: ChipSpec }> = ({ f, chip }) => {
  const p = chip.at === undefined ? 1 : snap(f, chip.at);
  if (chip.at !== undefined && f < chip.at) return <div style={{ height: 64 }} />;
  const bg = chip.kind === "flag" ? C.nope : chip.kind === "ok" ? C.like : C.ink;
  const soft = chip.kind === "flag" ? C.nopeSoft : chip.kind === "ok" ? C.likeSoft : "#EEEAF1";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, height: 64, transform: `translateX(${(1 - Math.min(1, p)) * -40}px) scale(${0.9 + 0.1 * p})`, transformOrigin: "0 50%", opacity: Math.min(1, p * 2) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: soft, borderRadius: 32, padding: "0 26px 0 8px", height: 64 }}>
        <div style={{ width: 48, height: 48, borderRadius: 24, background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {chip.kind === "flag" ? <FlagIcon size={28} /> : chip.kind === "ok" ? <TickIcon size={30} /> : <div style={{ width: 14, height: 14, borderRadius: 7, background: C.white }} />}
        </div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 42, color: chip.kind === "flag" ? C.nopeDeep : chip.kind === "ok" ? C.likeDeep : C.ink, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{chip.text}</div>
      </div>
    </div>
  );
};

export const ProfileCard: React.FC<{
  f: number;
  photo: React.ReactNode;
  name: string;
  sub: string;
  chips: ChipSpec[];
  verified?: boolean;
  badge?: string;
  badgeAt?: number;
  glow?: string;
}> = ({ f, photo, name, sub, chips, verified = false, badge, badgeAt = -100, glow }) => {
  const bp = snap(f, badgeAt);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.h, borderRadius: 44, overflow: "hidden", background: C.card, boxShadow: glow ? `0 0 0 6px ${glow}, 14px 22px 48px rgba(0,0,0,0.5)` : "14px 22px 48px rgba(0,0,0,0.5), 3px 4px 8px rgba(0,0,0,0.25)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.photo, overflow: "hidden" }}>{photo}</div>
      {badge && f >= badgeAt && (
        <div style={{ position: "absolute", left: 30, top: 30, transform: `scale(${Math.min(1.08, bp)})`, transformOrigin: "0 0", background: C.white, borderRadius: 30, padding: "10px 26px", fontFamily: FONT.ui, fontWeight: 760, fontSize: 40, color: C.ink, letterSpacing: "-0.02em", boxShadow: "6px 10px 18px rgba(0,0,0,0.3)" }}>{badge}</div>
      )}
      <div style={{ position: "absolute", left: 44, top: CARD.photo + 30, right: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 84, color: C.ink, letterSpacing: "-0.045em", lineHeight: 1.05, whiteSpace: "nowrap" }}>{name}</div>
          {verified && <VerifiedBadge size={56} />}
        </div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 550, fontSize: 42, color: C.inkSoft, letterSpacing: "-0.015em", marginTop: 8 }}>{sub}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 30 }}>
          {chips.map((c) => (
            <Chip key={c.text} f={f} chip={c} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const Stamp: React.FC<{ kind: "nope" | "like"; p: number; scale?: number }> = ({ kind, p, scale = 1 }) => {
  if (p <= 0.01) return null;
  const nope = kind === "nope";
  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        ...(nope ? { right: 46 } : { left: 46 }),
        transform: `rotate(${nope ? 14 : -14}deg) scale(${scale})`,
        transformOrigin: nope ? "100% 0" : "0 0",
        opacity: p,
        background: nope ? C.nope : C.like,
        border: `8px solid ${C.white}`,
        borderRadius: 26,
        padding: "8px 38px 14px",
        fontFamily: FONT.display,
        fontWeight: 820,
        fontSize: 150,
        color: C.white,
        letterSpacing: "0.02em",
        lineHeight: 1,
        boxShadow: "10px 16px 30px rgba(0,0,0,0.35)",
      }}
    >
      {nope ? "NOPE" : "LIKE"}
    </div>
  );
};

export type SwipeSpec = { at: number; dir: -1 | 1; drag?: number; hold?: number; fly?: number; stampAt?: number };

export const swipeState = (f: number, s: SwipeSpec) => {
  const drag = s.drag ?? 14;
  const hold = s.hold ?? 150;
  const fly = s.fly ?? 14;
  let dx = 0;
  let dy = 0;
  if (f >= s.at - drag && f < s.at) dx = s.dir * hold * EASE.out(clamp01((f - (s.at - drag)) / drag));
  if (f >= s.at) {
    const q = EASE.in(clamp01((f - s.at) / fly));
    dx = s.dir * (hold + 1350 * q);
    dy = 120 * q;
  }
  const rot = Math.max(-28, Math.min(28, dx * 0.03));
  const stampP = s.stampAt === undefined ? clamp01(Math.abs(dx) / 110) : f >= s.stampAt ? 1 : 0;
  const stampScale = s.stampAt === undefined ? 1 : 1 + 0.9 * (1 - Math.min(1, snap(f, s.stampAt)));
  return { dx, dy, rot, stampP, stampScale, gone: f >= s.at + fly, dragging: f >= s.at - drag && f < s.at + 4 };
};

export type StackItem = { id: string; swipe?: SwipeSpec; render: (f: number) => React.ReactNode };

export const CardStack: React.FC<{ f: number; items: StackItem[] }> = ({ f, items }) => {
  const shown: React.ReactNode[] = [];
  let depth = 0;
  items.forEach((item, i) => {
    const s = item.swipe ? swipeState(f, item.swipe) : null;
    if (s?.gone) return;
    let d = 0;
    for (let k = 0; k < i; k++) {
      const prev = items[k]!.swipe;
      if (!prev) {
        d += 1;
        continue;
      }
      d += 1 - tween(f, prev.at, prev.at + 10, EASE.out);
    }
    if (d > 2.2) return;
    depth = d;
    const scale = 1 - 0.045 * depth;
    const y = 34 * depth;
    const dx = s && depth < 0.01 ? s.dx : 0;
    const dy = s && depth < 0.01 ? s.dy : 0;
    const rot = s && depth < 0.01 ? s.rot : 0;
    shown.push(
      <div key={item.id} style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, zIndex: 100 - i, transformOrigin: "50% 110%", transform: `translate(${dx}px, ${y + dy}px) rotate(${rot}deg) scale(${scale})`, filter: depth > 0.5 ? `brightness(${1 - 0.18 * Math.min(1, depth - 0.5)})` : undefined }}>
        {item.render(f)}
        {s && item.swipe && depth < 0.01 && <Stamp kind={item.swipe.dir < 0 ? "nope" : "like"} p={s.stampP} scale={s.stampScale} />}
      </div>,
    );
  });
  return <>{shown.reverse()}</>;
};

export const EdgeTag: React.FC<{ side: "left" | "right"; p: number; y?: number }> = ({ side, p, y = 470 }) => {
  if (p <= 0.01) return null;
  const left = side === "left";
  return (
    <div style={{ position: "absolute", top: y, ...(left ? { left: 0 } : { right: 0 }), zIndex: 300, transform: `translateX(${(1 - p) * (left ? -280 : 280)}px)`, display: "flex", alignItems: "center", gap: 14, background: left ? C.nope : C.like, color: C.white, borderRadius: left ? "0 40px 40px 0" : "40px 0 0 40px", padding: left ? "18px 36px 18px 30px" : "18px 30px 18px 36px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 54, letterSpacing: "-0.02em", boxShadow: "8px 12px 24px rgba(0,0,0,0.4)" }}>
      {left && (
        <svg width={40} height={40} viewBox="0 0 40 40">
          <path d="M26 8 L12 20 L26 32" fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {left ? "Spam" : "Inbox"}
      {!left && (
        <svg width={40} height={40} viewBox="0 0 40 40">
          <path d="M14 8 L28 20 L14 32" fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

export const ActionBar: React.FC<{ f: number; nopeAt?: number[]; likeAt?: number[]; y?: number }> = ({ f, nopeAt = [], likeAt = [], y = 1300 }) => {
  const press = (list: number[]) => list.reduce((m, t) => Math.max(m, f >= t - 2 && f < t + 10 ? 1 - Math.abs(f - t - 2) / 8 : 0), 0);
  const n = press(nopeAt);
  const l = press(likeAt);
  const Btn: React.FC<{ x: number; size: number; on: number; color: string; children: React.ReactNode }> = ({ x, size, on, color, children }) => (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, background: on > 0.05 ? color : "rgba(255,255,255,0.94)", boxShadow: "inset 0 3px 0 rgba(255,255,255,0.9), inset 0 -4px 8px rgba(0,0,0,0.08), 10px 16px 30px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - on * 0.1})`, zIndex: 200 }}>
      {children}
    </div>
  );
  return (
    <>
      <Btn x={300} size={164} on={n} color={C.nope}>
        <CrossIcon size={74} color={n > 0.05 ? C.white : C.nope} width={4.2} />
      </Btn>
      <Btn x={470} size={106} on={0} color={C.apricot}>
        <svg width={50} height={50} viewBox="0 0 28 28">
          <path d="M14 3 L17 10.5 L25 11 L19 16.2 L21 24 L14 19.8 L7 24 L9 16.2 L3 11 L11 10.5 Z" fill={C.apricot} />
        </svg>
      </Btn>
      <Btn x={640} size={164} on={l} color={C.like}>
        <HeartIcon size={78} color={l > 0.05 ? C.white : C.like} />
      </Btn>
    </>
  );
};

export const TabBar: React.FC<{ active: number; y?: number }> = ({ active, y = 1690 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 130, borderTop: `2px solid ${C.nightLine}`, display: "flex", justifyContent: "space-around", alignItems: "center" }}>
    {[0, 1, 2].map((i) => {
      const c = i === active ? C.apricot : "rgba(255,255,255,0.42)";
      return (
        <svg key={i} width={66} height={66} viewBox="0 0 66 66">
          {i === 0 && (
            <g>
              <rect x={14} y={10} width={34} height={46} rx={8} fill="none" stroke={c} strokeWidth={5} transform="rotate(-10 31 33)" />
              <rect x={20} y={10} width={34} height={46} rx={8} fill={c} transform="rotate(8 37 33)" />
            </g>
          )}
          {i === 1 && <path d="M10 14 H56 V44 H30 L18 54 V44 H10 Z" fill="none" stroke={c} strokeWidth={5} strokeLinejoin="round" />}
          {i === 2 && (
            <g>
              <circle cx={33} cy={24} r={11} fill="none" stroke={c} strokeWidth={5} />
              <path d="M12 56 C14 42 52 42 54 56" fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" />
            </g>
          )}
        </svg>
      );
    })}
  </div>
);

export const Thumb: React.FC<{ x: number; y: number; p: number; press?: number }> = ({ x, y, p, press = 0 }) => {
  if (p <= 0.01) return null;
  const ox = (1 - p) * 420;
  const oy = (1 - p) * 520;
  return (
    <div style={{ position: "absolute", left: x + ox, top: y + oy, width: 0, height: 0, zIndex: 800 }}>
      <div style={{ position: "absolute", left: -70, top: -40, width: 190, height: 640, transformOrigin: "70px 40px", transform: `rotate(-32deg) scale(${1 - press * 0.03})` }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: 150, height: 640, borderRadius: "80px 80px 60px 60px", background: `linear-gradient(90deg, ${C.skinLight} 0%, ${C.skin} 46%, ${C.skinDark} 100%)`, boxShadow: "inset 6px 8px 14px rgba(255,230,210,0.35), inset -10px -6px 18px rgba(120,60,40,0.35), 18px 26px 34px rgba(0,0,0,0.4)" }} />
        <div style={{ position: "absolute", left: 30, top: 14, width: 90, height: 112, borderRadius: "46px 46px 30px 30px", background: "linear-gradient(160deg, #F6D6C6 0%, #E7B8A4 60%, #D9A48E 100%)", boxShadow: "inset 0 -6px 0 rgba(255,245,238,0.6), 0 2px 0 rgba(150,80,60,0.25)" }} />
        <div style={{ position: "absolute", left: 46, top: 24, width: 26, height: 50, borderRadius: 13, background: "rgba(255,255,255,0.45)" }} />
        <div style={{ position: "absolute", left: 20, top: 210, width: 110, height: 10, borderRadius: 5, background: "rgba(140,80,58,0.28)" }} />
      </div>
    </div>
  );
};

export const Grip: React.FC = () => (
  <>
    {[1330, 1520, 1710].map((y, i) => (
      <div key={y} style={{ position: "absolute", left: 22 - i * 3, top: y, width: 62, height: 138, borderRadius: "30px 34px 34px 30px", background: `linear-gradient(90deg, ${C.skinDark} 0%, ${C.skin} 60%, ${C.skinLight} 100%)`, boxShadow: "6px 8px 14px rgba(0,0,0,0.45), inset -5px 3px 8px rgba(255,230,210,0.3), inset 4px -4px 8px rgba(110,55,35,0.35)", transform: `rotate(${-6 + i * 3}deg)` }} />
    ))}
  </>
);

export const Envelope: React.FC<{ w: number; color?: string; line?: string; style?: React.CSSProperties }> = ({ w, color = C.white, line = C.ink, style }) => (
  <svg width={w} height={w * 0.68} viewBox="0 0 100 68" style={style}>
    <rect x={3} y={3} width={94} height={62} rx={8} fill={color} stroke={line} strokeWidth={5} />
    <path d="M6 8 L50 40 L94 8" fill="none" stroke={line} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

export const BuildingPhoto: React.FC<{ f: number; sign: string; mood: "dusk" | "morning"; pour?: number; awning?: string; seed?: string }> = ({ f, sign, mood, pour = 0, awning = C.like, seed = "b" }) => {
  const W = CARD.w;
  const H = CARD.photo;
  const dusk = mood === "dusk";
  const envs = Math.round(pour * 26);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={`sky${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dusk ? "#3B2A5A" : "#9FD0E8"} />
          <stop offset="0.6" stopColor={dusk ? "#C8584A" : "#F4E3C4"} />
          <stop offset="1" stopColor={dusk ? "#F08A4B" : "#FCEBD0"} />
        </linearGradient>
        <linearGradient id={`face${seed}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={dusk ? "#B9A592" : "#F6EEE2"} />
          <stop offset="1" stopColor={dusk ? "#8A7666" : "#E2D3BF"} />
        </linearGradient>
        <radialGradient id={`sun${seed}`} cx="0.15" cy="0.12" r="0.6">
          <stop offset="0" stopColor={dusk ? "rgba(255,200,140,0.55)" : "rgba(255,250,225,0.95)"} />
          <stop offset="1" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#sky${seed})`} />
      <rect width={W} height={H} fill={`url(#sun${seed})`} />
      {dusk ? (
        <>
          <rect x={20} y={250} width={150} height={260} fill="#4A3048" />
          <rect x={724} y={210} width={170} height={300} fill="#4A3048" />
          <rect x={60} y={190} width={90} height={320} fill="#5A3A52" />
          <rect x={250} y={58} width={400} height={460} fill={`url(#face${seed})`} />
          <rect x={650} y={78} width={44} height={440} fill="#6E5C50" />
          <rect x={232} y={44} width={436} height={30} fill="#7A6658" />
          {Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 5 }, (_, c) => {
              const lit = random(`${seed}w${r}${c}`) > 0.25;
              return <rect key={`${r}${c}`} x={276 + c * 74} y={156 + r * 56} width={48} height={36} rx={3} fill={lit ? "#FFD27A" : "#5B4A44"} opacity={lit ? 0.95 : 1} />;
            }),
          )}
          <rect x={290} y={88} width={320} height={56} rx={8} fill="#1B1720" />
          <text x={450} y={128} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={40} fill="#FFFFFF" letterSpacing="-1">
            {sign}
          </text>
          {Array.from({ length: envs }, (_, i) => {
            const life = 34;
            const k = (f + random(`${seed}e${i}`) * life) % life;
            const sx = 300 + random(`${seed}ex${i}`) * 300;
            const sy = 170 + random(`${seed}ey${i}`) * 300;
            const ang = (random(`${seed}ea${i}`) - 0.5) * Math.PI * 1.4 - Math.PI / 2;
            const d = (k / life) * 520;
            return (
              <g key={i} transform={`translate(${sx + Math.cos(ang) * d * 1.3} ${sy + Math.sin(ang) * d * 0.7 + (k / life) ** 2 * 140}) rotate(${(random(`${seed}er${i}`) - 0.5) * 80 + k * 3})`} opacity={Math.min(1, k / 4)}>
                <rect x={-26} y={-18} width={52} height={36} rx={5} fill="#FFFFFF" stroke="#2A2230" strokeWidth={3} />
                <path d="M-23 -15 L0 3 L23 -15" fill="none" stroke="#2A2230" strokeWidth={3} />
              </g>
            );
          })}
          <rect x={0} y={480} width={W} height={20} fill="#2A1C26" />
        </>
      ) : (
        <>
          <ellipse cx={180} cy={470} rx={260} ry={70} fill="#B9D8A2" />
          <ellipse cx={720} cy={480} rx={300} ry={70} fill="#A9CF92" />
          <rect x={250} y={170} width={400} height={330} fill={`url(#face${seed})`} />
          <rect x={650} y={186} width={38} height={314} fill="#CDBBA4" />
          <path d={`M232 172 L668 172 L640 128 L260 128 Z`} fill="#8D6E58" />
          <rect x={290} y={192} width={320} height={56} rx={8} fill="#1B1720" />
          <text x={450} y={231} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={34} fill="#FFFFFF" letterSpacing="-1">
            {sign}
          </text>
          {[0, 1, 2].map((c) => (
            <g key={c}>
              <rect x={290 + c * 116} y={276} width={80} height={70} rx={6} fill="#FFE7A8" stroke="#8D6E58" strokeWidth={5} />
              <path d={`M${282 + c * 116} 276 L${378 + c * 116} 276 L${370 + c * 116} 260 L${290 + c * 116} 260 Z`} fill={awning} />
            </g>
          ))}
          <path d="M264 362 L636 362 L616 400 L284 400 Z" fill={awning} />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${284 + i * 44} 400 L${306 + i * 44} 400 L${295 + i * 44} 414 Z`} fill={awning} opacity={0.85} />
          ))}
          <rect x={410} y={414} width={80} height={86} rx={6} fill="#6B4E3A" />
          <circle cx={476} cy={460} r={5} fill="#FFD27A" />
          {[300, 560].map((x, i) => (
            <g key={x}>
              <rect x={x} y={460} width={48} height={40} rx={6} fill="#B5643E" />
              <circle cx={x + 24} cy={440} r={30} fill={i ? "#3E8E5A" : "#4FA36A"} />
              <circle cx={x + 6} cy={452} r={20} fill={i ? "#4FA36A" : "#3E8E5A"} />
            </g>
          ))}
          {pour > 0 && (
            <g transform={`translate(${560 + ((f * 3) % 260)} ${150 - ((f * 1.2) % 104)}) rotate(-12)`} opacity={0.95}>
              <rect x={-30} y={-20} width={60} height={40} rx={6} fill="#FFFFFF" stroke="#2A2230" strokeWidth={3} />
              <path d="M-27 -17 L0 4 L27 -17" fill="none" stroke="#2A2230" strokeWidth={3} />
            </g>
          )}
        </>
      )}
    </svg>
  );
};

export const MegaphonePhoto: React.FC<{ f: number }> = ({ f }) => (
  <svg width={CARD.w} height={CARD.photo} viewBox={`0 0 ${CARD.w} ${CARD.photo}`} style={{ display: "block" }}>
    <rect width={CARD.w} height={CARD.photo} fill="#D9455E" />
    <rect width={CARD.w} height={CARD.photo} fill="url(#megaLight)" />
    <defs>
      <radialGradient id="megaLight" cx="0.2" cy="0.15" r="0.8">
        <stop offset="0" stopColor="rgba(255,220,200,0.5)" />
        <stop offset="1" stopColor="rgba(80,0,20,0.2)" />
      </radialGradient>
    </defs>
    {[0, 1, 2].map((i) => {
      const k = ((f * 0.06 + i / 3) % 1);
      return <path key={i} d={`M ${560 + k * 220} ${120 - k * 70} Q ${640 + k * 260} 250 ${560 + k * 220} ${380 + k * 70}`} fill="none" stroke="#FFE9A8" strokeWidth={14} strokeLinecap="round" opacity={1 - k} />;
    })}
    <g transform="rotate(-8 400 250)">
      <path d="M220 200 L520 90 L520 410 L220 300 Z" fill="#FFF3D6" />
      <path d="M520 90 L520 410" stroke="#E7C98A" strokeWidth={18} />
      <rect x={170} y={190} width={70} height={120} rx={14} fill="#2B2230" />
      <rect x={250} y={290} width={52} height={120} rx={14} fill="#2B2230" transform="rotate(14 276 290)" />
      <path d="M240 200 L520 98 L520 150 L240 230 Z" fill="rgba(255,255,255,0.55)" />
    </g>
  </svg>
);

export const WindowPhoto: React.FC<{ f: number; tint?: string; seed?: string }> = ({ f, tint = "#2F6F6A", seed = "w" }) => (
  <svg width={CARD.w} height={CARD.photo} viewBox={`0 0 ${CARD.w} ${CARD.photo}`} style={{ display: "block" }}>
    <defs>
      <linearGradient id={`wall${seed}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F3E6D3" />
        <stop offset="1" stopColor="#D9C6AC" />
      </linearGradient>
    </defs>
    <rect width={CARD.w} height={CARD.photo} fill={`url(#wall${seed})`} />
    <rect x={120} y={50} width={420} height={330} rx={10} fill="#BFE3F0" stroke="#FFFFFF" strokeWidth={18} />
    <line x1={330} y1={50} x2={330} y2={380} stroke="#FFFFFF" strokeWidth={14} />
    <path d="M140 60 L300 60 L160 300 Z" fill="rgba(255,255,255,0.45)" />
    <path d={`M120 380 L540 380 L760 500 L300 500 Z`} fill="rgba(255,240,200,0.55)" />
    <rect x={0} y={390} width={CARD.w} height={110} fill="#9C6B48" />
    <rect x={0} y={390} width={CARD.w} height={10} fill="#B9845C" />
    <g transform={`translate(640 300) rotate(${Math.sin(f * 0.04) * 2})`}>
      <path d="M0 90 C-60 40 -90 -20 -70 -80 C-30 -40 -10 20 0 90 Z" fill={tint} />
      <path d="M0 90 C60 30 100 -40 80 -100 C40 -50 10 20 0 90 Z" fill={tint} opacity={0.85} />
      <path d="M0 90 C10 20 0 -60 -10 -120 C20 -60 20 20 0 90 Z" fill={tint} opacity={0.7} />
    </g>
    <path d="M590 390 L690 390 L676 480 L604 480 Z" fill="#C46A42" />
    <g transform="translate(250 420)">
      <rect x={-46} y={-20} width={92} height={70} rx={10} fill="#FFFFFF" />
      <path d="M46 -4 C70 -4 70 30 46 30" fill="none" stroke="#FFFFFF" strokeWidth={10} />
      <path d={`M-14 -34 C-24 -50 -4 -60 -14 -76`} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={6} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 0.1)} />
    </g>
  </svg>
);

export const DocPhoto: React.FC<{ title: string; from?: string; seed?: string; tone?: string }> = ({ title, from = "willowrig.co", seed = "d", tone = "#8A5A3C" }) => (
  <svg width={CARD.w} height={CARD.photo} viewBox={`0 0 ${CARD.w} ${CARD.photo}`} style={{ display: "block" }}>
    <defs>
      <linearGradient id={`desk${seed}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={tone} />
        <stop offset="1" stopColor="#4A2E1E" />
      </linearGradient>
    </defs>
    <rect width={CARD.w} height={CARD.photo} fill={`url(#desk${seed})`} />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M0 ${30 + i * 56} C 300 ${10 + i * 56}, 600 ${60 + i * 56}, ${CARD.w} ${34 + i * 56}`} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={3} />
    ))}
    <g transform="rotate(-5 450 260)">
      <rect x={232} y={42} width={440} height={520} rx={8} fill="rgba(0,0,0,0.35)" transform="translate(14 18)" />
      <rect x={232} y={42} width={440} height={520} rx={8} fill="#FFFDF7" />
      <text x={270} y={120} fontFamily={FONT.display} fontWeight={700} fontSize={56} fill="#17141C" letterSpacing="-2">
        {title}
      </text>
      <text x={270} y={168} fontFamily={FONT.ui} fontWeight={600} fontSize={30} fill="#7A7480">
        {from}
      </text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={270} y={214 + i * 52} width={220 - (i % 2) * 50} height={18} rx={9} fill="#D9D3DD" />
          <rect x={540} y={214 + i * 52} width={90} height={18} rx={9} fill="#D9D3DD" />
        </g>
      ))}
      <rect x={270} y={436} width={360} height={4} fill="#17141C" />
      <rect x={500} y={456} width={130} height={26} rx={13} fill="#17141C" />
    </g>
  </svg>
);

export const InboxAvatar: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={50} fill="#FFF3E6" />
    <path d="M22 54 L30 30 L70 30 L78 54 L78 72 L22 72 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <path d="M22 54 L38 54 C40 62 60 62 62 54 L78 54" fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={38} y={36} width={24} height={14} rx={2} fill={C.apricot} />
  </svg>
);

export const MatchBurst: React.FC<{ f: number; at: number; titleAt: number; leftName: string; rightName: string; right: React.ReactNode }> = ({ f, at, titleAt, leftName, rightName, right }) => {
  const p = tween(f, at, at + 8, EASE.out);
  const meet = settle(f, at + 2);
  const t1 = settle(f, titleAt);
  const pop = snap(f, at + 14);
  const hearts = Array.from({ length: 26 }, (_, i) => {
    const a = random(`ha${i}`) * Math.PI * 2;
    const sp = 10 + random(`hs${i}`) * 16;
    const k = Math.max(0, f - at - 12);
    const d = sp * k * (1 - Math.min(1, k / 60) * 0.5);
    return { x: 470 + Math.cos(a) * d, y: 760 + Math.sin(a) * d * 0.9 + k * k * 0.04, s: 34 + random(`hz${i}`) * 50, o: 1 - Math.min(1, k / 50), r: (random(`hr${i}`) - 0.5) * 60, c: random(`hc${i}`) > 0.5 ? C.white : "#FFC7A8" };
  });
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 600, opacity: p, background: "radial-gradient(ellipse 80% 55% at 50% 42%, #2BB673 0%, #138A52 52%, #0B5A36 100%)" }}>
      {f >= at + 12 && hearts.map((h, i) => (
        <div key={i} style={{ position: "absolute", left: h.x - h.s / 2, top: h.y - h.s / 2, opacity: h.o, transform: `rotate(${h.r}deg)` }}>
          <HeartIcon size={h.s} color={h.c} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", transform: `translateY(${(1 - t1) * 60}px) scale(${0.9 + 0.1 * t1})`, opacity: Math.min(1, t1 * 1.6) }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 132, color: C.white, letterSpacing: "-0.05em", lineHeight: 1 }}>It's a</div>
        <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 230, color: C.white, letterSpacing: "-0.02em", lineHeight: 0.95 }}>match.</div>
      </div>
      <div style={{ position: "absolute", left: 470 - 330 - (1 - meet) * 400, top: 640, width: 300, height: 300, borderRadius: 150, overflow: "hidden", border: `10px solid ${C.white}`, boxShadow: "12px 20px 40px rgba(0,0,0,0.35)", transform: "rotate(-6deg)" }}>
        <InboxAvatar size={300} />
      </div>
      <div style={{ position: "absolute", left: 470 + 30 + (1 - meet) * 400, top: 640, width: 300, height: 300, borderRadius: 150, overflow: "hidden", border: `10px solid ${C.white}`, boxShadow: "12px 20px 40px rgba(0,0,0,0.35)", transform: "rotate(6deg)" }}>
        <div style={{ position: "absolute", left: -298, top: -80 }}>{right}</div>
      </div>
      {f >= at + 14 && (
        <div style={{ position: "absolute", left: 470 - 60, top: 730, width: 120, height: 120, borderRadius: 60, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.min(1.15, pop)})`, boxShadow: "8px 12px 24px rgba(0,0,0,0.3)" }}>
          <HeartIcon size={74} color={C.nope} />
        </div>
      )}
      <div style={{ position: "absolute", left: 60, right: 60, top: 990, display: "flex", justifyContent: "space-between", opacity: Math.min(1, meet * 1.4) }}>
        {[leftName, rightName].map((n) => (
          <div key={n} style={{ width: 400, textAlign: "center", fontFamily: FONT.display, fontWeight: 680, fontSize: 46, color: C.white, letterSpacing: "-0.02em" }}>{n}</div>
        ))}
      </div>
    </div>
  );
};

export const ChatHeader: React.FC<{ name: string; status: string; avatar: React.ReactNode; verified?: boolean }> = ({ name, status, avatar, verified = false }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 76, height: 132, display: "flex", alignItems: "center", gap: 22, padding: "0 36px", borderBottom: `2px solid ${C.nightLine}` }}>
    <svg width={40} height={40} viewBox="0 0 40 40">
      <path d="M26 6 L12 20 L26 34" fill="none" stroke={C.white} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{ width: 92, height: 92, borderRadius: 46, overflow: "hidden", flexShrink: 0 }}>{avatar}</div>
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT.ui, fontWeight: 760, fontSize: 46, color: C.white, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
        {name}
        {verified && <VerifiedBadge size={40} />}
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 550, fontSize: 36, color: "rgba(255,255,255,0.62)" }}>{status}</div>
    </div>
  </div>
);

export const Initials: React.FC<{ text: string; color: string; size?: number }> = ({ text, color, size = 92 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: size * 0.4, color: C.white }}>{text}</div>
);

export const Bubble: React.FC<{ f: number; at: number; side: "left" | "right"; text: string; size?: number; tone?: "white" | "apricot"; meta?: string; width?: number }> = ({ f, at, side, text, size = 50, tone, meta, width = 760 }) => {
  if (f < at) return null;
  const p = settle(f, at);
  const right = side === "right";
  const t = tone ?? (right ? "apricot" : "white");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: right ? "flex-end" : "flex-start", transform: `translateY(${(1 - p) * 50}px) scale(${0.92 + 0.08 * p})`, transformOrigin: right ? "100% 100%" : "0 100%", opacity: Math.min(1, p * 2) }}>
      <div style={{ maxWidth: width, background: t === "apricot" ? C.apricot : C.card, color: C.ink, borderRadius: right ? "44px 44px 12px 44px" : "44px 44px 44px 12px", padding: "26px 36px 30px", fontFamily: FONT.ui, fontWeight: 600, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1.2, boxShadow: "8px 14px 28px rgba(0,0,0,0.35)" }}>{text}</div>
      {meta && <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 36, color: "rgba(255,255,255,0.6)", marginTop: 10, padding: "0 12px" }}>{meta}</div>}
    </div>
  );
};

export const TypingDots: React.FC<{ f: number; from: number; to: number }> = ({ f, from, to }) => {
  if (f < from || f >= to) return null;
  const p = settle(f, from);
  return (
    <div style={{ display: "inline-flex", gap: 14, background: C.card, borderRadius: "40px 40px 40px 12px", padding: "30px 36px", transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: "0 100%", boxShadow: "8px 14px 28px rgba(0,0,0,0.35)" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 22, height: 22, borderRadius: 11, background: C.inkFaint, transform: `translateY(${Math.sin((f - from) * 0.4 - i * 0.9) * 6}px)` }} />
      ))}
    </div>
  );
};

export const Divider: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: FONT.ui, fontWeight: 650, fontSize: 38, color: "rgba(255,255,255,0.6)" }}>
    <div style={{ flex: 1, height: 2, background: C.nightLine }} />
    {text}
    <div style={{ flex: 1, height: 2, background: C.nightLine }} />
  </div>
);

export const Composer: React.FC<{ f: number; y?: number; text?: string }> = ({ f, y = 1560, text }) => (
  <div style={{ position: "absolute", left: 30, right: 30, top: y, height: 112, borderRadius: 56, background: C.nightRaised, border: `2px solid ${C.nightLine}`, display: "flex", alignItems: "center", padding: "0 20px 0 40px", gap: 20 }}>
    <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 550, fontSize: 42, color: text ? C.white : "rgba(255,255,255,0.4)" }}>
      {text ?? "Message"}
      <span style={{ display: "inline-block", width: 4, height: 46, marginLeft: 6, verticalAlign: "middle", background: C.apricot, opacity: Math.floor(f / 15) % 2 ? 0 : 1 }} />
    </div>
    <div style={{ width: 80, height: 80, borderRadius: 40, background: C.apricot, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={40} height={40} viewBox="0 0 40 40">
        <path d="M20 32 L20 9 M10 18 L20 8 L30 18" fill="none" stroke={C.white} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

export const Toggle: React.FC<{ on: number; color?: string; w?: number }> = ({ on, color = C.like, w = 132 }) => {
  const h = w * 0.58;
  return (
    <div style={{ width: w, height: h, borderRadius: h / 2, background: on > 0.5 ? color : "#CFC9D4", position: "relative", flexShrink: 0, boxShadow: "inset 0 3px 6px rgba(0,0,0,0.15)" }}>
      <div style={{ position: "absolute", top: 5, left: 5 + on * (w - h), width: h - 10, height: h - 10, borderRadius: (h - 10) / 2, background: C.white, boxShadow: "2px 4px 8px rgba(0,0,0,0.25)" }} />
    </div>
  );
};

export const Pill: React.FC<{ text: string; color: string; size?: number }> = ({ text, color, size = 38 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: color, color: C.white, borderRadius: 999, padding: "8px 24px 10px 16px", fontFamily: FONT.ui, fontWeight: 760, fontSize: size, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
    <TickIcon size={size * 0.85} width={4.5} />
    {text}
  </div>
);

export const PhotoTile: React.FC<{ f: number; at?: number; w: number; h: number; label?: string; photo?: React.ReactNode; tag?: React.ReactNode; dim?: number }> = ({ f, at, w, h, label, photo, tag, dim = 0 }) => {
  const filled = photo && (at === undefined || f >= at);
  const p = at === undefined ? 1 : snap(f, at);
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 30, overflow: "hidden", background: filled ? C.card : "rgba(255,255,255,0.04)", border: filled ? "none" : "4px dashed rgba(255,255,255,0.22)", boxShadow: filled ? "10px 16px 30px rgba(0,0,0,0.45)" : "none" }}>
      {!filled && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 96, height: 96, borderRadius: 48, background: C.apricot, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={48} height={48} viewBox="0 0 48 48">
              <path d="M24 8 V40 M8 24 H40" stroke={C.white} strokeWidth={7} strokeLinecap="round" />
            </svg>
          </div>
        </div>
      )}
      {filled && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1.15 - 0.15 * Math.min(1, p)})`, opacity: Math.min(1, p * 2) }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 84, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: (w - CARD.w * ((h - 84) / CARD.photo)) / 2, top: 0, transform: `scale(${(h - 84) / CARD.photo})`, transformOrigin: "0 0" }}>{photo}</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: C.card, display: "flex", alignItems: "center", padding: "0 22px", fontFamily: FONT.ui, fontWeight: 720, fontSize: 40, color: C.ink, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>{label}</div>
          {dim > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(18,15,22,${0.55 * dim})` }} />}
          {tag && <div style={{ position: "absolute", left: 16, top: 16 }}>{tag}</div>}
        </div>
      )}
    </div>
  );
};

export const SettingsCard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.card, borderRadius: 40, padding: "30px 40px", boxShadow: "12px 20px 40px rgba(0,0,0,0.45)", ...style }}>{children}</div>
);

export const DotRow: React.FC<{ f: number; label: string; count: number; at: number; max?: number; h?: number; last?: boolean }> = ({ f, label, count, at, max = 6, h = 96, last = false }) => {
  const slot = Math.min(96, h * 0.62);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, height: h, borderBottom: last ? "none" : `2px solid ${C.cardLine}` }}>
      <div style={{ width: 150, fontFamily: FONT.ui, fontWeight: 700, fontSize: 48, color: C.ink, letterSpacing: "-0.02em" }}>{label}</div>
      <div style={{ display: "flex", gap: 14, flex: 1 }}>
        {Array.from({ length: max }, (_, i) => {
          const on = i < count && f >= at + i * 3;
          const p = on ? snap(f, at + i * 3) : 0;
          return (
            <div key={i} style={{ width: slot * 1.38, height: slot, borderRadius: 14, background: on ? C.like : "#ECE7EF", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.6 + 0.4 * Math.min(1.1, p) : 1})` }}>
              {on && <Envelope w={slot * 0.9} color={C.like} line={C.white} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const MailinfraPanel: React.FC<{ f: number; rows: { name: string; at: number }[]; warmAt: number; hiddenAt: number; title?: string; rowH?: number }> = ({ f, rows, warmAt, hiddenAt, title = "Your profile, set up", rowH = 92 }) => (
  <SettingsCard style={{ padding: "34px 40px 30px" }}>
    <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300, display: "block" }} />
    <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 50, color: C.ink, letterSpacing: "-0.025em", lineHeight: 1.12, marginTop: 20 }}>{title}</div>
    <div style={{ marginTop: 14 }}>
      {rows.map((r) => (
        <div key={r.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: rowH, borderBottom: `2px solid ${C.cardLine}` }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 44, color: C.ink, letterSpacing: "-0.02em" }}>{r.name}</div>
          {f >= r.at ? (
            <div style={{ transform: `scale(${Math.min(1.08, snap(f, r.at))})` }}>
              <Pill text="Healthy" color={C.like} />
            </div>
          ) : (
            <div style={{ width: 60, height: 14, borderRadius: 7, background: "#E6E1E9" }} />
          )}
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: rowH, borderBottom: `2px solid ${C.cardLine}` }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 44, color: C.ink, letterSpacing: "-0.02em" }}>Warm-up</div>
        <Toggle on={tween(f, warmAt, warmAt + 6, EASE.inOut)} color={C.brand} w={120} />
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: rowH }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 44, color: C.ink, letterSpacing: "-0.02em" }}>willowrig.co</div>
        {f >= hiddenAt ? (
          <div style={{ transform: `scale(${Math.min(1.08, snap(f, hiddenAt))})`, display: "inline-flex", alignItems: "center", gap: 10, background: C.ink, color: C.white, borderRadius: 999, padding: "8px 26px 10px", fontFamily: FONT.ui, fontWeight: 760, fontSize: 38 }}>Not on the app</div>
        ) : (
          <div style={{ width: 60, height: 14, borderRadius: 7, background: "#E6E1E9" }} />
        )}
      </div>
    </div>
  </SettingsCard>
);

export type CaptionWord = { text: string; at: number };
export type CaptionLine = { from: number; to: number; words: CaptionWord[] };

export const CaptionPill: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1132 }) => {
  const line = lines.find((l) => f >= l.from && f < l.to);
  if (!line) return null;
  const p = tween(f, line.from, line.from + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", zIndex: 700, opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>
      <div style={{ maxWidth: 860, textAlign: "center", background: "rgba(18,15,22,0.92)", borderRadius: 26, padding: "12px 30px 16px", fontFamily: FONT.ui, fontWeight: 680, fontSize: 54, letterSpacing: "-0.015em", lineHeight: 1.18, boxShadow: "8px 12px 26px rgba(0,0,0,0.4)", border: "2px solid rgba(255,255,255,0.08)" }}>
        {line.words.map((w, i) => (
          <span key={i} style={{ color: f >= w.at - 1 ? C.white : "rgba(255,255,255,0.38)" }}>
            {w.text}
            {i < line.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
