import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  Arrow,
  Band,
  Bins,
  BrandLogo,
  type Cam,
  CabinLight,
  CardBase,
  CardCaptions,
  Check,
  Defs,
  DOMAIN,
  ExitSign,
  Floor,
  FloorPlan,
  Fuselage,
  Mask,
  MiniEnv,
  mixPose,
  Panel,
  Pax,
  paxPoint,
  type Pose,
  POSE,
  Pocket,
  PW,
  px,
  Raft,
  ReplyCard,
  rig,
  S,
  SafetyChecks,
  Sea,
  Seat,
  SeatAhead,
  SeatBack,
  SeatRow,
  Sheen,
  Slide,
  slidePath,
  Sun,
  Tag,
  TrayTable,
  walkPose,
  Wall,
  WarmMeter,
  Window,
  World,
} from "../kits/safety-card-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { BRACE, BRAND, CAPTIONS, CROWD, EMAIL, EXITS, FIRST, INVOICE, MASKS, OFFER, REPLY, WARM } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const C = (i: number) => px(i) + PW / 2;
const H = 1720;

const camera = (f: number): Cam => {
  if (f >= OFFER.flip)
    return rig(f, { x: C(9), y: 960, zoom: 1.02 }, [
      { at: OFFER.flip, dur: 18, cam: { zoom: 1.0 } },
      { at: OFFER.back + 30, dur: 60, cam: { zoom: 0.95, y: 930 } },
      { at: OFFER.back + 90, dur: 140, ease: LIN, cam: { zoom: 0.935 } },
    ]);
  const hold = (a: number, b: number, z: number) => ({ at: a, dur: Math.max(1, b - a), ease: LIN, cam: { zoom: z } });
  return rig(f, { x: C(0), y: 900, zoom: 0.9 }, [
    hold(0, EMAIL.pan, 0.935),
    { at: EMAIL.pan, dur: 30, cam: { x: C(1), y: 960, zoom: 1 } },
    hold(EMAIL.pan + 30, CROWD.pan, 1.025),
    { at: CROWD.pan, dur: 28, cam: { x: C(2), zoom: 1 } },
    hold(CROWD.pan + 28, MASKS.push, 1.02),
    { at: MASKS.push, dur: 36, cam: { zoom: 1.07, y: 930 } },
    { at: INVOICE.pan, dur: 28, cam: { x: C(3), y: 960, zoom: 1 } },
    hold(INVOICE.pan + 28, BRACE.cut, 1.03),
    { at: BRACE.cut, dur: 0, cam: { x: C(4), y: 960, zoom: 1.07 } },
    { at: BRACE.cut, dur: 30, cam: { zoom: 1.0 } },
    hold(BRACE.cut + 30, EXITS.pan, 1.02),
    { at: EXITS.pan, dur: 32, cam: { x: C(5), zoom: 1 } },
    hold(EXITS.pan + 32, WARM.pan, 1.025),
    { at: WARM.pan, dur: 30, cam: { x: C(6), zoom: 1 } },
    hold(WARM.pan + 30, FIRST.pan, 1.025),
    { at: FIRST.pan, dur: 30, cam: { x: C(7), zoom: 1 } },
    hold(FIRST.pan + 30, REPLY.pan, 1.025),
    { at: REPLY.pan, dur: 28, cam: { x: C(8), zoom: 1 } },
    hold(REPLY.pan + 28, BRAND.pan, 1.02),
    { at: BRAND.pan, dur: 26, cam: { x: C(9), zoom: 1 } },
    hold(BRAND.pan + 26, OFFER.flip, 1.02),
  ]);
};

const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

const shake = (f: number) => {
  const list = [shakeAt(f, MASKS.drop + 4, 9, 16), shakeAt(f, INVOICE.land, 8, 14), shakeAt(f, BRACE.pose + 4, 14, 18)];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const Svg: React.FC<{ children: ReactNode }> = ({ children }) => (
  <svg width={PW} height={H} viewBox={`0 0 ${PW} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <Defs />
    {children}
  </svg>
);

const cover = (f: number) => {
  const sway = Math.sin(f * 0.07) * 0.6;
  const mask = { x: 530 + sway * 22, y: 1010 + Math.sin(f * 0.11) * 6 };
  const hip = { x: 300, y: 1420 };
  const look = mixPose(POSE.sit, { ...POSE.sit, head: -16 }, 1);
  return (
    <Panel i={0}>
      <Svg>
        <Wall y0={420} y1={H} />
        <Window x={760} y={960} w={190} h={280} f={f} />
        <rect x={0} y={880} width={PW} height={26} fill="#D5DCE3" stroke={S.ink} strokeWidth={4} />
        <rect x={470} y={900} width={120} height={14} fill={S.ink} />
        <Seat x={hip.x} y={hip.y} s={1.55} />
        <Pax x={hip.x} y={hip.y} s={1.55} pose={look} />
        <Mask from={{ x: 530, y: 912 }} at={mask} s={1.5} sway={sway} />
      </Svg>
      <Band letter="" title="Safety card" />
      <div style={abs(56, 448, 900, 320, { fontFamily: FONT.display, fontWeight: 760, fontSize: 158, lineHeight: "150px", letterSpacing: "-0.05em", color: S.red })}>
        In case
        <br />
        of spam.
      </div>
      <div style={abs(60, 762, 900, 120, { fontFamily: FONT.ui, fontWeight: 650, fontSize: 48, lineHeight: "58px", color: S.ink, letterSpacing: "-0.015em" })}>Please take a moment to review this card.</div>
    </Panel>
  );
};

const email = (f: number) => {
  const tag = f >= EMAIL.tag ? settle(f, EMAIL.tag) : 0;
  const swing = f >= EMAIL.tag ? Math.sin((f - EMAIL.tag) * 0.25) * 8 * Math.exp(-(f - EMAIL.tag) / 30) : 0;
  const hip = { x: 400, y: 1210 };
  const breathe = Math.sin(f * 0.08) * 1.5;
  return (
    <Panel i={1}>
      <Svg>
        <Wall y0={420} y1={H} />
        <Window x={70} y={520} w={190} h={290} f={f} />
        <Window x={790} y={520} w={190} h={290} f={f + 90} />
        <Floor y={1570} dots={false} />
        <Seat x={hip.x} y={hip.y} s={1.75} />
        <Pax x={hip.x} y={hip.y} s={1.75} pose={{ ...POSE.sit, head: breathe }} />
        {tag > 0 ? (
          <>
            <path d={`M ${470} ${880} Q ${520} ${700 + (1 - tag) * 40} ${560} ${600}`} stroke={S.ink} strokeWidth={4} fill="none" opacity={tag} />
            <Tag x={500} y={520} text={`From ${DOMAIN.main}`} size={48} rot={4 + swing - (1 - tag) * 20} o={Math.min(1, tag * 2)} s={0.8 + 0.2 * tag} />
          </>
        ) : null}
      </Svg>
      <Band letter="A" title="Your cold email" />
    </Panel>
  );
};

type Slot = { x: number; y: number; s: number; kind: "sit" | "stand"; dir?: number };
const SLOTS: Slot[] = [
  { x: 180, y: 1180, s: 1, kind: "sit" },
  { x: 520, y: 1180, s: 1, kind: "sit" },
  { x: 860, y: 1180, s: 1, kind: "sit" },
  { x: 350, y: 1146, s: 0.95, kind: "stand" },
  { x: 690, y: 1146, s: 0.95, kind: "stand" },
  { x: 30, y: 1146, s: 0.95, kind: "stand" },
  { x: 1000, y: 1146, s: 0.95, kind: "stand", dir: -1 },
  { x: 270, y: 1176, s: 1.06, kind: "stand" },
  { x: 610, y: 1176, s: 1.06, kind: "stand", dir: -1 },
  { x: 930, y: 1176, s: 1.06, kind: "stand" },
  { x: 440, y: 1196, s: 1.14, kind: "stand", dir: -1 },
  { x: 790, y: 1196, s: 1.14, kind: "stand" },
];
const HATCH = [200, 520, 840];
const STAND_ALARM: Pose = { ...POSE.stand, a1: 150, a2: 12, b1: 138, b2: 22, head: -12 };

const crowd = (f: number) => {
  const gap = (CROWD.last - CROWD.first) / (SLOTS.length - 1);
  const red = tween(f, MASKS.red, MASKS.red + 14, EASE.inOut);
  const titleRed = f >= MASKS.title ? settle(f, MASKS.title) : 0;
  const alarm = tween(f, MASKS.grab, MASKS.grab + 10, EASE.out);
  const open = f >= MASKS.drop ? snap(f, MASKS.drop) : 0;
  return (
    <Panel i={2}>
      <Svg>
        <Wall y0={420} y1={H} />
        <rect x={0} y={420} width={PW} height={(H - 420) * red} fill={S.redWall} />
        {[90, 430, 770].map((wx) => (
          <rect key={wx} x={wx} y={640} width={80} height={120} rx={40} fill={S.skyDeep} stroke={S.ink} strokeWidth={4} opacity={1 - red} />
        ))}
        <Floor y={1440} color={red > 0.5 ? "#6B2A26" : "#5D6B80"} dots={false} />
        <g transform="translate(500 1440) scale(1.15) translate(-500 -1380)">
        {SLOTS.slice(0, 3).map((sl, i) => (
          <Seat key={`s${i}`} x={sl.x} y={sl.y} s={sl.s} />
        ))}
        {SLOTS.map((sl, i) => {
          const at = Math.round(CROWD.first + i * gap);
          if (f < at) return null;
          const p = settle(f, at);
          const base = sl.kind === "sit" ? POSE.sit : POSE.stand;
          const up = sl.kind === "sit" ? POSE.alarm : STAND_ALARM;
          const jitter = Math.sin(f * 0.3 + i * 1.7) * 2 * alarm;
          return <Pax key={i} x={sl.x - (1 - p) * 90} y={sl.y - (1 - p) * 50 + jitter} s={sl.s} dir={sl.dir ?? 1} pose={mixPose(base, up, alarm)} o={Math.min(1, p * 3)} kind={i === 1 ? "invoice" : "email"} />;
        })}
        </g>
        <Bins y={420} hatches={HATCH.map((x) => ({ x, open }))} />
        {open > 0
          ? HATCH.flatMap((hx, i) =>
              [-34, 34].map((dx, j) => {
                const drop = snap(f, MASKS.drop + i * 2 + j);
                const sway = Math.sin(f * 0.12 + i + j * 2) * 0.5;
                return <Mask key={`${i}${j}`} from={{ x: hx + dx * 0.4, y: 570 }} at={{ x: hx + dx * 1.3 + sway * 16, y: 590 + 230 * drop }} sway={sway} s={1.45} />;
              }),
            )
          : null}
      </Svg>
      <Band letter="B" title="All at once" />
      {red > 0 ? (
        <div style={{ ...abs(0, 0, PW, H), clipPath: `inset(120px 0 ${H - 120 - 300 * red}px 0)` }}>
          <Band letter="B" title={titleRed > 0 ? "In spam." : "All at once"} color={S.redDeep} titleP={titleRed > 0 ? titleRed : 1} />
        </div>
      ) : null}
    </Panel>
  );
};

const SLIDE_FROM = { x: 300, y: 790 };
const SLIDE_TO = { x: 610, y: 1010 };
const slideAt = slidePath(SLIDE_FROM, SLIDE_TO);

const invoice = (f: number) => {
  const t = tween(f, INVOICE.slide, INVOICE.land, EASE.in);
  const landed = f >= INVOICE.land ? snap(f, INVOICE.land) : 0;
  const pos = slideAt(t);
  const bob = Math.sin(f * 0.09) * 6;
  const ring = f >= INVOICE.same ? snap(f, INVOICE.same) : 0;
  const ring2 = f >= INVOICE.ring ? snap(f, INVOICE.ring) : 0;
  const ix = f >= INVOICE.land ? 650 : pos.x;
  const iy = f >= INVOICE.land ? 1000 + bob - (1 - landed) * 24 : pos.y - 50;
  const inv = { x: ix, y: iy };
  const tagSwing = Math.sin(f * 0.15) * 5;
  const pose = f >= INVOICE.land ? mixPose(POSE.slide, POSE.alarm, tween(f, INVOICE.land, INVOICE.land + 10)) : f < INVOICE.slide ? POSE.stand : POSE.slide;
  const preY = f < INVOICE.slide ? 740 : iy;
  const tagAt = { x: inv.x - 220, y: (f < INVOICE.slide ? preY : inv.y) - 360 };
  return (
    <Panel i={3}>
      <Svg>
        <rect x={0} y={420} width={PW} height={560} fill="url(#scSky)" />
        <g transform={`translate(${(f * 0.8) % 1300 - 300} 0)`}>
          <ellipse cx={400} cy={900} rx={110} ry={34} fill="#FFFFFF" opacity={0.9} />
          <ellipse cx={450} cy={880} rx={70} ry={36} fill="#FFFFFF" opacity={0.9} />
        </g>
        <Sea y={950} f={f} />
        <Raft x={740} y={1050} w={500} part="back" bob={bob} />
        <Pax x={850} y={1010 + bob} s={0.82} dir={-1} pose={POSE.alarm} />
        {f >= INVOICE.land ? <Pax x={inv.x} y={inv.y} s={0.85} pose={pose} kind="invoice" /> : null}
        <Raft x={740} y={1050} w={500} part="front" bob={bob} />
        <Raft x={150} y={1450} w={700} part="back" bob={-bob} />
        {[60, 230, 400].map((x, k) => (
          <Pax key={x} x={x} y={1400 - bob} s={1.05} dir={k === 1 ? -1 : 1} pose={mixPose(POSE.sit, POSE.alarm, 0.6 + 0.4 * Math.sin(f * 0.1 + k))} />
        ))}
        <Raft x={150} y={1450} w={700} part="front" bob={-bob} />
        {[[560, 1280], [900, 1330], [760, 1520]].map(([x, y], k) => (
          <MiniEnv key={k} x={x!} y={y! + Math.sin(f * 0.1 + k * 2) * 6} s={1.4} />
        ))}
        <Fuselage y={450} door={{ x: 90, w: 200, open: 1 }} label={DOMAIN.main} ring={ring} />
        <Slide from={SLIDE_FROM} to={SLIDE_TO} />
        {f < INVOICE.land ? <Pax x={f < INVOICE.slide ? 230 : inv.x} y={preY} s={0.85} pose={pose} kind="invoice" /> : null}
        <path d={`M ${tagAt.x + 150} ${tagAt.y + 86} L ${inv.x} ${inv.y - 190}`} stroke={S.ink} strokeWidth={4} />
        <Tag x={tagAt.x} y={tagAt.y} text={DOMAIN.main} size={42} rot={-4 + tagSwing} ring={ring2} />
        {ring2 > 0 ? (
          <path d={`M 300 ${520} Q ${(300 + tagAt.x) / 2} ${430} ${tagAt.x + 60} ${tagAt.y - 10}`} stroke={S.red} strokeWidth={7} strokeDasharray="18 14" fill="none" pathLength={1} opacity={Math.min(1, ring2 * 2)} />
        ) : null}
      </Svg>
      <Band letter="C" title="Invoices too" color={S.red} />
    </Panel>
  );
};

const brace = (f: number) => {
  const p = f >= BRACE.pose ? snap(f, BRACE.pose) : 0;
  const pose = mixPose(POSE.sit, POSE.brace, Math.min(1.08, p));
  const hip = { x: 360, y: 1210 };
  const arrow = tween(f, BRACE.pose + 6, BRACE.pose + 20, EASE.inOut);
  return (
    <Panel i={4} bg={S.redWall}>
      <Svg>
        <rect x={0} y={420} width={PW} height={H} fill={S.redWall} />
        <rect x={0} y={420} width={PW} height={H} fill="url(#scWallShade)" />
        <Floor y={1612} color="#7A231B" dots={false} />
        <SeatAhead x={830} y={1190} s={1.9} />
        <Seat x={hip.x} y={hip.y} s={1.95} />
        <Pax x={hip.x} y={hip.y} s={1.95} pose={pose} suit="#22324A" />
        <Arrow d="M 330 560 Q 650 470 760 720" p={arrow} color={S.cream} w={20} head={{ x: 760, y: 720, rot: 66 }} />
      </Svg>
      <Band letter="D" title="Brace." color={S.redDeep} size={140} />
    </Panel>
  );
};

const EXIT_Y = [600, 830, 1060];

const exits = (f: number) => {
  const lit = EXITS.lit.map((t) => tween(f, t, t + 12, EASE.inOut));
  const named = EXITS.tags.map((t) => (f >= t ? settle(f, t) : 0));
  const signs = EXITS.lit.map(() => 1);
  const cold = f >= EXITS.cold ? settle(f, EXITS.cold) : 0;
  const strike = tween(f, EXITS.cold + 10, EXITS.cold + 22, EASE.inOut);
  return (
    <Panel i={5}>
      <Svg>
        <FloorPlan x={60} y={500} w={380} exits={EXIT_Y.map((y, i) => ({ y, lit: lit[i] ?? 0 }))} f={f} />
        {EXIT_Y.map((y, i) => (
          <Arrow key={i} d={`M 250 ${y} L 452 ${y}`} p={lit[i] ?? 0} w={20} head={{ x: 452, y, rot: 0 }} />
        ))}
        {f >= EXITS.walk
          ? EXIT_Y.flatMap((y, i) =>
              [0, 1, 2].map((k) => {
                const period = 54;
                const local = (f - EXITS.walk - i * 6 - k * 18 + period * 4) % period;
                const u = local / period;
                const started = f - EXITS.walk - i * 6 - k * 18 >= 0;
                if (!started) return null;
                return <MiniEnv key={`${i}${k}`} x={lerp(250, 450, u)} y={y - 44} s={1.1} o={Math.min(1, u * 6, (1 - u) * 6)} />;
              }),
            )
          : null}
      </Svg>
      {EXIT_Y.map((y, i) => (
        <ExitSign key={i} x={480} y={y - 98} domain={[DOMAIN.try, DOMAIN.get, DOMAIN.email][i]!} p={signs[i] ?? 0} named={named[i] ?? 0} w={490} color={(lit[i] ?? 0) > 0.4 ? S.green : S.steel} />
      ))}
      <ExitSign x={480} y={1300} domain={DOMAIN.main} head="NO EXIT" color={S.red} p={cold} named={cold} strike={strike} w={490} />
      <Band letter="E" title="Note the exits" color={S.green} />
    </Panel>
  );
};

const DAYS = ["Mon", "Tue", "Wed"];
const COLS = [190, 500, 810];
const OFFS = [[0], [-62, 62], [-96, 0, 96]];

const warm = (f: number) => {
  const meter = tween(f, WARM.meter, WARM.end, EASE.inOut);
  const s = 0.74;
  const floor = 1180;
  return (
    <Panel i={6}>
      <Svg>
        <Wall y0={420} y1={H} />
        {COLS.map((cx, i) => {
          const day = f >= WARM.days[i]! ? settle(f, WARM.days[i]!) : 0;
          return (
            <g key={i}>
              <rect x={cx - 140} y={800} width={280} height={floor - 800} rx={18} fill={day > 0 ? "#DCEFE3" : "#D3DAE1"} stroke={day > 0 ? S.green : S.steel} strokeWidth={8} />
              <Sun x={cx} y={632} r={44} p={day} f={f} />
            </g>
          );
        })}
        <Floor y={floor} />
        <SeatRow y={1330} xs={[40, 380, 720, 1060]} w={300} />
        {COLS.flatMap((cx, i) =>
          (OFFS[i] ?? []).map((dx, k) => {
            const at = WARM.days[i]! + k * 6;
            if (f < at) return null;
            const p = tween(f, at, at + 22, EASE.out);
            const walking = p < 1;
            const pose = walking ? walkPose((f - at) * 0.5) : POSE.stand;
            return <Pax key={`${i}${k}`} x={cx + dx - (1 - p) * 140} y={floor - 246 * s} s={s} pose={pose} o={Math.min(1, (f - at) / 4)} />;
          }),
        )}
      </Svg>
      {COLS.map((cx, i) => {
        const day = f >= WARM.days[i]! ? settle(f, WARM.days[i]!) : 0;
        return (
          <div key={i} style={abs(cx - 130, 706, 260, 70, { textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 60, letterSpacing: "-0.03em", color: day > 0.1 ? S.ink : S.steel, lineHeight: "70px" })}>
            {DAYS[i]}
          </div>
        );
      })}
      <WarmMeter x={60} y={476} w={880} p={meter} />
      <Band letter="F" title="Slow warm-up" color={S.green} />
    </Panel>
  );
};

const first = (f: number) => {
  const drop = f >= FIRST.drop ? snap(f, FIRST.drop) : 0;
  const hipA = { x: 330, y: 1190 };
  const hipB = { x: 780, y: 1268 };
  const sA = 1.5;
  const sB = 1.12;
  const reach = tween(f, FIRST.on - 8, FIRST.on + 2, EASE.inOut) * (1 - tween(f, FIRST.on + 16, FIRST.on + 28, EASE.inOut));
  const extend = tween(f, FIRST.assist, FIRST.assist + 12, EASE.inOut) * (1 - tween(f, FIRST.done + 10, FIRST.done + 22, EASE.inOut));
  const assistPose: Pose = { ...POSE.sit, a1: 92, a2: -4, lean: 6 };
  const poseA = mixPose(mixPose(POSE.sit, POSE.reach, reach), assistPose, extend);
  const headA = paxPoint(hipA.x, hipA.y, sA, 1, POSE.sit);
  const headB = paxPoint(hipB.x, hipB.y, sB, 1, POSE.sit);
  const faceA = { x: headA.x + 46 * sA, y: headA.y + 18 * sA };
  const faceB = { x: headB.x + 46 * sB, y: headB.y + 18 * sB };
  const on = tween(f, FIRST.on - 4, FIRST.on + 8, EASE.inOut);
  const onB = tween(f, FIRST.done - 10, FIRST.done + 4, EASE.inOut);
  const hatchA = { x: 600, y: 570 };
  const hatchB = { x: 930, y: 570 };
  const swayA = Math.sin(f * 0.12) * 0.5;
  const swayB = Math.sin(f * 0.12 + 2) * 0.5;
  const hangA = { x: hatchA.x + swayA * 14, y: 570 + 200 * drop };
  const hangB = { x: hatchB.x + swayB * 14, y: 570 + 230 * drop };
  const mA = { x: lerp(hangA.x, faceA.x, on), y: lerp(hangA.y, faceA.y, on) };
  const mB = { x: lerp(hangB.x, faceB.x, onB), y: lerp(hangB.y, faceB.y, onB) };
  const check = f >= FIRST.check ? snap(f, FIRST.check) : 0;
  const tagIn = f >= FIRST.pan + 20 ? settle(f, FIRST.pan + 20) : 0;
  return (
    <Panel i={7}>
      <Svg>
        <Wall y0={420} y1={H} />
        <Floor y={1499} dots={false} />
        <Seat x={hipB.x} y={hipB.y} s={sB} />
        <Pax x={hipB.x} y={hipB.y} s={sB} pose={mixPose(POSE.sit, { ...POSE.sit, head: -10 }, onB)} kind="invoice" />
        <Seat x={hipA.x} y={hipA.y} s={sA} />
        <Pax x={hipA.x} y={hipA.y} s={sA} pose={poseA} kind="main" />
        <Bins y={420} hatches={[{ x: hatchA.x, open: drop }, { x: hatchB.x, open: drop }]} />
        {drop > 0 ? (
          <>
            <Mask from={hatchA} at={mA} s={sA} sway={swayA * (1 - on)} strap={on > 0.9 ? { x: headA.x, y: headA.y + 8, r: 50 * sA } : null} />
            <Mask from={hatchB} at={mB} s={sB} sway={swayB * (1 - onB)} strap={onB > 0.9 ? { x: headB.x, y: headB.y + 8, r: 50 * sB } : null} />
          </>
        ) : null}
        <path d={`M 230 ${640} L 260 ${900}`} stroke={S.ink} strokeWidth={4} opacity={tagIn} />
        <Tag x={50} y={570} text={DOMAIN.main} size={46} rot={-2} o={Math.min(1, tagIn * 2)} />
        <Check x={530} y={880} r={62} p={check} />
      </Svg>
      <Band letter="G" title="Main domain first" size={100} />
    </Panel>
  );
};

const reply = (f: number) => {
  const card = f >= REPLY.card ? settle(f, REPLY.card) : 0;
  const tick = f >= REPLY.tick ? snap(f, REPLY.tick) : 0;
  const hip = { x: 330, y: 1350 };
  return (
    <Panel i={8}>
      <Svg>
        <Wall y0={420} y1={H} />
        <Window x={790} y={980} w={170} h={250} f={f} />
        <Floor y={1659} dots={false} />
        <SeatAhead x={860} y={1420} s={1.4} />
        <Seat x={hip.x} y={hip.y} s={1.5} />
        <Pax x={hip.x} y={hip.y} s={1.5} pose={{ ...POSE.relax, head: -4 + Math.sin(f * 0.07) * 2 }} />
        <rect x={470} y={1186} width={420} height={26} rx={8} fill={S.plastic} stroke={S.ink} strokeWidth={4} />
        <path d="M 640 1162 L 650 1186 L 690 1186 L 700 1162 Z" fill={S.cream} stroke={S.ink} strokeWidth={4} />
      </Svg>
      {card > 0 ? (
        <div style={{ position: "absolute", left: 60 + (1 - card) * 320, top: 470 + (1 - card) * 40, transform: `rotate(${lerp(7, -1.5, card)}deg)`, opacity: Math.min(1, card * 3) }}>
          <ReplyCard name="Priya Nair" initials="PN" subject="Re: quick question about onboarding" body="Happy to chat. Tuesday?" w={880} tick={tick} />
        </div>
      ) : null}
      <Band letter="H" title="Enjoy your reply" />
    </Panel>
  );
};

const brand = (f: number) => {
  const rows = BRAND.rows.slice(0, 3).map((t) => (f >= t ? snap(f, t) : 0));
  const warmOn = tween(f, BRAND.rows[3], BRAND.rows[3] + 8, EASE.inOut);
  const secure = f >= BRAND.secure ? snap(f, BRAND.secure) : 0;
  return (
    <Panel i={9}>
      <Svg>
        <Wall y0={1140} y1={H} />
        {[200, 500, 800].map((x, i) => (
          <g key={x}>
            <Seat x={x} y={1500} s={0.72} />
            <Pax x={x} y={1500} s={0.72} pose={{ ...POSE.relax, head: Math.sin(f * 0.07 + i) * 3 }} />
            <Check x={x + 120} y={1320} r={34} p={rows[i] ?? 0} />
          </g>
        ))}
      </Svg>
      <div style={abs(54, 452, 900, 90, { fontFamily: FONT.display, fontWeight: 720, fontSize: 76, letterSpacing: "-0.04em", color: S.ink, lineHeight: "90px" })}>Safety checks</div>
      <div style={abs(50, 560, 900, 560)}>
        <SafetyChecks rows={rows} warm={warmOn} secure={secure} w={900} />
      </div>
      <Band letter="I" title={<div style={{ display: "flex", alignItems: "center", height: 120 }}><BrandLogo width={470} /></div>} color={S.brand} />
    </Panel>
  );
};

const Printed: React.FC<{ y: number; h: number; p: number; style: React.CSSProperties; color: string; children: ReactNode }> = ({ y, h, p, style, color, children }) => (
  <>
    <div style={abs(0, y, PW, h, { ...style, color: "#2F5288", textShadow: "0 2px 0 rgba(0,0,0,0.25)" })}>{children}</div>
    <div style={abs(0, y, PW, h, { ...style, color, clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)` })}>{children}</div>
  </>
);

const back = (f: number) => {
  const free = tween(f, OFFER.free, OFFER.free + 14, EASE.inOut);
  const url = tween(f, OFFER.url, OFFER.url + 18, EASE.inOut);
  const under = tween(f, OFFER.under, OFFER.under + 16, EASE.inOut);
  const pay = tween(f, OFFER.pay, OFFER.payEnd - 10, LIN);
  const route = ((f - OFFER.back) % 150) / 150;
  const big = { textAlign: "center" as const, fontFamily: FONT.display, fontWeight: 760, letterSpacing: "-0.055em" };
  return (
    <div style={{ ...abs(0, 0, PW, H), clipPath: "inset(120px 0 0 0 round 22px)", background: S.navy }}>
      <div style={abs(0, 0, PW, H, { background: "radial-gradient(circle 900px at 20% 15%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 70%)" })} />
      <div style={abs(40, 160, PW - 80, 1360, { border: `5px solid rgba(255,249,236,0.9)`, borderRadius: 26 })} />
      <div style={abs(0, 236, PW, 120, { display: "flex", justifyContent: "center" })}>
        <BrandLogo width={420} />
      </div>
      <Printed y={400} h={200} p={free} color={S.cream} style={{ ...big, fontSize: 196, lineHeight: "200px" }}>
        Start free
      </Printed>
      <Printed y={640} h={150} p={url} color={S.yellow} style={{ ...big, fontWeight: 740, fontSize: 134, lineHeight: "150px", letterSpacing: "-0.05em" }}>
        mailinfra.co
      </Printed>
      <div style={abs(150, 800, 700 * under, 12, { background: S.cream, borderRadius: 6 })} />
      <Printed y={850} h={140} p={pay} color={S.cream} style={{ textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 116, lineHeight: "140px" }}>
        Pay once it works.
      </Printed>
      <svg width={PW} height={260} viewBox={`0 0 ${PW} 260`} style={abs(0, 1030, PW, 260)}>
        <path d="M 150 170 Q 500 40 850 150" stroke="rgba(255,249,236,0.75)" strokeWidth={6} strokeDasharray="16 16" fill="none" />
        <circle cx={150} cy={170} r={16} fill={S.cream} />
        <g transform="translate(850 150)">
          <rect x={-56} y={-40} width={112} height={80} rx={10} fill={S.cream} stroke={S.yellow} strokeWidth={6} />
          <path d="M -52 -36 L 0 6 L 52 -36" fill="none" stroke={S.navy} strokeWidth={6} strokeLinejoin="round" />
        </g>
        {(() => {
          const t = route;
          const u = 1 - t;
          const x = u * u * 150 + 2 * u * t * 500 + t * t * 850;
          const y = u * u * 170 + 2 * u * t * 40 + t * t * 150;
          const dx = 2 * u * (500 - 150) + 2 * t * (850 - 500);
          const dy = 2 * u * (40 - 170) + 2 * t * (150 - 40);
          const a = (Math.atan2(dy, dx) * 180) / Math.PI;
          return (
            <g transform={`translate(${x} ${y}) rotate(${a})`} opacity={Math.min(1, t * 8, (1 - t) * 8)}>
              <path d="M -40 2 L 44 -6 Q 58 -6 56 2 Q 54 8 44 8 L -40 10 Z M 6 0 L -14 -30 L -2 -30 L 26 -2 Z M 6 6 L -12 32 L 0 32 L 24 6 Z" fill={S.yellow} />
            </g>
          );
        })()}
      </svg>
      <div style={abs(0, 1330, PW, 60, { textAlign: "center", fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: S.cream })}>Please return this card to the seat pocket</div>
    </div>
  );
};

const PANELS: ((f: number) => ReactNode)[] = [cover, email, crowd, invoice, brace, exits, warm, first, reply, brand];

const CardWorld: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const flipping = f >= OFFER.flip;
  const half = OFFER.back - OFFER.flip;
  const shrink = tween(f, OFFER.flip, OFFER.flip + half, EASE.in);
  const grow = tween(f, OFFER.back, OFFER.back + half, EASE.out);
  const showBack = f >= OFFER.back;
  const flipScale = !flipping ? 1 : showBack ? Math.max(0.001, grow) : Math.max(0.001, 1 - shrink);
  const visible = PANELS.map((_, i) => Math.abs(C(i) - cam.x) < 600 / cam.zoom + PW);
  return (
    <>
      <SeatBack />
      <TrayTable x={-120} />
      <TrayTable x={px(9) - 120} />
      {flipping ? (
        <>
          <CardBase from={0} to={8} />
          <div style={{ position: "absolute", left: px(9) - 44, top: 0, width: PW + 88, height: H + 200, transform: `scaleX(${flipScale})`, transformOrigin: "50% 50%" }}>
            <div style={abs(26, 70, PW + 88, H, { background: "rgba(5,8,16,0.6)", filter: "blur(24px)", borderRadius: 30 })} />
            <div style={abs(0, 76, PW + 88, H, { background: showBack ? S.navyDeep : S.card, borderRadius: 30 })} />
            <div style={{ position: "absolute", left: 44 - px(9), top: 0 }}>{showBack ? <div style={{ position: "absolute", left: px(9), top: 0 }}>{back(f)}</div> : PANELS[9]!(f)}</div>
          </div>
        </>
      ) : (
        <CardBase from={0} to={9} />
      )}
      {PANELS.map((render, i) => (visible[i] && !(flipping && i === 9) ? <div key={i}>{render(f)}</div> : null))}
      {PANELS.map((_, i) => (visible[i] && !(flipping && i === 9) ? <Sheen key={`sh${i}`} i={i} f={f} /> : null))}
      {flipping ? (
        <div style={{ position: "absolute", left: px(9) + PW / 2, top: 0, width: 0, height: 0, transform: `scaleX(${flipScale})` }}>
          <div style={{ position: "absolute", left: -PW / 2 - px(9), top: 0 }}>
            <Sheen i={9} f={f} />
          </div>
        </div>
      ) : null}
      <Pocket />
      <CabinLight x={cam.x - 420} y={cam.y - 700} r={1700} />
    </>
  );
};

export const InCaseOfSpam: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: S.fabric }} />;

  const cam = camera(f);
  const hideCaptions = f >= OFFER.flip;

  return (
    <AbsoluteFill style={{ background: S.fabric }}>
      <World cam={cam} shake={shake(f)}>
        <CardWorld f={f} cam={cam} />
      </World>
      <Vignette strength={0.34} color="6,10,22" />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={70} y={1760} width={230} variant="white" /> : null}
      {hideCaptions ? null : <CardCaptions f={f} lines={CAPTIONS} />}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
