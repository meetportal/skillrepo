import { AbsoluteFill, Sequence, random, useCurrentFrame } from "remotion";
import { jit, lin } from "../craft";
import { BLUE, BigText, Burst, Dialog, FLAG, GOLD, GROUND_Y, Ground, HERO_W, Hearts, ItemBox, Mailbox, NIGHT, OUTLINE, Pit, RED, Scanlines, Sky, Sprite, U, WHITE, jumpY } from "../kits/quest";
import { EndCard } from "./endcard";
import { BOSS_W, Boss, BossBar, Envelope, HeroSprite, PowerUp, ReplyWindow, RespawnHero, RunTimer, SpeedLines, Splits, StartLine, WarmGate, World } from "./parts";
import { END_AT, FLOOD_AT, RUN_AT, S_BOSS, S_LEVEL2, S_OVER, S_REPLY, S_RESPAWN, S_RUN, T_GOAL, T_POP, t } from "./timing";

const V = 9;
const V2 = 7;
const HX = 170;
const HX2 = 200;
const BOSS_X = 400;
const BOSS_BOTTOM = 1150;
const BOSS_CAM = V * (S_BOSS - RUN_AT);
const GATE_X = V * (t(8) - RUN_AT) + HX + HERO_W / 2 - 150;
const HITS = [t(19), t(21), t(22)];
const T_FALL = t(23) - 4;
const T_LAND = t(18);
const MOUTH: [number, number] = [BOSS_X + BOSS_W / 2 - 28, BOSS_BOTTOM - 384 + 20];
const ITEMS = [
  { at: t(29), text: "SEPARATE DOMAINS" },
  { at: t(31), text: "WARM-UP" },
  { at: t(32), text: "SAFE LIMITS" },
];
const BOX_Y = 753;
const boxX = (at: number) => V2 * (at - S_LEVEL2) + HX2 + HERO_W / 2 - 60;
const GOAL_X = V2 * (T_GOAL - S_LEVEL2) + HX2 + HERO_W + 20;
const SENDS = Array.from({ length: Math.floor((S_OVER - 6 - FLOOD_AT) / 3) }, (_, i) => FLOOD_AT + i * 3);

const bossDrop = (f: number) => {
  const k = lin(f, S_BOSS - 8, T_LAND);
  return BOSS_BOTTOM - Math.pow(1 - k, 2) * 900;
};

const Flood: React.FC<{ f: number }> = ({ f }) => (
  <>
    {SENDS.map((s, i) => {
      const d = f - s;
      if (d < 0) return null;
      const sx = HX + 110;
      const sy = 1050;
      if (s < S_BOSS - 2) {
        if (d > 34) return null;
        const vx = 15 + random(`vx${i}`) * 12;
        const vy = 17 + random(`vy${i}`) * 10;
        return <Envelope key={s} x={sx + d * vx} y={sy - d * vy + 0.45 * d * d} rot={-20 + d * 3} />;
      }
      if (d > 22) return null;
      const k = Math.min(1, d / 14);
      const x = sx + (MOUTH[0] - sx) * k;
      const y = sy + (MOUTH[1] - sy) * k - Math.sin(k * Math.PI) * 160;
      const eat = Math.max(0, (d - 14) / 8);
      return (
        <div key={s} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - eat, transform: `translateY(${eat * 40}px)` }}>
          <Envelope x={x} y={y} spam={k >= 1 ? 1 : 0} rot={k * 30} />
        </div>
      );
    })}
  </>
);

const BossShots: React.FC<{ f: number }> = ({ f }) => (
  <>
    {HITS.map((h) => {
      const k = (f - (h - 10)) / 10;
      if (k < 0 || k > 1) return null;
      const x = MOUTH[0] + (HX + 60 - MOUTH[0]) * k;
      const y = MOUTH[1] + 60 + (1100 - MOUTH[1] - 60) * k - Math.sin(k * Math.PI) * 80;
      return <Sprite key={h} rows={FLAG} pal={{ K: OUTLINE, R: RED }} u={U} x={x} y={y} flip />;
    })}
  </>
);

const LevelOne: React.FC<{ f: number }> = ({ f }) => {
  const camX = f < RUN_AT ? 0 : V * (Math.min(f, S_BOSS) - RUN_AT);
  const heroF = f < RUN_AT ? 0 : f < S_BOSS ? f : S_BOSS;
  const lift = jumpY(f, [t(8)], 22 * U, 10);
  const fall = f > T_FALL + 2 ? Math.pow(f - T_FALL - 2, 2) * 5 : 0;
  const hurt = HITS.some((h) => f >= h && f < h + 10);
  const gap: [number, number] = [BOSS_CAM + HX - 40, BOSS_CAM + HX + HERO_W + 50];
  const open = f >= T_FALL;
  return (
    <World>
      <Sky camX={camX} />
      <Ground camX={camX} gaps={open ? [gap] : []} />
      {open && <Pit camX={camX} x0={gap[0]} x1={gap[1]} />}
      <StartLine camX={camX} x={HX + HERO_W + 60} />
      <WarmGate f={f} camX={camX} x={GATE_X} stampAt={t(9) - 2} />
      {f >= S_BOSS - 8 && <Boss f={f} x={BOSS_X} bottom={bossDrop(f)} hurt={HITS.some((h) => f >= h - 10 && f < h - 7) ? 0.5 : 0} />}
      {f >= T_LAND && <Burst f={f} at={T_LAND} x={BOSS_X + 40} y={BOSS_BOTTOM} color="#C8CEDE" count={8} />}
      {f >= T_LAND && <Burst f={f} at={T_LAND} x={BOSS_X + BOSS_W - 40} y={BOSS_BOTTOM} color="#C8CEDE" count={8} />}
      {fall < 500 && <HeroSprite f={heroF} x={HX} y={GROUND_Y + lift + fall} air={lift < 0 || fall > 0} hurt={hurt} />}
      <Flood f={f} />
      <BossShots f={f} />
      {HITS.map((h) => (
        <Burst key={h} f={f} at={h} x={HX + 80} y={GROUND_Y - 70} color={RED} count={8} />
      ))}
    </World>
  );
};

const LevelTwo: React.FC<{ f: number }> = ({ f }) => {
  const g = Math.max(f, S_LEVEL2);
  const camX = V2 * (Math.min(g, T_GOAL) - S_LEVEL2);
  const lift = jumpY(g, [...ITEMS.map((i) => i.at), T_GOAL + 10, t(37), t(40)], 200, 9);
  const hurtBoss = Math.max(0, ...ITEMS.filter((it) => f >= it.at).map((it) => 1 - lin(f, it.at, it.at + 8)));
  return (
    <World>
      <Sky camX={camX + 4000} />
      <Ground camX={camX} />
      {ITEMS.map((it) => (
        <ItemBox key={it.at} f={f} camX={camX} x={boxX(it.at)} y={BOX_Y} hitAt={it.at} />
      ))}
      <Mailbox f={f} camX={camX} x={GOAL_X} raiseAt={T_GOAL} />
      <Boss f={f} x={BOSS_X} bottom={BOSS_BOTTOM} hurt={hurtBoss} gone={lin(f, T_POP, T_POP + 12)} />
      {[0, 1, 2].map((i) => (
        <Burst key={i} f={f} at={T_POP + i * 3} x={BOSS_X + 80 + i * 80} y={880 + (i % 2) * 120} count={12} />
      ))}
      {f >= S_LEVEL2 && <HeroSprite f={g} x={HX2} y={GROUND_Y + lift} air={lift < 0} glow={lin(f, t(29), t(29) + 6)} />}
      {ITEMS.map((it) => (
        <Burst key={`b${it.at}`} f={f} at={it.at} x={boxX(it.at) - camX + 60} y={BOX_Y + 60} />
      ))}
    </World>
  );
};

const SPLITS = [
  {
    label: "WARM-UP",
    steps: [
      { at: t(9) - 2, text: "SKIPPED", color: RED },
      { at: S_RESPAWN, text: "- - -", color: "#7A7A90" },
      { at: t(31) + 4, text: "DONE", color: GOLD },
    ],
  },
  {
    label: "BOSS",
    steps: [
      { at: t(23), text: "LOST", color: RED },
      { at: S_RESPAWN, text: "- - -", color: "#7A7A90" },
      { at: T_POP, text: "BEATEN", color: GOLD },
    ],
  },
  { label: "INBOX", steps: [{ at: T_GOAL, text: "CLEAR", color: GOLD }] },
];

const activeSplit = (f: number) => {
  if (f < t(9)) return 0;
  if (f < S_RESPAWN) return 1;
  if (f < t(31) + 4) return 0;
  if (f < T_POP) return 1;
  return 2;
};

const runFill = (f: number) => {
  if (f < RUN_AT) return 0;
  if (f < S_RESPAWN) return lin(Math.min(f, t(23)), RUN_AT, T_GOAL);
  if (f < S_LEVEL2) return 0;
  return lin(f, S_LEVEL2, T_GOAL) * 0.48;
};

export const Speedrun: React.FC = () => {
  const f = useCurrentFrame();
  const dark = f < S_LEVEL2 ? lin(f, t(23), t(23) + 8) * 0.86 : 0.86 * (1 - lin(f, S_LEVEL2, S_LEVEL2 + 6));
  const shakeAt = [T_LAND, T_FALL + 2, T_POP].find((s) => f >= s && f < s + 8);
  const shake = shakeAt === undefined ? 0 : (1 - (f - shakeAt) / 8) * 12;
  const hud = 1 - lin(f, S_REPLY - 4, S_REPLY + 2);
  const lost = f >= t(23) && f < S_RESPAWN;
  return (
    <AbsoluteFill style={{ background: NIGHT, imageRendering: "pixelated" }}>
      <AbsoluteFill style={{ transform: `translate(${Math.round(jit(f, "px", shake, 1) / 10) * 10}px, ${Math.round(jit(f, "py", shake, 1) / 10) * 10}px)` }}>
        {f < S_RESPAWN ? <LevelOne f={f} /> : <LevelTwo f={f} />}
        <SpeedLines f={f} amount={lin(f, RUN_AT, RUN_AT + 6) * (1 - lin(f, S_BOSS - 8, S_BOSS))} />
        {dark > 0 && <AbsoluteFill style={{ background: NIGHT, opacity: dark }} />}
        {f >= S_RESPAWN && f < S_LEVEL2 && (
          <World>
            <RespawnHero f={f} at={t(25)} x={HX2} />
          </World>
        )}
        <BigText f={f} at={-4} outAt={S_RUN} text="SPEEDRUN" px={16} color={GOLD} y={370} />
        <BigText f={f} at={2} outAt={S_RUN} text="INBOX" px={10} color={WHITE} y={510} />
        <BigText f={f} at={5} outAt={S_RUN} text="ANY PERCENT" px={10} color={WHITE} y={600} />
        <BigText f={f} at={t(12)} outAt={S_BOSS} text="FIVE HUNDRED" px={11} color={WHITE} y={400} />
        <BigText f={f} at={t(15)} outAt={S_BOSS} text="ON DAY ONE" px={11} color={GOLD} y={520} />
        <BigText f={f} at={t(18)} outAt={t(23)} text="BOSS FIGHT" px={12} color={RED} y={456} />
        <BigText f={f} at={t(23)} outAt={S_RESPAWN} text={"GAME\nOVER"} px={20} color={RED} y={520} />
        <BigText f={f} at={t(25)} outAt={S_LEVEL2 + 4} text="RESPAWN" px={13} color={GOLD} y={380} />
        <BigText f={f} at={t(27)} outAt={S_LEVEL2 + 4} text={"MAIL\nINFRA"} px={20} color={BLUE} y={520} />
        <BossBar f={f} inAt={t(18) - 2} outAt={t(23)} hp={1} />
        <BossBar f={f} inAt={S_LEVEL2} outAt={T_POP + 8} hp={1 - ITEMS.filter((it) => f >= it.at + 2).length / 3} />
        {ITEMS.map((it, i) => (
          <PowerUp key={it.text} f={f} at={it.at} y={452} px={8} text={it.text} outAt={ITEMS[i + 1]?.at ?? T_GOAL} />
        ))}
        <BigText f={f} at={T_GOAL} outAt={S_REPLY} text="LEVEL CLEAR" px={12} color={GOLD} y={396} />
        <Burst f={f} at={T_GOAL + 2} x={540} y={470} count={14} />
        <ReplyWindow
          f={f}
          at={S_REPLY}
          name="DANIEL OKAFOR"
          initial="D"
          lines={[
            [
              { word: "SEND", at: t(37) - 2 },
              { word: "ME", at: t(38) - 2 },
            ],
            [
              { word: "THE", at: t(39) - 2 },
              { word: "DECK.", at: t(40) - 2 },
            ],
          ]}
        />
        <div style={{ opacity: hud }}>
          <Hearts
            f={f}
            total={5}
            steps={[
              { at: 0, n: 5 },
              { at: t(14), n: 4 },
              ...HITS.map((h, i) => ({ at: h, n: 3 - i })),
              { at: t(23), n: 0 },
              { at: t(25) + 10, n: 1 },
              { at: t(29), n: 3 },
              { at: t(31), n: 4 },
              { at: t(32), n: 5 },
            ]}
          />
          <RunTimer f={f} fill={runFill(f)} color={lost ? RED : f >= T_GOAL ? GOLD : "#7BE07F"} label={f >= T_GOAL ? "BEST" : "RUN"} />
        </div>
        <Dialog
          f={f}
          outAt={END_AT}
          steps={[
            { at: t(0), text: "SPEEDRUN: INBOX\nANY PERCENT" },
            { at: t(5), text: "YOU SKIP THE\nWARM-UP LEVEL", color: "#FFB3A8" },
            { at: t(11), text: "FIVE HUNDRED EMAILS\nON DAY ONE", color: "#FFB3A8" },
            { at: t(18), text: "BOSS FIGHT:\nTHE SPAM FILTER", color: "#FFB3A8" },
            { at: t(23), text: "GAME OVER", color: RED },
            { at: t(25), text: "RESPAWN WITH\nMAIL INFRA", color: GOLD },
            { at: t(29), text: "+ SEPARATE DOMAINS", color: GOLD },
            { at: t(31), text: "+ WARM-UP", color: GOLD },
            { at: t(32), text: "+ SAFE LIMITS", color: GOLD },
            { at: t(34), text: "LEVEL CLEAR" },
            { at: S_REPLY, text: "REPLY UNLOCKED", color: GOLD },
          ]}
        />
        <Splits f={f} splits={SPLITS} active={activeSplit(f)} />
      </AbsoluteFill>
      <Scanlines />
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Fastest route", "to the *inbox.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
