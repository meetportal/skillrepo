import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { jit, lin } from "../craft";
import { BLUE, BigText, Burst, Dialog, GOLD, GROUND_Y, Ground, HERO_SX, HERO_W, Hearts, Hero, ItemBox, Mailbox, NIGHT, Pickup, Pit, Projectile, RED, Scanlines, Sign, Sky, jumpY } from "../kits/quest";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_LEVEL2, S_OVER, t } from "./timing";

const V = 7;
const T_PIT = t(19) - 4;
const PIT_X0 = V * T_PIT + HERO_SX + 84;
const PIT_X1 = PIT_X0 + 360;
const SIGN_X = V * t(15) + 330;
const HITS = [t(17), t(17) + 5, t(18), t(18) + 5];
const ITEMS = [
  { at: t(27), text: "DOMAINS" },
  { at: t(29), text: "WARM-UP" },
  { at: t(30), text: "LIMITS" },
];
const T_GOAL = t(34);
const boxX = (at: number) => V * (at - S_LEVEL2) + HERO_SX + HERO_W / 2 - 60;
const GOAL_X = V * (T_GOAL - S_LEVEL2) + HERO_SX + HERO_W + 20;

const LevelOne: React.FC<{ f: number }> = ({ f }) => {
  const camX = V * Math.min(f, T_PIT);
  const walk = f > T_PIT ? V * (f - T_PIT) : 0;
  const fall = f > T_PIT + 6 ? Math.pow(f - T_PIT - 6, 2) * 4 : 0;
  const hurt = HITS.some((h) => f >= h && f < h + 10);
  return (
    <>
      <Sky camX={camX} />
      <Ground camX={camX} gaps={[[PIT_X0, PIT_X1]]} />
      <Pit camX={camX} x0={PIT_X0} x1={PIT_X1} label="SPAM" />
      <Sign camX={camX} x={SIGN_X} text="ONE DOMAIN" />
      {fall < 400 && <Hero f={f} x={HERO_SX + walk} y={GROUND_Y + fall} air={fall > 0} hurt={hurt} />}
      {HITS.map((h) => (
        <Projectile key={h} f={f} hitAt={h} x={HERO_SX + 100} y={GROUND_Y - 110} />
      ))}
      {HITS.map((h) => (
        <Burst key={`b${h}`} f={f} at={h} x={HERO_SX + 90} y={GROUND_Y - 70} color={RED} count={8} />
      ))}
    </>
  );
};

const LevelTwo: React.FC<{ f: number }> = ({ f }) => {
  const camX = V * (Math.min(f, T_GOAL) - S_LEVEL2);
  const lift = jumpY(f, [...ITEMS.map((i) => i.at), T_GOAL + 10]);
  return (
    <>
      <Sky camX={camX + 4000} />
      <Ground camX={camX} />
      {ITEMS.map((it) => (
        <ItemBox key={it.at} f={f} camX={camX} x={boxX(it.at)} y={670} hitAt={it.at} />
      ))}
      <Mailbox f={f} camX={camX} x={GOAL_X} raiseAt={T_GOAL} />
      <Hero f={f} x={HERO_SX} y={GROUND_Y + lift} air={lift < 0} glow={lin(f, t(27), t(27) + 6)} />
      {ITEMS.map((it, i) => (
        <Pickup key={it.text} f={f} at={it.at} x={boxX(it.at) - camX + 60} y={600} text={it.text} outAt={ITEMS[i + 1]?.at ?? it.at + 30} />
      ))}
      {ITEMS.map((it) => (
        <Burst key={`b${it.at}`} f={f} at={it.at} x={boxX(it.at) - camX + 60} y={660} />
      ))}
    </>
  );
};

export const PixelQuest: React.FC = () => {
  const f = useCurrentFrame();
  const dark = f < S_LEVEL2 ? lin(f, S_OVER + 4, S_OVER + 12) * 0.86 : 0.86 * (1 - lin(f, S_LEVEL2, S_LEVEL2 + 6));
  const shake = f >= t(21) && f < t(21) + 8 ? (1 - (f - t(21)) / 8) * 10 : 0;
  return (
    <AbsoluteFill style={{ background: NIGHT, imageRendering: "pixelated" }}>
      <AbsoluteFill style={{ transform: `translate(${Math.round(jit(f, "px", shake, 1) / 10) * 10}px, ${Math.round(jit(f, "py", shake, 1) / 10) * 10}px)` }}>
        {f < S_LEVEL2 ? <LevelOne f={f} /> : <LevelTwo f={f} />}
        {dark > 0 && <AbsoluteFill style={{ background: NIGHT, opacity: dark }} />}
        <BigText f={f} at={t(19)} outAt={S_FIX} text={"GAME\nOVER"} px={20} color={RED} y={560} />
        <BigText f={f} at={t(22)} outAt={S_LEVEL2 + 4} text={"MAIL\nINFRA"} px={20} color={BLUE} y={560} />
        <BigText f={f} at={t(25)} outAt={S_LEVEL2 + 4} text="POWER-UPS" px={11} color={GOLD} y={1010} />
        <BigText f={f} at={T_GOAL} text={"LEVEL\nCLEAR"} px={16} color={GOLD} y={370} />
        <Burst f={f} at={T_GOAL + 2} x={540} y={560} count={14} />
        <Hearts
          f={f}
          total={5}
          steps={[
            { at: 0, n: 5 },
            ...HITS.map((h, i) => ({ at: h, n: 4 - i })),
            { at: t(21), n: 0 },
            { at: S_LEVEL2, n: 1 },
            { at: t(27), n: 3 },
            { at: t(29), n: 4 },
            { at: t(30), n: 5 },
          ]}
        />
        <Dialog
          f={f}
          outAt={END_AT}
          steps={[
            { at: t(0), text: "QUEST: REACH\nTHE INBOX" },
            { at: t(11), text: "ONE DOMAIN FOR\nEVERYTHING" },
            { at: t(17), text: "REPUTATION\nDROPS", color: "#FFB3A8" },
            { at: t(20), text: "YOU LANDED\nIN SPAM", color: RED },
            { at: t(22), text: "MAIL INFRA GIVES\nYOU POWER-UPS", color: GOLD },
            { at: t(27), text: "+ SEPARATE DOMAINS", color: GOLD },
            { at: t(29), text: "+ WARM-UP", color: GOLD },
            { at: t(30), text: "+ SAFE LIMITS", color: GOLD },
            { at: t(33), text: "EVERY LEVEL ENDS\nIN THE INBOX" },
          ]}
        />
      </AbsoluteFill>
      <Scanlines />
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Every level,", "*inbox.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
