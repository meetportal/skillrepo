import { useEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { fontsReady } from "../../lib/fonts";
import {
  BoardCaptions,
  BoardStage,
  Bulb,
  Button,
  type Cam,
  copyMug,
  dangle,
  DESK_X,
  Dust,
  E,
  FLAG,
  flagArt,
  FOLDER,
  FolderBack,
  FolderCover,
  frameOn,
  handArt,
  HUB,
  hubCard,
  INBOX,
  inboxPhoto,
  Ink,
  LABEL_H,
  labelCard,
  type Light,
  LIST_ROW,
  listMug,
  loadLogo,
  mix3,
  mixCam,
  MUG,
  noteArt,
  partial,
  pillArt,
  Pin,
  propArt,
  REPLY,
  replyCard,
  REPORT,
  REPORT_ROW,
  reportArt,
  Scissors,
  Sheet,
  SLIP,
  slip,
  span,
  Spool,
  stampArt,
  Stamper,
  SUSPECT,
  suspectCard,
  switchArt,
  TAG,
  tagArt,
  tickArt,
  Twine,
  twinePath,
  typedLine,
  type V3,
} from "../kits/evidence-board-pro";
import { EASE, Grain, tween, Vignette } from "../kits/premium";
import { CAPTIONS, COPY, DAWN, DURATION, FILE, HOOK, LINES, LIST, RACE, SLIPS, SNIP, swingAt, TAGS, WEB } from "./timing";

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

type P2 = [number, number];
const PHOTO: P2 = [0, 0];
const SLIP_AT: P2[] = [
  [8, -14.8],
  [8.15, -18.1],
  [7.95, -21.4],
];
const COPY_AT: P2 = [-1, -37];
const LIST_AT: P2 = [9, -55];
const HUB_AT: P2 = [24, -16];
const TAGS_AT: P2 = [50, -14];
const COLD_WEB: P2 = [HUB_AT[0] - 3.9, HUB_AT[1] + 6.3];
const COLD_NEW: P2 = [TAGS_AT[0], TAGS_AT[1] + 5];
const TAG_Y = [1.25, -1.7, -4.65];

const STRING_Z = 0.52;
const pinned = (p: P2): V3 => [p[0], p[1], STRING_Z];

const PHOTO_PIN: P2 = [4.05, -3.5];
const TURN_PIN: P2 = [0.4, -9.6];
const SLIP_PIN = SLIP_AT.map(([x, y]): P2 => [x + 4.12, y + 0.95]);
const COPY_PIN: P2 = [COPY_AT[0] + 4.25, COPY_AT[1] + 4.85];
const LIST_PIN: [P2, P2] = [
  [LIST_AT[0] - 4.3, LIST_AT[1] + 4.98],
  [LIST_AT[0] + 4.3, LIST_AT[1] + 4.98],
];
const RACE_PIN: P2[] = [
  [17.6, -43],
  [14.6, -35.6],
  [19.4, -28],
];
const HUB_PIN: P2 = [HUB_AT[0] - 3.6, HUB_AT[1] - 1.55];

const HOOK_STRING: [P2, P2, number][] = [
  [PHOTO_PIN, TURN_PIN, 0.25],
  [TURN_PIN, SLIP_PIN[0]!, 0.5],
  [SLIP_PIN[0]!, SLIP_PIN[1]!, 0],
  [SLIP_PIN[1]!, SLIP_PIN[2]!, 0],
  [SLIP_PIN[2]!, COPY_PIN, 0.6],
  [COPY_PIN, LIST_PIN[0], 0.3],
  [LIST_PIN[0], LIST_PIN[1], 0.02],
  [LIST_PIN[1], RACE_PIN[0]!, 0.15],
  [RACE_PIN[0]!, RACE_PIN[1]!, 0.15],
  [RACE_PIN[1]!, RACE_PIN[2]!, 0.15],
  [RACE_PIN[2]!, HUB_PIN, 0.15],
];

const ease = (f: number, a: number, b: number, e = EASE.inOut) => tween(f, a, b, e);
const LINEAR = (x: number) => x;
const drift = (f: number, a: number, b: number, from: Cam, to: Cam) => mixCam(from, to, tween(f, a, b, LINEAR));

const glide = (f: number, a: number, b: number, from: Cam, to: Cam, dip: number): Cam => {
  const k = ease(f, a, b);
  const c = mixCam(from, to, k);
  const arc = Math.sin(k * Math.PI);
  const dx = to.tgt[0] - from.tgt[0];
  const dy = to.tgt[1] - from.tgt[1];
  return { ...c, pos: [c.pos[0] - dx * 0.16 * arc, c.pos[1] - dy * 0.16 * arc, c.pos[2] - dip * arc], roll: (c.roll ?? 0) - Math.sign(dx) * 0.05 * arc };
};

const flash = (f: number, at: number, tail = 4) => (f < at ? 0 : Math.exp(-(f - at) / tail));

const CAM = {
  photo: (f: number) => drift(f, 0, HOOK.travel + 20, frameOn(0, 0, 93, { ox: -1.2, mid: 650 }), frameOn(0, 0, 97, { ox: 0.6, mid: 650 })),
  slips: (f: number) => drift(f, HOOK.travel, SLIPS.leave + 30, frameOn(8, -18.1, 97, { ox: 1.4, mid: 700 }), frameOn(8, -18.1, 101, { ox: -0.6, mid: 705 })),
  copy: (f: number) => drift(f, SLIPS.leave, COPY.leave + 30, frameOn(COPY_AT[0], COPY_AT[1], 95, { ox: -1.4, mid: 680 }), frameOn(COPY_AT[0], COPY_AT[1], 100, { ox: 1.2, mid: 680 })),
  list: (f: number) => drift(f, COPY.leave, RACE.from + 24, frameOn(LIST_AT[0], LIST_AT[1], 95, { ox: 1.4, mid: 680 }), frameOn(LIST_AT[0], LIST_AT[1], 100, { ox: -0.8, mid: 680 })),
  hub: (f: number) => drift(f, RACE.to, WEB.pull + 40, frameOn(HUB_AT[0], HUB_AT[1], 95, { ox: -1.2, mid: 700 }), frameOn(HUB_AT[0], HUB_AT[1], 97, { mid: 700 })),
  web: (f: number) => drift(f, WEB.pull, WEB.push + 40, frameOn(HUB_AT[0], HUB_AT[1], 62, { ox: 1.5, mid: 705 }), frameOn(HUB_AT[0], HUB_AT[1], 60.5, { ox: -1.2, mid: 705 })),
  close: (f: number) => drift(f, WEB.push, SNIP.cut, frameOn(HUB_AT[0], HUB_AT[1], 64, { ox: -1.6, mid: 700 }), frameOn(HUB_AT[0], HUB_AT[1], 66.5, { ox: 0.4, mid: 700 })),
  snip: (f: number) => drift(f, SNIP.cut, TAGS.lift + 20, frameOn(HUB_AT[0] - 0.7, HUB_AT[1] + 1.55, 70, { ox: 1.5, oy: -1.5, mid: 690 }), frameOn(HUB_AT[0] - 0.7, HUB_AT[1] + 1.55, 72, { ox: 0.6, oy: -1, mid: 690 })),
  tags: (f: number) => drift(f, TAGS.lift, DAWN.cut, frameOn(TAGS_AT[0], TAGS_AT[1], 82, { ox: -1.8, mid: 700 }), frameOn(TAGS_AT[0], TAGS_AT[1], 86, { ox: 0.8, mid: 702 })),
  dawn: (f: number) => drift(f, DAWN.cut, FILE.cut, frameOn(0, 0, 92, { ox: 1.8, oy: -1.2, mid: 670 }), frameOn(0, 0, 97, { ox: -0.4, mid: 670 })),
  desk: (f: number) => mixCam(frameOn(DESK_X, 0, 93, { ox: 1.6, oy: -4, mid: 885 }), frameOn(DESK_X, 0, 98, { ox: 0, oy: -1.6, mid: 885 }), tween(f, FILE.cut, DURATION, EASE.out)),
};

const curve = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");

const race = (f: number): Cam => {
  const from = CAM.list(f);
  const to = CAM.hub(f);
  const u = tween(f, RACE.from, RACE.to, EASE.inOut);
  const pos = curve([from.pos, [15.5, -57, 9], [17, -48.8, 5], [15.4, -41, 4.7], [18, -32, 6.4], to.pos]).getPoint(u);
  const tgt = curve([from.tgt, [14.8, -50, 0.2], [16.2, -42.4, 0], [16.4, -34, 0], [19.4, -24, 0], to.tgt]).getPoint(u);
  const mid = Math.sin(u * Math.PI);
  return { pos: [pos.x, pos.y, pos.z], tgt: [tgt.x, tgt.y, tgt.z], fov: 40 + mid * 14, roll: Math.sin(u * Math.PI * 2) * -0.09 };
};

const camAt = (f: number): Cam => {
  if (f < HOOK.travel) return CAM.photo(f);
  if (f < SLIPS.leave) return glide(f, HOOK.travel, SLIPS.land, CAM.photo(f), CAM.slips(f), 7);
  if (f < COPY.leave) return glide(f, SLIPS.leave, COPY.land, CAM.slips(f), CAM.copy(f), 7);
  if (f < RACE.from) return glide(f, COPY.leave, LIST.land, CAM.copy(f), CAM.list(f), 7);
  if (f < RACE.to) return race(f);
  if (f < WEB.push) return mixCam(CAM.hub(f), CAM.web(f), ease(f, WEB.pull, WEB.pull + 45));
  if (f < SNIP.cut) return mixCam(CAM.web(f), CAM.close(f), ease(f, WEB.push, WEB.push + 50));
  if (f < DAWN.cut) return mixCam(CAM.snip(f), CAM.tags(f), ease(f, TAGS.lift, TAGS.land));
  if (f < FILE.cut) return CAM.dawn(f);
  return CAM.desk(f);
};

const HITS: [number, number][] = [
  [0, 0.16],
  [SLIPS.stopped, 0.08],
  [COPY.stamp, 0.3],
  [LIST.stamp, 0.3],
  [RACE.to, 0.12],
  ...WEB.cards.map((c): [number, number] => [c, 0.16]),
  [WEB.dye, 0.14],
  [WEB.over, 0.34],
  [SNIP.snip, 0.16],
  [TAGS.land, 0.12],
  ...TAGS.tags.map((c): [number, number] => [c, 0.1]),
  [DAWN.reply, 0.3],
  [FILE.shut, 0.16],
  [FILE.stamp, 0.3],
];

const shaken = (f: number, c: Cam): Cam => {
  let x = 0;
  let y = 0;
  HITS.forEach(([at, amp]) => {
    const k = f - at;
    if (k < 0 || k > 20) return;
    const a = amp * Math.exp(-k / 3.4);
    x += a * Math.sin(k * 2.3 + 0.6) * 0.6;
    y += a * Math.cos(k * 2.8);
  });
  const strain = f >= WEB.strain && f < SNIP.cut ? tween(f, WEB.strain, WEB.over, EASE.in) * (f < WEB.over ? 1 : flash(f, WEB.over, 6)) : 0;
  x += Math.sin(f * 2.1) * strain * 0.045;
  y += Math.cos(f * 2.7) * strain * 0.045;
  return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], tgt: [c.tgt[0] + x * 0.8, c.tgt[1] + y * 0.8, c.tgt[2]], roll: (c.roll ?? 0) + x * 0.012 };
};

const lightAt = (f: number, cam: Cam): Light => {
  const aim: P2 = [cam.tgt[0], cam.tgt[1] + 2.2];
  const night: Light = { aim, color: E.key, power: 5.7, fill: 0.26, angle: 0.44, cool: 0.16 };
  if (f >= FILE.cut) return { aim: [DESK_X + 0.5, 1], color: E.dawn, power: 5.1, fill: 0.4, angle: 0.66, cool: 0.22, from: [-13, 14, 17], penumbra: 0.7 };
  if (f >= DAWN.cut) return { aim: [cam.tgt[0], cam.tgt[1] + 1], color: "#FFE0B8", power: 5.6, fill: 0.42, angle: 0.62, cool: 0.4, morning: true, from: [-13, 12, 16] };
  if (f >= RACE.from && f < WEB.push + 50) {
    const wide = f < RACE.to ? 0 : ease(f, WEB.pull, WEB.pull + 45) * (1 - ease(f, WEB.push, WEB.push + 50));
    const u = f < RACE.to ? Math.sin(ease(f, RACE.from, RACE.to) * Math.PI) : 0;
    return { ...night, aim: [aim[0], aim[1] + u * 3], angle: 0.44 + wide * 0.16 + u * 0.08, power: 5.7 + wide * 0.3 + u };
  }
  if (f >= TAGS.lift) {
    const dim = tween(f, TAGS.warm[0], TAGS.lit, EASE.inOut);
    return { ...night, power: 5.7 - dim * 3.7, angle: 0.48, cool: 0.16 + dim * 0.06 };
  }
  return night;
};

const dyed = (p: number, from: string, to: string, soft = 0.5) => {
  const a = new THREE.Color(from);
  const b = new THREE.Color(to);
  return (s: number, total: number) => {
    const k = Math.max(0, Math.min(1, (p * (total + soft) - s) / soft));
    return a.clone().lerp(b, k);
  };
};

const drop = (f: number, at: number, dur = 5) => {
  const k = tween(f, at - dur, at, EASE.in);
  return { on: f >= at - dur, z: (1 - k) * 8, tip: (1 - k) * 0.5, curl: 0.35 + flash(f, at, 5) * 0.9 * Math.cos((f - at) * 0.7) };
};

const Stamped: React.FC<{ f: number; at: number; label: string; color: string; size: number; x: number; y: number; rot: number }> = ({ f, at, label, color, size, x, y, rot }) => {
  if (f < at) return null;
  const s = stampArt(label, color, size);
  return <Ink tex={s.tex} w={s.w} h={s.h} x={x} y={y} rot={rot} order={5} />;
};

const Photo: React.FC<{ f: number }> = ({ f }) => {
  const dawn = f >= DAWN.cut;
  const r = drop(f, DAWN.reply, 6);
  return (
    <>
      <Sheet tex={inboxPhoto()} w={INBOX.w} h={INBOX.h} at={[...PHOTO, 0]} rot={-0.012} curl={0.5} gloss={0.34}>
        <Stamped f={f} at={0} label="No replies" color={E.redInk} size={166} x={0} y={-1.55} rot={0.105} />
      </Sheet>
      <Pin at={[-0.1, 4.95]} />
      <Pin at={PHOTO_PIN} loop={dawn ? E.green : E.red} lean={0.2} />
      <Pin at={TURN_PIN} loop={dawn ? E.green : E.red} lean={-0.16} />
      {dawn && r.on ? (
        <>
          <Sheet tex={replyCard("Priya Nair", ["Sure, Thursday", "works?"])} w={REPLY.w} h={REPLY.h} at={[0.05, 0.25, 0.42 + r.z]} rot={-0.035 + r.tip * 0.4} tip={[-r.tip, r.tip * 0.6, 0]} curl={r.curl} />
          <Pin at={[3.6, 2.5]} color={E.green} z={0.4} p={tween(f, DAWN.reply + 2, DAWN.reply + 7, EASE.in)} />
          <Dust f={f} at={DAWN.reply} origin={[0, -1.6, 0.6]} />
        </>
      ) : null}
    </>
  );
};

const Slips: React.FC<{ f: number }> = ({ f }) => {
  const word = handArt("nothing.", 190, E.redInk);
  const texts = [
    ["Daniel Okafor", "Sure, let's talk"],
    ["Maya Chen", "Send me details"],
    ["Priya Nair", ""],
  ] as const;
  const hit = flash(f, SLIPS.stopped, 7) * Math.cos((f - SLIPS.stopped) * 0.6);
  return (
    <>
      {texts.map(([name, line], i) => (
        <group key={name}>
          <Sheet tex={slip(name, line)} w={SLIP.w} h={SLIP.h} at={[...SLIP_AT[i]!, i * 0.02]} rot={[0.012, -0.014, 0.008][i]} curl={0.42 + (i === 2 && f >= SLIPS.stopped ? hit * 0.5 : 0)}>
            {i === 2 ? <Ink tex={word.tex} w={word.w} h={word.h} x={-0.2} y={-0.46} rot={0.03} p={tween(f, SLIPS.stopped - 2, SLIPS.stopped + 13, LINEAR)} /> : null}
          </Sheet>
          <Pin at={SLIP_PIN[i]!} loop={E.red} lean={[0.1, -0.12, 0.16][i]} />
        </group>
      ))}
    </>
  );
};

const Suspect: React.FC<{ f: number; at: P2; name: string; nameAt: number; stampAt: number; mug: THREE.Texture; children?: ReactNode; onMug?: ReactNode; rot: number }> = ({ f, at, name, nameAt, stampAt, mug, children, onMug, rot }) => {
  const word = handArt(name, 176, "#1B1A22");
  const s = stampArt("Cleared", E.greenInk, 162);
  const thump = flash(f, stampAt, 6) * Math.cos((f - stampAt) * 0.8);
  return (
    <>
      <Sheet tex={suspectCard()} w={SUSPECT.w} h={SUSPECT.h} at={[...at, 0]} rot={rot} curl={0.4 + thump * 0.3}>
        <Ink tex={word.tex} w={word.w} h={word.h} x={-SUSPECT.w / 2 + word.w / 2 + 0.3} y={-3.86} p={tween(f, nameAt - 3, nameAt + 15, LINEAR)} />
        <Sheet tex={mug} w={MUG.w} h={MUG.h} at={[0, 0.24, 0.14]} rot={-rot * 1.6} curl={0.18} gloss={0.36}>
          {onMug}
        </Sheet>
      </Sheet>
      {f >= stampAt ? (
        <Sheet tex={s.tex} w={s.w} h={s.h} at={[at[0] + 0.55, at[1] + 3.66, 0.32]} rot={0.075} curl={0.02} cut />
      ) : null}
      <Stamper f={f} hit={stampAt} at={[at[0] + 0.55, at[1] + 3.66, 0.3]} rot={0.075} w={s.w} h={s.h} color={E.greenInk} />
      <Dust f={f} at={stampAt} origin={[at[0] + 0.55, at[1] + 3.7, 0.6]} />
      {children}
    </>
  );
};

const CopyCase: React.FC<{ f: number }> = ({ f }) => {
  const n = drop(f, COPY.note);
  return (
    <Suspect f={f} at={COPY_AT} rot={0.014} name="The copy" nameAt={COPY.name} stampAt={COPY.stamp} mug={copyMug()}>
      <Pin at={COPY_PIN} loop={E.red} lean={-0.1} />
      {n.on ? <Sheet tex={noteArt(["Nice email!", "Maya"])} w={5} h={3.1} at={[COPY_AT[0] + 1.95, COPY_AT[1] - 1.05, 0.42 + n.z]} rot={-0.06} tip={[-n.tip, 0, 0]} curl={n.curl + 0.2} /> : null}
    </Suspect>
  );
};

const ListCase: React.FC<{ f: number }> = ({ f }) => (
  <Suspect
    f={f}
    at={LIST_AT}
    rot={-0.012}
    name="The list"
    nameAt={LIST.name}
    stampAt={LIST.stamp}
    mug={listMug()}
    onMug={LIST.ticks.map((t, i) => {
      const [x, y] = LIST_ROW(i);
      return <Ink key={t} tex={tickArt()} w={1.2} h={1.2} x={x} y={y} p={tween(f, t - 1, t + 6, LINEAR)} order={3} />;
    })}
  >
    <Pin at={LIST_PIN[0]} loop={E.red} lean={0.14} />
    <Pin at={LIST_PIN[1]} loop={E.red} lean={-0.1} />
  </Suspect>
);

const SPOKES: { label: string; w: number; at: P2; hub: P2; card: P2; rot: number }[] = [
  { label: "Cold email", w: 7.1, at: COLD_WEB, hub: [HUB_AT[0] - 1.9, HUB_AT[1] + 1.55], card: [-2, -1.6], rot: -0.025 },
  { label: "Invoices", w: 6.1, at: [HUB_AT[0] + 4.2, HUB_AT[1] + 5.9], hub: [HUB_AT[0] + 2.3, HUB_AT[1] + 1.55], card: [-2.4, -1.5], rot: 0.03 },
  { label: "Hiring", w: 5.6, at: [HUB_AT[0] + 2.5, HUB_AT[1] - 5.6], hub: [HUB_AT[0] + 1.7, HUB_AT[1] - 1.55], card: [0, 1.6], rot: -0.02 },
];

const CROSS: { from: P2; to: P2; at: number }[] = [
  { from: [SPOKES[1]!.at[0] + 2.75, SPOKES[1]!.at[1] - 1.5], to: [SPOKES[2]!.at[0] + 2.1, SPOKES[2]!.at[1] + 1.55], at: 1 },
  { from: [SPOKES[2]!.at[0] - 2.2, SPOKES[2]!.at[1] + 1.4], to: RACE_PIN[2]!, at: 5 },
  { from: [HUB_AT[0] + 4.5, HUB_AT[1] - 1.3], to: [SPOKES[2]!.at[0] + 2.1, SPOKES[2]!.at[1] + 1.55], at: 7 },
  { from: [HUB_AT[0] - 4.5, HUB_AT[1] + 1.3], to: [HUB_AT[0] - 11, HUB_AT[1] + 5.2], at: 3 },
];

const coldAt = (f: number): V3 => {
  const k = ease(f, TAGS.lift, TAGS.land);
  const p = mix3([...COLD_WEB, 0], [...COLD_NEW, 0], k);
  return [p[0], p[1], Math.sin(Math.min(1, k * 1.02) * Math.PI) * 3];
};

const Flag: React.FC<{ f: number; at: number; x: number; y: number; rot: number; fall?: number }> = ({ f, at, x, y, rot, fall = Infinity }) => {
  const d = drop(f, at, 4);
  if (!d.on) return null;
  const k = Math.max(0, f - fall);
  if (k > 34) return null;
  return <Sheet tex={flagArt()} w={FLAG.w} h={FLAG.h} at={[x + Math.sin(k * 0.24) * 1.1, y - k * k * 0.02 - k * 0.06, 0.4 + d.z + Math.min(3, k * 0.22)]} rot={rot + k * 0.045} tip={[k * 0.12, Math.sin(k * 0.3) * 0.7, 0]} curl={d.curl * 0.5} />;
};

const Web: React.FC<{ f: number }> = ({ f }) => {
  const cold = coldAt(f);
  const strain = f >= WEB.strain ? tween(f, WEB.strain, WEB.over, EASE.in) : 0;
  const over = flash(f, WEB.over, 6);
  const o = stampArt("Overloaded", E.redInk, 128);
  const slack = f >= SNIP.snip ? 1 - flash(f, SNIP.snip, 8) : 0;
  const hum = (1 - slack) * (f < SNIP.cut ? strain * 0.05 + flash(f, WEB.dye, 6) * 0.22 : 0.03);
  return (
    <>
      <Sheet tex={hubCard()} w={HUB.w} h={HUB.h} at={[...HUB_AT, 0]} rot={0.006 + strain * 0.02 * Math.sin(f * 1.9) * (1 - over) + (f >= WEB.over ? -0.03 : 0)} curl={0.3 + strain * 0.5 + over * 0.5}>
        {f >= WEB.over ? <Ink tex={o.tex} w={o.w} h={o.h} x={0.9} y={1.12} rot={0.03} order={5} /> : null}
      </Sheet>
      <Stamper f={f} hit={WEB.over} at={[HUB_AT[0] + 0.9, HUB_AT[1] + 1.12, 0.3]} rot={0.005} w={o.w} h={o.h} color={E.redInk} />
      <Dust f={f} at={WEB.over} origin={[HUB_AT[0], HUB_AT[1] + 1, 0.6]} />
      <Pin at={HUB_PIN} loop={E.red} lean={-0.14} />
      {SPOKES.map((s, i) => {
        const at = WEB.cards[i]!;
        const isCold = i === 0;
        const c: V3 = isCold ? cold : [...s.at, 0];
        const d = drop(f, at);
        const end: V3 = [c[0] + s.card[0], c[1] + s.card[1], STRING_Z + c[2]];
        const grow = tween(f, at - 1, at + 9, EASE.out);
        const dye = tween(f, WEB.dye - 6 + i * 3, WEB.dye + 7 + i * 3, EASE.inOut);
        const sag = 0.85 * (1 - tween(f, WEB.dye - 2, WEB.dye + 6, EASE.out));
        const shake = hum * Math.sin(f * 2.6 + i);
        const cut = isCold && f >= SNIP.snip;
        return (
          <group key={s.label}>
            {d.on ? <Sheet tex={labelCard(s.label, s.w)} w={s.w} h={LABEL_H} at={[c[0], c[1], c[2] + d.z]} rot={s.rot * (isCold ? 1 - ease(f, TAGS.lift, TAGS.land) : 1)} tip={[-d.tip, 0, 0]} curl={d.curl} /> : null}
            <Flag f={f} at={WEB.dye + 4 + i * 4} x={s.at[0] + [1.05, 0.2, 0.2][i]!} y={s.at[1] - 1.02} rot={[0.06, -0.05, 0.05][i]!} fall={isCold ? SNIP.snip + 1 : undefined} />
            <Pin at={[end[0], end[1], 0]} z={c[2]} p={tween(f, at, at + 4, EASE.in)} loop={f >= WEB.dye ? E.red : E.twine} lean={0.1 - i * 0.1} />
            <Pin at={s.hub} p={tween(f, at - 5, at - 1, EASE.in)} loop={f >= WEB.dye - 6 ? E.red : E.twine} lean={-0.1 + i * 0.1} />
            {f >= at && !cut ? <Twine id={`${s.label}${f}`} path={partial(span(pinned(s.hub), end, sag, shake), grow)} color={dyed(dye, E.twine, E.red)} /> : null}
          </group>
        );
      })}
      {CROSS.map((c, i) => {
        const at = WEB.dye - 6 + c.at;
        return f >= at ? (
          <group key={i}>
            <Pin at={c.from} loop={E.red} p={tween(f, at - 3, at, EASE.in)} lean={0.12} />
            <Pin at={c.to} loop={E.red} p={tween(f, at + 1, at + 4, EASE.in)} lean={-0.12} />
            <Twine id={`x${i}${f}`} path={partial(span(pinned(c.from), pinned(c.to), 0, hum * Math.sin(f * 2.3 + i)), tween(f, at, at + 6, EASE.out))} color={E.red} />
          </group>
        ) : null;
      })}
      {f >= WEB.dye - 2 && f < TAGS.lift ? <pointLight position={[HUB_AT[0], HUB_AT[1] + 1, 7]} color="#FF2410" intensity={(tween(f, WEB.dye - 2, WEB.dye + 4) * 4 + flash(f, WEB.dye + 2, 7) * 16 + over * 14) * (1 - slack)} distance={22} decay={0.8} /> : null}
      {f >= SNIP.snip ? <Twine id={`stub${f}`} path={dangle(pinned(SPOKES[0]!.hub), 2.1, -2.45, f - SNIP.snip, { decay: 15, speed: 0.34, rest: 0.1 })} color={E.red} /> : null}
      {f >= SNIP.snip && f < TAGS.land - 1 ? (
        <Twine
          id={`tail${f}`}
          path={dangle([cold[0] - 2, cold[1] - 1.6, STRING_Z + cold[2]], 2.4, 0.64, f - SNIP.snip, { decay: 16, rest: -1.1 * Math.sin(ease(f, TAGS.lift, TAGS.land) * Math.PI) })}
          color={E.red}
        />
      ) : null}
    </>
  );
};

const Snip: React.FC<{ f: number }> = ({ f }) => {
  if (f < SNIP.cut || f > TAGS.lift + 12) return null;
  const enter = tween(f, SNIP.cut - 5, SNIP.cut + 11, EASE.out);
  const leave = tween(f, SNIP.snip + 9, SNIP.snip + 26, EASE.in);
  const shut = tween(f, SNIP.snip - 5, SNIP.snip + 1, EASE.in);
  const open = 0.34 * (1 - shut) + 0.03 + leave * 0.12;
  const away = (1 - enter) * 9 + leave * 16;
  const dir = 3.62;
  return <Scissors at={[HUB_AT[0] - 3.7 - Math.cos(dir) * (4.4 + away), HUB_AT[1] + 3.2 - Math.sin(dir) * (4.4 + away), 1.15 + leave * 2]} rot={dir} open={open} scale={0.84} />;
};

const CORD = TAG_Y.reduce<THREE.Vector3[]>((path, y, i) => {
  const x = TAGS_AT[0] - 3.5;
  const top = i ? TAGS_AT[1] + TAG_Y[i - 1]! + 1.7 : TAGS_AT[1] + 12;
  const socket = TAGS_AT[1] + y + 2.12;
  return [...path, ...span([x, top, -0.035], [x, socket + 0.25, -0.035]), ...span([x, socket + 0.2, 0], [x, socket, 0.82], 0, 0, 0.05), ...span([x, socket - 0.2, 0.6], [x, socket - 0.44, -0.035], 0, 0, 0.05)];
}, []);

const Tags: React.FC<{ f: number }> = ({ f }) => {
  if (f < TAGS.lift) return null;
  const eyelet = TAG_Y.map((y, i): P2 => [TAGS_AT[0] + [0, 0.1, -0.05][i]! + TAG.w / 2 - 0.78, TAGS_AT[1] + y]);
  const start: P2 = [COLD_NEW[0] - 2, COLD_NEW[1] - 1.6];
  const turn: P2 = [TAGS_AT[0] + 4.25, TAGS_AT[1] + 3.5];
  const nodes = [turn, ...eyelet];
  const green = tween(f, TAGS.warm[0], TAGS.lit + 4, EASE.inOut);
  return (
    <>
      <Pin at={turn} p={tween(f, TAGS.land - 3, TAGS.land + 1, EASE.in)} loop={green > 0.12 ? E.green : E.red} lean={0.14} />
      {f >= TAGS.land - 1 ? <Twine id={`lead${f}`} path={partial(span(pinned(start), pinned(turn), 0.1), tween(f, TAGS.land - 1, TAGS.land + 4, EASE.out))} color={dyed(Math.min(1, green * 5), E.red, E.green)} /> : null}
      <Twine id="cord" r={0.055} color="#1A1614" path={CORD} />
      {DOMAINS.map((d, i) => {
        const at = TAGS.tags[i]!;
        const s = drop(f, at);
        const glow = tween(f, TAGS.warm[i]!, TAGS.warm[i]! + 16, EASE.inOut);
        const seg = tween(f, at - 1, at + 6, EASE.out);
        const local = Math.max(0, Math.min(1, (green * 1.2 - 0.2) * 3 - i));
        return (
          <group key={d}>
            <Bulb at={[TAGS_AT[0] - 3.5, TAGS_AT[1] + TAG_Y[i]! + 1.36, 0.85]} glow={glow * (0.97 + 0.03 * Math.sin(f * 0.5 + i * 2))} />
            {s.on ? (
              <Sheet tex={tagArt(d)} w={TAG.w} h={TAG.h} at={[TAGS_AT[0] + [0, 0.1, -0.05][i]!, TAGS_AT[1] + TAG_Y[i]!, s.z]} rot={[0.006, -0.01, 0.008][i]} tip={[-s.tip, 0, 0]} curl={s.curl * 0.6} cut />
            ) : null}
            <Pin at={eyelet[i]!} p={tween(f, at, at + 4, EASE.in)} loop={local > 0.9 ? E.green : E.red} color={E.brass} lean={0.1 - i * 0.08} />
            {f >= at ? <Twine id={`t${i}${f}`} path={partial(span(pinned(nodes[i]!), pinned(nodes[i + 1]!), 0.12, flash(f, at + 5, 5) * 0.12 * Math.sin(f * 2.2)), seg)} color={dyed(local, E.red, E.green)} /> : null}
          </group>
        );
      })}
    </>
  );
};

const PROPS: { art: () => THREE.Texture; w: number; h: number; at: P2; rot: number; pin?: P2 }[] = [
  { art: propArt.map, w: 7, h: 8, at: [-3.6, -11.2], rot: 0.07, pin: [-3.4, -7.8] },
  { art: propArt.print, w: 5, h: 6, at: [1.7, -10.1], rot: -0.09, pin: [2.2, -7.7] },
  { art: propArt.night, w: 6.4, h: 7.6, at: [-4.4, 9.6], rot: -0.05 },
  { art: propArt.kraft, w: 8, h: 5.4, at: [4.4, 8.6], rot: 0.08 },
  { art: propArt.night, w: 6.4, h: 7.6, at: [5.6, -27], rot: 0.06, pin: [5.6, -23.6] },
  { art: propArt.sticky, w: 4, h: 4, at: [11.4, -27], rot: -0.1 },
  { art: propArt.kraft, w: 8, h: 5.4, at: [-3.4, -46.2], rot: 0.06, pin: [-3.4, -44] },
  { art: propArt.print, w: 5, h: 6, at: [-5.4, -28], rot: 0.09 },
  { art: propArt.map, w: 7, h: 8, at: [7, -65.4], rot: -0.06, pin: [7, -62] },
  { art: propArt.night, w: 6.4, h: 7.6, at: [13.6, -65.6], rot: 0.05, pin: [13.6, -62.2] },
  { art: propArt.print, w: 5, h: 6, at: [21.6, -45], rot: 0.12, pin: [21.4, -42.4] },
  { art: propArt.map, w: 7, h: 8, at: [10, -40.5], rot: 0.12, pin: [10.4, -37] },
  { art: propArt.night, w: 6.4, h: 7.6, at: [21.6, -35.2], rot: -0.14, pin: [21.2, -32] },
  { art: propArt.kraft, w: 8, h: 5.4, at: [12.4, -29.6], rot: -0.1, pin: [12.4, -27.4] },
  { art: propArt.ask, w: 4, h: 4, at: [24.6, -28], rot: 0.12, pin: [24.75, -26.35] },
  { art: propArt.print, w: 5, h: 6, at: [30.6, -30], rot: 0.1, pin: [30.6, -27.4] },
  { art: propArt.map, w: 7, h: 8, at: [30, -38.4], rot: -0.08, pin: [30, -34.9] },
  { art: propArt.night, w: 6.4, h: 7.6, at: [46.4, -25.2], rot: 0.05, pin: [46.4, -21.9] },
  { art: propArt.kraft, w: 8, h: 5.4, at: [53.4, -24], rot: -0.07, pin: [53.4, -21.8] },
  { art: propArt.map, w: 7, h: 8, at: [54, -2.4], rot: 0.08 },
  { art: propArt.print, w: 5, h: 6, at: [45.6, -1.6], rot: -0.07 },
  { art: propArt.map, w: 7, h: 8, at: [38, -13], rot: -0.1, pin: [38, -9.5] },
];

const Clutter: React.FC<{ cam: Cam }> = ({ cam }) => (
  <>
    {PROPS.map((p, i) =>
      Math.hypot(p.at[0] - cam.tgt[0], (p.at[1] - cam.tgt[1]) * 0.62) < 24 ? (
        <group key={i}>
          <Sheet tex={p.art()} w={p.w} h={p.h} at={[...p.at, p.art === propArt.sticky || p.art === propArt.ask ? 0.6 : (i % 2) * 0.5 - 0.03]} rot={p.rot} curl={0.4} />
          {p.pin ? <Pin at={p.pin} z={p.art === propArt.ask ? 0.5 : 0} lean={(i % 3) * 0.1 - 0.1} /> : null}
        </group>
      ) : null,
    )}
  </>
);

const PATHS = HOOK_STRING.map(([a, b, sag], i) => span(pinned(a), pinned(b), sag, 0, i >= 7 ? 0.045 : 0.085));

const Night: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => (
  <>
    <Photo f={f} />
    <Slips f={f} />
    <CopyCase f={f} />
    <ListCase f={f} />
    {RACE_PIN.map((p, i) => (
      <Pin key={i} at={p} loop={E.red} lean={i % 2 ? 0.2 : -0.2} />
    ))}
    {PATHS.map((p, i) => (
      <Twine key={i} id={`s${i}`} path={p} color={f >= DAWN.cut ? E.green : E.red} sides={i >= 7 ? 20 : 10} />
    ))}
    <Web f={f} />
    <Snip f={f} />
    <Tags f={f} />
    <Clutter cam={cam} />
  </>
);

const TIE = twinePath([
  [3.6, -9.4, 1.4],
  [3.3, -7.9, 0.5],
  [2.0, -6.6, 0.26],
  [1.75, -5.8, 0.24],
  [2.3, -5.2, 0.24],
  [3.1, -4.5, 0.24],
  [3.5, -3.6, 0.24],
  [2.7, -2.95, 0.24],
  [1.85, -3.6, 0.24],
  [2.4, -4.6, 0.32],
  [3.3, -5.4, 0.32],
  [3.45, -6.2, 0.26],
  [2.7, -6.75, 0.26],
  [1.95, -6.1, 0.28],
  [2.5, -5.0, 0.4],
  [3.25, -4.2, 0.3],
  [3.3, -3.4, 0.28],
  [2.6, -3.1, 0.28],
  [1.95, -3.8, 0.28],
  [1.4, -4.7, 0.2],
  [0.3, -5.1, 0.16],
  [-0.5, -4.8, 0.16],
]);

const CaseFile: React.FC<{ f: number }> = ({ f }) => {
  const x = DESK_X;
  const open = 2.75 * (1 - tween(f, FILE.close, FILE.shut, EASE.in)) + flash(f, FILE.shut, 3) * (f >= FILE.shut ? 0.05 * Math.abs(Math.sin((f - FILE.shut) * 0.7)) : 0);
  const on = f >= FILE.warm;
  const press = flash(f, FILE.warm, 4);
  const solved = stampArt("Solved", E.greenInk, 208);
  const lines = [
    { ...typedLine(LINES.start.text, 208), at: LINES.start.at, y: 2.05 },
    { ...typedLine(LINES.url.text, 169, "#0F45C4"), at: LINES.url.at, y: -0.08 },
    { ...typedLine(LINES.pay.text, 112), at: LINES.pay.at, y: -1.78 },
  ];
  const drops = f < FILE.cut + 8 ? 1 - tween(f, FILE.cut - 4, FILE.cut + 6, EASE.out) : 0;
  return (
    <>
      <FolderBack at={[x, 0, 0.04]} />
      <Sheet tex={reportArt(DOMAINS)} w={REPORT.w} h={REPORT.h} at={[x + 0.05, 0.62 - drops * 1.5, 0.05 + drops * 2]} rot={0.008} curl={0.12}>
        {DOMAINS.map((d, i) => {
          const at = FILE.rows[i]!;
          return f >= at ? <Ink key={d} tex={pillArt()} w={2.92} h={0.96} x={REPORT.w / 2 - 1.92} y={REPORT_ROW(i)} scale={1 + flash(f, at, 2.4) * 0.16} order={4} /> : null;
        })}
        <Ink tex={switchArt(on)} w={2.3} h={1.3} x={REPORT.w / 2 - 1.92} y={REPORT.h / 2 - 3.14} scale={1 - press * 0.07} order={4} />
      </Sheet>
      <FolderCover at={[x, 0, 0.42]} open={open}>
        {f >= FILE.stamp ? <Ink tex={solved.tex} w={solved.w} h={solved.h} x={-0.55} y={4.78} rot={0.07} order={5} /> : null}
        {lines.map((l) => {
          const n = l.at.filter((t) => t <= f).length;
          return n ? <Ink key={l.w} tex={l.tex} w={l.w} h={l.h} x={-FOLDER.w / 2 + 0.52 + l.w / 2} y={l.y} p={l.stops[n - 1]} order={3} /> : null;
        })}
      </FolderCover>
      {f >= FILE.shut ? (
        <>
          <Stamper f={f} hit={FILE.stamp} at={[x - 0.55, 4.72, 0.5]} rot={0.07} w={solved.w} h={solved.h} color={E.greenInk} exit={[4, 12]} />
          <Dust f={f} at={FILE.stamp} origin={[x - 0.55, 4.7, 1]} />
          <group position={[x, 0, 0.42]}>
            <Button at={[2.7, -3.6, 0.05]} />
            <Button at={[2.7, -6.05, 0.05]} />
            <Twine id={`tie${Math.min(f, FILE.shut + 70)}`} path={partial(TIE, tween(f, FILE.shut + 2, FILE.shut + 62, EASE.inOut))} color={E.red} />
          </group>
        </>
      ) : null}
      <Spool at={[x + 3.6, -10.3, 1.45]} rot={[Math.PI / 2 - 0.35, 0.5, 0]} />
    </>
  );
};

export const ColdCase: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("board assets"));
  useEffect(() => {
    Promise.all([fontsReady, loadLogo()]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#0A0706" }} />;
  const cam = shaken(f, camAt(f));
  const desk = f >= FILE.cut;
  const day = f >= DAWN.cut;
  return (
    <AbsoluteFill style={{ background: "#0A0706", overflow: "hidden" }}>
      <BoardStage f={f} cam={cam} light={lightAt(f, cam)} swing={day ? [0, 0] : swingAt(f)} desk={desk}>
        {desk ? <CaseFile f={f} /> : <Night f={f} cam={cam} />}
      </BoardStage>
      <AbsoluteFill style={{ background: day ? "linear-gradient(128deg, rgba(255,226,180,0.2) 0%, rgba(255,226,180,0) 46%)" : "linear-gradient(132deg, rgba(255,196,124,0.2) 0%, rgba(255,196,124,0.05) 34%, rgba(255,196,124,0) 52%)", mixBlendMode: "screen" }} />
      <Vignette strength={day ? 0.18 : 0.34} />
      <BoardCaptions f={f} lines={CAPTIONS} y={1196} />
      <Grain f={f} opacity={0.13} />
    </AbsoluteFill>
  );
};
