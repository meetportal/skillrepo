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
const PAN_B2 = t(25) - 12;
const PAN_C = t(29) - 12;
const PAN_D = t(34) - 12;
const ERASE_AT = t(15) + 12;
const ERASE_END = ERASE_AT + 24;
const FLIP_AT = END_AT - 14;

type CamKey = [number, number];

const CAM_Y: CamKey[] = [
  [0, -80],
  [t(13) + 4, -80],
  [t(14) + 4, 0],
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

const DOMAIN: Pt = [700, 1050];
const RX = 270;
const RY = 210;
const LIST = { x: 60, y: 470, w: 300, h: 820 };
const ROWS = Array.from({ length: 13 }, (_, k) => LIST.y + 138 + k * 52);
const CAL = { x: 650, y: 450, w: 310, h: 250 };
const FLAME_AT = t(14) - 2;

const Envelope: React.FC<{ x: number; y: number; w?: number; h?: number; f: number; at: number; seed: number; min?: number; color?: string }> = ({ x, y, w = 150, h = 96, f, at, seed, min = 0, color = INKM }) => (
  <g>
    <Stroke d={roughRect(x - w / 2, y - h / 2, w, h, seed)} f={f} at={at} dur={5} color={color} width={9} min={min} />
    <Stroke d={roughLine([[x - w / 2 + 5, y - h / 2 + 5], [x, y + h * 0.08], [x + w / 2 - 5, y - h / 2 + 5]], seed + 2, 1.5, 30)} f={f} at={at + 4} dur={3} color={color} width={8} min={min} />
  </g>
);

const rimPoint = (from: Pt, k = 1): Pt => {
  const dx = from[0] - DOMAIN[0];
  const dy = from[1] - DOMAIN[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const r = 1 / Math.sqrt((ux / RX) ** 2 + (uy / RY) ** 2);
  return [DOMAIN[0] + ux * r * k, DOMAIN[1] + uy * r * k];
};

const pulseAt = (f: number, at: number, amount: number, len = 10) => 1 + amount * Math.sin(Math.PI * clamp((f - at) / len));

const Flood: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {ROWS.map((y, i) => {
      const u = clamp((f - (t(12) - 4 + i * 2)) / 14);
      if (u <= 0 || u >= 1) return null;
      const a: Pt = [LIST.x + LIST.w - 40, y];
      const b = rimPoint(a, 0.7);
      const e = inOut(u);
      const px = a[0] + (b[0] - a[0]) * e;
      const py = a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 70;
      const sc = 1.1 - 0.5 * e;
      return (
        <g key={i} transform={`translate(${px} ${py}) scale(${sc}) rotate(${(noise(i + 9) - 0.5) * 24})`} opacity={Math.min(1, (1 - u) * 5)}>
          <rect x={-30} y={-20} width={60} height={40} rx={6} fill="#FFF8EC" stroke={INKM} strokeWidth={5} />
          <path d="M -27 -17 L 0 4 L 27 -17" fill="none" stroke={INKM} strokeWidth={4} strokeLinejoin="round" />
        </g>
      );
    })}
  </g>
);

const Sparkle: React.FC<{ x: number; y: number; s: number; f: number; at: number; seed: number }> = ({ x, y, s, f, at, seed }) => (
  <g>
    {[0, 1, 2, 3].map((k) => {
      const a = (k * Math.PI) / 4;
      const r = k % 2 ? s * 0.6 : s;
      return <Stroke key={k} d={roughLine([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], seed + k, 1, 30)} f={f} at={at + k} dur={3} color={ORANGEM} width={9} />;
    })}
  </g>
);

const FLAMES = [198, 218, 240, 262, 284, 306, 326, 344].map((deg, i) => ({ a: (deg * Math.PI) / 180, h: 100 + noise(i + 40) * 64, w: 84 + noise(i + 50) * 30 }));

const flamePath = (bx: number, by: number, w: number, h: number, sway: number) =>
  `M ${bx - w / 2} ${by} C ${bx - w * 0.72} ${by - h * 0.42}, ${bx - w * 0.16 + sway * 0.5} ${by - h * 0.68}, ${bx + sway} ${by - h} C ${bx + w * 0.16 + sway * 0.5} ${by - h * 0.68}, ${bx + w * 0.72} ${by - h * 0.42}, ${bx + w / 2} ${by} Z`;

const Flames: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {FLAMES.map(({ a, h, w }, i) => {
      const g = ramp(f, FLAME_AT + i * 2, FLAME_AT + i * 2 + 16, expoOut);
      if (g <= 0) return null;
      const bx = DOMAIN[0] + Math.cos(a) * RX * 0.97;
      const by = DOMAIN[1] + Math.sin(a) * RY * 0.97 + 10;
      const hh = h * g * (1 + 0.06 * Math.sin(f * 0.42 + i * 1.7));
      const ww = w * (0.6 + 0.4 * g);
      const sway = Math.sin(f * 0.3 + i * 2.1) * ww * 0.16;
      return (
        <g key={i}>
          <path d={flamePath(bx, by, ww, hh, sway)} fill={ORANGEM} stroke={REDM} strokeWidth={7} strokeLinejoin="round" opacity={0.95} />
          <path d={flamePath(bx, by - 4, ww * 0.48, hh * 0.56, sway * 0.6)} fill={STICKY} />
        </g>
      );
    })}
  </g>
);

const Calendar: React.FC<{ f: number }> = ({ f }) => {
  const { x, y, w, h } = CAL;
  const cells = Array.from({ length: 6 }, (_, k) => [x + 30 + (k % 3) * 90, y + 100 + Math.floor(k / 3) * 72] as Pt);
  return (
    <g>
      <Stroke d={roughRect(x, y, w, h, 301)} f={f} at={99999} dur={1} color={INKM} width={11} min={hook(f, 0.5)} />
      <Stroke d={roughLine([[x + 6, y + 78], [x + w - 4, y + 74]], 302, 2, 40)} f={f} at={99999} dur={1} color={INKM} width={9} min={hook(f, 0.55)} />
      {[x + 80, x + w - 80].map((rx, k) => (
        <Stroke key={rx} d={roughLine([[rx, y - 26], [rx + 2, y + 22]], 303 + k, 1, 20)} f={f} at={99999} dur={1} color={INKM} width={12} min={hook(f, 0.6)} />
      ))}
      {cells.map(([cx, cy], k) => (
        <Stroke key={k} d={roughRect(cx, cy, 64, 50, 310 + k)} f={f} at={99999} dur={1} color={INKM} width={7} min={hook(f, 0.62 + k * 0.02)} />
      ))}
      <Stroke d={roughEllipse(cells[0]![0] + 32, cells[0]![1] + 25, 56, 46, 320)} f={f} at={t(10) - 2} dur={8} color={REDM} width={11} />
    </g>
  );
};

const WrongWay: React.FC<{ f: number }> = ({ f }) => {
  const hub = pulseAt(f, t(7) - 1, 0.06) * pulseAt(f, t(12) + 14, 0.05) * pulseAt(f, t(12) + 24, 0.04);
  const list = pulseAt(f, t(12) - 3, 0.05);
  const burn = pulseAt(f, t(15) - 1, 0.1, 8);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${LIST.x + LIST.w / 2} ${LIST.y + LIST.h / 2}) scale(${list}) translate(${-LIST.x - LIST.w / 2} ${-LIST.y - LIST.h / 2})`}>
          <Stroke d={roughRect(LIST.x, LIST.y, LIST.w, LIST.h, 201)} f={f} at={99999} dur={1} color={INKM} width={11} min={hook(f, 0.1)} />
          <Stroke d={roughLine([[LIST.x + 10, LIST.y + 100], [LIST.x + LIST.w - 8, LIST.y + 96]], 202, 2, 40)} f={f} at={99999} dur={1} color={INKM} width={8} min={hook(f, 0.15)} />
          {ROWS.map((y, k) => (
            <Stroke key={k} d={roughLine([[LIST.x + 34, y], [LIST.x + 34 + 120 + noise(k + 77) * 100, y + 2]], 210 + k, 2, 30)} f={f} at={99999} dur={1} color="#5A6684" width={8} min={hook(f, 0.2 + k * 0.03)} />
          ))}
        </g>
        <Calendar f={f} />
        <Arrow from={[378, 790]} to={rimPoint([378, 790], 1.06)} f={f} at={99999} dur={1} color={INKM} width={11} bend={0.12} seed={230} head={34} min={hook(f, 0.45)} />
        <g transform={`translate(${DOMAIN[0]} ${DOMAIN[1]}) scale(${hub}) translate(${-DOMAIN[0]} ${-DOMAIN[1]})`}>
          <Stroke d={roughEllipse(DOMAIN[0], DOMAIN[1], RX, RY, 11)} f={f} at={99999} dur={1} color={INKM} width={14} min={hook(f, 0)} />
        </g>
        <Sparkle x={410} y={860} s={34} f={f} at={t(7) - 1} seed={240} />
        <Sparkle x={992} y={930} s={24} f={f} at={t(7) + 3} seed={245} />
        <Sparkle x={975} y={1262} s={26} f={f} at={t(7) + 7} seed={250} />
        <Flood f={f} />
        <Flames f={f} />
        <g transform={`translate(700 1512) scale(${burn}) translate(-700 -1512)`}>
          <Arrow from={[700, 1270]} to={[700, 1398]} f={f} at={t(15) - 7} dur={4} color={REDM} width={15} bend={0.04} seed={261} head={42} />
          <Stroke d={roughRect(460, 1420, 480, 185, 262)} f={f} at={t(15) - 3} dur={5} color={REDM} width={14} />
        </g>
        <Cross cx={DOMAIN[0]} cy={DOMAIN[1]} r={160} f={f} at={t(15) + 3} seed={70} width={22} />
      </svg>
      <Hand text="list" f={f} at={99999} dur={1} x={LIST.x + 34} y={LIST.y + 12} size={70} color={INKM} seed={3} min={hook(f, 0.12)} />
      <Hand text="naya domain" f={f} at={99999} dur={1} x={506} y={1010} size={68} color={INKM} serif seed={4} min={hook(f, 0.08)} />
      <Hand text="pehla din" f={f} at={t(9) - 1} dur={12} x={CAL.x + 26} y={CAL.y + 2} size={58} color={REDM} serif seed={5} />
      <Hand text="ek galti" f={f} at={t(2) - 1} dur={12} x={560} y={300} size={112} color={REDM} serif seed={2} rotate={-2} />
      <Hand text="poori list" f={f} at={t(12) - 1} dur={10} x={56} y={1312} size={84} color={INKM} serif seed={7} />
      <Hand text="domain" f={f} at={t(14) - 1} dur={10} x={80} y={1454} size={100} color={REDM} serif seed={9} rotate={-1.5} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${burn})`, transformOrigin: "700px 1512px" }}>
        <Hand text="BURN" f={f} at={t(15) - 1} dur={6} x={540} y={1444} size={120} color={REDM} weight={900} seed={6} rotate={-1.5} />
      </div>
    </>
  );
};

const ERASE_TOP = 230;
const ERASE_BOTTOM = 1660;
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

const Tray: React.FC<{ cx: number; top: number; w: number; h: number; f: number; at: number; seed: number; warmAt?: number; warmStep?: number; letters?: number; letterAt?: number }> = ({ cx, top, w, h, f, at, seed, warmAt, warmStep = 1.5, letters = 1, letterAt }) => {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const hatch = warmAt === undefined ? [] : Array.from({ length: 8 }, (_, i) => roughLine([[x0 + 20 + i * ((w - 40) / 7) - 16, top + h - 10], [x0 + 20 + i * ((w - 40) / 7) + 16, top + 14]], seed + i, 1.5, 40));
  return (
    <g>
      {Array.from({ length: letters }, (_, k) => (
        <Envelope key={k} x={cx + (k % 2 ? 8 : -6)} y={top - 4 - k * 84} w={w * 0.66} h={74} f={f} at={(letterAt ?? at) + k * 3} seed={seed + 30 + k} min={f >= (letterAt ?? at) + k * 3 ? 1 : 0} />
      ))}
      {hatch.map((d, i) => (
        <Stroke key={i} d={d} f={f} at={(warmAt ?? 0) + i * warmStep} dur={warmStep * 2} color={ORANGEM} width={13} opacity={0.75} />
      ))}
      <Stroke d={roughLine([[x0 - 14, top - 6], [x0 + 16, top + h], [x1 - 16, top + h], [x1 + 14, top - 6]], seed, 2.5, 40)} f={f} at={at} dur={8} color={INKM} width={12} />
    </g>
  );
};

const GLOBES = [205, 540, 875];

const RightWay: React.FC<{ f: number }> = ({ f }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <Stroke d={roughLine([[80, 452], [460, 444], [850, 456]], 81, 5, 40)} f={f} at={t(18) + 4} dur={10} color={GREENM} width={11} />
      {GLOBES.map((x, i) => (
        <g key={x}>
          <Globe cx={x} cy={890} r={140} f={f} at={ERASE_AT + 14 + i * 4} seed={90 + i * 5} />
          <Stroke d={roughLine([[x, 1036], [x + 3, 1100]], 120 + i, 2, 30)} f={f} at={ERASE_AT + 20 + i * 4} dur={4} color={INKM} width={9} />
          <Tray cx={x} top={1170} w={240} h={140} f={f} at={ERASE_AT + 22 + i * 4} seed={110 + i * 7} letterAt={t(22) - 6 + i * 3} warmAt={t(23) - 4 + i * 6} warmStep={2.5} />
        </g>
      ))}
    </svg>
    <Hand text="Sahi tareeka?" f={f} at={t(16) - 3} dur={18} x={80} y={288} size={130} color={GREENM} serif seed={8} rotate={-1.5} />
    <Hand text="alag sending domains" f={f} at={t(18) - 1} dur={18} x={86} y={470} size={86} color={INKM} serif seed={9} />
    <Hand text="dheere warm" f={f} at={t(23) - 1} dur={16} x={90} y={1360} size={104} color={ORANGEM} serif seed={10} rotate={-1} />
  </>
);

const STICKIES = [
  { label: "SPF", x: 60, rot: -4, at: PAN_B2 + 10, size: 92 },
  { label: "DKIM", x: 375, rot: 3, at: t(25) + 3, size: 80 },
  { label: "DMARC", x: 690, rot: -2, at: t(25) + 9, size: 64 },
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
        <Tick key={s.label} x={s.x + 240} y={708} s={74} f={f} at={t(26) - 1 + i * 4} seed={130 + i} />
      ))}
      <Dashed d={roughLine([[80, LIMIT_Y + 4], [470, LIMIT_Y - 2], [860, LIMIT_Y + 3]], 141, 3, 60)} f={f} at={t(27) - 2} dur={10} color={GREENM} width={10} />
      <Tick x={915} y={LIMIT_Y - 6} s={80} f={f} at={t(27) + 8} seed={160} />
      {LIMIT_X.map((x, i) => (
        <Tray key={x} cx={x} top={1400} w={240} h={140} f={f} at={PAN_B2 + 12 + i * 3} seed={150 + i * 9} letters={3} letterAt={t(26) + 2 + i * 3} />
      ))}
      <Envelope x={760} y={1060} w={150} h={80} f={f} at={t(28) - 4} seed={171} color={INKM} />
      <Cross cx={760} cy={1060} r={62} f={f} at={t(28) + 3} seed={172} width={13} />
    </svg>
    <Hand text="Sahi tareeka?" f={f} at={-99} dur={1} x={80} y={288} size={96} color={GREENM} serif seed={8} rotate={-1.5} min={1} />
    <Hand text="records set" f={f} at={t(25) + 2} dur={12} x={90} y={800} size={92} color={INKM} serif seed={11} />
    <Hand text="safe limit" f={f} at={t(27) - 1} dur={10} x={90} y={900} size={110} color={GREENM} serif seed={12} rotate={-1} />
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
      <Stroke d={roughLine([[80, 1334], [450, 1324], [830, 1338]], 172, 4, 40)} f={f} at={t(33) - 2} dur={10} color={BLUE} width={14} />
    </svg>
    <div style={{ position: "absolute", left: 560, top: 545, width: 130, height: 150, background: STICKY, transform: `rotate(-4deg) scale(${ramp(f, PAN_C + 16, PAN_C + 22, inOut)})`, boxShadow: "0 4px 8px rgba(40,40,30,0.18)" }} />
    <Hand text="Ye sab" f={f} at={PAN_C + 4} dur={10} x={80} y={300} size={120} color={INKM} serif seed={13} rotate={-1} />
    <Hand text="Mail" f={f} at={t(30) - 1} dur={6} x={76} y={800} size={240} color={BLUE} weight={800} seed={14} rotate={-1.5} />
    <Hand text="Infra" f={f} at={t(31) - 1} dur={7} x={76} y={1040} size={240} color={BLUE} weight={800} seed={19} rotate={-1.5} />
    <Hand text="karta hai." f={f} at={t(32) - 1} dur={10} x={90} y={1352} size={118} color={INKM} serif seed={15} />
  </>
);

const ENV = { x: 120, y: 1080, w: 840, h: 520 };
const LETTER = { x: 190, w: 700, h: 700 };

const Reply: React.FC<{ f: number }> = ({ f }) => {
  const L = ENV.x;
  const R = ENV.x + ENV.w;
  const T = ENV.y;
  const B = ENV.y + ENV.h;
  const MX = ENV.x + ENV.w / 2;
  const vY = T + ENV.h * 0.5;
  const open = ramp(f, t(36) - 6, t(36) + 4, inOut);
  const tipY = T + ENV.h * 0.62 + (-260 - ENV.h * 0.62) * open;
  const rise = ramp(f, t(36), t(36) + 18, (x) => 1 - (1 - x) ** 3);
  const top = 1150 - 590 * rise;
  const flap = `M ${L} ${T} L ${MX} ${tipY} L ${R} ${T} Z`;
  const flapEdge = roughLine([[L + 4, T + 2], [MX, tipY], [R - 4, T + 2]], 410, 2, 40);
  const flapFront = tipY >= T + 4;
  const pocket = `M ${L} ${T} L ${MX} ${vY} L ${R} ${T} L ${R} ${B} L ${L} ${B} Z`;
  return (
    <>
      <Hand text="Maya ka reply:" f={f} at={t(34) - 4} dur={16} x={80} y={290} size={120} color={GREENM} serif seed={21} rotate={-1.5} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <rect x={L} y={T} width={ENV.w} height={ENV.h} fill="#ECEAE2" />
        <path d={roughLine([[L - 4, T], [R + 4, T - 2]], 404, 2, 40)} fill="none" stroke={INKM} strokeWidth={13} strokeLinecap="round" />
        {!flapFront ? (
          <g>
            <path d={flap} fill="#F1EFE8" />
            <path d={flapEdge} fill="none" stroke={INKM} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: B - 8, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: LETTER.x, top, width: LETTER.w, height: LETTER.h, background: "#FFFFFF", transform: `rotate(${-1.5 * rise}deg)`, boxShadow: "0 8px 18px rgba(40,40,30,0.12)" }}>
          <svg width={LETTER.w} height={LETTER.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d={roughRect(4, 4, LETTER.w - 8, LETTER.h - 8, 420)} fill="none" stroke={INKM} strokeWidth={8} strokeLinecap="round" />
            <Stroke d={roughLine([[40, 136], [LETTER.w - 40, 132]], 421, 2, 40)} f={f} at={t(36) + 10} dur={6} color="#9AA6C4" width={6} />
          </svg>
          <Hand text="Hi Sam," f={f} at={t(36) + 8} dur={8} x={40} y={42} size={66} color={INKM} serif seed={22} />
          <Hand text="pricing" f={f} at={t(37) - 1} dur={8} x={38} y={150} size={150} color={INKM} weight={800} seed={23} rotate={-1} />
          <Hand text="bhejo." f={f} at={t(38) - 1} dur={8} x={38} y={320} size={150} color={GREENM} weight={800} seed={24} rotate={-1} />
          <Hand text="Maya" f={f} at={t(38) + 6} dur={6} x={420} y={500} size={80} color={INKM} serif seed={25} rotate={-3} />
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={pocket} fill={BOARD} />
        <Stroke d={roughLine([[L + 4, T + 4], [MX, vY], [R - 4, T + 4]], 401, 2, 40)} f={f} at={-99} dur={1} color={INKM} width={11} min={1} />
        <Stroke d={roughLine([[L, T - 4], [L - 2, B], [R + 2, B + 2], [R, T - 2]], 402, 2.5, 40)} f={f} at={-99} dur={1} color={INKM} width={13} min={1} />
        <Stroke d={roughLine([[L + 10, B - 8], [MX, vY + 30], [R - 10, B - 8]], 403, 2, 40)} f={f} at={-99} dur={1} color={INKM} width={8} min={1} opacity={0.5} />
        {flapFront ? (
          <g>
            <path d={flap} fill="#F4F2EC" />
            <path d={flapEdge} fill="none" stroke={INKM} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
        <Tick x={930} y={500} s={100} f={f} at={t(38) + 8} seed={430} width={16} />
      </svg>
    </>
  );
};

const Payoff: React.FC<{ f: number }> = ({ f }) => {
  const at = t(39);
  if (f < at - 6) return null;
  return (
    <Sticky x={60} y={310} w={960} h={1270} rot={-1.5} f={f} at={at} free>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ramp(f, FLIP_AT - 2, FLIP_AT + 4, inOut) }}>
        <Hand text="Safe" f={f} at={at - 6} dur={1} x={70} y={150} size={160} color={INKM} weight={800} seed={16} rotate={-1} min={1} />
        <Hand text="domains." f={f} at={t(40) - 1} dur={10} x={70} y={340} size={160} color={INKM} weight={800} seed={20} rotate={-1} />
        <Hand text="Scalable" f={f} at={t(41) - 1} dur={9} x={70} y={620} size={160} color={INKM} weight={800} seed={17} rotate={-1} />
        <Hand text="sending." f={f} at={t(42) - 1} dur={8} x={70} y={810} size={160} color={INKM} weight={800} seed={18} rotate={-1} />
        <svg width={960} height={1190} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Tick x={570} y={235} s={110} f={f} at={t(40) + 8} seed={200} />
          <Stroke d={roughLine([[70, 1030], [420, 1018], [800, 1034]], 201, 5, 40)} f={f} at={t(42) + 3} dur={8} color={ORANGEM} width={18} />
        </svg>
      </div>
    </Sticky>
  );
};

const GHOSTS = ghostMarks(7, 52, 1300, 6300);

const PageA: React.FC<{ f: number; children: ReactNode }> = ({ f, children }) => {
  if (f >= ERASE_END + 1) return null;
  if (f < ERASE_AT) return <>{children}</>;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(${eraserY(f).toFixed(1)}px -200px -200px -200px)` }}>{children}</div>;
};

export const MarkerBoardGalti: React.FC = () => {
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
                {f >= PAN_D - 2 && f < t(39) ? <Reply f={f} /> : null}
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
          <EndCard reveal="fade" pulseAt={44} origin={[50, 50]} headline={["Pehle din se", "*sahi* setup."]} proof={["Alag sending domains", "Inbox dheere warm", "Records set, safe limit"]} secondary="Link bio mein hai" />
        </Sequence>
      ) : null}
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};
