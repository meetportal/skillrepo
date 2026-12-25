import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  Art,
  BigCross,
  Board,
  Booklet,
  type Cam,
  DOMAIN,
  Envelope,
  Flame,
  Floor,
  HexKey,
  Leaf,
  Logo,
  M,
  ManualCaptions,
  Mascot,
  Measure,
  Meter,
  mixPose,
  Moon,
  Page,
  PAGE,
  PartsBag,
  Pencil,
  POSE,
  ReplyCard,
  rig,
  Screw,
  ScrewOutline,
  SendButton,
  shakeAt,
  StepHead,
  Sticker,
  Sun,
  Tick,
  Warning,
  World,
} from "../kits/assembly-manual-pro";
import { EASE, FONT, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import { CAPTIONS, COVER, END, REC, REPLY, RIFFLE, SEND, SEP, SKIP, WARM, WARN } from "./timing";

const LIN = (t: number) => t;
const ROT = -0.7;
const CX = PAGE.x + PAGE.w / 2;
const CY = PAGE.y + PAGE.h / 2;

const toWorld = (x: number, y: number): [number, number] => {
  const a = (ROT * Math.PI) / 180;
  const dx = x - PAGE.w / 2;
  const dy = y - PAGE.h / 2;
  return [CX + dx * Math.cos(a) - dy * Math.sin(a), CY + dx * Math.sin(a) + dy * Math.cos(a)];
};

const RAIL = { x: 70, y: 860, w: 780, h: 100, d: 60, holes: [150, 390, 630] };
const holeAt = (i: number): [number, number] => [RAIL.x + RAIL.holes[i]! + RAIL.d * 0.72 * 0.5, RAIL.y - RAIL.d * 0.5 * 0.5];
const BAG = { x: 300, y: 396, w: 440, h: 290, rot: -4 };
const BAG_SCREWS: [number, number, number][] = [
  [110, 80, -70],
  [200, 120, -108],
  [290, 70, -84],
];

const camera = (f: number): Cam => {
  const hold = (a: number, b: number, z: number) => ({ at: a, dur: Math.max(1, b - a), ease: LIN, cam: { zoom: z } });
  const rail = toWorld(460, 880);
  return rig(f, { x: 548, y: 968, zoom: 0.95 }, [
    hold(0, WARN.turn, 0.985),
    { at: WARN.turn, dur: 20, cam: { zoom: 1.0, y: 962 } },
    hold(WARN.turn + 20, SKIP.go, 1.035),
    { at: SKIP.go, dur: 30, cam: { zoom: 1.0 } },
    hold(SKIP.go + 30, REC.turn, 1.025),
    { at: REC.turn, dur: 16, cam: { zoom: 1.0 } },
    hold(REC.turn + 16, REC.push, 1.01),
    { at: REC.push, dur: 26, cam: { zoom: 1.17, x: rail[0], y: rail[1] - 40 } },
    hold(REC.push + 26, REC.spare - 8, 1.19),
    { at: REC.spare - 8, dur: 20, cam: { zoom: 1.0, x: 548, y: 962 } },
    hold(REC.spare + 12, WARM.turn, 1.01),
    hold(WARM.turn, SEND.turn, 1.035),
    { at: SEND.turn, dur: 16, cam: { zoom: 1.0 } },
    hold(SEND.turn + 16, REPLY.card, 1.03),
    hold(REPLY.card, RIFFLE.a, 1.04),
    { at: RIFFLE.a, dur: 24, cam: { zoom: 1.0 } },
    hold(RIFFLE.a + 24, END.free, 1.01),
    { at: END.free, dur: 30, cam: { zoom: 1.0 } },
    hold(END.free + 30, 1263, 1.03),
  ]);
};

const shake = (f: number) => {
  const list = [shakeAt(f, WARN.cross, 9, 14), shakeAt(f, SEND.press, 8, 14), shakeAt(f, END.land, 10, 16), shakeAt(f, COVER.sticker + 2, 6, 12)];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const PageDots: React.FC<{ n: number; total?: number }> = ({ n, total = 6 }) => (
  <Art>
    {Array.from({ length: total }, (_, i) => (
      <circle key={i} cx={PAGE.w / 2 - (total - 1) * 17 + i * 34} cy={1690} r={i === n ? 10 : 6} fill={i === n ? M.ink : M.g3} />
    ))}
  </Art>
);

const PartsBox: React.FC<{ children: ReactNode; y?: number; h?: number }> = ({ children, y = 1250, h = 300 }) => (
  <Art>
    <rect x={60} y={y} width={PAGE.w - 120} height={h} rx={26} fill="none" stroke={M.ink} strokeWidth={5} strokeDasharray="16 12" />
    {children}
  </Art>
);

const CountPips: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={x - (n - 1) * 13 + i * 26} cy={y} r={8} fill={M.ink} />
    ))}
  </g>
);

const MiniBoard: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Board x={-80} y={-20} w={160} h={36} d={24} />
  </g>
);

const cover = (f: number) => {
  const bob = (k: number) => Math.sin(f * 0.07 + k * 1.7) * 6;
  const ask = f >= COVER.sticker ? mixPose(POSE.scratch!, POSE.shrug!, tween(f, COVER.required, COVER.required + 10)) : POSE.scratch!;
  const q = 1 + Math.sin(f * 0.18) * 0.04;
  return (
    <Page>
      <div style={abs(72, 196, 860, 70, { fontFamily: FONT.ui, fontWeight: 620, fontSize: 52, letterSpacing: "-0.02em", color: M.inkSoft })}>Thank you for choosing</div>
      <div style={abs(62, 262, 900, 190, { fontFamily: FONT.display, fontWeight: 760, fontSize: 172, lineHeight: "180px", letterSpacing: "-0.055em", color: M.ink })}>Cold email</div>
      <Art>
        <rect x={70} y={478} width={PAGE.w - 140} height={6} fill={M.ink} />
        <line x1={250} y1={550} x2={250} y2={1060} stroke={M.ink} strokeWidth={3} strokeDasharray="8 10" opacity={0.55} />
        <line x1={470} y1={560} x2={470} y2={1060} stroke={M.ink} strokeWidth={3} strokeDasharray="8 10" opacity={0.55} />
        <g transform={`translate(0 ${bob(0)})`}>
          <Board x={90} y={600} w={520} h={94} d={54} />
        </g>
        <g transform={`translate(0 ${bob(1)})`}>
          <Board x={90} y={770} w={520} h={94} d={54} />
        </g>
        <g transform={`translate(0 ${bob(2)})`}>
          <Board x={90} y={940} w={520} h={94} d={54} />
        </g>
        <g transform={`translate(0 ${bob(3)})`}>
          <Screw x={680} y={590} rot={-18} s={0.7} />
        </g>
        <g transform={`translate(0 ${bob(4)})`}>
          <Screw x={735} y={760} rot={22} s={0.7} />
        </g>
        <g transform={`translate(0 ${bob(5)})`}>
          <Screw x={680} y={905} rot={-6} s={0.7} />
        </g>
        <Mascot x={850} y={900} s={1.0} pose={ask} f={f} flip />
        <text x={866} y={660} fontFamily={FONT.display} fontWeight={760} fontSize={128} fill={M.ink} transform={`rotate(10 866 660) scale(${q})`} style={{ transformOrigin: "866px 620px" }}>
          ?
        </text>
      </Art>
      <PartsBox>
        <MiniBoard x={170} y={1370} />
        <CountPips x={190} y={1480} n={3} />
        <Screw x={430} y={1310} rot={0} s={0.62} shadow={false} />
        <CountPips x={430} y={1480} n={3} />
        <Envelope x={650} y={1380} w={150} />
        <CountPips x={650} y={1480} n={1} />
        <Mascot x={820} y={1380} s={0.36} pose={POSE.wave!} f={f} />
      </PartsBox>
      <PageDots n={0} />
      <Sticker x={52} y={880} w={640} lines={["Some assembly", "required."]} size={88} rot={-5} f={f} at={COVER.sticker} />
    </Page>
  );
};

const warn = (f: number) => {
  const sad = tween(f, WARN.sad, WARN.sad + 10);
  const pose = mixPose(POSE.carry!, POSE.sad!, sad);
  const line = (txt: ReactNode, at: number, y: number) => {
    const p = f >= at - 2 ? settle(f, at - 2) : 0;
    return (
      <div style={abs(66, y, 860, 130, { overflow: "hidden" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 120, lineHeight: "124px", letterSpacing: "-0.05em", color: M.ink, transform: `translateY(${(1 - p) * 110}%)`, whiteSpace: "nowrap" }}>{txt}</div>
      </div>
    );
  };
  return (
    <Page>
      <Art>
        <Warning x={770} y={206} s={1.05} />
        <rect x={70} y={604} width={PAGE.w - 140} height={8} fill={M.red} />
        <rect x={60} y={636} width={PAGE.w - 120} height={400} rx={28} fill={M.white} stroke={M.ink} strokeWidth={6} />
        <Board x={90} y={880} w={480} h={112} d={56} label={DOMAIN.main} size={56} />
        <path d="M 600 720 Q 500 680 420 800" fill="none" stroke={M.ink} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />
        <path d="M 420 800 l 4 -34 l 24 22 Z" fill={M.ink} stroke={M.ink} strokeWidth={4} strokeLinejoin="round" />
        {[0, 1, 2].map((k) => {
          const fall = tween(f, WARN.sad + k * 2, WARN.sad + 12 + k * 2, EASE.in);
          const hx = 640 - k * 6;
          const hy = 800 - k * 34;
          const gx = [520, 620, 700][k]!;
          const gy = [960, 972, 952][k]!;
          return <Envelope key={k} x={hx + (gx - hx) * fall} y={hy + (gy - hy) * fall} w={128} rot={[-4, 3, -2][k]! + fall * [-28, 16, 40][k]!} />;
        })}
        <Mascot x={790} y={870} s={1.0} pose={pose} f={f} flip />
        <BigCross x={610} y={830} r={160} f={f} at={WARN.cross} />
      </Art>
      {line(
        <>
          Do <span style={{ color: M.red }}>not</span> use
        </>,
        WARN.l1,
        206,
      )}
      {line("your main", WARN.l2, 330)}
      {line("domain.", WARN.l3, 454)}
      <Art>
        <rect x={60} y={1250} width={PAGE.w - 120} height={300} rx={26} fill={M.red} />
        <text x={PAGE.w / 2} y={1430} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={96} letterSpacing="-0.04em" fill={M.white}>
          Read this page.
        </text>
      </Art>
      <PageDots n={1} />
    </Page>
  );
};

const SEP_Y = [520, 715, 910];

const sep = (f: number) => {
  const apart = f >= SEP.apart ? settle(f, SEP.apart) : 0;
  const key = f >= SEP.apart ? POSE.thumbs! : { ...POSE.stand!, hand: "key" as const, ra: [30, 150] as [number, number] };
  return (
    <Page>
      <StepHead f={f} at={-30} n={1} title={["Sending", "domains"]} size={112} />
      <Art>
        {SEP_Y.map((y, i) => {
          const at = SEP.boards[i]!;
          const p = f >= at - 8 ? settle(f, at - 8) : 0;
          const dy = (1 - p) * -160 + (i - 1) * apart * 14;
          const hit = f >= at ? tween(f, at, at + 10) : 0;
          return (
            <g key={i} opacity={Math.min(1, p * 2.5)}>
              <g transform={`translate(0 ${dy})`}>
                <Board x={150} y={y} w={600} h={104} d={56} label={[DOMAIN.try, DOMAIN.get, DOMAIN.email][i]} size={50} status={f >= SEP.tick + i * 3 ? M.green : M.white} />
              </g>
              {hit > 0 && hit < 1 ? (
                <g stroke={M.ink} strokeWidth={5} strokeLinecap="round" opacity={1 - hit}>
                  <line x1={130 - hit * 20} y1={y + 100} x2={100 - hit * 30} y2={y + 110} />
                  <line x1={130 - hit * 20} y1={y + 70} x2={96 - hit * 30} y2={y + 64} />
                  <line x1={790 + hit * 20} y1={y + 90} x2={820 + hit * 30} y2={y + 96} />
                </g>
              ) : null}
            </g>
          );
        })}
        <Measure x={100} y1={SEP_Y[0]! + 104 - apart * 14} y2={SEP_Y[1]! - 28} f={f} at={SEP.gaps} />
        <Measure x={100} y1={SEP_Y[1]! + 104} y2={SEP_Y[2]! - 28 + apart * 14} f={f} at={SEP.gaps + 4} />
        <Mascot x={866} y={920} s={0.8} pose={key} f={f} flip />
      </Art>
      <PartsBox>
        <MiniBoard x={200} y={1370} s={1.2} />
        <CountPips x={220} y={1480} n={3} />
        <HexKeyIcon x={520} y={1330} />
        <CountPips x={560} y={1480} n={1} />
        <Mascot x={800} y={1380} s={0.36} pose={POSE.point!} f={f} />
      </PartsBox>
      <PageDots n={2} />
    </Page>
  );
};

const HexKeyIcon: React.FC<{ x: number; y: number }> = ({ x, y }) => <path d={`M ${x} ${y} L ${x + 110} ${y} Q ${x + 130} ${y} ${x + 130} ${y + 20} L ${x + 130} ${y + 90}`} fill="none" stroke={M.ink} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />;

const flight = (f: number, i: number) => {
  const at = REC.out + i * 5;
  const land = at + 12;
  const p = tween(f, at, land, EASE.inOut);
  const sink = tween(f, land + 1, land + 11, EASE.out);
  return { at, land, p, sink };
};

const bagStart = (i: number): [number, number] => {
  const [bx, by] = BAG_SCREWS[i]!;
  return [BAG.x + bx, BAG.y + 54 + by];
};

const rec = (f: number) => {
  const pose = f >= REC.gone - 4 ? POSE.shrug! : POSE.pointLeft!;
  return (
    <Page>
      <StepHead f={f} at={-30} n={2} title={["Records"]} size={132} />
      <Art>
        {[0, 1, 2].map((i) => {
          const [hx, hy] = holeAt(i);
          return <ScrewOutline key={i} x={hx} y={hy - 150} s={1} />;
        })}
        <Board x={RAIL.x} y={RAIL.y} w={RAIL.w} h={RAIL.h} d={RAIL.d} holes={RAIL.holes} screws={[0, 1, 2].filter((i) => flight(f, i).sink > 0)} />
        {["SPF", "DKIM", "DMARC"].map((l, i) => {
          const [hx] = holeAt(i);
          return (
            <text key={l} x={hx - 8} y={RAIL.y + RAIL.h + 64} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={54} letterSpacing="0.01em" fill={M.ink}>
              {l}
            </text>
          );
        })}
        {[0, 1, 2].map((i) => {
          const { land, sink } = flight(f, i);
          if (f < land + 1) return null;
          const [hx, hy] = holeAt(i);
          return (
            <g key={i}>
              <Screw x={hx} y={hy - 150 * (1 - sink) - 4} s={1} sink={sink} spin={sink * 9} />
              <Tick x={hx + 70} y={hy - 70} f={f} at={land + 12} s={0.8} />
            </g>
          );
        })}
        <Mascot x={870} y={600} s={0.72} pose={pose} f={f} flip={false} />
      </Art>
      <PartsBox>
        <Screw x={230} y={1300} rot={0} s={0.62} shadow={false} />
        <CountPips x={230} y={1480} n={3} />
        <Screw x={470} y={1300} rot={0} s={0.62} shadow={false} />
        <text x={540} y={1340} fontFamily={FONT.display} fontWeight={760} fontSize={96} fill={M.red}>
          ?
        </text>
        <Mascot x={780} y={1380} s={0.36} pose={POSE.shrug!} f={f} />
      </PartsBox>
      <PageDots n={3} />
    </Page>
  );
};

const RecPhysical: React.FC<{ f: number }> = ({ f }) => {
  if (f < REC.turn + 10 || f > WARM.turn + 2) return null;
  const inP = settle(f, REC.turn + 12);
  const away = tween(f, REC.away, REC.away + 16, EASE.in);
  const open = tween(f, REC.tear, REC.tear + 8, EASE.out) + tween(f, REC.gone, REC.gone + 10);
  const wob = f >= REC.spare - 4 && f < REC.spare + 14 ? Math.sin((f - REC.spare) * 1.6) * 4 * (1 - (f - REC.spare + 4) / 18) : 0;
  const [bx, by] = toWorld(BAG.x, BAG.y);
  const off = (1 - inP) * 760 + away * 900;
  const spareP = tween(f, REC.spare + 2, REC.gone + 6, EASE.in);
  const spareStart = toWorld(BAG.x + 120, BAG.y + 30);
  return (
    <>
      <PartsBag x={bx + off} y={by + (1 - inP) * 40} w={BAG.w} h={BAG.h} rot={BAG.rot + (1 - inP) * 14} open={open} wobble={wob}>
        <svg width={BAG.w} height={BAG.h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {BAG_SCREWS.map(([x, y, r], i) => (f >= REC.out + i * 5 ? null : <Screw key={i} x={x} y={y} rot={r} s={0.78} shadow={false} />))}
          {f < REC.spare + 2 ? <Screw x={150} y={170} rot={-150} s={0.56} shadow={false} /> : null}
        </svg>
      </PartsBag>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {[0, 1, 2].map((i) => {
          const { at, land, p } = flight(f, i);
          if (f < at || f > land) return null;
          const s = toWorld(...bagStart(i));
          const [hx, hy] = holeAt(i);
          const e = toWorld(hx, hy - 154);
          const x = s[0] + (e[0] - s[0]) * p;
          const y = s[1] + (e[1] - s[1]) * p - Math.sin(p * Math.PI) * 170;
          const r = BAG_SCREWS[i]![2] * (1 - p) + ROT * p;
          return <Screw key={i} x={x} y={y} rot={r} s={0.78 + 0.22 * p} lift={Math.sin(p * Math.PI)} />;
        })}
        {f >= REC.spare + 2 && spareP < 1 ? (
          <Screw x={spareStart[0] - spareP * 760} y={spareStart[1] - 40 - Math.sin(Math.min(1, spareP * 2.2) * Math.PI) * 60 + spareP * 60} rot={-150 - spareP * 720} s={0.62} lift={0.2} />
        ) : null}
      </svg>
    </>
  );
};

const WarmArt: React.FC<{ f: number; fill: number; night: boolean; pose: "sit" | "chin" | "sleep"; done?: boolean }> = ({ f, fill, night, pose, done = false }) => {
  const mp = pose === "sit" ? POSE.sit! : { ...POSE.chin!, eyes: pose === "sleep" ? ("closed" as const) : undefined, head: pose === "sleep" ? 26 : POSE.chin!.head };
  return (
    <Art>
      <Meter x={70} y={450} w={560} fill={fill} done={done} />
      <Flame x={690} y={548} s={0.95} f={f} color={done ? M.amber : M.amber} />
      {night ? <Moon x={850} y={500} /> : <Sun x={860} y={500} f={f} />}
      {[0, 1, 2].map((i) => (
        <Board key={i} x={70} y={650 + i * 136} w={500} h={92} d={44} label={[DOMAIN.try, DOMAIN.get, DOMAIN.email][i]} size={44} holes={[420]} screws={[0]} />
      ))}
      {[0, 1, 2].map((i) => (
        <Screw key={i} x={70 + 420 + 44 * 0.72 * 0.5} y={650 + i * 136 - 11 - 6} s={0.5} sink={1} shadow={false} />
      ))}
      <path d="M 650 930 L 870 930 L 900 910 L 680 910 Z" fill={M.white} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 870 930 L 900 910 L 900 1010 L 870 1030 Z" fill={M.g2} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
      <rect x={650} y={930} width={220} height={100} fill={M.g1} stroke={M.ink} strokeWidth={5} />
      <Mascot x={730} y={872} s={0.98} pose={mp} f={f} />
      {pose === "sleep"
        ? [0, 1, 2].map((k) => {
            const t = ((f / 40 + k / 3) % 1 + 1) % 1;
            return (
              <text key={k} x={820 + t * 50 + k * 4} y={660 - t * 120} fontFamily={FONT.display} fontWeight={760} fontSize={46 + k * 12} fill={M.ink} opacity={Math.sin(t * Math.PI)}>
                z
              </text>
            );
          })
        : null}
    </Art>
  );
};

const warmA = (f: number) => (
  <Page>
    <StepHead f={f} at={-30} n={3} title={["Warm up"]} size={132} />
    <WarmArt f={f} fill={tween(f, WARM.cell, WARM.cell + 16)} night={false} pose="sit" />
    <WarmFooter f={f} />
    <PageDots n={4} />
  </Page>
);

const warmB = (f: number) => (
  <Page>
    <StepHead f={f} at={-30} n={3} title={["Slowly."]} size={132} />
    <WarmArt f={f} fill={1 + tween(f, WARM.slow + 34, WARM.slow + 54)} night pose="chin" />
    <WarmFooter f={f} />
    <PageDots n={4} />
  </Page>
);

const warmC = (f: number) => {
  const fill = 2 + tween(f, WARM.sleep, WARM.full, LIN) * 3;
  const done = f >= WARM.full;
  return (
    <Page>
      <StepHead f={f} at={-30} n={3} title={["Still slowly."]} size={124} />
      <WarmArt f={f} fill={fill} night={false} pose="sleep" done={done} />
      <Art>
        <Tick x={630} y={450} f={f} at={WARM.tick} s={1.2} />
      </Art>
      <WarmFooter f={f} />
      <PageDots n={4} />
    </Page>
  );
};

const WarmFooter: React.FC<{ f: number }> = ({ f }) => (
  <PartsBox>
    <Sun x={200} y={1390} f={f} r={34} />
    <Moon x={380} y={1390} r={38} />
    <Sun x={560} y={1390} f={f} r={34} />
    <Moon x={740} y={1390} r={38} />
  </PartsBox>
);

const CHECK_X = [70, 364, 658];

const send = (f: number) => {
  const jump = tween(f, SEND.reach + 4, SEND.press, EASE.inOut);
  const press = f >= SEND.press ? Math.min(1, snap(f, SEND.press)) * (1 - tween(f, SEND.launch + 6, SEND.launch + 20) * 0.7) : 0;
  const btn = { x: 330, y: 900 };
  const capTop = btn.y - 64 * (1 - press * 0.7);
  const start = { x: 740, y: 900 };
  const end = { x: btn.x + 10, y: capTop - 96 };
  const mx = start.x + (end.x - start.x) * jump;
  const my = start.y + (end.y - start.y) * jump - Math.sin(jump * Math.PI) * 160;
  const crouch = f >= SEND.reach && f < SEND.reach + 6 ? 1 : 0;
  let pose = mixPose(POSE.stand!, POSE.press!, crouch);
  if (jump > 0 && jump < 1) pose = POSE.cheer!;
  if (f >= SEND.press) pose = POSE.press!;
  if (f >= SEND.launch + 2) pose = POSE.cheer!;
  if (f >= SEND.listen) pose = mixPose(POSE.cheer!, POSE.listen!, tween(f, SEND.listen, SEND.listen + 10));
  const fly = tween(f, SEND.launch, SEND.launch + 22, EASE.in);
  const listen = tween(f, SEND.listen + 6, SEND.listen + 16);
  return (
    <Page>
      <StepHead f={f} at={-30} n={4} title={["Send"]} size={140} />
      <Art>
        {CHECK_X.map((x, i) => (
          <g key={i}>
            <rect x={x} y={440} width={240} height={170} rx={24} fill={M.white} stroke={M.ink} strokeWidth={5} />
            {i === 0 ? (
              <g transform={`translate(${x + 120} ${545})`}>
                <Board x={-80} y={-42} w={150} h={28} d={20} />
                <Board x={-80} y={-2} w={150} h={28} d={20} />
                <Board x={-80} y={38} w={150} h={28} d={20} />
              </g>
            ) : null}
            {i === 1 ? <Screw x={x + 120} y={480} s={0.62} shadow={false} /> : null}
            {i === 2 ? <Flame x={x + 120} y={585} s={0.95} f={f} /> : null}
            <Tick x={x + 222} y={452} f={f} at={SEND.checks[i]!} s={0.9} />
          </g>
        ))}
        {fly > 0 && fly < 1 ? (
          <g>
            {[0, 1, 2].map((k) => (
              <line key={k} x1={btn.x + fly * 640 - 60 - k * 40} y1={850 - fly * 640 + 40 + k * 30} x2={btn.x + fly * 640 - 180 - k * 40} y2={850 - fly * 640 + 160 + k * 30} stroke={M.ink} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
            ))}
            <Envelope x={btn.x + fly * 640} y={850 - fly * 640} w={170} rot={-30 + fly * 20} />
          </g>
        ) : null}
        <SendButton x={btn.x} y={btn.y} r={170} press={press} />
        <Mascot x={mx} y={my} s={0.9} pose={pose} f={f} flip={jump < 0.5} />
        {listen > 0
          ? [0, 1, 2].map((k) => (
              <path key={k} d={`M ${end.x + 110 + k * 28} ${end.y - 210 - k * 22} q ${30 + k * 8} ${40 + k * 18} 0 ${80 + k * 44}`} fill="none" stroke={M.ink} strokeWidth={6} strokeLinecap="round" opacity={tween(f, SEND.listen + 6 + k * 5, SEND.listen + 14 + k * 5)} />
            ))
          : null}
      </Art>
      <PartsBox>
        <SendButtonIcon x={260} y={1420} />
        <CountPips x={260} y={1500} n={1} />
        <Envelope x={560} y={1390} w={150} />
        <Mascot x={800} y={1380} s={0.36} pose={POSE.cheer!} f={f} />
      </PartsBox>
      <PageDots n={5} />
    </Page>
  );
};

const SendButtonIcon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) scale(0.38)`}>
    <SendButton x={0} y={0} r={170} />
  </g>
);

const Unit: React.FC<{ f: number; e?: number }> = ({ f, e = 0 }) => {
  const bob = (k: number) => Math.sin(f * 0.08 + k * 1.9) * 8 * e;
  const rows = [
    [-190, -60, -7],
    [210, -10, 5],
    [-170, -40, -4],
  ];
  return (
    <g>
      <rect x={30} y={30} width={700} height={720} rx={10} fill="rgba(40,28,12,0.12)" />
      <path d="M 0 0 L 50 -36 L 730 -36 L 680 0 Z" fill={M.white} stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 680 0 L 730 -36 L 730 664 L 680 700 Z" fill={M.g2} stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
      <rect x={0} y={0} width={680} height={700} fill={M.g1} stroke={M.ink} strokeWidth={6} />
      {e > 0.02
        ? [0, 1, 2, 3].map((i) => <rect key={`slot${i}`} x={40} y={i === 0 ? 34 : 190 + (i - 1) * 168} width={600} height={i === 0 ? 120 : 140} rx={10} fill="none" stroke={M.g3} strokeWidth={4} strokeDasharray="12 10" />)
        : null}
      <g transform={`translate(0 ${-170 * e + bob(0)}) rotate(${-5 * e} 340 94)`}>
        <rect x={40} y={34} width={600} height={120} rx={14} fill={M.white} stroke={M.ink} strokeWidth={5} />
        <foreignObject x={60} y={50} width={560} height={90}>
          <Logo x={0} y={0} w={380} />
        </foreignObject>
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${rows[i]![0]! * e} ${rows[i]![1]! * e + bob(i + 1)}) rotate(${rows[i]![2]! * e} 340 ${260 + i * 168})`}>
          <rect x={40} y={190 + i * 168} width={600} height={140} rx={8} fill={M.white} stroke={M.ink} strokeWidth={5} />
          <text x={74} y={190 + i * 168 + 86} fontFamily={FONT.ui} fontWeight={700} fontSize={48} letterSpacing="-0.02em" fill={M.ink}>
            {[DOMAIN.try, DOMAIN.get, DOMAIN.email][i]}
          </text>
          <circle cx={598} cy={190 + i * 168 + 70} r={20} fill={e > 0.02 ? M.white : M.green} stroke={M.ink} strokeWidth={4} />
          <Flame x={530} y={190 + i * 168 + 96} s={0.42} f={f + i * 7} />
        </g>
      ))}
    </g>
  );
};

const back = (f: number) => {
  const pop = f >= END.logo ? Math.sin(Math.min(1, (f - END.logo) / 12) * Math.PI) * 0.07 : 0;
  const e = 1 - tween(f, END.land - 9, END.land, EASE.in);
  const land = f >= END.land ? tween(f, END.land, END.land + 14) : 0;
  const shrink = tween(f, END.free - 6, END.free + 18, EASE.inOut);
  const free = f >= END.free ? settle(f, END.free) : 0;
  const url = f >= END.url ? settle(f, END.url) : 0;
  const under = tween(f, END.under, END.under + 14, EASE.out);
  const unitS = 0.86 - shrink * 0.26;
  const unitX = 130 + shrink * 90;
  const unitY = 460 + shrink * 510;
  const wave = f >= END.cheer ? settle(f, END.cheer) : 0;
  const payWords = ["Pay", "once", "it", "works."];
  return (
    <Page>
      <div style={abs(72, 214, 600, 140, { transform: `scale(${1 + pop})`, transformOrigin: "0 50%" })}>
        <Logo x={0} y={0} w={560} />
      </div>
      <div style={abs(66, 372, 880, 190, { overflow: "hidden" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 178, lineHeight: "186px", letterSpacing: "-0.055em", color: M.ink, transform: `translateY(${(1 - free) * 105}%)` }}>Start free</div>
      </div>
      <div style={abs(66, 572, 880, 160, { overflow: "hidden" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 142, lineHeight: "150px", letterSpacing: "-0.05em", color: M.blue, transform: `translateY(${(1 - url) * 105}%)` }}>mailinfra.co</div>
      </div>
      <Art>
        <path d="M 74 742 Q 400 724 810 738" fill="none" stroke={M.blue} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - under} />
      </Art>
      <div style={abs(70, 776, 880, 120, { display: "flex", gap: 24, fontFamily: FONT.display, fontWeight: 700, fontSize: 98, lineHeight: "112px", letterSpacing: "-0.045em", color: M.ink })}>
        {payWords.map((wd, i) => {
          const p = f >= END.pay[i]! - 2 ? settle(f, END.pay[i]! - 2) : 0;
          return (
            <span key={wd} style={{ display: "inline-block", opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 40}px)` }}>
              {wd}
            </span>
          );
        })}
      </div>
      <Art>
        <g transform={`translate(${unitX} ${unitY}) scale(${unitS})`}>
          <Unit f={f} e={e} />
        </g>
        {land > 0 && land < 1
          ? [-1, 1].map((d) =>
              [0, 1, 2].map((k) => <circle key={`${d}${k}`} cx={unitX + 340 * unitS + d * (360 + land * 90 + k * 40) * unitS} cy={unitY + 700 * unitS - k * 20 - land * 30} r={(16 - k * 3) * (1 - land) + 4} fill="none" stroke={M.ink} strokeWidth={4} opacity={1 - land} />),
            )
          : null}
        {f >= END.cheer ? <Mascot x={unitX + 820 * unitS + (1 - wave) * 60} y={unitY + 560 * unitS} s={0.9 * unitS + 0.1} pose={f >= END.free + 20 ? POSE.wave! : POSE.cheer!} f={f} flip /> : null}
        {f >= END.land + 6 ? <Tick x={unitX + 690 * unitS} y={unitY - 20} f={f} at={END.land + 6} s={1.3 * unitS + 0.2} /> : null}
      </Art>
      <Sticker x={230 + shrink * 40} y={1120 + shrink * 400} w={660} lines={["Arrives assembled."]} size={78} rot={-4} f={f} at={END.land + 2} />
    </Page>
  );
};

const skipT = (f: number) =>
  keys(
    f,
    [
      [SKIP.lift, 0],
      [SKIP.peek, 0.14],
      [SKIP.drop, 0.12],
      [SKIP.drop + 12, 0],
      [SKIP.again, 0],
      [SKIP.again + 10, 0.1],
      [SKIP.go, 0.12],
      [SKIP.done, 1],
    ],
    EASE.inOut,
  ) + (f > SKIP.peek && f < SKIP.drop ? Math.sin((f - SKIP.peek) * 0.35) * 0.006 : 0);

type Turn = { at: number; dur: number; from: (f: number) => ReactNode; to: (f: number) => ReactNode; t?: (f: number) => number };

const TURNS: Turn[] = [
  { at: WARN.turn, dur: 16, from: cover, to: warn },
  { at: SKIP.lift, dur: SKIP.done - SKIP.lift, from: warn, to: sep, t: skipT },
  { at: REC.turn, dur: 16, from: sep, to: rec },
  { at: WARM.turn, dur: 16, from: rec, to: warmA },
  { at: WARM.slow, dur: WARM.slowDur, from: warmA, to: warmB },
  { at: WARM.bored, dur: 18, from: warmB, to: warmC },
  { at: SEND.turn, dur: 16, from: warmC, to: send },
  { at: RIFFLE.a, dur: RIFFLE.len, from: send, to: back },
];

const leaf = (f: number) => {
  let cur = TURNS[0]!;
  for (const turn of TURNS) {
    if (f >= turn.at) cur = turn;
  }
  if (f < TURNS[0]!.at) return <Leaf t={0} over={cover(f)} under={null} />;
  const t = cur.t ? cur.t(f) : EASE.inOut(Math.min(1, (f - cur.at) / cur.dur));
  if (t >= 0.999) return <Leaf t={1} over={null} under={cur.to(f)} />;
  if (t <= 0.001) return <Leaf t={0} over={cur.from(f)} under={null} />;
  return <Leaf t={t} over={cur.from(f)} under={cur.to(f)} />;
};

const ReplyLayer: React.FC<{ f: number }> = ({ f }) => {
  if (f < REPLY.card || f > REPLY.out + 16) return null;
  const inP = settle(f, REPLY.card);
  const out = tween(f, REPLY.out, REPLY.out + 14, EASE.in);
  return (
    <ReplyCard
      x={80 + (1 - inP) * 1000 - out * 1200}
      y={300 + (1 - inP) * 40}
      rot={-2.5 + (1 - inP) * 8 - out * 6}
      name="Daniel Okafor"
      initials="DO"
      role="Founder, Linden"
      subject="Re: quick question about onboarding"
      body="This worked. Call me?"
    />
  );
};

export const SomeAssembly: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: M.floor }} />;

  const cam = camera(f);
  return (
    <AbsoluteFill style={{ background: M.floor }}>
      <World cam={cam} shake={shake(f)}>
        <Floor />
        <Pencil x={470} y={44} rot={-3} len={560} />
        <HexKey x={700} y={1806} rot={-8} s={0.9} />
        <Booklet rot={ROT}>{leaf(f)}</Booklet>
        <RecPhysical f={f} />
        <ReplyLayer f={f} />
      </World>
      <Vignette strength={0.3} color="30,18,6" />
      <ManualCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
