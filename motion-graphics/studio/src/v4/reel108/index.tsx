import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  AimLine,
  BallDisc,
  BladeTufts,
  Bill,
  bez,
  bezRange,
  type Blob,
  Commentary,
  CornerChip,
  Course,
  Fan,
  type FanPose,
  G,
  Golfer,
  Headcover,
  HeroBall,
  Leaderboard,
  type Lens,
  lensAt,
  LiveBug,
  LowerThird,
  MOOD,
  type Mood,
  project,
  PutterHead,
  ReplayWipe,
  ReplyCard,
  Slab,
  Splash,
  Tag,
  TeleCircle,
  TeleLine,
  Tracer,
  v3,
  WarmMeter,
} from "../kits/golf-broadcast-pro";
import { EASE, FONT, Grain, P, settle, tween, Vignette, Wordmark } from "../kits/premium";
import { CAPTIONS, CROWD, DOMAIN, DURATION, EQUIP, HOOK, INVOICE, NEWDOMAIN, OFFER, POSTURE, READ, REPLAY, REPLY, ROLL, SLOWMO, SPAM } from "./timing";

const FRONT_GREEN: Blob = { cx: 0, cz: 2, rx: 12, rz: 10, seed: 0.7 };
const FRONT_GALLERY = { z: 17, x0: -16, x1: 16, rows: 3, seed: "fg" };

const HOLE_GREEN: Blob = { cx: 0.4, cz: 6.5, rx: 3.6, rz: 5.2, seed: 1.3 };
const POND: Blob = { cx: -5.6, cz: 8.4, rx: 2.4, rz: 3.0, seed: 2.1 };
const CUP_A = { x: 0.8, z: 9 };
const SPAM_PATH = [v3(0, 0, 2), v3(0.6, 0, 5.6), v3(-1.9, 0, 8.0), v3(-4.6, 0, 8.3)];
const INVOICE_PATHS = [
  [v3(0.6, 0, -0.6), v3(0.4, 0, 4.4), v3(-1.8, 0, 7.4), v3(-4.3, 0, 7.6)],
  [v3(1.4, 0, -0.4), v3(0.8, 0, 5.8), v3(-2.2, 0, 9.0), v3(-4.9, 0, 9.0)],
  [v3(0.0, 0, -0.8), v3(-0.4, 0, 4.0), v3(-2.0, 0, 8.0), v3(-4.7, 0, 8.2)],
];

const LANE_GREEN: Blob = { cx: 0.3, cz: 6.2, rx: 4.2, rz: 5.6, seed: 3.4 };
const LANE_BUNKER: Blob = { cx: 5.4, cz: 9.2, rx: 1.7, rz: 1.3, seed: 0.4 };
const CUP_B = { x: 0.5, z: 9.6 };
const ROLL_PATH = [v3(0, 0, 2), v3(1.15, 0, 5.0), v3(1.0, 0, 8.2), v3(0.5, 0, 9.6)];

const BALL_R = 0.12;

const shake = (f: number, hits: { at: number; amp: number }[]) => {
  let x = 0;
  let y = 0;
  hits.forEach(({ at, amp }) => {
    const k = f - at;
    if (k < 0 || k > 20) return;
    const a = amp * Math.exp(-k / 4);
    x += a * Math.sin(k * 2.3 + 0.6);
    y += a * Math.cos(k * 2.9);
  });
  return `translate(${x}px, ${y}px)`;
};

const Flash: React.FC<{ f: number; at: number; color?: string; len?: number; max?: number }> = ({ f, at, color = "#FFF6DA", len = 6, max = 0.6 }) => {
  if (f < at || f >= at + len) return null;
  return <AbsoluteFill style={{ background: color, opacity: max * (1 - (f - at) / len) }} />;
};

const Overlay: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);

const ballOnGolfer = (lens: Lens, bx: number) => {
  const p = project(lens, v3(0, 0, 0))!;
  const k = p.s / 100;
  return { x: p.x + (13 + bx + 4.4) * k - 4.4 * k, y: p.y + (13 - 4.4) * k, k };
};

const FrontShot: React.FC<{ f: number; lens: Lens; swing: number; bx: number; mood?: Mood; id: string; spin?: number }> = ({ f, lens, swing, bx, mood = MOOD.gold, id, spin = 0 }) => {
  const p = project(lens, v3(0, 0, 0));
  return (
    <Course lens={lens} f={f} id={id} mood={mood} green={FRONT_GREEN} gallery={FRONT_GALLERY}>
      <Bill p={p}>
        <Golfer swing={swing} ball={{ x: bx, spin }} />
      </Bill>
    </Course>
  );
};

const Paddle: React.FC<{ f: number; drop: number }> = ({ f, drop }) => {
  const y = drop * 1300;
  const sway = Math.sin(f * 0.05) * 1.2;
  return (
    <g transform={`translate(0 ${y + 110}) rotate(${sway} 960 1300)`}>
      <rect x={772} y={640} width={30} height={1400} rx={12} fill="#B8935A" transform="rotate(4 787 640)" />
      <rect x={774} y={640} width={9} height={1400} rx={4} fill="#E3C48C" transform="rotate(4 787 640)" />
      <g transform="rotate(-4 780 500)">
        <rect x={548} y={332} width={480} height={330} rx={42} fill="rgba(0,0,0,0.3)" transform="translate(16 22)" />
        <rect x={548} y={332} width={480} height={330} rx={42} fill={G.pine} />
        <rect x={566} y={350} width={444} height={294} rx={30} fill={G.cream} />
        <text x={788} y={480} fontFamily={FONT.display} fontWeight={820} fontSize={124} fill={G.pine} textAnchor="middle" letterSpacing="-0.04em">
          QUIET
        </text>
        <text x={788} y={604} fontFamily={FONT.display} fontWeight={820} fontSize={124} fill={G.pine} textAnchor="middle" letterSpacing="-0.04em">
          PLEASE
        </text>
        <path d="M 566 380 Q 566 350 596 350 L 700 350" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.7} />
      </g>
    </g>
  );
};

const Hook: React.FC<{ f: number }> = ({ f }) => {
  const lens = lensAt(f, [
    { at: 0, x: 0.55, y: 0.34, z: -8.6, yaw: 0, pitch: 0.0, F: 3000 },
    { at: HOOK.push, x: 0.5, y: 0.34, z: -8.3 },
    { at: HOOK.push + 66, x: -0.18, y: 0.3, z: -6.3 },
  ]);
  const b = ballOnGolfer(lens, 0);
  const drop = tween(f, HOOK.push - 6, HOOK.push + 22, EASE.in);
  return (
    <>
      <FrontShot f={f} lens={lens} swing={Math.sin(f * 0.04) * 0.006} bx={0} id="hook" />
      <Overlay>
        <Tag f={f} at={HOOK.tag} x={b.x} y={b.y} dx={90} dy={-210} text="COLD EMAIL" color={G.pine} size={54} />
        {drop < 1 ? <Paddle f={f} drop={drop} /> : null}
      </Overlay>
    </>
  );
};

const lowLens = (f: number, at: number, mood: "gold" | "amber" = "gold"): Lens => {
  const k = tween(f, at, at + 90, EASE.inOut);
  return { x: 0.1 - k * 0.05, y: 0.24, z: -2.4 + k * 0.15, yaw: 0, pitch: mood === "gold" ? 0.07 : 0.06, F: 1300 };
};

const MacroBackdrop: React.FC<{ f: number; at: number; id: string; mood?: Mood }> = ({ f, at, id, mood = MOOD.gold }) => (
  <Course lens={lowLens(f, at)} f={f} id={id} mood={mood} green={{ cx: 0, cz: 6, rx: 9, rz: 12, seed: 1.1 }} gallery={{ z: 17, x0: -12, x1: 12, rows: 2, seed: "mg" }} />
);

const Foreground: React.FC<{ f: number; y: number }> = ({ f, y }) => (
  <g>
    <defs>
      <linearGradient id="fg-grad" x1="0" y1={y} x2="0" y2={1920} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#4E7A25" />
        <stop offset="0.35" stopColor="#3A5E1A" />
        <stop offset="1" stopColor="#1F340C" />
      </linearGradient>
    </defs>
    <BladeTufts y={y} seed="fg1" h={100} f={f} />
    <rect x={0} y={y + 14} width={1080} height={1920 - y} fill="url(#fg-grad)" />
    {Array.from({ length: 6 }, (_, i) => (
      <BladeTufts key={i} y={y + 140 + i * 120} seed={`fg${i + 2}`} h={110 + i * 20} color={i % 2 ? "#2C4512" : "#36561A"} f={f} />
    ))}
  </g>
);

const Read: React.FC<{ f: number }> = ({ f }) => {
  const push = tween(f, READ.cut, POSTURE.cut + 10, EASE.inOut);
  const s = 1 + push * 0.06;
  return (
    <>
      <MacroBackdrop f={f} at={READ.cut} id="read" />
      <Overlay>
        <g transform={`translate(540 860) scale(${s}) translate(-540 -860)`}>
          <ellipse cx={600} cy={1180} rx={330} ry={46} fill="rgba(14,24,6,0.45)" />
          <g transform="translate(540 860)">
            <HeroBall r={310} spin={f * 0.004} lines={["quick question", "about onboarding"]} />
          </g>
          <Foreground f={f} y={1190} />
        </g>
      </Overlay>
      <LowerThird f={f} at={READ.lower} title="LOVELY SUBJECT LINE" sub="Clear, short, no tricks" color={G.gold} y={1250} />
    </>
  );
};

const Posture: React.FC<{ f: number }> = ({ f }) => {
  const lens = lensAt(f, [
    { at: POSTURE.cut, x: -0.22, y: 0.3, z: -6.4, yaw: 0, pitch: 0, F: 3000 },
    { at: POSTURE.cut + 60, x: -0.24, y: 0.3, z: -6.1 },
  ]);
  const p = project(lens, v3(0, 0, 0))!;
  const k = p.s / 100;
  const at = (x: number, y: number) => ({ x: p.x + x * k, y: p.y + y * k });
  const L = at(-23, -134);
  const R = at(23, -134);
  const H = at(0, -88);
  const eye = at(0, -146);
  const ball = at(13, 9);
  const tri = `M ${L.x} ${L.y} L ${R.x} ${R.y} L ${H.x} ${H.y} Z`;
  const triLen = Math.hypot(R.x - L.x, R.y - L.y) + Math.hypot(H.x - R.x, H.y - R.y) + Math.hypot(L.x - H.x, L.y - H.y);
  return (
    <>
      <FrontShot f={f} lens={lens} swing={Math.sin(f * 0.04) * 0.006} bx={0} id="posture" />
      <Overlay>
        <TeleLine f={f} at={POSTURE.tri - 4} d={tri} len={triLen} dur={14} width={10} />
        <TeleLine f={f} at={POSTURE.tri + 8} d={`M ${eye.x} ${eye.y} L ${ball.x} ${ball.y}`} len={Math.hypot(ball.x - eye.x, ball.y - eye.y)} dur={12} dash width={8} />
        {f >= POSTURE.tri + 18 ? <circle cx={ball.x} cy={ball.y} r={34} fill="none" stroke={G.gold} strokeWidth={8} opacity={tween(f, POSTURE.tri + 18, POSTURE.tri + 24)} /> : null}
      </Overlay>
      <LowerThird f={f} at={POSTURE.lower} title="BEAUTIFUL POSTURE" sub="Eyes right over the ball" color={G.gold} y={1250} />
    </>
  );
};

const strokeDx = (f: number, back: number, hit: number, depth = 330) => {
  if (f < back) return 0;
  if (f < hit - 7) return -depth * tween(f, back, hit - 7, EASE.inOut);
  if (f < hit) return -depth + (depth + 20) * tween(f, hit - 7, hit, EASE.in);
  return 20 + 190 * tween(f, hit, hit + 12, EASE.out);
};

const practiceDx = (f: number, at: number) => {
  if (f < at) return -90;
  const k = (f - at) / 22;
  const amp = 70 * Math.min(1, k * 2);
  return -90 + Math.sin(k * Math.PI * 2) * amp;
};

const PutterMacro: React.FC<{ f: number; at: number; label: string; tone: "steel" | "brass"; labelColor: string; dx: number; ballOut: number; id: string; mood?: Mood }> = ({ f, at, label, tone, labelColor, dx, ballOut, id, mood = MOOD.gold }) => {
  const hx = 440 + dx;
  const hy = 980;
  const bx = 905 + ballOut * 900;
  return (
    <>
      <Course lens={lowLens(f, at)} f={f} id={id} mood={mood} green={{ cx: 0, cz: 6, rx: 9, rz: 12, seed: 1.1 }} gallery={{ z: 17, x0: -12, x1: 12, rows: 2, seed: "mg" }} />
      <Overlay>
        <ellipse cx={bx + 50} cy={hy + 112} rx={160} ry={26} fill="rgba(14,24,6,0.42)" opacity={1 - ballOut} />
        <g transform={`translate(${bx} ${hy - 10})`}>
          <HeroBall r={125} spin={ballOut * 9 + f * 0.002} />
        </g>
        <line x1={hx - 292} y1={hy - 20} x2={hx - 640 + dx * 0.15} y2={-60} stroke="#AEB4BC" strokeWidth={28} strokeLinecap="round" />
        <line x1={hx - 298} y1={hy - 24} x2={hx - 646 + dx * 0.15} y2={-60} stroke="#E8ECF0" strokeWidth={7} strokeLinecap="round" />
        <g transform={`translate(${hx} ${hy})`}>
          <PutterHead label={label} tone={tone} labelColor={labelColor} w={640} />
        </g>
        <path d={`M ${hx - 312} ${hy + 4} L ${hx - 284} ${hy - 44} L ${hx - 262} ${hy - 30} L ${hx - 284} ${hy + 14} Z`} fill="#4A5058" />
        <Foreground f={f} y={1150} />
      </Overlay>
    </>
  );
};

const Domain: React.FC<{ f: number }> = ({ f }) => {
  const dx = strokeDx(f, DOMAIN.back, DOMAIN.hit);
  const out = tween(f, DOMAIN.hit, DOMAIN.hit + 9, (t) => t);
  return (
    <>
      <PutterMacro f={f} at={DOMAIN.cut} label="willowrig.co" tone="steel" labelColor="#8E1F18" dx={dx} ballOut={out} id="dom" />
      <Overlay>
        <TeleCircle f={f} at={DOMAIN.ring} x={402 + dx} y={980} rx={280} ry={110} color={G.red} dur={12} outAt={DOMAIN.back - 2} />
      </Overlay>
      <Slab f={f} at={DOMAIN.slab} lines={["MAIN", "DOMAIN"]} color={G.red} y={430} size={150} />
    </>
  );
};

const CROWD_LENS: Lens = { x: 0.1, y: 1.42, z: -2.2, yaw: 0, pitch: -0.01, F: 2500 };
const FRONT_ROW: FanPose[] = ["cover", "mouth", "peek", "head", "cover", "mouth", "head", "peek"];
const BACK_ROW: FanPose[] = ["head", "cover", "mouth", "watch", "peek", "cover"];

const Crowd: React.FC<{ f: number }> = ({ f }) => {
  const k = tween(f, CROWD.cut, CROWD.cut + 70, EASE.inOut);
  const lens = { ...CROWD_LENS, x: CROWD_LENS.x - k * 0.25, z: CROWD_LENS.z + k * 0.2 };
  return (
    <Course
      lens={lens}
      f={f}
      id="crowd"
      green={{ cx: 0, cz: -3, rx: 10, rz: 5, seed: 0.3 }}
      gallery={{
        z: 3.6,
        x0: -6,
        x1: 6,
        rows: 3,
        seed: "cr",
        pose: (i) => {
          const row = Math.floor(i / 100);
          const n = i % 100;
          const list = row === 0 ? FRONT_ROW : BACK_ROW;
          const pose = list[(n + row * 2) % list.length]!;
          const start = CROWD.cover + (n % 5) * 3 + row * 4;
          return { pose, mix: tween(f, start, start + 9, EASE.out) };
        },
      }}
    />
  );
};

const holeLens = (f: number): Lens =>
  lensAt(f, [
    { at: SPAM.cut, x: -0.5, y: 4.0, z: -0.1, yaw: -0.18, pitch: 0.62, F: 1100 },
    { at: SPAM.splash, x: -0.9, y: 3.8, z: 0.4, yaw: -0.24 },
    { at: SPAM.splash + 18 },
    { at: INVOICE.plops[1] + 6, x: -2.2, y: 3.1, z: 2.9, yaw: -0.36, pitch: 0.66 },
  ]);

const pathU = (f: number, start: number, end: number, u0 = 0, ease = (t: number) => t) => u0 + (1 - u0) * ease(Math.max(0, Math.min(1, (f - start) / (end - start))));

const Water: React.FC<{ f: number }> = ({ f }) => {
  const lens = holeLens(f);
  const u = pathU(f, SPAM.cut, SPAM.splash, 0.5, (t) => t * (0.7 + 0.3 * t));
  const inWater = f >= SPAM.splash;
  const ball = bez(SPAM_PATH, u);
  const bp = project(lens, v3(ball.x, BALL_R, ball.z));
  const end = SPAM_PATH[3]!;
  const pondP = project(lens, v3(POND.cx - 0.3, 0, POND.cz + 0.6));
  const flag = project(lens, v3(CUP_A.x, 1.5, CUP_A.z));
  const balls = INVOICE_PATHS.map((path, i) => {
    const plop = INVOICE.plops[i]!;
    const start = plop - 26;
    if (f < start) return null;
    const uu = pathU(f, start, plop, 0, (t) => t * (0.6 + 0.4 * t));
    const pt = bez(path, uu);
    return { i, plop, start, pt, p: project(lens, v3(pt.x, BALL_R, pt.z)), sunk: f >= plop, path, uu };
  });
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: shake(f, [{ at: SPAM.splash, amp: 7 }]) }}>
        <Course
          lens={lens}
          f={f}
          id="water"
          green={HOLE_GREEN}
          pond={POND}
          cup={{ ...CUP_A, flagText: "INBOX" }}
          gallery={{ z: 14, x0: -12, x1: 10, rows: 2, seed: "wg", pose: (i) => ({ pose: (["head", "cover", "mouth"] as FanPose[])[i % 3]!, mix: tween(f, SPAM.splash + (i % 7) * 2, SPAM.splash + 12 + (i % 7) * 2) }) }}
          stakes={[v3(-3.3, 0, 6.2), v3(-3.0, 0, 8.4), v3(-3.4, 0, 10.6), v3(-5.2, 0, 11.6), v3(-7.6, 0, 10.8)]}
          under={
            <>
              <AimLine lens={lens} pts={bezRange([v3(0, 0, 2), v3(0.5, 0, 5), v3(0.8, 0, 9)], 0, 1, 30)} f={f} at={SPAM.cut - 30} color="#FFFFFF" />
              <Tracer lens={lens} pts={bezRange(SPAM_PATH, 0, u, 50).map((p) => v3(p.x, 0.02, p.z))} color={G.red} />
              {balls.map((b) =>
                b ? <Tracer key={b.i} lens={lens} pts={bezRange(b.path, 0, b.uu, 30).map((p) => v3(p.x, 0.02, p.z))} color="#E8705F" width={0.6} glow={false} /> : null,
              )}
            </>
          }
        >
          {!inWater && bp ? (
            <g transform={`translate(${bp.x} ${bp.y})`}>
              <ellipse cx={bp.s * 0.12} cy={bp.s * 0.11} rx={bp.s * 0.16} ry={bp.s * 0.05} fill="rgba(10,20,4,0.4)" />
              <BallDisc r={bp.s * BALL_R} spin={u * 30} glow />
            </g>
          ) : null}
          {balls.map((b) =>
            b && !b.sunk && b.p ? (
              <g key={b.i} transform={`translate(${b.p.x} ${b.p.y})`}>
                <ellipse cx={b.p.s * 0.12} cy={b.p.s * 0.11} rx={b.p.s * 0.16} ry={b.p.s * 0.05} fill="rgba(10,20,4,0.4)" />
                <BallDisc r={b.p.s * BALL_R} spin={b.uu * 30} />
              </g>
            ) : null,
          )}
          <Splash lens={lens} at={SPAM.splash} f={f} p={end} big={1.3} />
          {balls.map((b) => (b ? <Splash key={b.i} lens={lens} at={b.plop} f={f} p={b.path[3]!} /> : null))}
          {pondP ? <Tag f={f} at={SPAM.cut + 4} x={pondP.x} y={pondP.y} dx={pondP.x < 300 ? 40 : -40} dy={-230} text="SPAM" color={G.red} size={60} icon="none" /> : null}
          {flag ? <Tag f={f} at={SPAM.cut + 8} x={flag.x} y={flag.y} dx={70} dy={-50} text="INBOX" color={G.go} size={46} icon="flag" outAt={INVOICE.cut} /> : null}
          {bp && !inWater ? <Tag f={f} at={SPAM.cut} x={bp.x} y={bp.y} dx={70} dy={-170} text="COLD EMAIL" color={G.pine} size={46} outAt={SPAM.splash - 2} /> : null}
          {balls.map((b) => (b && !b.sunk && b.p ? <Tag key={b.i} f={f} at={b.start + 2} x={b.p.x} y={b.p.y} dx={b.p.x > 560 ? -60 : 60} dy={-120} text="INVOICE" color={G.red} size={42} outAt={b.plop - 2} /> : null))}
        </Course>
      </div>
      <Flash f={f} at={SPAM.splash} color="#FFFFFF" max={0.35} len={5} />
      <Slab f={f} at={SPAM.splash} lines={["IN THE SPAM"]} color={G.red} y={1000} size={140} outAt={SPAM.slabOut} />
      <LowerThird f={f} at={INVOICE.lower} title="willowrig.co" sub="The invoices went in too" color={G.red} y={900} />
    </>
  );
};

const chaseLens = (u: number): Lens => {
  const ball = bez(ROLL_PATH, u);
  const target = ball.z - 2.2;
  const z = target < 6.2 ? target : 6.2 + 0.6 * (1 - Math.exp(-(target - 6.2) / 0.6));
  return { x: ball.x * 0.7 + CUP_B.x * 0.3, y: 0.75, z, yaw: 0, pitch: 0.2, F: 1300 };
};

const laneLens = (f: number): Lens =>
  lensAt(f, [
    { at: REPLAY.at, x: 0.05, y: 4.6, z: -2.2, yaw: 0.02, pitch: 0.74, F: 1250 },
    { at: REPLAY.at + 72, ...chaseLens(0) },
  ]);

const rollU = (f: number) => pathU(f, ROLL.cut, ROLL.lip, 0, (t) => 1 - Math.pow(1 - t, 1.4));

const rollLens = (f: number): Lens => chaseLens(rollU(f));

const LaneCourse: React.FC<{ f: number; lens: Lens; id: string; cheer: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ f, lens, id, cheer, children, under }) => (
  <Course
    lens={lens}
    f={f}
    id={id}
    mood={MOOD.amber}
    green={LANE_GREEN}
    bunker={LANE_BUNKER}
    cup={{ ...CUP_B, flagText: "INBOX" }}
    gallery={{ z: 14.2, x0: -10, x1: 10, rows: 3, seed: "lg", pose: (i) => ({ pose: cheer > 0 ? ((i % 4 === 1 ? "clap" : "cheer") as FanPose) : "watch", mix: cheer > 0 ? Math.min(1, cheer * 1.2 - (i % 5) * 0.06) : 0 }) }}
    under={under}
  >
    {children}
  </Course>
);

const Lane: React.FC<{ f: number }> = ({ f }) => {
  const lens = laneLens(f);
  const bp = project(lens, v3(0, BALL_R, 2));
  const flag = project(lens, v3(CUP_B.x, 0.9, CUP_B.z));
  return (
    <LaneCourse f={f} lens={lens} id="lane" cheer={0} under={<AimLine lens={lens} pts={bezRange(ROLL_PATH, 0, 1, 40)} f={f} at={REPLAY.aim} color={G.gold} dur={24} />}>
      {bp ? (
        <g transform={`translate(${bp.x} ${bp.y})`}>
          <ellipse cx={bp.s * 0.12} cy={bp.s * 0.11} rx={bp.s * 0.16} ry={bp.s * 0.05} fill="rgba(10,20,4,0.4)" />
          <BallDisc r={bp.s * BALL_R} glow />
        </g>
      ) : null}
      {bp ? <Tag f={f} at={REPLAY.at + 10} x={bp.x} y={bp.y} dx={80} dy={-190} text="COLD EMAIL" color={G.pine} size={50} /> : null}
      {flag ? <Tag f={f} at={REPLAY.at + 18} x={flag.x} y={flag.y} dx={70} dy={-20} text="INBOX" color={G.go} size={50} icon="flag" /> : null}
    </LaneCourse>
  );
};

const NewDomain: React.FC<{ f: number }> = ({ f }) => {
  const dx = practiceDx(f, NEWDOMAIN.practice);
  return (
    <>
      <PutterMacro f={f} at={NEWDOMAIN.cut} label="trywillowrig.com" tone="brass" labelColor="#0E4B2C" dx={dx} ballOut={0} id="nd" mood={MOOD.amber} />
      <Overlay>
        <TeleCircle f={f} at={NEWDOMAIN.ring} x={402 + dx} y={980} rx={290} ry={110} color={G.go} dur={12} outAt={NEWDOMAIN.practice - 4} />
      </Overlay>
      <Slab f={f} at={NEWDOMAIN.cut + 3} lines={["DIFFERENT", "DOMAIN"]} color={G.go} y={430} size={130} outAt={NEWDOMAIN.warm - 4} />
      <WarmMeter f={f} at={NEWDOMAIN.warm + 2} y={430} />
    </>
  );
};

const SlowMo: React.FC<{ f: number }> = ({ f }) => {
  const lens = lensAt(f, [
    { at: SLOWMO.cut, x: -0.2, y: 0.3, z: -6.5, yaw: 0, pitch: 0, F: 3000 },
    { at: ROLL.cut, x: -0.1, y: 0.3, z: -6.2 },
  ]);
  const back = SLOWMO.back;
  const hit = SLOWMO.hit;
  const swing =
    f < back ? 0 : f < hit - 10 ? -0.24 * tween(f, back, hit - 10, EASE.inOut) : f < hit ? -0.24 + 0.26 * tween(f, hit - 10, hit, EASE.in) : 0.02 + 0.2 * tween(f, hit, hit + 24, EASE.out);
  const bx = f < hit ? 0 : (f - hit) * 4.2;
  const b = ballOnGolfer(lens, bx);
  return (
    <>
      <FrontShot f={f} lens={lens} swing={swing} bx={bx} spin={bx * 0.2} mood={MOOD.amber} id="slow" />
      <Overlay>
        <Tag f={f} at={SLOWMO.cut + 4} x={b.x} y={b.y} dx={80} dy={-200} text="COLD EMAIL" color={G.pine} size={50} />
      </Overlay>
    </>
  );
};

const Roll: React.FC<{ f: number }> = ({ f }) => {
  const lens = rollLens(Math.min(f, REPLY.cut - 1));
  const u = rollU(f);
  const dropped = f >= ROLL.drop;
  const sink = tween(f, ROLL.lip, ROLL.drop, EASE.in);
  const ball = bez(ROLL_PATH, u);
  const bp = project(lens, v3(ball.x, BALL_R - sink * 0.2, ball.z));
  const flag = project(lens, v3(CUP_B.x, 0.9, CUP_B.z));
  const cheer = tween(f, ROLL.drop, ROLL.drop + 10);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: shake(f, [{ at: ROLL.drop, amp: 6 }]) }}>
        <LaneCourse f={f} lens={lens} id="roll" cheer={cheer} under={<Tracer lens={lens} pts={bezRange(ROLL_PATH, 0, u, 60).map((p) => v3(p.x, 0.02, p.z))} color={G.gold} />}>
          {!dropped && bp ? (
            <g transform={`translate(${bp.x} ${bp.y})`} opacity={1 - sink * 0.6}>
              <ellipse cx={bp.s * 0.12} cy={bp.s * 0.11} rx={bp.s * 0.16} ry={bp.s * 0.05} fill="rgba(10,20,4,0.4)" opacity={1 - sink} />
              <BallDisc r={bp.s * BALL_R} spin={u * 40} glow />
            </g>
          ) : null}
          {bp && !dropped ? <Tag f={f} at={ROLL.cut} x={bp.x} y={bp.y} dx={-90} dy={-60} text="COLD EMAIL" color={G.pine} size={50} outAt={ROLL.lip} /> : null}
          {flag ? <Tag f={f} at={ROLL.cut + 4} x={flag.x} y={flag.y} dx={70} dy={-20} text="INBOX" color={G.go} size={dropped ? 58 : 50} icon="flag" /> : null}
        </LaneCourse>
      </div>
      <Flash f={f} at={ROLL.drop} max={0.4} len={6} />
      <Slab f={f} at={ROLL.drop} lines={["INBOX"]} color={G.go} y={1030} size={200} rot={-2} outAt={REPLY.cut - 2} />
    </>
  );
};

const Reply: React.FC<{ f: number }> = ({ f }) => {
  const lens = rollLens(REPLY.cut - 1);
  return (
    <>
      <LaneCourse f={f} lens={lens} id="reply" cheer={1} />
      <ReplyCard f={f} at={REPLY.card} msgAt={REPLY.msg - 4} name="Priya Nair" role="Head of Sales, Kestrel" initials="PN" message="We're in. When can we start?" subject="Re: onboarding" y={420} />
    </>
  );
};

const BAG_COVERS = [
  { text: "trywillowrig.com", x: 250, color: "#2F4A6B", pom: G.cream, tilt: -9 },
  { text: "getwillowrig.io", x: 540, color: "#B5523B", pom: G.gold, tilt: 0 },
  { text: "willowrig.email", x: 830, color: "#3E6B4F", pom: G.cream, tilt: 9 },
];

const Equip: React.FC<{ f: number }> = ({ f }) => {
  const push = tween(f, EQUIP.cut, OFFER.cut, EASE.inOut);
  const lens: Lens = { x: -0.2 + push * 0.1, y: 1.1, z: -3.2, yaw: 0.05, pitch: 0.04, F: 1500 };
  const rows = ["Sending domains", "Warm-up on", "Safe daily pace"];
  const tagY = [742, 816, 890];
  return (
    <>
      <Course lens={lens} f={f} id="equip" mood={MOOD.amber} green={{ cx: 1, cz: 6, rx: 8, rz: 9, seed: 2.2 }} gallery={{ z: 16, x0: -10, x1: 10, rows: 2, seed: "eg", pose: (i) => ({ pose: i % 3 === 0 ? "clap" : "watch", mix: 1 }) }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + push * 0.035})`, transformOrigin: "540px 1000px" }}>
        <Overlay>
          <defs>
            <linearGradient id="bag-leather" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FBF5E6" />
              <stop offset="0.55" stopColor="#EDE2C8" />
              <stop offset="1" stopColor="#C9BA96" />
            </linearGradient>
          </defs>
          {BAG_COVERS.map((c, i) => (
            <g key={i} transform={`translate(${c.x} 690) scale(1.42)`}>
              <Headcover color={c.color} band={G.cream} pom={c.pom} tilt={c.tilt} f={f} seed={i} />
            </g>
          ))}
          <path d="M 60 680 Q 540 740 1020 680 L 1000 1940 L 80 1940 Z" fill="url(#bag-leather)" />
          <path d="M 60 680 Q 540 740 1020 680 L 1018 730 Q 540 790 62 730 Z" fill={G.pine} />
          <path d="M 60 680 Q 540 620 1020 680" stroke={G.gold} strokeWidth={10} fill="none" />
          <path d="M 62 730 Q 540 790 1018 730" stroke={G.gold} strokeWidth={6} fill="none" />
          <path d="M 120 760 L 130 1940" stroke="#D9CCB0" strokeWidth={12} />
          <path d="M 940 760 L 930 1940" stroke="rgba(0,0,0,0.1)" strokeWidth={120} />
          {BAG_COVERS.map((c, i) => {
            const at = EQUIP.cut + 2 + i * 4;
            const p = settle(f, at);
            const y = tagY[i]! + (1 - Math.min(1, p)) * 30;
            const x0 = 170;
            const sway = Math.sin(f * 0.08 + i) * 1.2;
            return (
              <g key={`t${i}`} opacity={Math.min(1, p * 1.5)} transform={`rotate(${sway} ${x0 + 500} ${y})`}>
                <path d={`M ${c.x} 700 Q ${c.x + 30} ${(700 + y) / 2} ${x0 + 520} ${y + 32}`} stroke="#F4EEDD" strokeWidth={5} fill="none" />
                <rect x={x0 + 6} y={y + 8} width={540} height={64} rx={16} fill="rgba(0,0,0,0.28)" />
                <rect x={x0} y={y} width={540} height={64} rx={16} fill={G.cream} stroke={c.color} strokeWidth={4} />
                <rect x={x0} y={y} width={22} height={64} rx={8} fill={c.color} />
                <circle cx={x0 + 515} cy={y + 32} r={9} fill="#BDB396" />
                <text x={x0 + 44} y={y + 46} fontFamily={FONT.ui} fontWeight={760} fontSize={42} fill={G.pine} letterSpacing="-0.02em">
                  {c.text}
                </text>
              </g>
            );
          })}
        </Overlay>
        <div style={{ position: "absolute", left: 90, top: 975, width: 900, background: G.pine, borderRadius: 30, padding: "24px 36px 22px", boxShadow: "18px 28px 54px rgba(0,0,0,0.45)", border: `5px solid ${G.gold}`, transform: `translateY(${(1 - Math.min(1, settle(f, EQUIP.lower - 6))) * 60}px)` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, color: G.gold, letterSpacing: "0.06em" }}>EQUIPMENT BY</div>
            <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 340, display: "block" }} />
          </div>
          <div style={{ marginTop: 10 }}>
            {rows.map((r, i) => {
              const at = EQUIP.cut + 12 + i * 6;
              const on = f >= at;
              const p = on ? settle(f, at) : 0;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, height: 62, borderTop: `2px solid ${G.pineLine}` }}>
                  <div style={{ width: 46, height: 46, borderRadius: 23, background: on ? G.go : "rgba(248,242,226,0.16)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? Math.min(1.12, p) : 1})` }}>
                    <svg width={28} height={28} viewBox="0 0 24 24">
                      <path d="M4 12.5 L10 18 L20 6" stroke={G.white} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={on ? 1 : 0} />
                    </svg>
                  </div>
                  <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: G.cream }}>{r}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

const CHEER_ROW = [
  { x: 90, s: 3.5, pose: "cheer" as FanPose, shirt: "#2F4A6B", skin: "#E6B48A", hat: "cap" as const },
  { x: 300, s: 3.8, pose: "clap" as FanPose, shirt: "#B5523B", skin: "#9C6845", hat: "none" as const },
  { x: 540, s: 3.6, pose: "cheer" as FanPose, shirt: "#E9E1CF", skin: "#F0C8A2", hat: "bucket" as const },
  { x: 770, s: 3.9, pose: "clap" as FanPose, shirt: "#3E6B4F", skin: "#C98E62", hat: "visor" as const },
  { x: 990, s: 3.5, pose: "cheer" as FanPose, shirt: "#7F5E95", skin: "#6E4A33", hat: "cap" as const },
];

const Offer: React.FC<{ f: number }> = ({ f }) => {
  const k = tween(f, OFFER.cut, DURATION, EASE.inOut);
  const lens: Lens = { x: 0.2 - k * 0.15, y: 1.8, z: -4, yaw: 0, pitch: -0.08, F: 1300 };
  const cheer = tween(f, OFFER.plates[3]! + 4, OFFER.plates[3]! + 14);
  return (
    <>
      <Course lens={lens} f={f} id="offer" mood={MOOD.amber} green={{ cx: 0, cz: 3, rx: 9, rz: 6, seed: 0.9 }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1.0 + k * 0.025})`, transformOrigin: "540px 860px" }}>
        <Leaderboard
          f={f}
          title="THE INBOX OPEN"
          y={392}
          rowH={176}
          plates={[
            { at: OFFER.plates[0]!, text: "START FREE", size: 118 },
            { at: OFFER.plates[1]!, text: "mailinfra.co", color: P.brand, size: 112 },
            { at: OFFER.plates[2]!, text: "PAY ONCE", size: 118 },
            { at: OFFER.plates[3]!, text: "IT WORKS.", color: G.go, size: 118 },
          ]}
          marks={["gold", "go", "gold", "go"]}
        />
      </div>
      <Overlay>
        {CHEER_ROW.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${2100 + (i % 2) * 40}) scale(${c.s})`}>
            <Fan f={f} seed={`of${i}`} pose={c.pose} mix={0.25 + cheer * 0.75} shirt={c.shirt} skin={c.skin} hat={c.hat} hatColor="#E9E1CF" />
          </g>
        ))}
      </Overlay>
      <Wordmark f={f} at={OFFER.cut} x={786} y={300} width={234} variant="white" />
    </>
  );
};

export const QuietPlease: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: G.pine }} />;

  let scene: React.ReactNode;
  if (f < READ.cut) scene = <Hook f={f} />;
  else if (f < POSTURE.cut) scene = <Read f={f} />;
  else if (f < DOMAIN.cut) scene = <Posture f={f} />;
  else if (f < CROWD.cut) scene = <Domain f={f} />;
  else if (f < SPAM.cut) scene = <Crowd f={f} />;
  else if (f < REPLAY.at) scene = <Water f={f} />;
  else if (f < NEWDOMAIN.cut) scene = <Lane f={f} />;
  else if (f < SLOWMO.cut) scene = <NewDomain f={f} />;
  else if (f < ROLL.cut) scene = <SlowMo f={f} />;
  else if (f < REPLY.cut) scene = <Roll f={f} />;
  else if (f < EQUIP.cut) scene = <Reply f={f} />;
  else if (f < OFFER.cut) scene = <Equip f={f} />;
  else scene = <Offer f={f} />;

  const replay = f >= REPLAY.at && f < ROLL.drop;
  const marks = [
    { at: SPAM.splash, kind: "spam" as const },
    ...INVOICE.plops.map((at) => ({ at, kind: "spam" as const })),
    { at: ROLL.drop, kind: "inbox" as const },
  ];
  const showBug = !(f >= REPLAY.at - 8 && f < REPLAY.at + 8) && f < OFFER.cut;
  const capY = (f >= DOMAIN.cut && f < CROWD.cut) || (f >= NEWDOMAIN.cut && f < SLOWMO.cut) ? 790 : 1190;

  return (
    <AbsoluteFill style={{ background: G.pine, overflow: "hidden" }}>
      {scene}
      <Vignette strength={0.3} color="30,14,0" />
      {showBug ? <LiveBug f={f} replay={replay} name="SAM, WILLOWRIG" marks={marks} /> : null}
      <CornerChip f={f} at={SLOWMO.cut + 2} outAt={ROLL.cut - 6} text="SLO-MO" y={384} />
      <Commentary f={f} lines={CAPTIONS} y={capY} />
      <ReplayWipe f={f} at={REPLAY.at} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
