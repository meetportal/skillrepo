import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, keys, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import {
  abs,
  BAG,
  Bin,
  buzz,
  type Cam,
  CeilingLamp,
  cell,
  Counter,
  Display,
  DOMAIN,
  DrinksMachine,
  EnvelopeStack,
  Extinguisher,
  FloorGlow,
  GRID,
  HeaderBrand,
  HeaderOffer,
  type Kind,
  LabelStrip,
  M,
  Machine,
  MachineCaptions,
  NightWindow,
  NoticeBoard,
  Place,
  Plant,
  ReplyCard,
  rig,
  Room,
  ServiceTag,
  shakeAt,
  Slot,
  SpamHeader,
  type SlotPacket,
  Thump,
  tubeStart,
  V,
  WallCabinet,
  WaterCooler,
  World,
} from "../kits/vending-machine-pro";
import { BRAND, CAPTIONS, DAILY, FEED, HOOK, INTRO, INVOICE, JAM, KHAT, MAIN, NEW, OFFER, REPLY, SHAKE, SLOTS, SPAM } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const at = (x: number, y: number, zoom: number, rot = 0): Cam => ({ x, y, zoom, rot });

const WIDE = at(600, 1240, 0.78);
const GLASS = at(440, 1230, 0.92);

const camera = (f: number): Cam => {
  if (f < HOOK.cut) return rig(f, at(770, 1190, 1.3, -0.5), [{ at: 0, dur: HOOK.cut, ease: LIN, cam: { zoom: 1.36, rot: -0.2 } }]);
  if (f < FEED.cut)
    return rig(f, WIDE, [
      { at: HOOK.cut, dur: INTRO.push - HOOK.cut, ease: LIN, cam: { zoom: 0.8 } },
      { at: INTRO.push, dur: 30, cam: { x: 1000, y: 820, zoom: 1.4 } },
      { at: INTRO.push + 30, dur: FEED.cut - INTRO.push - 30, ease: LIN, cam: { zoom: 1.45 } },
    ]);
  if (f < FEED.all) return rig(f, at(1000, 1010, 1.5), [{ at: FEED.cut, dur: FEED.all - FEED.cut, ease: LIN, cam: { zoom: 1.56 } }]);
  if (f < SHAKE.cut)
    return rig(f, GLASS, [
      { at: FEED.all, dur: JAM.push - FEED.all, ease: LIN, cam: { zoom: 0.94 } },
      { at: JAM.push, dur: JAM.catch - JAM.push, cam: { x: 630, y: 1190, zoom: 1.66 } },
      { at: JAM.catch, dur: SHAKE.cut - JAM.catch, ease: LIN, cam: { zoom: 1.78 } },
    ]);
  if (f < INVOICE.cut)
    return rig(f, at(560, 1170, 0.86), [
      { at: SHAKE.push, dur: 12, ease: EASE.out, cam: { x: 630, y: 1190, zoom: 1.42 } },
      { at: SHAKE.push + 12, dur: INVOICE.cut - SHAKE.push - 12, ease: LIN, cam: { zoom: 1.5 } },
    ]);
  if (f < SPAM.cut)
    return rig(f, at(450, 1180, 1.36), [
      { at: INVOICE.cut, dur: INVOICE.pull - INVOICE.cut, ease: LIN, cam: { zoom: 1.45 } },
      { at: INVOICE.pull, dur: 30, cam: { x: 440, y: 1230, zoom: 0.92 } },
      { at: INVOICE.pull + 30, dur: SPAM.cut - INVOICE.pull - 30, ease: LIN, cam: { zoom: 0.94 } },
    ]);
  if (f < NEW.cut)
    return rig(f, at(440, 1230, 0.94), [
      { at: SPAM.cut, dur: 40, cam: { x: 600, y: 1240, zoom: 0.78 } },
      { at: SPAM.cut + 40, dur: NEW.cut - SPAM.cut - 40, ease: LIN, cam: { zoom: 0.8 } },
    ]);
  if (f < DAILY.cut)
    return rig(f, WIDE, [
      { at: NEW.cut, dur: SLOTS.push - NEW.cut, ease: LIN, cam: { zoom: 0.8 } },
      { at: SLOTS.push, dur: 40, cam: { x: 440, y: 1260, zoom: 0.9 } },
      { at: SLOTS.push + 40, dur: DAILY.cut - SLOTS.push - 40, ease: LIN, cam: { zoom: 0.92 } },
    ]);
  if (f < KHAT.cut)
    return rig(f, at(1000, 980, 1.45), [
      { at: DAILY.cut, dur: DAILY.wide - DAILY.cut, ease: LIN, cam: { zoom: 1.5 } },
      { at: DAILY.wide, dur: 36, cam: { x: 600, y: 1150, zoom: 0.86 } },
      { at: MAIN.pan, dur: 45, cam: { x: 1750, y: 1100, zoom: 1.12 } },
      { at: MAIN.pan + 45, dur: KHAT.cut - MAIN.pan - 45, ease: LIN, cam: { zoom: 1.16 } },
    ]);
  if (f < BRAND.cut)
    return rig(f, at(440, 1000, 1.25), [
      { at: KHAT.cut, dur: REPLY.follow - KHAT.cut, ease: LIN, cam: { zoom: 1.3 } },
      { at: REPLY.follow, dur: 26, cam: { x: 440, y: 1720, zoom: 1.1 } },
    ]);
  return rig(f, at(440, 1720, 1.1), [
    { at: BRAND.cut, dur: 30, cam: { x: 470, y: 1290, zoom: 1.03 } },
    { at: BRAND.cut + 30, dur: OFFER.cut - BRAND.cut - 30, ease: LIN, cam: { zoom: 1.05 } },
    { at: OFFER.cut, dur: 34, cam: { x: 600, y: 760, zoom: 0.94 } },
    { at: OFFER.cut + 34, dur: 400, ease: LIN, cam: { zoom: 0.965 } },
  ]);
};

const shake = (f: number) => {
  const list = [shakeAt(f, JAM.catch, 9, 12), shakeAt(f, SHAKE.hit, 24, 18), shakeAt(f, SHAKE.rock, 8, 30), shakeAt(f, FEED.cram, 6, 10), shakeAt(f, SPAM.off, 10, 12), shakeAt(f, KHAT.drop + 10, 10, 12)];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const rockAngle = (f: number) => {
  if (f < SHAKE.rock || f > SHAKE.rock + 34) return 0;
  const t = f - SHAKE.rock;
  return Math.sin(t * 0.55) * 2.6 * Math.exp(-t / 14);
};

const OLD_PACKETS = (r: number, c: number): SlotPacket[] => {
  const main: SlotPacket = { kind: "main" };
  if (r === 1 && c === 0) return [{ kind: "invoice" }, main, main, main];
  return [main, main, main, main];
};

const oldCell = (f: number, r: number, c: number) => {
  const hook = f < HOOK.cut;
  const all = hook ? 1 : tween(f, FEED.spin, FEED.spin + 30, EASE.inOut);
  let turn = all * 0.6;
  let advance = all * 0.5;
  let jam = 0;
  let sway = 0;
  if (r === 1 && c === 1) {
    const creep = hook ? 1 : tween(f, JAM.creep, JAM.catch, EASE.inOut);
    turn += creep * 0.3;
    advance += creep * 0.5;
    jam = hook ? 1 : f >= JAM.catch ? Math.min(1.12, snap(f, JAM.catch)) : 0;
  }
  if (r === 1 && c === 0) {
    const move = hook ? 1 : tween(f, INVOICE.move, INVOICE.stuck, EASE.inOut);
    turn += move * 0.35;
    advance += move * 0.5;
    jam = hook ? 1 : f >= INVOICE.stuck ? Math.min(1.12, snap(f, INVOICE.stuck)) : 0;
  }
  const rk = rockAngle(f);
  sway += rk * (jam > 0 ? 5 : 1.5);
  if (jam > 0 && f >= SHAKE.hit && f < SHAKE.hit + 40) sway += Math.sin((f - SHAKE.hit) * 0.6) * 7 * Math.exp(-(f - SHAKE.hit) / 12);
  if (jam > 0) sway += Math.sin(f * 0.11 + r) * 0.8;
  return { turn, advance, jam, sway };
};

const NEW_KINDS: Kind[] = ["try", "get", "email"];

const dropsOf = (r: number, c: number) => {
  const list: number[] = [];
  DAILY.days.forEach((t, d) => {
    if (d === r && c === d % 2) list.push(t);
  });
  if (r === 0 && c === 0) list.push(KHAT.drop);
  return list;
};

const newCell = (f: number, r: number, c: number) => {
  const drops = dropsOf(r, c);
  const done = drops.filter((t) => f >= t + 18).length;
  const active = drops.find((t) => f >= t - 26 && f < t + 18);
  const kind = NEW_KINDS[r]!;
  const packets: SlotPacket[] = Array.from({ length: Math.max(0, 3 - done) }, () => ({ kind }));
  let advance = 0;
  let jam = 0;
  let fall = 0;
  let turn = done * 0.34;
  if (active !== undefined) {
    const slow = active === KHAT.drop ? KHAT.turn : active - 22;
    const a = tween(f, slow, active, active === KHAT.drop ? LIN : EASE.inOut);
    advance = a;
    turn += a * 0.34;
    jam = 0.25 * tween(f, active - 6, active);
    fall = tween(f, active, active + 18, EASE.in);
  }
  return { packets, advance, jam, fall, turn };
};

const oldDisplay = (f: number) => {
  if (f < HOOK.cut) return { text: "SPAM", color: V.red, blink: false };
  if (f < INTRO.type) return { text: "Select", color: V.amber, blink: false };
  if (f < FEED.cut) return { text: "REPLIES".slice(0, Math.max(1, Math.floor((f - INTRO.type) / 3) + 1)), color: V.amber, blink: false };
  if (f < JAM.catch) return { text: "Busy", color: V.amber, blink: true };
  if (f < SPAM.trust) return { text: "Stuck", color: V.amber, blink: true };
  return { text: "SPAM", color: V.red, blink: true };
};

const newDisplay = (f: number) => {
  if (f < DAILY.cut) return { text: "Ready", color: V.green };
  if (f < MAIN.pan) {
    const d = DAILY.days.filter((t) => f >= t - 4).length;
    return { text: ["Mon", "Mon", "Tue", "Wed"][d]!, color: V.green, pips: [0, 1, 2, 3, 4].map((k) => (k < Math.max(1, d) ? 1 : 0)) };
  }
  if (f < REPLY.rise) return { text: "Thu", color: V.green, pips: [1, 1, 1, 1, 0] };
  return { text: "Reply!", color: V.green };
};

export const VendingJam: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: V.room }} />;

  const cam = camera(f);
  const isNew = f >= NEW.cut;
  const layout = isNew ? "new" : "old";
  const g = GRID[layout];

  let light = buzz(f, "tube");
  if (!isNew) {
    if (f >= JAM.catch) light *= 1 - 0.22 * (1 - tween(f, JAM.catch + 1, JAM.catch + 12, EASE.inOut));
    if (f < HOOK.cut) light *= 0.84;
    else if (f >= SPAM.off) light *= 1 - 0.16 * tween(f, SPAM.off, SPAM.off + 12, EASE.inOut);
  } else light = f < NEW.on ? 0.12 : f < NEW.on + 40 ? tubeStart(f, NEW.on) : light;
  const red = isNew ? 0 : f < HOOK.cut ? 1 : tween(f, SPAM.off, SPAM.off + 10);

  const glassItems: React.ReactNode[] = [];
  const late: React.ReactNode[] = [];
  for (let r = 0; r < g.rows; r++) {
    for (let c = 0; c < g.cols; c++) {
      const box = cell(layout, r, c);
      const lx = box.x - M.glass.x;
      const ly = box.y - M.glass.y;
      if (!isNew) {
        const s = oldCell(f, r, c);
        (s.jam > 0 ? late : glassItems).push(
          <div key={`o${r}${c}`} style={abs(lx, ly, box.w, box.h)}>
            <Slot w={box.w} h={box.h} strip={g.strip} packets={OLD_PACKETS(r, c)} turn={s.turn} advance={s.advance} jam={s.jam} sway={s.sway} id={`o${r}${c}`} />
          </div>,
        );
      } else {
        const s = newCell(f, r, c);
        glassItems.push(
          <div key={`n${r}${c}`} style={abs(lx, ly, box.w, box.h)}>
            <Slot w={box.w} h={box.h} strip={g.strip} packets={s.packets} turn={s.turn} advance={s.advance} jam={s.jam} fall={s.fall} depth={2} id={`n${r}${c}`} />
          </div>,
        );
      }
    }
    if (!isNew) {
      for (let c = 0; c < g.cols; c++) {
        const box = cell(layout, r, c);
        const k = r * 2 + c;
        const litAt = INVOICE.labels + k * 3;
        const lit = f < HOOK.cut ? 1 : f >= litAt ? tween(f, litAt, litAt + 4) : 0;
        const pulse = f >= INVOICE.one && f < INVOICE.one + 30 ? 0.5 + 0.5 * Math.sin((f - INVOICE.one) * 0.5) : 1;
        glassItems.push(
          <div key={`ls${r}${c}`} style={abs(box.x - M.glass.x, box.shelf - M.glass.y, box.w, g.strip)}>
            <LabelStrip w={box.w} h={g.strip} text={DOMAIN.main} lit={lit * pulse} size={42} />
          </div>,
        );
      }
    } else {
      const box = cell(layout, r, 0);
      const kind = NEW_KINDS[r]!;
      const litAt = SLOTS.names[r]!;
      const lit = f >= litAt ? tween(f, litAt, litAt + 6) : 0;
      glassItems.push(
        <div key={`ns${r}`} style={abs(0, box.shelf - M.glass.y, M.glass.w, g.strip)}>
          <LabelStrip w={M.glass.w} h={g.strip} text={lit > 0 ? DOMAIN[kind] : ""} lit={lit} color={BAG[kind].band} size={52} />
        </div>,
      );
    }
  }

  const hookFlick = [1, 1, 1, 1, 1, 1, 1];
  let headerLight = 1;
  let flick = hookFlick;
  if (!isNew) {
    if (f < HOOK.cut) headerLight = 0.18;
    else if (f >= SPAM.off) headerLight = (0.9 + 0.1 * buzz(f, "hd")) * tween(f, SPAM.off - 1, SPAM.off + 6, EASE.out);
    else if (f >= SPAM.trust + 8) {
      const k = f - SPAM.trust - 8;
      headerLight = keys(f, [[SPAM.trust + 8, 0.95], [SPAM.trust + 14, 0.6], [SPAM.trust + 20, 0.8], [SPAM.off - 2, 0.18]]);
      flick = [0, 1, 2, 3, 4, 5, 6].map((i) => (k > 3 + i * 2 ? 0.25 : 1));
    } else headerLight = 0.92 + 0.08 * buzz(f, "hd");
  } else {
    headerLight = f < NEW.on ? 0.15 : f < NEW.on + 40 ? tubeStart(f, NEW.on, 0.15) : 0.95 + 0.05 * buzz(f, "hn");
  }

  const header =
    f >= OFFER.cut ? (
      <HeaderOffer free={settle(f, OFFER.free)} url={settle(f, OFFER.url)} under={tween(f, OFFER.under, OFFER.under + 16, EASE.inOut)} pay={tween(f, OFFER.pay, OFFER.payEnd, LIN)} />
    ) : (
      !isNew && f >= SPAM.off ? (
        <SpamHeader f={f} p={tween(f, SPAM.off, SPAM.off + 6)} />
      ) : (
        <HeaderBrand color={isNew ? V.newDark : V.redDeep} flick={flick} />
      )
    );

  const disp = isNew ? newDisplay(f) : oldDisplay(f);
  const display = <Display f={f} text={disp.text} color={disp.color} blink={"blink" in disp ? disp.blink : false} pips={"pips" in disp ? disp.pips : undefined} size={f < HOOK.cut ? 76 : undefined} />;

  const press = !isNew && f >= INTRO.press - 2 && f < INTRO.press + 8 ? Math.sin(((f - INTRO.press + 2) / 10) * Math.PI) : 0;
  const keyPress = !isNew && f >= INTRO.key - 2 && f < INTRO.key + 8 ? Math.sin(((f - INTRO.key + 2) / 10) * Math.PI) : 0;
  const buttonGlow = isNew ? 0.5 + 0.2 * Math.sin(f * 0.1) : f >= INTRO.press && f < SPAM.trust ? 1 : 0.4;
  const slotGlow = !isNew ? (f >= FEED.cram && f < SHAKE.cut ? 0.6 + 0.4 * Math.sin(f * 0.6) : 0) : f >= DAILY.feed && f < DAILY.feed + 40 ? 1 - tween(f, DAILY.feed + 10, DAILY.feed + 40) : 0;

  const flap = isNew ? Math.max(tween(f, REPLY.flap, REPLY.flap + 8, EASE.out) * (1 - tween(f, BRAND.cut + 10, BRAND.cut + 24, EASE.inOut)), f >= KHAT.land && f < KHAT.land + 8 ? 0.25 * Math.sin(((f - KHAT.land) / 8) * Math.PI) : 0) : 0;

  const front: React.ReactNode[] = [];
  if (!isNew && f >= FEED.cut && f < FEED.all) {
    const up = tween(f, FEED.stack, FEED.stack + 18, EASE.out);
    const cram = tween(f, FEED.cram - 4, FEED.cram + 10, EASE.inOut);
    front.push(
      <Place key="stack" x={1005 + Math.sin(f * 2.1) * 4 * cram} y={lerp(1900, 1150, up) - cram * 60} s={1 - 0.08 * cram}>
        <div style={{ transform: `scaleY(${1 - 0.4 * cram})`, transformOrigin: "50% 0" }}>
          <EnvelopeStack f={f} count={22} splay={cram} tag="poori list" />
        </div>
      </Place>,
    );
  }
  if (isNew && f >= DAILY.cut && f < DAILY.wide + 10) {
    const up = tween(f, DAILY.feed - 12, DAILY.feed + 4, EASE.out);
    const into = tween(f, DAILY.feed + 6, DAILY.feed + 26, EASE.inOut);
    front.push(
      <Place key="few" x={1005} y={lerp(1700, 1110, up) - into * 70} s={1 - 0.5 * into} o={1 - tween(f, DAILY.feed + 20, DAILY.feed + 28)}>
        <EnvelopeStack f={f} count={3} label="roz thoda" band={V.green} />
      </Place>,
    );
  }
  if (!isNew && f >= SHAKE.hit && f < SHAKE.hit + 16) {
    front.push(
      <Place key="thump" x={660} y={1020}>
        <Thump p={tween(f, SHAKE.hit, SHAKE.hit + 16, EASE.out)} />
      </Place>,
    );
  }

  const world: React.ReactNode[] = [];
  world.push(<Room key="room" glow={isNew ? "rgba(170,240,235,1)" : "rgba(255,170,150,1)"} glowO={isNew ? 0.16 : 0.14} />);
  world.push(
    <Place key="ceil" x={600} y={-420}>
      <CeilingLamp w={1700} f={f} />
    </Place>,
    <div key="win" style={abs(-1150, 260, 0, 0)}>
      <NightWindow w={700} h={900} f={f} />
    </div>,
    <div key="board" style={abs(1380, 180, 0, 0)}>
      <NoticeBoard w={520} />
    </div>,
    <div key="drinks" style={abs(2330, 0, 0, 0)}>
      <DrinksMachine f={f} />
    </div>,
    <div key="plant" style={abs(-900, 1577, 0, 0)}>
      <Plant w={420} f={f} />
    </div>,
    <div key="cooler" style={abs(-400, 2400 - 1224, 0, 0)}>
      <WaterCooler w={360} f={f} />
    </div>,
    <div key="counter" style={abs(1360, 1560, 0, 0)}>
      <Counter w={700} f={f} />
    </div>,
    <div key="plantR" style={abs(1990, 1520, 0, 0)}>
      <Plant w={440} f={f + 40} />
    </div>,
    <div key="ext" style={abs(2290, 1300, 0, 0)}>
      <Extinguisher w={170} />
    </div>,
    <div key="bin" style={abs(2080, 2020, 0, 0)}>
      <Bin w={260} />
    </div>,
    <FloorGlow key="fg" color={isNew ? "rgba(140,230,225,0.55)" : red > 0 ? `rgba(255,60,40,${0.3 + 0.3 * red})` : "rgba(255,190,160,0.4)"} o={light} />,
  );

  world.push(
    <div key="cab" style={abs(1450, 470, 0, 0)}>
      <WallCabinet lock={tween(f, MAIN.lock - 6, MAIN.lock + 4, EASE.inOut)} glow={isNew ? 0.4 + 0.6 * tween(f, MAIN.glow, MAIN.glow + 20) : 0.2} tag={f >= MAIN.tag ? Math.min(1.05, snap(f, MAIN.tag)) : 0} f={f} />
    </div>,
  );

  world.push(
    <div key="machine" style={abs(0, 0, M.w, M.h, { transformOrigin: "50% 100%", transform: `rotate(${rockAngle(f)}deg)` })}>
      <Machine
        f={f}
        layout={layout}
        header={header}
        headerLight={headerLight}
        headerColor={isNew ? "#F2FBFA" : "#FFF7E6"}
        glass={[...glassItems, ...late]}
        display={display}
        press={Math.max(press, keyPress)}
        buttonGlow={buttonGlow}
        keyLit={!isNew && f >= INTRO.key - 2 && f < INTRO.press ? 1 : -1}
        slotGlow={slotGlow}
        slotJam={!isNew ? 1 : 0}
        light={light}
        red={red}
        flap={flap}
        tray={isNew && f >= REPLY.flap ? <div style={abs(0, 0, M.tray.w, M.tray.h, { background: "radial-gradient(ellipse at 50% 80%, rgba(120,255,170,0.85) 0%, rgba(30,160,90,0.4) 40%, rgba(0,0,0,0) 75%)", opacity: tween(f, REPLY.flap, REPLY.flap + 10) })} /> : null}
        front={front}
      />
    </div>,
  );

  if (isNew && f >= REPLY.rise - 2) {
    const p = settle(f, REPLY.rise);
    const down = tween(f, BRAND.cut, BRAND.cut + 24, EASE.inOut);
    const y = lerp(lerp(2080, 1490, p), 2120, down);
    world.push(
      <Place key="reply" x={440} y={y} s={lerp(0.35, 1, Math.min(1, p)) * (1 - 0.06 * down)} rot={lerp(-6, -1, Math.min(1, p)) + 1.5 * down}>
        <ReplyCard name="Priya Nair" initials="PN" role="Head of Sales, Kestrel" subject="Re: quick question about onboarding" text="Haan, kal call karein?" w={820} tick={f >= REPLY.tick ? Math.min(1.1, snap(f, REPLY.tick)) : 0} />
      </Place>,
    );
  }

  if (isNew && f >= BRAND.tag - 4) {
    const p = settle(f, BRAND.tag);
    const out = tween(f, OFFER.cut, OFFER.cut + 16, EASE.in);
    world.push(
      <Place key="tag" x={440 + out * 1400} y={lerp(-300, 1030, p)} rot={lerp(-8, 1.2, p) + Math.sin(f * 0.07) * 0.6}>
        <ServiceTag rows={BRAND.rows.map((t) => tween(f, t, t + 6))} warm={tween(f, BRAND.warm, BRAND.warm + 8, EASE.inOut)} limit={tween(f, BRAND.limit, BRAND.limit + 8)} />
      </Place>,
    );
  }

  const flash = f >= SPAM.off && f < SPAM.off + 8 ? 0.35 * (1 - (f - SPAM.off) / 8) : 0;
  const glowRed = !isNew && (f < HOOK.cut || f >= SPAM.off) ? 0.3 * (0.8 + 0.2 * Math.sin(f * 0.3)) : 0;
  const warm = f >= REPLY.rise ? 0.1 * tween(f, REPLY.rise, REPLY.rise + 20) : 0;

  return (
    <AbsoluteFill style={{ background: V.room }}>
      <World cam={cam} shake={shake(f)}>
        {world}
      </World>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 90% 70% at 12% 0%, rgba(255,248,235,0.12) 0%, rgba(255,248,235,0) 60%)" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: "#FF2A1E", opacity: flash, mixBlendMode: "screen" }} /> : null}
      {glowRed > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(255,30,20,0) 45%, rgba(255,30,20,0.55) 100%)", opacity: glowRed }} /> : null}
      {warm > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(160,255,200,1) 0%, rgba(160,255,200,0) 60%)", opacity: warm }} /> : null}
      <Vignette strength={0.45} />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={770} y={150} width={240} variant="white" /> : null}
      {f < OFFER.cut ? <MachineCaptions f={f} lines={CAPTIONS} /> : null}
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};
