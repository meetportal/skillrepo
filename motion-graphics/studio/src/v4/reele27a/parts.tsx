import { AbsoluteFill, random } from "remotion";
import { clamp, lin } from "../craft";
import { BLUE, DIRT, DIRT_DARK, GOLD, GROUND_Y, HERO_PAL, HERO_RUN_A, HERO_RUN_B, HERO_JUMP, HERO_H, HERO_W, NIGHT, OUTLINE, RED, Sprite, Text, U, WHITE } from "../kits/quest";

export const WORLD = 1.5;
export const GREEN = "#3FBF4A";

export const World: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ transform: `scale(${WORLD})`, transformOrigin: `0px ${GROUND_Y}px` }}>{children}</AbsoluteFill>
);

export const toScreenY = (y: number) => GROUND_Y + (y - GROUND_Y) * WORLD;

const ENVELOPE = ["KKKKKKKKKKK", "KKWWWWWWWKK", "KWKWWWWWKWK", "KWWKWWWKWWK", "KWWWKKKWWWK", "KWWWWWWWWWK", "KWWWWWWWWWK", "KKKKKKKKKKK"];

export const Envelope: React.FC<{ x: number; y: number; u?: number; spam?: number; rot?: number }> = ({ x, y, u = 5, spam = 0, rot = 0 }) => (
  <Sprite rows={ENVELOPE} pal={{ K: OUTLINE, W: spam > 0.5 ? "#F28B82" : WHITE }} u={u} x={x} y={y} style={{ transform: `rotate(${Math.round(rot / 15) * 15}deg)` }} />
);

const BOSS = [
  "KKKKKKKKKKKKKKKKKKKK",
  "KMDMDMDMDMDMDMDMDMDK",
  "KDMDMDMDMDMDMDMDMDMK",
  "KKKKKKKKKKKKKKKKKKKK",
  ".KRRRRRRRRRRRRRRRRK.",
  ".KRKKRRRRRRRRRRKKRK.",
  ".KRRRKKRRRRRRKKRRRK.",
  ".KRRWWWWRRRRWWWWRRK.",
  "..KRKKWWRRRRKKWWRK..",
  "..KRKKWWRRRRKKWWRK..",
  "..KRRWWRRRRRRWWRRK..",
  "...KRRRRRRRRRRRRK...",
  "...KRKKKKKKKKKKRK...",
  "...KRKTKTKTKTKTRK...",
  "...KRKKKKKKKKKKRK...",
  "....KDDDDDDDDDDK....",
  "....KRRRRRRRRRRK....",
  ".....KRRRRRRRRK.....",
  ".....KDRRRRRRDK.....",
  "......KRRRRRRK......",
  "......KDRRRRDK......",
  ".......KRRRRK.......",
  ".......KKKKKK.......",
  "........KDDK........",
];
export const BOSS_U = 16;
export const BOSS_W = 20 * BOSS_U;
export const BOSS_H = BOSS.length * BOSS_U;
const BOSS_PAL = { K: OUTLINE, M: "#F7B2A8", D: "#7E1B2B", R: "#D23A3F", W: WHITE, T: WHITE };

export const Boss: React.FC<{ f: number; x: number; bottom: number; hurt?: number; gone?: number }> = ({ f, x, bottom, hurt = 0, gone = 0 }) => {
  if (gone >= 1) return null;
  const bob = Math.round(Math.sin(f / 7) * 1.6) * U;
  const s = 1 - gone * 0.7;
  return (
    <div style={{ position: "absolute", left: x, top: bottom - BOSS_H + bob, width: BOSS_W, height: BOSS_H, transform: `scale(${s})`, transformOrigin: "50% 100%", opacity: 1 - gone, filter: hurt > 0 ? `brightness(${1 + hurt * 1.6})` : undefined }}>
      <Sprite rows={BOSS} pal={BOSS_PAL} u={BOSS_U} x={0} y={0} />
      {[0, 1].map((i) => {
        const k = ((f + i * 9) % 18) / 18;
        return <div key={i} style={{ position: "absolute", left: BOSS_W / 2 - U, top: BOSS_H + k * 60, width: 2 * U, height: 2 * U, background: "#B4232F", opacity: 1 - k }} />;
      })}
    </div>
  );
};

export const BossBar: React.FC<{ f: number; inAt: number; hp: number; outAt?: number; y?: number }> = ({ f, inAt, hp, outAt = 1e9, y = 360 }) => {
  const k = lin(f, inAt, inAt + 6) * (1 - lin(f, outAt, outAt + 6));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 60, top: y - Math.round((1 - k) * 6) * U, width: 960, display: "flex", alignItems: "center", gap: 3 * U, padding: `${1.4 * U}px ${2.4 * U}px`, background: "rgba(14,11,30,0.86)", border: `${0.6 * U}px solid ${WHITE}`, boxSizing: "border-box", opacity: k }}>
      <Text text="SPAM FILTER" px={6} color="#FFB3A8" />
      <div style={{ flex: 1, height: 4 * U, background: "#3A2030", border: `${0.6 * U}px solid ${OUTLINE}`, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.round(hp * 20) * 5}%`, background: RED, boxShadow: `inset 0 -${U}px 0 #9E2028` }} />
      </div>
    </div>
  );
};

export const RunTimer: React.FC<{ f: number; fill: number; color: string; label?: string; opacity?: number }> = ({ f, fill, color, label = "RUN", opacity = 1 }) => (
  <div style={{ position: "absolute", left: 640, top: 250, width: 380, display: "flex", alignItems: "center", gap: 2.4 * U, padding: `${1.6 * U}px ${2.4 * U}px`, background: "rgba(14,11,30,0.82)", border: `${0.6 * U}px solid ${WHITE}`, boxSizing: "border-box", opacity }}>
    <Text text={label} px={7} color={GOLD} />
    <div style={{ flex: 1, height: 4.8 * U, background: "#24203A", border: `${0.6 * U}px solid #7A7A90`, position: "relative" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.round(clamp(fill) * 24) * (100 / 24)}%`, background: color }} />
      {fill > 0 && fill < 1 && <div style={{ position: "absolute", left: `${Math.round(clamp(fill) * 24) * (100 / 24)}%`, top: 0, bottom: 0, width: U, background: WHITE, opacity: Math.floor(f / 8) % 2 ? 1 : 0.6 }} />}
    </div>
  </div>
);

export type Split = { label: string; steps: { at: number; text: string; color: string }[] };

export const Splits: React.FC<{ f: number; splits: Split[]; active: number; y?: number }> = ({ f, splits, active, y = 1668 }) => (
  <div style={{ position: "absolute", left: 50, top: y, width: 980, display: "flex", gap: 2 * U }}>
    {splits.map((s, i) => {
      const idx = s.steps.findLastIndex((st) => f >= st.at);
      const cur = s.steps[idx];
      const fresh = cur ? f - cur.at : 99;
      const pop = fresh < 6 ? -Math.round(Math.sin((fresh / 6) * Math.PI) * 1.4) * U : 0;
      const on = i === active;
      return (
        <div key={s.label} style={{ flex: 1, height: 170, background: on ? "#1E2A55" : NIGHT, border: `${U}px solid ${on ? GOLD : WHITE}`, boxShadow: `0 0 0 ${U * 0.6}px ${OUTLINE}`, padding: `${2.2 * U}px ${2 * U}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 2.4 * U, transform: `translateY(${pop}px)` }}>
          <Text text={s.label} px={6} color={WHITE} shadow="" />
          <Text text={cur?.text ?? "- - -"} px={6} color={cur?.color ?? "#7A7A90"} shadow="" />
        </div>
      );
    })}
  </div>
);

export const WarmGate: React.FC<{ f: number; camX: number; x: number; stampAt: number }> = ({ f, camX, x, stampAt }) => {
  const k = clamp((f - stampAt) / 6);
  const s = f < stampAt ? 0 : 1.6 - 0.6 * (1 - Math.pow(1 - k, 3));
  return (
    <div style={{ position: "absolute", left: x - camX, top: 0 }}>
      <div style={{ position: "absolute", left: 420, top: 960, width: 2.4 * U, height: GROUND_Y - 960, background: DIRT_DARK, border: `${0.6 * U}px solid ${OUTLINE}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 280, top: 870, width: 300, height: 140, background: DIRT, border: `${U}px solid ${OUTLINE}`, boxShadow: `inset 0 -${U}px 0 ${DIRT_DARK}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1.6 * U }}>
        <Text text="WARM-UP" px={6} color={GOLD} />
        <Text text="LEVEL" px={6} color={WHITE} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 1070, width: 180, height: GROUND_Y - 1070, background: GREEN, border: `${U}px solid ${OUTLINE}`, borderBottom: "none", boxSizing: "border-box", boxShadow: `inset ${2 * U}px 0 0 #7BE07F, inset -${3 * U}px 0 0 #2A8E3A` }} />
      <div style={{ position: "absolute", left: 40, top: 1030, width: 220, height: 60, background: GREEN, border: `${U}px solid ${OUTLINE}`, boxSizing: "border-box", boxShadow: `inset ${2 * U}px 0 0 #7BE07F, inset -${3 * U}px 0 0 #2A8E3A` }} />
      {f >= stampAt && (
        <div style={{ position: "absolute", left: 430, top: 940, transform: `translate(-50%, -50%) rotate(-10deg) scale(${s})`, background: RED, border: `${U}px solid ${OUTLINE}`, padding: `${1.2 * U}px ${1.8 * U}px`, opacity: clamp(k * 3) }}>
          <Text text="SKIPPED" px={6} color={WHITE} />
        </div>
      )}
    </div>
  );
};

export const StartLine: React.FC<{ camX: number; x: number }> = ({ camX, x }) => (
  <div style={{ position: "absolute", left: x - camX, top: GROUND_Y - 330 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1.4 * U, height: 330, background: OUTLINE }} />
    <div style={{ position: "absolute", left: 1.4 * U, top: 0, width: 120, height: 80, backgroundImage: `repeating-conic-gradient(${OUTLINE} 0 25%, ${WHITE} 0 50%)`, backgroundSize: `${4 * U}px ${4 * U}px`, border: `${0.6 * U}px solid ${OUTLINE}` }} />
    <div style={{ position: "absolute", left: -40, top: 330, width: 200, height: 2 * U, backgroundImage: `repeating-linear-gradient(90deg, ${WHITE} 0 ${2 * U}px, ${OUTLINE} ${2 * U}px ${4 * U}px)` }} />
  </div>
);

export const SpeedLines: React.FC<{ f: number; amount: number }> = ({ f, amount }) => {
  if (amount <= 0) return null;
  return (
    <>
      {Array.from({ length: 7 }).map((_, i) => {
        const y = 360 + Math.floor(random(`sl${i}`) * 9) * 70;
        const w = 140 + random(`slw${i}`) * 200;
        const x = 1180 - ((f * 46 + i * 300) % 1500);
        return <div key={i} style={{ position: "absolute", left: Math.round(x / U) * U, top: y, width: w, height: U, background: WHITE, opacity: 0.55 * amount }} />;
      })}
    </>
  );
};

export const RespawnHero: React.FC<{ f: number; at: number; x: number }> = ({ f, at, x }) => {
  const k = lin(f, at, at + 14);
  const beam = lin(f, at - 4, at + 2) * (1 - lin(f, at + 18, at + 30));
  if (f < at - 4) return null;
  return (
    <>
      <div style={{ position: "absolute", left: x - 2 * U, top: -800, width: HERO_W + 4 * U, height: GROUND_Y + 800, background: `linear-gradient(rgba(246,192,74,0), rgba(246,192,74,0.55))`, opacity: beam }} />
      <div style={{ position: "absolute", left: x + 2 * U, top: -800, width: HERO_W - 4 * U, height: GROUND_Y + 800, background: "rgba(255,246,214,0.7)", opacity: beam }} />
      <div style={{ position: "absolute", left: x, top: GROUND_Y - HERO_H, width: HERO_W, height: HERO_H, clipPath: `inset(${Math.round((1 - k) * 13) * U}px 0 0 0)` }}>
        <Sprite rows={HERO_RUN_A} pal={HERO_PAL} x={0} y={0} />
      </div>
    </>
  );
};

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
