import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  Beam,
  CageBars,
  Chain,
  type ChainPt,
  ClueCard,
  Corridor,
  DoorSlab,
  Envelope,
  ER,
  ExitSign,
  GlowInk,
  GlowRing,
  Hourglass,
  InvoiceSheet,
  Padlock,
  pulse,
  Push,
  rattle,
  RedWash,
  ReplyNote,
  RoomCaptions,
  shake,
  SmallPadlock,
  SolutionCard,
  Torch,
  UVReveal,
  UVSpot,
  Wallpaper,
  WarningLamp,
  type WheelSpec,
} from "../kits/escape-room-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, CAGE, CAPTIONS, CLUE1, CLUE2, CODE, CTA, DURATION, FIX, HOOK, OUT } from "./timing";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const STRIPS: [string[], WheelSpec["icon"]][] = [
  [["? ? ? ?", "BLAST", "MAIN", "RUSH", "SPLIT"], "split"],
  [["? ? ? ?", "FAST", "BULK", "ALL", "WARM"], "warm"],
  [["? ? ? ?", "MORE", "NOW", "MAX", "LIMIT"], "limit"],
  [["? ? ? ?", "SEND", "ONE", "LOUD", "SAFE"], "safe"],
];

const jiggle = (f: number, at: number, i: number) => 0.32 * Math.sin(Math.PI * tween(f, at + i * 2, at + i * 2 + 14, EASE.inOut));

const wheelsAt = (f: number): WheelSpec[] =>
  STRIPS.map(([strip, icon], i) => {
    if (f < CODE.cut) return { strip, icon, roll: jiggle(f, HOOK.tryAt, i), solved: 0 };
    const start = FIX.start[i]!;
    const land = FIX.land[i]!;
    if (f < start) return { strip, icon, roll: jiggle(f, CODE.spin, i), solved: 0 };
    const p = tween(f, start, land, EASE.out);
    const bump = f >= land ? 0.06 * Math.sin((f - land) * 0.9) * Math.exp(-(f - land) / 5) : 0;
    return { strip, icon, roll: 4 * p - bump, solved: tween(f, land, land + 8) };
  });

const sandAt = (f: number) => 0.86 - 0.78 * Math.min(f, FIX.click) / FIX.click;

const LOCK = { x: 112, y: 392, s: 0.95 };
const BACK_CHAIN: ChainPt[] = [
  [-80, 240],
  [45, 236],
  [300, 228],
  [540, 222],
  [780, 228],
  [1035, 236],
  [1160, 240],
];
const FRONT_CHAIN: ChainPt[] = [
  [372, 226],
  [708, 226],
];
const TAIL: ChainPt[] = [
  [40, 300],
  [50, 900],
  [66, 1440],
  [150, 1720],
  [330, 1830],
  [560, 1880],
  [700, 1880],
];

const Handle: React.FC<{ x: number }> = ({ x }) => (
  <div style={abs(x, 70, 74, 380, { borderRadius: 30, background: `linear-gradient(90deg, ${ER.steelDark} 0%, #F1F3F5 35%, ${ER.steel} 55%, #4E555D 100%)`, boxShadow: "10px 14px 16px rgba(0,0,0,0.5)" })} />
);

const KickPlate: React.FC = () => (
  <div style={abs(0, 1590, 1080, 330, { background: `linear-gradient(180deg, #59626B 0%, #39414A 100%)`, boxShadow: "inset 0 6px 0 rgba(255,255,255,0.18), inset 0 -20px 40px rgba(0,0,0,0.4)" })}>
    <div style={abs(0, 0, 1080, 330, { backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0 6px, transparent 6px 40px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.12) 0 6px, transparent 6px 40px)" })} />
  </div>
);

const LockScene: React.FC<{ f: number }> = ({ f }) => {
  const second = f >= CODE.cut;
  const r = second ? rattle(f, CODE.spin, 6) : rattle(f, HOOK.rattle, 12);
  const r2 = second ? { x: 0, r: 0 } : rattle(f, HOOK.tryAt + 4, 7);
  const open = f >= FIX.click ? snap(f, FIX.click) : 0;
  const fallT = Math.max(0, f - FIX.click - 4);
  const fall = 0.9 * fallT * fallT;
  const lampGlow = second ? 0.18 : Math.max(0.18, pulse(f, HOOK.pulse, 28));
  const flare = f >= FIX.click ? Math.max(0, 1 - (f - FIX.click) / 22) : 0;
  const push = second ? lerp(1.0, 1.05, tween(f, CODE.cut, FIX.click, (t) => t)) : lerp(1.0, 1.04, tween(f, 0, CLUE1.cut, (t) => t));
  const kick = f >= FIX.click ? shake(f, FIX.click + 2, 12, 12) : { x: 0, y: 0 };
  return (
    <AbsoluteFill style={{ background: ER.doorDark }}>
      <Push s={push} oy={760} x={kick.x} y={kick.y}>
        <div style={abs(-60, -120, 1200, 2200)}>
          <DoorSlab w={1200} h={2200} hinge={false} />
        </div>
        <KickPlate />
        <Handle x={6} />
        <Handle x={1000} />
        <div style={abs(0, 0, 1080, 1920, { transform: `translateY(${fall}px) rotate(${fallT * 0.25}deg)`, transformOrigin: "540px 230px" })}>
          <Chain id="back" points={BACK_CHAIN} link={92} />
        </div>
        <Chain id="tail" points={TAIL} link={78} />
        <div style={abs(54, 1330, 240, 260)}>
          <WarningLamp glow={lampGlow} w={240} />
        </div>
        <div style={abs(610, 1236, 440, 726)}>
          <Hourglass f={f} sand={sandAt(f)} flowing={f < FIX.click} w={440} />
        </div>
        <div style={abs(LOCK.x, LOCK.y, 900, 810, { transform: `translateX(${r.x + r2.x}px) rotate(${r.r + r2.r}deg) scale(${LOCK.s})`, transformOrigin: "450px -200px" })}>
          <Padlock wheels={wheelsAt(f)} open={open} glow={flare * 0.45} />
        </div>
        <div style={abs(0, 0, 1080, 1920, { transform: `translate(${r.x}px, ${fall * 1.1}px) rotate(${fallT * -0.4}deg)`, transformOrigin: "540px 226px" })}>
          <Chain id="front" points={FRONT_CHAIN} link={92} />
        </div>
      </Push>
      <RedWash p={second ? 0 : 0.85 * pulse(f, HOOK.pulse, 28)} />
      {flare > 0 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,230,160,0.3) 0%, rgba(255,230,160,0) 60%)", opacity: flare }} /> : null}
    </AbsoluteFill>
  );
};

const CARD = { x: 60, y: 250, w: 960, h: 900 };

const torchAim = (spot: [number, number], pivot: [number, number], len: number) => {
  const dx = spot[0] - pivot[0];
  const dy = spot[1] - pivot[1];
  const a = Math.atan2(dx, -dy);
  return { deg: (a * 180) / Math.PI, lens: [pivot[0] + Math.sin(a) * len, pivot[1] - Math.cos(a) * len] as [number, number] };
};

const TorchRig: React.FC<{ spot: [number, number]; pivot: [number, number]; r: number; strength?: number; id: string }> = ({ spot, pivot, r, strength = 1, id }) => {
  const len = 560;
  const { deg, lens } = torchAim(spot, pivot, len);
  return (
    <>
      <Beam from={lens} to={spot} r={r} id={id} strength={strength} />
      <div style={abs(pivot[0] - 120, pivot[1] - 720, 240, 720, { transform: `rotate(${deg}deg)`, transformOrigin: "120px 720px" })}>
        <div style={abs(0, 160, 240, 720)}>
          <Torch w={240} on={strength} />
        </div>
      </div>
    </>
  );
};

const ENV_GRID = [0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => ({ x: 80 + col * 285, y: 262 + row * 168, rot: (random(`eg${row}${col}`) - 0.5) * 8 })));

const ClueOneFace: React.FC<{ glow: boolean; ring: number }> = ({ glow, ring }) => (
  <>
    {!glow ? <div style={abs(56, 176, 860, 60, { fontFamily: FONT.ui, fontWeight: 600, fontSize: 50, color: ER.inkSoft })}>Who sent all of these?</div> : null}
    {ENV_GRID.map((e, i) => (
      <div key={i} style={abs(e.x, e.y, 230, 152)}>
        {glow ? (
          <div style={abs(40, 8, 150, 150, { transform: `rotate(${e.rot}deg)` })}>
            <svg width={150} height={150} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 8px ${ER.glowInk})` }}>
              <circle cx={50} cy={50} r={40} fill="none" stroke={ER.glowInk} strokeWidth={7} />
              <circle cx={50} cy={50} r={28} fill="none" stroke={ER.glowInk} strokeWidth={3} />
              <text x={50} y={63} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={38} fill={ER.glowInk}>W</text>
            </svg>
          </div>
        ) : (
          <Envelope w={230} rot={e.rot} />
        )}
      </div>
    ))}
    <div style={abs(56, 770, 860, 100, { display: "flex", alignItems: "flex-end", gap: 24 })}>
      {!glow ? <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 76, color: ER.ink, letterSpacing: "-0.03em" }}>From:</div> : <div style={{ width: 196 }} />}
      {!glow ? <div style={{ flex: 1, height: 6, background: ER.ink, marginBottom: 16, opacity: 0.8 }} /> : <GlowInk text="willowrig.co" size={112} rot={-3} />}
    </div>
    {glow && ring > 0 ? (
      <div style={abs(200, 742, 700, 170)}>
        <GlowRing w={700} h={170} p={ring} />
      </div>
    ) : null}
  </>
);

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const PILE = Array.from({ length: 11 }, (_, i) => ({ x: 64 + (random(`px${i}`) - 0.5) * 40 + (i > 8 ? 120 : 0), y: 700 - i * 40 - (random(`py${i}`) * 10), rot: (random(`pr${i}`) - 0.5) * 30 }));

const ClueTwoFace: React.FC<{ glow: boolean; ring: number }> = ({ glow, ring }) => (
  <>
    {!glow ? <div style={abs(56, 176, 860, 60, { fontFamily: FONT.ui, fontWeight: 600, fontSize: 50, color: ER.inkSoft })}>When did they all go out?</div> : null}
    {DAYS.map((d, k) => (
      <div key={d} style={abs(56 + k * 172, 252, 156, 520, { borderRadius: 12, background: glow ? "rgba(0,0,0,0)" : "rgba(28,26,31,0.06)", border: `4px solid ${glow ? "rgba(221,255,76,0.15)" : "rgba(28,26,31,0.18)"}` })}>
        {!glow ? <div style={{ position: "absolute", bottom: 14, left: 0, right: 0, textAlign: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: 44, color: k === 0 ? ER.red : ER.inkSoft }}>{d}</div> : null}
      </div>
    ))}
    {!glow
      ? PILE.map((p, i) => (
          <div key={i} style={abs(p.x, p.y - 260 + 252, 190, 125)}>
            <Envelope w={190} rot={p.rot} />
          </div>
        ))
      : null}
    {glow ? (
      <>
        <div style={abs(20, 150, 230, 690)}>
          <GlowRing w={230} h={690} p={ring} />
        </div>
        <div style={abs(300, 330, 640, 400)}>
          <GlowInk text="all of it" size={110} rot={-6} />
          <GlowInk text="one day" size={150} rot={-6} style={{ marginTop: 30 }} />
        </div>
      </>
    ) : null}
    {!glow ? <div style={abs(56, 800, 860, 90, { fontFamily: FONT.display, fontWeight: 720, fontSize: 72, color: ER.ink, letterSpacing: "-0.03em" })}>Sent: ?</div> : null}
  </>
);

const ClueScene: React.FC<{ f: number; which: 1 | 2 }> = ({ f, which }) => {
  const one = which === 1;
  const cut = one ? CLUE1.cut : CLUE2.cut;
  const sweep = one ? CLUE1.sweep : CLUE2.sweep;
  const reveal = one ? CLUE1.domain : CLUE2.day;
  const ringAt = one ? CLUE1.ring : CLUE2.ring;
  const path: [number, number][] = one
    ? [
        [250, 560],
        [560, 600],
        [840, 640],
        [560, 840],
      ]
    : [
        [170, 520],
        [210, 880],
        [520, 700],
        [700, 620],
      ];
  const st = tween(f, cut, reveal, EASE.inOut) * (path.length - 1);
  const k = Math.min(path.length - 2, Math.floor(st));
  const local = st - k;
  const sx = lerp(path[k]![0], path[k + 1]![0], local);
  const sy = lerp(path[k]![1], path[k + 1]![1], local);
  const full = tween(f, reveal, reveal + 14, EASE.inOut);
  const spot: [number, number] = [lerp(sx, 540, full) + CARD.x, lerp(sy, 520, full) + CARD.y];
  const r = lerp(250, 1000, full);
  const ring = tween(f, ringAt - 2, ringAt + 16, EASE.inOut);
  const pivot: [number, number] = one ? [1000, 2140] : [90, 2140];
  const push = lerp(1.0, 1.035, tween(f, cut, cut + 130, (t) => t));
  const rot = one ? -1.4 : 1.2;
  const local2: [number, number] = [spot[0] - CARD.x, spot[1] - CARD.y];
  const dim = 0.35 + 0.2 * full;
  const Face = one ? ClueOneFace : ClueTwoFace;
  return (
    <AbsoluteFill>
      <Push s={push} oy={700}>
        <Wallpaper light={[260, 320]} />
        <div style={abs(one ? -90 : 560, 1330, 620, 700, { transform: `rotate(${one ? 7 : -6}deg)` })}>
          <ClueCard w={620} h={700} title={one ? "Clue two" : "Clue one"} accent={ER.redDeep}>
            {one ? (
              <div style={abs(40, 200, 540, 300)}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={abs(i * 34, i * 40, 220, 145)}>
                    <Envelope w={220} rot={(i - 1) * 6} />
                  </div>
                ))}
              </div>
            ) : (
              <div style={abs(40, 220, 560, 300)}>
                <GlowInk text="willowrig.co" size={74} rot={-4} />
              </div>
            )}
          </ClueCard>
        </div>
        <div style={abs(CARD.x, CARD.y, CARD.w, CARD.h, { transform: `rotate(${rot}deg)` })}>
          <ClueCard w={CARD.w} h={CARD.h} title={one ? "Clue one" : "Clue two"}>
            <Face glow={false} ring={0} />
            <UVSpot x={local2[0]} y={local2[1]} r={r} w={CARD.w} h={CARD.h} strength={1.4} />
            <UVReveal x={local2[0]} y={local2[1]} r={r} w={CARD.w} h={CARD.h}>
              <div style={abs(0, 150, CARD.w, CARD.h - 150, { background: "rgba(40,16,90,0.5)" })} />
              <div style={abs(0, 0, CARD.w, CARD.h)}>
                <Face glow ring={ring} />
              </div>
            </UVReveal>
          </ClueCard>
        </div>
        <AbsoluteFill style={{ background: `radial-gradient(circle ${r * 1.2}px at ${spot[0]}px ${spot[1]}px, rgba(8,4,20,0) 40%, rgba(8,4,20,${dim}) 100%)`, pointerEvents: "none" }} />
        <TorchRig spot={spot} pivot={pivot} r={r * 0.75} id={`beam${which}`} strength={1} />
      </Push>
    </AbsoluteFill>
  );
};

const JUNK = Array.from({ length: 13 }, (_, i) => ({ x: -40 + ((i * 167) % 1080), y: 1430 + Math.floor(i / 5) * 140 + random(`jy${i}`) * 50, rot: (random(`jr${i}`) - 0.5) * 50, red: i % 3 === 0 }));

const CageScene: React.FC<{ f: number }> = ({ f }) => {
  const lit = tween(f, CAGE.light - 6, CAGE.light + 14, EASE.inOut);
  const stampP = f >= CAGE.stamp ? snap(f, CAGE.stamp) : 0;
  const hit = shake(f, CAGE.stamp + 1, 16, 14);
  const wash = pulse(f, CAGE.pulse, 30) * 0.7;
  const push = lerp(1.0, 1.05, tween(f, CAGE.cut, CODE.cut, (t) => t));
  const barsPush = lerp(1.0, 1.09, tween(f, CAGE.cut, CODE.cut, (t) => t));
  const lr = rattle(f, CAGE.too, 10, 18);
  return (
    <AbsoluteFill style={{ background: ER.wallDeep }}>
      <Push s={push} oy={760} x={hit.x} y={hit.y}>
        <Wallpaper light={[300, 500]} />
        <AbsoluteFill style={{ background: "rgba(10,6,8,0.35)" }} />
        {JUNK.map((j, i) => (
          <div key={i} style={abs(j.x, j.y, 260, 172)}>
            <Envelope w={260} rot={j.rot} color={j.red ? "#F4D9D4" : "#F2ECE0"} tag={j.red ? "spam" : undefined} tagSize={44} />
          </div>
        ))}
        <div style={abs(110, 250, 860, 900, { transform: "rotate(2.5deg)" })}>
          <InvoiceSheet w={860} h={900} stamp={stampP} to="Priya Nair" item="Onboarding" due="Friday" />
        </div>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 620px 700px at 520px 700px, rgba(255,236,200,${0.28 * lit}) 0%, rgba(255,236,200,0) 70%)`, mixBlendMode: "screen" }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 700px 800px at 520px 700px, rgba(0,0,0,0) 50%, rgba(0,0,0,${0.5 - 0.25 * lit}) 100%)` }} />
      </Push>
      <Push s={barsPush} oy={760} x={hit.x * 1.3} y={hit.y * 1.3}>
        <CageBars x0={40} gap={170} t={26} cross={[170, 1250]} />
        <div style={abs(375, 1250, 330, 420, { transform: `translateX(${lr.x}px) rotate(${6 + lr.r * 3}deg)`, transformOrigin: "165px 20px" })}>
          <SmallPadlock w={330} />
        </div>
      </Push>
      <RedWash p={wash} />
    </AbsoluteFill>
  );
};

const OpenPadlockProp: React.FC<{ x: number; y: number; s: number; rot: number }> = ({ x, y, s, rot }) => (
  <div style={abs(x, y, 900, 810, { transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "450px 405px" })}>
    <Padlock wheels={STRIPS.map(([strip, icon]) => ({ strip, icon, roll: 4, solved: 1 }))} open={1} />
  </div>
);

const Doorway: React.FC<{ f: number; open: number }> = ({ f, open }) => (
  <>
    <Corridor glow={0.8 + 0.2 * open} vx={540} vy={760} runner={ER.exit} />
    <AbsoluteFill style={{ perspective: 1800, perspectiveOrigin: "540px 900px" }}>
      <div style={abs(40, -60, 1000, 2040, { transform: `rotateY(${-open * 76}deg)`, transformOrigin: "0px 50%", transformStyle: "preserve-3d" })}>
        <DoorSlab w={1000} h={2040}>
          <div style={abs(800, 930, 150, 200, { borderRadius: 24, background: `linear-gradient(90deg, ${ER.doorDark}, ${ER.doorHi})`, boxShadow: "6px 10px 14px rgba(0,0,0,0.5)" })} />
          <div style={abs(620, 990, 300, 64, { borderRadius: 32, background: `linear-gradient(180deg, #F1F3F5 0%, ${ER.steel} 45%, ${ER.steelDark} 100%)`, boxShadow: "8px 14px 16px rgba(0,0,0,0.5)" })} />
        </DoorSlab>
      </div>
    </AbsoluteFill>
    <div style={abs(0, 0, 44, 1920, { background: `linear-gradient(90deg, #121417, ${ER.doorHi})` })} />
    <div style={abs(1036, 0, 44, 1920, { background: `linear-gradient(90deg, ${ER.doorHi}, #121417)` })} />
    <AbsoluteFill style={{ background: `conic-gradient(from 160deg at 540px 760px, rgba(255,250,230,0) 0deg, rgba(255,250,230,${0.18 * open}) 14deg, rgba(255,250,230,0) 26deg, rgba(255,250,230,${0.14 * open}) 34deg, rgba(255,250,230,0) 44deg)`, mixBlendMode: "screen" }} />
    {Array.from({ length: 14 }, (_, i) => {
      const x = 200 + random(`mx${i}`) * 700 + Math.sin(f * 0.02 + i) * 30;
      const y = 300 + ((random(`my${i}`) * 1400 - f * (0.6 + random(`ms${i}`))) % 1400 + 1400) % 1400;
      return <div key={i} style={abs(x, y, 8, 8, { borderRadius: 4, background: "rgba(255,250,230,0.8)", opacity: 0.5 * open })} />;
    })}
  </>
);

const OutScene: React.FC<{ f: number }> = ({ f }) => {
  const open = 0.46 + 0.54 * tween(f, OUT.open, OUT.open + 36, EASE.out);
  const rp = f >= OUT.reply ? settle(f, OUT.reply) : 0;
  const down = tween(f, BRAND.cut, BRAND.cut + 18, EASE.inOut);
  const sol = f >= BRAND.cut - 2 ? settle(f, BRAND.cut - 2) : 0;
  const push = lerp(1.0, 1.03, tween(f, OUT.cut, CTA.cut, (t) => t));
  return (
    <AbsoluteFill style={{ background: "#F7E6C4" }}>
      <Push s={push} oy={800}>
        <Doorway f={f} open={open} />
        <OpenPadlockProp x={-260} y={1380} s={0.62} rot={-68} />
        {rp > 0 ? (
          <div style={abs(80, lerp(lerp(700, 400, rp), 1290, down), 920, 560, { transform: `scale(${lerp(0.25, 1, rp) * lerp(1, 0.86, down)}) rotate(${lerp(-4, -1.5, rp) + down * 3}deg)`, transformOrigin: "460px 200px", opacity: Math.min(1, rp * 3) })}>
            <ReplyNote name="Priya Nair" initials="PN" subject="Re: quick question about onboarding" text="Yes! Show me how it works." badge={f >= OUT.badge ? snap(f, OUT.badge) : 0} />
          </div>
        ) : null}
        {sol > 0 ? (
          <div style={abs(70, lerp(-1100, 230, sol), 940, 940, { transform: `rotate(${lerp(-6, -1, sol)}deg)` })}>
            <SolutionCard rows={BRAND.rows.map((t) => tween(f, t, t + 8))} />
          </div>
        ) : null}
      </Push>
    </AbsoluteFill>
  );
};

const CtaScene: React.FC<{ f: number }> = ({ f }) => {
  const push = lerp(1.0, 1.025, tween(f, CTA.cut, DURATION, (t) => t));
  return (
    <AbsoluteFill style={{ background: ER.wall }}>
      <Push s={push} oy={700}>
        <Wallpaper light={[300, 400]} />
        <div style={abs(110, 1060, 860, 900, { overflow: "hidden", boxShadow: "0 0 0 30px #20252B, 0 0 0 44px #0E1013" })}>
          <div style={abs(-110, -1060, 1080, 1920)}>
            <Corridor glow={1} vx={540} vy={1420} runner={ER.exit} />
          </div>
          <div style={abs(-40, 0, 140, 900, { background: `linear-gradient(90deg, ${ER.doorDark}, ${ER.doorHi})`, transform: "skewY(-14deg)", transformOrigin: "0 0", boxShadow: "10px 0 20px rgba(0,0,0,0.4)" })} />
        </div>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 700px 600px at 540px 1500px, rgba(255,246,220,0.35) 0%, rgba(255,246,220,0) 70%)", mixBlendMode: "screen" }} />
        <OpenPadlockProp x={-250} y={1450} s={0.6} rot={-70} />
        <div style={abs(50, 236, 980, 900)}>
          <ExitSign f={f} free={settle(f, CTA.free)} url={settle(f, CTA.url)} under={tween(f, CTA.under, CTA.under + 16, EASE.inOut)} pay={tween(f, CTA.pay, CTA.payEnd, (t) => t)} payText="Pay once it works." />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

export const LockedIn: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: ER.wall }} />;

  let scene: React.ReactNode;
  if (f < CLUE1.cut) scene = <LockScene f={f} />;
  else if (f < CLUE2.cut) scene = <ClueScene f={f} which={1} />;
  else if (f < CAGE.cut) scene = <ClueScene f={f} which={2} />;
  else if (f < CODE.cut) scene = <CageScene f={f} />;
  else if (f < OUT.cut) scene = <LockScene f={f} />;
  else if (f < CTA.cut) scene = <OutScene f={f} />;
  else scene = <CtaScene f={f} />;

  const light = f >= OUT.cut;
  return (
    <AbsoluteFill style={{ background: ER.wall }}>
      {scene}
      <Vignette strength={light ? 0.22 : 0.42} />
      {f >= BRAND.cut ? <Wordmark f={f} at={BRAND.cut} x={70} y={150} width={240} variant={f >= CTA.cut ? "white" : "color"} /> : null}
      {f < CTA.cut ? <RoomCaptions f={f} lines={CAPTIONS} /> : null}
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};

