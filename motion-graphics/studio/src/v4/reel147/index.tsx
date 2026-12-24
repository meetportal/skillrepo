import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  Beam,
  BrandLogo,
  BrassSeal,
  type Cam,
  Cloche,
  Cushion,
  DarkWall,
  DOMAIN,
  Envelope,
  Floor,
  GlassCase,
  GuideCaptions,
  HangSign,
  Invoice,
  Mug,
  MX,
  Plaque,
  PlaqueRow,
  Plinth,
  Pool,
  ReplyFrame,
  rig,
  Shade,
  shakeAt,
  SpamFolder,
  StatusRow,
  Tag,
  Thread,
  Tote,
  Track,
  VelvetRope,
  WallLettering,
  WhiteWall,
  World,
} from "../kits/museum-exhibit-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, DOMAINS, DURATION, FINAL, FOLDER, GUIDE, HOOK, MAIN, MODERN, PLAQUE, RARE, SHOP, WARM } from "./timing";

const LIN = (t: number) => t;

const BLAST = { x: 30, y: 660, w: 1020, h: 640 };
const INV = { x: 1200, y: 600, w: 780, h: 700 };
const PLINTHS = [2870, 3240, 3610];
const PL = { y: 980, w: 340, h: 1070 };
const MAINX = 4650;
const FINALX = 5950;
const BRANDX = 7250;
const SHOPX = 8550;

const camera = (f: number): Cam => {
  const drift = (a: number, b: number, z: number) => ({ at: a, dur: Math.max(1, b - a), ease: LIN, cam: { zoom: z } });
  return rig(f, { x: 540, y: 1010, zoom: 1.08 }, [
    drift(0, PLAQUE.push, 1.11),
    { at: PLAQUE.push, dur: 40, cam: { x: 540, y: 1530, zoom: 1.32 } },
    drift(PLAQUE.push + 40, FOLDER.pan, 1.35),
    { at: FOLDER.pan, dur: 40, cam: { x: 540, y: 1290, zoom: 1.4 } },
    drift(FOLDER.pan + 40, RARE.pan, 1.43),
    { at: RARE.pan, dur: 0, cam: { x: 1590, y: 1000, zoom: 1.38 } },
    drift(RARE.pan, MODERN.pan, 1.43),
    { at: MODERN.pan, dur: MODERN.dur, cam: { x: 3410, y: 1000, zoom: 0.97 } },
    drift(MODERN.pan + MODERN.dur, WARM.tilt, 0.98),
    { at: WARM.tilt, dur: 40, cam: { y: 1500, zoom: 0.99 } },
    drift(WARM.tilt + 40, MAIN.pan, 1.0),
    { at: MAIN.pan, dur: 42, cam: { x: MAINX, y: 940, zoom: 1.32 } },
    drift(MAIN.pan + 42, FINAL.pan, 1.34),
    { at: FINAL.pan, dur: 42, cam: { x: FINALX, y: 1060, zoom: 1.18 } },
    drift(FINAL.pan + 42, BRAND.pan, 1.21),
    { at: BRAND.pan, dur: 32, cam: { x: BRANDX, y: 980, zoom: 1.14 } },
    drift(BRAND.pan + 32, SHOP.pan, 1.16),
    { at: SHOP.pan, dur: 34, cam: { x: SHOPX, y: 930, zoom: 1.12 } },
    drift(SHOP.pan + 34, DURATION, 1.14),
  ]);
};

const FLYERS = Array.from({ length: 12 }, (_, i) => {
  const a = Math.PI * (1.02 + (i / 11) * 0.96);
  const r = 1 + (i % 3) * 0.12;
  return { x: 510 + Math.cos(a) * 400 * r, y: 210 + Math.sin(a) * 150 * r + (i % 2) * 30, s: 92 + (i % 4) * 18, rot: (Math.cos(a) * 40) + (i % 2 ? 12 : -10) };
});

const BlastCase: React.FC<{ f: number }> = ({ f }) => {
  const on = tween(f, HOOK.on, HOOK.on + 8, EASE.out);
  const spot = tween(f, FOLDER.spot - 6, FOLDER.spot + 10, EASE.inOut);
  const sway = (i: number) => Math.sin(f * 0.035 + i * 1.7) * 2.2;
  return (
    <div style={abs(BLAST.x, BLAST.y, BLAST.w, BLAST.h)}>
      <GlassCase w={BLAST.w} h={BLAST.h} back="linear-gradient(180deg, #2E2823 0%, #221D19 100%)" lit={0.5 + on * 0.5}>
        <Pool x={510} y={300} rx={520} ry={360} on={on * (1 - spot * 0.5)} strength={0.26} />
        <Pool x={510} y={520} rx={470} ry={230} on={spot} strength={0.4} />
        {FLYERS.map((fl, i) => (
          <Thread key={`t${i}`} x={fl.x + fl.s / 2} y0={0} y1={fl.y + 8} />
        ))}
        <svg width={BLAST.w} height={BLAST.h} style={{ position: "absolute", left: 0, top: 0 }}>
          {FLYERS.map((fl, i) => (
            <line key={i} x1={510} y1={170} x2={510 + (fl.x + fl.s / 2 - 510) * 0.82} y2={170 + (fl.y + fl.s * 0.33 - 170) * 0.82} stroke="rgba(255,226,180,0.16)" strokeWidth={5} strokeDasharray="26 18" />
          ))}
        </svg>
        <Thread x={510} y0={0} y1={70} />
        {FLYERS.map((fl, i) => (
          <div key={i} style={{ position: "absolute", left: fl.x, top: fl.y, transform: `rotate(${fl.rot + sway(i)}deg)` }}>
            <Envelope w={fl.s} seed={`fl${i}`} crushed={0.55 + (i % 3) * 0.15} mark={i % 4 === 0 ? MX.spam : undefined} />
          </div>
        ))}
        <div style={{ position: "absolute", left: 360, top: 62, transform: `rotate(${-7 + sway(20) * 0.5}deg)` }}>
          <Envelope w={300} seed="core" crushed={1} mark={MX.spam} />
        </div>
        <div style={abs(170, 330, 680, 300)}>
          <SpamFolder w={680} h={290} stuffed={10} />
        </div>
        <div style={abs(0, 0, BLAST.w, 360, { background: `linear-gradient(180deg, rgba(10,8,6,${spot * 0.4}) 0%, rgba(10,8,6,${spot * 0.3}) 60%, rgba(10,8,6,0) 100%)` })} />
      </GlassCase>
    </div>
  );
};

const BlastPlinth: React.FC<{ f: number }> = ({ f }) => {
  const on = tween(f, HOOK.on, HOOK.on + 8, EASE.out);
  const reads = PLAQUE.rows.map((t) => tween(f, t - 4, t + 10, EASE.inOut));
  const tag = f >= PLAQUE.tag ? snap(f, PLAQUE.tag) : 0;
  const narrow = tween(f, FOLDER.pan + 4, FOLDER.pan + 30, EASE.inOut) * (1 - tween(f, RARE.pan - 1, RARE.pan, LIN));
  return (
    <div style={abs(10, 1300, 1060, 470)}>
      <Plinth w={1060} h={470} tone="dark">
        <div style={abs(140, 40, 780, 380)}>
          <Plaque w={780} h={380}>
            <div style={abs(36, 18, 700, 96, { fontFamily: FONT.display, fontWeight: 720, fontSize: 88, letterSpacing: "-0.05em", color: MX.ink })}>The Blast</div>
            <div style={abs(40, 112, 700, 56, { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 46, color: MX.inkSoft })}>Cold email, all at once.</div>
            <div style={abs(36, 176, 708, 3, { background: MX.ink, opacity: 0.7 })} />
            <PlaqueRow x={40} y={192} w={700} label="Sent to" value="everyone" read={reads[0] ?? 0} />
            <PlaqueRow x={40} y={252} w={700} label="When" value="in one day" read={reads[1] ?? 0} />
            <PlaqueRow
              x={40}
              y={312}
              w={700}
              label="From"
              accent={MX.spam}
              value={
                <>
                  {DOMAIN.main}
                  <Tag text="main domain" color={MX.spam} p={tag} size={30} />
                </>
              }
              read={reads[2] ?? 0}
            />
          </Plaque>
        </div>
        <Shade x={0} y={0} w={1060} h={470} a={(1 - on) * 0.4 + narrow * 0.12} />
      </Plinth>
    </div>
  );
};

const InvoiceCase: React.FC<{ f: number }> = ({ f }) => {
  const on = tween(f, RARE.spot, RARE.spot + 8, EASE.out);
  const stamps = RARE.stamps.map((t) => (f >= t ? snap(f, t) : 0));
  const pins: [number, number, number][] = [
    [26, 190, -6],
    [264, 150, 2],
    [502, 196, 7],
  ];
  return (
    <div style={abs(INV.x, INV.y, INV.w, INV.h)}>
      <GlassCase w={INV.w} h={INV.h} back="radial-gradient(ellipse 80% 70% at 40% 35%, #4A1C21 0%, #2B0F13 100%)" lit={0.42 + on * 0.58}>
        <Pool x={390} y={330} rx={430} ry={380} on={on} strength={0.3} />
        <div style={abs(60, 40, 660, 70, { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 54, color: "rgba(243,218,156,0.9)", textAlign: "center" })}>A rare find</div>
        {pins.map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)` }}>
            <Invoice w={250} stamp={stamps[i] ?? 0} seed={`inv${i}`} to={["Kestrel", "Linden", "Nora Lind"][i]} rot={-14 + i * 6} />
          </div>
        ))}
      </GlassCase>
    </div>
  );
};

const InvoicePlinth: React.FC<{ f: number }> = ({ f }) => {
  const on = tween(f, RARE.spot, RARE.spot + 8, EASE.out);
  const label = tween(f, RARE.label - 4, RARE.label + 12, EASE.inOut);
  return (
    <div style={abs(1180, 1300, 820, 470)}>
      <Plinth w={820} h={470} tone="dark">
        <div style={abs(60, 40, 700, 360)}>
          <Plaque w={700} h={360}>
            <div style={abs(-14, 22, 720 * label, 160, { background: "rgba(243,206,120,0.42)" })} />
            <div style={abs(34, 22, 640, 170, { fontFamily: FONT.display, fontWeight: 720, fontSize: 72, lineHeight: 1.02, letterSpacing: "-0.05em", color: MX.ink })}>
              The invoices
              <br />
              that followed
            </div>
            <div style={abs(36, 204, 640, 4, { background: MX.ink, opacity: 0.7 })} />
            <div style={abs(36, 226, 640, 120, { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 46, lineHeight: 1.1, color: MX.inkSoft })}>
              Same domain.
              <br />
              Same spam folder.
            </div>
          </Plaque>
        </div>
        <Shade x={0} y={0} w={820} h={470} a={(1 - on) * 0.45} />
      </Plinth>
    </div>
  );
};

const OldWing: React.FC<{ f: number }> = ({ f }) => {
  const on = tween(f, HOOK.on, HOOK.on + 8, EASE.out);
  const on2 = tween(f, RARE.spot, RARE.spot + 8, EASE.out);
  return (
    <>
      <DarkWall x0={-900} x1={2320} y0={-600} y1={1790} />
      <Floor x0={-900} x1={2320} y0={1790} y1={3000} tone="stone" />
      <Pool x={540} y={820} rx={760} ry={640} on={0.45 + on * 0.55} strength={0.2} />
      <Pool x={1590} y={860} rx={600} ry={560} on={0.3 + on2 * 0.7} strength={0.18} />
      <WallLettering x={86} y={388} small="The museum of" big="Cold Email" color="#EFE6D6" bigSize={170} smallSize={80} p={1 - tween(f, FOLDER.pan, FOLDER.pan + 30, EASE.inOut) * 0.97} />
      <Pool x={540} y={1840} rx={700} ry={120} on={0.4 + on * 0.6} strength={0.16} />
      <BlastPlinth f={f} />
      <BlastCase f={f} />
      <InvoicePlinth f={f} />
      <InvoiceCase f={f} />
      <Beam sx={-200} sy={-500} tx={600} ty={1310} tw={980} on={0.3 + on * 0.7} strength={0.12} spread={50} />
      <Beam sx={1240} sy={-500} tx={1610} ty={1310} tw={760} on={0.15 + on2 * 0.85} strength={0.13} spread={46} />
      <VelvetRope posts={[-80, 1160]} top={1700} base={2010} sag={60} />
    </>
  );
};

const Doorway: React.FC = () => (
  <>
    <div style={abs(2300, -600, 160, 3600, { background: "linear-gradient(90deg, #0D0B0A 0%, #3A342E 40%, #CFC9BF 70%, #ECE8E1 100%)" })} />
    <div style={abs(2440, -600, 40, 3600, { background: "linear-gradient(90deg, rgba(0,0,0,0.18), rgba(0,0,0,0))" })} />
  </>
);

const DomainPlinth: React.FC<{ f: number; i: number; name: string; tld: string }> = ({ f, i, name, tld }) => {
  const lit = tween(f, DOMAINS.lit[i]!, DOMAINS.lit[i]! + 10, EASE.out);
  const warm = tween(f, WARM.start + i * 3, WARM.end + i * 3, LIN);
  const filled = warm * WARM.days * 3;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const glow = Math.min(1, filled / 15);
  const bob = Math.sin(f * 0.05 + i) * 3;
  return (
    <>
      <div style={abs(PLINTHS[i]!, PL.y, PL.w, PL.h)}>
        <Plinth w={PL.w} h={PL.h} tone="white">
          <div style={abs(22, 34, 300, 130, { fontFamily: FONT.display, fontWeight: 740, fontSize: 54, lineHeight: 1.0, letterSpacing: "-0.045em", color: MX.ink })}>
            {name}
            <br />
            <span style={{ color: MX.brassDeep }}>{tld}</span>
          </div>
          <div style={abs(22, 166, 296, 3, { background: MX.ink, opacity: 0.6 })} />
          <div style={abs(22, 184, 296, 50, { fontFamily: FONT.display, fontWeight: 700, fontSize: 42, color: MX.ink, letterSpacing: "-0.02em" })}>Warm-up</div>
          {days.map((d, k) => (
            <div key={d} style={abs(22, 246 + k * 104, 296, 96, { display: "flex", alignItems: "center", borderTop: "2px solid rgba(0,0,0,0.08)" })}>
              <div style={{ width: 96, fontFamily: FONT.display, fontWeight: 600, fontSize: 42, color: filled > k * 3 ? MX.ink : MX.inkFaint }}>{d}</div>
              {[0, 1, 2].map((e) => {
                const on = Math.max(0, Math.min(1, filled - (k * 3 + e)));
                return (
                  <div key={e} style={{ marginRight: 12, transform: `scale(${0.9 + on * 0.1})` }}>
                    <Envelope w={54} paper={on > 0.5 ? "#F1C063" : "rgba(255,255,255,0)"} stroke={on > 0.5 ? "#7A5410" : "rgba(40,30,20,0.3)"} />
                  </div>
                );
              })}
            </div>
          ))}
          <Shade x={0} y={0} w={PL.w} h={PL.h} a={(1 - lit) * 0.14} />
        </Plinth>
      </div>
      <div style={abs(PLINTHS[i]! + 25, PL.y - 380, 290, 380)}>
        <GlassCase w={290} h={380} back="linear-gradient(180deg, rgba(255,255,255,0.4), rgba(236,232,225,0.5))" cap="#CFC9BF" lit={0.75 + lit * 0.25}>
          <Pool x={145} y={170} rx={200} ry={200} on={lit} strength={0.4} />
          <div style={abs(110, 270, 70, 110, { background: "linear-gradient(90deg, #F7F5F1, #D7D2C9)", boxShadow: "4px 0 8px rgba(0,0,0,0.12)" })} />
          <div style={{ position: "absolute", left: 20, top: 120 + bob, transform: `rotate(${-4 + i * 4}deg)` }}>
            <Envelope w={250} paper="#FBF8F1" glow={glow * lit} mark={MX.safe} />
          </div>
        </GlassCase>
      </div>
    </>
  );
};

const ModernWing: React.FC<{ f: number }> = ({ f }) => {
  const lits = DOMAINS.lit.map((t) => tween(f, t, t + 10, EASE.out));
  return (
    <>
      <WhiteWall x0={2440} x1={9600} y0={-600} y1={2050} />
      <Floor x0={2440} x1={9600} y0={2050} y1={3000} tone="oak" />
      <Track x0={2440} x1={9600} y={-60} heads={[2980, 3360, 3740, 4560, 5900, 7200]} />
      <WallLettering x={2940} y={296} p={tween(f, MODERN.pan + MODERN.dur - 12, MODERN.pan + MODERN.dur + 6, EASE.out)} small="The" big="Modern Wing" color={MX.ink} bigSize={150} smallSize={84} shadow="rgba(80,60,40,0.18)" />
      {PLINTHS.map((x, i) => (
        <Pool key={i} x={x + 170} y={760} rx={300} ry={420} on={lits[i] ?? 0} strength={0.38} blend="normal" />
      ))}
      <DomainPlinth f={f} i={0} name="trywillowrig" tld=".com" />
      <DomainPlinth f={f} i={1} name="getwillowrig" tld=".io" />
      <DomainPlinth f={f} i={2} name="willowrig" tld=".email" />
      <VelvetRope posts={[2800, 3410, 4020]} top={2090} base={2400} sag={46} />
    </>
  );
};

const MainVitrine: React.FC<{ f: number }> = ({ f }) => {
  const fall = tween(f, MAIN.dome, MAIN.land, EASE.in);
  const bounce = f >= MAIN.land ? Math.sin((f - MAIN.land) * 0.9) * Math.exp(-(f - MAIN.land) / 4) * 10 : 0;
  const dy = -(1 - fall) * 1150 - Math.abs(bounce);
  const tag = f >= MAIN.tag ? snap(f, MAIN.tag) : 0;
  const glint = tween(f, MAIN.land + 2, MAIN.land + 26, EASE.inOut);
  return (
    <>
      <Pool x={MAINX} y={820} rx={620} ry={620} on={1} strength={0.36} blend="normal" />
      <div style={abs(MAINX - 380, 1180, 760, 870)}>
        <Plinth w={760} h={870} tone="white">
          <div style={abs(50, 42, 660, 290)}>
            <Plaque w={660} h={290}>
              <div style={abs(32, 20, 600, 80, { fontFamily: FONT.display, fontWeight: 720, fontSize: 70, letterSpacing: "-0.05em", color: MX.ink })}>The main domain</div>
              <div style={abs(34, 108, 600, 60, { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 50, color: MX.inkSoft })}>Kept safe. Never cold.</div>
              <div style={abs(32, 186, 600, 70)}>
                <Tag text="Not for cold email" color={MX.safe} p={tag} size={44} />
              </div>
            </Plaque>
          </div>
        </Plinth>
      </div>
      <div style={abs(MAINX - 250, 1080, 500, 110)}>
        <Cushion w={500} h={110} />
      </div>
      <div style={abs(MAINX - 70, 960, 20, 130, { background: MX.brassDeep, transform: "rotate(14deg)" })} />
      <div style={abs(MAINX + 50, 960, 20, 130, { background: MX.brassDeep, transform: "rotate(-14deg)" })} />
      <div style={abs(MAINX - 200, 680, 400, 400)}>
        <BrassSeal d={400} top="Main domain" main={DOMAIN.main} />
      </div>
      <div style={abs(MAINX - 360, 420 + dy, 720, 780)}>
        <Cloche w={720} h={770} />
        <div style={abs(0, 0, 720, 780, { background: `linear-gradient(115deg, rgba(255,255,255,0) ${glint * 120 - 30}%, rgba(255,255,255,0.4) ${glint * 120 - 22}%, rgba(255,255,255,0) ${glint * 120 - 14}%)`, borderRadius: "360px 360px 0 0", opacity: glint < 1 ? 1 : 0 })} />
      </div>
    </>
  );
};

const FinalPiece: React.FC<{ f: number }> = ({ f }) => {
  const spot = tween(f, FINAL.spot, FINAL.spot + 8, EASE.out);
  const pull = tween(f, FINAL.reveal, FINAL.reveal + 18, EASE.inOut);
  const body = f >= FINAL.reveal + 12 ? settle(f, FINAL.reveal + 12) : 0;
  const sign = f >= FINAL.sign ? snap(f, FINAL.sign) : 0;
  const swing = f >= FINAL.sign ? Math.sin((f - FINAL.sign) * 0.18) * 6 * Math.exp(-(f - FINAL.sign) / 40) : 0;
  const clip = f >= FINAL.clip ? settle(f, FINAL.clip) : 0;
  return (
    <>
      <Pool x={FINALX} y={860} rx={700} ry={640} on={0.35 + spot * 0.65} strength={0.42} blend="normal" />
      <div style={abs(FINALX - 390, 1250, 780, 800)}>
        <Plinth w={780} h={800} tone="white">
          <div style={abs(80, 104, 620, 210)}>
            <Plaque w={620} h={210}>
              <div style={abs(30, 14, 560, 80, { fontFamily: FONT.display, fontWeight: 720, fontSize: 72, letterSpacing: "-0.05em", color: MX.ink })}>A reply</div>
              <div style={abs(32, 104, 560, 90, { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 46, lineHeight: 1.05, color: MX.inkSoft })}>On loan from the inbox.</div>
            </Plaque>
          </div>
        </Plinth>
      </div>
      <div style={abs(FINALX - 300, 1130, 26, 150, { background: MX.walnut, transform: "rotate(10deg)" })} />
      <div style={abs(FINALX + 280, 1130, 26, 150, { background: MX.walnut, transform: "rotate(-10deg)" })} />
      <div style={abs(FINALX - 460, 560, 920, 620)}>
        <ReplyFrame w={920} h={620} name="Priya Nair" initials="PN" org="Head of Sales, Kestrel" subject="Re: quick question about onboarding" body={["Yes! Send", "me a time."].join("\n")} p={body} />
        <div
          style={abs(-20, -30 - pull * 900, 960, 690, {
            background: `repeating-linear-gradient(90deg, ${MX.velvetDeep} 0px, ${MX.velvet} 50px, #A8283A 80px, ${MX.velvet} 110px, ${MX.velvetDeep} 160px)`,
            borderRadius: "30px 30px 10px 10px",
            boxShadow: "12px 20px 30px rgba(0,0,0,0.35)",
            transform: `rotate(${pull * 8}deg)`,
            transformOrigin: "100% 0",
            opacity: pull >= 1 ? 0 : 1,
          })}
        >
          <div style={abs(0, 600, 960, 90, { background: "linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.3))", borderRadius: "0 0 10px 10px" })} />
        </div>
      </div>
      <Beam sx={FINALX - 700} sy={-600} tx={FINALX} ty={1250} tw={900} on={0.3 + spot * 0.7} strength={0.07} spread={60} />
      <VelvetRope posts={[FINALX - 540, FINALX + 540]} top={1560} base={2080} sag={44} drop={[(1 - clip) * -40]} />
      <div style={abs(FINALX - 180, 1640, 360, 130)}>
        <HangSign w={360} h={130} text={["Please do", "not touch"]} swing={swing} p={sign} />
      </div>
    </>
  );
};

const DonorWall: React.FC<{ f: number }> = ({ f }) => {
  const logo = tween(f, BRAND.logo, BRAND.logo + 16, EASE.out);
  const rows = BRAND.rows.map((t) => (f >= t ? snap(f, t) : 0));
  return (
    <>
      <Pool x={BRANDX} y={800} rx={760} ry={700} on={1} strength={0.3} blend="normal" />
      <div style={abs(BRANDX - 460, 330, 920, 1180, { background: `linear-gradient(160deg, #26313F 0%, ${MX.slate} 60%, #141A22 100%)`, borderRadius: 8, boxShadow: "18px 26px 40px rgba(40,30,20,0.35), inset 0 0 0 6px rgba(201,161,90,0.55)" })}>
        <div style={abs(0, 64, 920, 70, { textAlign: "center", fontFamily: FONT.display, fontWeight: 640, fontSize: 64, letterSpacing: "-0.03em", color: MX.brassLit })}>The Modern Wing</div>
        <div style={abs(0, 140, 920, 70, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 64, color: "rgba(242,238,230,0.85)" })}>built by</div>
        <div style={abs(0, 240, 920, 150, { display: "flex", justifyContent: "center", opacity: logo, transform: `translateY(${(1 - logo) * 16}px)` })}>
          <BrandLogo width={640} variant="white" />
        </div>
        <div style={abs(80, 430, 760, 3, { background: "rgba(201,161,90,0.6)" })} />
        <div style={abs(60, 470, 800, 300)}>
          <StatusRow w={800} label="Sending domains" state="Healthy" p={rows[0] ?? 0} />
          <StatusRow w={800} label="Warm-up" state="On" p={rows[1] ?? 0} />
          <StatusRow w={800} label="Main domain" state="Safe" p={rows[2] ?? 0} />
        </div>
        <div style={abs(0, 900, 920, 200, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 46, color: "rgba(243,218,156,0.8)" })}>Open to every sender</div>
      </div>
      <div style={abs(BRANDX - 620, 1580, 1240, 70, { background: `linear-gradient(180deg, #7A5232, ${MX.walnut})`, borderRadius: 8, boxShadow: "14px 24px 30px rgba(40,30,20,0.35)" })} />
      <div style={abs(BRANDX - 620, 1646, 1240, 26, { background: MX.walnutDeep })} />
      {[-560, 500].map((x) => (
        <div key={x} style={abs(BRANDX + x, 1670, 60, 390, { background: `linear-gradient(90deg, #2A2520, #111)` })} />
      ))}
    </>
  );
};

const GiftShop: React.FC<{ f: number }> = ({ f }) => {
  const free = tween(f, SHOP.free, SHOP.free + 14, EASE.out);
  const url = tween(f, SHOP.url, SHOP.url + 16, EASE.out);
  const under = tween(f, SHOP.under, SHOP.under + 16, EASE.inOut);
  const pay = tween(f, SHOP.pay, SHOP.payEnd - 4, LIN);
  const hum = 0.96 + Math.sin(f * 0.08) * 0.02;
  const lit = (p: number) => ({ opacity: 0.14 + p * 0.86, textShadow: p > 0.5 ? `0 0 ${24 * p}px rgba(255,200,120,${0.45 * p})` : "none" });
  return (
    <>
      <div style={abs(SHOPX - 700, -600, 1500, 2650, { background: `linear-gradient(90deg, ${MX.walnutDeep} 0%, ${MX.walnut} 20%, #6B4A2E 60%, ${MX.walnutDeep} 100%)` })} />
      <div style={abs(SHOPX - 700, -600, 1500, 2650, { backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 118px, rgba(0,0,0,0.22) 118px, rgba(0,0,0,0.22) 122px)" })} />
      <Pool x={SHOPX} y={700} rx={800} ry={700} on={1} strength={0.25} />
      <div style={abs(SHOPX - 486, 284, 972, 916, { background: "#14100D", borderRadius: 14, boxShadow: "20px 30px 50px rgba(0,0,0,0.5)" })} />
      <div style={abs(SHOPX - 470, 300, 940, 884, { background: `radial-gradient(ellipse 80% 70% at 40% 35%, #FFFBF2 0%, #F6EBD6 60%, #E9D8B9 100%)`, borderRadius: 6, filter: `brightness(${hum})`, overflow: "hidden" })}>
        <div style={abs(0, 40, 940, 60, { display: "flex", alignItems: "center", justifyContent: "center", gap: 26 })}>
          <div style={{ width: 120, height: 3, background: MX.brassDeep }} />
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 46, letterSpacing: "0.18em", color: MX.brassDeep, textTransform: "uppercase" }}>Gift Shop</div>
          <div style={{ width: 120, height: 3, background: MX.brassDeep }} />
        </div>
        <div style={abs(0, 118, 940, 420, { textAlign: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 228, lineHeight: 0.88, letterSpacing: "-0.06em", color: MX.ink, ...lit(free) })}>
          Start
          <br />
          free
        </div>
        <div style={abs(0, 548, 940, 130, { textAlign: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 116, letterSpacing: "-0.05em", color: MX.spam, ...lit(url) })}>mailinfra.co</div>
        <div style={abs(470 - 330 * under, 684, 660 * under, 10, { background: MX.spam, borderRadius: 5 })} />
        <div style={abs(0, 712, 940, 160, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 76, lineHeight: 1.0, color: MX.ink })}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.14 }}>
            You only pay once
            <br />
            it&apos;s working.
          </div>
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(-10% ${(1 - pay) * 100}% -10% 0)` }}>
            You only pay once
            <br />
            it&apos;s working.
          </div>
        </div>
      </div>
      <div style={abs(SHOPX - 620, 1270, 1240, 780, { background: "linear-gradient(180deg, #2A1B10, #1A100A)" })} />
      <div style={abs(SHOPX - 640, 1560, 1280, 30, { background: `linear-gradient(180deg, #8A6040, ${MX.walnut})`, boxShadow: "0 14px 18px rgba(0,0,0,0.4)" })} />
      <div style={abs(SHOPX - 640, 1800, 1280, 30, { background: `linear-gradient(180deg, #8A6040, ${MX.walnut})`, boxShadow: "0 14px 18px rgba(0,0,0,0.4)" })} />
      <Pool x={SHOPX} y={1400} rx={760} ry={300} on={1} strength={0.22} />
      <div style={abs(SHOPX - 560, 1312, 220, 300)}>
        <Tote w={220} color={MX.spam} />
      </div>
      <div style={abs(SHOPX - 300, 1312, 220, 300)}>
        <Tote w={220} color={MX.slate} ink={MX.brassLit} />
      </div>
      <div style={abs(SHOPX - 40, 1360, 200, 200, { background: "#FFFFFF", transform: "rotate(-4deg)", boxShadow: "6px 10px 14px rgba(0,0,0,0.35)", padding: 14, boxSizing: "border-box" })}>
        <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg, ${MX.brassLit}, ${MX.brass})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Envelope w={110} paper="#FFFFFF" mark={MX.safe} />
        </div>
      </div>
      <div style={abs(SHOPX + 200, 1312, 220, 300)}>
        <Tote w={220} color={MX.safe} />
      </div>
      <div style={abs(SHOPX + 440, 1312, 220, 300)}>
        <Tote w={220} color={MX.brass} ink={MX.walnutDeep} />
      </div>
      {[-560, -380, -200, -20, 160, 340].map((x, i) => (
        <div key={x} style={abs(SHOPX + x, 1660, 170, 180)}>
          <Mug w={130} color={[MX.card, MX.spam, MX.slate, MX.card, MX.safe, MX.brass][i]!} />
        </div>
      ))}
    </>
  );
};

export const MuseumPiece: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: MX.wallDeep }} />;

  const cam = camera(f);
  const shake = shakeAt(f, MAIN.land, 7, 12);
  const toShop = tween(f, SHOP.pan + 8, SHOP.pan + 30, EASE.inOut);
  return (
    <AbsoluteFill style={{ background: MX.wallDeep }}>
      <World cam={cam} shake={shake}>
        <ModernWing f={f} />
        <MainVitrine f={f} />
        <FinalPiece f={f} />
        <DonorWall f={f} />
        <GiftShop f={f} />
        <OldWing f={f} />
        <Doorway />
      </World>
      <Vignette strength={0.3} color="12,9,6" />
      {f >= BRAND.logo ? (
        <>
          <div style={{ opacity: 1 - toShop }}>
            <Wordmark f={f} at={BRAND.logo} x={70} y={150} width={210} variant="color" />
          </div>
          <div style={{ opacity: toShop }}>
            <Wordmark f={f} at={BRAND.logo} x={70} y={150} width={210} variant="white" />
          </div>
        </>
      ) : null}
      <GuideCaptions f={f} lines={GUIDE} y={f < RARE.pan ? 1226 - 280 * tween(f, FOLDER.pan, FOLDER.pan + 40, EASE.inOut) : 1226} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
