import { AbsoluteFill, Sequence, random, useCurrentFrame } from "remotion";
import { inOut, lin } from "../craft";
import { BLUE, BigText, Burst, Dialog, GOLD, GROUND_Y, Ground, HERO_PAL, HERO_W, Hearts, ItemBox, Mailbox, NIGHT, Pit, RED, Scanlines, Sign, Sky, U, jumpY } from "../kits/quest";
import { EndCard } from "./endcard";
import { ARJUN_GOLD, ARJUN_PAL, Banner, Envelope, HeroSprite, LANE_H, Lane, NameTag, PlayerCards, ReplyWindow, SpamTag, World } from "./parts";
import { END_AT, S_DRAIN, S_REACH, S_REPLY, S_SPAM, SPLIT_AT, T_GOAL, WALK_AT, t } from "./timing";

const V = 5;
const YOU_X = 60;
const ARJUN_X = 270;
const SIGN_X = 10;
const PIT_L: [number, number] = [440, 680];
const CAM_STOP = V * (S_SPAM - WALK_AT);
const DRAINS = [t(10), t(12) + 2, t(15), t(16) + 4];
const HUD_X0 = 60 + 6 + 24 + 11 * 42 + 30;
const heartX = (i: number) => HUD_X0 + i * 66 + 28;
const HEART_Y = 296;
const STREAM = Array.from({ length: Math.floor((S_SPAM - t(9)) / 4) }, (_, i) => t(9) + i * 4);
const REPLIES = Array.from({ length: 9 }, (_, i) => t(18) - 6 + i * 5);

const camOne = (f: number) => V * (Math.min(Math.max(f, WALK_AT), S_SPAM) - WALK_AT);

const LevelOne: React.FC<{ f: number }> = ({ f }) => {
  const camX = camOne(f);
  const heroF = f < WALK_AT ? Math.floor(f / 16) * 4 : f < S_SPAM ? f : S_SPAM;
  const pit: [number, number] = [CAM_STOP + PIT_L[0], CAM_STOP + PIT_L[1]];
  const hurtYou = f >= t(20) && f < t(21) + 10;
  const hurtArjun = DRAINS.some((d) => f >= d && f < d + 6);
  return (
    <World>
      <Sky camX={camX} />
      <Ground camX={camX} gaps={[pit]} />
      <Pit camX={camX} x0={pit[0]} x1={pit[1]} />
      <SpamTag x={pit[0] - camX + 10} y={900} />
      <Sign camX={camX} x={SIGN_X} y={GROUND_Y - 430} px={6} text={"ONE DOMAIN\nWILLOWRIG.CO"} />
      <HeroSprite f={heroF} x={YOU_X} y={GROUND_Y} hurt={hurtYou} />
      <HeroSprite f={heroF + 2} x={ARJUN_X} y={GROUND_Y} pal={ARJUN_PAL} hurt={hurtArjun} />
      <NameTag x={YOU_X + HERO_W / 2} y={GROUND_Y - 190} text="YOU" />
      <NameTag x={ARJUN_X + HERO_W / 2} y={GROUND_Y - 190} text="ARJUN" color={ARJUN_GOLD} />
      {STREAM.map((s, i) => {
        const d = f - s;
        if (d < 0 || d > 30) return null;
        const vx = 18 + random(`ax${i}`) * 10;
        const vy = 12 + random(`ay${i}`) * 10;
        return <Envelope key={s} x={ARJUN_X + 120 + d * vx} y={1060 - d * vy + 0.4 * d * d} u={6} rot={-15 + d * 3} color={ARJUN_GOLD} />;
      })}
      {REPLIES.map((s) => {
        const d = f - s;
        if (d < 0 || d > 26) return null;
        const k = Math.min(1, d / 16);
        const tx = (PIT_L[0] + PIT_L[1]) / 2 - 28;
        const x = YOU_X + 100 + (tx - YOU_X - 100) * k;
        const y = 1040 + (1190 - 1040) * k - Math.sin(k * Math.PI) * 260;
        const sink = Math.max(0, (d - 16) / 10);
        return (
          <div key={s} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - sink, transform: `translateY(${sink * 120}px)` }}>
            <Envelope x={x} y={y} rot={k * 40} spam={sink > 0 ? 1 : 0} />
          </div>
        );
      })}
      {REPLIES.map((s) => (
        <Burst key={`b${s}`} f={f} at={s + 18} x={(PIT_L[0] + PIT_L[1]) / 2} y={1210} color="#F28B82" count={6} />
      ))}
    </World>
  );
};

const Drains: React.FC<{ f: number }> = ({ f }) => (
  <>
    {DRAINS.map((d, k) => {
      const s = d - 14;
      const p = (f - s) / 14;
      if (p < 0 || p > 1) return null;
      const x0 = (ARJUN_X + 100) * 1.5;
      const y0 = 1040;
      const x1 = heartX(5 - k) - 55;
      const y1 = HEART_Y - 40;
      const e = inOut(p);
      return <Envelope key={d} x={x0 + (x1 - x0) * e} y={y0 + (y1 - y0) * e} u={10} rot={-30 + p * 60} color={ARJUN_GOLD} />;
    })}
    {DRAINS.map((d, k) => (
      <Burst key={`h${d}`} f={f} at={d} x={heartX(5 - k)} y={HEART_Y} color={RED} count={10} />
    ))}
  </>
);

const VL = 6;
const HXL = 150;
const LANE_ITEMS = [t(27), t(29), t(30)];
const T_ARRIVE = t(34);
const laneBox = (at: number) => VL * (at - SPLIT_AT) + HXL + HERO_W / 2 - 60;
const LANE_GOAL = VL * (T_ARRIVE - SPLIT_AT) + HXL + HERO_W + 20;
const MB_MAX = 600;
const MB_AT = SPLIT_AT + 10;

const LaneWorld: React.FC<{ f: number; pal: Record<string, string>; seed: number; offset: number }> = ({ f, pal, seed, offset }) => {
  const g = Math.max(f, SPLIT_AT);
  const camX = VL * (Math.min(g, T_ARRIVE) - SPLIT_AT);
  const lift = jumpY(g, [...LANE_ITEMS, t(38), t(41)], 110, 8);
  const mbLocal = Math.min(LANE_GOAL - camX, MB_MAX);
  const mbK = Math.min(1, Math.max(0, (f - MB_AT) / 8));
  const mbPop = f < MB_AT ? 0 : mbK < 1 ? 1 - Math.pow(1 - mbK, 3) + Math.sin(mbK * Math.PI) * 0.12 : 1;
  return (
    <>
      <Sky camX={camX + seed} />
      <Ground camX={camX} />
      {LANE_ITEMS.map((at) => (
        <ItemBox key={at} f={f} camX={camX} x={laneBox(at)} y={840} hitAt={at} />
      ))}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${mbPop})`, transformOrigin: `${mbLocal + 90}px ${GROUND_Y}px` }}>
        <Mailbox f={f} camX={LANE_GOAL - mbLocal} x={LANE_GOAL} raiseAt={T_GOAL} />
      </div>
      <HeroSprite f={g + offset} x={HXL} y={GROUND_Y + lift} air={lift < 0} pal={pal} glow={lin(f, t(29), t(29) + 6)} />
      {LANE_ITEMS.map((at) => (
        <Burst key={at} f={f} at={at} x={laneBox(at) - camX + 60} y={900} />
      ))}
      <Burst f={f} at={T_GOAL + 2} x={LANE_GOAL - camX + 230} y={780} count={12} />
    </>
  );
};

const laneHearts = [
  { at: 0, n: 0 },
  { at: t(27), n: 1 },
  { at: t(29), n: 2 },
  { at: t(30), n: 3 },
];

export const CoopMode: React.FC = () => {
  const f = useCurrentFrame();
  const dark = lin(f, t(21), t(21) + 8) * 0.86;
  const split = inOut(lin(f, SPLIT_AT, SPLIT_AT + 10));
  const laneHud = 1 - lin(f, S_REACH - 4, S_REACH + 4);
  const shakeAt = DRAINS.find((d) => f >= d && f < d + 6);
  const shake = shakeAt === undefined ? 0 : Math.round(((random(`s${f}`) - 0.5) * 2 * (1 - (f - shakeAt) / 6) * 10) / U) * U;
  return (
    <AbsoluteFill style={{ background: NIGHT, imageRendering: "pixelated" }}>
      {f < SPLIT_AT + 12 && (
        <AbsoluteFill style={{ transform: `translate(${shake}px, 0px)` }}>
          <LevelOne f={f} />
          {dark > 0 && <AbsoluteFill style={{ background: NIGHT, opacity: dark }} />}
          <BigText f={f} at={-4} outAt={S_DRAIN} text="CO-OP MODE" px={14} color={GOLD} y={420} />
          <BigText f={f} at={t(9)} outAt={S_SPAM} text="HIS SEQUENCES" px={10} color={ARJUN_GOLD} y={440} />
          <BigText f={f} at={t(20)} outAt={t(22)} text="INTO SPAM" px={14} color={RED} y={430} />
          <BigText f={f} at={t(22)} outAt={SPLIT_AT + 12} text={"MAIL\nINFRA"} px={20} color={BLUE} y={520} />
          <Hearts
            f={f}
            total={6}
            label="YOU + ARJUN"
            steps={[{ at: 0, n: 6 }, ...DRAINS.map((d, i) => ({ at: d, n: 5 - i })), { at: t(20), n: 1 }, { at: t(21), n: 0 }]}
          />
          <Drains f={f} />
          <Dialog
            f={f}
            outAt={SPLIT_AT + 12}
            steps={[
              { at: t(0), text: "CO-OP MODE" },
              { at: t(2), text: "YOU AND ARJUN SHARE\nONE DOMAIN" },
              { at: t(8), text: "HIS SEQUENCES DRAIN\nTHE BAR YOU BOTH USE", color: "#FFB3A8" },
              { at: t(17), text: "YOUR REPLIES VANISH\nINTO SPAM", color: RED },
              { at: t(22), text: "MAIL INFRA SPLITS\nTHE PARTY", color: GOLD },
            ]}
          />
          <PlayerCards
            f={f}
            players={[
              { name: "YOU", pal: HERO_PAL, steps: [{ at: t(19), text: "IN SPAM", color: RED }] },
              { name: "ARJUN", pal: ARJUN_PAL, steps: [{ at: t(9), text: "BLASTING", color: ARJUN_GOLD }] },
            ]}
          />
        </AbsoluteFill>
      )}
      {f >= SPLIT_AT && (
        <>
          <div style={{ position: "absolute", left: 0, top: LANE_H, width: 1080, height: 1920 - 2 * LANE_H, background: NIGHT, opacity: split }} />
          <Lane top={0} slide={(split - 1) * 1080} world={<LaneWorld f={f} pal={HERO_PAL} seed={0} offset={0} />}>
            <Banner f={f} at={t(28) - 2} text="TRYWILLOWRIG.COM" color={BLUE} x={480} y={470} />
            <div style={{ opacity: laneHud }}>
              <Hearts f={f} total={3} label="YOU" x={616} y={330} steps={laneHearts} />
            </div>
          </Lane>
          <Lane top={1920 - LANE_H} slide={(1 - split) * 1080} world={<LaneWorld f={f} pal={ARJUN_PAL} seed={2600} offset={2} />}>
            <Banner f={f} at={t(28)} text="GETWILLOWRIG.IO" color="#C47A1E" x={510} y={470} />
            <div style={{ opacity: laneHud }}>
              <Hearts f={f} total={3} label="ARJUN" x={532} y={330} steps={laneHearts} />
            </div>
          </Lane>
          <Dialog
            f={f}
            y={LANE_H}
            outAt={S_REPLY}
            steps={[
              { at: SPLIT_AT + 8, text: "MAIL INFRA SPLITS\nTHE PARTY", color: GOLD },
              { at: t(27), text: "+ SEPARATE DOMAINS", color: GOLD },
              { at: t(29), text: "+ WARM-UP", color: GOLD },
              { at: t(30), text: "+ SAFE LIMITS", color: GOLD },
              { at: S_REACH, text: "BOTH PLAYERS REACH\nTHE INBOX" },
            ]}
          />
          <ReplyWindow
            f={f}
            at={S_REPLY}
            name="PRIYA NAIR"
            initial="P"
            top={690}
            height={500}
            px={12}
            lines={[
              [
                { word: "YES,", at: t(38) - 2 },
                { word: "LOOP", at: t(39) - 2 },
              ],
              [
                { word: "IN", at: t(40) - 2 },
                { word: "ARJUN.", at: t(41) - 2 },
              ],
            ]}
          />
        </>
      )}
      <Scanlines />
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Two players,", "*two domains.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
