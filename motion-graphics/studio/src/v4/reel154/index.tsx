import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  Anamorphic,
  Badge,
  BillingBlock,
  BrandMark,
  DOMAIN,
  Dust,
  Envelope,
  fall,
  FilterGate,
  type Flyer,
  FlyerLayer,
  Gauge,
  Haze,
  InvoiceSheet,
  lerp,
  Marquee,
  MT,
  PosterCTA,
  Push,
  ReplyCard,
  ReplyRow,
  Searchlights,
  shake,
  ShieldDome,
  Skyline,
  Sky,
  SpamFolder,
  storm,
  StudioPanel,
  Tower,
  TOWER,
  towerWindows,
  TrailerCaptions,
  TrailerTitle,
} from "../kits/movie-trailer-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { ALL, BRAND, CAPTIONS, CO, CTA, DURATION, HOOK, INV, NOW, REPLY, SAFE, SPAM, STAR, WARM } from "./timing";

const linear = (t: number) => t;

const HookScene: React.FC<{ f: number }> = ({ f }) => {
  const glow = 0.35 + 0.65 * tween(f, HOOK.glow - 4, HOOK.glow + 14, EASE.inOut);
  const push = lerp(1, 1.06, tween(f, 0, CO.cut, linear));
  return (
    <AbsoluteFill>
      <Sky mood="night" />
      <Push s={push} oy={1300}>
        <div style={abs(-560, 200, 2200, 1500, { borderRadius: "50%", background: "radial-gradient(ellipse at 50% 50%, rgba(90,160,220,0.42) 0%, rgba(90,160,220,0) 62%)" })} />
        <div style={abs(-160, 600, 1400, 1400)}>
          <FilterGate d={1400} glow={glow} spin={f * 0.04} id="hook-gate" />
        </div>
        <Anamorphic x={540} y={1300} w={1900} color="255,80,60" strength={0.5 + 0.5 * glow} core={0.9 + glow * 0.6} />
        <Haze y={1450} h={500} color="120,160,200" opacity={0.3} />
        <div style={abs(-150, 1560, 700, 462, { transform: "rotate(-9deg)", filter: "drop-shadow(14px 24px 30px rgba(0,0,0,0.7))" })}>
          <Envelope w={700} seal dark={0.38} />
        </div>
        <Dust f={f} n={22} seed="hk" color="190,225,255" speed={0.25} />
      </Push>
      <TrailerTitle f={f} lines={["IN A WORLD", "WHERE EVERY", "INBOX HAS", "A *FILTER...*"]} at={[...HOOK.lines]} y={270} size={134} />
    </AbsoluteFill>
  );
};

const WINDOWS = towerWindows();

const companyFlyers = (f: number) => {
  const out: Flyer[] = [];
  const rate = (t: number) => (t < CO.sent ? 3.2 : 0.9);
  let t = CO.cut - 30;
  let k = 0;
  while (t < f) {
    const p = (f - t) / 40;
    if (p > 0 && p < 1) {
      const win = WINDOWS[Math.floor(random(`cw${k}`) * WINDOWS.length)]!;
      const dx = (win.x - 540) / 540 + (random(`cdx${k}`) - 0.5) * 0.8;
      const e = p * p;
      out.push({ x: win.x + dx * e * 900, y: win.y + e * (400 + random(`cdy${k}`) * 500) - Math.sin(p * Math.PI) * 120, s: lerp(win.w / 260, 2.2, e), r: (random(`cr${k}`) - 0.5) * 40 + p * (random(`cq${k}`) - 0.5) * 160, dark: Math.max(0, 0.45 - p) });
    }
    t += rate(t);
    k++;
  }
  return out;
};

const CompanyScene: React.FC<{ f: number }> = ({ f }) => {
  const push = lerp(1, 1.035, tween(f, CO.cut, CO.domain, linear)) + 0.09 * tween(f, CO.domain, CO.domain + 60, EASE.inOut);
  const signGlow = 0.4 + 0.6 * tween(f, CO.sign - 4, CO.sign + 16, EASE.inOut);
  return (
    <AbsoluteFill>
      <Sky mood="night" />
      <Push s={push} oy={360}>
        <div style={abs(-200, -100, 1480, 900, { borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,110,80,0.3) 0%, rgba(255,110,80,0) 65%)" })} />
        <Tower mood="storm" signGlow={signGlow} f={f} />
        <FlyerLayer items={companyFlyers(f)} w={260} />
        <Anamorphic x={540} y={TOWER.top - 370} w={1700} color="255,120,90" strength={0.35 + 0.35 * signGlow} core={0} />
      </Push>
    </AbsoluteFill>
  );
};

const AllScene: React.FC<{ f: number }> = ({ f }) => {
  const items = storm(f, { n: 54, vp: [780, 1400], seed: "all", period: 34, reach: 1500, spread: 1.15, arc: [-1.15, Math.PI + 0.3] });
  const hit = ALL.words.reduce((m, t) => {
    const s = shake(f, t, 7, 10);
    return { x: m.x + s.x, y: m.y + s.y };
  }, { x: 0, y: 0 });
  return (
    <AbsoluteFill>
      <Sky mood="night" />
      <div style={abs(-300, 500, 1700, 1400, { borderRadius: "50%", background: "radial-gradient(ellipse at 60% 50%, rgba(255,90,60,0.35) 0%, rgba(255,90,60,0) 60%)" })} />
      <Push s={lerp(1, 1.05, tween(f, ALL.cut, SPAM.cut, linear))} oy={1400} ox={780} x={hit.x} y={hit.y}>
        <Anamorphic x={780} y={1400} w={1800} color="140,205,255" strength={0.8} core={1.2} />
        <FlyerLayer items={items} w={260} />
      </Push>
      <TrailerTitle f={f} lines={["ALL", "AT", "ONCE."]} at={[...ALL.words]} y={270} size={240} leading={0.92} />
    </AbsoluteFill>
  );
};

const PILE = Array.from({ length: 7 }, (_, i) => ({ x: 20 + i * 165 + (random(`pl${i}`) - 0.5) * 50, y: 150 + random(`py${i}`) * 60, r: (random(`pr${i}`) - 0.5) * 36 }));

const SpamScene: React.FC<{ f: number }> = ({ f }) => {
  const slam = settle(f, SPAM.cut);
  const hit = shake(f, SPAM.cut + 1, 16, 16);
  const glow = 0.6 + 0.4 * Math.sin((f - SPAM.cut) * 0.08);
  const items = fall(f, { n: 9, seed: "sp", x0: 60, x1: 1120, y0: -140, y1: 330, period: 44, s0: 1.05, s1: 0.6, t0: SPAM.cut - 40 });
  return (
    <AbsoluteFill>
      <Sky mood="red" />
      <Push s={lerp(1, 1.04, tween(f, SPAM.cut, INV.cut, linear))} oy={1300} x={hit.x} y={hit.y}>
        <Anamorphic x={540} y={1000} w={1900} color="255,90,60" strength={0.8} core={1.3} />
        <div style={abs(-50, 800, 1180, 1250)}>
          <SpamFolder w={1180} h={1250} glow={glow} label="Spam">
            <FlyerLayer items={items} w={260} red={0.35} />
            {PILE.map((e, i) => (
              <div key={i} style={abs(e.x, e.y, 280, 185, { transform: `rotate(${e.r}deg)` })}>
                <Envelope w={280} red={0.4} dark={0.2} />
              </div>
            ))}
          </SpamFolder>
        </div>
        <Dust f={f} n={20} seed="spd" color="255,150,110" speed={-0.6} />
      </Push>
      <div style={abs(0, 300, 1080, 360, { display: "flex", justifyContent: "center", alignItems: "center" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 340, letterSpacing: "-0.03em", lineHeight: 1, color: MT.redHot, transform: `scale(${lerp(1.1, 1, slam)})`, textShadow: `0 0 90px rgba(255,60,40,0.75), 0 0 30px rgba(255,90,60,0.6), 0 14px 30px rgba(0,0,0,0.7)` }}>SPAM</div>
      </div>
    </AbsoluteFill>
  );
};

const BackSheet: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ width: w, height: w * 1.25, background: "#E9DCC8", borderRadius: 8, padding: w * 0.1, boxSizing: "border-box" }}>
    <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: w * 0.17, color: MT.ink, letterSpacing: "-0.04em" }}>Invoice</div>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ height: w * 0.035, background: "rgba(23,22,27,0.18)", marginTop: w * 0.08, width: `${90 - i * 12}%` }} />
    ))}
  </div>
);

const InvoiceScene: React.FC<{ f: number }> = ({ f }) => {
  const t = tween(f, INV.cut, NOW.cut, linear);
  const stampP = f >= INV.stamp ? snap(f, INV.stamp) : 0;
  const hit = shake(f, INV.stamp + 1, 12, 14);
  const backs = [0, 1, 2, 3, 4].map((i) => {
    const ph = ((f - INV.cut) / 260 + i / 5) % 1;
    return { x: 40 + ((i * 263) % 900), y: lerp(-500, 1500, ph), r: (random(`bs${i}`) - 0.5) * 60 + ph * 50, w: 240 + random(`bw${i}`) * 140, blur: 4 + random(`bb${i}`) * 6 };
  });
  return (
    <AbsoluteFill>
      <Sky mood="red" />
      <Push s={lerp(1, 1.05, t)} oy={800} x={hit.x} y={hit.y}>
        <div style={abs(-80, 1180, 1240, 1040)}>
          <SpamFolder w={1240} h={1040} glow={0.8 + 0.2 * Math.sin(f * 0.07)} label="Spam" />
        </div>
        {backs.map((b, i) => (
          <div key={i} style={abs(b.x, b.y, b.w, b.w * 1.25, { transform: `rotate(${b.r}deg)`, filter: `blur(${b.blur}px) brightness(0.55)`, opacity: 0.85 })}>
            <BackSheet w={b.w} />
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 2200 }}>
          <div style={abs(120, lerp(200, 270, t), 840, 880, { transform: `rotate(${lerp(-7, 3, t)}deg) rotateX(${lerp(10, -4, t)}deg) rotateY(${lerp(-8, 6, t)}deg)`, transformOrigin: "420px 440px" })}>
            <InvoiceSheet w={840} h={880} to="Priya Nair" item="Onboarding" due="Friday" stamp={stampP} heat={0.5 + 0.5 * t} />
          </div>
        </div>
        <Anamorphic x={540} y={1280} w={1800} color="255,90,60" strength={0.6} core={0.8} />
        <Dust f={f} n={30} seed="inv" color="255,170,130" speed={0.15} />
      </Push>
    </AbsoluteFill>
  );
};

const NowScene: React.FC<{ f: number }> = ({ f }) => {
  const rise = tween(f, NOW.cut, STAR.cut, linear);
  return (
    <AbsoluteFill>
      <Sky mood="dawn" />
      <Push s={lerp(1, 1.03, rise)} oy={1200}>
        <div style={abs(390, 880 - 60 * rise, 300, 300, { borderRadius: 150, background: "radial-gradient(circle, #FFF6DC 0%, #FFD28A 45%, rgba(255,190,110,0) 72%)" })} />
        <Anamorphic x={540} y={1030 - 60 * rise} w={2000} color="255,196,120" strength={0.9} core={1.3} />
        <Skyline y={760} glow={0.35 + 0.3 * rise} f={f} />
        <Haze y={1300} h={620} color="255,190,130" opacity={0.22} />
      </Push>
      <TrailerTitle f={f} lines={["NOW..."]} at={NOW.cut} y={300} size={300} align="center" x={70} glow="255,196,120" />
    </AbsoluteFill>
  );
};

const Carpet: React.FC = () => (
  <div style={abs(0, 1220, 1080, 700)}>
    <svg width={1080} height={700} viewBox="0 0 1080 700" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="carpet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5E0E10" />
          <stop offset="1" stopColor="#B01E1C" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={700} fill="#140C08" />
      <polygon points="400,0 680,0 1080,700 0,700" fill="url(#carpet)" />
      {[0, 1].map((side) =>
        [0, 1, 2].map((k) => {
          const t = (k + 0.4) / 3;
          const x = side ? lerp(700, 1040, t) : lerp(380, 40, t);
          const y = lerp(40, 600, t);
          const h = lerp(120, 300, t);
          return (
            <g key={`${side}${k}`}>
              <rect x={x - 8 * (0.5 + t)} y={y - h} width={16 * (0.5 + t)} height={h} fill="#E2B862" />
              <circle cx={x} cy={y - h} r={18 * (0.5 + t)} fill="#F6D98E" />
            </g>
          );
        }),
      )}
      {[0, 1].map((side) => {
        const pts = [0, 1, 2].map((k) => {
          const t = (k + 0.4) / 3;
          return [side ? lerp(700, 1040, t) : lerp(380, 40, t), lerp(40, 600, t) - lerp(120, 300, t) * 0.85] as const;
        });
        const d = pts.slice(1).reduce((acc, p, i) => {
          const a = pts[i]!;
          return `${acc} Q ${(a[0] + p[0]) / 2} ${(a[1] + p[1]) / 2 + 60} ${p[0]} ${p[1]}`;
        }, `M ${pts[0]![0]} ${pts[0]![1]}`);
        return <path key={side} d={d} stroke="#8E1418" strokeWidth={18} fill="none" strokeLinecap="round" />;
      })}
    </svg>
  </div>
);

const StarScene: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <Sky mood="night" />
    <Push s={lerp(1, 1.04, tween(f, STAR.cut, WARM.cut, linear))} oy={800}>
      <Searchlights f={f} strength={0.55} />
      <Carpet />
      <div style={abs(0, 268, 1080, 90, { display: "flex", justifyContent: "center", fontFamily: FONT.display, fontWeight: 620, fontSize: 64, letterSpacing: "0.32em", color: MT.gold, textShadow: "0 0 30px rgba(243,207,134,0.5)" })}>STARRING</div>
      {DOMAIN.sending.map((d, i) => (
        <div key={d} style={abs(60, 380 + i * 270, 960, 240)}>
          <Marquee w={960} h={240} text={d} lit={tween(f, STAR.lit[i]! - 2, STAR.lit[i]! + 8)} f={f} size={94} />
        </div>
      ))}
    </Push>
  </AbsoluteFill>
);

const WarmScene: React.FC<{ f: number }> = ({ f }) => {
  const v = lerp(0.06, 0.6, tween(f, WARM.rise, WARM.end, EASE.inOut));
  const days = 5 * tween(f, WARM.rise, WARM.end, linear) + 0.02;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, #4A3220 0%, #1A110B 60%, #0B0705 100%)" }}>
      <Push s={lerp(1, 1.04, tween(f, WARM.cut, SAFE.cut, linear))} oy={830}>
        <div style={abs(-160, 1380, 1400, 600, { background: "linear-gradient(180deg, #6B4A22 0%, #3A2610 100%)", boxShadow: "inset 0 10px 0 rgba(255,220,150,0.25)" })}>
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} style={abs(200 + i * 125, 60, 26, 26, { borderRadius: 13, background: "radial-gradient(circle at 35% 35%, #FFE2A0, #7A5220)" })} />
          ))}
          <div style={abs(380, 150, 640, 150, { borderRadius: 18, background: "linear-gradient(180deg, #E8C27A, #A8742A)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 84, letterSpacing: "0.04em", color: "#3A2610", boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.2), 8px 12px 20px rgba(0,0,0,0.5)" })}>WARM-UP</div>
        </div>
        <div style={abs(-110, 180, 1300, 1300, { filter: "drop-shadow(18px 30px 40px rgba(0,0,0,0.7))" })}>
          <Gauge d={1300} value={v} days={days} dayLabels={false} />
        </div>
        <Anamorphic x={300} y={360} w={1400} color="255,200,130" strength={0.45} core={0.8} />
      </Push>
    </AbsoluteFill>
  );
};

const SafeScene: React.FC<{ f: number }> = ({ f }) => {
  const dome = tween(f, SAFE.dome, SAFE.dome + 24, EASE.out);
  const badge = f >= SAFE.badge ? snap(f, SAFE.badge) : 0;
  return (
    <AbsoluteFill>
      <Sky mood="dawn" />
      <Push s={lerp(1, 1.04, tween(f, SAFE.cut, REPLY.cut, linear))} oy={360}>
        <div style={abs(-300, 1100, 1680, 900, { borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,210,140,0.55) 0%, rgba(255,210,140,0) 65%)" })} />
        <Tower mood="calm" signGlow={0.5 + 0.5 * dome} f={f} />
        <div style={abs(-460, -60, 2000, 2000)}>
          <ShieldDome w={2000} h={2000} p={dome} f={f} />
        </div>
        <div style={abs(0, 500, 1080, 130, { display: "flex", justifyContent: "center" })}>
          <Badge text="Protected" p={badge} size={74} />
        </div>
        <Anamorphic x={540} y={180} w={1800} color="255,206,140" strength={0.35 + 0.4 * dome} core={0} />
      </Push>
    </AbsoluteFill>
  );
};

const REPLIES = [
  { name: "Priya Nair", initials: "PN", text: "Love it. Free for a call tomorrow?", color: MT.green },
  { name: "Daniel Okafor", initials: "DO", text: "Interested, send details.", color: "#2870BC" },
  { name: "Maya Chen", initials: "MC", text: "Can we talk next week?", color: "#C2662A" },
];

const ReplyScene: React.FC<{ f: number }> = ({ f }) => {
  const rise = settle(f, REPLY.card);
  const tag = f >= REPLY.tag ? snap(f, REPLY.tag) : 0;
  const changed = f >= REPLY.change;
  const flood = tween(f, REPLY.change, REPLY.change + 30, EASE.inOut);
  const lift = tween(f, REPLY.change, REPLY.change + 18, EASE.inOut);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #3A2A1C 0%, #120C08 60%, #070504 100%)" }}>
      <Push s={lerp(1, 1.04, tween(f, REPLY.cut, BRAND.cut, linear))} oy={900}>
        <div style={abs(-400, 300, 1880, 1600, { borderRadius: "50%", background: `radial-gradient(ellipse, rgba(255,206,130,${0.35 + 0.35 * flood}) 0%, rgba(255,206,130,0) 62%)` })} />
        <Anamorphic x={540} y={1240} w={2000} color="255,200,130" strength={0.6 + 0.4 * flood} core={1.2} />
        <div style={abs(-60, 1220, 1200, 760, { background: "linear-gradient(180deg, #CDBB9C 0%, #9E8B6C 100%)", borderRadius: 18 })} />
        {REPLIES.slice(1).map((r, i) => {
          const p = f >= REPLY.more[i]! ? settle(f, REPLY.more[i]!) : 0;
          if (p <= 0) return null;
          return (
            <div key={r.name} style={abs(70, lerp(1500, 1000 + i * 150, p), 940, 140, { opacity: Math.min(1, p * 3) })}>
              <ReplyRow name={r.name} initials={r.initials} text={r.text} color={r.color} />
            </div>
          );
        })}
        <div style={abs(70, lerp(1250, 640, rise) - 60 * lift, 940, 460, { transform: `rotate(${lerp(4, -1.5, rise)}deg) scale(${1 - 0.08 * lift})`, transformOrigin: "50% 0%" })}>
          <ReplyCard name={REPLIES[0]!.name} initials={REPLIES[0]!.initials} subject="Re: quick question about onboarding" text={REPLIES[0]!.text} tag={tag} />
        </div>
        <div style={abs(-60, 1380, 1200, 600)}>
          <svg width={1200} height={600} viewBox="0 0 1200 600" style={{ position: "absolute", inset: 0 }}>
            <path d="M 0 0 L 600 260 L 1200 0 L 1200 600 L 0 600 Z" fill="#E6D7BC" />
            <path d="M 0 0 L 600 260 L 1200 0" fill="none" stroke="#A8957A" strokeWidth={8} />
            <path d="M 0 600 L 470 250 M 1200 600 L 730 250" stroke="rgba(90,70,50,0.25)" strokeWidth={6} />
          </svg>
        </div>
        <Dust f={f} n={24} seed="rp" color="255,220,170" speed={0.3} />
      </Push>
      {!changed ? <TrailerTitle f={f} lines={["ONE", "REPLY."]} at={[REPLY.cut, REPLY.cut + 18]} y={270} size={170} glow="255,200,130" leading={0.92} /> : <TrailerTitle f={f} lines={["CHANGES", "EVERYTHING."]} at={[REPLY.change, REPLY.more[1]]} y={270} size={140} glow="255,200,130" accent={MT.gold} leading={0.95} />}
    </AbsoluteFill>
  );
};

const BrandScene: React.FC<{ f: number }> = ({ f }) => {
  const logo = tween(f, BRAND.cut - 1, BRAND.cut + 8);
  const pres = tween(f, BRAND.presents - 3, BRAND.presents + 8);
  return (
    <AbsoluteFill>
      <Sky mood="night" />
      <Push s={lerp(1, 1.03, tween(f, BRAND.cut, CTA.cut, linear))} oy={700}>
        <Searchlights f={f + 40} strength={1} />
        <div style={abs(-60, 1240, 1200, 700, { background: "linear-gradient(180deg, #1E1A16 0%, #0A0807 100%)" })}>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={abs(-20 + k * 40, k * 120, 1240 - k * 80, 10, { background: MT.gold, opacity: 0.55 - k * 0.1, boxShadow: "0 0 20px rgba(243,207,134,0.5)" })} />
          ))}
        </div>
        {[120, 400, 680, 960].map((x, i) => (
          <div key={i} style={abs(x - 90, 1700, 180, 220)}>
            <div style={abs(0, 0, 180, 90, { borderRadius: "50%", background: "radial-gradient(ellipse, #FFF6E0 0%, #FFD99A 40%, rgba(255,200,120,0) 75%)" })} />
            <div style={abs(30, 50, 120, 170, { borderRadius: 14, background: "linear-gradient(90deg, #4A4038 0%, #1C1714 100%)", boxShadow: "inset 0 6px 0 rgba(255,220,160,0.3)" })} />
          </div>
        ))}
        <div style={abs(0, 270, 1080, 150, { display: "flex", justifyContent: "center" })}>
          <BrandMark w={600} p={logo} />
        </div>
        <div style={abs(0, 410, 1080, 150, { display: "flex", justifyContent: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 118, color: MT.gold, opacity: pres, transform: `translateY(${(1 - pres) * 16}px)`, textShadow: "0 0 30px rgba(243,207,134,0.45)" })}>presents</div>
        <div style={abs(70, 600, 940, 560)}>
          <StudioPanel
            rows={[
              ...DOMAIN.sending.map((d) => ({ label: d, state: "Healthy", color: MT.green })),
              { label: "Warm-up", state: "On", color: MT.green },
              { label: DOMAIN.main, state: "Protected", color: "#2870BC" },
            ]}
            reveal={BRAND.rows.map((t) => tween(f, t, t + 8))}
          />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

const CtaScene: React.FC<{ f: number }> = ({ f }) => {
  const t = tween(f, CTA.cut, DURATION, linear);
  return (
    <AbsoluteFill>
      <Sky mood="dawn" />
      <Push s={lerp(1, 1.025, t)} oy={1200}>
        <div style={abs(390, 1180, 300, 300, { borderRadius: 150, background: "radial-gradient(circle, #FFF6DC 0%, #FFD28A 45%, rgba(255,190,110,0) 72%)" })} />
        <Anamorphic x={540} y={1330} w={2000} color="255,196,120" strength={0.85} core={1.2} />
        <Skyline y={760} glow={1} dome={1} f={f} />
        <div style={abs(-40, 1560, 1160, 400, { background: "linear-gradient(180deg, rgba(8,5,4,0) 0%, rgba(8,5,4,0.96) 30%, #080504 100%)" })} />
        <div style={abs(0, 1640, 1080, 280)}>
          <BillingBlock size={38} lines={["MAILINFRA PRESENTS A WILLOWRIG PICTURE", "STARRING TRYWILLOWRIG.COM", "GETWILLOWRIG.IO AND WILLOWRIG.EMAIL"]} />
        </div>
      </Push>
      <div style={abs(70, 262, 940, 900)}>
        <PosterCTA tagline="Coming to an inbox near you" tag={tween(f, CTA.cut - 1, CTA.cut + 10)} free={settle(f, CTA.free - 3)} url={settle(f, CTA.url)} under={tween(f, CTA.under, CTA.under + 16, EASE.inOut)} pay={tween(f, CTA.pay, CTA.payEnd, linear)} payText="Pay once it works." />
      </div>
    </AbsoluteFill>
  );
};

export const ComingSoon: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: MT.black }} />;

  let scene: React.ReactNode;
  if (f < CO.cut) scene = <HookScene f={f} />;
  else if (f < ALL.cut) scene = <CompanyScene f={f} />;
  else if (f < SPAM.cut) scene = <AllScene f={f} />;
  else if (f < INV.cut) scene = <SpamScene f={f} />;
  else if (f < NOW.cut) scene = <InvoiceScene f={f} />;
  else if (f < STAR.cut) scene = <NowScene f={f} />;
  else if (f < WARM.cut) scene = <StarScene f={f} />;
  else if (f < SAFE.cut) scene = <WarmScene f={f} />;
  else if (f < REPLY.cut) scene = <SafeScene f={f} />;
  else if (f < BRAND.cut) scene = <ReplyScene f={f} />;
  else if (f < CTA.cut) scene = <BrandScene f={f} />;
  else scene = <CtaScene f={f} />;

  return (
    <AbsoluteFill style={{ background: MT.black }}>
      {scene}
      <Vignette strength={0.42} />
      {f >= CTA.cut ? <Wordmark f={f} at={CTA.cut} x={70} y={150} width={220} variant="white" /> : null}
      <TrailerCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.17} />
    </AbsoluteFill>
  );
};
