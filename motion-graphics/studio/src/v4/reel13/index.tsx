import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { SANS } from "../../lib/brand";
import { EndCard } from "./endcard";
import { Arrow, BLUE, BOARD, Cross, Dashed, GREENM, Hand, INKM, ORANGEM, type Pt, REDM, STICKY, Sticky, Stroke, Tick, clamp, ghostMarks, inOut, noise, ramp, roughEllipse, roughLine, roughRect } from "./board";
import { END_AT, t } from "./timing";

const PAGE_B2 = 1900;
const PAGE_C = 3800;
const PAN_B2 = 366;
const PAN_C = 538;
const ERASE_AT = 208;
const ERASE_END = 234;
const FLIP_AT = END_AT - 14;

type CamKey = [number, number];

const CAM_Y: CamKey[] = [
  [0, 0],
  [ERASE_END - 4, 0],
  [ERASE_END + 10, -230],
  [t(16) - 2, -230],
  [t(17) + 12, 0],
  [PAN_B2, 0],
  [PAN_B2 + 18, PAGE_B2 - 330],
  [t(25) - 6, PAGE_B2 - 330],
  [t(26) + 12, PAGE_B2],
  [PAN_C, PAGE_B2],
  [PAN_C + 18, PAGE_C],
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
  const dip = Math.sin(Math.PI * toC) * 0.15;
  const push = 1 + 0.02 * Math.sin(f * 0.012);
  const y = camY(f) + Math.cos(f * 0.027) * 4;
  const speed = Math.abs(camY(f + 0.5) - camY(f - 0.5));
  return { y, x: Math.sin(f * 0.031) * 5, z: push * (1 - dip), blur: Math.min(22, speed * 0.09) };
};

const hook = (f: number, order: number) => ramp(f, -14 + order * 8, -4 + order * 8);

const DOMAIN: Pt = [540, 900];
const RX = 232;
const RY = 192;
const ENVS: Pt[] = [
  [180, 610],
  [900, 610],
  [150, 905],
  [930, 905],
  [185, 1195],
  [895, 1195],
];

const Envelope: React.FC<{ x: number; y: number; w?: number; h?: number; f: number; at: number; seed: number; min?: number; color?: string }> = ({ x, y, w = 150, h = 96, f, at, seed, min = 0, color = INKM }) => (
  <g>
    <Stroke d={roughRect(x - w / 2, y - h / 2, w, h, seed)} f={f} at={at} dur={5} color={color} width={9} min={min} />
    <Stroke d={roughLine([[x - w / 2 + 5, y - h / 2 + 5], [x, y + h * 0.08], [x + w / 2 - 5, y - h / 2 + 5]], seed + 2, 1.5, 30)} f={f} at={at + 4} dur={3} color={color} width={8} min={min} />
  </g>
);

const towardRim = (from: Pt): [Pt, Pt] => {
  const dx = DOMAIN[0] - from[0];
  const dy = DOMAIN[1] - from[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const r = 1 / Math.sqrt((ux / RX) ** 2 + (uy / RY) ** 2);
  return [
    [from[0] + ux * 95, from[1] + uy * 70],
    [DOMAIN[0] - ux * r * 1.06, DOMAIN[1] - uy * r * 1.06],
  ];
};

const pulseAt = (f: number, at: number, amount: number, len = 10) => 1 + amount * Math.sin(Math.PI * clamp((f - at) / len));

const Tokens: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {ENVS.flatMap(([x, y], i) => {
      const [a, b] = towardRim([x, y]);
      return [0, 1].map((wave) => {
        const u = clamp((f - (t(7) + i * 3 + wave * 14)) / 13);
        if (u <= 0 || u >= 1) return null;
        const e = inOut(u);
        const px = a[0] + (b[0] - a[0]) * e;
        const py = a[1] + (b[1] - a[1]) * e;
        const sc = 1 - 0.45 * e;
        return (
          <g key={`${i}-${wave}`} transform={`translate(${px} ${py}) scale(${sc})`} opacity={Math.min(1, (1 - u) * 5)}>
            <rect x={-30} y={-20} width={60} height={40} rx={6} fill="#FFF8EC" stroke={INKM} strokeWidth={5} />
            <path d="M -27 -17 L 0 4 L 27 -17" fill="none" stroke={INKM} strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
      });
    })}
  </g>
);

const WrongWay: React.FC<{ f: number }> = ({ f }) => {
  const hub = pulseAt(f, t(5) - 1, 0.07) * pulseAt(f, t(8) + 14, 0.05);
  const spam = pulseAt(f, t(9) - 1, 0.08) * pulseAt(f, t(10) - 1, 0.1, 8);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${DOMAIN[0]} ${DOMAIN[1]}) scale(${hub}) translate(${-DOMAIN[0]} ${-DOMAIN[1]})`}>
          <Stroke d={roughEllipse(DOMAIN[0], DOMAIN[1], RX, RY, 11)} f={f} at={99999} dur={1} color={INKM} width={14} min={hook(f, 0)} />
        </g>
        {ENVS.map(([x, y], i) => {
          const [a, b] = towardRim([x, y]);
          return (
            <g key={i}>
              <Envelope x={x} y={y} f={f} at={99999} seed={20 + i} min={hook(f, 0.2 + i * 0.04)} />
              <Arrow from={a} to={b} f={f} at={99999} dur={1} color={INKM} width={9} bend={0.06} seed={40 + i} head={32} min={hook(f, 0.4 + i * 0.03)} />
            </g>
          );
        })}
        <Tokens f={f} />
        <g transform={`translate(540 1300) scale(${spam}) translate(-540 -1300)`}>
          <Arrow from={[540, 1100]} to={[540, 1252]} f={f} at={99999} dur={1} color={REDM} width={15} bend={0.04} seed={61} head={46} min={hook(f, 0.62)} />
          <Stroke d={roughRect(320, 1275, 440, 190, 62)} f={f} at={99999} dur={1} color={REDM} width={14} min={hook(f, 0.72)} />
        </g>
        <Cross cx={DOMAIN[0]} cy={DOMAIN[1]} r={150} f={f} at={t(10) - 1} seed={70} width={22} />
      </svg>
      <Hand text="saare emails" f={f} at={99999} dur={1} x={400} y={452} size={92} color={INKM} serif seed={5} rotate={-2} min={hook(f, 0.3)} />
      <Hand text="ek domain" f={f} at={99999} dur={1} x={404} y={860} size={68} color={INKM} serif seed={4} min={hook(f, 0.1)} />
      <Hand text="seedha" f={f} at={99999} dur={1} x={290} y={1124} size={72} color={REDM} serif seed={7} min={hook(f, 0.66)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${spam})`, transformOrigin: "540px 1370px" }}>
        <Hand text="SPAM" f={f} at={99999} dur={1} x={378} y={1296} size={116} color={REDM} weight={900} seed={6} rotate={-1.5} min={hook(f, 0.8)} />
      </div>
    </>
  );
};

const ERASE_TOP = 230;
const ERASE_BOTTOM = 1600;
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

const GLOBES = [200, 520, 840];

const RightWay: React.FC<{ f: number }> = ({ f }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <Stroke d={roughLine([[80, 452], [460, 444], [850, 456]], 81, 5, 40)} f={f} at={t(12) + 6} dur={10} color={GREENM} width={11} />
      {GLOBES.map((x, i) => (
        <g key={x}>
          <Globe cx={x} cy={860} r={130} f={f} at={t(12) + 4 + i * 6} seed={90 + i * 5} />
          <Stroke d={roughLine([[x, 995], [x + 3, 1052]], 120 + i, 2, 30)} f={f} at={t(17) - 6 + i * 4} dur={4} color={INKM} width={9} />
          <Tray cx={x} top={1102} w={220} h={120} f={f} at={t(17) - 4 + i * 4} seed={110 + i * 7} warmAt={t(19) - 2 + i * 5} />
        </g>
      ))}
    </svg>
    <Hand text="Sahi tareeka?" f={f} at={t(11) - 3} dur={18} x={80} y={288} size={130} color={GREENM} serif seed={8} rotate={-1.5} />
    <Hand text="alag alag domains" f={f} at={t(13) - 1} dur={16} x={90} y={470} size={92} color={INKM} serif seed={9} />
    <Hand text="pehle warm" f={f} at={t(18) - 1} dur={12} x={90} y={1268} size={92} color={ORANGEM} serif seed={10} rotate={-1} />
  </>
);

const STICKIES = [
  { label: "SPF", x: 60, rot: -4, at: t(20) + 1, size: 92 },
  { label: "DKIM", x: 375, rot: 3, at: t(21) - 1, size: 80 },
  { label: "DMARC", x: 690, rot: -2, at: t(22) - 1, size: 64 },
];
const LIMIT_Y = 1075;
const LIMIT_X = [210, 500, 790];

const Rules: React.FC<{ f: number }> = ({ f }) => (
  <>
    {STICKIES.map((s, i) => (
      <Sticky key={s.label} x={s.x} y={430} w={300} h={280} rot={s.rot} f={f} at={s.at}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: s.size, color: INKM, transform: `rotate(${(noise(i + 3) - 0.5) * 4}deg) translateY(-14px)`, display: "inline-block" }}>{s.label}</span>
      </Sticky>
    ))}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {STICKIES.map((s, i) => (
        <Tick key={s.label} x={s.x + 240} y={668} s={74} f={f} at={t(23) - 1 + i * 4} seed={130 + i} />
      ))}
      <Dashed d={roughLine([[80, LIMIT_Y + 4], [470, LIMIT_Y - 2], [860, LIMIT_Y + 3]], 141, 3, 60)} f={f} at={t(29) - 2} dur={10} color={GREENM} width={10} />
      <Tick x={915} y={LIMIT_Y - 6} s={80} f={f} at={t(29) + 6} seed={160} />
      {LIMIT_X.map((x, i) => (
        <Tray key={x} cx={x} top={1300} w={230} h={130} f={f} at={t(26) - 4 + i * 3} seed={150 + i * 9} letters={3} letterAt={t(26) + i * 3} />
      ))}
      <Envelope x={760} y={985} w={150} h={80} f={f} at={t(28) + 2} seed={171} color={INKM} />
      <Cross cx={760} cy={985} r={62} f={f} at={t(29) + 1} seed={172} width={13} />
    </svg>
    <Hand text="Sahi tareeka?" f={f} at={-99} dur={1} x={80} y={288} size={96} color={GREENM} serif seed={8} rotate={-1.5} min={1} />
    <Hand text="har inbox ki" f={f} at={t(25) - 1} dur={10} x={90} y={760} size={92} color={INKM} serif seed={11} />
    <Hand text="safe limit" f={f} at={t(28) - 1} dur={10} x={90} y={860} size={110} color={GREENM} serif seed={12} rotate={-1} />
  </>
);

const Brand: React.FC<{ f: number }> = ({ f }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <Stroke d={roughRect(70, 470, 860, 300, 171)} f={f} at={t(31) - 2} dur={16} color={BLUE} width={15} />
      <Globe cx={190} cy={620} r={78} f={f} at={t(31) + 2} seed={180} />
      <Tray cx={400} top={600} w={150} h={90} f={f} at={t(31) + 6} seed={184} warmAt={t(32) - 2} />
      <Stroke d={roughLine([[740, 690], [905, 690]], 190, 2, 40)} f={f} at={t(32) + 4} dur={5} color={GREENM} width={8} />
      {[0, 1].map((k) => (
        <Stroke key={k} d={roughRect(760 + k * 70, 710, 44, 60, 191 + k)} f={f} at={t(32) + 6 + k * 2} dur={4} color={INKM} width={8} />
      ))}
      <Stroke d={roughLine([[80, 1334], [450, 1324], [830, 1338]], 172, 4, 40)} f={f} at={t(34) + 8} dur={10} color={BLUE} width={14} />
    </svg>
    <div style={{ position: "absolute", left: 560, top: 545, width: 130, height: 150, background: STICKY, transform: `rotate(-4deg) scale(${ramp(f, t(32) - 2, t(32) + 4, inOut)})`, boxShadow: "0 4px 8px rgba(40,40,30,0.18)" }} />
    <Hand text="Ye poora setup" f={f} at={PAN_C + 10} dur={14} x={80} y={300} size={112} color={INKM} serif seed={13} rotate={-1} />
    <Hand text="Mail" f={f} at={t(33) - 1} dur={6} x={76} y={800} size={240} color={BLUE} weight={800} seed={14} rotate={-1.5} />
    <Hand text="Infra" f={f} at={t(34) - 1} dur={7} x={76} y={1040} size={240} color={BLUE} weight={800} seed={19} rotate={-1.5} />
    <Hand text="karta hai." f={f} at={t(35) - 1} dur={10} x={90} y={1352} size={118} color={INKM} serif seed={15} />
  </>
);

const Payoff: React.FC<{ f: number }> = ({ f }) => {
  const at = t(37);
  if (f < at - 6) return null;
  return (
    <Sticky x={60} y={300} w={960} h={1190} rot={-1.5} f={f} at={at} free>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ramp(f, FLIP_AT - 2, FLIP_AT + 4, inOut) }}>
        <Hand text="Safe" f={f} at={at - 6} dur={1} x={70} y={120} size={160} color={INKM} weight={800} seed={16} rotate={-1} min={1} />
        <Hand text="domains." f={f} at={t(38) - 1} dur={10} x={70} y={300} size={160} color={INKM} weight={800} seed={20} rotate={-1} />
        <Hand text="Scalable" f={f} at={t(39) - 1} dur={9} x={70} y={540} size={160} color={INKM} weight={800} seed={17} rotate={-1} />
        <Hand text="sending." f={f} at={t(40) - 1} dur={9} x={70} y={720} size={160} color={INKM} weight={800} seed={18} rotate={-1} />
        <svg width={960} height={1190} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Tick x={570} y={205} s={110} f={f} at={t(38) + 8} seed={200} />
          <Stroke d={roughLine([[70, 930], [420, 918], [800, 934]], 201, 5, 40)} f={f} at={t(40) + 6} dur={10} color={ORANGEM} width={18} />
        </svg>
      </div>
    </Sticky>
  );
};

const GHOSTS = ghostMarks(7, 34, 1300, 4400);

const PageA: React.FC<{ f: number; children: ReactNode }> = ({ f, children }) => {
  if (f >= ERASE_END + 1) return null;
  if (f < ERASE_AT) return <>{children}</>;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(${eraserY(f).toFixed(1)}px -200px -200px -200px)` }}>{children}</div>;
};

export const MarkerBoard: React.FC = () => {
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
              <svg width={1300} height={4400} style={{ position: "absolute", left: -110, top: -200, overflow: "visible" }}>
                {GHOSTS.map((d, i) => (
                  <path key={i} d={d} fill="none" stroke={i % 3 === 0 ? "#9AA6C4" : "#B4B4AE"} strokeWidth={10 + (i % 4) * 4} strokeLinecap="round" opacity={0.07} />
                ))}
              </svg>
              <PageA f={f}>
                <Hand text="Chalo," f={f} at={3} dur={14} x={80} y={286} size={150} color={ORANGEM} serif seed={1} rotate={-3} />
                <WrongWay f={f} />
              </PageA>
              <Scrubber f={f} />
              {f >= t(11) - 4 ? <RightWay f={f} /> : null}
              <div style={{ position: "absolute", left: 0, top: PAGE_B2, width: 1080, height: 1920 }}>{f >= PAN_B2 - 2 ? <Rules f={f} /> : null}</div>
              <div style={{ position: "absolute", left: 0, top: PAGE_C, width: 1080, height: 1920 }}>
                {f >= PAN_C - 2 ? <Brand f={f} /> : null}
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
          <EndCard reveal="fade" pulseAt={44} origin={[50, 50]} headline={["Cold email,", "set up *right.*"]} proof={["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} secondary="Link bio mein hai" />
        </Sequence>
      ) : null}
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};
