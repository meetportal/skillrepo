import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { fontsReady } from "../../lib/fonts";
import {
  buildDoc,
  type Cam,
  COUNTER_Y,
  CounterCaptions,
  CounterStage,
  curlPath,
  type Doc,
  docEnd,
  Dust,
  fedLength,
  flatPath,
  type KeyLight,
  type Line,
  loadCounterAssets,
  Marker,
  mix3,
  mixCam,
  Pendant,
  type Placed,
  pointOn,
  Printer,
  SLOT,
  Spike,
  stampArt,
  Stamper,
  strikeArt,
  GRAIN_TILES,
  layout,
  Strip,
  TexturePreload,
  StripMark,
  type V3,
} from "../kits/receipt-counter-pro";
import { EASE, Grain, tween, Vignette } from "../kits/premium";
import { BACK, BOTTOM, BRAND, CAPTIONS, HOOK, ITEMS, NEW, OFFER, STRIKE, TEAR, TOTAL } from "./timing";

const LINES_A: Line[] = [
  { kind: "logo", h: 1.3, at: HOOK.head },
  { kind: "text", text: "RINGS IT ALL UP FOR YOU", size: 0.46, align: "center", weight: 500, at: HOOK.tag },
  { kind: "dash", at: HOOK.rule },
  { kind: "title", text: "THE SHORTCUT", size: 0.92, stretch: 2.3, align: "center", at: HOOK.title },
  { kind: "text", text: "ORDER FOR SAM, WILLOWRIG", size: 0.42, align: "center", weight: 500, at: HOOK.sub },
  { kind: "dash", at: HOOK.dash },
  { kind: "text", text: "ONE DOMAIN", size: 0.72, at: ITEMS.one },
  { kind: "text", text: "FOR EVERYTHING", size: 0.72, at: ITEMS.every },
  { kind: "tag", text: "CONVENIENT", size: 0.6, align: "right", tone: "red", at: ITEMS.convenient },
  { kind: "text", text: "WARM-UP", size: 0.72, mt: 0.3, at: ITEMS.warm },
  { kind: "tag", text: "SKIPPED", size: 0.6, align: "right", tone: "red", at: ITEMS.skipped },
  { kind: "text", text: "HUGE SEND", size: 0.72, mt: 0.3, at: ITEMS.huge },
  { kind: "text", text: "ON DAY ONE", size: 0.72, at: ITEMS.day },
  { kind: "tag", text: "BOLD CHOICE", size: 0.6, align: "right", tone: "red", at: ITEMS.bold },
  { kind: "double", mt: 0.2, at: BOTTOM.rule },
  { kind: "text", text: "COST TO YOU", size: 0.42, weight: 500, mt: 2.0, at: BOTTOM.creep, dur: BOTTOM.creepDur },
  { kind: "text", text: "YOUR BEST LEAD", size: 0.62, tone: "faint", at: BOTTOM.lead },
  { kind: "title", text: "PRIYA NAIR", size: 0.95, stretch: 1.3, align: "left", tone: "faint", weight: 700, at: BOTTOM.name },
];

const LINES_B: Line[] = [
  { kind: "logo", h: 1.3, at: NEW.head },
  { kind: "text", text: "RINGS IT ALL UP FOR YOU", size: 0.46, align: "center", weight: 500, at: NEW.tag },
  { kind: "dash", at: NEW.rule },
  { kind: "title", text: "NEW ORDER", size: 1.0, stretch: 2.3, align: "center", at: NEW.title },
  { kind: "text", text: "FOR SAM, WILLOWRIG", size: 0.42, align: "center", weight: 500, at: NEW.sub },
  { kind: "dash", at: NEW.dash },
  { kind: "text", text: "SENDING DOMAINS", size: 0.66, at: NEW.domains },
  { kind: "check", text: "trywillowrig.com", size: 0.56, at: NEW.d[0] },
  { kind: "check", text: "getwillowrig.io", size: 0.56, at: NEW.d[1] },
  { kind: "check", text: "willowrig.email", size: 0.56, at: NEW.d[2] },
  { kind: "text", text: "SLOW WARM-UP", size: 0.66, mt: 0.3, at: NEW.warm },
  { kind: "ramp", at: NEW.ramp },
  { kind: "text", text: "HUMAN PACE", size: 0.66, mt: 0.3, at: NEW.pace },
  { kind: "pace", at: NEW.dots },
  { kind: "double", mt: 0.2, at: TOTAL.rule },
  { kind: "text", text: "TOTAL", size: 0.55, at: TOTAL.label },
  { kind: "tag", text: "REPLIES", size: 1.45, align: "center", at: TOTAL.replies },
  { kind: "cut", mt: 0.2, at: TOTAL.cut },
  { kind: "text", text: "REPLY FROM PRIYA NAIR", size: 0.48, at: TOTAL.from },
  { kind: "text", text: "Just saw this.", size: 0.74, at: TOTAL.msg },
  { kind: "text", text: "Free Monday?", size: 0.74, at: TOTAL.msg2 },
  { kind: "text", text: "RUNG UP BY", size: 0.42, align: "center", weight: 500, mt: 0.6, at: BRAND.rung },
  { kind: "logo", h: 1.0, at: BRAND.logo },
  { kind: "dash", at: BRAND.rule },
  { kind: "title", text: "START FREE", size: 1.1, stretch: 1.35, align: "center", at: OFFER.start },
  { kind: "text", text: "mailinfra.co", size: 0.95, align: "center", weight: 800, at: OFFER.url },
  { kind: "text", text: "YOU DON'T PAY", size: 0.74, align: "center", mt: 0.3, at: OFFER.pay },
  { kind: "text", text: "UNTIL IT WORKS.", size: 0.74, align: "center", at: OFFER.until },
  { kind: "feed", h: 0.5, at: OFFER.feed },
];

const PENDANT: V3 = [-3.8, 10.8, -9];
const KEY_FROM: V3 = [-7, 17, 14];
const SPIKE: V3 = [-21, COUNTER_Y, 4];
const LAND: V3 = [-12.5, COUNTER_Y + 0.08, 10.8];
const YAW_LAND = 0.32;
const YAW_SPIKE = 0.62;
const STAMP_U = (layout(LINES_A).find((l) => l.text === "COST TO YOU") as Placed).top - 1.51;
const PIERCE_U = 2.9;

const find = (doc: Doc, text: string) => doc.lines.find((l) => l.text === text) as Placed;

const at = (f: number, a: number, b: number, e = EASE.inOut) => tween(f, a, b, e);

const HERO: Cam = { pos: [0.4, 8.6, 34], tgt: [0, 3.3, 0], fov: 30 };
const HERO_IN: Cam = { pos: [0.1, 7.9, 31.5], tgt: [0, 3.0, 0], fov: 30 };
const HOOK_CAM: Cam = { pos: [0.1, 4.2, 26], tgt: [0, 4.6, 0], fov: 30 };
const DISPLAY_CAM: Cam = { pos: [0.6, 2.5, 40], tgt: [0, -4.5, 0], fov: 30 };
const CTA_CAM: Cam = { pos: [0.2, 7.4, 33.5], tgt: [0, 3.5, 0], fov: 30 };

const deskCam = (tgt: V3, k = 0): Cam => ({ pos: [tgt[0] + 1.2 - k * 0.6, tgt[1] + 27 + k * 5, tgt[2] + 18.5 + k * 3], tgt, fov: 32 });

const toWorld = (pos: V3, yaw: number, local: V3): V3 => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, yaw)), new THREE.Vector3(1, 1, 1));
  const v = new THREE.Vector3(...local).applyMatrix4(m);
  return [v.x, v.y, v.z];
};

const offsetFor = (s: number, yaw: number): V3 => [-s * Math.sin(yaw), 0, -s * Math.cos(yaw)];

const looseState = (f: number, lenA: number) => {
  const centre = offsetFor(lenA / 2, YAW_LAND);
  const restA: V3 = [LAND[0] - centre[0], LAND[1], LAND[2] - centre[2]];
  const pierce = offsetFor(lenA - PIERCE_U, YAW_SPIKE);
  const restB: V3 = [SPIKE[0] - pierce[0], SPIKE[1] + 3.5, SPIKE[2] - pierce[2]];
  if (f < BACK.lift) {
    const fall = 1 - at(f, BACK.cut, BACK.land, EASE.in);
    const bounce = f >= BACK.land ? Math.exp(-(f - BACK.land) / 3) * Math.abs(Math.sin((f - BACK.land) * 0.9)) * 0.35 : 0;
    return { pos: [restA[0] + fall * 0.8, restA[1] + fall * 5 + bounce, restA[2] + fall * 0.6] as V3, yaw: YAW_LAND + fall * 0.18, droop: 0, lift: 0.75 + fall * 0.6 };
  }
  const h = at(f, BACK.lift, BACK.lift + 8);
  const up = at(f, BACK.lift, BACK.lift + 6, EASE.out);
  const down = at(f, BACK.lift + 7, BACK.spiked, EASE.in);
  const base = mix3(restA, restB, h);
  const y = restA[1] + (COUNTER_Y + 12.6 - restA[1]) * up + (restB[1] - (COUNTER_Y + 12.6)) * down;
  return { pos: [base[0], y, base[2]] as V3, yaw: YAW_LAND + (YAW_SPIKE - YAW_LAND) * h, droop: down * 2.6, lift: 0.75 * (1 - down) };
};

const HITS: [number, number][] = [
  [TEAR.rip, 0.12],
  [BACK.land, 0.1],
  [BACK.stamp, 0.35],
  [BACK.spiked, 0.16],
  [TOTAL.replies, 0.2],
];

const shaken = (f: number, c: Cam): Cam => {
  let x = 0;
  let y = 0;
  HITS.forEach(([a, amp]) => {
    const k = f - a;
    if (k < 0 || k > 18) return;
    const e = amp * Math.exp(-k / 3.2);
    x += e * Math.sin(k * 2.3 + 0.6) * 0.6;
    y += e * Math.cos(k * 2.8);
  });
  return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], tgt: [c.tgt[0] + x * 0.4, c.tgt[1] + y * 0.4, c.tgt[2]] };
};

const drift = (c: Cam, f: number, a: number, b: number, amount: number): Cam => {
  const k = tween(f, a, b, (x) => x);
  return { ...c, pos: [c.pos[0] - k * 0.3, c.pos[1] - k * amount * 0.12, c.pos[2] - k * amount] };
};

const stampRest = (lenA: number): V3 => {
  const centre = offsetFor(lenA / 2, YAW_LAND);
  return toWorld([LAND[0] - centre[0], LAND[1], LAND[2] - centre[2]], YAW_LAND, [0, lenA - STAMP_U - 1.4, 0]);
};

const spikeFocus = (lenA: number): V3 => {
  const pierce = offsetFor(lenA - PIERCE_U, YAW_SPIKE);
  const rest: V3 = [SPIKE[0] - pierce[0], SPIKE[1] + 3.5, SPIKE[2] - pierce[2]];
  return mix3([SPIKE[0], SPIKE[1] + 4, SPIKE[2]], toWorld(rest, YAW_SPIKE, [0, lenA - STAMP_U, 0]), 0.98);
};

const camAt = (f: number, docA: Doc): Cam => {
  if (f >= BACK.cut && f < BACK.out) {
    const a = deskCam(stampRest(docEnd(docA)));
    const b = deskCam(spikeFocus(docEnd(docA)), 1);
    return mixCam(drift(a, f, BACK.cut, BACK.lift, 1.2), b, at(f, BACK.lift - 4, BACK.spiked));
  }
  if (f < BACK.cut) {
    const open = mixCam(drift(HOOK_CAM, f, 0, HOOK.push, 0.8), HERO, at(f, HOOK.push, HOOK.wide));
    const held = drift(open, f, HOOK.wide, BOTTOM.rule, 1.6);
    const tense = mixCam(held, HERO_IN, at(f, BOTTOM.rule, BOTTOM.name + 20));
    return mixCam(tense, { ...HERO_IN, pos: [0.1, 7.6, 29.5] }, at(f, TEAR.okay, TEAR.pull));
  }
  const base = drift(mixCam(HOOK_CAM, HERO, at(f, NEW.domains + 4, NEW.warm)), f, NEW.warm, BRAND.tilt, 1.4);
  const tilt = mixCam(base, DISPLAY_CAM, at(f, BRAND.tilt, BRAND.tilt + 30));
  const cta = mixCam(tilt, CTA_CAM, at(f, BRAND.back, BRAND.back + 42));
  return drift(cta, f, BRAND.back + 42, OFFER.end + 90, 1.4);
};

const lightAt = (f: number): KeyLight => {
  const desk = f >= BACK.cut && f < BACK.out;
  return {
    from: KEY_FROM,
    aim: desk ? [-15, COUNTER_Y, 7] : [0.4, 2.4, 0],
    power: desk ? 4.6 : 4.2,
    angle: desk ? 0.95 : 0.78,
    penumbra: 0.8,
    fill: 0.3,
    rim: 0.4,
    front: desk ? 0.15 : 0.3,
  };
};

const PrinterPaper: React.FC<{ f: number; docA: Doc; docB: Doc }> = ({ f, docA, docB }) => {
  const A = fedLength(docA, f);
  const B = fedLength(docB, f);
  const sway = Math.sin(f * 0.045) * 0.018 + Math.sin(f * 0.11) * 0.006;
  const lead = find(docA, "YOUR BEST LEAD");
  const name = find(docA, "PRIYA NAIR");
  if (f < TEAR.rip) {
    const pull = at(f, TEAR.pull, TEAR.rip, EASE.in);
    const path = curlPath(A.L, { sway, kink: -pull * 0.6 });
    const p1 = tween(f, STRIKE.one, STRIKE.one + STRIKE.len, (x) => x);
    const p2 = tween(f, STRIKE.two, STRIKE.two + STRIKE.len, (x) => x);
    const strikeOn = (row: Placed, p: number, seed: number, id: string) => (p > 0 ? <StripMark id={`${id}${f}`} tex={strikeArt(7.4, 0.9, p, seed)} path={path} top={A.L} u0={row.top + (row.bottom - row.top) / 2 - 0.45} u1={row.top + (row.bottom - row.top) / 2 + 0.45} x0={-3.7} x1={3.7} /> : null);
    const head = (row: Placed, p: number): V3 => {
      const local = pointOn(path, A.L, row.top + (row.bottom - row.top) * 0.55, -3.5 + 7 * p, 0.04);
      return [local[0] + SLOT[0], local[1] + SLOT[1], local[2] + SLOT[2]];
    };
    let tip: V3 | null = null;
    let lift = 0;
    const park: V3 = [9, -1, 12];
    if (f >= STRIKE.enter && f < STRIKE.leave + 12) {
      if (f < STRIKE.one) {
        tip = mix3(park, head(lead, 0), at(f, STRIKE.enter, STRIKE.one));
        lift = 1.2 * (1 - at(f, STRIKE.one - 4, STRIKE.one));
      } else if (f < STRIKE.one + STRIKE.len) tip = head(lead, p1);
      else if (f < STRIKE.two) {
        tip = mix3(head(lead, 1), head(name, 0), at(f, STRIKE.one + STRIKE.len, STRIKE.two));
        lift = Math.sin(at(f, STRIKE.one + STRIKE.len, STRIKE.two, (x) => x) * Math.PI) * 1.4;
      } else if (f < STRIKE.two + STRIKE.len) tip = head(name, p2);
      else {
        tip = mix3(head(name, 1), park, at(f, STRIKE.two + STRIKE.len + 2, STRIKE.leave + 12));
        lift = at(f, STRIKE.two + STRIKE.len, STRIKE.two + STRIKE.len + 4) * 1.5;
      }
    }
    return (
      <>
        <group position={SLOT} rotation={[pull * 0.12, 0, 0]}>
          <Strip id={`A${f}`} doc={docA} path={path} top={A.L} blankFrom={A.printed} />
          {strikeOn(lead, p1, 3, "s1")}
          {strikeOn(name, p2, 7, "s2")}
        </group>
        {tip ? <Marker tip={tip} lift={lift} dir={[0.8, -0.55, 0.62]} /> : null}
      </>
    );
  }
  const k = Math.min(1, (f - TEAR.rip) / 12);
  const pathA = curlPath(docEnd(docA), { sway: 0 });
  const pathB = curlPath(B.L, { sway });
  return (
    <>
      {f < BACK.cut ? (
        <group position={[SLOT[0] - k * 2, SLOT[1] + 3 * k + 30 * k * k, SLOT[2] + 7 * k]} rotation={[0.12 + 0.55 * k, 0, 0.12 * k]}>
          <Strip id={`Afly${f}`} doc={docA} path={pathA} top={docEnd(docA)} />
          {[find(docA, "YOUR BEST LEAD"), find(docA, "PRIYA NAIR")].map((row, i) => (
            <StripMark key={i} id={`fs${i}${f}`} tex={strikeArt(7.4, 0.9, 1, i ? 7 : 3)} path={pathA} top={docEnd(docA)} u0={row.top + (row.bottom - row.top) / 2 - 0.45} u1={row.top + (row.bottom - row.top) / 2 + 0.45} x0={-3.7} x1={3.7} />
          ))}
        </group>
      ) : null}
      <group position={SLOT}>
        <Strip id={`B${f}`} doc={docB} path={pathB} top={B.L} blankFrom={B.printed} />
      </group>
    </>
  );
};

const LooseReceipt: React.FC<{ f: number; docA: Doc }> = ({ f, docA }) => {
  if (f < BACK.cut) return null;
  const len = docEnd(docA);
  const s = looseState(f, len);
  const path = flatPath(len, { lift: s.lift, droop: s.droop });
  const stamp = stampArt("RETURNED", 7.8, 3.4);
  const stampAt = toWorld(s.pos, s.yaw, [0, len - STAMP_U, 0]);
  return (
    <>
      <group position={s.pos} rotation={[-Math.PI / 2, 0, s.yaw]}>
        <Strip id={`L${f}`} doc={docA} path={path} top={len} from={0} to={len} cup={0.06} />
        {[find(docA, "YOUR BEST LEAD"), find(docA, "PRIYA NAIR")].map((row, i) => (
          <StripMark key={i} id={`ls${i}${f}`} tex={strikeArt(7.4, 0.9, 1, i ? 7 : 3)} path={path} top={len} u0={row.top + (row.bottom - row.top) / 2 - 0.45} u1={row.top + (row.bottom - row.top) / 2 + 0.45} x0={-3.7} x1={3.7} cup={0.06} />
        ))}
        {f >= BACK.stamp ? <StripMark id={`st${f}`} tex={stamp} path={path} top={len} u0={STAMP_U - 1.7} u1={STAMP_U + 1.7} x0={-3.9} x1={3.9} cup={0.06} /> : null}
      </group>
      {f < BACK.lift ? <Stamper f={f} hit={BACK.stamp} at={[stampAt[0], stampAt[1] + 0.05, stampAt[2]]} rot={s.yaw - 0.09} w={7.2} d={2.7} /> : null}
      <Dust f={f} at={BACK.stamp} origin={stampAt} />
      <Dust f={f} at={BACK.spiked} origin={[SPIKE[0], SPIKE[1] + 3, SPIKE[2]]} count={8} spread={4} />
    </>
  );
};

export const ReturnThat: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("counter assets"));
  useEffect(() => {
    Promise.all([fontsReady, loadCounterAssets()]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#0B0807" }} />;
  const docA = buildDoc("r87a", LINES_A, { tornBottom: true });
  const docB = buildDoc("r87b", LINES_B);
  const busy = fedLength(docA, f).moving || fedLength(docB, f).moving;
  const cam = shaken(f, camAt(f, docA));
  const error = f >= STRIKE.one && f < TEAR.rip ? 1 : 0;
  const display = f >= BRAND.display ? Math.min(1, (f - BRAND.display) / 8) : 0;
  return (
    <AbsoluteFill style={{ background: "#0B0807", overflow: "hidden" }}>
      <CounterStage f={f} cam={cam} light={lightAt(f)}>
        <Printer f={f} busy={busy} error={error} display={display} />
        <PrinterPaper f={f} docA={docA} docB={docB} />
        <Pendant at={PENDANT} />
        <Spike at={SPIKE} />
        <LooseReceipt f={f} docA={docA} />
      </CounterStage>
      <AbsoluteFill style={{ background: "linear-gradient(140deg, rgba(255,190,120,0.2) 0%, rgba(255,190,120,0.05) 34%, rgba(255,190,120,0) 55%)", mixBlendMode: "screen" }} />
      <Vignette strength={0.36} />
      <CounterCaptions f={f} lines={CAPTIONS} y={f >= BRAND.tilt && f < BRAND.back + 30 ? 1350 : f < HOOK.wide - 20 || (f >= BACK.out && f < NEW.warm - 10) ? 1700 : 1300} />
      <Grain f={f} opacity={0.13} />
      <TexturePreload files={GRAIN_TILES} />
    </AbsoluteFill>
  );
};
