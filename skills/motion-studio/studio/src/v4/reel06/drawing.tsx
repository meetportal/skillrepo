import { staticFile } from "remotion";
import { clamp, expoOut, heavy, inOut, pop, snap } from "../../v3/motion";
import { AMBER, Arrow, Callout, DIM, DText, Envelope, GREEN, Hatch, INK, PENCIL, type P, type Pts, RED, Stroke, Type, WARM, arc, circle, extend, rect, tip, toPoints } from "./draft";
import { t } from "./timing";

export type Lead = { pts: Pts; at: number; dur: number; ease?: (x: number) => number };

const ENV = { x: 352, y: 300, w: 376, h: 236, dx: 38, dy: -30 };

const CRACK: Pts = [3016, 2966, 2916, 2866, 2816, 2766, 2716, 2666, 2616, 2566, 2516, 2466, 2426].map((y, i) => [540 + [6, -14, 12, -8, 18, -12, 6, -20, 12, -8, 14, -6, 4][i]!, y]);

const DOMAINS = [1420, 1740, 2060];
const FITTINGS = [
  { y: 2000, label: "SPF", note: "who may send", at: () => t(22) },
  { y: 2440, label: "DKIM", note: "signed and sealed", at: () => t(23) },
  { y: 2880, label: "DMARC", note: "the policy", at: () => t(25) },
];

const G0 = (0.75 * Math.PI);
const G1 = (2.25 * Math.PI);
const SAFE_END = 1.62 * Math.PI;
const AMBER_END = 1.95 * Math.PI;
const MINI = [195, 415, 635, 855];

export const LEADS: Lead[] = [
  { pts: [[ENV.x + ENV.dx, ENV.y + ENV.dy], [ENV.x + ENV.w + ENV.dx, ENV.y + ENV.dy], [ENV.x + ENV.w + ENV.dx, ENV.y + ENV.h + ENV.dy]], at: -1, dur: 7 },
  { pts: [[120, 3020], [960, 3020]], at: t(8) - 16, dur: 12 },
  { pts: rect(470, 2420, 140, 600), at: t(8) - 12, dur: 14 },
  { pts: rect(180, 2370, 720, 50), at: t(8) + 2, dur: 12 },
  { pts: CRACK, at: t(13), dur: 8, ease: expoOut },
  ...DOMAINS.map((cx, i) => ({ pts: rect(cx - 115, 790, 230, 130), at: t(16) + i * 5, dur: 10 })),
  { pts: Array.from({ length: 41 }, (_, i) => { const p = warmPoint(i / 40); return [p[0], p[1] + 40] as P; }), at: t(21) + 6, dur: 16 },
  { pts: [[1460, 1700], [1460, 3220]], at: t(22) - 14, dur: 20 },
  ...FITTINGS.map((g) => ({ pts: rect(1420, g.y - 50, 140, 36), at: g.at() - 6, dur: 8 })),
  { pts: arc(540, 4060, 290, G0, G1, 80), at: t(29) - 20, dur: 16 },
  { pts: rect(1270, 3500, 940, 920), at: t(33) - 16, dur: 18 },
];

function warmPoint(s: number): P {
  const k = s * s * (3 - 2 * s);
  return [1340 + 800 * s, 1545 - 250 * (0.15 * s + 0.85 * k)];
}

export const SheetA = ({ f }: { f: number }) => {
  const { x, y, w, h, dx, dy } = ENV;
  const back: Pts[] = [
    [[x, y], [x + dx, y + dy]],
    [[x + w, y], [x + w + dx, y + dy]],
    [[x + w, y + h], [x + w + dx, y + h + dy]],
    [[x + dx, y + dy], [x + w + dx, y + dy], [x + w + dx, y + h + dy]],
  ];
  return (
    <g>
      <Stroke pts={extend([180, y], [900, y], 30)} f={f} at={-34} dur={10} pencil />
      <Stroke pts={extend([180, y + h], [900, y + h], 30)} f={f} at={-32} dur={10} pencil />
      <Stroke pts={[[540, 200], [540, 1340]]} f={f} at={-20} dur={30} pencil dash="26 12 6 12" />
      <Stroke pts={extend([120, 905], [960, 905], 20)} f={f} at={8} dur={12} pencil />
      <Stroke pts={extend([120, 1045], [960, 1045], 20)} f={f} at={14} dur={12} pencil />
      <Stroke pts={extend([200, 1240], [880, 1240], 20)} f={f} at={20} dur={12} pencil />
      <Envelope x={x} y={y} w={w} h={h} f={f} at={-26} dur={14} w0={4} />
      {back.map((b, i) => (
        <Stroke key={i} pts={b} f={f} at={-10 + i * 3} dur={7} w={2.4} />
      ))}
      <Stroke pts={[[x + w / 2, y + h * 0.58], [x + w / 2, y + h + 70]]} f={f} at={2} dur={10} w={1.6} color={DIM} dash="14 8 3 8" />
      <DText f={f} at={4} x={540} y={680} text="COLD EMAIL IS" size={50} weight={600} track={0.2} color={PENCIL} dur={16} />
      <DText f={f} at={t(3)} x={540} y={900} text="INFRA" size={232} outline dur={22} />
      <DText f={f} at={t(3) + 10} x={540} y={1045} text="STRUCTURE." size={128} dur={18} />
      <DText f={f} at={t(4)} x={540} y={1240} text="Build it like one." size={78} serif dur={18} color={WARM} />
      <Stroke pts={[[270, 1272], [810, 1272]]} f={f} at={t(4) + 10} dur={14} w={4} color={WARM} />
      <Stroke pts={[[270, 1286], [810, 1286]]} f={f} at={t(4) + 14} dur={14} w={1.6} color={WARM} />
      <g opacity={clamp((f - t(37) + 12) / 12)}>
      <Stroke pts={[[60, 1560], [1020, 1560]]} f={f} at={t(4) + 26} dur={14} w={2.4} color={DIM} dash="40 14 8 14" />
      {[150, 930].map((sx, i) => (
        <g key={sx}>
          <Arrow a={[sx, 1560]} b={[sx, 1650]} f={f} at={t(4) + 30 + i * 6} dur={6} w={4} color={DIM} size={26} />
          <Stroke pts={circle(sx, 1480, 44, 48)} f={f} at={t(4) + 30 + i * 6} dur={8} w={2.6} color={DIM} />
          <DText f={f} at={t(4) + 34 + i * 6} x={sx} y={1497} text="A" size={48} weight={700} color={DIM} dur={6} />
        </g>
      ))}
      <DText f={f} at={t(4) + 32} x={540} y={1530} text="section through a sending setup" size={58} serif color={INK} dur={14} />
      </g>
    </g>
  );
};

export const SheetB = ({ f }: { f: number }) => {
  const crack = t(13);
  const tilt = 7 * heavy(f - crack - 2);
  const rows = [7, 6, 5];
  let idx = 0;
  const pile = rows.flatMap((n, r) =>
    Array.from({ length: n }, (_, k) => {
      const width = n * 100 - 8;
      const ex = 540 - width / 2 + k * 100;
      const ey = 2370 - 66 * (r + 1);
      const at = t(10) + idx++ * 1.1;
      const slide = clamp((f - crack - 4) / 14) * ((ex - 540) * 0.08 * (r + 1) + 70);
      return <Envelope key={`${r}-${k}`} x={ex + slide} y={ey} w={92} h={58} f={f} at={at} dur={6} w0={2.4} />;
    }),
  );
  const debris = Array.from({ length: 9 }, (_, i) => {
    const s = f - crack - 2 - (i % 3);
    if (s < 0) return null;
    const p = CRACK[2 + i]!;
    const vx = (i % 2 ? 1 : -1) * (3 + (i % 4));
    const px = p[0] + vx * s;
    const py = p[1] + 2 * s + 0.6 * s * s;
    const o = 1 - clamp(s / 22);
    return <polygon key={i} points={toPoints([[px, py], [px + 9, py + 4], [px + 2, py + 11]])} fill={RED} opacity={o} />;
  });
  return (
    <g>
      <Stroke pts={extend([130, 1925], [950, 1925], 20)} f={f} at={t(8) - 20} dur={10} pencil />
      <DText f={f} at={t(8) - 13} x={540} y={1925} text="ONE DOMAIN" size={128} dur={16} />
      <DText f={f} at={t(10)} x={540} y={2010} text="carrying everything?" size={70} serif color={INK} dur={16} />
      <Stroke pts={[[120, 3020], [960, 3020]]} f={f} at={t(8) - 16} dur={12} w={4} />
      {Array.from({ length: 21 }, (_, i) => (
        <Stroke key={i} pts={[[140 + i * 40, 3020], [114 + i * 40, 3052]]} f={f} at={t(8) - 8 + i * 0.4} dur={4} w={1.8} color={DIM} />
      ))}
      <Stroke pts={rect(470, 2420, 140, 600)} f={f} at={t(8) - 12} dur={14} w={4} />
      <Hatch x={470} y={2420} w={140} h={600} gap={26} f={f} at={t(8) + 2} dur={14} opacity={0.28} />
      <g transform={`rotate(${tilt} 540 2420)`}>
        <Stroke pts={rect(180, 2370, 720, 50)} f={f} at={t(8) + 2} dur={12} w={4} />
        <Hatch x={180} y={2370} w={720} h={50} gap={24} f={f} at={t(8) + 10} dur={10} opacity={0.3} />
        {pile}
      </g>
      {[260, 400, 540, 680, 820].map((ax, i) => (
        <Arrow key={ax} a={[ax, 2040]} b={[ax, 2110]} f={f} at={t(11) + i * 2} dur={7} w={3} color={DIM} size={18} />
      ))}
      <Stroke pts={rect(470, 2420, 140, 600)} f={f} at={crack + 2} dur={1} w={5} color={RED} opacity={0.75 * clamp((f - crack - 2) / 6)} />
      <Stroke pts={CRACK} f={f} at={crack} dur={8} w={6} color={RED} ease={expoOut} />
      <Stroke pts={[CRACK[4]!, [CRACK[4]![0] + 46, CRACK[4]![1] + 30], [CRACK[4]![0] + 62, CRACK[4]![1] + 74]]} f={f} at={crack + 4} dur={6} w={3.4} color={RED} />
      <Stroke pts={[CRACK[8]!, [CRACK[8]![0] - 44, CRACK[8]![1] - 22], [CRACK[8]![0] - 64, CRACK[8]![1] - 64]]} f={f} at={crack + 5} dur={6} w={3.4} color={RED} />
      {debris}
      {(() => {
        const s = f - crack - 3;
        if (s < 0 || s > 30) return null;
        const g = 1.4 * s * s;
        return (
          <g transform={`translate(${612 + s * 5} ${2440 + g}) rotate(${s * 9})`} opacity={1 - clamp((s - 20) / 10)}>
            <polygon points="-40,-30 34,-26 46,30 -28,40" fill="#2B4E8E" stroke={INK} strokeWidth={4} />
            <line x1={-30} y1={-10} x2={30} y2={20} stroke={INK} strokeWidth={2} opacity={0.6} />
            <line x1={-26} y1={10} x2={16} y2={32} stroke={INK} strokeWidth={2} opacity={0.6} />
          </g>
        );
      })()}
      <Hatch x={470} y={2420} w={140} h={600} gap={18} f={f} at={crack + 6} dur={12} color={RED} opacity={0.8} />
      <Callout from={[612, 2600]} to={[690, 2520]} f={f} at={crack + 12} text="single point" lines={["single point", "of failure"]} size={56} color={RED} anchor="start" />
      <DText f={f} at={crack} x={540} y={3160} text="IT CRACKS." size={124} dur={8} color={RED} />
      <Stroke pts={[[150, 2140], [930, 3120]]} f={f} at={t(14) - 12} dur={8} w={7} color={RED} opacity={0.7} ease={expoOut} />
      <Stroke pts={[[930, 2140], [150, 3120]]} f={f} at={t(14) - 6} dur={8} w={7} color={RED} opacity={0.7} ease={expoOut} />
    </g>
  );
};

export const SheetC = ({ f }: { f: number }) => (
  <g>
    <Stroke pts={rect(1336, 236, 236, 78)} f={f} at={t(14) - 6} dur={3} w={2.6} color={WARM} />
    <Type f={f} at={t(14) - 4} x={1454} y={292} text="REV. B" size={46} weight={700} anchor="middle" color={WARM} cps={3} />
    <Stroke pts={extend([1300, 440], [2180, 440], 20)} f={f} at={t(14) - 6} dur={6} pencil />
    <DText f={f} at={t(14) - 1} x={1740} y={440} text="MAIL INFRA" size={124} dur={20} />
    <DText f={f} at={t(16)} x={1740} y={530} text="redraws it." size={72} serif color={INK} dur={16} />
    <DText f={f} at={t(19)} x={1740} y={640} text="SEPARATE DOMAINS" size={66} weight={700} track={0.04} dur={14} />
    <Stroke pts={[[1300, 720], [2180, 720]]} f={f} at={t(15)} dur={14} w={4} />
    <Arrow a={[1236, 720]} b={[1296, 720]} f={f} at={t(16) + 4} dur={6} w={3} color={DIM} size={18} />
    {DOMAINS.map((cx, i) => {
      const at = t(18) + i * 5;
      const draw = t(16) + i * 5;
      return (
        <g key={cx}>
          <Stroke pts={[[cx, 720], [cx, 790]]} f={f} at={draw - 4} dur={5} w={3} />
          <Stroke pts={rect(cx - 115, 790, 230, 130)} f={f} at={draw} dur={10} w={4} fill="#4A8EDB" fillAt={at} fillOpacity={0.32} />
          <DText f={f} at={at} x={cx} y={882} text={["A", "B", "C"][i]!} size={84} dur={10} />
          {[-1, 1].map((j) => {
            const ix = cx + j * 72 - 52;
            const ia = t(20) + i * 4 + (j + 1) * 1.5;
            const wa = t(21) + i * 5 + (j + 1);
            const glow = clamp((f - wa) / 8) * (1 - clamp((f - wa - 10) / 16));
            return (
              <g key={j}>
                <Stroke pts={[[cx, 920], [cx + j * 72, 1040]]} f={f} at={ia - 4} dur={5} w={2.4} />
                <Envelope x={ix} y={1040} w={104} h={68} f={f} at={ia} dur={8} w0={2.8} fill={WARM} fillAt={wa} />
                {glow > 0 && <circle cx={cx + j * 72} cy={1074} r={56 + 22 * clamp((f - wa) / 18)} fill="none" stroke={WARM} strokeWidth={3} opacity={glow} />}
              </g>
            );
          })}
        </g>
      );
    })}
    {[0, 1].map((k) => (
      <g key={k}>
        <Stroke pts={[[DOMAINS[k]! + 115, 760], [DOMAINS[k + 1]! - 115, 760]]} f={f} at={t(19) + 4 + k * 3} dur={6} w={1.8} color={DIM} />
      </g>
    ))}
    <DText f={f} at={t(21)} x={1740} y={1236} text="WARMED INBOXES" size={66} weight={700} track={0.04} dur={14} color={WARM} />
    <g transform="translate(0 40)">
    {[1300, 1380, 1460].map((gy, i) => (
      <Stroke key={gy} pts={[[1330, gy], [2160, gy]]} f={f} at={t(21) - 4 + i * 2} dur={10} pencil />
    ))}
    <Arrow a={[1330, 1560]} b={[1330, 1268]} f={f} at={t(21)} dur={8} w={3} />
    <Arrow a={[1330, 1560]} b={[2190, 1560]} f={f} at={t(21) + 2} dur={10} w={3} />
    <Stroke pts={Array.from({ length: 41 }, (_, i) => warmPoint(i / 40))} f={f} at={t(21) + 6} dur={16} w={5} color={WARM} ease={(x) => x} />
    <DText f={f} at={t(21) + 18} x={1960} y={1420} text="warm-up" size={52} serif color={WARM} dur={12} />
    <DText f={f} at={t(21) + 16} x={2190} y={1615} text="time" size={54} serif color={PENCIL} anchor="end" dur={10} />
    <DText f={f} at={t(21) + 14} x={1300} y={1268} text="trust" size={54} serif color={PENCIL} anchor="end" dur={10} rotate={-90} />
    </g>
  </g>
);

export const SheetD = ({ f }: { f: number }) => {
  const fit = t(26);
  const flow = clamp((f - fit - 4) / 10);
  return (
    <g>
      <Stroke pts={[[1460, 1700], [1460, 3220]]} f={f} at={t(22) - 14} dur={20} w={4} />
      <Stroke pts={[[1520, 1700], [1520, 3220]]} f={f} at={t(22) - 12} dur={20} w={4} />
      {flow > 0 && <line x1={1490} y1={1700} x2={1490} y2={3220} stroke={GREEN} strokeWidth={10} strokeLinecap="round" strokeDasharray="34 46" strokeDashoffset={-f * 7} opacity={flow * 0.85} />}
      <DText f={f} at={t(22) - 8} x={1380} y={1880} text="outbound" size={60} serif color={PENCIL} dur={12} rotate={-90} />
      <Arrow a={[1410, 1900]} b={[1410, 1990]} f={f} at={t(22) - 6} dur={6} w={2.4} color={DIM} size={16} />
      {FITTINGS.map((g, i) => {
        const at = g.at();
        const done = fit + i * 4;
        const lock = snap(f - done);
        return (
          <g key={g.label}>
            <Stroke pts={rect(1420, g.y - 50, 140, 36)} f={f} at={at - 6} dur={8} w={3.6} fill="#4A8EDB" fillAt={at} fillOpacity={0.35} />
            <Stroke pts={rect(1420, g.y + 14, 140, 36)} f={f} at={at - 3} dur={8} w={3.6} fill="#4A8EDB" fillAt={at + 3} fillOpacity={0.35} />
            <Hatch x={1430} y={g.y - 14} w={120} h={28} gap={12} f={f} at={at} dur={6} opacity={0.6} />
            {[[1436, g.y - 32], [1544, g.y - 32], [1436, g.y + 32], [1544, g.y + 32]].map(([bx, by], k) => {
              const s = pop(f - at - 2 - k);
              if (s <= 0) return null;
              return (
                <g key={k} transform={`translate(${bx} ${by}) rotate(${lock * 60}) scale(${s})`}>
                  <polygon points={toPoints(Array.from({ length: 6 }, (_, q) => [Math.cos((q * Math.PI) / 3) * 11, Math.sin((q * Math.PI) / 3) * 11] as P))} fill="none" stroke={lock > 0.5 ? GREEN : INK} strokeWidth={2.4} />
                </g>
              );
            })}
            <Stroke pts={[[1560, g.y - 16], [1630, g.y - 70], [1660, g.y - 70]]} f={f} at={at} dur={8} w={2} color={DIM} />
            <DText f={f} at={at} x={1700} y={g.y - 22} text={g.label} size={124} dur={12} />
            <DText f={f} at={at + 8} x={1704} y={g.y + 56} text={g.note} size={70} serif color={INK} anchor="start" dur={14} />
            <Stroke pts={[[2150, g.y - 82], [2176, g.y - 54], [2232, g.y - 130]]} f={f} at={done} dur={8} w={9} color={GREEN} ease={expoOut} />
          </g>
        );
      })}
      <DText f={f} at={fit} x={1700} y={3130} text="fitted" size={72} serif color={GREEN} anchor="start" dur={12} />
    </g>
  );
};

export const needleAngle = (f: number) => {
  const a = t(29) + 2;
  const rise = expoOut(clamp((f - a) / 9));
  const top = G0 + (2.12 * Math.PI - G0) * rise;
  const settle = pop(f - t(30) - 2);
  return top + (1.22 * Math.PI - 2.12 * Math.PI) * settle;
};

const Gauge = ({ cx, cy, r, f, at, angle, ticks = 28, mini = false }: { cx: number; cy: number; r: number; f: number; at: number; angle: number; ticks?: number; mini?: boolean }) => {
  const zoneR = r * 0.84;
  const zw = mini ? 9 : 22;
  const nl = r * 0.86;
  const show = clamp((f - at - 8) / 6);
  const red = angle > AMBER_END;
  const tick = Array.from({ length: ticks + 1 }, (_, i) => {
    const a = G0 + ((G1 - G0) * i) / ticks;
    const major = i % 4 === 0;
    const r0 = r - 10;
    const r1 = r - (major ? (mini ? 20 : 40) : mini ? 12 : 22);
    return <Stroke key={i} pts={[[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]]} f={f} at={at + 6 + i * (mini ? 0.2 : 0.35)} dur={3} w={major ? 3 : 1.8} />;
  });
  return (
    <g>
      <Stroke pts={arc(cx, cy, r, G0, G1, 80)} f={f} at={at} dur={mini ? 8 : 16} w={mini ? 3 : 5} />
      {!mini && <Stroke pts={circle(cx, cy, r + 26)} f={f} at={at - 6} dur={12} pencil />}
      {tick}
      <Stroke pts={arc(cx, cy, zoneR, G0, SAFE_END, 50)} f={f} at={at + 8} dur={mini ? 6 : 10} w={zw} color={GREEN} opacity={0.9} ease={(x) => x} />
      <Stroke pts={arc(cx, cy, zoneR, SAFE_END + 0.02, AMBER_END, 20)} f={f} at={at + (mini ? 12 : 18)} dur={4} w={zw} color={AMBER} opacity={0.9} ease={(x) => x} />
      <Stroke pts={arc(cx, cy, zoneR, AMBER_END + 0.02, G1, 20)} f={f} at={at + (mini ? 14 : 22)} dur={4} w={zw} color={RED} opacity={0.9} ease={(x) => x} />
      {show > 0 && (
        <g opacity={show}>
          <polygon points={toPoints([[cx + Math.cos(angle) * nl, cy + Math.sin(angle) * nl], [cx + Math.cos(angle + Math.PI / 2) * (mini ? 5 : 12), cy + Math.sin(angle + Math.PI / 2) * (mini ? 5 : 12)], [cx - Math.cos(angle) * r * 0.16, cy - Math.sin(angle) * r * 0.16], [cx + Math.cos(angle - Math.PI / 2) * (mini ? 5 : 12), cy + Math.sin(angle - Math.PI / 2) * (mini ? 5 : 12)]])} fill={red ? RED : INK} />
          <circle cx={cx} cy={cy} r={mini ? 9 : 24} fill={INK} />
          <circle cx={cx} cy={cy} r={mini ? 4 : 10} fill="#12306A" />
        </g>
      )}
    </g>
  );
};

export const SheetE = ({ f }: { f: number }) => {
  const angle = needleAngle(f);
  const safe = clamp((f - t(30) - 14) / 8);
  return (
    <g>
      <DText f={f} at={t(29)} x={540} y={3540} text="SAFE LIMIT" size={140} dur={14} />
      <DText f={f} at={t(31)} x={540} y={3640} text="on every inbox" size={74} serif color={INK} dur={14} />
      <Gauge cx={540} cy={4060} r={290} f={f} at={t(29) - 20} angle={angle} />
      {safe > 0 && <circle cx={540} cy={4060} r={330 + 16 * safe} fill="none" stroke={GREEN} strokeWidth={4} opacity={safe * (1 - clamp((f - t(30) - 30) / 20)) * 0.9} />}
      <Callout from={[540 + Math.cos(1.1 * Math.PI) * 244, 4060 + Math.sin(1.1 * Math.PI) * 244]} to={[150, 3800]} f={f} at={t(30) + 16} text="safe zone" size={60} color={GREEN} anchor="start" />
      <Stroke pts={[[540, 4350], [540, 4440]]} f={f} at={t(31) + 2} dur={6} w={3} />
      <Stroke pts={[[MINI[0]!, 4440], [MINI[3]!, 4440]]} f={f} at={t(31) + 6} dur={10} w={3} />
      {MINI.map((mx, i) => {
        const at = t(32) + i * 4;
        const s = pop(f - at - 10);
        const a = G0 + (1.1 * Math.PI - G0 + 0.05 * i) * s;
        return (
          <g key={mx}>
            <Stroke pts={[[mx, 4440], [mx, 4516]]} f={f} at={at - 4} dur={5} w={3} />
            <Gauge cx={mx} cy={4600} r={78} f={f} at={at} angle={a} ticks={16} mini />
            <Envelope x={mx - 38} y={4710} w={76} h={50} f={f} at={at + 2} dur={6} w0={2.4} fill={GREEN} fillAt={at + 16} />
          </g>
        );
      })}
    </g>
  );
};

export const SheetF = ({ f }: { f: number }) => {
  const st = t(34) + 4;
  const s = snap(f - st);
  const scale = 1 + 0.85 * (1 - s);
  const op = clamp((f - st) / 2);
  const rows = [
    { y: 3700, k: "PROJECT", v: "Cold email infra" },
    { y: 3850, k: "SHEET", v: "Sending setup" },
    { y: 4000, k: "DRAWN BY", v: "Mail Infra" },
    { y: 4150, k: "STATUS", v: "" },
  ];
  const tb = t(33) - 16;
  const logo = clamp((f - tb - 14) / 10);
  return (
    <g>
      <Stroke pts={extend([1270, 3500], [2210, 3500], 30)} f={f} at={tb - 8} dur={8} pencil />
      <Stroke pts={extend([1270, 3500], [1270, 4420], 30)} f={f} at={tb - 6} dur={8} pencil />
      <Stroke pts={rect(1270, 3500, 940, 920)} f={f} at={tb} dur={18} w={4} />
      {rows.map((r, i) => (
        <g key={r.k}>
          <Stroke pts={[[1270, r.y], [2210, r.y]]} f={f} at={tb + 6 + i * 2} dur={8} w={2.4} />
          <Type f={f} at={tb + 12 + i * 2} x={1300} y={r.y + 92} text={r.k} size={48} weight={600} color={PENCIL} cps={2} />
          {r.v && <Type f={f} at={tb + 16 + i * 2} x={1600} y={r.y + 94} text={r.v} size={50} weight={700} cps={2.2} />}
        </g>
      ))}
      <Stroke pts={[[1570, 3700], [1570, 4420]]} f={f} at={tb + 10} dur={10} w={2.4} />
      {logo > 0 && <image href={staticFile("logos/mailinfra-logo-white.svg")} x={1440} y={3548} width={600} height={104} opacity={logo} preserveAspectRatio="xMidYMid meet" />}
      {op > 0 && (
        <g transform={`translate(1890 4290) rotate(-9) scale(${scale * 0.9})`} opacity={op} filter="url(#stampInk)">
          <rect x={-300} y={-96} width={600} height={192} rx={18} fill="none" stroke={GREEN} strokeWidth={12} />
          <rect x={-278} y={-74} width={556} height={148} rx={10} fill="none" stroke={GREEN} strokeWidth={4} />
          <text x={0} y={40} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={116} letterSpacing="0.04em" fill={GREEN}>
            APPROVED
          </text>
        </g>
      )}
      {op > 0 &&
        Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + i;
          const d = 330 + (i % 5) * 26;
          const k = expoOut(clamp((f - st) / 5));
          return <circle key={i} cx={1890 + Math.cos(a) * d * (0.6 + 0.4 * k)} cy={4290 + Math.sin(a) * d * 0.42 * (0.6 + 0.4 * k)} r={3 + (i % 4) * 2.4} fill={GREEN} opacity={0.75 * (1 - clamp((f - st - 30) / 30))} />;
        })}
    </g>
  );
};

export const SHAKES = [t(13) + 2, t(34) + 10];

export const PenTip = ({ f, cam }: { f: number; cam: { x: number; y: number; z: number } }) => {
  const leads = LEADS;
  let pos: P | null = null;
  let lift = 0;
  let vis = 0;
  const active = leads.filter((l) => f >= l.at && f <= l.at + l.dur).sort((a, b) => b.at - a.at)[0];
  if (active) {
    const e = (active.ease ?? inOut)(clamp((f - active.at) / active.dur));
    pos = tip(active.pts, e);
    vis = 1;
  } else {
    const prev = leads.filter((l) => l.at + l.dur < f).sort((a, b) => b.at + b.dur - (a.at + a.dur))[0];
    const next = leads.filter((l) => l.at > f).sort((a, b) => a.at - b.at)[0];
    if (prev && next && next.at - (prev.at + prev.dur) <= 28) {
      const s = (f - prev.at - prev.dur) / (next.at - prev.at - prev.dur);
      const a = prev.pts[prev.pts.length - 1]!;
      const b = next.pts[0]!;
      const e = inOut(clamp(s));
      pos = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      lift = Math.sin(Math.PI * clamp(s));
      vis = 1;
    } else if (prev && f - prev.at - prev.dur < 8) {
      pos = prev.pts[prev.pts.length - 1]!;
      lift = clamp((f - prev.at - prev.dur) / 8);
      vis = 1 - clamp((f - prev.at - prev.dur) / 8);
    } else if (next && next.at - f < 8) {
      pos = next.pts[0]!;
      lift = clamp((next.at - f) / 8);
      vis = 1 - clamp((next.at - f) / 8);
    }
  }
  if (!pos) return null;
  const sx = 540 + (pos[0] - cam.x) * cam.z;
  const sy = 960 + (pos[1] - cam.y) * cam.z;
  vis *= clamp(Math.min((sy - 260) / 80, (1320 - sy) / 120, (sx - 60) / 80, (960 - sx) / 80));
  if (vis <= 0) return null;
  const sh = 14 + lift * 40;
  const body = (
    <g>
      <rect x={-3} y={-70} width={6} height={70} fill="#C9D3E3" />
      <polygon points="-4,-70 4,-70 15,-128 -15,-128" fill="#2A3346" />
      <rect x={-17} y={-170} width={34} height={44} rx={5} fill="#E88838" />
      <rect x={-17} y={-470} width={34} height={302} rx={8} fill="#1B2232" />
      <rect x={-9} y={-460} width={6} height={280} rx={3} fill="#3B4660" />
      <rect x={-19} y={-482} width={38} height={22} rx={8} fill="#2A3346" />
    </g>
  );
  return (
    <g opacity={vis} transform={`translate(${pos[0]} ${pos[1]})`}>
      <g transform={`translate(${sh} ${sh * 1.2}) rotate(150)`} opacity={0.36} filter="url(#penShadow)">
        <g fill="#000">{body}</g>
      </g>
      <g transform={`translate(${lift * 6} ${-lift * 18}) rotate(150) scale(${1 + lift * 0.04})`}>{body}</g>
    </g>
  );
};
