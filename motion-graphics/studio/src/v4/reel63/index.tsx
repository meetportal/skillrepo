import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C } from "../../lib/brand";
import { clamp, expoOut, inOut, mix } from "../../v3/motion";
import {
  Axis,
  Backdrop,
  Callout,
  type Cam,
  camAt,
  type CamKey,
  Cap,
  closeK,
  Dial,
  DomainTiles,
  ExplodedStage,
  type ExplodePlan,
  gapOpen,
  Headline,
  InboxBlocks,
  partY,
  Plinth,
  project,
  ShieldBadge,
  stackTop,
  SweepLight,
  TONES,
  type Tone,
  Tray,
  type V3,
} from "../kits/exploded";
import { EndCard } from "../reel09/endcard";
import { CLOSE, CLOSE_DUR, DIAL_AT, END_AT, EXPLODE, L_AUTH, L_BRAND, L_DOM, L_INB, L_LIM, LOCK_AT, SAFE_AT, SPLIT_AT, t, WARM_AT } from "./timing";

const PLAN: ExplodePlan = { heights: [0.5, 0.26, 0.26, 0.26, 0.26, 0.18], gap: 1.08, openAt: EXPLODE, stagger: 4, dur: 24, closeAt: CLOSE, closeDur: CLOSE_DUR };
const TRAY = { w: 2.4, d: 2.0 };
const MID = 3.55;

type Label = { part: number; at: number; out: number; tone: Tone; kicker?: string[]; lines: { text: string; at: number; color?: string }[]; sub?: { text: string; at: number }[]; anchor: V3; dims: boolean; lift?: number };

const LABELS: Label[] = [
  { part: 1, at: L_DOM - 4, out: L_INB - 5, tone: TONES.domains, kicker: ["Neeche,", "alag alag"], lines: [{ text: "DOMAINS", at: SPLIT_AT[0] }], anchor: [-0.74, 0.22, 0.25], dims: true, lift: 110 },
  { part: 2, at: L_INB, out: L_AUTH - 5, tone: TONES.inboxes, kicker: ["Uske upar,"], lines: [{ text: "WARM", at: WARM_AT }, { text: "INBOXES", at: t(17) }], anchor: [-0.5, 0.22, 0.42], dims: true },
  { part: 3, at: L_AUTH, out: L_LIM - 5, tone: TONES.auth, kicker: ["Phir,"], lines: [{ text: "SPF", at: LOCK_AT[0] }, { text: "DKIM", at: LOCK_AT[1] }, { text: "DMARC", at: LOCK_AT[2] }], anchor: [-0.97, 0.4, -0.06], dims: true },
  { part: 4, at: L_LIM, out: L_BRAND - 5, tone: TONES.limit, kicker: ["Sabse upar,", "har inbox ki"], lines: [{ text: "SAFE", at: DIAL_AT }, { text: "LIMIT", at: t(29) }], anchor: [0, 0.5, -0.47], dims: true },
  { part: 0, at: L_BRAND, out: CLOSE - 6, tone: TONES.brand, lines: [{ text: "MAIL", at: L_BRAND + 4, color: C.brandBlue }, { text: "INFRA", at: t(31), color: C.brandBlue }], sub: [{ text: "ye poora stack", at: t(32) }, { text: "banata hai.", at: t(35) }], anchor: [-0.62, 0.28, 1.18], dims: false, lift: 260 },
];

const weight = (f: number, l: Label) => expoOut(clamp((f - l.at) / 8)) * (1 - inOut(clamp((f - l.out) / 8)));

const dimOf = (f: number, part: number) => LABELS.reduce((d, l) => (l.dims && l.part !== part ? Math.max(d, weight(f, l)) : d), 0);

const KEYS: CamKey[] = [
  { at: 0, yaw: -1.0, pitch: 0.36, dist: 17.5, ty: 0.8, sx: 0, sy: 170 },
  { at: 1, dur: 86, yaw: -0.7 },
  { at: EXPLODE - 4, dur: 36, pitch: 0.27, dist: 27, ty: MID, sy: 30 },
  { at: L_DOM - 10, dur: 24, sx: 172 },
  { at: CLOSE, dur: 16, pitch: 0.36, dist: 17, ty: 0.8, sx: 0, sy: 120 },
];

const camOf = (f: number): Cam => {
  const c = camAt(f, KEYS);
  const orbit = 0.34 * inOut(clamp((f - EXPLODE) / (CLOSE + 60 - EXPLODE)));
  const track = LABELS.reduce((acc, l) => acc + (l.dims ? weight(f, l) * (partY(f, PLAN, l.part) + 0.3 - MID) : 0), 0);
  const push = LABELS.reduce((acc, l) => acc + (l.dims ? weight(f, l) : 0), 0);
  return { ...c, ty: c.ty + track * 0.12, dist: c.dist * (1 - 0.03 * push), yaw: c.yaw + orbit + Math.sin(f * 0.013) * 0.015 };
};

const lockOf = (f: number, i: number) => clamp((f - (LOCK_AT[i] ?? 0)) / 3);
const backOut = (x: number) => (x <= 0 ? 0 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2));

const Stack = ({ f, cam }: { f: number; cam: Cam }) => {
  const fold = 1 - inOut(clamp((f - CLOSE + 8) / 10));
  const split = 0.5 * expoOut(clamp((f - SPLIT_AT[0]) / 12)) + 0.5 * expoOut(clamp((f - SPLIT_AT[1]) / 12));
  const warm = [0, 1, 2, 3].map((i) => inOut(clamp((f - WARM_AT - i * 4) / 18)));
  const dialStand = backOut(clamp((f - L_LIM - 2) / 16)) * fold;
  const dialK = clamp((f - DIAL_AT) / 18);
  const value = mix(0.9 + Math.sin(f * 1.1) * 0.025, 0.27, backOut(dialK)) + Math.sin(f * 0.09) * 0.006 * dialK;
  const top = stackTop(f, PLAN);
  const clunk = closeK(f, PLAN) >= 1 ? 1 : 0;
  const sweep = clamp((f - CLOSE - CLOSE_DUR - 4) / 30);
  return (
    <group>
      <SweepLight k={sweep} y={top + 0.9} z={1.5} />
      <Axis from={PLAN.heights[0] ?? 0} to={top - 0.05} dim={clunk} />
      <group position={[0, partY(f, PLAN, 0), 0]}>
        <Plinth w={2.75} d={2.35} h={PLAN.heights[0] ?? 0.5} dim={dimOf(f, 0)} f={f} />
      </group>
      <group position={[0, partY(f, PLAN, 1), 0]}>
        <Tray w={TRAY.w} d={TRAY.d} h={0.26} tone={TONES.domains} dim={dimOf(f, 1)}>
          <DomainTiles split={split} dim={dimOf(f, 1)} />
        </Tray>
      </group>
      <group position={[0, partY(f, PLAN, 2), 0]}>
        <Tray w={TRAY.w} d={TRAY.d} h={0.26} tone={TONES.inboxes} dim={dimOf(f, 2)}>
          <InboxBlocks warm={warm} dim={dimOf(f, 2)} f={f} face={cam.yaw} flames={fold} />
        </Tray>
      </group>
      <group position={[0, partY(f, PLAN, 3), 0]}>
        <Tray w={TRAY.w} d={TRAY.d} h={0.26} tone={TONES.auth} dim={dimOf(f, 3)}>
          {["SPF", "DKIM", "DMARC"].map((s, i) => (
            <ShieldBadge key={s} text={s} lock={lockOf(f, i)} stand={backOut(clamp((f - (LOCK_AT[i] ?? 0) + 2) / 12)) * fold} dim={dimOf(f, 3)} x={(i - 1) * 0.74} />
          ))}
        </Tray>
      </group>
      <group position={[0, partY(f, PLAN, 4), 0]}>
        <Tray w={TRAY.w} d={TRAY.d} h={0.26} tone={TONES.limit} dim={dimOf(f, 4)}>
          <Dial value={value} stand={dialStand} dim={dimOf(f, 4)} />
        </Tray>
      </group>
      <group position={[0, partY(f, PLAN, 5), 0]} rotation={[gapOpen(f, PLAN, 5) * 0.03, 0, 0]}>
        <Cap w={2.5} d={2.1} h={PLAN.heights[5] ?? 0.18} dim={dimOf(f, 5)} f={f} />
      </group>
    </group>
  );
};

const Labels = ({ f, cam }: { f: number; cam: Cam }) => (
  <>
    {LABELS.map((l) => {
      if (f < l.at - 1 || f > l.out + 8) return null;
      const a = project(cam, [l.anchor[0], partY(f, PLAN, l.part) + l.anchor[1], l.anchor[2]]);
      return <Callout key={l.at} f={f} at={l.at} out={l.out} anchor={a} cy={a.y - (l.lift ?? 0)} tone={l.tone} kicker={l.kicker} lines={l.lines} sub={l.sub} />;
    })}
  </>
);

const Headlines = ({ f }: { f: number }) => (
  <>
    <Headline f={f} out={EXPLODE + 2} main={[{ text: "COLD EMAIL", at: t(1) - 2 }, { text: "SETUP", at: t(3) - 2 }]} sub={{ text: "ke andar kya hota hai?", at: t(4) }} size={124} />
    <Headline f={f} out={SAFE_AT - 6} main={[{ text: "POORA STACK.", at: CLOSE + CLOSE_DUR + 2 }]} sub={{ text: "Mail Infra banata hai.", at: CLOSE + CLOSE_DUR + 8 }} size={104} />
    <Headline f={f} out={END_AT - 10} main={[{ text: "SAFE DOMAINS.", at: SAFE_AT }]} sub={{ text: "Scalable sending.", at: t(39) }} size={100} />
  </>
);

export const ExplodedStack = () => {
  const f = useCurrentFrame();
  const cam = camOf(f);
  const spread = clamp(gapOpen(f, PLAN, 1));
  const fade = inOut(clamp((f - END_AT + 14) / 8));
  return (
    <AbsoluteFill style={{ background: "#EEF1F6" }}>
      <Backdrop f={f} />
      <ExplodedStage cam={cam} spread={spread}>
        <Stack f={f} cam={cam} />
      </ExplodedStage>
      <Labels f={f} cam={cam} />
      <Headlines f={f} />
      <AbsoluteFill style={{ background: C.cream, opacity: fade }} />
      <Grain opacity={0.05} />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Poora stack,", "*ek saath.*"]} proof={["Alag alag domains", "Warm inboxes", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};
