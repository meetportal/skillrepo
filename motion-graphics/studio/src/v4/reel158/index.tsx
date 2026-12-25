import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/vo/158-english-bento-grid/words.json";
import {
  Badge,
  BG,
  Building,
  camAt,
  camCss,
  type CamKey,
  Check,
  clamp01,
  EmptySlot,
  Envelope,
  GlassTile,
  Globe,
  Label,
  lerp,
  LimitDial,
  LitWords,
  MiniGlyph,
  pop,
  Preload,
  prog,
  type Rect,
  ReplyCard,
  soft,
  Strike,
  Surface,
  toScreen,
  Toggle,
  TypedLine,
  visitCam,
  WarmupColumns,
} from "../kits/bento-glass-pro";
import { Captions, EASE, FONT, Grain, keys, settle, Vignette } from "../kits/premium";
import { BRAND, CTA, FIVE, FOUR, HOOK, JOIN, MOVE, ONE, REPLY, THREE, TWO, VO_AT, w } from "./timing";

type Key = "t0" | "t1" | "t2" | "t3" | "t4" | "t5" | "t6";

export const TILES: Record<Key, Rect> = {
  t0: { x: 0, y: 0, w: 1000, h: 270 },
  t1: { x: 0, y: 294, w: 488, h: 440 },
  t2: { x: 512, y: 294, w: 488, h: 440 },
  t3: { x: 0, y: 758, w: 560, h: 430 },
  t6: { x: 584, y: 758, w: 416, h: 430 },
  t4: { x: 0, y: 1212, w: 476, h: 440 },
  t5: { x: 500, y: 1212, w: 500, h: 440 },
};

const OVERVIEW = { s: 1.0, x: 500, y: 760 };

export const CAMS: CamKey[] = [
  { at: 0, dur: 1, s: 1.02, x: 500, y: 640, drift: 0.0003 },
  { at: MOVE.one, dur: 40, ...visitCam(TILES.t1, 1.92), dip: 0.03, drift: 0.00012 },
  { at: MOVE.two, dur: 40, ...visitCam(TILES.t2, 1.92), dip: 0.12, drift: 0.00012 },
  { at: MOVE.three, dur: 42, ...visitCam(TILES.t3, 1.68), dip: 0.14, drift: 0.00012 },
  { at: MOVE.four, dur: 40, ...visitCam(TILES.t4, 1.95), dip: 0.1, drift: 0.00012 },
  { at: MOVE.five, dur: 40, ...visitCam(TILES.t5, 1.88), dip: 0.1, drift: 0.00012 },
  { at: MOVE.out, dur: 50, ...OVERVIEW, drift: 0.0002 },
  { at: MOVE.reply, dur: 36, ...visitCam(TILES.t6, 2.0), drift: 0.00015 },
  { at: MOVE.back, dur: 40, ...OVERVIEW, drift: 0.00015 },
];

const FOCUS: { at: number; key: Key | null }[] = [
  { at: 0, key: null },
  { at: MOVE.one + 8, key: "t1" },
  { at: MOVE.two + 14, key: "t2" },
  { at: MOVE.three + 14, key: "t3" },
  { at: MOVE.four + 14, key: "t4" },
  { at: MOVE.five + 14, key: "t5" },
  { at: MOVE.out + 6, key: null },
  { at: MOVE.reply + 6, key: "t6" },
  { at: MOVE.back + 6, key: null },
];

const focusOf = (f: number, key: Key) => {
  let lit = 1;
  let lift = 0;
  for (const s of FOCUS) {
    if (f < s.at) break;
    const p = EASE.inOut(clamp01((f - s.at) / 14));
    const tLit = s.key === null || s.key === key ? 1 : 0;
    const tLift = s.key === key ? 1 : 0;
    lit = lerp(lit, tLit, p);
    lift = lerp(lift, tLift, p);
  }
  return { dim: 0.6 * (1 - lit), lift };
};

const ORDER: Key[] = ["t1", "t2", "t3", "t4", "t5"];

const sheenOf = (f: number, key: Key) => {
  const i = ORDER.indexOf(key);
  const arrive = [MOVE.one + 34, MOVE.two + 34, MOVE.three + 36, MOVE.four + 34, MOVE.five + 34][i];
  if (arrive !== undefined && f >= arrive && f < arrive + 30) return prog(f, arrive, arrive + 30, EASE.inOut);
  const j = Math.max(0, i);
  const a = JOIN.together - 4 + j * 4;
  if (f >= a && f < a + 26) return prog(f, a, a + 26, EASE.inOut);
  return -1;
};

const brandCheck = (f: number, key: Key) => {
  const i = ["t1", "t2", "t3", "t4", "t5", "t6"].indexOf(key);
  return i < 0 ? 0 : pop(f, BRAND.mailinfra + 18 + i * 4);
};

const TileOne: React.FC<{ f: number }> = ({ f }) => {
  const hl = prog(f, ONE.domain - 2, ONE.domain + 10);
  const strike = prog(f, ONE.not, ONE.not + 10);
  const tag = pop(f, ONE.carries + 4);
  const addr = strike > 0.3 ? BG.red : BG.text;
  return (
    <>
      <Label x={40} y={30} text="From" size={40} color={BG.mute} weight={560} />
      <div style={{ position: "absolute", left: 30, top: 80, height: 66, width: 10 + hl * 410, borderRadius: 18, background: strike > 0.3 ? "rgba(255,90,85,0.14)" : "rgba(255,255,255,0.1)" }} />
      <div style={{ position: "absolute", left: 40, top: 84 }}>
        <div style={{ position: "relative", fontFamily: FONT.ui, fontWeight: 640, fontSize: 44, color: addr, letterSpacing: "-0.015em", whiteSpace: "nowrap", lineHeight: 1.3 }}>
          sam@willowrig.co
          {strike > 0 ? <Strike p={strike} /> : null}
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 156, height: 2, background: "rgba(255,255,255,0.14)" }} />
      {[0, 1, 2].map((k) => {
        const p = pop(f, ONE.carries - 6 + k * 6);
        return <Envelope key={k} x={128 + k * 30 + (1 - p) * -70} y={180 + k * 14} w={214} h={124} rot={[-6, 3, -1.5][k]! * p} label={k === 2 ? "Invoice" : undefined} opacity={clamp01(p * 2)} />;
      })}
      <Building x={36} y={170} w={136} h={170} lit={1 - strike * 0.3} />
      <Badge x={40} y={346} p={tag} text="carries your invoices" bg={BG.amber} color="#2A1606" glow="rgba(242,154,74,0.45)" />
    </>
  );
};

const TileTwo: React.FC<{ f: number }> = ({ f }) => {
  const insert = soft(f, TWO.tile - 4);
  const quiet = soft(f, TWO.quiet - 2);
  const badge = pop(f, TWO.just);
  return (
    <>
      <Label x={40} y={32} text="Sending domain" size={40} color={BG.darkMute} weight={600} />
      <div style={{ position: "absolute", left: 28, top: 104 - insert * 8, width: 432, height: 196, borderRadius: 30, background: "linear-gradient(170deg, #FFFFFF 0%, #F2F3F6 100%)", boxShadow: `${4 + insert * 6}px ${8 + insert * 10}px ${18 + insert * 14}px rgba(30,34,44,${0.18 + insert * 0.1}), inset 0 1.5px 0 #FFFFFF` }}>
        <Globe x={24} y={24} size={56} color="#2A2D34" />
        <div style={{ position: "absolute", right: 22, top: 22, opacity: quiet, transform: `translateY(${(1 - quiet) * 8}px)`, padding: "6px 18px", borderRadius: 24, background: "#E7E9EE", fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: "#4A4E58", display: "flex", alignItems: "center", gap: 10 }}>
          <svg width={30} height={30} viewBox="0 0 24 24">
            <path d="M20 14.5 A8.5 8.5 0 1 1 9.5 4 A6.8 6.8 0 0 0 20 14.5 Z" fill="#6A6F7A" />
          </svg>
          quiet
        </div>
        <div style={{ position: "absolute", left: 26, top: 104 }}>
          <TypedLine f={f} text="trywillowrig.com" at={TWO.sending} end={TWO.domain + 12} size={44} color="#16181D" caret={BG.brand} />
        </div>
      </div>
      <Badge x={40} y={334} p={badge} text="outreach only" bg="#DDF3E6" color="#17663F" glow="rgba(52,199,123,0.35)" />
    </>
  );
};

const Thermo: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (
  <svg width={44} height={92} viewBox="0 0 44 92" style={{ position: "absolute", left: x, top: y }}>
    <rect x={13} y={4} width={18} height={64} rx={9} fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
    <circle cx={22} cy={74} r={14} fill={BG.amber} stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
    <rect x={17} y={64 - 56 * p} width={10} height={8 + 56 * p} rx={5} fill={BG.amber} />
  </svg>
);

const DAYS = [
  { day: "Mon", count: 2, at: THREE.few - 2 },
  { day: "Tue", count: 3, at: THREE.day - 4 },
  { day: "Wed", count: 4, at: THREE.then - 4 },
  { day: "Thu", count: 5, at: THREE.then + 6 },
  { day: "Fri", count: 6, at: THREE.more },
];

const TileThree: React.FC<{ f: number }> = ({ f }) => {
  const heat = prog(f, THREE.warm, THREE.more + 16, EASE.inOut);
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: 26 }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 58, letterSpacing: "-0.04em", color: BG.text }}>Warm-up</div>
      </div>
      <Thermo x={482} y={22} p={0.12 + heat * 0.88} />
      <WarmupColumns f={f} x={20} y={112} w={520} h={300} days={DAYS} curveFrom={THREE.few} curveTo={THREE.more + 14} />
    </>
  );
};

const needleAt = (f: number) =>
  keys(
    f,
    [
      [FOUR.daily - 4, 0.04],
      [FOUR.daily + 18, 0.7],
      [FOUR.daily + 30, 0.64],
      [FOUR.never - 2, 0.65],
      [FOUR.never + 8, 0.728],
      [FOUR.never + 14, 0.722],
      [FOUR.never + 30, 0.6],
      [FOUR.blast + 20, 0.62],
    ],
    EASE.inOut,
  ) + (f > FOUR.never + 6 && f < FOUR.never + 16 ? Math.sin(f * 2.4) * 0.002 : 0);

const TileFour: React.FC<{ f: number }> = ({ f }) => {
  const label = soft(f, FOUR.daily - 6);
  const steady = soft(f, FOUR.never + 26);
  const flash = clamp01(1 - Math.abs(f - (FOUR.never + 10)) / 12);
  return (
    <>
      <LimitDial x={238} y={274} r={136} needle={needleAt(f)} limit={0.74} flash={flash} />
      <svg width={476} height={440} style={{ position: "absolute", left: 0, top: 0, opacity: label }}>
        <path d="M352 92 L360 156" stroke={BG.red} strokeWidth={3} strokeDasharray="6 7" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 238, top: 26, opacity: label, transform: `translateY(${(1 - label) * 10}px)`, padding: "4px 16px", borderRadius: 20, border: `3px solid ${BG.red}`, background: "rgba(20,10,10,0.55)", fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: "#FFD9D6", whiteSpace: "nowrap" }}>daily limit</div>
      <div style={{ position: "absolute", left: 0, width: 476, top: 348, textAlign: "center", opacity: steady, fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: BG.green }}>steady</div>
    </>
  );
};

const SWITCHES = [
  { name: "SPF", at: FIVE.checks },
  { name: "DKIM", at: FIVE.nobody },
  { name: "DMARC", at: FIVE.sees },
];

const TileFive: React.FC<{ f: number }> = ({ f }) => (
  <>
    {SWITCHES.map((s, i) => {
      const y = 34 + i * 128;
      const on = f < s.at ? 0 : settle(f, s.at);
      return (
        <React.Fragment key={s.name}>
          {i > 0 ? <div style={{ position: "absolute", left: 40, right: 40, top: y - 18, height: 2, background: "rgba(255,255,255,0.1)" }} /> : null}
          <div style={{ position: "absolute", left: 44, top: y + 4, fontFamily: FONT.display, fontWeight: 650, fontSize: 58, letterSpacing: "-0.035em", color: on > 0.5 ? BG.text : BG.mute }}>{s.name}</div>
          <Check x={290} y={y + 14} p={pop(f, s.at + 6)} size={48} />
          <Toggle x={356} y={y + 8} on={on} w={120} h={68} />
        </React.Fragment>
      );
    })}
  </>
);

const TileSix: React.FC<{ f: number }> = ({ f }) => {
  const head = soft(f, JOIN.fills + 4);
  const card = soft(f, JOIN.itself);
  return (
    <>
      <div style={{ position: "absolute", left: 32, top: 24, opacity: head, fontFamily: FONT.display, fontWeight: 650, fontSize: 52, letterSpacing: "-0.04em", color: BG.text }}>Inbox</div>
      <div style={{ position: "absolute", right: 28, top: 30, opacity: head, padding: "2px 16px", borderRadius: 22, background: BG.blue, fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: "#FFFFFF", boxShadow: `0 0 18px ${BG.blue}88` }}>new</div>
      {[1, 0].map((k) => {
        const p = soft(f, REPLY.replies + 4 + (1 - k) * 8);
        return <div key={k} style={{ position: "absolute", left: 40 + k * 22, right: 40 + k * 22, top: 360 + p * (14 + k * 14), height: 30, borderRadius: 14, opacity: p, background: `rgba(255,255,255,${0.12 - k * 0.04})`, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), 4px 8px 14px rgba(0,0,0,0.35)" }} />;
      })}
      <ReplyCard x={20} y={98} w={376} name="Chloe Martin" subject="Re: onboarding" lines={["Perfect timing.", "Free next week?"]} p={card} />
    </>
  );
};

const HeadlineFace: React.FC<{ f: number }> = ({ f }) => (
  <>
    <div style={{ position: "absolute", left: 50, top: 32 }}>
      <LitWords
        f={f}
        size={98}
        width={800}
        dim="rgba(245,245,247,0.62)"
        words={[
          { text: "Everything", at: HOOK.every },
          { text: "your", at: HOOK.your },
          { text: "cold", at: HOOK.cold },
          { text: "email", at: HOOK.email },
          { text: "needs.", at: HOOK.needs },
        ]}
      />
    </div>
    <svg width={130} height={190} viewBox="0 0 130 190" style={{ position: "absolute", left: 820, top: 40 }}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const cx = (i % 2) * 66;
        const cy = Math.floor(i / 2) * 64;
        const empty = i === 3;
        return <rect key={i} x={cx + 2} y={cy + 2} width={58} height={56} rx={14} fill={empty ? "none" : "rgba(255,255,255,0.22)"} stroke={empty ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.3)"} strokeWidth={2.5} strokeDasharray={empty ? "6 6" : undefined} />;
      })}
    </svg>
  </>
);

const JoinFace: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 50, top: 42 }}>
    <LitWords
      f={f}
      size={78}
      width={920}
      lineHeight={1.12}
      words={[
        { text: "Put", at: w(68) },
        { text: "them", at: w(69) },
        { text: "together...", at: w(70) },
      ]}
    />
    <LitWords
      f={f}
      size={78}
      width={920}
      lineHeight={1.12}
      words={[
        { text: "and", at: w(71) },
        { text: "the", at: w(72) },
        { text: "last", at: w(73) },
        { text: "tile", at: w(74) },
        { text: "fills", at: w(75) },
        { text: "itself.", at: w(76) },
      ]}
    />
  </div>
);

const BrandFace: React.FC<{ f: number }> = ({ f }) => {
  const p = soft(f, BRAND.mailinfra - 2);
  return (
    <>
      <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", left: 50, top: 40, width: 360, opacity: p, transform: `translateY(${(1 - p) * 10}px)` }} />
      <div style={{ position: "absolute", left: 50, top: 142 }}>
        <LitWords
          f={f}
          size={76}
          width={920}
          words={[
            { text: "builds", at: BRAND.builds },
            { text: "every", at: BRAND.every },
            { text: "tile", at: BRAND.tile },
            { text: "for", at: w(82) },
            { text: "you.", at: BRAND.you },
          ]}
        />
      </div>
    </>
  );
};

const FLIPS = [MOVE.out - 2, BRAND.mailinfra - 8];

const HeadTile: React.FC<{ f: number }> = ({ f }) => {
  const { dim, lift } = focusOf(f, "t0");
  let sy = 1;
  let face = 0;
  FLIPS.forEach((at, i) => {
    if (f >= at) face = i + 1;
    if (f >= at - 7 && f < at + 7) {
      const p = (f - (at - 7)) / 14;
      sy = Math.max(0.02, Math.abs(Math.cos(Math.PI * p)));
      face = p < 0.5 ? i : i + 1;
    }
  });
  const r = TILES.t0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: `${r.x + r.w / 2}px ${r.y + r.h / 2}px`, transform: `scaleY(${sy})` }}>
      <GlassTile r={r} material="glass" lift={lift} dim={Math.max(dim, (1 - sy) * 0.6)} glow={BG.blue} glowAmt={face === 2 ? 0.35 * soft(f, BRAND.mailinfra) : 0}>
        {face === 0 ? <HeadlineFace f={f} /> : face === 1 ? <JoinFace f={f} /> : <BrandFace f={f} />}
      </GlassTile>
    </div>
  );
};

const BrandMark: React.FC<{ f: number; r: Rect; k: Key }> = ({ f, r, k }) => {
  const p = brandCheck(f, k);
  if (p <= 0.001) return null;
  return <Check x={r.x + r.w - 64} y={r.y - 26} p={p} size={52} bg={BG.brand} />;
};

const DECOR: { r: Rect; kind: "invoice" | "domain" | "warm" | "dial" | "switch" | "reply"; m: "glass" | "silver" | "graphite" }[] = [
  { r: { x: 0, y: -250, w: 316, h: 226 }, kind: "domain", m: "graphite" },
  { r: { x: 340, y: -250, w: 320, h: 226 }, kind: "switch", m: "glass" },
  { r: { x: 684, y: -250, w: 316, h: 226 }, kind: "invoice", m: "glass" },
  { r: { x: 0, y: 1676, w: 316, h: 240 }, kind: "reply", m: "glass" },
  { r: { x: 340, y: 1676, w: 320, h: 240 }, kind: "dial", m: "graphite" },
  { r: { x: 684, y: 1676, w: 316, h: 240 }, kind: "warm", m: "glass" },
];

const Decor: React.FC = () => (
  <>
    {DECOR.map((d, i) => (
      <GlassTile key={i} r={d.r} material={d.m} dim={0.55}>
        <div style={{ position: "absolute", left: d.r.w / 2 - 55, top: d.r.h / 2 - 55, opacity: 0.8 }}>
          <MiniGlyph kind={d.kind} size={110} />
        </div>
      </GlassTile>
    ))}
  </>
);

const Grid: React.FC<{ f: number }> = ({ f }) => {
  const t1 = focusOf(f, "t1");
  const t2 = focusOf(f, "t2");
  const t3 = focusOf(f, "t3");
  const t4 = focusOf(f, "t4");
  const t5 = focusOf(f, "t5");
  const t6 = focusOf(f, "t6");
  const redGlow = f < ONE.not ? 0 : 0.7 * prog(f, ONE.not, ONE.not + 8) - 0.35 * prog(f, ONE.not + 20, ONE.not + 50);
  const greenGlow = f < FIVE.all ? 0 : 0.9 * prog(f, FIVE.all - 2, FIVE.all + 8) - 0.45 * prog(f, FIVE.all + 24, FIVE.all + 60);
  const rise = prog(f, JOIN.fills - 4, JOIN.fills + 14, EASE.out);
  const inner = prog(f, JOIN.and, JOIN.fills, EASE.inOut);
  const sixGlow = f < JOIN.fills ? inner * 0.6 : 0.6 * (1 - prog(f, JOIN.fills + 10, JOIN.fills + 40)) + (f >= REPLY.replies ? 0.4 * soft(f, REPLY.replies) : 0);
  return (
    <>
      <Decor />
      {f < MOVE.hero ? <HeadTile f={f} /> : null}
      <GlassTile r={TILES.t1} lift={t1.lift} dim={t1.dim} glow={BG.red} glowAmt={Math.max(0, redGlow)} sheen={sheenOf(f, "t1")}>
        <TileOne f={f} />
      </GlassTile>
      <GlassTile r={TILES.t2} material="silver" lift={t2.lift} dim={t2.dim} sheen={sheenOf(f, "t2")}>
        <TileTwo f={f} />
      </GlassTile>
      <GlassTile r={TILES.t3} lift={t3.lift} dim={t3.dim} glow={BG.amber} glowAmt={0.4 * prog(f, THREE.more, THREE.more + 12) - 0.25 * prog(f, THREE.more + 30, THREE.more + 60)} sheen={sheenOf(f, "t3")}>
        <TileThree f={f} />
      </GlassTile>
      <EmptySlot f={f} r={TILES.t6} dim={t6.dim} />
      {inner > 0 && rise < 1 ? (
        <div style={{ position: "absolute", left: TILES.t6.x + 18, top: TILES.t6.y + 18, width: TILES.t6.w - 36, height: TILES.t6.h - 36, borderRadius: 32, background: `radial-gradient(ellipse at 50% 50%, rgba(140,190,255,${0.35 * inner}) 0%, rgba(140,190,255,0) 70%)` }} />
      ) : null}
      {rise > 0 ? (
        <div style={{ position: "absolute", left: 0, top: 0, opacity: clamp01(rise * 2), transformOrigin: `${TILES.t6.x + TILES.t6.w / 2}px ${TILES.t6.y + TILES.t6.h / 2}px`, transform: `scale(${0.93 + 0.07 * rise})` }}>
          <GlassTile r={TILES.t6} lift={Math.max(t6.lift, (1 - rise) * 0.5)} dim={t6.dim} glow={BG.blue} glowAmt={sixGlow}>
            <TileSix f={f} />
          </GlassTile>
        </div>
      ) : null}
      <GlassTile r={TILES.t4} material="graphite" lift={t4.lift} dim={t4.dim} sheen={sheenOf(f, "t4")}>
        <TileFour f={f} />
      </GlassTile>
      <GlassTile r={TILES.t5} lift={t5.lift} dim={t5.dim} glow={BG.green} glowAmt={Math.max(0, greenGlow)} sheen={sheenOf(f, "t5")}>
        <TileFive f={f} />
      </GlassTile>
      {(["t1", "t2", "t3", "t4", "t5", "t6"] as Key[]).map((k) => (
        <BrandMark key={k} f={f} r={TILES[k]} k={k} />
      ))}
    </>
  );
};

const HERO_TO: Rect = { x: 28, y: 56, w: 1024, h: 1808 };
const MINI: ("invoice" | "domain" | "warm" | "dial" | "switch" | "reply")[] = ["invoice", "domain", "warm", "dial", "switch", "reply"];

const Hero: React.FC<{ f: number }> = ({ f }) => {
  if (f < MOVE.hero) return null;
  const from = toScreen(TILES.t0, camAt(MOVE.hero, CAMS));
  const p = prog(f, MOVE.hero, MOVE.hero + 28, EASE.inOut);
  const r: Rect = { x: lerp(from.x, HERO_TO.x, p), y: lerp(from.y, HERO_TO.y, p), w: lerp(from.w, HERO_TO.w, p), h: lerp(from.h, HERO_TO.h, p) };
  const oldFace = 1 - prog(f, MOVE.hero + 2, MOVE.hero + 10);
  const start = settle(f, CTA.start);
  const url = pop(f, CTA.url - 2);
  const offer = CTA.pay;
  const drift = 1 + Math.max(0, f - (MOVE.hero + 28)) * 0.00006;
  const sheen = ((f - MOVE.hero) % 150) / 150;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", inset: 0, background: `rgba(6,7,9,${0.55 * p})` }} />
      <GlassTile r={r} material="glass" lift={0.6 + 0.4 * p} radius={lerp(46, 64, p)} glow={BG.blue} glowAmt={0.35 * (1 - p) + 0.18 * p} sheen={sheen * 1.4 - 0.2}>
        {oldFace > 0 ? (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1000, height: 270, opacity: oldFace, transform: `scale(${r.w / 1000})`, transformOrigin: "0 0" }}>
            <BrandFace f={f} />
          </div>
        ) : null}
        {p > 0.1 ? (
          <div style={{ position: "absolute", left: 0, top: 0, width: HERO_TO.w, height: HERO_TO.h, transform: `scale(${drift})`, transformOrigin: "50% 30%", opacity: prog(f, MOVE.hero + 4, MOVE.hero + 12) }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1100, background: "radial-gradient(ellipse 70% 60% at 30% 30%, rgba(76,143,224,0.22) 0%, rgba(76,143,224,0) 70%)" }} />
            <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", left: 64, top: 228, width: 390, opacity: prog(f, MOVE.hero + 4, MOVE.hero + 14) }} />
            <div style={{ position: "absolute", left: 58, top: 352, fontFamily: FONT.display, fontWeight: 700, fontSize: 184, letterSpacing: "-0.05em", color: BG.text, lineHeight: 1, whiteSpace: "nowrap" }}>
              {["Start", "free"].map((t, i) => {
                const q = settle(f, Math.min(CTA.start, MOVE.hero + 10) + i * 4);
                return (
                  <span key={t} style={{ display: "inline-block", marginRight: "0.22em", transform: `translateY(${(1 - q) * 60}px)`, opacity: clamp01(q * 1.5) }}>
                    {t}
                  </span>
                );
              })}
            </div>
            <div style={{ position: "absolute", left: 64, top: 596, opacity: clamp01(url * 1.5), transform: `scale(${0.8 + 0.2 * url})`, transformOrigin: "0 50%", padding: "22px 52px", borderRadius: 70, background: `linear-gradient(180deg, #3C86D6 0%, ${BG.brand} 100%)`, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.35), 8px 16px 34px rgba(0,0,0,0.45), 0 0 40px rgba(76,143,224,0.45)", fontFamily: FONT.ui, fontWeight: 650, fontSize: 80, letterSpacing: "-0.02em", color: "#FFFFFF", whiteSpace: "nowrap" }}>
              mailinfra.co
            </div>
            <div style={{ position: "absolute", left: 64, top: 830 }}>
              <LitWords
                f={f}
                size={110}
                width={960}
                dim="rgba(245,245,247,0)"
                words={[
                  { text: "Pay", at: offer },
                  { text: "once", at: CTA.once },
                  { text: "it", at: CTA.it },
                  { text: "works.", at: CTA.works },
                ]}
              />
            </div>
            <div style={{ position: "absolute", left: 64, top: 1010, width: 220, height: 6, borderRadius: 3, background: BG.green, transformOrigin: "0 50%", transform: `scaleX(${prog(f, CTA.works, CTA.works + 14)})`, boxShadow: `0 0 14px ${BG.green}` }} />
            {MINI.map((k, i) => {
              const q = soft(f, MOVE.hero + 6 + i * 3);
              const col = i % 3;
              const row = Math.floor(i / 3);
              const x = 56 + col * 310;
              const y = 1110 + row * 330;
              const isReply = k === "reply";
              const pulse = isReply ? 0.5 + 0.5 * Math.sin(f / 9) : 0;
              return (
                <div key={k} style={{ position: "absolute", left: x, top: y + (1 - q) * 50, width: 290, height: 300, opacity: q, borderRadius: 40, background: isReply ? "linear-gradient(160deg, rgba(76,143,224,0.35) 0%, rgba(76,143,224,0.12) 100%)" : "linear-gradient(160deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 100%)", boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.22), 8px 14px 26px rgba(0,0,0,0.45)${isReply ? `, 0 0 ${18 + pulse * 18}px rgba(76,143,224,0.5)` : ""}` }}>
                  <div style={{ position: "absolute", left: 85, top: 90 }}>
                    <MiniGlyph kind={k} size={120} />
                  </div>
                  <Check x={214} y={22} p={q} size={50} bg={isReply ? BG.blue : BG.green} />
                </div>
              );
            })}
          </div>
        ) : null}
      </GlassTile>
    </div>
  );
};

export const EveryTile: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, CAMS);
  const showCaps = (f >= HOOK.one - 3 && f < MOVE.out + 8) || (f >= MOVE.reply + 10 && f < MOVE.back + 4);
  return (
    <AbsoluteFill style={{ background: BG.surface, overflow: "hidden" }}>
      <Preload />
      <Surface cam={cam} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: camCss(cam) }}>
        <Grid f={f} />
      </div>
      <Hero f={f} />
      {showCaps ? <Captions f={f} words={words} voAt={VO_AT} y={1190} size={54} color={BG.text} dim="rgba(245,245,247,0.4)" panel="rgba(14,15,18,0.86)" max={5} /> : null}
      <Vignette strength={0.4} />
      <Grain f={f} opacity={0.1} />
    </AbsoluteFill>
  );
};
