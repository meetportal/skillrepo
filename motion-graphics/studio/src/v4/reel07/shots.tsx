import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { C, SANS, SERIF } from "../../lib/brand";
import { clamp, expoOut, mix } from "../../v3/motion";
import { CUT, t } from "./timing";
import { boil, Envelope, KRAFT, paperFill, PINK, Ransom, rnd, Scrap, shadowOf, slap, SPECK, Strip, Tape, WHITE } from "./paper";

const BLACK_PAPER = "#1C1C24";
const SKY_PAPER = "#C9D6EA";
const WARM = ["#F4C424", "#F09C48", "#F05468"];

const svgUrl = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

const STAMP_MASK = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='0.09' numOctaves='3' seed='11' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3 0 0 0 2.75'/></filter><rect width='100%' height='100%' filter='url(#m)'/></svg>",
);

export const Page = ({ color, f, from, children, speck = 0.55, push = 0.00012 }: { color: string; f: number; from: number; children: ReactNode; speck?: number; push?: number }) => (
  <AbsoluteFill style={{ background: paperFill(color), overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: SPECK, opacity: speck }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,36,12,0.22) 100%)" }} />
    <AbsoluteFill style={{ transform: `scale(${1 + Math.max(0, f - from) * push})` }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

const DomainCard = ({ f, at, x, y, w, rot, seed, label, color = WHITE, size = 64, dot, boilAmount }: { f: number; at?: number; x: number; y: number; w: number; rot: number; seed: number; label: string; color?: string; size?: number; dot?: string; boilAmount?: number }) => (
  <Scrap f={f} at={at} x={x} y={y} w={w} h={size * 2.6} color={color} rot={rot} seed={seed} rough={5} edges={[false, false, false, false]} rim={false} boilAmount={boilAmount ?? (size < 60 ? 0 : 0.5)}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.35, fontFamily: SANS, fontWeight: 800, fontSize: size, color: C.ink, letterSpacing: "-0.01em" }}>
      {dot && <div style={{ width: size * 0.42, height: size * 0.42, borderRadius: "50%", background: dot, flexShrink: 0 }} />}
      {label}
    </div>
  </Scrap>
);

const ENVELOPES = [
  { x: 290, y: 690, r: -14 },
  { x: 780, y: 720, r: 11 },
  { x: 520, y: 640, r: 4 },
  { x: 330, y: 960, r: 9 },
  { x: 760, y: 990, r: -10 },
  { x: 560, y: 1030, r: -3 },
  { x: 470, y: 800, r: 16 },
  { x: 640, y: 860, r: -18 },
];

const STRIKES: [number, number, number, number][] = [
  [220, 760, 860, 1150],
  [240, 1170, 850, 790],
  [300, 960, 830, 1010],
];

const Scribble = ({ f, at }: { f: number; at: number }) => {
  if (f < at) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: shadowOf(0, 0.4) }}>
      {STRIKES.map(([x0, y0, x1, y1], i) => {
        const p = clamp((f - at - i * 4) / 4);
        if (p <= 0) return null;
        const mx = (x0 + x1) / 2 + (rnd(i, 3) - 0.5) * 40;
        const my = (y0 + y1) / 2 + (rnd(i, 4) - 0.5) * 40;
        const d = `M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`;
        return <path key={i} d={d} fill="none" stroke={PINK} strokeWidth={30 - i * 4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.95} />;
      })}
    </svg>
  );
};

export const Hook = ({ f }: { f: number }) => {
  const shake = f >= t(6) && f < t(6) + 6 ? boil(f, 99, 7) : { dx: 0, dy: 0, r: 0 };
  return (
    <Page color={KRAFT} f={f} from={0}>
      <AbsoluteFill style={{ transform: `translate(${shake.dx}px, ${shake.dy}px) rotate(${shake.r * 0.3}deg)` }}>
        <Scrap f={f} x={300} y={960} w={660} h={860} color={"#9CC0EA"} rot={-5} seed={1} rough={9} />
        <Scrap f={f} x={790} y={1100} w={520} h={740} color={BLACK_PAPER} rot={4} seed={2} rough={9} />
        <Tape f={f} at={2} x={110} y={600} rot={-38} seed={3} />
        <Ransom f={f} at={-6} text="EK DOMAIN" x={540} y={330} size={96} seed={10} palette={[WHITE, C.ink, C.warning, PINK, "#9CC0EA"]} />
        <Ransom f={f} at={t(3) - 2} text="SAARI SENDING?" x={540} y={480} size={78} seed={40} palette={[WHITE, C.ink, C.warning, C.success, WHITE]} />
        <DomainCard f={f} at={t(1)} x={540} y={900} w={700} rot={-2} seed={4} label="yourbrand.com" size={70} boilAmount={0} />
        <Tape f={f} at={t(1) + 4} x={205} y={812} w={140} rot={-34} seed={5} />
        {ENVELOPES.map((e, i) => (
          <Scrap key={i} f={f} at={t(4) - 4 + i * 4 - ((t(4) - 4 + i * 4) % 2)} x={e.x} y={e.y + 118} w={240} h={158} color={WHITE} rot={e.r} seed={20 + i} rough={4} edges={[false, false, false, false]} rim={false} dir={i % 2 ? 1 : -1}>
            <Envelope w={240} h={158} />
          </Scrap>
        ))}
        <Scribble f={f} at={t(5) - (t(5) % 2)} />
        <Ransom f={f} at={t(5) - (t(5) % 2)} text="YAHI" x={420} y={1272} size={84} seed={70} palette={[WHITE, C.warning, WHITE]} lean={0.7} />
        <Ransom f={f} at={t(6) - (t(6) % 2)} text="GALTI" x={560} y={1414} size={156} seed={80} palette={[PINK, C.ink, WHITE, C.warning]} stagger={2} />
      </AbsoluteFill>
    </Page>
  );
};

const CHAR = "#17110F";
const EMBER = ["#F4C424", "#F09C48", "#FFE08A"];

const flamePoly = (cx: number, by: number, w: number, h: number, seed: number, hold: number, tongues: number) => {
  const tips = Array.from({ length: tongues }, (_, k) => {
    const u = (k + 0.5) / tongues;
    return {
      c: (u - 0.5) * w * 0.86 + (rnd(seed + k * 3, hold + 1) - 0.5) * (w / tongues) * 0.35,
      hgt: h * (0.5 + 0.5 * Math.sin(u * Math.PI)) * (0.72 + 0.36 * rnd(seed + k, hold)),
      half: (w / tongues) * (0.95 + 0.25 * rnd(seed + k, hold + 5)),
    };
  });
  const pts: [number, number][] = [[cx - w / 2, by]];
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + (w * i) / n;
    const edge = Math.min(1, (w / 2 - Math.abs(x)) / (w * 0.12));
    let y = h * 0.2 * edge;
    for (const tp of tips) {
      const d = Math.abs(x - tp.c) / tp.half;
      if (d < 1) y = Math.max(y, tp.hgt * Math.pow(1 - d, 0.75) * (1 - 0.25 * d) * (0.6 + 0.4 * edge));
    }
    pts.push([cx + x, by - y - (rnd(i * 0.7 + seed, hold) - 0.5) * 5]);
  }
  pts.push([cx + w / 2, by]);
  return pts;
};

const polyCss = (pts: [number, number][], scale = 1, ox = 0, oy = 0) =>
  `polygon(${pts.map(([x, y]) => `${(ox + (x - ox) * scale).toFixed(1)}px ${(oy + (y - oy) * scale).toFixed(1)}px`).join(",")})`;

const Flames = ({ f, grow, cx, by, w, h }: { f: number; grow: number; cx: number; by: number; w: number; h: number }) => {
  if (grow <= 0.01) return null;
  const hold = Math.floor(f / 2);
  const layers = [
    { c: C.danger, w: 1, h: 1, n: 4 },
    { c: C.accent, w: 0.74, h: 0.72, n: 3 },
    { c: C.warning, w: 0.46, h: 0.46, n: 2 },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, filter: shadowOf(0.3, 0.8) }}>
      {layers.map((l, i) => {
        const pts = flamePoly(cx, by, w * l.w, h * l.h * grow, i * 10, hold, l.n);
        return (
          <div key={l.c}>
            <div style={{ position: "absolute", inset: 0, background: paperFill(WHITE, false), clipPath: polyCss(pts, 1.035, cx, by) }} />
            <div style={{ position: "absolute", inset: 0, background: paperFill(l.c), clipPath: polyCss(pts) }} />
          </div>
        );
      })}
    </div>
  );
};

const Embers = ({ f, from, to }: { f: number; from: number; to: number }) => (
  <>
    {Array.from({ length: 18 }, (_, i) => {
      const at = from + Math.floor(rnd(i, 1) * (to - from));
      const l = (f - at) / 26;
      if (l <= 0 || l >= 1) return null;
      const x = 240 + rnd(i, 2) * 600 + Math.sin(l * 6 + i) * 30;
      const y = 1020 - l * (360 + rnd(i, 3) * 200);
      const sz = 10 + rnd(i, 4) * 12;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz * 0.8, background: EMBER[i % 3], transform: `rotate(${rnd(i, 5) * 90 + Math.floor(f / 2) * 25}deg)`, opacity: 1 - l * l, boxShadow: "0 0 10px rgba(244,156,72,0.8)" }} />;
    })}
  </>
);

const Smoke = ({ f, at }: { f: number; at: number }) => (
  <>
    {[
      { x: 420, y: 900, s: 1.2 },
      { x: 680, y: 880, s: 1.05 },
      { x: 550, y: 800, s: 1.3 },
    ].map((p, i) => {
      const l = (f - at - i * 4) / 34;
      if (l <= 0 || l >= 1) return null;
      const sc = p.s * (0.55 + l * 0.8);
      return (
        <svg key={i} width={420} height={300} style={{ position: "absolute", left: p.x - 210, top: p.y - 150 - l * 90, transform: `scale(${sc})`, opacity: 0.9 * (1 - l), filter: shadowOf(0.2, 0.5), overflow: "visible" }}>
          <g fill="#8C8893" stroke={WHITE} strokeWidth={5}>
            <circle cx={150} cy={170} r={70} />
            <circle cx={230} cy={130} r={88} />
            <circle cx={300} cy={180} r={62} />
            <circle cx={210} cy={200} r={66} />
          </g>
          <g fill="#8C8893">
            <circle cx={150} cy={170} r={67} />
            <circle cx={230} cy={130} r={85} />
            <circle cx={300} cy={180} r={59} />
            <circle cx={210} cy={200} r={63} />
          </g>
        </svg>
      );
    })}
  </>
);

const splitPts = (w: number, h: number, side: -1 | 1, seed: number, inset: number): [number, number][] => {
  const pts: [number, number][] = [];
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const y = (h * i) / n;
    const x = w * 0.5 + (rnd(seed + i * 0.61, 4) - 0.5) * 34 + Math.sin(i * 0.9) * 10 + side * -inset;
    pts.push([x, y]);
  }
  const edge: [number, number][] = side < 0 ? [[0, h], [0, 0]] : [[w, h], [w, 0]];
  return [...pts, ...edge];
};

const charBand = (w: number, h: number, level: number, hold: number) => {
  const pts: [number, number][] = [[0, h + 4]];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const x = (w * i) / n;
    const y = h - level * h * (0.75 + 0.5 * rnd(i * 0.37, 11)) - (rnd(i, hold) - 0.5) * 6;
    pts.push([x, y]);
  }
  pts.push([w, h + 4]);
  return pts;
};

const CARD_W = 820;
const CARD_H = 210;

const BurningCard = ({ f }: { f: number }) => {
  const w = CARD_W;
  const h = CARD_H;
  const burn = clamp((f - t(9)) / 22);
  const split = expoOut(clamp((f - (t(11) - 2)) / 10));
  const halves: (-1 | 1)[] = [-1, 1];
  const hold = Math.floor(f / 2);
  const glow = burn > 0 && burn < 1 ? 1 : burn >= 1 ? Math.max(0, 1 - (f - t(9) - 22) / 30) : 0;
  return (
    <div style={{ position: "absolute", left: 540 - w / 2, top: 960 - h / 2, width: w, height: h }}>
      {halves.map((side) => {
        const b = boil(f, side * 7, 0.5);
        return (
          <div
            key={side}
            style={{
              position: "absolute",
              inset: 0,
              transform: `translate(${b.dx + side * split * 150}px, ${b.dy + split * (side < 0 ? 40 : 80)}px) rotate(${-2 + side * split * 15 + b.r}deg)`,
              filter: shadowOf(split * 0.4),
            }}
          >
            <div style={{ position: "absolute", inset: 0, background: split > 0 ? CHAR : paperFill(WHITE, false), clipPath: polyCss(splitPts(w, h, side, 3, 0)), boxShadow: "none" }} />
            {split > 0 && <div style={{ position: "absolute", inset: 0, background: C.accent, opacity: glow, clipPath: polyCss(splitPts(w, h, side, 4, 3)) }} />}
            <div style={{ position: "absolute", inset: 0, clipPath: polyCss(splitPts(w, h, side, 5, split > 0 ? 9 : 5)), overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, background: paperFill(WHITE) }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 82, color: C.ink, letterSpacing: "-0.01em" }}>yourbrand.com</div>
              {burn > 0 && (
                <div style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 -4px 3px rgba(244,156,72,${glow})) drop-shadow(0 -2px 8px rgba(240,84,104,${glow * 0.8}))` }}>
                  <div style={{ position: "absolute", inset: 0, background: `${paperFill(CHAR, false)}`, clipPath: polyCss(charBand(w, h, burn * 0.62, hold)) }} />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const SpamBin = ({ f, at }: { f: number; at: number }) => (
  <>
    <Scrap f={f} at={at} x={540} y={1250} w={780} h={330} color={PINK} rot={1.5} seed={60} rough={8}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 26, height: 16, background: "rgba(20,24,40,0.18)" }} />
    </Scrap>
    <Ransom f={f} at={at} text="SPAM" x={540} y={1275} size={150} seed={63} palette={[WHITE, C.ink, WHITE, C.warning]} />
  </>
);

const FALLERS = [
  { x: 380, r: -24 },
  { x: 650, r: 18 },
  { x: 500, r: -8 },
  { x: 720, r: 30 },
  { x: 430, r: 12 },
];

export const Burn = ({ f }: { f: number }) => {
  const grow = clamp((f - t(9) + 4) / 8) * (1 - clamp((f - t(12)) / 10));
  const hold = Math.floor(f / 2);
  const binAt = t(13) - 6 - ((t(13) - 6) % 2);
  return (
    <Page color={BLACK_PAPER} f={f} from={t(9)} speck={0.08} push={0.0011}>
      <Strip f={f} at={CUT.burn - 6} x={540} y={330} seed={50} width={760} parts={[{ text: "Domain" }, { text: "jal jaata hai", accent: PINK }]} />
      <Flames f={f} grow={grow * (0.94 + 0.06 * rnd(hold, 3))} cx={540} by={1060} w={1000} h={620} />
      <Embers f={f} from={t(9)} to={t(12) + 6} />
      <BurningCard f={f} />
      {f < t(11) - 2 && <Flames f={f} grow={clamp((f - t(9) - 4) / 8)} cx={540} by={1075} w={800} h={160} />}
      <Smoke f={f} at={t(12) - 2} />
      {FALLERS.map((e, i) => {
        const at = t(12) + i * 4;
        const p = clamp((f - at) / 14);
        if (p <= 0) return null;
        const y = mix(470, 1230, p * p);
        return (
          <Scrap key={i} f={f} x={e.x} y={y} w={210} h={138} color={WHITE} rot={e.r + p * e.r} seed={80 + i} rough={4} edges={[false, false, false, false]} rim={false} lift={0.35}>
            <Envelope w={210} h={138} />
          </Scrap>
        );
      })}
      <SpamBin f={f} at={binAt} />
    </Page>
  );
};

const DOMAINS = [
  { label: "yourbrand.co", x: 500, y: 880, r: -4, dot: C.success },
  { label: "getyourbrand.com", x: 580, y: 1080, r: 3, dot: C.brandBlue },
  { label: "tryyourbrand.com", x: 520, y: 1280, r: -2, dot: C.accent },
];

const Group = ({ k, dy = 0, children }: { k: number; dy?: number; children: ReactNode }) => (
  <AbsoluteFill style={{ transform: `translateY(${dy}px) scale(${k})`, transformOrigin: "540px 900px" }}>{children}</AbsoluteFill>
);

export const Infra = ({ f }: { f: number }) => (
  <Page color={C.cream} f={f} from={CUT.infra}>
    <Scrap f={f} x={880} y={330} w={420} h={300} color={"#9CC0EA"} rot={8} seed={90} rough={9} boilAmount={0.5} />
    <Scrap f={f} x={130} y={1560} w={460} h={380} color={C.warning} rot={-6} seed={91} rough={9} boilAmount={0.5} />
    <Group k={1.16}>
    <Ransom f={f} at={CUT.infra - 4} text="MAIL INFRA" x={540} y={520} size={124} maxWidth={800} seed={100} palette={[C.brandBlue, WHITE, C.ink, "#9CC0EA", C.brandBlue]} />
    <Strip f={f} at={CUT.infra + 2} x={540} y={680} seed={101} width={620} rot={1.5} parts={[{ text: "alag alag", accent: C.brandBlue }, { text: "domains" }]} size={52} />
    {DOMAINS.map((d, i) => {
      const at = [CUT.infra + 4, CUT.infra + 8, CUT.infra + 12][i]!;
      return (
        <div key={d.label}>
          <DomainCard f={f} at={at - (at % 2)} x={d.x} y={d.y} w={640} rot={d.r} seed={110 + i} label={d.label} size={52} dot={d.dot} />
          <Tape f={f} at={at - (at % 2) + 4} x={d.x - 338} y={d.y - 72} w={120} rot={-35 + i * 8} seed={120 + i} />
        </div>
      );
    })}
    </Group>
  </Page>
);

const Sun = ({ f, at, x, y, r, seed }: { f: number; at: number; x: number; y: number; r: number; seed: number }) => {
  const pose = slap(f, at);
  if (!pose) return null;
  const rise = expoOut(clamp((f - at) / 12));
  const spin = Math.floor(f / 4) * 7.5;
  const rays = 12;
  const b = boil(f, seed);
  return (
    <svg width={r * 4} height={r * 4} style={{ position: "absolute", left: x - r * 2 + b.dx, top: y - r * 2 + (1 - rise) * 120 + b.dy, transform: `scale(${pose.s})`, filter: shadowOf(pose.lift, 0.7), overflow: "visible" }}>
      <g transform={`translate(${r * 2} ${r * 2}) rotate(${spin})`}>
        {Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2;
          const a1 = a - 0.13;
          const a2 = a + 0.13;
          const ro = r * (1.62 + 0.18 * rnd(seed + i, Math.floor(f / 2)));
          return <path key={i} d={`M ${Math.cos(a1) * r * 1.08} ${Math.sin(a1) * r * 1.08} L ${Math.cos(a) * ro} ${Math.sin(a) * ro} L ${Math.cos(a2) * r * 1.08} ${Math.sin(a2) * r * 1.08} Z`} fill={C.accent} />;
        })}
        <circle r={r} fill={C.warning} />
        <circle r={r * 0.62} fill="#F8D650" />
      </g>
    </svg>
  );
};

const INBOXES = [
  { x: 330, y: 860, r: -3 },
  { x: 740, y: 1120, r: 3 },
  { x: 340, y: 1380, r: -2 },
];

export const Warm = ({ f }: { f: number }) => {
  const warmAt = t(24) - (t(24) % 2);
  const warmth = 0.15 + 0.85 * clamp((f - CUT.warm) / (warmAt + 16 - CUT.warm));
  return (
    <Page color={SKY_PAPER} f={f} from={CUT.warm}>
      <AbsoluteFill style={{ background: `rgba(246,196,120,${warmth * 0.42})` }} />
      <Group k={1.15} dy={40}>
      <Strip f={f} at={CUT.warm - 4} x={540} y={320} seed={130} width={520} rot={-2} parts={[{ text: "har" }, { text: "inbox", accent: C.brandBlue }]} />
      <Ransom f={f} at={warmAt} text="WARM" x={540} y={500} size={150} seed={140} palette={[C.accent, C.warning, PINK, WHITE]} />
      {INBOXES.map((b, i) => (
        <Sun key={`s${i}`} f={f} at={warmAt + 2 + i * 4} x={b.x + (i === 1 ? -200 : 200)} y={b.y - 100} r={92} seed={150 + i} />
      ))}
      {INBOXES.map((b, i) => {
        const at = CUT.warm - 6 + i * 2;
        return (
          <div key={`b${i}`}>
            <Scrap f={f} at={at} x={b.x} y={b.y} w={460} h={200} color={warmth > 0.5 ? "#FFF3DC" : WHITE} rot={b.r} seed={160 + i} rough={4} edges={[false, false, false, false]} rim={false} boilAmount={0}>
              <div style={{ position: "absolute", left: 30, top: 26, width: 120, height: 80 }}>
                <Envelope w={120} h={80} />
              </div>
              <div style={{ position: "absolute", left: 172, top: 34, fontFamily: SANS, fontWeight: 700, fontSize: 54, color: C.ink }}>inbox</div>
              <div style={{ position: "absolute", left: 30, right: 30, bottom: 24, height: 20, background: "rgba(20,24,40,0.12)" }}>
                <div style={{ height: "100%", width: `${warmth * 100}%`, background: C.accent }} />
              </div>
            </Scrap>
          </div>
        );
      })}
      </Group>
    </Page>
  );
};

const ticketPoly = (w: number, h: number) => {
  const pts: [number, number][] = [[0, 0], [w, 0]];
  const r = 30;
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / n;
    pts.push([w - Math.cos(a) * r, h / 2 + Math.sin(a) * r]);
  }
  pts.push([w, h], [0, h]);
  for (let i = 0; i <= n; i++) {
    const a = Math.PI / 2 - (Math.PI * i) / n;
    pts.push([Math.cos(a) * r, h / 2 + Math.sin(a) * r]);
  }
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
};

const Ticket = ({ f, at, labelAt, y, label, side, seed, stampAt }: { f: number; at: number; labelAt: number; y: number; label: string; side: -1 | 1; seed: number; stampAt: number }) => {
  const lk = expoOut(clamp((f - labelAt) / 6));
  const p = expoOut(clamp((f - at) / 8));
  if (f < at) return null;
  const w = 760;
  const h = 210;
  const b = { dx: 0, dy: 0, r: 0 };
  const hit = f >= stampAt && f < stampAt + 4 ? 6 : 0;
  const stamp = slap(f, stampAt, -1);
  return (
    <div style={{ position: "absolute", left: 540 - w / 2 + (1 - p) * side * 900 + b.dx, top: y - h / 2 + b.dy + hit, width: w, height: h, transform: `rotate(${side * -2 + (1 - p) * side * 10 + b.r}deg)`, filter: shadowOf(p < 1 ? 0.5 : 0) }}>
      <div style={{ position: "absolute", inset: 0, background: paperFill(C.cream), clipPath: ticketPoly(w, h) }}>
        <div style={{ position: "absolute", left: 140, top: 18, bottom: 18, borderLeft: `5px dashed rgba(20,24,40,0.35)` }} />
        <div style={{ position: "absolute", left: 36, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 44, color: C.brandBlue }}>dns</div>
        <div style={{ position: "absolute", left: 168, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.ink, letterSpacing: "-0.02em", clipPath: `inset(-10% ${(1 - lk) * 100}% -10% -4%)`, opacity: lk > 0 ? 1 : 0 }}>{label}</div>
      </div>
      {stamp && (
        <div
          style={{
            position: "absolute",
            left: 500,
            top: 58,
            padding: "4px 16px",
            border: `7px solid ${C.success}`,
            borderRadius: 18,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 48,
            color: C.success,
            transform: `rotate(${-9 + stamp.r}deg) scale(${stamp.s})`,
            maskImage: STAMP_MASK,
            WebkitMaskImage: STAMP_MASK,
            opacity: 0.92,
          }}
        >
          <svg width={38} height={38} viewBox="0 0 24 24">
            <path d="M4 12.5 L10 18 L20 6" fill="none" stroke={C.success} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          SET
        </div>
      )}
    </div>
  );
};

export const Auth = ({ f }: { f: number }) => {
  const s = t(30) - (t(30) % 2);
  return (
    <Page color={KRAFT} f={f} from={CUT.auth}>
      <Scrap f={f} x={150} y={380} w={420} h={520} color={C.ink} rot={-7} seed={170} rough={9} boilAmount={0.5} />
      <Scrap f={f} x={960} y={1560} w={480} h={420} color={C.success} rot={6} seed={171} rough={9} boilAmount={0.5} />
      <Group k={1.1}>
        <Ticket f={f} at={CUT.auth} labelAt={CUT.auth + 2} y={600} label="SPF" side={-1} seed={180} stampAt={s} />
        <Ticket f={f} at={CUT.auth + 4} labelAt={CUT.auth + 6} y={880} label="DKIM" side={1} seed={181} stampAt={s + 6} />
        <Ticket f={f} at={CUT.auth + 8} labelAt={CUT.auth + 10} y={1160} label="DMARC" side={-1} seed={182} stampAt={s + 12} />
        <Tape f={f} at={t(27) + 6} x={168} y={500} rot={-30} seed={183} w={120} />
        <Tape f={f} at={t(29) + 6} x={918} y={1062} rot={32} seed={184} w={120} />
        <Strip f={f} at={s - 2} x={540} y={1380} seed={185} width={560} rot={-1.5} parts={[{ text: "set" }, { text: "karta hai", accent: C.success }]} />
      </Group>
    </Page>
  );
};

export const Limit = ({ f }: { f: number }) => {
  const moveAt = CUT.limit + 6;
  const m = clamp((f - moveAt) / 12);
  const c = 1.9;
  const ease = m < 0.5 ? (Math.pow(2 * m, 2) * ((c + 1) * 2 * m - c)) / 2 : (Math.pow(2 * m - 2, 2) * ((c + 1) * (m * 2 - 2) + c) + 2) / 2;
  const kx = mix(860, 300, ease);
  const zone = kx < 450 ? C.success : kx < 700 ? C.warning : PINK;
  const sendAt = t(37) - (t(37) % 2);
  const kb = { dx: 0, dy: 0 };
  return (
    <Page color={C.cream} f={f} from={CUT.limit}>
      <Scrap f={f} x={920} y={300} w={420} h={330} color={PINK} rot={7} seed={200} rough={9} boilAmount={0.5} />
      <Group k={1.14} dy={10}>
      <Ransom f={f} at={t(34) - (t(34) % 2) - 2} text="SAFE LIMIT" x={540} y={470} size={118} maxWidth={820} seed={205} palette={[C.success, WHITE, C.ink, C.warning, C.success]} />
      <Scrap f={f} x={540} y={820} w={900} h={110} color={KRAFT} rot={-1} seed={206} rough={6} edges={[true, false, true, false]}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 30, bottom: 30, display: "flex" }}>
          <div style={{ flex: 1, background: paperFill(C.success, false) }} />
          <div style={{ flex: 1, background: paperFill(C.warning, false) }} />
          <div style={{ flex: 1, background: paperFill(PINK, false) }} />
        </div>
      </Scrap>
      <div style={{ position: "absolute", left: 120, top: 905, width: 300, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: C.success }}>safe</div>
      <div style={{ position: "absolute", left: kx - 85 + kb.dx, top: 820 - 85 + kb.dy, width: 170, height: 170, borderRadius: "50%", background: paperFill(WHITE), border: `10px solid ${zone}`, boxSizing: "border-box", filter: shadowOf(m > 0 && m < 1 ? 0.7 : 0.15), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 44, color: C.ink }}>limit</div>
      <Tape f={f} x={kx + 6} y={744} w={110} rot={-18} seed={211} />
      <Strip f={f} at={sendAt - 4} x={540} y={1080} seed={212} width={600} rot={1.2} parts={[{ text: "safe limit pe" }, { text: "bhejta", accent: C.brandBlue }]} size={50} />
      <div style={{ position: "absolute", left: 60, top: 1330, width: 960, borderTop: "6px dashed rgba(20,24,40,0.3)" }} />
      {Array.from({ length: 5 }, (_, i) => {
        const at = sendAt + i * 8;
        const p = clamp((f - at) / 22);
        const appear = clamp((f - CUT.limit - i * 2) / 6);
        if (appear <= 0) return null;
        const x = p <= 0 ? 170 : mix(170, 900, p);
        const y = p <= 0 ? 1300 - (4 - i) * 22 : p >= 1 ? 1300 - i * 22 : 1300 - Math.sin(p * Math.PI) * 60;
        return (
          <Scrap key={i} f={f} x={x} y={y} w={180 * (0.6 + 0.4 * appear)} h={118 * (0.6 + 0.4 * appear)} color={WHITE} rot={-4 + Math.sin(p * 9) * 3} seed={220 + i} rough={4} edges={[false, false, false, false]} rim={false} lift={0.2}>
            <Envelope w={180 * (0.6 + 0.4 * appear)} h={118 * (0.6 + 0.4 * appear)} />
          </Scrap>
        );
      })}
      </Group>
    </Page>
  );
};

export const Final = ({ f }: { f: number }) => {
  const a = t(39) - (t(39) % 2);
  const b = t(41) - (t(41) % 2);
  return (
    <Page color={PINK} f={f} from={CUT.final} speck={0.35}>
      <Scrap f={f} at={b - 4} x={500} y={1190} w={920} h={420} color={BLACK_PAPER} rot={-3} seed={300} rough={10} />
      <Scrap f={f} at={CUT.final - 2} x={190} y={380} w={300} h={210} color={WHITE} rot={-10} seed={301} rough={4} edges={[false, false, false, false]} rim={false}>
        <Envelope w={300} h={210} />
      </Scrap>
      <Tape f={f} at={CUT.final + 2} x={150} y={290} rot={-40} seed={302} w={150} />
      <Ransom f={f} at={a - 2} text="SAFE" x={520} y={720} size={140} seed={310} palette={[WHITE, C.ink, C.warning, WHITE]} />
      <Ransom f={f} at={t(40) - (t(40) % 2) - 2} text="DOMAINS." x={500} y={890} size={124} maxWidth={800} seed={320} palette={[WHITE, C.ink, C.cream, C.warning]} />
      <Ransom f={f} at={b - 2} text="SCALABLE" x={500} y={1120} size={124} maxWidth={800} seed={330} palette={[C.success, C.warning, WHITE, C.brandBlue]} />
      <Ransom f={f} at={t(42) - (t(42) % 2) - 2} text="SENDING." x={500} y={1280} size={124} maxWidth={800} seed={340} palette={[C.success, WHITE, C.warning, C.brandBlue]} />
      <Tape f={f} at={b + 10} x={70} y={980} rot={-42} seed={341} w={120} />
      <Tape f={f} at={b + 14} x={980} y={1400} rot={-42} seed={342} w={120} />
    </Page>
  );
};

