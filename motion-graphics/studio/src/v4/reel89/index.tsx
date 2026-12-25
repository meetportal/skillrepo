import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE, FONT, settle, tween, Vignette } from "../kits/premium";
import {
  Bell,
  Board,
  BOARD_Z,
  type BoardSpec,
  boardSize,
  type Face,
  flipAt,
  hopAt,
  Lamp,
  Lid,
  LitPool,
  Logo,
  PaperCard,
  Rack,
  RACK_LEAN,
  rackSlot,
  ReplyCard,
  rig,
  SandTimer,
  shakeAt,
  slot,
  SpamTag,
  Stage,
  TG,
  type TileCam,
  TileCaptions,
  TileGrain,
  Tile3D,
  TileStand,
  tex,
  Dust,
} from "../kits/tile-game-pro";
import { BRAND, BUILD, CAPTION_HIDE, CAPTIONS, CARD, EXPLAIN, FLIP, HOOK, LEFT, LINKS, OFFER, SOLVED, STANDS, STEP, TOMORROW, TRUST, WORDS } from "./timing";

const TILT = 24;
const SPEC: BoardSpec = { x: 40, y: 230, cols: 5, rows: 4, tile: 172, gap: 18, pad: 34, header: 280, footer: 40 };
const SIZE = boardSize(SPEC);
const CARD_BOX = { x: 80, y: 252, w: 920, h: 200 };
const RACK = { x: 425, y: 1490, tile: 124, w: 740 };
const BELL = { x: 865, y: 1520 };
const TIMER = { x: 190, y: 2670 };
const STAND_X = 650;
const STAND_Y = [2140, 2380, 2620];
const SPARES = [
  { x: 150, y: 1690, r: -14 },
  { x: 330, y: 1760, r: 9 },
  { x: 770, y: 1730, r: -7 },
  { x: 945, y: 1790, r: 17 },
];
const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

type Guess = { word: string; row: number; hop: number; flip: number; step: number; faces: Face[] };

const GUESSES: Guess[] = [
  { word: "WORDS", row: 0, hop: WORDS.hop, flip: WORDS.flip, step: STEP, faces: ["grey", "grey", "yellow", "grey", "yellow"] },
  { word: "LINKS", row: 1, hop: LINKS.hop, flip: LINKS.flip, step: STEP, faces: ["grey", "grey", "grey", "grey", "yellow"] },
  { word: "TRUST", row: 2, hop: TRUST.hop, flip: TRUST.flip, step: TRUST.step, faces: ["green", "green", "green", "green", "green"] },
  { word: "REPLY", row: 3, hop: TOMORROW.hop, flip: TOMORROW.flip, step: STEP, faces: ["green", "green", "green", "green", "green"] },
];

const HOP_GAP = 4;

const C = {
  hook: { x: 540, y: 900, s: 1.0, tilt: TILT },
  hookIn: { x: 540, y: 890, s: 1.04, tilt: TILT },
  left: { x: 540, y: 900, s: 1.06, tilt: TILT },
  card: { x: 540, y: 790, s: 1.12, tilt: TILT },
  stands: { x: 540, y: 2380, s: 1.0, tilt: TILT },
  standsIn: { x: 540, y: 2370, s: 1.03, tilt: TILT },
  tomorrow: { x: 540, y: 960, s: 1.02, tilt: TILT },
  reply: { x: 520, y: 1170, s: 1.0, tilt: TILT },
  lid: { x: 540, y: 880, s: 0.99, tilt: TILT },
  lidIn: { x: 540, y: 875, s: 1.02, tilt: TILT },
} satisfies Record<string, TileCam>;

const camAt = (f: number) =>
  rig(f, [
    { at: 0, cam: C.hook },
    { at: 0, dur: WORDS.hop, cam: C.hookIn },
    { at: LEFT.push, dur: 40, cam: C.left },
    { at: EXPLAIN.move, dur: 40, cam: C.card },
    { at: BUILD.travel, dur: 56, cam: C.stands },
    { at: BUILD.travel + 56, dur: TOMORROW.cut - BUILD.travel - 56, cam: C.standsIn },
    { at: TOMORROW.cut, dur: 0, cam: C.tomorrow },
    { at: CARD.move, dur: 36, cam: C.reply },
    { at: BRAND.lid, dur: 44, cam: C.lid },
    { at: BRAND.lid + 44, dur: 300, cam: C.lidIn },
  ]);

const rackTiles = (f: number) => {
  const slide = (word: string, at: number) =>
    word.split("").map((ch, i) => {
      const e = EASE.out(tween(f, at + i * 2, at + i * 2 + 16, (x) => x));
      return { ch, dx: (1 - e) * 900 };
    });
  let set: { ch: string; dx?: number }[] = [];
  let hop = Infinity;
  if (f < LINKS.refill) {
    set = "WORDS".split("").map((ch) => ({ ch }));
    hop = WORDS.hop;
  } else if (f < LEFT.refill) {
    set = slide("LINKS", LINKS.refill);
    hop = LINKS.hop;
  } else {
    set = slide("TRUST", LEFT.refill);
    hop = TRUST.hop;
  }
  return set.map((t, i) => (f >= hop + i * HOP_GAP ? null : t));
};

const GuessTiles: React.FC<{ f: number; g: Guess }> = ({ f, g }) => (
  <>
    {g.word.split("").map((ch, i) => {
      const to = slot(SPEC, i, g.row);
      const isRack = g.row < 3;
      const from = isRack ? rackSlot(RACK.x, RACK.y, RACK.tile, 5, i) : { x: to.x - 10, y: to.y - 90 };
      const at = g.hop + i * (isRack ? HOP_GAP : 3);
      if (f < at) return null;
      const h = hopAt(f, at, from, to, isRack ? 17 : 14, isRack ? 260 : 0);
      const drop = isRack ? 0 : 420 * (1 - EASE.in(Math.min(1, (f - at) / 14)));
      const size = isRack ? RACK.tile + (SPEC.tile - RACK.tile) * EASE.inOut(h.p) : SPEC.tile;
      const pitch = isRack ? -RACK_LEAN * (1 - EASE.out(Math.min(1, h.p * 1.6))) : 0;
      const fl = flipAt(f, g.flip + i * g.step, FLIP, 74);
      const landed = g.flip + i * g.step + FLIP;
      const glow = g.faces[i] === "green" ? tween(f, landed - 2, landed + 4) * (1 - 0.75 * tween(f, landed + 30, landed + 90)) : 0;
      const lift = h.lift + drop + fl.lift + (isRack ? (RACK.tile / 2) * Math.sin((-pitch * Math.PI) / 180) : 0);
      return (
        <React.Fragment key={i}>
          <Tile3D x={h.x} y={h.y} size={size} ch={ch} topCh={ch} face={g.faces[i]} angle={fl.angle} lift={lift} base={BOARD_Z} spin={h.spin} pitch={pitch} seed={`${g.word}-${i}`} glow={glow} glowColor="150,235,160" />
          <Dust f={f} at={at + (isRack ? 17 : 14)} x={to.x} y={to.y} z={BOARD_Z} seed={`${g.word}-d${i}`} />
          <Dust f={f} at={g.flip + i * g.step + FLIP} x={to.x} y={to.y} z={BOARD_Z} seed={`${g.word}-f${i}`} spread={90} />
        </React.Fragment>
      );
    })}
  </>
);

const BOX_TILES = [
  { x: 150, y: 2900, r: 8 },
  { x: 300, y: 2960, r: -12 },
  { x: 470, y: 2910, r: 4 },
  { x: 640, y: 2975, r: 15 },
  { x: 820, y: 2920, r: -6 },
  { x: 220, y: 3090, r: -3 },
  { x: 560, y: 3110, r: 10 },
  { x: 880, y: 3080, r: -14 },
];

const SpareBox: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 50, top: 2810, width: 990, height: 420, borderRadius: 22, background: "rgba(6,2,0,0.7)", boxShadow: "0 0 20px 10px rgba(6,2,0,0.55)" }} />
    <div style={{ position: "absolute", left: 40, top: 2790, width: 1000, height: 420, borderRadius: 20, backgroundImage: `linear-gradient(rgba(0,0,0,0.38), rgba(0,0,0,0.38)), ${tex("board")}`, backgroundSize: "auto, 900px 900px", boxShadow: "inset 0 0 0 16px #3A1F0E, inset 0 0 0 18px rgba(255,214,160,0.22), inset 14px 18px 30px rgba(0,0,0,0.7)" }} />
    {BOX_TILES.map((t, i) => (
      <Tile3D key={i} x={t.x} y={t.y} size={RACK.tile} spin={t.r} base={2} seed={`box-${i}`} />
    ))}
  </>
);

const label: React.CSSProperties = { fontFamily: FONT.display, fontWeight: 720, fontSize: 40, letterSpacing: "0.14em", color: "#8A5A1E" };
const line: React.CSSProperties = { fontFamily: FONT.display, fontWeight: 660, fontSize: 58, letterSpacing: "-0.035em", lineHeight: 1.06, color: TG.ink };

const CardFront: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: "24px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    <div>
      <div style={label}>TODAY'S WORD</div>
      <div style={{ ...line, marginTop: 8 }}>
        What does the spam
        <br />
        filter check first?
      </div>
    </div>
    <SpamTag rot={-9} />
  </div>
);

const CardBack: React.FC<{ f: number }> = ({ f }) => {
  const row = (text: string, at: number) => {
    const p = settle(f, at);
    return (
      <div style={{ ...line, fontSize: 56, display: "flex", alignItems: "center", gap: 20, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * -30}px)` }}>
        <div style={{ width: 26, height: 26, borderRadius: 7, background: TG.green, boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.25)" }} />
        {text}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, padding: "22px 40px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={label}>THE FILTER CHECKS</div>
      <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 2 }}>
        {row("Where it comes from", EXPLAIN.one)}
        {row("How fast it sends", EXPLAIN.two)}
      </div>
    </div>
  );
};

const CardTomorrow: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
    <div style={{ ...label, fontSize: 40 }}>A NEW ROW</div>
    <div style={{ ...line, fontSize: 84, fontWeight: 720, letterSpacing: "-0.045em", marginTop: 4 }}>Tomorrow's word</div>
  </div>
);

const LidTiles: React.FC<{ f: number; word: string; at: number; cy: number; size: number; w: number }> = ({ f, word, at, cy, size, w }) => {
  const gap = 16;
  const span = word.length * size + (word.length - 1) * gap;
  return (
    <>
      {word.split("").map((_, i) => (
        <div key={`slot-${i}`} style={{ position: "absolute", left: w / 2 - span / 2 + i * (size + gap) - 6, top: cy - size / 2 - 6, width: size + 12, height: size + 12, borderRadius: size * 0.13, background: "rgba(4,14,9,0.55)", boxShadow: `inset 8px 10px 16px rgba(0,0,0,0.6), 0 0 0 3px rgba(226,190,106,0.45)` }} />
      ))}
      {word.split("").map((ch, i) => {
        const a = at + i * 3;
        if (f < a) return null;
        const p = Math.min(1, (f - a) / 13);
        const bounce = f >= a + 13 ? Math.max(0, Math.sin((f - a - 13) * 0.9)) * Math.exp(-(f - a - 13) / 2.4) * 10 : 0;
        return <Tile3D key={i} x={w / 2 - span / 2 + i * (size + gap) + size / 2} y={cy} size={size} ch={ch} face="green" angle={180 * EASE.inOut(p)} lift={230 * (1 - EASE.in(p)) + bounce} base={1} seed={`lid-${word}-${i}`} />;
      })}
    </>
  );
};

const LidFace: React.FC<{ f: number; w: number }> = ({ f, w }) => {
  const url = tween(f, OFFER.url - 2, OFFER.url + 18, EASE.inOut);
  const words = ["Pay", "once", "it", "works."];
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 90, display: "flex", justifyContent: "center" }}>
        <Logo width={430} variant="white" />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 74, color: TG.gold, letterSpacing: "-0.01em" }}>solves it for you.</div>
      <LidTiles f={f} word="START" at={OFFER.start - 6} cy={425} size={164} w={w} />
      <LidTiles f={f} word="FREE" at={OFFER.free - 4} cy={610} size={164} w={w} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 732, textAlign: "center", clipPath: `inset(0 ${(1 - url) * 100}% 0 0)`, fontFamily: FONT.display, fontWeight: 720, fontSize: 118, letterSpacing: "-0.045em", color: TG.gold, textShadow: "0 3px 0 rgba(0,0,0,0.35), 0 -1px 0 rgba(255,240,200,0.4)" }}>mailinfra.co</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", gap: 20, fontFamily: FONT.display, fontWeight: 640, fontSize: 80, letterSpacing: "-0.04em", color: TG.cream }}>
        {words.map((x, i) => {
          const p = settle(f, OFFER.pay[i]! - 2);
          return (
            <span key={x} style={{ display: "inline-block", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 24}px)` }}>
              {x}
            </span>
          );
        })}
      </div>
    </>
  );
};

export const FiveLetters: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const shake = shakeAt(f, [
    [SOLVED, 5],
    [BRAND.land, 9],
    [CARD.ding, 2.5],
  ]);
  const boardScene = f < BUILD.travel + 70 || f >= TOMORROW.cut;
  const glints: number[] = [];
  for (let c = 0; c < 5; c++) {
    const g0 = tween(f, HOOK.five + c * 3, HOOK.five + c * 3 + 6) * (1 - tween(f, HOOK.five + c * 3 + 14, HOOK.five + c * 3 + 40));
    const g2 = tween(f, LEFT.glint + c * 2, LEFT.glint + c * 2 + 6) * (1 - tween(f, LEFT.glint + c * 2 + 18, TRUST.hop + 6));
    const g3 = tween(f, TOMORROW.cut + c * 2, TOMORROW.cut + c * 2 + 4) * (1 - tween(f, TOMORROW.hop + c * 3 + 4, TOMORROW.hop + c * 3 + 14));
    glints[c] = g0;
    glints[10 + c] = g2;
    glints[15 + c] = g3;
  }
  const cardFlip = f >= TOMORROW.cut ? 0 : tween(f, EXPLAIN.flip, EXPLAIN.flip + 20, EASE.inOut);
  const lidP = tween(f, BRAND.lid, BRAND.land, EASE.inOut);
  const lidDrop = 1 - tween(f, BRAND.land - 8, BRAND.land, EASE.in);
  const lidY = SPEC.y - 1500 * (1 - lidP);
  const lidZ = BOARD_Z + 70 + 130 * lidDrop + (f >= BRAND.land ? Math.max(0, Math.sin((f - BRAND.land) * 0.8)) * Math.exp(-(f - BRAND.land) / 2.5) * 10 : 0);
  const cardY = 1000 + 350 * tween(f, CARD.slide, CARD.slide + 20, EASE.out);
  const lit = STANDS.lit.map((a) => tween(f, a, a + 10));
  const timerP = tween(f, STANDS.timer, STANDS.timer + 16, EASE.inOut);
  const timerRot = 180 * timerP + (f >= STANDS.timer + 16 ? Math.sin((f - STANDS.timer - 16) * 1.6) * Math.exp(-(f - STANDS.timer - 16) / 3) * 5 : 0);
  const flow = tween(f, STANDS.timer + 16, STANDS.timer + 16 + 330, (x) => x);
  const standFlips = (k: number) => [0, 1, 2, 3, 4].map((c) => STANDS.cols + c * STANDS.step + k * 3);
  const lamp = boardScene ? 1 : 0.7 + 0.3 * lit[0]!;
  return (
    <AbsoluteFill style={{ background: TG.room }}>
      <Stage cam={cam} shake={shake} lamp={lamp}>
        <LitPool x={420} y={700} w={1500} h={1300} lit={1} />
        {f < TOMORROW.cut && f >= BUILD.travel - 10 ? (
          <>
            <SandTimer x={TIMER.x} y={TIMER.y} rot={timerRot} a={f < STANDS.timer + 8 ? 0 : flow} b={f < STANDS.timer + 8 ? 1 : 1 - flow} stream={f >= STANDS.timer + 16} tilt={TILT} lift={Math.sin(Math.PI * timerP) * 60} />
            <div
              style={{
                position: "absolute",
                left: STAND_X - 280,
                top: 1880,
                width: 560,
                height: 92,
                borderRadius: 16,
                background: "#F3EBDA",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `inset 0 0 0 4px ${TG.brass}, inset 0 0 0 8px #F3EBDA, inset 0 0 0 10px rgba(201,161,90,0.6), 6px 10px 16px rgba(0,0,0,0.5)`,
              }}
            >
              <Logo width={300} variant="color" />
              <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: `rgba(10,5,1,${0.55 * (1 - lit[0]!)})` }} />
            </div>
            <SpareBox />
            {STAND_Y.map((y, k) => (
              <React.Fragment key={k}>
                <LitPool x={STAND_X} y={y + 20} w={900} h={300} lit={lit[k]!} />
                <TileStand x={STAND_X} y={y} tile={118} letters="TRUST" flips={standFlips(k)} f={f} lit={lit[k]!} label={DOMAINS[k]!} tilt={TILT} lean={42} />
              </React.Fragment>
            ))}
          </>
        ) : null}
        {f < TOMORROW.cut && SPARES.map((t, i) => (
          <Tile3D key={`spare-${i}`} x={t.x} y={t.y} size={RACK.tile} spin={t.r} seed={`spare-${i}`} />
        ))}
        {f >= CARD.slide ? <ReplyCard x={90} y={cardY} w={650} name="Maya Chen" initials="MC" subject="Re: quick question about onboarding" text="Good timing. Free for a call on Friday?" /> : null}
        <Board spec={SPEC} glints={glints} />
        <PaperCard x={CARD_BOX.x} y={CARD_BOX.y} w={CARD_BOX.w} h={CARD_BOX.h} z={BOARD_Z} flip={cardFlip} front={f >= TOMORROW.cut ? <CardTomorrow /> : <CardFront />} back={<CardBack f={f} />} />
        {f < TOMORROW.cut ? <Rack x={RACK.x} y={RACK.y} w={RACK.w} tile={RACK.tile} tiles={rackTiles(f)} /> : null}
        <Bell x={BELL.x} y={BELL.y} f={f} strikes={[SOLVED, CARD.ding]} tilt={TILT} />
        {GUESSES.map((g) => (f >= TOMORROW.cut || g.row < 3 ? <GuessTiles key={g.word} f={f} g={g} /> : null))}
        {f >= BRAND.lid ? (
          <Lid x={SPEC.x} y={lidY} w={SIZE.w} h={SIZE.h} z={lidZ}>
            <LidFace f={f} w={SIZE.w} />
          </Lid>
        ) : null}
      </Stage>
      <Lamp glow={lamp} />
      <TileCaptions f={f} lines={CAPTIONS} hide={CAPTION_HIDE} y={292} />
      <Vignette strength={0.3} />
      <TileGrain f={f} />
    </AbsoluteFill>
  );
};

