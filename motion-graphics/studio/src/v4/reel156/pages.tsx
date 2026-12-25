import React from "react";
import {
  Balloon,
  Bars,
  box,
  burstPath,
  Caption,
  CB,
  clamp01,
  Dome,
  ell,
  Envelope,
  Gauge,
  Hero,
  jit,
  lerp,
  LogoImage,
  OldPhone,
  PagePaper,
  Panel,
  poly,
  prog,
  type Pt,
  Recruit,
  type Rect,
  rr,
  S,
  Sfx,
  smooth,
  SpamStamp,
  SpeedLines,
  StreakLines,
  Sunburst,
  T,
  Tower,
} from "../kits/comic-book-pro";
import { EASE } from "../kits/premium";
import { AD, BASE, CONT, COVER, DOMAINS, FINAL, HOME, INVOICES, JAIL, LAUNCH, SPAM, TRAIN, TWIST } from "./timing";

export const P1A: Rect = { x: 30, y: 30, w: 470, h: 835 };
export const P1B: Rect = { x: 522, y: 30, w: 448, h: 835 };
export const P1C: Rect = { x: 30, y: 887, w: 450, h: 623 };
export const P1D: Rect = { x: 502, y: 887, w: 468, h: 623 };
export const P2A: Rect = { x: 30, y: 30, w: 560, h: 1480 };
export const P2B: Rect = { x: 612, y: 30, w: 358, h: 790 };
export const P2C: Rect = { x: 612, y: 842, w: 358, h: 668 };
export const P3: Rect = { x: 30, y: 30, w: 940, h: 1480 };
export const HANGAR_Y = [650, 925, 1200];

const Stars: React.FC<{ w: number; h: number; n: number; seed: string }> = ({ w, h, n, seed }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = 20 + ((i * 97.3 + jit(`${seed}x${i}`, 30) + 600) % (w - 40));
      const y = 20 + ((i * 53.1 + jit(`${seed}y${i}`, 20) + 400) % (h - 40));
      const r = 5 + (i % 3) * 3;
      return <S key={i} d={`M${x - r} ${y} L${x + r} ${y} M${x} ${y - r} L${x} ${y + r}`} w={3} ink="#F8EFCF" />;
    })}
  </>
);

const Skyline: React.FC<{ y: number; w: number; h: number; seed: string; fill: string; dots: string; lit?: boolean }> = ({ y, w, h, seed, fill, dots, lit = true }) => {
  const blocks: React.ReactNode[] = [];
  let x = -20;
  let i = 0;
  while (x < w + 20) {
    const bw = 90 + jit(`${seed}w${i}`, 30) + 30;
    const bh = h * (0.45 + Math.abs(jit(`${seed}h${i}`, 0.5)));
    blocks.push(<S key={`b${i}`} d={box(x, y + h - bh, bw, bh + 40)} fill={fill} dots={dots} w={5} />);
    if (lit) {
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 3; c++) {
          if (Math.abs(jit(`${seed}l${i}${r}${c}`, 1)) > 0.45) continue;
          const wy = y + h - bh + 24 + r * 44;
          if (wy > y + h) continue;
          blocks.push(<S key={`w${i}-${r}-${c}`} d={box(x + 16 + c * ((bw - 32) / 3), wy, 18, 24)} fill={CB.yellow} w={0} />);
        }
      }
    }
    x += bw + 6;
    i++;
  }
  return <>{blocks}</>;
};

export const Cover: React.FC<{ f: number }> = ({ f }) => {
  const fist = f >= COVER.ready;
  const raise = prog(f, COVER.ready, COVER.ready + 8);
  const heroY = 980 - raise * 18;
  return (
    <PagePaper>
      <Sunburst cx={500} cy={940} r={900} n={24} a={CB.yellow} b="#F3A63C" dotsA="dot-yellow" dotsB="dot-orange" rot={f / 400} />
      <Skyline y={1150} w={1000} h={390} seed="cov1" fill={CB.cyan} dots="dot-cyan" />
      <Skyline y={1290} w={1000} h={250} seed="cov2" fill={CB.blue} dots="dot-blue" lit={false} />
      <Hero f={f} x={500} y={heroY} s={1.6} pose={fist ? "fist" : "hips"} emblem look={f >= COVER.kind && f < COVER.ready ? [-0.8, -0.6] : [0, 0]} />
      {fist ? <SpeedLines cx={842} cy={heroY - 360} r0={70} r1={150} n={14} seed="fistl" width={5} op={raise} /> : null}
      <S d={rr(30, 30, 196, 206, 10)} fill={CB.white} w={7} />
      <T x={128} y={98} size={58} anchor="middle" sfx>
        ISSUE
      </T>
      <T x={128} y={206} size={110} anchor="middle" sfx fill={CB.red} outline={3.5}>
        ONE
      </T>
      <Sfx f={f} at={-60} text="MAILINFRA" x={610} y={176} size={166} rot={-3} skew={-8} fill={CB.yellow} shadow={CB.red} shake={0} />
      <S d={rr(560, 200, 390, 72, 8)} fill={CB.ink} w={4} />
      <T x={755} y={256} size={62} anchor="middle" sfx fill={CB.white} spacing={0.24}>
        COMICS
      </T>
      <g transform="rotate(7 812 432)">
        <S d={burstPath(812, 432, 118, 168, 12, "teaser")} fill={CB.red} dots="dot-redDeep" w={6} />
        <T x={812} y={398} size={42} anchor="middle" sfx fill={CB.yellow} outline={2}>
          THE DAY THE
        </T>
        <T x={812} y={442} size={42} anchor="middle" sfx fill={CB.yellow} outline={2}>
          INVOICES
        </T>
        <T x={812} y={486} size={42} anchor="middle" sfx fill={CB.yellow} outline={2}>
          VANISHED!
        </T>
      </g>
      <Caption f={f} at={COVER.our} x={36} y={574} lines={["Our hero is", "a cold email."]} size={44} rot={-2} seed="c-our" />
      <Caption f={f} at={COVER.great} x={258} y={1168} lines={["Great subject line!"]} size={44} rot={1.5} seed="c-great" />
      <Balloon f={f} at={COVER.kind - 2} cx={296} cy={440} rx={232} ry={128} tail={[455, 830]} lines={["Hi Priya! Loved", "your talk on", "onboarding."]} size={42} spread={0.16} />
      <Caption f={f} at={COVER.kind} x={34} y={282} lines={["Kind words."]} size={42} rot={-3} seed="c-kind" />
      {f >= COVER.ready ? (
        <g transform={`translate(500 1446) scale(${0.6 + 0.4 * clamp01((f - COVER.ready) / 6) + Math.sin(clamp01((f - COVER.ready) / 10) * Math.PI) * 0.06}) translate(-500 -1446)`}>
          <S d={poly([[40, 1392], [960, 1380], [990, 1446], [960, 1512], [40, 1500], [10, 1446]])} fill={CB.red} dots="dot-redDeep" w={7} />
          <T x={500} y={1476} size={84} anchor="middle" sfx fill={CB.yellow} outline={3}>
            READY TO SAVE THE DAY!
          </T>
        </g>
      ) : null}
      <Sfx f={f} at={COVER.save} text="TING!" x={700} y={672} size={82} rot={-12} fill={CB.white} shadow={CB.blue} />
    </PagePaper>
  );
};

const Office: React.FC<{ f: number }> = ({ f }) => {
  const wave = Math.sin(f / 7) * 8;
  return (
    <>
      <S d={box(0, 0, 448, 835)} fill="#EED9A9" dots="dot-manila" w={0} />
      <S d={box(0, 0, 36, 835)} fill="#B4553A" dots="dot-redDeep" w={5} />
      {[60, 150, 240, 330, 420, 510, 600, 690, 780].map((y) => (
        <S key={y} d={`M0 ${y} H36 M18 ${y + 45} V${y + 45}`} w={3} />
      ))}
      <S d={box(36, 480, 412, 24)} fill="#8E8A84" w={6} />
      <S d={box(36, 810, 412, 30)} fill="#8E8A84" w={6} />
      <S d={rr(70, 176, 230, 64, 6)} fill={CB.white} w={5} />
      <T x={185} y={222} size={44} anchor="middle">
        willowrig.co
      </T>
      <S d={rr(320, 170, 100, 120, 4)} fill={CB.cyan} dots="dot-cyan" w={5} />
      <S d={`M370 170 V290 M320 230 H420`} w={4} />
      <S d={rr(60, 384, 330, 26, 6)} fill="#9B6B42" dots="dot-manila" w={5} />
      <S d={`M84 410 V478 M366 410 V478`} w={7} />
      <S d={poly([[96, 384], [96, 350], [150, 340], [156, 378]])} fill={CB.white} w={4} />
      <Envelope x={262} y={322 + Math.sin(f / 11) * 3} s={1.45} color={CB.manila} dots="dot-manila" label="INVOICE" face="happy" arms="wave" />
      <S d={rr(300, 560, 120, 240, 6)} fill="#7E8794" dots="dot-blue" w={6} />
      {[600, 670, 740].map((y) => (
        <S key={y} d={`M314 ${y} H406 M346 ${y + 22} H374`} w={5} />
      ))}
      <Envelope x={166} y={700 + wave * 0.3} s={1.45} rot={-4} color={CB.manila} dots="dot-manila" label="INVOICE" face="happy" arms="up" />
    </>
  );
};

export const PageOne: React.FC<{ f: number }> = ({ f }) => {
  const launch = prog(f, LAUNCH.flies, LAUNCH.flies + 24, EASE.out);
  const crouch = f < LAUNCH.flies;
  const hx = lerp(235, 362, launch);
  const hy = lerp(368, 252, launch);
  const pre = crouch ? Math.sin(clamp01((f - LAUNCH.it) / 8) * Math.PI) * 6 : 0;
  const sign = prog(f, LAUNCH.main, LAUNCH.main + 8);
  const stampHit = f >= SPAM.thud;
  const fly = prog(f, SPAM.one - 6, SPAM.thud, EASE.inOut);
  const barsDrop = prog(f, JAIL.nobody + 12, JAIL.nobody + 20, EASE.in);
  const barsBounce = f > JAIL.nobody + 20 ? Math.sin(((f - JAIL.nobody - 20) / 4) * Math.PI) * Math.exp(-(f - JAIL.nobody - 20) / 5) * 0.04 : 0;
  const puff = prog(f, LAUNCH.flies, LAUNCH.flies + 30);
  return (
    <PagePaper>
      <Panel r={P1A} id="p1a" bg={CB.night} dots="dot-blue">
        <Stars w={470} h={420} n={16} seed="p1a" />
        <S d={ell(388, 118, 44, 44)} fill="#F8EFCF" w={5} />
        <S d={box(-20, 600, 100, 300)} fill="#3B4877" dots="dot-blue" w={5} />
        <S d={box(392, 560, 100, 340)} fill="#3B4877" dots="dot-blue" w={5} />
        <Tower x={70} y={462} w={330} h={420} sign="willowrig.co" signSize={50} rows={3} cols={3} seed="p1a" />
        {sign > 0
          ? Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              const r0 = 190 + sign * 6;
              return <S key={i} d={`M${235 + Math.cos(a) * r0} ${520 + Math.sin(a) * r0 * 0.42} L${235 + Math.cos(a) * (r0 + 34 * sign)} ${520 + Math.sin(a) * (r0 + 34 * sign) * 0.42}`} w={6} ink={CB.yellow} />;
            })
          : null}
        {!crouch && launch < 1 ? <StreakLines x={180} y={180} w={130} h={240} ang={118} n={10} seed="lch" width={6} /> : null}
        {!crouch
          ? [0, 1, 2].map((k) => (
              <S key={k} d={ell(200 + k * 36, 450 - puff * 20 - k * 6, 26 + puff * 30, 18 + puff * 16)} fill={CB.white} dots="dot-ink" w={4} op={1 - puff * 0.45} />
            ))
          : null}
        <Hero f={f} x={hx} y={hy + pre} s={crouch ? 0.5 : lerp(0.5, 0.44, launch)} rot={crouch ? 0 : lerp(-20, -38, launch)} pose={crouch ? "crouch" : "fly"} stream={crouch ? 0.15 : 1} look={crouch ? [0.6, -0.8] : [1, -0.4]} />
        <Sfx f={f} at={LAUNCH.flies + 2} text="WHOOSH!" x={170} y={262} size={92} rot={-16} fill={CB.yellow} shadow={CB.red} />
        <Caption f={f} at={TWIST.but + 4} x={18} y={18} w={330} lines={["But there's", "a twist..."]} size={44} rot={-1} seed="c-twist" />
        <Caption f={f} at={LAUNCH.it} x={18} y={642} w={434} lines={["It flies out from", "the company's", "main domain."]} size={42} rot={1} seed="c-flies" />
      </Panel>
      <Panel r={P1B} id="p1b" bg="#EED9A9">
        <Office f={f} />
        <Caption f={f} at={INVOICES.same} x={18} y={18} w={412} lines={["The same one", "the invoices use."]} size={44} rot={-1} seed="c-same" />
      </Panel>
      <Panel r={P1C} id="p1c" bg={CB.sky} dots="dot-cyan">
        <S d={smooth([[40, 230], [90, 196], [160, 206], [200, 186], [260, 214], [230, 246], [70, 252]], true)} fill={CB.white} w={4} />
        <S d={smooth([[300, 520], [340, 494], [400, 500], [440, 480], [470, 520], [330, 540]], true)} fill={CB.white} w={4} />
        {stampHit ? <SpeedLines cx={228} cy={392} r0={250} r1={520} n={34} seed="imp" width={6} op={0.8} /> : null}
        {stampHit ? (
          <g transform="translate(232 452) scale(1 0.42)">
            <Hero f={f} x={0} y={0} s={0.5} pose="dizzy" mouth="o" stream={0.4} />
          </g>
        ) : (
          <Hero f={f} x={lerp(80, 226, fly)} y={lerp(300, 380, fly)} s={0.48} rot={-8} pose="fly" stream={1} look={[1, 0]} />
        )}
        <SpamStamp f={f} at={SPAM.thud} cx={228} cy={392} w={384} h={172} rot={-14} id="p1c" />
        {stampHit
          ? [0, 1, 2].map((k) => {
              const a = (f - SPAM.thud) / 7 + (k * Math.PI * 2) / 3;
              return <S key={k} d={poly(Array.from({ length: 10 }, (_, i) => [232 + Math.cos(a) * 120 + Math.cos((i * Math.PI) / 5) * (i % 2 ? 9 : 22), 470 + Math.sin(a) * 26 + Math.sin((i * Math.PI) / 5) * (i % 2 ? 9 : 22)] as Pt))} fill={CB.yellow} w={4} />;
            })
          : null}
        <Sfx f={f} at={SPAM.thud} text="THUD!" x={318} y={600} size={112} rot={-6} fill={CB.yellow} shadow={CB.ink} shake={10} />
        <Caption f={f} at={SPAM.one} x={16} y={16} w={392} lines={["One spam report", "later..."]} size={44} rot={-1.5} seed="c-spam" />
      </Panel>
      <Panel r={P1D} id="p1d" bg="#8E96A6" dots="dot-ink">
        {[0, 1, 2, 3, 4, 5, 6].map((r) => (
          <S key={r} d={`M0 ${r * 90 + 40} H468 ${Array.from({ length: 5 }, (_, c) => `M${c * 110 + (r % 2) * 55} ${r * 90 + 40} V${r * 90 + 130}`).join(" ")}`} w={3} ink="rgba(27,23,19,0.55)" />
        ))}
        <S d={rr(30, 150, 408, 380, 10)} fill="#2C3244" dots="dot-ink" w={7} />
        <Envelope x={108} y={410} s={1.05} color={CB.manila} dots="dot-manila" face="sad" />
        <Envelope x={362} y={414} s={1.05} rot={5} color={CB.manila} dots="dot-manila" face="scared" />
        <Envelope x={234} y={352} s={1.45} color={CB.manila} dots="dot-manila" label="INVOICE" face="sad" arms="grip" look={[0, -1]} />
        <g transform={`translate(0 ${barsBounce * -380})`}>
          <Bars x={30} y={150} w={408} h={380} n={6} drop={barsDrop} />
        </g>
        {[
          [90, 590, -14],
          [200, 600, 8],
          [320, 588, -4],
          [420, 604, 12],
        ].map(([x, y, r], i) => (
          <Envelope key={i} x={x!} y={y!} s={0.55} rot={r} face="none" />
        ))}
        <Sfx f={f} at={JAIL.nobody + 20} text="CLANK!" x={372} y={204} size={70} rot={10} fill={CB.white} shadow={CB.steel} />
        <Caption f={f} at={JAIL.nobody} x={16} y={16} lines={["Nobody's mail", "gets through."]} size={44} rot={-1} seed="c-nobody" />
        <Caption f={f} at={JAIL.not} x={146} y={500} lines={["Not even", "the invoices."]} size={42} rot={1.5} seed="c-noteven" />
      </Panel>
    </PagePaper>
  );
};

const HH = 250;

const Hangar: React.FC<{ y: number; label: string; tint: string; dots: string; f: number; on: number; act: "jog" | "lift" | "rope"; band: string }> = ({ y, label, tint, dots, f, on, act, band }) => (
  <g>
    <S d={`M120 ${y + HH} V${y + 70} Q120 ${y} 196 ${y} H464 Q540 ${y} 540 ${y + 70} V${y + HH} Z`} fill={tint} dots={dots} w={7} />
    {[0, 1, 2, 3].map((i) => (
      <S key={i} d={`M${160 + i * 110} ${y + 10} V${y + HH - 34}`} w={2.5} ink="rgba(27,23,19,0.35)" />
    ))}
    <S d={box(120, y + HH - 34, 420, 34)} fill="#8E8A84" w={6} />
    {Array.from({ length: 10 }, (_, i) => (
      <S key={i} d={poly([[124 + i * 42, y + HH], [144 + i * 42, y + HH - 34], [164 + i * 42, y + HH - 34], [144 + i * 42, y + HH]])} fill={i % 2 ? CB.yellow : CB.ink} w={0} />
    ))}
    <g transform={`translate(335 ${y + 50}) scale(${1 + Math.sin(on * Math.PI) * 0.08}) translate(-335 ${-(y + 50)})`}>
      <S d={rr(160, y + 18, 350, 62, 8)} fill={on > 0.5 ? CB.yellow : CB.white} dots={on > 0.5 ? "dot-yellow" : undefined} w={5} />
      <T x={335} y={y + 63} size={40} anchor="middle">
        {label}
      </T>
    </g>
    <Recruit x={300} y={y + (act === "jog" ? 132 : act === "lift" ? 150 : 142)} s={0.74} act={act} f={f} band={band} speed={0.55} />
    <Gauge cx={494} cy={y + 132} r={28} value={0.18 + Math.sin(f / 15) * 0.04} low="" high="" size={1} />
  </g>
);

export const PageTwo: React.FC<{ f: number }> = ({ f }) => {
  const lift = (at: number) => prog(f, at, at + 10);
  const pace = 0.2 + Math.sin(f / 13) * 0.05;
  const dome = prog(f, HOME.stays, HOME.stays + 20, EASE.out);
  const shimmer = prog(f, HOME.safe, HOME.safe + 10) * (1 - prog(f, HOME.safe + 30, HOME.safe + 50));
  const elev = 300 + ((f * 2.2) % 900);
  return (
    <PagePaper>
      <Panel r={P2A} id="p2a" bg={CB.night} dots="dot-blue">
        <Stars w={560} h={260} n={14} seed="p2a" />
        <S d={ell(470, 92, 40, 40)} fill="#F8EFCF" w={5} />
        <S d={`M0 300 C110 290 170 190 300 196 C420 202 480 260 560 276 V1480 H0 Z`} fill="#86603F" dots="dot-manila" w={0} />
        <S d={`M0 300 C110 290 170 190 300 196 C420 202 480 260 560 276 V320 C470 306 420 250 300 246 C170 240 110 330 0 340 Z`} fill={CB.green} dots="dot-green" w={0} />
        <S d={`M0 300 C110 290 170 190 300 196 C420 202 480 260 560 276`} w={7} />
        {Array.from({ length: 26 }, (_, i) => (
          <S key={i} d={ell(40 + ((i * 131) % 500), 380 + ((i * 223) % 1080), 10 + (i % 3) * 5, 7 + (i % 2) * 4)} fill="#6E4C30" w={3} />
        ))}
        <S d={`M96 266 L120 196 L144 266 Z M100 236 L120 176 L140 236 Z`} fill="#2E6B3E" dots="dot-green" w={5} />
        <S d={rr(270, 178, 64, 30, 14)} fill={CB.steel} w={5} />
        <S d={`M302 178 V208`} w={4} />
        <S d={rr(28, 310, 80, 1160, 6)} fill="#5C6070" dots="dot-ink" w={6} />
        {Array.from({ length: 24 }, (_, i) => (
          <S key={i} d={poly([[28, 330 + i * 48], [40, 318 + i * 48], [40, 342 + i * 48], [28, 354 + i * 48]])} fill={CB.yellow} w={0} />
        ))}
        <S d={rr(40, elev % 1100 + 320, 56, 70, 6)} fill={CB.yellow} dots="dot-yellow" w={5} />
        <S d={rr(120, 336, 420, 228, 30)} fill="#DCE7EF" dots="dot-cyan" w={7} />
        <S d={rr(172, 350, 316, 136, 10)} fill={CB.steel} w={6} />
        <S d={rr(186, 362, 288, 112, 6)} fill={CB.white} w={4} />
        <LogoImage x={206} y={372} w={248} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <S d={ell(256 + i * 74, 448, 15, 15)} fill={f >= DOMAINS.separate + i * 10 ? CB.green : "#9AA3A0"} w={4} />
            {f >= DOMAINS.separate + i * 10 ? <S d={`M${248 + i * 74} 448 l6 6 l10 -12`} w={3.5} ink={CB.white} /> : null}
          </g>
        ))}
        <S d={rr(150, 492, 360, 56, 8)} fill={f >= DOMAINS.cold ? CB.red : "#7A7F8C"} dots={f >= DOMAINS.cold ? "dot-redDeep" : undefined} w={5} />
        <T x={330} y={532} size={40} anchor="middle" fill={CB.white} outline={0}>
          cold email only
        </T>
        <Hangar y={HANGAR_Y[0]!} label="trywillowrig.com" tint="#CFE6F2" dots="dot-cyan" f={f} on={lift(DOMAINS.separate)} act="jog" band={CB.red} />
        <Hangar y={HANGAR_Y[1]!} label="getwillowrig.io" tint="#D9EDCB" dots="dot-lime" f={f + 20} on={lift(DOMAINS.domains)} act="lift" band={CB.blue} />
        <Hangar y={HANGAR_Y[2]!} label="willowrig.email" tint="#F4D3DC" dots="dot-pink" f={f + 40} on={lift(DOMAINS.domains + 12)} act="rope" band={CB.green} />
        <Caption f={f} at={BASE.next + 4} x={18} y={18} w={392} lines={["Next issue:", "a secret base."]} size={46} rot={-1.5} seed="c-next" />
        <Caption f={f} at={DOMAINS.separate} x={120} y={572} lines={["Separate domains,"]} size={40} rot={0.6} seed="c-sep" />
        <Caption f={f} at={DOMAINS.built} x={128} y={228} w={400} lines={["built for cold", "email only."]} size={42} rot={-1.5} seed="c-built" />
      </Panel>
      <Panel r={P2B} id="p2b" bg="#F3E2B4" dots="dot-manila">
        <S d={box(0, 640, 358, 160)} fill="#C9A97A" dots="dot-manila" w={5} />
        <Gauge cx={179} cy={372} r={112} value={pace} low="slow" high="fast" size={40} />
        <Recruit x={176} y={560} s={0.72} act="jog" f={f} band={CB.red} speed={0.5} />
        <Caption f={f} at={TRAIN.each} x={12} y={12} lines={["Each one", "trains", "slowly..."]} size={40} rot={-1} seed="c-each" />
        <Caption f={f} at={TRAIN.before} x={12} y={668} lines={["...before its", "first mission."]} size={40} rot={1} seed="c-before" />
      </Panel>
      <Panel r={P2C} id="p2c" bg={CB.sky} dots="dot-cyan">
        <S d={smooth([[30, 250], [70, 214], [130, 222], [170, 206], [220, 236], [190, 262], [60, 266]], true)} fill={CB.white} w={4} />
        {[0, 1, 2].map((k) => {
          const x = 380 - ((f * 1.6 + k * 70) % 520);
          return <Envelope key={k} x={x} y={200 + k * 24} s={0.34} rot={-6} face="proud" band={[CB.red, CB.blue, CB.green][k]} />;
        })}
        <S d={box(-10, 608, 380, 80)} fill={CB.green} dots="dot-green" w={6} />
        <Tower x={52} y={446} w={256} h={170} sign="willowrig.co" signSize={42} rows={1} cols={3} seed="p2c" lit={0.6} />
        <Envelope x={86} y={570} s={0.6} color={CB.manila} dots="dot-manila" face="happy" arms="wave" />
        <Envelope x={278} y={572} s={0.6} color={CB.manila} dots="dot-manila" face="happy" arms="up" />
        <Dome cx={180} by={612} r={240} grow={dome} shimmer={shimmer} f={f} />
        <Sfx f={f} at={HOME.stays + 4} text="VWOOM!" x={180} y={322} size={88} rot={-6} fill={CB.yellow} shadow={CB.blue} />
        <Caption f={f} at={HOME.and} x={12} y={12} lines={["And the main", "domain stays", "home, safe."]} size={40} rot={-1} seed="c-home" />
      </Panel>
    </PagePaper>
  );
};

export const PageThree: React.FC<{ f: number }> = ({ f }) => {
  const flyT = prog(f, FINAL.final + 20, FINAL.lands, EASE.out);
  const landed = f >= FINAL.lands;
  const ex = lerp(1010, 330, flyT);
  const ey = lerp(90, 772, flyT);
  const ring = f >= CONT.on && f < CONT.end + 10 ? 1 : 0;
  const catchPose = f >= FINAL.lands - 10;
  return (
    <PagePaper>
      <Panel r={P3} id="p3" bg="#FBD86A">
        <Sunburst cx={760} cy={940} r={1000} n={28} a="#FBD86A" b="#F6B04A" dotsA="dot-yellow" dotsB="dot-orange" rot={f / 500} />
        <S d={ell(760, 940, 130, 130)} fill="#FFF3C4" w={6} />
        <Skyline y={880} w={940} h={340} seed="p3a" fill="#E79A8E" dots="dot-pink" />
        <Skyline y={1010} w={940} h={230} seed="p3b" fill={CB.purple} dots="dot-purple" lit={false} />
        <S d={box(-10, 1190, 960, 300)} fill="#B98E64" dots="dot-manila" w={7} />
        <S d={box(-10, 1190, 960, 26)} fill="#9C7450" w={6} />
        {Array.from({ length: 7 }, (_, r) => (
          <S key={r} d={`M-10 ${1252 + r * 38} H950 ${Array.from({ length: 9 }, (_, c) => `M${c * 116 + (r % 2) * 58} ${1216 + r * 38} V${1252 + r * 38}`).join(" ")}`} w={3} ink="rgba(27,23,19,0.38)" />
        ))}
        <S d={rr(70, 1286, 190, 120, 8)} fill="#8E949C" dots="dot-ink" w={6} />
        {[0, 1, 2, 3].map((i) => (
          <S key={i} d={`M92 ${1308 + i * 24} H238`} w={5} />
        ))}
        <S d={`M300 1300 V1200 M300 1210 L270 1180 M300 1210 L330 1180`} w={5} />
        <Hero f={f} x={330} y={990} s={1.0} pose={catchPose ? "catch" : "hips"} look={catchPose ? [0, -1] : [1, -0.8]} mouth={landed ? "grin" : "o"} />
        {!landed && flyT > 0 ? <StreakLines x={ex + 60} y={ey - 120} w={240} h={140} ang={-42} n={9} seed="rp" width={5} /> : null}
        {flyT > 0 ? <Envelope x={ex} y={ey} s={1.28} rot={lerp(28, -4, flyT)} color={CB.white} label="RE:" labelSize={34} labelColor={CB.green} band={CB.lime} face="happy" /> : null}
        <Sfx f={f} at={FINAL.lands} text="FWUMP!" x={600} y={820} size={100} rot={-8} fill={CB.lime} shadow={CB.green} />
        <Balloon f={f} at={FINAL.lands + 6} cx={600} cy={420} rx={322} ry={196} tail={[400, 700]} lines={["Perfect timing.", "We're stuck on", "onboarding. Got", "time for a call?"]} size={46} name="Noah Bennett" spread={0.12} />
        <OldPhone x={842} y={1176} s={0.74} ring={ring} f={f} />
        <Sfx f={f} at={CONT.on + 2} text="RIIING!" x={700} y={1080} size={86} rot={8} fill={CB.white} shadow={CB.red} />
        <Caption f={f} at={FINAL.final + 2} x={24} y={24} lines={["Final page."]} size={52} rot={-2} seed="c-final" />
        <Caption f={f} at={FINAL.reply - 4} x={372} y={30} lines={["A reply lands."]} size={48} rot={1} seed="c-lands" />
        <Caption f={f} at={CONT.to} x={418} y={1290} lines={["To be continued..."]} size={48} rot={-1.5} seed="c-tbc" />
        <Caption f={f} at={CONT.on} x={580} y={1386} lines={["...on a call."]} size={50} rot={1.5} seed="c-call" />
      </Panel>
    </PagePaper>
  );
};

const AdDoor: React.FC<{ y: number; label: string; tint: string }> = ({ y, label, tint }) => (
  <g>
    <S d={rr(430, y, 486, 104, 16)} fill={tint} w={6} />
    <T x={660} y={y + 66} size={42} anchor="middle">
      {label}
    </T>
    <S d={ell(878, y + 52, 22, 22)} fill={CB.green} w={4} />
    <S d={`M868 ${y + 52} l7 8 l13 -15`} w={4} ink={CB.white} />
  </g>
);

export const BackAd: React.FC<{ f: number }> = ({ f }) => {
  const circle = prog(f, AD.url + 2, AD.url + 22, EASE.inOut);
  const tick = prog(f, AD.works, AD.works + 10, EASE.out);
  return (
    <PagePaper>
      <S d={box(24, 24, 952, 1492)} w={7} />
      <S d={box(40, 40, 920, 1460)} w={3} />
      <LogoImage x={70} y={70} w={320} />
      <g transform="rotate(10 862 116)">
        <S d={burstPath(862, 116, 58, 88, 12, "new")} fill={CB.red} dots="dot-redDeep" w={5} />
        <T x={862} y={134} size={50} anchor="middle" sfx fill={CB.yellow} outline={2}>
          NEW!
        </T>
      </g>
      <T x={500} y={262} size={104} anchor="middle" sfx>
        BUILD YOUR OWN
      </T>
      <g transform="skewX(-8) translate(54 0)">
        <T x={500} y={412} size={156} anchor="middle" sfx fill={CB.red} outline={4}>
          SECRET BASE!
        </T>
      </g>
      <S d={rr(60, 448, 880, 382, 14)} fill={CB.sky} dots="dot-cyan" w={6} />
      <S d={`M64 760 H936 V826 H64 Z`} fill={CB.green} dots="dot-green" w={0} />
      <Hero f={f} x={236} y={636} s={0.74} pose="fist" look={[1, -0.5]} />
      <AdDoor y={478} label="trywillowrig.com" tint="#CFE6F2" />
      <AdDoor y={592} label="getwillowrig.io" tint="#D9EDCB" />
      <AdDoor y={706} label="willowrig.email" tint="#F4D3DC" />
      <T x={500} y={912} size={58} anchor="middle">
        Mailinfra builds the base
      </T>
      <T x={500} y={974} size={58} anchor="middle">
        for you.
      </T>
      <S d={rr(60, 1010, 880, 470, 18)} fill={CB.white} w={0} />
      <S d={rr(60, 1010, 880, 470, 18)} w={5} dash="22 14" />
      <g transform="translate(96 1010) rotate(-20)">
        <S d={`M-30 -8 L30 4 M-30 8 L30 -4`} w={5} />
        <S d={ell(-40, -12, 12, 9)} fill={CB.red} w={4} />
        <S d={ell(-40, 12, 12, 9)} fill={CB.red} w={4} />
      </g>
      <T x={500} y={1186} size={184} anchor="middle" sfx fill={CB.red} outline={5}>
        START FREE
      </T>
      <T x={500} y={1328} size={112} anchor="middle">
        mailinfra.co
      </T>
      <T x={500} y={1436} size={84} anchor="middle" sfx>
        PAY ONCE IT WORKS.
      </T>
      {circle > 0 ? (
        <path d={smooth([[150, 1300], [180, 1224], [500, 1206], [830, 1222], [866, 1300], [820, 1360], [500, 1376], [190, 1356], [140, 1290], [176, 1236]], false)} fill="none" stroke={CB.red} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circle} opacity={0.92} />
      ) : null}
      {tick > 0 ? <path d="M862 1414 L884 1442 L928 1378" fill="none" stroke={CB.red} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tick} /> : null}
    </PagePaper>
  );
};

export const BackPrint: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1000, height: 1540, overflow: "hidden" }}>
    <PagePaper>{null}</PagePaper>
    <div style={{ position: "absolute", inset: 0, transform: "scaleX(-1)", opacity: 0.1, filter: "grayscale(1) blur(1.2px)" }}>{children}</div>
  </div>
);

export const SHAKE_AT = [SPAM.thud, JAIL.nobody + 20];
