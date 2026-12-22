import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { inOut, lin } from "../craft";
import { Ball, BallKind, Cup, Flash, FlyEnvelope, itemPos, LampShade, liftOf, PaintBox, PaintText, Plaque, Shake, Smoke, Stamp, Swap, Table, tableCam, Vignette, WarmRing } from "../kits/shell";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BURN, S_CUP, S_DELIVER, S_LIMITS, S_LOSE, S_MORE, S_PLAYS, S_SHUFFLE, t } from "./timing";

const ONE: [number, number][] = [
  [270, 1230],
  [540, 1230],
  [810, 1230],
];
const MANY: [number, number][] = [
  [380, 900],
  [700, 900],
  [230, 1280],
  [540, 1280],
  [850, 1280],
];
const MANY_W = [260, 260, 280, 280, 280];

const dropY = (f: number, at: number, from = 1100) => {
  if (f < at) return -3000;
  const p = lin(f, at, at + 12);
  if (p < 1) return -from * (1 - p * p);
  const s = f - at - 12;
  return -Math.abs(Math.sin(s * 0.5)) * 40 * Math.exp(-s * 0.3);
};

export const ShellGame: React.FC = () => {
  const f = useCurrentFrame();
  const burnAt = t(17);
  const cam = tableCam(f, [
    { at: 0, x: 540, y: 1000, s: 1.6 },
    { at: S_CUP, x: 540, y: 876, s: 1.3 },
    { at: S_SHUFFLE, x: 540, y: 880, s: 1.32 },
    { at: S_BURN - 2, x: 540, y: 870, s: 1.33 },
    { at: S_MORE, x: 540, y: 860, s: 1.1 },
    { at: S_LOSE, x: 510, y: 850, s: 1.14 },
    { at: S_DELIVER, x: 540, y: 860, s: 1.1 },
    { at: S_LIMITS, x: 540, y: 865, s: 1.08 },
    { at: S_PLAYS, x: 540, y: 850, s: 1.06 },
  ]);

  const swapsOne: Swap[] = [
    { a: 0, b: 1, at: t(13) + 2 },
    { a: 1, b: 2, at: t(13) + 13 },
    { a: 0, b: 2, at: t(14) + 2 },
    { a: 1, b: 2, at: t(14) + 12 },
  ];
  const exit = inOut(lin(f, S_MORE - 4, S_MORE + 26)) * -1300;
  const oneLift = (i: number) => (i === 1 ? liftOf(f, [{ at: -40, h: 330, down: t(8) }, { at: burnAt, h: 300 }]) : 0);
  const actOne = f < S_MORE + 28 && (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${exit}px)` }}>
      {[0, 1, 2].map((i) => {
        const p = itemPos(f, i, swapsOne, ONE);
        return (
          <div key={i}>
            {i === 1 ? <Ball f={f} x={p.x} y={p.y} d={200} states={[{ at: 0, kind: "gold" }, { at: burnAt - 12, kind: "burnt" }]} /> : null}
            {i === 1 ? <Flash f={f} at={burnAt} x={p.x} y={p.y - 105} /> : null}
            {i === 1 ? <Smoke f={f} at={burnAt} x={p.x} y={p.y - 120} /> : null}
          </div>
        );
      })}
      {[0, 2, 1].map((i) => {
        const p = itemPos(f, i, swapsOne, ONE);
        return <Cup key={i} f={f} x={p.x} y={p.y} w={270} lift={oneLift(i)} tilt={i === 1 && f >= burnAt ? -9 * inOut(lin(f, burnAt, burnAt + 12)) : 0} label={i === 1 ? "ONE\nDOMAIN" : undefined} labelAt={t(11)} smear={Math.abs(p.speed)} />;
      })}
      <Stamp f={f} at={t(18)} x={540} y={950} text="SPAM" size={120} />
    </div>
  );

  const swapsMany: Swap[] = [
    { a: 0, b: 1, at: t(26) + 4, dur: 12 },
    { a: 2, b: 4, at: t(26) + 10, dur: 12 },
  ];
  const burntItem = 1;
  const reveal = [t(30), t(27) + 4, t(30) + 6, t(31), t(32)];
  const rollOut = t(33) - 16;
  const rollIn = t(33);
  const actTwo = f >= S_MORE && (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = itemPos(f, i, swapsMany, MANY, 60);
        const d = (MANY_W[i] ?? 240) * 0.75;
        const burnt = i === burntItem;
        const out = burnt ? inOut(lin(f, rollOut, rollOut + 16)) * -800 : 0;
        const inX = burnt ? (1 - inOut(lin(f, rollIn, rollIn + 16))) * -700 : 0;
        const fresh = burnt && f >= rollOut + 16;
        const states: { at: number; kind: BallKind }[] = burnt
          ? fresh
            ? [{ at: 0, kind: "cold" }, { at: t(34), kind: "warm" }, { at: t(35), kind: "green" }]
            : [{ at: 0, kind: "gold" }, { at: (reveal[i] ?? 0) - 10, kind: "burnt" }]
          : [{ at: 0, kind: "gold" }, { at: (reveal[i] ?? 0) - 2, kind: "green" }];
        const hop = f >= t(40) ? Math.abs(Math.sin(Math.max(0, f - t(40) - i * 3) * 0.22)) * 46 * Math.exp(-Math.max(0, f - t(40) - i * 3) * 0.04) : 0;
        return (
          <div key={i}>
            <Ball f={f} x={p.x + (fresh ? inX : out)} y={p.y + dropY(f, S_MORE + 2 + i * 3)} d={d} states={states} hop={hop} />
            {burnt && !fresh ? <Smoke f={f} at={reveal[i] ?? 0} x={p.x + out} y={p.y - d * 0.7} scale={0.7} count={7} /> : null}
            {burnt ? <Flash f={f} at={reveal[i] ?? 0} x={p.x} y={p.y - d / 2} size={420} /> : null}
            {!burnt ? <FlyEnvelope f={f} at={(reveal[i] ?? 0) + 6} x={p.x} y={p.y - d} dx={(i - 2) * 60} /> : null}
            {!burnt ? <WarmRing f={f} at={t(33) + i * 3} x={p.x} y={p.y - d / 2} d={d} /> : null}
            <FlyEnvelope f={f} at={t(38) + 6 + i * 4} x={p.x} y={p.y - d} dx={540 - p.x} rise={p.y - d - 600} dur={24} />
          </div>
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = itemPos(f, i, swapsMany, MANY, 60);
        const w = MANY_W[i] ?? 240;
        const drop = t(24) + i * 3;
        if (f < drop) return null;
        const dropLift = (1 - inOut(lin(f, drop, drop + 12))) * 1100;
        const r = reveal[i] ?? 0;
        const lift = liftOf(f, [{ at: r, h: 300 }]) + inOut(lin(f, r + 10, r + 34)) * 1300;
        const fade = 1 - lin(f, r + 16, r + 30);
        if (fade <= 0) return null;
        return <Cup key={i} f={f} x={p.x} y={p.y} w={w} lift={dropLift + lift} tilt={f >= r ? -8 * inOut(lin(f, r, r + 12)) : 0} opacity={fade} smear={Math.abs(p.speed)} />;
      })}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = MANY[i] ?? [540, 1000];
        const d = (MANY_W[i] ?? 240) * 0.75;
        return <PaintBox key={i} f={f} at={t(36) + i * 3} x={p[0]} y={p[1] - d / 2 + 4} w={d + 40} h={d + 50} />;
      })}
    </>
  );

  return (
    <AbsoluteFill style={{ background: "#0D0806", overflow: "hidden" }}>
      <Shake f={f} hits={[burnAt, t(18), reveal[burntItem] ?? 0]} amount={10}>
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
          <Table lampY={1050} />
          <PaintText f={f} at={t(38)} x={540} y={600} text="INBOX" size={150} />
          {actOne}
          {actTwo}
        </AbsoluteFill>
      </Shake>
      <LampShade f={f} y={-30} />
      <Vignette />
      <Plaque
        f={f}
        outAt={END_AT}
        items={[
          { at: t(0), text: "YOUR REPUTATION" },
          { at: t(6), text: "ALL UNDER ONE CUP" },
          { at: t(11), text: "ONE DOMAIN" },
          { at: t(13), text: "SHUFFLE, SHUFFLE" },
          { at: burnAt, text: "BURNED", color: "#8E0F16" },
          { at: t(18), text: "SPAM", color: "#8E0F16" },
          { at: t(19), text: "MORE CUPS" },
          { at: t(25), text: "SEPARATE DOMAINS" },
          { at: t(27), text: "LOSE ONE", color: "#8E0F16" },
          { at: t(29), text: "THE OTHERS DELIVER", color: "#0B5A3A" },
          { at: t(33), text: "WARMED UP" },
          { at: t(35), text: "SAFE LIMITS", color: "#0B5A3A" },
          { at: t(38), text: "MAIL INFRA PLAYS", color: "#123A78" },
        ]}
      />
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Don't bet on", "*one cup.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};
