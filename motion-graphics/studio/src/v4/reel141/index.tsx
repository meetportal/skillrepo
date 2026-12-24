import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  type BoxLook,
  BrandLogo,
  Burst,
  type Cam,
  Carton,
  CartonFront,
  DomainRow,
  DOMAIN,
  DotGrid,
  EffectRow,
  FactRow,
  type FrontLook,
  LabelCaptions,
  LabelSheet,
  LabelText,
  LabelTitle,
  Marker,
  NL,
  NoticeBox,
  Pill,
  ReplySlip,
  Ribbon,
  rig,
  Rule,
  Scissors,
  ShelfBox,
  ShelfStrip,
  Stamp,
  Talker,
  Wall,
  WarmBar,
  World,
  Bowl,
} from "../kits/nutrition-label-pro";
import { EASE, FONT, Grain, snap, tween, Vignette } from "../kits/premium";
import { CAPTIONS, EFFECT, FIX, HOOK, INGR, MAKER, OFFER, SERVE, SWAP, TURN, WARN } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const BW = 820;
const BD = 600;
const BH = 1400;
const SHELF = 1600;
const TOP = SHELF - BH;
const AX = 540;
const BX = 2040;
const IN = 31;
const IW = BD - IN * 2;
const iy = (y: number) => TOP + IN + y;

const LOOKS: BoxLook[] = [
  { bg: "#2D6CB5", band: "#F2D24B", ink: "#FFFFFF", title: "Oat Rings", art: "rings" },
  { bg: "#E0662F", band: "#FFE3A6", ink: "#FFFFFF", title: "Honey Puffs", art: "puffs" },
  { bg: "#6E4329", band: "#E9B76A", ink: "#FFF3DC", title: "Bran Flakes", art: "flakes" },
  { bg: "#5B3E9C", band: "#F6C6E0", ink: "#FFFFFF", title: "Corn Stars", art: "stars" },
  { bg: "#C93A4A", band: "#FFD7D0", ink: "#FFFFFF", title: "Berry Bites", art: "puffs" },
];

const LOOK_A: FrontLook = { bg: "#F4BF2A", glow: "#FFE88E", band: NL.red, bandInk: "#FFFFFF", title: "#FFFFFF", outline: NL.navy, tone: "warm" };
const LOOK_B: FrontLook = { bg: "#1F7A4D", glow: "#47A873", band: NL.cream, bandInk: NL.greenDeep, title: "#FFFFFF", outline: "#0E4429", tone: "fresh" };

const camera = (f: number): Cam => {
  const hold = (a: number, b: number, z: number) => ({ at: a, dur: Math.max(1, b - a), ease: LIN, cam: { zoom: z } });
  return rig(f, { x: 565, y: 770, zoom: 1.08 }, [
    hold(0, HOOK.push, 1.1),
    { at: HOOK.push, dur: 42, cam: { x: AX, y: 900, zoom: 1.2 } },
    hold(HOOK.push + 42, TURN.at, 1.23),
    { at: TURN.at, dur: TURN.dur + 6, cam: { y: 860, zoom: 1.5 } },
    { at: INGR.from - 6, dur: 40, cam: { y: 840, zoom: 1.8 } },
    hold(INGR.from + 34, WARN.pan, 1.83),
    { at: WARN.pan, dur: 40, cam: { y: 1400, zoom: 1.85 } },
    hold(WARN.pan + 40, SWAP.pan, 1.88),
    { at: SWAP.pan, dur: SWAP.dur, cam: { x: BX, y: 900, zoom: 1.12 } },
    hold(SWAP.pan + SWAP.dur, SWAP.turn, 1.14),
    { at: SWAP.turn, dur: SWAP.turnDur + 6, cam: { y: 710, zoom: 1.8 } },
    hold(SWAP.turn + SWAP.turnDur + 6, SERVE.pan, 1.82),
    { at: SERVE.pan, dur: 34, cam: { y: 1000, zoom: 1.8 } },
    hold(SERVE.pan + 34, EFFECT.pan, 1.82),
    { at: EFFECT.pan, dur: 34, cam: { y: 1464, zoom: 1.8 } },
    hold(EFFECT.pan + 34, MAKER.pan, 1.82),
    { at: MAKER.pan, dur: OFFER.dur + 6, cam: { y: 830, zoom: 1.22 } },
    { at: OFFER.free - 16, dur: 50, cam: { y: 1030, zoom: 1.22 } },
    hold(OFFER.free + 34, 1365, 1.25),
  ]);
};

const angleA = (f: number) => {
  const front = tween(f, HOOK.push, HOOK.push + 36, EASE.inOut);
  const side = tween(f, TURN.at, TURN.at + TURN.dur, EASE.inOut);
  return lerp(lerp(-32, 0, front), -90, side);
};

const angleB = (f: number) => {
  const side = tween(f, SWAP.turn, SWAP.turn + SWAP.turnDur, EASE.inOut);
  const back = tween(f, MAKER.pan, MAKER.pan + OFFER.dur, EASE.inOut);
  return lerp(lerp(-28, -90, side), -180, back);
};

const shakeAt = (f: number, t: number, amp: number, len = 16) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

const frontA = (f: number) => {
  const healthy = f >= HOOK.healthy ? snap(f, HOOK.healthy) : 0;
  const subject = f >= HOOK.subject ? snap(f, HOOK.subject) : 0;
  const copy = f >= HOOK.copy ? snap(f, HOOK.copy) : 0;
  return (
    <CartonFront w={BW} h={BH} look={LOOK_A} top="by willowrig.co" title={["Cold", "Email"]} ribbon={<Ribbon text="Original blast" bg={NL.red} size={56} />} f={f} foot="Sent all at once">
      <div style={abs(490, 470, 320, 320)}>
        <Burst lines={["Looks", "healthy"]} bg={NL.green} r={150} size={54} p={healthy} />
      </div>
      <div style={abs(36, 720, 600, 110)}>
        <Ribbon text="Good subject" bg={NL.navy} size={52} rot={-2} p={subject} />
      </div>
      <div style={abs(36, 840, 600, 110)}>
        <Ribbon text="Short copy" bg={NL.navy} size={52} rot={2} p={copy} />
      </div>
    </CartonFront>
  );
};

const sideA = (f: number) => {
  const ingHi = tween(f, INGR.look, INGR.look + 16, EASE.inOut);
  const fromHi = tween(f, INGR.from + 14, INGR.from + 28, EASE.inOut);
  const main = f >= INGR.main ? snap(f, INGR.main) : 0;
  const toHi = tween(f, INGR.to + 26, INGR.to + 42, EASE.inOut);
  const listN = Math.round(tween(f, INGR.list, INGR.listEnd, LIN) * 51);
  const todayHi = tween(f, INGR.today, INGR.today + 14, EASE.inOut);
  const stamp = f >= WARN.stamp ? snap(f, WARN.stamp) : 0;
  const head = tween(f, WARN.head - 6, WARN.head + 6);
  const also = tween(f, WARN.also, WARN.also + 10);
  const bars = WARN.bars.map((t) => tween(f, t, t + 24, EASE.inOut));
  return (
    <LabelSheet w={BD} h={BH} bg={LOOK_A.bg}>
      <LabelTitle y={14} w={IW} text="Nutrition Facts" />
      <Rule y={92} w={IW} t={14} />
      <LabelText y={114} w={IW} size={30}>
        <b>Serving</b> one cold email
      </LabelText>
      <Rule y={162} w={IW} />
      <FactRow y={170} w={IW} name="Subject line" level={0.9} word="good" />
      <FactRow y={230} w={IW} name="Copy length" level={0.32} word="short" />
      <FactRow y={290} w={IW} name="Tone" level={0.78} word="warm" />
      <Rule y={362} w={IW} t={12} />
      <LabelTitle y={384} w={IW} text={<Marker p={ingHi}>Ingredients</Marker>} size={50} />
      <LabelText y={452} w={IW} size={34} weight={600}>
        <b>Sent from</b> <Marker p={fromHi}>{DOMAIN.main}</Marker>
      </LabelText>
      <div style={abs(196, 504, 330, 60, { display: "flex" })}>
        <Pill text="your main domain" color={NL.red} p={main} size={28} />
      </div>
      <LabelText y={570} w={IW} size={34} weight={600}>
        <b>Sent to</b> <Marker p={toHi} color="rgba(230,70,50,0.32)">the whole list</Marker>
      </LabelText>
      <DotGrid x={12} y={622} cols={17} rows={3} gap={30} r={9} filled={listN} color={NL.red} />
      <LabelText y={718} w={IW} size={34} weight={600}>
        <b>When</b> <Marker p={todayHi} color="rgba(230,70,50,0.32)">today, all at once</Marker>
      </LabelText>
      <NoticeBox y={790} w={IW - 36} h={548} head="WARNING" color={NL.ink} p={head}>
        <div style={abs(18, 10, 460, 44, { fontFamily: FONT.ui, fontWeight: 800, fontSize: 36, color: NL.ink, letterSpacing: "-0.015em" })}>May cause</div>
        <div style={abs(200, 44, 270, 0, { borderTop: `4px dotted ${NL.inkFaint}` })} />
        <div style={abs(40, 58, 440, 160, { display: "flex", alignItems: "center", justifyContent: "center" })}>
          <Stamp lines={["spam"]} p={stamp} w={360} size={108} rot={-4} />
        </div>
        <div style={abs(0, 222, 480, 50, { fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, color: also > 0.5 ? NL.ink : NL.inkFaint, paddingLeft: 18 })}>Also affects:</div>
        <EffectRow y={264} w={IW - 36} icon="invoice" name="Invoices" p={bars[0] ?? 0} />
        <EffectRow y={324} w={IW - 36} icon="contract" name="Contracts" p={bars[1] ?? 0} />
        <EffectRow y={384} w={IW - 36} icon="hiring" name="Hiring" p={bars[2] ?? 0} />
      </NoticeBox>
    </LabelSheet>
  );
};

const frontB = (f: number) => (
  <CartonFront w={BW} h={BH} look={LOOK_B} top="by willowrig.co" title={["Cold", "Email"]} ribbon={<Ribbon text="Better recipe" bg={NL.yellow} color={NL.navy} size={58} serif />} f={f} foot="Sent slowly">
    <div style={abs(500, 480, 320, 320)}>
      <Burst lines={["Slow", "warmed"]} bg={NL.yellow} color={NL.navy} r={146} size={52} p={1} rot={8} />
    </div>
  </CartonFront>
);

const sideB = (f: number) => {
  const doms = FIX.domains.map((t) => (f >= t ? snap(f, t) : 0));
  const warm = tween(f, FIX.warm, FIX.warmEnd, EASE.inOut);
  const warmHi = tween(f, FIX.warm + 6, FIX.warm + 22, EASE.inOut);
  const dots = Math.round(tween(f, SERVE.dots, SERVE.dotsEnd, EASE.inOut) * 3);
  const serveHi = tween(f, SERVE.dots - 4, SERVE.dots + 14, EASE.inOut);
  const strike = tween(f, SERVE.strike, SERVE.strike + 12, EASE.inOut);
  const not = f >= SERVE.not ? snap(f, SERVE.not) : 0;
  const head = tween(f, EFFECT.head - 4, EFFECT.head + 8);
  const word = f >= EFFECT.word ? snap(f, EFFECT.word) : 0;
  const slips = EFFECT.slips.map((t) => (f >= t ? snap(f, t) : 0));
  const slip = (i: number, x: number, y: number, rot: number, node: ReactNode) => {
    const p = slips[i] ?? 0;
    if (p <= 0) return null;
    return <div style={{ position: "absolute", left: x + (1 - p) * 340, top: y + (1 - p) * 60, transform: `rotate(${rot + (1 - p) * 10}deg)`, opacity: Math.min(1, p * 3) }}>{node}</div>;
  };
  return (
    <LabelSheet w={BD} h={BH} bg={LOOK_B.bg}>
      <LabelTitle y={14} w={IW} text="Nutrition Facts" />
      <Rule y={92} w={IW} t={14} />
      <LabelTitle y={110} w={IW} text="Ingredients" size={50} />
      <LabelText y={172} w={IW} size={32} weight={800}>
        Sent from
      </LabelText>
      <DomainRow y={218} w={IW} domain={DOMAIN.try} p={doms[0] ?? 0} />
      <DomainRow y={282} w={IW} domain={DOMAIN.get} p={doms[1] ?? 0} />
      <DomainRow y={346} w={IW} domain={DOMAIN.email} p={doms[2] ?? 0} />
      <LabelText y={424} w={IW} size={34} weight={600}>
        <b>Warm-up</b> <Marker p={warmHi} color="rgba(30,140,85,0.28)">slowly</Marker>
      </LabelText>
      <WarmBar x={18} y={476} w={IW - 36} days={["Mon", "Tue", "Wed", "Thu", "Fri"]} p={warm} />
      <Rule y={594} w={IW} t={12} />
      <LabelText y={614} w={IW} size={34} weight={600}>
        <b>Serving</b> <Marker p={serveHi} color="rgba(30,140,85,0.28)">a few emails a day</Marker>
      </LabelText>
      <DotGrid x={10} y={664} cols={10} rows={1} gap={51} r={13} filled={dots} color={NL.green} envelope />
      <div style={abs(18, 732, IW - 36, 110, { fontFamily: FONT.ui, fontWeight: 600, fontSize: 34, color: NL.ink, letterSpacing: "-0.01em" })}>
        <div>
          <b>Main domain</b>{" "}
          <span style={{ position: "relative", color: NL.inkSoft }}>
            {DOMAIN.main}
            <span style={{ position: "absolute", left: -4, top: "52%", height: 5, width: `${strike * 104}%`, background: NL.ink, borderRadius: 3 }} />
          </span>
        </div>
        <div style={{ marginTop: 6 }}>
          <Pill text="not included" color={NL.green} p={not} size={30} />
        </div>
      </div>
      <Rule y={850} w={IW} t={4} />
      <NoticeBox y={866} w={IW - 36} h={464} head="SIDE EFFECTS" color={head > 0.5 ? NL.green : NL.inkSoft}>
        <div style={abs(18, 8, 460, 44, { fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, color: NL.ink, letterSpacing: "-0.015em" })}>Most common</div>
        <div style={abs(250, 40, 220, 0, { borderTop: `4px dotted ${NL.inkFaint}` })} />
        <div style={abs(14, 34, 480, 120, { fontFamily: FONT.display, fontWeight: 860, fontSize: 104, letterSpacing: "-0.055em", color: NL.green, transform: `scale(${0.7 + 0.3 * Math.min(1.05, word)})`, transformOrigin: "0 60%", opacity: Math.min(1, word * 3) })}>Replies.</div>
        {slip(1, 44, 168, 4, <ReplySlip name="Daniel Okafor" initials="DO" subject="Re: onboarding" body="Love this. Send more?" w={420} tint={NL.navy} />)}
        {slip(2, 24, 186, -2, <ReplySlip name="Maya Chen" initials="MC" subject="Re: onboarding" body="Yes, let's chat." w={440} tint={NL.yellowDeep} />)}
        {slip(0, 6, 150, -1.5, <ReplySlip name="Priya Nair" initials="PN" subject="Re: onboarding" body="Good timing. Can we talk Friday?" w={480} />)}
      </NoticeBox>
    </LabelSheet>
  );
};

const Printed: React.FC<{ y: number; h: number; p: number; style: React.CSSProperties; color: string; children: ReactNode }> = ({ y, h, p, style, color, children }) => (
  <>
    <div style={abs(0, y, BW, h, { ...style, color: "rgba(255,255,255,0.09)" })}>{children}</div>
    <div style={abs(0, y, BW, h, { ...style, color, clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)` })}>{children}</div>
  </>
);

const backB = (f: number) => {
  const logo = tween(f, MAKER.logo, MAKER.logo + 14, EASE.inOut);
  const line = tween(f, MAKER.line, MAKER.line + 30, LIN);
  const pills = MAKER.pills.map((t) => (f >= t ? snap(f, t) : 0));
  const free = tween(f, OFFER.free, OFFER.free + 16, EASE.inOut);
  const url = tween(f, OFFER.url, OFFER.url + 20, EASE.inOut);
  const under = tween(f, OFFER.under, OFFER.under + 16, EASE.inOut);
  const pay = tween(f, OFFER.pay, OFFER.payEnd - 6, LIN);
  const big = { textAlign: "center" as const, fontFamily: FONT.display, fontWeight: 880, letterSpacing: "-0.06em" };
  return (
    <div style={abs(0, 0, BW, BH, { background: NL.greenDeep })}>
      <div style={abs(0, 0, BW, BH, { background: "radial-gradient(circle 760px at 30% 30%, rgba(90,190,130,0.45) 0%, rgba(0,0,0,0) 70%)" })} />
      <div style={abs(34, 34, BW - 68, BH - 68, { border: "6px dashed rgba(255,246,226,0.75)", borderRadius: 30 })} />
      <div style={abs(52, 4, 70, 70, { transform: "rotate(-90deg)" })}>
        <Scissors s={62} color={NL.cream} />
      </div>
      <div style={abs(0, 84, BW, 90, { display: "flex", justifyContent: "center", opacity: logo, transform: `translateY(${(1 - logo) * 14}px)` })}>
        <BrandLogo width={390} variant="white" />
      </div>
      <Printed y={186} h={56} p={line} color={NL.cream} style={{ textAlign: "center", fontFamily: FONT.display, fontWeight: 640, fontSize: 46, letterSpacing: "-0.03em", lineHeight: "56px" }}>
        Mailinfra makes the good stuff.
      </Printed>
      <div style={abs(0, 262, BW, 60, { display: "flex", justifyContent: "center", gap: 16 })}>
        <Pill text="Domains healthy" color={NL.green} p={pills[0] ?? 0} size={30} />
        <Pill text="Warm-up on" color={NL.green} p={pills[1] ?? 0} size={30} />
        <Pill text="Main safe" color={NL.green} p={pills[2] ?? 0} size={30} />
      </div>
      <div style={abs(80, 352, BW - 160, 4, { background: "rgba(255,246,226,0.4)" })} />
      <Printed y={346} h={400} p={free} color={NL.cream} style={{ ...big, fontSize: 228, lineHeight: "196px", paddingTop: 8 }}>
        Start
        <br />
        free
      </Printed>
      <Printed y={762} h={130} p={url} color={NL.yellow} style={{ ...big, fontWeight: 820, fontSize: 116, lineHeight: "130px", letterSpacing: "-0.05em" }}>
        mailinfra.co
      </Printed>
      <div style={abs(130, 898, 560 * under, 12, { background: NL.yellow, borderRadius: 6 })} />
      <Printed y={924} h={190} p={pay} color={NL.cream} style={{ textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 84, lineHeight: "90px" }}>
        You only pay once
        <br />
        it&apos;s working.
      </Printed>
      <div style={abs(110, 1150, 600, 450)}>
        <Bowl w={600} tone="fresh" f={f} />
      </div>
    </div>
  );
};

const LABEL_AT = [-660, -300, 236, 596, 1070, 1790, 2150, 2700, 3060];
const UPPER = [-1500, -940, -380, 180, 740, 1300, 1860, 2420, 2980, 3540];
const LOWER: [number, number][] = [[-1340, 520], [-780, 520], [-220, 500], [300, 520], [860, 380], [1250, 520], [1790, 520], [2350, 520], [2910, 520]];
const LOWER_LOOKS: BoxLook[] = [
  { bg: "#3A7D44", band: "#F5E6A8", ink: "#FFFFFF", title: "Muesli", art: "flakes" },
  { bg: "#2D6CB5", band: "#F2D24B", ink: "#FFFFFF", title: "Rings", art: "rings" },
  { bg: "#E0662F", band: "#FFE3A6", ink: "#FFFFFF", title: "Puffs", art: "puffs" },
  { bg: "#5B3E9C", band: "#F6C6E0", ink: "#FFFFFF", title: "Stars", art: "stars" },
  { bg: "#6E4329", band: "#E9B76A", ink: "#FFF3DC", title: "Bran", art: "flakes" },
];

const Store: React.FC<{ f: number }> = () => (
  <>
    <Wall x0={-2000} x1={4200} y0={-900} y1={SHELF + 40} />
    {UPPER.map((x, i) => (
      <ShelfBox key={`u${i}`} x={x} bottom={30} w={500} h={820} look={LOOKS[(i + 2) % LOOKS.length]!} side={x + 250 < 1300 ? "right" : "left"} dim={0.22} />
    ))}
    <ShelfStrip x0={-2000} x1={4200} y={20} h={140} words={["Oat Rings", "Granola", "Corn Stars", "Muesli", "Bran Flakes"]} at={LABEL_AT} />
    <ShelfBox x={-420} bottom={SHELF - 6} w={520} h={1180} look={LOOKS[0]!} dim={0.3} />
    <ShelfBox x={960} bottom={SHELF - 6} w={520} h={1120} look={LOOKS[1]!} side="left" dim={0.3} titled={false} />
    <ShelfBox x={1240} bottom={SHELF - 6} w={420} h={1060} look={LOOKS[3]!} dim={0.34} />
    <ShelfBox x={2460} bottom={SHELF - 6} w={540} h={1160} look={LOOKS[2]!} side="left" dim={0.3} />
    <ShelfBox x={-980} bottom={SHELF - 6} w={520} h={1100} look={LOOKS[4]!} dim={0.3} />
    <ShelfBox x={2960} bottom={SHELF - 6} w={520} h={1120} look={LOOKS[0]!} side="left" dim={0.3} />
    <div style={abs(-2000, SHELF - 10, 6200, 16, { background: "#9AA4AA" })} />
  </>
);

const Front: React.FC<{ f: number }> = () => (
  <>
    <div style={abs(-2000, SHELF + 130, 6200, 1400, { background: "#B9C1C6" })} />
    {LOWER.map(([x, w], i) => (
      <ShelfBox key={`l${i}`} x={x} bottom={SHELF + 1060} w={w} h={880} look={LOWER_LOOKS[i % LOWER_LOOKS.length]!} side={x + w / 2 < 1300 ? "right" : "left"} dim={0.1} titleY={40} titleSize={80} bandH={22} />
    ))}
    <div style={abs(-2000, SHELF + 128, 6200, 120, { background: "linear-gradient(180deg, rgba(20,24,30,0.4), rgba(20,24,30,0))" })} />
    <ShelfStrip x0={-2000} x1={4200} y={SHELF} h={130} words={["Muesli", "Granola", "Cold Email", "Oat Rings", "Honey Puffs", "Berry Bites", "Cold Email", "Corn Stars", "Bran Flakes"]} at={LABEL_AT} tag={[{ x: 420, text: "Read me", color: NL.red }, { x: 1920, text: "New", color: NL.green }]} />
  </>
);

export const ReadTheLabel: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: NL.wall }} />;

  const cam = camera(f);
  const shake = shakeAt(f, WARN.stamp + 2, 10, 16);
  const talkerOut = tween(f, HOOK.push, HOOK.push + 26, EASE.in);
  const swing = Math.sin(f * 0.09) * 1.6 + 2;

  return (
    <AbsoluteFill style={{ background: NL.wall }}>
      <World cam={cam} shake={shake}>
        <Store f={f} />
        <Carton x={AX} bottom={SHELF} w={BW} d={BD} h={BH} angle={angleA(f)} color={LOOK_A.bg} front={frontA(f)} side={sideA(f)} />
        <Carton x={BX} bottom={SHELF} w={BW} d={BD} h={BH} angle={angleB(f)} color={LOOK_B.bg} front={frontB(f)} side={sideB(f)} back={backB(f)} />
        <Front f={f} />
        {talkerOut < 1 ? <Talker x={482 + talkerOut * 120} y={150 - talkerOut * 900} w={560} size={106} lines={["Always", "read the", "label."]} swing={swing} /> : null}
      </World>
      <Vignette strength={0.26} color="10,14,22" />
      <LabelCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
