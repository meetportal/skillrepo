import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { SANS } from "../../lib/brand";
import { EndCard } from "./endcard";
import { Arrow, BLUE, BOARD, Cross, Dashed, GREENM, Hand, INKM, ORANGEM, type Pt, REDM, STICKY, Sticky, Stroke, Tick, clamp, expoOut, ghostMarks, inOut, noise, ramp, roughEllipse, roughLine, roughRect } from "./board";
import { END_AT, t } from "./timing";

const PAGE_B2 = 1900;
const PAGE_C = 3800;
const PAGE_D = 5700;
const PAN_B2 = t(24) - 12;
const PAN_C = t(27) - 12;
const PAN_D = t(32) - 12;
const ERASE_AT = t(16) + 12;
const ERASE_END = ERASE_AT + 24;
const FLIP_AT = END_AT - 14;
const CRACK_AT = t(14) - 3;
const SPLIT_AT = CRACK_AT + 6;

type CamKey = [number, number];

const CAM_Y: CamKey[] = [
  [0, -120],
  [t(9) + 6, -120],
  [t(10) + 6, 0],
  [PAN_B2, 0],
  [PAN_B2 + 18, PAGE_B2],
  [PAN_C, PAGE_B2],
  [PAN_C + 18, PAGE_C],
  [PAN_D, PAGE_C],
  [PAN_D + 18, PAGE_D],
];

const camY = (f: number) => {
  if (f <= CAM_Y[0]![0]) return CAM_Y[0]![1];
  for (let i = 0; i < CAM_Y.length - 1; i++) {
    const [f0, y0] = CAM_Y[i]!;
    const [f1, y1] = CAM_Y[i + 1]!;
    if (f < f1) return y0 + (y1 - y0) * inOut(clamp((f - f0) / (f1 - f0)));
  }
  return CAM_Y[CAM_Y.length - 1]![1];
};

const camera = (f: number) => {
  const toC = ramp(f, PAN_C, PAN_C + 18, inOut);
  const toD = ramp(f, PAN_D, PAN_D + 18, inOut);
  const dip = Math.sin(Math.PI * toC) * 0.15 + Math.sin(Math.PI * toD) * 0.1;
  const push = 1 + 0.02 * Math.sin(f * 0.012);
  const y = camY(f) - 60 + Math.cos(f * 0.027) * 4;
  const speed = Math.abs(camY(f + 0.5) - camY(f - 0.5));
  return { y, x: Math.sin(f * 0.031) * 5, z: push * (1 - dip), blur: Math.min(22, speed * 0.09) };
};

const hook = (f: number, order: number) => ramp(f, -14 + order * 8, -4 + order * 8);

const pulseAt = (f: number, at: number, amount: number, len = 10) => 1 + amount * Math.sin(Math.PI * clamp((f - at) / len));

const BLOCK = { x: 110, y: 470, w: 860, h: 230 };
const PAPER = { x: 160, y: 870, w: 260, h: 320 };
const COLD: Pt = [790, 1025];
const CRACK: Pt[] = [
  [602, 440],
  [574, 520],
  [628, 582],
  [586, 646],
  [618, 730],
];

const Envelope: React.FC<{ x: number; y: number; w?: number; h?: number; f: number; at: number; seed: number; min?: number; color?: string }> = ({ x, y, w = 150, h = 96, f, at, seed, min = 0, color = INKM }) => (
  <g>
    <Stroke d={roughRect(x - w / 2, y - h / 2, w, h, seed)} f={f} at={at} dur={5} color={color} width={9} min={min} />
    <Stroke d={roughLine([[x - w / 2 + 5, y - h / 2 + 5], [x, y + h * 0.08], [x + w / 2 - 5, y - h / 2 + 5]], seed + 2, 1.5, 30)} f={f} at={at + 4} dur={3} color={color} width={8} min={min} />
  </g>
);

const Snowflake: React.FC<{ x: number; y: number; s: number; f: number; at: number; seed: number; min?: number }> = ({ x, y, s, f, at, seed, min = 0 }) => (
  <g>
    {[0, 1, 2].map((k) => {
      const a = (k * Math.PI) / 3 + Math.PI / 2;
      return <Stroke key={k} d={roughLine([[x - Math.cos(a) * s, y - Math.sin(a) * s], [x + Math.cos(a) * s, y + Math.sin(a) * s]], seed + k, 1, 30)} f={f} at={at + k * 2} dur={3} color="#78A6D2" width={8} min={min} />;
    })}
  </g>
);

const BlockBody: React.FC<{ f: number }> = ({ f }) => {
  const up = pulseAt(f, t(3) - 1, 0.04);
  const cx = BLOCK.x + BLOCK.w / 2;
  const cy = BLOCK.y + BLOCK.h / 2;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${up})`, transformOrigin: `${cx}px ${cy}px` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Stroke d={roughRect(BLOCK.x, BLOCK.y, BLOCK.w, BLOCK.h, 11)} f={f} at={99999} dur={1} color={INKM} width={14} min={hook(f, 0)} />
        <Stroke d={roughEllipse(225, 585, 74, 72, 12)} f={f} at={99999} dur={1} color={INKM} width={10} min={hook(f, 0.1)} />
        <Stroke d={roughEllipse(225, 585, 30, 72, 13, 0.05)} f={f} at={99999} dur={1} color={INKM} width={8} min={hook(f, 0.15)} />
        <Stroke d={roughLine([[155, 585], [295, 585]], 14, 2, 40)} f={f} at={99999} dur={1} color={INKM} width={8} min={hook(f, 0.18)} />
        <Stroke d={roughLine([[330, 668], [640, 660], [930, 670]], 15, 3, 40)} f={f} at={t(4) + 2} dur={10} color={ORANGEM} width={10} />
      </svg>
      <Hand text="willowrig.co" f={f} at={99999} dur={1} x={326} y={536} size={86} color={INKM} seed={4} min={hook(f, 0.05)} />
    </div>
  );
};

const crackPoly = (side: "left" | "right") => {
  const pts = CRACK.map(([x, y]) => `${x}px ${y}px`).join(", ");
  const rev = [...CRACK].reverse().map(([x, y]) => `${x}px ${y}px`).join(", ");
  return side === "left" ? `polygon(0px 0px, ${CRACK[0]![0]}px 0px, ${pts}, ${CRACK[CRACK.length - 1]![0]}px 1920px, 0px 1920px)` : `polygon(${CRACK[0]![0]}px 0px, 1080px 0px, 1080px 1920px, ${CRACK[CRACK.length - 1]![0]}px 1920px, ${rev})`;
};

const Block: React.FC<{ f: number }> = ({ f }) => {
  const shake = f >= t(13) - 2 && f < SPLIT_AT ? Math.sin((f - t(13)) * 1.1) * 7 * clamp((SPLIT_AT - f) / 10) : 0;
  const s = ramp(f, SPLIT_AT, SPLIT_AT + 12, (x) => {
    const e = 1 - (1 - x) ** 3;
    return e + Math.sin(x * Math.PI) * 0.12;
  });
  if (f < SPLIT_AT) {
    return (
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <BlockBody f={f} />
      </div>
    );
  }
  return (
    <>
      <div style={{ position: "absolute", inset: 0, clipPath: crackPoly("left"), transform: `translate(${-14 * s}px, ${30 * s}px) rotate(${9 * s}deg)`, transformOrigin: `${BLOCK.x}px ${BLOCK.y + BLOCK.h / 2}px` }}>
        <BlockBody f={f} />
      </div>
      <div style={{ position: "absolute", inset: 0, clipPath: crackPoly("right"), transform: `translate(${14 * s}px, ${30 * s}px) rotate(${-11 * s}deg)`, transformOrigin: `${BLOCK.x + BLOCK.w}px ${BLOCK.y + BLOCK.h / 2}px` }}>
        <BlockBody f={f} />
      </div>
    </>
  );
};

const Dust: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 7 }, (_, i) => {
      const u = clamp((f - SPLIT_AT - i) / 16);
      if (u <= 0 || u >= 1) return null;
      const a = -Math.PI / 2 + (i - 3) * 0.45;
      const r0 = 30 + 90 * expoOut(u);
      const x = 600 + Math.cos(a) * r0;
      const y = 780 + Math.sin(a) * r0 * 0.6 + 60 * u * u;
      return <path key={i} d={roughLine([[x, y], [x + Math.cos(a) * 26, y + Math.sin(a) * 18]], 500 + i, 1, 20)} fill="none" stroke="#8A8F9E" strokeWidth={7} strokeLinecap="round" opacity={1 - u} />;
    })}
  </g>
);

const Fallout: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const u = clamp((f - (t(15) + i * 5)) / 14);
      if (u <= 0 || u >= 1) return null;
      const a: Pt = [PAPER.x + PAPER.w / 2 + (i - 1) * 30, PAPER.y + PAPER.h - 40];
      const b: Pt = [300 + (i - 1) * 70, 1500];
      const e = inOut(u);
      const px = a[0] + (b[0] - a[0]) * e;
      const py = a[1] + (b[1] - a[1]) * e;
      return (
        <g key={i} transform={`translate(${px} ${py}) rotate(${(i - 1) * 18 * e}) scale(${1 - 0.3 * e})`} opacity={Math.min(1, (1 - u) * 5)}>
          <rect x={-28} y={-36} width={56} height={72} rx={4} fill="#FFFFFF" stroke={INKM} strokeWidth={5} />
          <path d="M -16 -18 L 16 -18 M -16 -4 L 12 -4 M -16 10 L 14 10" fill="none" stroke="#5A6684" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

const WrongWay: React.FC<{ f: number }> = ({ f }) => {
  const inv = pulseAt(f, t(6) - 1, 0.07) * pulseAt(f, t(15) - 1, 0.06);
  const cold = pulseAt(f, t(8) - 1, 0.07) * pulseAt(f, t(10) - 1, 0.07);
  const spam = pulseAt(f, t(16) - 1, 0.1, 8);
  const pcx = PAPER.x + PAPER.w / 2;
  const pcy = PAPER.y + PAPER.h / 2;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Arrow from={[340, 712]} to={[292, 856]} f={f} at={99999} dur={1} color={INKM} width={11} bend={0.08} seed={30} head={32} min={hook(f, 0.3)} />
        <Arrow from={[740, 712]} to={[788, 900]} f={f} at={99999} dur={1} color={INKM} width={11} bend={-0.08} seed={31} head={32} min={hook(f, 0.35)} />
        <g transform={`translate(${pcx} ${pcy}) scale(${inv}) translate(${-pcx} ${-pcy})`}>
          <Stroke d={roughRect(PAPER.x, PAPER.y, PAPER.w, PAPER.h, 41)} f={f} at={99999} dur={1} color={INKM} width={11} min={hook(f, 0.4)} />
          <Stroke d={roughLine([[PAPER.x + 30, PAPER.y + 52], [PAPER.x + 150, PAPER.y + 50]], 42, 2, 30)} f={f} at={99999} dur={1} color={INKM} width={14} min={hook(f, 0.45)} />
          {[0, 1, 2, 3].map((k) => (
            <Stroke key={k} d={roughLine([[PAPER.x + 30, PAPER.y + 110 + k * 36], [PAPER.x + 30 + 110 + noise(k + 60) * 60, PAPER.y + 112 + k * 36]], 43 + k, 2, 30)} f={f} at={99999} dur={1} color="#5A6684" width={7} min={hook(f, 0.5 + k * 0.03)} />
          ))}
          <Stroke d={roughEllipse(PAPER.x + PAPER.w - 56, PAPER.y + PAPER.h - 50, 30, 26, 48)} f={f} at={99999} dur={1} color={GREENM} width={8} min={hook(f, 0.6)} />
        </g>
        <g transform={`translate(${COLD[0]} ${COLD[1]}) scale(${cold}) translate(${-COLD[0]} ${-COLD[1]})`}>
          <Envelope x={COLD[0]} y={COLD[1]} w={320} h={210} f={f} at={99999} seed={50} min={hook(f, 0.45)} />
          <Snowflake x={600} y={900} s={40} f={f} at={t(8) - 2} seed={55} min={hook(f, 0.65)} />
        </g>
        <Arrow from={[985, 1120]} to={[945, 728]} f={f} at={t(10) - 2} dur={6} color={REDM} width={14} bend={-0.22} seed={60} head={40} />
        <Dust f={f} />
        <Fallout f={f} />
        <g transform={`translate(300 1510) scale(${spam}) translate(-300 -1510)`}>
          <Arrow from={[290, 1318]} to={[292, 1400]} f={f} at={t(15) - 2} dur={4} color={REDM} width={15} bend={0.04} seed={61} head={36} />
          <Stroke d={roughRect(90, 1420, 420, 180, 62)} f={f} at={t(16) - 4} dur={5} color={REDM} width={14} />
        </g>
        <Cross cx={pcx} cy={pcy} r={110} f={f} at={t(16) + 3} seed={70} width={18} />
      </svg>
      <Block f={f} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Stroke d={roughLine(CRACK, 80, 1, 20)} f={f} at={CRACK_AT} dur={5} color={REDM} width={10} opacity={f >= SPLIT_AT + 3 ? 0 : 0.94} />
      </svg>
      <Hand text="ek diagram" f={f} at={t(1) - 1} dur={12} x={536} y={300} size={96} color={INKM} serif seed={2} rotate={-2} />
      <Hand text="invoices" f={f} at={99999} dur={1} x={130} y={1212} size={84} color={INKM} serif seed={5} min={hook(f, 0.55)} />
      <Hand text="cold email" f={f} at={99999} dur={1} x={600} y={1212} size={80} color={INKM} serif seed={6} min={hook(f, 0.6)} />
      <Hand text="giraya" f={f} at={t(14) - 1} dur={9} x={610} y={1420} size={120} color={REDM} serif seed={7} rotate={-3} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${spam})`, transformOrigin: "300px 1510px" }}>
        <Hand text="SPAM" f={f} at={t(16) - 1} dur={6} x={150} y={1440} size={116} color={REDM} weight={900} seed={8} rotate={-1.5} />
      </div>
    </>
  );
};

const ERASE_TOP = 230;
const ERASE_BOTTOM = 1680;
const scrubU = (f: number) => ramp(f, ERASE_AT, ERASE_END, (x) => x);
const eraserY = (f: number) => ERASE_TOP + (ERASE_BOTTOM - ERASE_TOP) * scrubU(f);

const Scrubber: React.FC<{ f: number }> = ({ f }) => {
  if (f < ERASE_AT - 1 || f > ERASE_END + 1) return null;
  const y = eraserY(f);
  const wob = Math.sin(f * 1.3) * 10;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${540 + wob} ${y}) rotate(${Math.sin(f * 0.9) * 1.5})`}>
        <rect x={-500} y={-70} width={1000} height={140} rx={22} fill="#2E3A5C" />
        <rect x={-500} y={34} width={1000} height={36} fill="#CFCABF" />
        <rect x={-500} y={-70} width={150} height={104} fill={ORANGEM} />
        <path d={roughRect(-500, -70, 1000, 140, 5)} fill="none" stroke={INKM} strokeWidth={7} strokeLinecap="round" />
      </g>
    </svg>
  );
};

const Globe: React.FC<{ cx: number; cy: number; r: number; f: number; at: number; seed: number }> = ({ cx, cy, r, f, at, seed }) => (
  <g>
    <Stroke d={roughEllipse(cx, cy, r, r * 0.97, seed)} f={f} at={at} dur={9} color={INKM} width={12} />
    <Stroke d={roughEllipse(cx, cy, r * 0.42, r * 0.97, seed + 2, 0.05)} f={f} at={at + 6} dur={7} color={INKM} width={9} />
    <Stroke d={roughLine([[cx - r * 0.95, cy], [cx + r * 0.95, cy]], seed + 4, 2, 50)} f={f} at={at + 8} dur={5} color={INKM} width={9} />
  </g>
);

const Tray: React.FC<{ cx: number; top: number; w: number; h: number; f: number; at: number; seed: number; warmAt?: number; letters?: number; letterAt?: number }> = ({ cx, top, w, h, f, at, seed, warmAt, letters = 1, letterAt }) => {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const hatch = warmAt === undefined ? [] : Array.from({ length: 8 }, (_, i) => roughLine([[x0 + 20 + i * ((w - 40) / 7) - 16, top + h - 10], [x0 + 20 + i * ((w - 40) / 7) + 16, top + 14]], seed + i, 1.5, 40));
  return (
    <g>
      {Array.from({ length: letters }, (_, k) => (
        <Envelope key={k} x={cx + (k % 2 ? 8 : -6)} y={top - 4 - k * 84} w={w * 0.66} h={74} f={f} at={(letterAt ?? at) + k * 3} seed={seed + 30 + k} min={f >= (letterAt ?? at) + k * 3 ? 1 : 0} />
      ))}
      {hatch.map((d, i) => (
        <Stroke key={i} d={d} f={f} at={(warmAt ?? 0) + i * 1.5} dur={3} color={ORANGEM} width={13} opacity={0.75} />
      ))}
      <Stroke d={roughLine([[x0 - 14, top - 6], [x0 + 16, top + h], [x1 - 16, top + h], [x1 + 14, top - 6]], seed, 2.5, 40)} f={f} at={at} dur={8} color={INKM} width={12} />
    </g>
  );
};

const GLOBES = [205, 540, 875];

const ColdTokens: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {GLOBES.map((gx, i) => {
      const u = clamp((f - (t(20) - 2 + i * 4)) / 14);
      if (u <= 0 || u >= 1) return null;
      const a: Pt = [300, 600];
      const b: Pt = [gx, 905];
      const e = inOut(u);
      const px = a[0] + (b[0] - a[0]) * e;
      const py = a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 60;
      return (
        <g key={gx} transform={`translate(${px} ${py}) scale(${1.1 - 0.4 * e})`} opacity={Math.min(1, (1 - u) * 5)}>
          <rect x={-34} y={-23} width={68} height={46} rx={6} fill="#FFF8EC" stroke={INKM} strokeWidth={5} />
          <path d="M -31 -20 L 0 5 L 31 -20" fill="none" stroke={INKM} strokeWidth={4} strokeLinejoin="round" />
        </g>
      );
    })}
  </g>
);

const RightWay: React.FC<{ f: number }> = ({ f }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <Stroke d={roughLine([[80, 676], [460, 668], [880, 680]], 81, 5, 40)} f={f} at={t(21) + 4} dur={10} color={GREENM} width={11} />
      {GLOBES.map((x, i) => (
        <g key={x}>
          <Globe cx={x} cy={905} r={135} f={f} at={ERASE_AT + 14 + i * 4} seed={90 + i * 5} />
          <Stroke d={roughLine([[x, 1046], [x + 3, 1104]], 120 + i, 2, 30)} f={f} at={ERASE_AT + 20 + i * 4} dur={4} color={INKM} width={9} />
          <Tray cx={x} top={1170} w={240} h={140} f={f} at={ERASE_AT + 22 + i * 4} seed={110 + i * 7} letterAt={t(23) - 8 + i * 3} warmAt={t(23) + i * 4} />
        </g>
      ))}
      <ColdTokens f={f} />
    </svg>
    <Hand text="Fix?" f={f} at={t(17) - 3} dur={10} x={80} y={280} size={150} color={GREENM} serif seed={8} rotate={-2} />
    <Hand text="cold email" f={f} at={t(18) - 1} dur={12} x={90} y={448} size={92} color={INKM} serif seed={9} />
    <Hand text="alag domains pe" f={f} at={t(20) - 1} dur={14} x={90} y={556} size={92} color={GREENM} serif seed={26} />
    <Hand text="warm-up" f={f} at={t(23) - 1} dur={10} x={90} y={1360} size={104} color={ORANGEM} serif seed={10} rotate={-1} />
  </>
);

const STICKIES = [
  { label: "SPF", x: 60, rot: -4, at: PAN_B2 + 10, size: 92 },
  { label: "DKIM", x: 375, rot: 3, at: t(24) + 3, size: 80 },
  { label: "DMARC", x: 690, rot: -2, at: t(24) + 9, size: 64 },
];
const LIMIT_Y = 1150;
const LIMIT_X = [210, 500, 790];

const Rules: React.FC<{ f: number }> = ({ f }) => (
  <>
    {STICKIES.map((s, i) => (
      <Sticky key={s.label} x={s.x} y={470} w={300} h={280} rot={s.rot} f={f} at={s.at}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: s.size, color: INKM, transform: `rotate(${(noise(i + 3) - 0.5) * 4}deg) translateY(-14px)`, display: "inline-block" }}>{s.label}</span>
      </Sticky>
    ))}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {STICKIES.map((s, i) => (
        <Tick key={s.label} x={s.x + 240} y={708} s={74} f={f} at={t(24) + 12 + i * 4} seed={130 + i} />
      ))}
      <Dashed d={roughLine([[80, LIMIT_Y + 4], [470, LIMIT_Y - 2], [860, LIMIT_Y + 3]], 141, 3, 60)} f={f} at={t(26) - 4} dur={10} color={GREENM} width={10} />
      <Tick x={915} y={LIMIT_Y - 6} s={80} f={f} at={t(26) + 5} seed={160} />
      {LIMIT_X.map((x, i) => (
        <Tray key={x} cx={x} top={1400} w={240} h={140} f={f} at={PAN_B2 + 12 + i * 3} seed={150 + i * 9} letters={3} letterAt={t(25) - 2 + i * 3} />
      ))}
      <Envelope x={760} y={1060} w={150} h={80} f={f} at={t(26) - 4} seed={171} color={INKM} />
      <Cross cx={760} cy={1060} r={62} f={f} at={t(26) + 2} seed={172} width={13} />
    </svg>
    <Hand text="Fix?" f={f} at={-99} dur={1} x={80} y={288} size={110} color={GREENM} serif seed={8} rotate={-2} min={1} />
    <Hand text="records set" f={f} at={t(24) + 1} dur={12} x={90} y={800} size={92} color={INKM} serif seed={11} />
    <Hand text="safe limit" f={f} at={t(25) - 1} dur={10} x={90} y={900} size={110} color={GREENM} serif seed={12} rotate={-1} />
  </>
);

const Brand: React.FC<{ f: number }> = ({ f }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <Stroke d={roughRect(70, 470, 860, 300, 171)} f={f} at={PAN_C + 2} dur={14} color={BLUE} width={15} />
      <Globe cx={190} cy={620} r={78} f={f} at={PAN_C + 4} seed={180} />
      <Tray cx={400} top={600} w={150} h={90} f={f} at={PAN_C + 8} seed={184} warmAt={PAN_C + 14} />
      <Stroke d={roughLine([[740, 690], [905, 690]], 190, 2, 40)} f={f} at={PAN_C + 22} dur={5} color={GREENM} width={8} />
      {[0, 1].map((k) => (
        <Stroke key={k} d={roughRect(760 + k * 70, 710, 44, 60, 191 + k)} f={f} at={PAN_C + 24 + k * 2} dur={4} color={INKM} width={8} />
      ))}
      <Stroke d={roughLine([[80, 1334], [450, 1324], [830, 1338]], 172, 4, 40)} f={f} at={t(31) - 2} dur={10} color={BLUE} width={14} />
    </svg>
    <div style={{ position: "absolute", left: 560, top: 545, width: 130, height: 150, background: STICKY, transform: `rotate(-4deg) scale(${ramp(f, PAN_C + 16, PAN_C + 22, inOut)})`, boxShadow: "0 4px 8px rgba(40,40,30,0.18)" }} />
    <Hand text="Ye sab" f={f} at={PAN_C + 4} dur={10} x={80} y={300} size={120} color={INKM} serif seed={13} rotate={-1} />
    <Hand text="Mail" f={f} at={t(28) - 1} dur={6} x={76} y={800} size={240} color={BLUE} weight={800} seed={14} rotate={-1.5} />
    <Hand text="Infra" f={f} at={t(29) - 1} dur={7} x={76} y={1040} size={240} color={BLUE} weight={800} seed={19} rotate={-1.5} />
    <Hand text="karta hai." f={f} at={t(30) - 1} dur={10} x={90} y={1352} size={118} color={INKM} serif seed={15} />
  </>
);

const TRAY = { l: 160, r: 920, top: 1290, bottom: 1580 };
const DOC = { x: 350, w: 380, h: 430 };

const Sparkle: React.FC<{ x: number; y: number; s: number; f: number; at: number; seed: number }> = ({ x, y, s, f, at, seed }) => (
  <g>
    {[0, 1, 2, 3].map((k) => {
      const a = (k * Math.PI) / 4;
      const r = k % 2 ? s * 0.6 : s;
      return <Stroke key={k} d={roughLine([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], seed + k, 1, 30)} f={f} at={at + k} dur={3} color={ORANGEM} width={9} />;
    })}
  </g>
);

const Inbox: React.FC<{ f: number }> = ({ f }) => {
  const landAt = t(33) + 4;
  const drop = ramp(f, t(33) - 6, landAt, (x) => x * x);
  const since = f - landAt;
  const bounce = since > 0 ? Math.exp(-since / 4) * Math.sin(since * 1.2) * 12 : 0;
  const bob = Math.sin(f * 0.09) * 6 * (1 - drop);
  const top = 800 + 270 * drop - bounce + bob;
  const { l, r, top: tt, bottom: bb } = TRAY;
  const panel = `M ${l} ${tt} L ${r} ${tt} L ${r - 44} ${bb} L ${l + 44} ${bb} Z`;
  return (
    <>
      <Hand text="Nora:" f={f} at={t(32) - 4} dur={10} x={80} y={262} size={130} color={GREENM} serif seed={21} rotate={-2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={roughRect(80, 420, 920, 320, 440)} fill="#FFFFFF" stroke="none" opacity={ramp(f, t(32) + 9, t(32) + 15)} />
        <Stroke d={roughRect(80, 420, 920, 320, 440)} f={f} at={t(32) + 2} dur={12} color={INKM} width={11} />
        <Stroke d={roughLine([[190, 752], [140, 836], [280, 754]], 441, 2, 30)} f={f} at={t(32) + 12} dur={5} color={INKM} width={11} />
        <Stroke d={roughLine([[l + 44, tt - 62], [r - 44, tt - 62]], 450, 2, 40)} f={f} at={-99} dur={1} color={INKM} width={10} min={1} />
        <Stroke d={roughLine([[l + 44, tt - 62], [l, tt]], 451, 1, 30)} f={f} at={-99} dur={1} color={INKM} width={10} min={1} />
        <Stroke d={roughLine([[r - 44, tt - 62], [r, tt]], 452, 1, 30)} f={f} at={-99} dur={1} color={INKM} width={10} min={1} />
      </svg>
      <div style={{ position: "absolute", left: DOC.x, top, width: DOC.w, height: DOC.h, background: "#FFFFFF", transform: `rotate(${2 - 3 * drop}deg)`, boxShadow: "0 8px 18px rgba(40,40,30,0.12)" }}>
        <svg width={DOC.w} height={DOC.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={roughRect(4, 4, DOC.w - 8, DOC.h - 8, 460)} fill="none" stroke={INKM} strokeWidth={8} strokeLinecap="round" />
          {[0, 1, 2].map((k) => (
            <path key={k} d={roughLine([[34, 172 + k * 38], [34 + 170 + noise(k + 90) * 110, 174 + k * 38]], 461 + k, 2, 30)} fill="none" stroke="#5A6684" strokeWidth={7} strokeLinecap="round" />
          ))}
        </svg>
        <Hand text="Invoice" f={f} at={-99} dur={1} x={30} y={24} size={76} color={INKM} weight={800} seed={27} min={1} />
        <Hand text="willowrig.co" f={f} at={-99} dur={1} x={32} y={108} size={44} color="#5A6684" serif seed={28} min={1} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={panel} fill={BOARD} />
        <Stroke d={roughLine([[l, tt], [r, tt], [r - 44, bb], [l + 44, bb], [l, tt]], 453, 2.5, 40)} f={f} at={-99} dur={1} color={INKM} width={13} min={1} />
        <Sparkle x={250} y={1200} s={34} f={f} at={landAt} seed={470} />
        <Sparkle x={850} y={1190} s={30} f={f} at={landAt + 3} seed={475} />
        <Tick x={880} y={580} s={120} f={f} at={t(35) + 4} seed={480} width={17} />
      </svg>
      <Hand text="Inbox" f={f} at={-99} dur={1} x={390} y={1380} size={110} color={GREENM} weight={800} seed={29} rotate={-1} min={1} />
      <Hand text="invoice" f={f} at={t(33) - 1} dur={8} x={130} y={436} size={120} color={INKM} weight={800} seed={30} rotate={-1} />
      <Hand text="mil gaya!" f={f} at={t(34) - 1} dur={9} x={130} y={580} size={120} color={GREENM} weight={800} seed={31} rotate={-1} />
    </>
  );
};

const Payoff: React.FC<{ f: number }> = ({ f }) => {
  const at = t(36);
  if (f < at - 6) return null;
  return (
    <Sticky x={60} y={310} w={960} h={1270} rot={-1.5} f={f} at={at} free>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ramp(f, FLIP_AT - 2, FLIP_AT + 4, inOut) }}>
        <Hand text="Safe" f={f} at={at - 6} dur={1} x={70} y={150} size={160} color={INKM} weight={800} seed={16} rotate={-1} min={1} />
        <Hand text="domains." f={f} at={t(37) - 1} dur={10} x={70} y={340} size={160} color={INKM} weight={800} seed={20} rotate={-1} />
        <Hand text="Scalable" f={f} at={t(38) - 1} dur={9} x={70} y={620} size={160} color={INKM} weight={800} seed={17} rotate={-1} />
        <Hand text="sending." f={f} at={t(39) - 1} dur={8} x={70} y={810} size={160} color={INKM} weight={800} seed={18} rotate={-1} />
        <svg width={960} height={1190} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Tick x={570} y={235} s={110} f={f} at={t(37) + 8} seed={200} />
          <Stroke d={roughLine([[70, 1030], [420, 1018], [800, 1034]], 201, 5, 40)} f={f} at={t(39) + 3} dur={8} color={ORANGEM} width={18} />
        </svg>
      </div>
    </Sticky>
  );
};

const GHOSTS = ghostMarks(9, 52, 1300, 6300);

const PageA: React.FC<{ f: number; children: ReactNode }> = ({ f, children }) => {
  if (f >= ERASE_END + 1) return null;
  if (f < ERASE_AT) return <>{children}</>;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(${eraserY(f).toFixed(1)}px -200px -200px -200px)` }}>{children}</div>;
};

export const MarkerBoardInvoice: React.FC = () => {
  const f = useCurrentFrame();
  const c = camera(f);
  const grow = ramp(f, FLIP_AT, FLIP_AT + 10, (x) => x * x * (3 - 2 * x));
  return (
    <AbsoluteFill style={{ background: BOARD }}>
      {f < FLIP_AT + 18 ? (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: BOARD, overflow: "hidden" }}>
            <svg width={0} height={0} style={{ position: "absolute" }}>
              <filter id="pan-blur" x="-5%" y="-20%" width="110%" height="140%">
                <feGaussianBlur stdDeviation={`0 ${c.blur.toFixed(2)}`} />
              </filter>
            </svg>
            <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(540px, 960px) scale(${c.z}) translate(${-540 + c.x}px, ${-960 - c.y}px)`, filter: c.blur > 0.6 ? "url(#pan-blur)" : undefined }}>
              <svg width={1300} height={6300} style={{ position: "absolute", left: -110, top: -200, overflow: "visible" }}>
                {GHOSTS.map((d, i) => (
                  <path key={i} d={d} fill="none" stroke={i % 3 === 0 ? "#9AA6C4" : "#B4B4AE"} strokeWidth={10 + (i % 4) * 4} strokeLinecap="round" opacity={0.07} />
                ))}
              </svg>
              {f < PAN_B2 + 20 ? (
                <>
                  <PageA f={f}>
                    <Hand text="Chalo," f={f} at={3} dur={14} x={80} y={286} size={150} color={ORANGEM} serif seed={1} rotate={-3} min={hook(f, 0)} />
                    <WrongWay f={f} />
                  </PageA>
                  {f >= ERASE_AT ? <RightWay f={f} /> : null}
                  <Scrubber f={f} />
                </>
              ) : null}
              <div style={{ position: "absolute", left: 0, top: PAGE_B2, width: 1080, height: 1920 }}>{f >= PAN_B2 - 2 && f < PAN_C + 20 ? <Rules f={f} /> : null}</div>
              <div style={{ position: "absolute", left: 0, top: PAGE_C, width: 1080, height: 1920 }}>{f >= PAN_C - 2 && f < PAN_D + 20 ? <Brand f={f} /> : null}</div>
              <div style={{ position: "absolute", left: 0, top: PAGE_D, width: 1080, height: 1920 }}>
                {f >= PAN_D - 2 && f < t(36) ? <Inbox f={f} /> : null}
                <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 1.4 * grow})`, transformOrigin: "540px 895px" }}>
                  <Payoff f={f} />
                </div>
              </div>
            </AbsoluteFill>
            <AbsoluteFill style={{ pointerEvents: "none", background: `linear-gradient(115deg, rgba(255,255,255,0) ${30 - c.y * 0.002}%, rgba(255,255,255,0.14) ${42 - c.y * 0.002}%, rgba(255,255,255,0) ${55 - c.y * 0.002}%)`, mixBlendMode: "screen" }} />
            <AbsoluteFill style={{ pointerEvents: "none", boxShadow: "inset 0 0 160px rgba(60,60,50,0.10)" }} />
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null}
      {f >= FLIP_AT + 3 ? (
        <Sequence from={FLIP_AT + 3}>
          <EndCard reveal="fade" pulseAt={44} origin={[50, 50]} headline={["Invoices inbox mein,", "cold email *alag.*"]} proof={["Cold email alag domains", "Warm-up built in", "Records set, safe limit"]} secondary="Link bio mein hai" />
        </Sequence>
      ) : null}
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};
