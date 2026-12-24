import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, snap, tween, Vignette, Wordmark } from "../kits/premium";
import {
  AL,
  Auto,
  Barrier,
  Billboard,
  type Cam,
  CityCaptions,
  type Env,
  EnvProvider,
  Honk,
  TickPop,
  House,
  iso,
  item,
  type Item,
  K,
  Light,
  OfferFace,
  PanelFace,
  Patch,
  pathAt,
  PosterFace,
  PostOffice,
  ReplyPop,
  rig,
  Roads,
  runStream,
  Shade,
  shakeAt,
  SmallOffice,
  sortItems,
  type StreamDef,
  TiltShift,
  tone,
  toScreen,
  Van,
  type VanKind,
  vanFoot,
  viewOf,
  World,
  Zebra,
} from "../kits/isometric-city-pro";
import { BARRIER_Y, BB_AT, BB_HOUSE, DIST_AUTOS, INV_POS, NORTH_AFTER, NORTH_STREAM, OFFICE_STREAMS, OFFICES, PATCHES, PO_AFTER, PO_AT, PO_STREAM, ROADS, SHADOWS, STATIC, WEST_AFTER, WEST_STREAM } from "./city";
import { BRAND, CAPTIONS, CITY, COLD, DURATION, FLOOD, HOOK, INV, JAM, NEW, OFFER, OLD, REPLY, ROZ, SAB, SIGN, SPAM } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cam0 = (x: number, y: number, zoom: number): Cam => ({ x, y, zoom, rot: 0 });

const INV_P = iso(INV_POS.x, INV_POS.y - 0.9, 0.5);
const INV_CAM = { x: INV_P.x + 60, y: INV_P.y + (960 - 820) / 1.85 };
const BB_FACE = { w: 900, h: 600, legs: 70 };
const BB_P = iso(BB_AT.x, BB_AT.y, BB_AT.z);
const BB_CAM_Y = BB_P.y - BB_FACE.legs - BB_FACE.h - 300 + 960;
const T_GATE = iso(OFFICES[0]!.x + 1.6, OFFICES[0]!.y + 2.4, 0);
const REPLY_Y = OFFICES[0]!.y + 2.4 + 1.4;
const REPLY_STOP_X = OFFICES[0]!.x + 0.7;

const camera = (f: number): Cam => {
  if (f < HOOK.cut) return rig(f, cam0(-50, 880, 1.3), [{ at: 0, dur: HOOK.cut, ease: LIN, cam: { zoom: 1.35, x: -40 } }]);
  if (f < JAM.cut)
    return rig(f, cam0(320, 760, 0.74), [
      { at: HOOK.cut, dur: CITY.push - HOOK.cut, ease: LIN, cam: { zoom: 0.77 } },
      { at: CITY.push, dur: 50, cam: { x: 60, y: 770, zoom: 1.2 } },
      { at: CITY.push + 50, dur: SAB.tilt - CITY.push - 50, ease: LIN, cam: { zoom: 1.23 } },
      { at: SAB.tilt, dur: 36, cam: { x: -110, y: 990, zoom: 1.08 } },
      { at: SAB.tilt + 36, dur: COLD.ease - SAB.tilt - 36, ease: LIN, cam: { zoom: 1.11 } },
      { at: COLD.ease, dur: 60, cam: { x: -20, y: 1030, zoom: 0.98 } },
      { at: FLOOD.pull, dur: 50, cam: { x: 230, y: 1060, zoom: 0.76 } },
      { at: FLOOD.pull + 50, dur: 60, ease: LIN, cam: { zoom: 0.74 } },
    ]);
  if (f < SPAM.cut) return rig(f, cam0(-110, 1190, 1.18), [{ at: JAM.cut, dur: SPAM.cut - JAM.cut, ease: LIN, cam: { zoom: 1.23 } }]);
  if (f < NEW.cut)
    return rig(f, cam0(20, 860, 1.24), [
      { at: SPAM.cut, dur: INV.push - SPAM.cut, ease: LIN, cam: { zoom: 1.3 } },
      { at: INV.push, dur: 40, cam: { x: INV_CAM.x, y: INV_CAM.y, zoom: 1.85 } },
      { at: INV.push + 40, dur: 60, ease: LIN, cam: { zoom: 1.9 } },
    ]);
  if (f < OLD.cut)
    return rig(f, cam0(2100, 2340, 1.85), [
      { at: NEW.cut, dur: SIGN.move - NEW.cut, ease: LIN, cam: { zoom: 1.9 } },
      { at: SIGN.move, dur: SIGN.moved - SIGN.move, cam: { y: 2880, zoom: 1.85 } },
      { at: SIGN.moved, dur: OLD.cut - SIGN.moved, ease: LIN, cam: { zoom: 1.9 } },
    ]);
  if (f < REPLY.cut) return rig(f, cam0(-90, 950, 1.1), [{ at: OLD.cut, dur: REPLY.cut - OLD.cut, ease: LIN, cam: { zoom: 1.15 } }]);
  return rig(f, cam0(T_GATE.x - 40, T_GATE.y + 180, 1.26), [
    { at: REPLY.cut, dur: BRAND.tilt - REPLY.cut, ease: LIN, cam: { zoom: 1.3 } },
    { at: BRAND.tilt, dur: 55, cam: { x: BB_P.x, y: BB_CAM_Y, zoom: 1.0 } },
    { at: BRAND.tilt + 55, dur: 400, ease: LIN, cam: { zoom: 1.035 } },
  ]);
};

const envAt = (f: number): Env => {
  if (f < HOOK.cut) return { f, dusk: 0.3, lights: 0.4, lampFrom: 99999 };
  if (f < NEW.cut) return { f, dusk: lerp(0.12, 0.3, tween(f, HOOK.cut, NEW.cut, LIN)), lights: lerp(0.25, 0.4, tween(f, HOOK.cut, NEW.cut, LIN)), lampFrom: 99999 };
  if (f < OLD.cut) return { f, dusk: lerp(0.36, 0.52, tween(f, NEW.cut, OLD.cut, LIN)), lights: f < ROZ.lamps ? 0.3 : lerp(0.3, 0.85, tween(f, ROZ.lamps, ROZ.lamps + 45, EASE.inOut)), lampFrom: ROZ.lamps };
  if (f < REPLY.cut) return { f, dusk: 0.58, lights: 0.75, lampFrom: OLD.cut - 300 };
  return { f, dusk: lerp(0.62, 0.74, tween(f, REPLY.cut, DURATION, LIN)), lights: 0.9, lampFrom: ROZ.lamps - 300 };
};

const crash = (f: number) => {
  const start = SPAM.band - 8;
  if (f < start) return 0;
  if (f < SPAM.band) return EASE.in((f - start) / 8);
  const t = f - SPAM.band;
  return 1 - 0.07 * Math.abs(Math.sin(t * 0.8)) * Math.exp(-t / 5);
};

const pulse = (f: number, a: number, b: number) => (f < a || f > b ? 0 : Math.sin(Math.PI * ((f - a) / (b - a))));

const vehicles = (st: StreamDef, f: number, opts: { dusk: number; hazardFrom?: number; prefix: string }) => {
  const now = runStream(st, f);
  const before = runStream(st, f - 1);
  const out: Item[] = [];
  now.forEach((v, k) => {
    if (v.s < (st.cut !== undefined ? -2 : 0)) return;
    const p = pathAt(st.path, v.s);
    const moving = v.s - before[k]!.s > 0.002;
    const brake = moving ? 0 : 1;
    const key = `${opts.prefix}${v.i}`;
    if (v.kind === "auto" || v.kind === "autoG") {
      const fp = vanFoot(p.x, p.y, p.dir, AL, 0.66);
      out.push(item(key, fp.x0, fp.y0, fp.x1, fp.y1, 0.9, <Auto x={p.x} y={p.y} dir={p.dir} green={v.kind === "autoG"} brake={brake} />));
      return;
    }
    const cut = st.cut !== undefined && p.seg === 0 ? st.cut : undefined;
    const fp = vanFoot(p.x, p.y, p.dir);
    if (cut !== undefined && p.dir === "y+") fp.y0 = Math.max(fp.y0, cut);
    if (fp.y1 - fp.y0 < 0.05) return;
    const hazard = opts.hazardFrom !== undefined && v.kind === "invoice" && f >= opts.hazardFrom ? 0.5 + 0.5 * Math.sin((f - opts.hazardFrom) * 0.18 - Math.PI / 2) : 0;
    out.push(item(key, fp.x0, fp.y0, fp.x1, fp.y1, 1.0, <Van x={p.x} y={p.y} dir={p.dir} kind={v.kind as VanKind} brake={brake} hazard={hazard} head={opts.dusk > 0.4 ? 0.7 : 0} cut={cut} id={key} />));
  });
  return out;
};

const HONKS = [0, 1, 2, 3, 4, 5].map((k) => ({ at: JAM.stop + 2 + k * 6, idx: 4 + k * 2 }));

const BillboardContent: React.FC<{ f: number }> = ({ f }) => {
  const { w, h } = BB_FACE;
  const pw = tween(f, BRAND.panel - 4, BRAND.panel + 8, EASE.inOut);
  const ow = tween(f, OFFER.wipe, OFFER.wipe + 12, EASE.inOut);
  const panel = <PanelFace w={w} h={h} rows={BRAND.rows.map((t) => tween(f, t, t + 6))} warm={tween(f, BRAND.warm, BRAND.warm + 8, EASE.inOut)} limit={tween(f, BRAND.limit, BRAND.limit + 8)} />;
  const offer = <OfferFace w={w} h={h} free={tween(f, OFFER.free - 2, OFFER.free + 8)} start={tween(f, OFFER.start - 2, OFFER.start + 8)} url={f >= OFFER.url ? snap(f, OFFER.url) : 0} pay={tween(f, OFFER.pay, OFFER.payEnd, LIN)} />;
  const layer = (node: ReactNode, p: number, id: string) =>
    p <= 0 ? null : (
      <g>
        <clipPath id={id}>
          <rect x={0} y={0} width={w * p} height={h} />
        </clipPath>
        <g clipPath={`url(#${id})`}>{node}</g>
        {p < 1 ? <rect x={w * p - 8} y={0} width={16} height={h} fill="rgba(255,250,235,0.8)" /> : null}
      </g>
    );
  return (
    <g>
      {ow < 1 ? (pw < 1 ? <PosterFace w={w} h={h} /> : panel) : null}
      {ow < 1 ? layer(panel, pw < 1 ? pw : 0, "wipeP") : null}
      {layer(offer, ow, "wipeO")}
    </g>
  );
};

export const CityJam: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  const env = envAt(f);
  if (!ready) return <AbsoluteFill style={{ background: tone(K.ground, "flat", env.dusk) }} />;

  const cam = camera(f);
  const view = viewOf(cam);
  const oldScene = f < NEW.cut || (f >= OLD.cut && f < REPLY.cut);
  const beforeFix = f < NEW.cut;
  const fv = f < HOOK.cut ? SPAM.band + 40 + f : f;
  const dyn: Item[] = [];
  const top: ReactNode[] = [];

  if (oldScene) {
    const shutter = beforeFix ? crash(fv) : 0;
    const beacon = beforeFix && fv >= SPAM.beacon ? tween(fv, SPAM.beacon, SPAM.beacon + 10) * (0.55 + 0.45 * Math.sin((fv - SPAM.beacon) * 0.15)) : 0;
    const signGlow = beforeFix ? Math.max(pulse(f, CITY.sign - 4, CITY.sign + 30), pulse(f, COLD.isi - 4, COLD.isi + 30)) : 0;
    dyn.push(
      item(
        "po",
        PO_AT.x - 0.15,
        PO_AT.y - 0.15,
        PO_AT.x + 7.15,
        PO_AT.y + 5.15,
        6.2,
        <PostOffice x={PO_AT.x} y={PO_AT.y} sign="willowrig.co" shutter={shutter} spam={shutter > 0.2 ? 1 : 0} signGlow={signGlow} beacon={beacon} safe={beforeFix ? 0 : 1} dust={beforeFix ? tween(fv, SPAM.band, SPAM.band + 22, LIN) : 0} />,
      ),
    );
    const down = beforeFix && fv >= SPAM.band + 2 ? snap(fv, SPAM.band + 2) : 0;
    dyn.push(item("barrier", 8.4, BARRIER_Y - 0.18, 11.14, BARRIER_Y + 0.18, 1.2, <Barrier x0={8.35} x1={10.95} y={BARRIER_Y} down={down} />));
    if (beforeFix) {
      dyn.push(...vehicles(PO_STREAM, fv, { dusk: env.dusk, hazardFrom: SPAM.band + 6, prefix: "po" }));
      dyn.push(...vehicles(WEST_STREAM, fv, { dusk: env.dusk, prefix: "w" }));
      dyn.push(...vehicles(NORTH_STREAM, fv, { dusk: env.dusk, prefix: "n" }));
      const run = runStream(PO_STREAM, fv);
      HONKS.forEach((h, k) => {
        const v = run[run.length - 1 - h.idx];
        if (!v || v.s < 1) return;
        const p = pathAt(PO_STREAM.path, v.s - 0.9);
        top.push(<Honk key={`h${k}`} x={p.x} y={p.y} z={1.25} p={(fv - h.at) / 26} />);
      });
    } else {
      dyn.push(...vehicles(PO_AFTER, f, { dusk: env.dusk, prefix: "pa" }));
      const inv = runStream(PO_AFTER, f).find((v) => v.kind === "invoice");
      if (inv && f >= OLD.tick) {
        const p = pathAt(PO_AFTER.path, inv.s - 0.9);
        top.push(<TickPop key="tick" x={p.x} y={p.y} z={1.7} p={snap(f, OLD.tick)} />);
      }
      dyn.push(...vehicles(WEST_AFTER, f, { dusk: env.dusk, prefix: "wa" }));
      dyn.push(...vehicles(NORTH_AFTER, f, { dusk: env.dusk, prefix: "na" }));
    }
  } else {
    OFFICES.forEach((o, k) => {
      const rise = f >= REPLY.cut ? 1 : f < NEW.rise[k]! ? 0 : Math.min(1.08, snap(f, NEW.rise[k]!));
      const sign = f >= REPLY.cut ? 1 : f < SIGN.on[k]! ? 0 : snap(f, SIGN.on[k]!);
      const sp = OFFICE_STREAMS[k]!.spawns;
      const pips = sp.map((s) => tween(f, s.t + 22, s.t + 30));
      dyn.push(item(`off${k}`, o.x, o.y, o.x + 3.2, o.y + 2.4, 3.4, <SmallOffice x={o.x} y={o.y} dom={o.dom} rise={rise} sign={sign} pips={pips} seed={`off${k}`} />));
      dyn.push(...vehicles(OFFICE_STREAMS[k]!, f, { dusk: env.dusk, prefix: `o${k}` }));
    });
    DIST_AUTOS.forEach((st) => dyn.push(...vehicles(st, f, { dusk: env.dusk, prefix: st.id })));
    const bbLight = tween(f, BRAND.tilt + 8, BRAND.tilt + 34, EASE.inOut);
    dyn.push(
      item(
        "bb",
        BB_HOUSE.x,
        BB_HOUSE.y,
        BB_HOUSE.x + BB_HOUSE.w,
        BB_HOUSE.y + BB_HOUSE.d,
        9,
        <g>
          <House {...BB_HOUSE} />
          <Billboard x={BB_AT.x} y={BB_AT.y} z={BB_AT.z} w={BB_FACE.w} h={BB_FACE.h} legs={BB_FACE.legs} light={bbLight}>
            <BillboardContent f={f} />
          </Billboard>
        </g>,
      ),
    );
    if (f >= REPLY.cut) {
      const x = lerp(47, REPLY_STOP_X, tween(f, REPLY.cut, REPLY.stop, EASE.out));
      const stopped = f >= REPLY.stop;
      const fp = vanFoot(x, REPLY_Y, "x-");
      dyn.push(item("reply", fp.x0, fp.y0, fp.x1, fp.y1, 1, <Van x={x} y={REPLY_Y} dir="x-" kind="reply" brake={stopped ? 1 : 0} head={0.7} id="reply" />));
    }
  }

  const sorted = sortItems([...STATIC, ...dyn], view);
  const shake = [shakeAt(fv, SPAM.band, 16, 20), shakeAt(f, JAM.stop + 3, 5, 12)].reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
  const vis = (s: { x: number; y: number; w: number; d: number }) => {
    const c = iso(s.x + s.w / 2, s.y + s.d / 2);
    return c.x > view.l - 600 && c.x < view.r + 600 && c.y > view.t - 400 && c.y < view.b + 400;
  };

  let reply: ReactNode = null;
  if (f >= REPLY.card - 2 && f < BRAND.tilt + 20) {
    const x = REPLY_STOP_X + 0.9;
    const a = toScreen(cam, iso(x, REPLY_Y + 0.4, 0));
    const p = f >= REPLY.card ? snap(f, REPLY.card) : 0;
    const out = tween(f, BRAND.tilt, BRAND.tilt + 18, EASE.in);
    reply = (
      <div style={{ position: "absolute", left: 0, top: -out * 500, width: 1080, height: 1920, opacity: 1 - out }}>
        <ReplyPop up tailX={Math.max(80, Math.min(780, a.x - 110))} x={540} y={a.y + 18} p={p} name="Priya Nair" initials="PN" role="Head of Sales, Kestrel" subject="Re: quick question about onboarding" text="Bilkul! Demo kab?" tick={f >= REPLY.tick ? Math.min(1.1, snap(f, REPLY.tick)) : 0} />
      </div>
    );
  }

  return (
    <AbsoluteFill style={{ background: tone(K.ground, "flat", env.dusk) }}>
      <EnvProvider value={env}>
        <World cam={cam} shake={shake} bg={tone(K.ground, "flat", env.dusk)}>
          <Roads roads={ROADS} />
          <Zebra x={12.1} y={12.6} axis="x" />
          <Zebra x={13.9} y={14.85} axis="y" />
          {PATCHES.map((p, i) => (
            <Patch key={i} {...p} />
          ))}
          {SHADOWS.filter(vis).map((s, i) => (
            <Shade key={i} {...s} />
          ))}
          {sorted.map((it) => (
            <g key={it.key}>{it.node}</g>
          ))}
          {top}
        </World>
      </EnvProvider>
      <Light dusk={env.dusk} />
      <TiltShift top={300} bottom={300} blur={6} />
      <Vignette strength={0.4} color="20,16,48" />
      {reply}
      {f >= BRAND.panel ? <Wordmark f={f} at={BRAND.panel} x={790} y={150} width={230} variant="white" /> : null}
      {f < OFFER.wipe ? <CityCaptions f={f} lines={CAPTIONS} /> : null}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

