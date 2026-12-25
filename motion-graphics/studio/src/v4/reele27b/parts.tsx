import { AbsoluteFill } from "remotion";
import { clamp, lin } from "../craft";
import { BLUE, GOLD, GROUND_Y, HERO_PAL, HERO_RUN_A, HERO_RUN_B, HERO_JUMP, HERO_H, HERO_W, NIGHT, OUTLINE, RED, Sprite, Text, U, WHITE } from "../kits/quest";

export const WORLD = 1.5;
export const GREEN = "#3FBF4A";

export const World: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ transform: `scale(${WORLD})`, transformOrigin: `0px ${GROUND_Y}px` }}>{children}</AbsoluteFill>
);

export const toScreenY = (y: number) => GROUND_Y + (y - GROUND_Y) * WORLD;

const ENVELOPE = ["KKKKKKKKKKK", "KKWWWWWWWKK", "KWKWWWWWKWK", "KWWKWWWKWWK", "KWWWKKKWWWK", "KWWWWWWWWWK", "KWWWWWWWWWK", "KKKKKKKKKKK"];

export const Envelope: React.FC<{ x: number; y: number; u?: number; spam?: number; rot?: number; color?: string }> = ({ x, y, u = 5, spam = 0, rot = 0, color = WHITE }) => (
  <Sprite rows={ENVELOPE} pal={{ K: OUTLINE, W: spam > 0.5 ? "#F28B82" : color }} u={u} x={x} y={y} style={{ transform: `rotate(${Math.round(rot / 15) * 15}deg)` }} />
);

export const HeroSprite: React.FC<{ f: number; x: number; y: number; air?: boolean; hurt?: boolean; glow?: number; pal?: Record<string, string> }> = ({ f, x, y, air = false, hurt = false, glow = 0, pal = HERO_PAL }) => {
  const rows = air ? HERO_JUMP : Math.floor(f / 4) % 2 ? HERO_RUN_A : HERO_RUN_B;
  const dip = hurt && Math.floor(f / 4) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: x, top: y + (air ? 0 : Math.floor(f / 4) % 2 ? 0 : -U) - HERO_H, opacity: dip ? 0.6 : 1 }}>
      {glow > 0 && <div style={{ position: "absolute", left: -3 * U, top: -3 * U, width: HERO_W + 6 * U, height: HERO_H + 6 * U, border: `${U}px solid ${GOLD}`, opacity: glow * (0.7 + 0.3 * Math.sin(f / 5)), clipPath: "polygon(20% 0, 80% 0, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0 80%, 0 20%)" }} />}
      <Sprite rows={rows} pal={hurt ? { ...pal, W: "#FFB3A8" } : pal} x={0} y={0} />
    </div>
  );
};

export const Dots: React.FC<{ f: number; x: number; y: number; color?: string }> = ({ f, x, y, color = WHITE }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 3 * U }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: 3 * U, height: 3 * U, background: color, transform: `translateY(${-Math.round(Math.max(0, Math.sin(f * 0.3 - i * 0.9)) * 1.6) * U}px)` }} />
    ))}
  </div>
);

export const ReplyWindow: React.FC<{ f: number; at: number; name: string; initial: string; lines: { word: string; at: number }[][]; px?: number; top?: number; height?: number }> = ({ f, at, name, initial, lines, px = 12, top = 230, height = 500 }) => {
  if (f < at) return null;
  const k = clamp((f - at) / 8);
  const s = k < 1 ? 0.3 + 0.7 * (1 - Math.pow(1 - k, 3)) + Math.sin(k * Math.PI) * 0.06 : 1;
  const first = lines[0]?.[0]?.at ?? at;
  return (
    <div style={{ position: "absolute", left: 60, top, width: 960, height, transform: `scale(${s})`, transformOrigin: "60% 100%", background: NIGHT, border: `${U}px solid ${WHITE}`, boxShadow: `0 0 0 ${U * 0.6}px ${OUTLINE}, 0 ${3 * U}px 0 rgba(14,11,30,0.45)`, boxSizing: "border-box" }}>
      <div style={{ height: 90, background: BLUE, display: "flex", alignItems: "center", gap: 3 * U, padding: `0 ${3.4 * U}px`, borderBottom: `${U}px solid ${OUTLINE}` }}>
        <Sprite rows={ENVELOPE} pal={{ K: OUTLINE, W: WHITE }} u={5} x={0} y={0} style={{ position: "relative" }} />
        <Text text="NEW REPLY" px={7} color={WHITE} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 3 * U, padding: `${3 * U}px ${3.4 * U}px 0` }}>
        <div style={{ width: 90, height: 90, background: GOLD, border: `${U}px solid ${OUTLINE}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Text text={initial} px={8} color={OUTLINE} shadow="" />
        </div>
        <Text text={name} px={7} color={GOLD} shadow="" />
      </div>
      <div style={{ position: "relative", padding: `${3.6 * U}px ${3.4 * U}px 0`, display: "flex", flexDirection: "column", gap: 3 * U }}>
        {f < first ? <Dots f={f} x={34} y={40} /> : null}
        {lines.map((line, li) => {
          const shown = line.filter((w) => f >= w.at).map((w) => w.word).join(" ");
          return (
            <div key={li} style={{ height: 7 * px }}>
              {shown ? <Text text={shown} px={px} color={WHITE} shadow="" /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PowerUp: React.FC<{ f: number; at: number; y: number; text: string; outAt: number; color?: string; px?: number }> = ({ f, at, y, text, outAt, color = GOLD, px = 9 }) => {
  if (f < at || f >= outAt) return null;
  const k = clamp((f - at) / 8);
  const rise = Math.round((1 - Math.pow(1 - k, 3)) * 3) * U;
  return (
    <div style={{ position: "absolute", left: 540, top: y + 3 * U - rise }}>
      <Text text={text} px={px} color={color} center />
    </div>
  );
};

export const ARJUN_PAL = { ...HERO_PAL, W: "#FFD77A", S: "#E0A93A" };
export const ARJUN_GOLD = "#FFD77A";

export const NameTag: React.FC<{ x: number; y: number; text: string; color?: string }> = ({ x, y, text, color = WHITE }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", background: NIGHT, border: `${0.4 * U}px solid ${color}`, padding: `${0.8 * U}px ${1.2 * U}px`, display: "flex" }}>
    <Text text={text} px={4} color={color} shadow="" />
  </div>
);

export const SpamTag: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, background: RED, border: `${U}px solid ${OUTLINE}`, padding: `${U}px ${1.6 * U}px`, boxShadow: `0 ${U}px 0 rgba(14,11,30,0.4)` }}>
    <Text text="SPAM" px={8} color={WHITE} />
  </div>
);

export type Player = { name: string; pal: Record<string, string>; steps: { at: number; text: string; color: string }[] };

export const PlayerCards: React.FC<{ f: number; players: Player[]; link?: string; y?: number }> = ({ f, players, link, y = 1668 }) => (
  <div style={{ position: "absolute", left: 50, top: y, width: 980, display: "flex", gap: 2 * U, alignItems: "center" }}>
    {players.map((p, i) => {
      const idx = p.steps.findLastIndex((st) => f >= st.at);
      const cur = p.steps[idx];
      const fresh = cur ? f - cur.at : 99;
      const pop = fresh < 6 ? -Math.round(Math.sin((fresh / 6) * Math.PI) * 1.4) * U : 0;
      return (
        <div key={p.name} style={{ flex: 1, height: 170, background: NIGHT, border: `${U}px solid ${WHITE}`, boxShadow: `0 0 0 ${U * 0.6}px ${OUTLINE}`, padding: `0 ${2.4 * U}px`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 2.4 * U, transform: `translateY(${pop}px)`, order: i * 2 }}>
          <div style={{ position: "relative", width: 14 * 6, height: 11 * 6, flex: "none" }}>
            <Sprite rows={HERO_RUN_A.slice(0, 11)} pal={p.pal} u={6} x={0} y={0} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 * U }}>
            <Text text={p.name} px={6} color={WHITE} shadow="" />
            <Text text={cur?.text ?? "READY"} px={5} color={cur?.color ?? "#7BE07F"} shadow="" />
          </div>
        </div>
      );
    })}
    {link ? <div style={{ position: "absolute", left: 490 - 3 * U, top: 85 - 3 * U, width: 6 * U, height: 6 * U, background: GOLD, border: `${0.6 * U}px solid ${OUTLINE}`, boxSizing: "border-box", order: 1 }} /> : null}
  </div>
);

export const Banner: React.FC<{ f: number; at: number; text: string; color: string; x: number; y: number }> = ({ f, at, text, color, x, y }) => {
  if (f < at) return null;
  const k = clamp((f - at) / 8);
  const drop = Math.round((1 - (1 - Math.pow(1 - k, 3))) * -16) * U;
  return (
    <div style={{ position: "absolute", left: x, top: y + drop, opacity: clamp(k * 3) }}>
      <div style={{ position: "absolute", left: 4 * U, top: -100, width: 0.8 * U, height: 100, background: OUTLINE }} />
      <div style={{ position: "absolute", right: 4 * U, top: -100, width: 0.8 * U, height: 100, background: OUTLINE }} />
      <div style={{ position: "relative", background: color, border: `${U}px solid ${OUTLINE}`, boxShadow: `inset 0 -${U}px 0 rgba(0,0,0,0.25)`, padding: `${1.8 * U}px ${2.4 * U}px` }}>
        <Text text={text} px={5} color={WHITE} />
      </div>
    </div>
  );
};

export const LANE_H = 835;
export const LANE_GROUND = 600;
export const LANE_S = 1.2;

export const Lane: React.FC<{ top: number; slide: number; world: React.ReactNode; children?: React.ReactNode }> = ({ top, slide, world, children }) => (
  <div style={{ position: "absolute", left: 0, top, width: 1080, height: LANE_H, overflow: "hidden", transform: `translateX(${Math.round(slide / U) * U}px)` }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${LANE_GROUND - GROUND_Y * LANE_S}px) scale(${LANE_S})`, transformOrigin: "0 0" }}>{world}</div>
    {children}
  </div>
);
