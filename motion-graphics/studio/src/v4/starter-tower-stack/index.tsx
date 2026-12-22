import { AbsoluteFill, random, Sequence, useCurrentFrame } from "remotion";
import { clamp, inOut, lin } from "../craft";
import { BackToys, Block, Body, BRAND, Bunting, ContactShadow, Dust, DustCloud, FLOOR_Y, GhostSlot, GREEN, Nursery, Plate, RED, SafeLine, Shake, simulateTopple, Stamp, TOY, ToyCard, towerPose, toyCam, Vignette } from "../kits/tower";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BLAST, S_REBUILD, S_SPAM, S_STACK, S_STEADY, S_TOPPLE, t } from "./timing";

const BIG = { x: 540, w: 380, h: 120 };
const BLAST = { w: 560, h: 270 };
const SMALL = { w: 210, h: 120, xs: [270, 540, 810] };
const PLATE_H = 64;
const SMALL_FLOOR = FLOOR_Y - PLATE_H;

export const TowerStack: React.FC = () => {
  const f = useCurrentFrame();
  const drops = [t(1), t(4), t(7), t(8) + 6, t(9), t(9) + 11, t(9) + 22, t(9) + 33, t(14)];
  const slam = t(18);
  const topple = t(19);
  const kicks = [{ at: slam, amp: 5 }];
  const pose = (fr: number) => towerPose(fr, { x: BIG.x, w: BIG.w, h: BIG.h, drops, kicks, jitter: 26, sway: 0.3 });
  const topAt = (fr: number) => {
    const ps = pose(fr);
    const top = ps[ps.length - 1] ?? { x: 540, y: 400, rot: 0 };
    const a = (top.rot * Math.PI) / 180;
    const d = BIG.h / 2 + BLAST.h / 2;
    return { x: top.x + Math.sin(a) * d, y: top.y - Math.cos(a) * d, rot: top.rot };
  };
  const rest = topAt(slam);
  const blastPose = () => {
    if (f < S_BLAST) return null;
    if (f < slam - 5) {
      const p = inOut(lin(f, S_BLAST, slam - 8));
      return { x: rest.x, y: -700 + (rest.y - 180 + 700) * p + Math.sin(f * 0.2) * 6 * p, rot: Math.sin(f * 0.13) * 2 };
    }
    if (f < slam) {
      const p = lin(f, slam - 5, slam);
      return { x: rest.x, y: rest.y - 180 * (1 - p * p), rot: 0 };
    }
    return topAt(f);
  };

  const start: Body[] = [
    ...pose(topple).map((p, i) => {
      const dir = random(`dir${i}`) < 0.62 ? 1 : -1;
      return { x: p.x, y: p.y, w: BIG.w, h: BIG.h, rot: p.rot, vx: dir * (1.5 + i * 1.25) + (random(`vx${i}`) - 0.5) * 2, vy: -1 - random(`vy${i}`) * 4, va: dir * (2 + random(`va${i}`) * 6) };
    }),
    { ...topAt(topple), w: BLAST.w, h: BLAST.h, vx: 3.5, vy: -1, va: 2.4, snap: 180 },
  ];
  const sim = simulateTopple(start, 110);
  const simAt = (fr: number) => sim[Math.min(sim.length - 1, Math.max(0, fr - topple))] ?? start;
  const sweep = inOut(lin(f, S_REBUILD, S_REBUILD + 24));

  const cam = toyCam(f, [
    { at: 0, x: 540, y: 1330, s: 1.65 },
    { at: t(7) - 6, x: 540, y: 1180, s: 1.2 },
    { at: S_STACK, x: 540, y: 930, s: 0.98 },
    { at: S_BLAST, x: 540, y: 820, s: 0.84 },
    { at: S_TOPPLE - 2, x: 540, y: 1000, s: 0.86 },
    { at: S_SPAM, x: 540, y: 1250, s: 1.4 },
    { at: S_REBUILD + 8, x: 540, y: 1170, s: 1.35 },
    { at: t(32) - 10, x: 540, y: 1110, s: 1.3 },
    { at: t(34) - 8, x: 540, y: 1066, s: 1.25 },
    { at: S_STEADY, x: 540, y: 1056, s: 1.22 },
  ]);

  const actOne = f < S_REBUILD + 26 && (
    <>
      <ContactShadow x={BIG.x} w={BIG.w} opacity={f < topple ? clamp((f - drops[0]!) / 6) : 1 - lin(f, topple, topple + 20)} />
      {f < topple
        ? pose(f).map((p, i) =>
            p.visible ? <Block key={i} x={p.x} y={p.y} w={BIG.w} h={BIG.h} rot={p.rot} squash={p.squash} color={TOY[i % TOY.length] ?? "#F2B33D"} seed={i} /> : null,
          )
        : simAt(f).map((b, i) => {
            const away = Math.sign(b.x - 540 || 1) * 1100 * sweep;
            const isBlast = i === simAt(f).length - 1;
            return <Block key={i} x={b.x + away} y={b.y} w={b.w} h={b.h} rot={b.rot} color={isBlast ? RED : TOY[i % TOY.length] ?? "#F2B33D"} label={isBlast ? "BLAST" : undefined} seed={i} />;
          })}
      {(() => {
        const b = f < topple ? blastPose() : null;
        return b ? <Block x={b.x} y={b.y} w={BLAST.w} h={BLAST.h} rot={b.rot} color={RED} label="BLAST" squash={f >= slam && f < slam + 8 ? 0.08 * Math.sin(((f - slam) / 8) * Math.PI) : 0} /> : null;
      })()}
      <Dust f={f} at={drops[0] ?? 0} x={BIG.x} y={FLOOR_Y} />
      <Dust f={f} at={slam} x={rest.x} y={rest.y + BLAST.h / 2} spread={1.6} count={10} />
      <Dust f={f} at={topple + 16} x={540} y={FLOOR_Y} spread={3} count={14} />
      <DustCloud f={f} at={topple + 14} x={540} y={FLOOR_Y - 60} width={1000} count={28} life={100} rise={760} />
      <Stamp f={f} at={t(24)} x={540} y={1060} text="SPAM" size={190} outAt={S_REBUILD} />
    </>
  );

  const towers = SMALL.xs.map((x, k) => {
    const ds = [t(27 + k) + 2, t(30) + k * 8, t(32) + k * 6, t(34) + k * 5, t(37) + k * 6];
    return { x, ds, poses: towerPose(f, { x, floorY: SMALL_FLOOR, w: SMALL.w, h: SMALL.h, drops: ds, sway: 0.12, height: 700 }) };
  });
  const warm = Math.sin(Math.PI * lin(f, t(32), t(35))) * 0.85;
  const safeY = SMALL_FLOOR - SMALL.h * 5 - 22;
  const actTwo = f >= S_REBUILD + 8 && (
    <>
      <Bunting f={f} at={t(25)} y={545} text="MAIL INFRA" x0={200} x1={860} size={84} sag={24} />
      {towers.map((tw, k) => (
        <Plate key={k} f={f} at={S_REBUILD + 14 + k * 4} x={tw.x} w={240} label="DOMAIN" floorY={FLOOR_Y} h={PLATE_H} />
      ))}
      {towers.map((tw, k) =>
        tw.ds.map((d, i) => (
          <GhostSlot key={`g${k}-${i}`} f={f} at={S_REBUILD + 20 + k * 4 + i * 3} until={d + 10} x={tw.x} y={SMALL_FLOOR - SMALL.h * (i + 0.5)} w={SMALL.w} h={SMALL.h} color={i === 4 ? GREEN : "#2870BC"} />
        )),
      )}
      {towers.map((tw, k) =>
        tw.poses.map((p, i) =>
          p.visible ? <Block key={`${k}-${i}`} x={p.x} y={p.y} w={SMALL.w} h={SMALL.h} rot={p.rot} squash={p.squash} color={i === 4 ? GREEN : BRAND[(i + k) % BRAND.length] ?? "#2870BC"} label={i === 4 ? "INBOX" : undefined} glow={i === 4 ? 0 : warm} seed={i + k} /> : null,
        ),
      )}
      <SafeLine f={f} at={t(35)} y={safeY} x0={150} x1={930} />
      {towers.map((tw, k) => {
        const top = tw.poses[4];
        return top && top.visible && !top.falling ? <Dust key={k} f={f} at={tw.ds[4] ?? 0} x={tw.x} y={top.y - SMALL.h / 2} spread={0.8} count={6} /> : null;
      })}
    </>
  );

  return (
    <AbsoluteFill style={{ background: "#F5E6D6", overflow: "hidden" }}>
      <Shake f={f} hits={[{ at: slam, amount: 12 }, { at: topple + 14, amount: 16 }, { at: t(24), amount: 8 }]}>
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
          <Nursery />
          <BackToys />
          {actOne}
          {actTwo}
        </AbsoluteFill>
      </Shake>
      <Vignette />
      <ToyCard
        f={f}
        outAt={END_AT}
        items={[
          { at: t(0), text: "EVERY SEND IS A BLOCK" },
          { at: t(9), text: "STACK SLOWLY" },
          { at: t(14), text: "IT HOLDS", color: GREEN },
          { at: t(15), text: "ONE GIANT BLAST", color: RED },
          { at: t(21), text: "IT ALL COMES DOWN", color: RED },
          { at: t(24), text: "SPAM", color: RED },
          { at: t(25), text: "SMALLER TOWERS", color: "#1F57A8" },
          { at: t(30), text: "SEPARATE DOMAINS", color: "#1F57A8" },
          { at: t(32), text: "WARMED UP", color: "#D9702A" },
          { at: t(34), text: "INSIDE SAFE LIMITS", color: GREEN },
          { at: t(37), text: "STEADY, EVERY DAY", color: GREEN },
        ]}
      />
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Small towers,", "*steady* sending."]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};
