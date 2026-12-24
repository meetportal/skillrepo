import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  DayDots,
  Envelope,
  FeedRow,
  Flash,
  Gauge,
  MailinfraPanel,
  MailScreen,
  N,
  ReplyCard,
  ScreenWall,
  shake,
  Slab,
  Stamp,
  Stinger,
  Super,
  Ticker,
  TopBand,
  Window,
  type WallChange,
} from "../kits/breaking-news-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette } from "../kits/premium";
import { BRAND, CHECK, DAY, DURATION, FIX, lineAt, MAIN, OFFER, OPEN, SPLIT, TAAZA, TRUTH, TURN, WALL } from "./timing";

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const push = (f: number, from: number, to: number, amount = 0.025) => 1 + amount * tween(f, from, to, EASE.inOut);

const Abs: React.FC<{ x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, ...style }}>{children}</div>
);

const Open: React.FC<{ f: number }> = ({ f }) => {
  const news = snap(f, OPEN.news);
  const chip = settle(f, -8);
  return (
    <Window f={f} tone="red" push={push(f, 0, WALL.cut)}>
      {Array.from({ length: 16 }, (_, i) => {
        const a = random(`oa${i}`) * Math.PI * 2;
        const life = 40;
        const k = (f + random(`ok${i}`) * life) % life;
        const d = 80 + (k / life) * 620;
        return <Envelope key={i} w={70 + random(`os${i}`) * 40} color={N.cream} line={N.redDeep} style={{ position: "absolute", left: 500 + Math.cos(a) * d - 50, top: 330 + Math.sin(a) * d * 0.8 - 30, opacity: Math.min(1, k / 6) * (1 - k / life), transform: `rotate(${a * 40}deg)` }} />;
      })}
      <Abs x={40} y={150}>
        <Slab f={f} at={-3} faces={["BREAKING", "NEWS", "BREAKING", "NEWS"]} />
      </Abs>
      <Abs x={190} y={385} style={{ transform: `scaleX(${Math.min(1, news)})`, transformOrigin: "50% 50%" }}>
        <div style={{ width: 620, height: 140, background: `linear-gradient(180deg, ${N.gold}, ${N.goldDeep})`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 780, fontSize: 118, color: N.ink, letterSpacing: "0.02em", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>NEWS</div>
      </Abs>
      <Abs x={0} y={590} w={1000} style={{ display: "flex", justifyContent: "center", opacity: Math.min(1, chip * 1.5), transform: `translateY(${(1 - chip) * 40}px)` }}>
        <div style={{ background: N.ink, border: `4px solid ${N.gold}`, borderRadius: 14, padding: "14px 34px 20px", fontFamily: FONT.display, fontWeight: 700, fontSize: 76, color: N.cream, letterSpacing: "-0.03em" }}>
          Emails kahan <span style={{ color: N.gold }}>gayi?</span>
        </div>
      </Abs>
    </Window>
  );
};

const ITEMS = ["Cold email", "Invoice", "Client reply", "Proposal", "Team update", "Follow-up"];

const Wall: React.FC<{ f: number }> = ({ f }) => {
  const drop = snap(f, WALL.slam - 6);
  const pre = f < WALL.slam - 4;
  return (
    <Window f={f} tone="red" push={push(f, WALL.cut, SPLIT.cut, 0.02)}>
      {ITEMS.map((item, i) => {
        const c = i % 2;
        const r = Math.floor(i / 2);
        const order = [0, 1, 3, 2, 4, 5][i]!;
        return (
          <Abs key={item} x={8 + c * 496} y={150 + r * 214}>
            <MailScreen f={f} flipAt={WALL.slam + 2 + order * 3} item={item} w={488} h={206} />
          </Abs>
        );
      })}
      {pre ? (
        <Abs x={30} y={22} w={940}>
          <div style={{ height: 108, borderRadius: 10, background: N.white, display: "flex", alignItems: "center", gap: 20, padding: "0 30px", fontFamily: FONT.display, fontWeight: 720, fontSize: 60, color: N.ink, letterSpacing: "-0.03em", boxShadow: "8px 12px 22px rgba(0,0,0,0.4)" }}>
            <Envelope w={74} color={N.cream} line={N.ink} />
            willowrig.co <span style={{ color: N.grey, fontWeight: 600 }}>bhej raha hai</span>
          </div>
        </Abs>
      ) : (
        <Abs x={40} y={14} style={{ transform: `translateY(${(1 - Math.min(1, drop)) * -260}px)` }}>
          <Slab f={f} at={WALL.slam - 10} faces={["BREAKING", "SPAM", "BREAKING", "SPAM"]} land={0} from={-2} w={920} h={124} size={100} />
        </Abs>
      )}
    </Window>
  );
};

const Split: React.FC<{ f: number }> = ({ f }) => {
  const rows = [
    { tag: "SALES", item: "Cold email" },
    { tag: "ACCOUNTS", item: "Invoice" },
    { tag: "CLIENTS", item: "Client reply" },
  ];
  return (
    <Window f={f} tone="red" push={push(f, SPLIT.cut, CHECK.cut, 0.02)}>
      {rows.map((r, i) => (
        <Abs key={r.tag} x={0} y={20 + i * 258}>
          <FeedRow f={f} at={SPLIT.rows[i]!} enterAt={SPLIT.cut - 14 + i * 2} tag={r.tag} item={r.item} sub="willowrig.co" kind="spam" travel={20} />
        </Abs>
      ))}
    </Window>
  );
};

const Check: React.FC<{ f: number }> = ({ f }) => {
  const second = f >= CHECK.q2 - 8;
  const at = second ? CHECK.q2 - 8 : CHECK.cut - 10;
  const no = second ? CHECK.no2 : CHECK.no1;
  const tickAt = second ? CHECK.q2 - 8 : CHECK.cut;
  const p = settle(f, at);
  const lines = second
    ? [
        ["Priya Nair", "Head of Sales, Kestrel"],
        ["Daniel Okafor", "Founder, Linden"],
        ["Maya Chen", "Ops lead"],
        ["Arjun Mehta", "Growth"],
      ]
    : [
        ["Subject", "quick question about onboarding"],
        ["Hi Priya,", "saw Kestrel is hiring"],
        ["Short ask", "worth a quick chat?"],
        ["Sign-off", "Sam, Willowrig"],
      ];
  return (
    <Window f={f} tone="navy" push={push(f, CHECK.cut, TRUTH.cut, 0.02)}>
      <Abs x={50} y={34} style={{ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px)` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 112, color: N.cream, letterSpacing: "-0.045em", lineHeight: 1 }}>
          {second ? "List" : "Copy"} <span style={{ color: N.gold }}>kharab thi?</span>
        </div>
      </Abs>
      <Abs x={40} y={178} w={920}>
        <div style={{ background: N.white, borderRadius: 18, padding: "18px 34px", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)", transform: `translateY(${(1 - p) * 80}px)` }}>
          {lines.map(([a, b], i) => {
            const ok = f >= tickAt + 10 + i * 8;
            return (
              <div key={a} style={{ display: "flex", alignItems: "center", gap: 20, padding: "13px 0", borderBottom: i < 3 ? "2px solid rgba(22,7,10,0.08)" : "none" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: FONT.ui, fontWeight: 740, fontSize: 46, color: N.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{a}</div>
                  <div style={{ fontFamily: FONT.ui, fontWeight: 550, fontSize: 40, color: N.grey }}>{b}</div>
                </div>
                <div style={{ width: 66, height: 66, borderRadius: 33, background: ok ? N.green : "#E7E2EA", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ok ? Math.min(1.1, snap(f, tickAt + 10 + i * 8)) : 1})` }}>
                  <svg width={36} height={36} viewBox="0 0 36 36">
                    <path d="M7 19 L15 27 L30 10" fill="none" stroke={N.white} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </Abs>
      <Stamp f={f} at={no} text="NAHI" color={N.green} x={560} y={500} rot={-9} size={170} />
    </Window>
  );
};

const CHIPS = ["Cold email", "Invoice", "Client replies"];

const Truth: React.FC<{ f: number }> = ({ f }) => {
  const red = f >= TRUTH.domain;
  const plate = settle(f, TRUTH.cut - 6);
  const hit = snap(f, TRUTH.domain);
  const lineCol = red ? N.red : N.gold;
  const xs = [175, 500, 825];
  return (
    <Window f={f} tone={red ? "red" : "navy"} push={push(f, TRUTH.cut, DAY.cut, 0.025)}>
      <svg width={1000} height={794} style={{ position: "absolute", left: 0, top: 0 }}>
        {xs.map((x, i) => {
          const d = `M ${x} 150 C ${x} 300, 500 260, 500 430`;
          const len = 420;
          const p = tween(f, TRUTH.cut + 2 + i * 4, TRUTH.cut + 2 + i * 4 + 22, EASE.inOut);
          if (p <= 0.01) return null;
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={30} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform="translate(5 8)" />
              <path d={d} fill="none" stroke={lineCol} strokeWidth={26} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
              {red && <circle r={14} fill={N.white} cx={x + (500 - x) * (((f - TRUTH.domain) * 0.04 + i * 0.3) % 1)} cy={150 + 280 * (((f - TRUTH.domain) * 0.04 + i * 0.3) % 1)} />}
            </g>
          );
        })}
      </svg>
      {CHIPS.map((c, i) => {
        const p = settle(f, TRUTH.cut - 10 + i * 3);
        return (
          <Abs key={c} x={xs[i]! - 160} y={56} w={320} style={{ display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * -30}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: N.white, borderRadius: 14, padding: "12px 18px", boxShadow: "6px 10px 18px rgba(0,0,0,0.4)", fontFamily: FONT.ui, fontWeight: 740, fontSize: 40, color: N.ink, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
              <Envelope w={48} color={N.cream} line={N.ink} />
              {c}
            </div>
          </Abs>
        );
      })}
      <Abs x={60} y={420} w={880} style={{ opacity: Math.min(1, plate * 1.4), transform: `scale(${0.9 + 0.1 * plate + (red ? (1 - Math.min(1, hit)) * 0.12 : 0)})` }}>
        <div style={{ height: 200, borderRadius: 20, background: red ? N.red : N.ink, border: `8px solid ${N.gold}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, fontFamily: FONT.display, fontWeight: 740, fontSize: 124, color: N.white, letterSpacing: "-0.045em", boxShadow: "12px 18px 34px rgba(0,0,0,0.5)" }}>
          willowrig.co
        </div>
      </Abs>
      <Stamp f={f} at={TRUTH.domain + 6} text="KHATRA" color={N.red} x={500} y={710} rot={-5} size={110} />
    </Window>
  );
};

const Day: React.FC<{ f: number }> = ({ f }) => {
  const speed = 0.15 + 0.85 * tween(f, DAY.pour, DAY.over, EASE.in);
  const card = settle(f, DAY.cut - 10);
  const over = f >= DAY.over;
  return (
    <Window f={f} tone="red" push={push(f, DAY.cut, TURN.cut, 0.025)}>
      <Abs x={40} y={40} style={{ transform: `translateY(${(1 - card) * 50}px)`, opacity: Math.min(1, card * 1.5) }}>
        <div style={{ width: 430, height: 390, borderRadius: 20, background: N.white, overflow: "hidden", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>
          <div style={{ height: 120, background: N.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 84, color: N.gold, letterSpacing: "0.02em" }}>AAJ</div>
          <div style={{ padding: "22px 30px", fontFamily: FONT.ui, fontWeight: 740, fontSize: 52, color: N.ink, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            Poori list
            <div style={{ fontWeight: 600, fontSize: 40, color: N.grey, marginTop: 8 }}>ek hi din mein</div>
            <div style={{ fontWeight: 600, fontSize: 40, color: N.red, marginTop: 4 }}>willowrig.co se</div>
          </div>
        </div>
      </Abs>
      <Abs x={540} y={70} style={{ opacity: Math.min(1, card * 1.5) }}>
        <Gauge f={f} value={speed} label="RAFTAAR" size={410} />
      </Abs>
      {Array.from({ length: 24 }, (_, i) => {
        const at = DAY.pour + i * 1.0;
        if (f < at) return null;
        const p = tween(f, at, at + 14, EASE.in);
        const col = i % 7;
        const row = Math.floor(i / 7);
        const x = 10 + col * 135 + (row % 2) * 50 + random(`dx${i}`) * 20;
        const y = 690 - row * 62 - random(`dy${i}`) * 14;
        return <Envelope key={i} w={150} color={over ? "#FFD9D4" : N.cream} line={over ? N.red : N.ink} style={{ position: "absolute", left: x, top: -120 + (y + 120) * p, transform: `rotate(${(random(`dr${i}`) - 0.5) * 40}deg)` }} />;
      })}
      <Stamp f={f} at={DAY.over} text="BAHUT TEZ" color={N.red} x={500} y={560} rot={-7} size={120} />
    </Window>
  );
};

const Turn: React.FC<{ f: number }> = ({ f }) => {
  const a = settle(f, TURN.cut + 6);
  const b = settle(f, TURN.title);
  const line = tween(f, TURN.title + 6, TURN.title + 26, EASE.inOut);
  return (
    <Window f={f} tone="navy" push={push(f, TURN.cut, FIX.cut, 0.03)}>
      <Abs x={60} y={70} style={{ transform: `scaleX(${Math.min(1, snap(f, TURN.cut + 2))})`, transformOrigin: "0 50%" }}>
        <div style={{ background: N.gold, borderRadius: 10, padding: "8px 24px 12px", fontFamily: FONT.display, fontWeight: 760, fontSize: 48, color: N.ink, letterSpacing: "0.03em" }}>KHAAS RIPORT</div>
      </Abs>
      <Abs x={56} y={180}>
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 220, color: N.white, letterSpacing: "-0.05em", lineHeight: 0.95, transform: `translateY(${(1 - a) * 60}px)`, opacity: Math.min(1, a * 1.5) }}>Sahi</div>
        <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 250, color: N.gold, letterSpacing: "-0.01em", lineHeight: 0.95, transform: `translateY(${(1 - b) * 60}px)`, opacity: Math.min(1, b * 1.5) }}>tareeka</div>
        <div style={{ height: 14, width: 700 * line, background: N.gold, borderRadius: 7, marginTop: 6 }} />
      </Abs>
      {Array.from({ length: 3 }, (_, i) => {
        const k = (f - TURN.cut + i * 36) % 108;
        const x = -160 + (k / 108) * 1300;
        return <Envelope key={i} w={130} color={N.cream} line={N.navy} style={{ position: "absolute", left: x, top: 660 }} />;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, height: 6, background: "rgba(244,182,46,0.6)" }} />
    </Window>
  );
};

const Fix: React.FC<{ f: number }> = ({ f }) => (
  <Window f={f} tone="navy" push={push(f, FIX.cut, MAIN.cut, 0.02)}>
    {DOMAINS.map((d, i) => (
      <Abs key={d} x={0} y={20 + i * 258}>
        <FeedRow f={f} at={FIX.rows[i]!} enterAt={FIX.cut - 14 + i * 2} tag={d} item="Cold email" sub={["Priya Nair", "Daniel Okafor", "Maya Chen"][i]!} kind="inbox" travel={34} repeat={3} every={48} tagColor={N.gold}>
          <Abs x={470} y={2}>
            <div style={{ opacity: tween(f, FIX.warm - 6, FIX.warm + 4) }}>
              <DayDots f={f} at={FIX.warm + i * 4} every={6} label="Warm-up" />
            </div>
          </Abs>
        </FeedRow>
      </Abs>
    ))}
  </Window>
);

const Main: React.FC<{ f: number }> = ({ f }) => {
  const p = settle(f, MAIN.cut - 10);
  const rows: [string, boolean][] = [
    ["Invoice", true],
    ["Client replies", true],
    ["Cold email", false],
  ];
  return (
    <Window f={f} tone="navy" push={push(f, MAIN.cut, TAAZA.cut, 0.02)}>
      <Abs x={50} y={40} w={900} style={{ transform: `translateY(${(1 - p) * 50}px)`, opacity: Math.min(1, p * 1.5) }}>
        <div style={{ height: 200, borderRadius: 20, background: N.ink, border: `8px solid ${N.gold}`, display: "flex", alignItems: "center", gap: 28, padding: "0 40px", boxShadow: "12px 18px 34px rgba(0,0,0,0.5)" }}>
          <svg width={110} height={130} viewBox="0 0 110 130">
            <path d="M55 6 L102 24 L102 62 Q102 104 55 124 Q8 104 8 62 L8 24 Z" fill={f >= MAIN.shield ? N.green : N.gold} stroke={N.white} strokeWidth={6} />
            <path d="M32 66 L49 83 L80 48" fill="none" stroke={N.white} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={f >= MAIN.shield ? 1 : 0} />
          </svg>
          <div style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 112, color: N.white, letterSpacing: "-0.045em" }}>willowrig.co</div>
        </div>
      </Abs>
      {rows.map(([label, ok], i) => {
        const r = settle(f, MAIN.cut - 4 + i * 5);
        return (
          <Abs key={label} x={50} y={290 + i * 160} w={900} style={{ transform: `translateX(${(1 - r) * 60}px)`, opacity: Math.min(1, r * 1.5) }}>
            <div style={{ height: 132, borderRadius: 16, background: ok ? N.white : "rgba(255,255,255,0.1)", border: ok ? "none" : `4px dashed ${N.red}`, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", boxShadow: ok ? "8px 12px 22px rgba(0,0,0,0.4)" : "none" }}>
              <Envelope w={84} color={ok ? N.cream : "transparent"} line={ok ? N.ink : N.red} />
              <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 740, fontSize: 52, color: ok ? N.ink : "#FF8A8A", letterSpacing: "-0.02em", textDecoration: ok ? "none" : "line-through", textDecorationThickness: 6 }}>{label}</div>
              <div style={{ background: ok ? N.green : N.red, color: N.white, borderRadius: 12, padding: "8px 20px", fontFamily: FONT.ui, fontWeight: 740, fontSize: 40 }}>{ok ? "Inbox" : "Yahan se nahi"}</div>
            </div>
          </Abs>
        );
      })}
      <Stamp f={f} at={MAIN.shield} text="SURAKSHIT" color={N.green} x={720} y={258} rot={-6} size={70} />
    </Window>
  );
};

const Taaza: React.FC<{ f: number }> = ({ f }) => {
  const up = tween(f, TAAZA.reply - 14, TAAZA.reply + 4, EASE.inOut);
  return (
    <Window f={f} tone="green" push={push(f, TAAZA.cut, BRAND.cut, 0.02)}>
      <Abs x={30} y={300 - up * 280} style={{ transform: `scale(${1 - up * 0.2})`, transformOrigin: "50% 0" }}>
        <Slab f={f} at={TAAZA.cut - 4} faces={["TAAZA KHABAR", "REPLY", "TAAZA KHABAR", "REPLY"]} land={0} from={-2} w={940} h={190} size={112} color={N.green} />
      </Abs>
      <Abs x={40} y={220}>
        <ReplyCard f={f} at={TAAZA.reply} name="Priya Nair" role="Head of Sales, Kestrel" subject="Re: quick question about onboarding" body="Haan, interested hoon. Kal call karein?" to="sam@trywillowrig.com" />
      </Abs>
    </Window>
  );
};

const Brand: React.FC<{ f: number }> = ({ f }) => (
  <Window f={f} tone="navy" push={push(f, BRAND.cut, OFFER.cut, 0.02)}>
    <Abs x={40} y={40}>
      <MailinfraPanel f={f} at={BRAND.cut - 8} domains={DOMAINS} every={7} />
    </Abs>
    <Abs x={40} y={640} w={920} style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 46, color: N.cream, letterSpacing: "-0.02em", marginRight: 10 }}>Replies</div>
      {Array.from({ length: 5 }, (_, i) => {
        const p = Math.min(1, snap(f, BRAND.logo + i * 6));
        return (
          <div key={i} style={{ width: 120, height: 96, borderRadius: 14, background: N.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: "6px 10px 18px rgba(0,0,0,0.4)" }}>
            <Envelope w={74} color={N.white} line={N.greenDeep} />
          </div>
        );
      })}
    </Abs>
  </Window>
);

const Offer: React.FC<{ f: number }> = ({ f }) => {
  const a = settle(f, OFFER.free - 2);
  const b = settle(f, OFFER.start - 2);
  const url = snap(f, OFFER.url);
  const pay = settle(f, OFFER.pay);
  const kare = tween(f, OFFER.kare, OFFER.kare + 12, EASE.out);
  const s = 1 + 0.02 * tween(f, OFFER.cut, DURATION, EASE.inOut);
  const word = (p: number): React.CSSProperties => ({ transform: `translateY(${(1 - Math.min(1, p)) * 60}px)`, opacity: Math.min(1, p * 1.6) });
  return (
    <div style={{ position: "absolute", left: 24, top: 262, width: 1032, height: 1034, borderRadius: 16, background: `linear-gradient(135deg, ${N.gold}, ${N.goldDeep} 60%, ${N.gold})`, boxShadow: "12px 20px 40px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", left: 10, top: 10, right: 10, bottom: 10, borderRadius: 10, overflow: "hidden", background: `radial-gradient(circle at 40% 30%, #B3121D 0%, ${N.maroon} 80%)` }}>
        <div style={{ position: "absolute", left: -600, top: -700, width: 2300, height: 2300, background: `repeating-conic-gradient(from ${f * 0.12}deg at 50% 50%, rgba(255,255,255,0.06) 0deg 7deg, rgba(255,255,255,0) 7deg 18deg)` }} />
        <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: "30% 40%" }}>
          <Abs x={54} y={50} style={{ transform: `scaleX(${Math.min(1, snap(f, OFFER.cut))})`, transformOrigin: "0 50%" }}>
            <div style={{ background: N.gold, borderRadius: 10, padding: "8px 24px 12px", fontFamily: FONT.display, fontWeight: 760, fontSize: 48, color: N.ink, letterSpacing: "0.03em" }}>TAAZA KHABAR</div>
          </Abs>
          <Abs x={54} y={150}>
            <div style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 164, lineHeight: 0.98, letterSpacing: "-0.05em", color: N.white }}>
              <div style={word(a)}>Free mein</div>
              <div style={{ ...word(b), color: N.gold }}>start karo</div>
            </div>
          </Abs>
          <Abs x={54} y={515} style={{ transform: `scale(${0.6 + 0.4 * Math.min(1, url)})`, transformOrigin: "0 50%", opacity: Math.min(1, url * 2) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22, background: N.white, borderRadius: 18, padding: "14px 34px 20px", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)", fontFamily: FONT.display, fontWeight: 760, fontSize: 108, color: N.ink, letterSpacing: "-0.045em" }}>
              <Envelope w={96} color={N.gold} line={N.ink} />
              mailinfra.co
            </div>
          </Abs>
          <Abs x={54} y={712} style={word(pay)}>
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 120, lineHeight: 1.02, letterSpacing: "-0.045em", color: N.white }}>
              Paise tab,
              <br />
              jab{" "}
              <span style={{ position: "relative", color: kare > 0 ? N.gold : N.white }}>
                kaam kare
                <span style={{ position: "absolute", left: 0, bottom: -4, height: 12, width: `${kare * 100}%`, background: N.gold, borderRadius: 6 }} />
              </span>
            </div>
          </Abs>
          <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", right: 56, top: 58, width: 250, opacity: tween(f, OFFER.cut + 6, OFFER.cut + 20) }} />
        </div>
      </div>
    </div>
  );
};

const scene = (f: number) => {
  if (f < WALL.cut) return { el: <Open f={f} />, tag: "BREAKING NEWS", text: "willowrig.co ki emails gayab", at: -10 };
  if (f < SPLIT.cut) return { el: <Wall f={f} />, tag: "BREAKING NEWS" };
  if (f < CHECK.cut) return { el: <Split f={f} />, tag: "BREAKING NEWS" };
  if (f < TRUTH.cut) return { el: <Check f={f} />, tag: "JAANCH", text: "Copy aur list ki jaanch", at: CHECK.cut - 8 };
  if (f < DAY.cut) return { el: <Truth f={f} />, tag: "KHULASA" };
  if (f < TURN.cut) return { el: <Day f={f} />, tag: "KHULASA" };
  if (f < FIX.cut) return { el: <Turn f={f} />, tag: "KHAAS RIPORT" };
  if (f < MAIN.cut) return { el: <Fix f={f} />, tag: "KHAAS RIPORT" };
  if (f < TAAZA.cut) return { el: <Main f={f} />, tag: "KHAAS RIPORT" };
  if (f < BRAND.cut) return f < TAAZA.reply - 3 ? { el: <Taaza f={f} />, tag: "TAAZA KHABAR", green: true, text: "Inbox se seedha update", at: TAAZA.cut - 4 } : { el: <Taaza f={f} />, tag: "TAAZA KHABAR", green: true };
  if (f < OFFER.cut) return { el: <Brand f={f} />, tag: "TAAZA KHABAR", green: true };
  return { el: <Offer f={f} />, tag: "", offer: true };
};

const WALL_CHANGES: WallChange[] = [
  { at: 0, mode: "live" },
  { at: WALL.slam, mode: "spam" },
  { at: TURN.cut, mode: "calm" },
  { at: TAAZA.reply, mode: "reply" },
];

const tickerFor = (f: number) => {
  if (f >= OFFER.cut) return { label: "ABHI", items: ["Free mein start karo", "mailinfra.co", "Paise tab, jab kaam kare"], at: OFFER.cut, color: N.redDeep };
  if (f >= TAAZA.reply) return { label: "TAAZA", items: ["Priya Nair ka reply aaya", "trywillowrig.com se bheja", "willowrig.co surakshit"], at: TAAZA.reply, color: N.greenDeep };
  if (f >= TURN.cut) return { label: "TAAZA", items: ["trywillowrig.com par warm-up jaari", "getwillowrig.io roz thode emails", "willowrig.email healthy"], at: TURN.cut, color: "#0E1A3F" };
  return { label: "BREAKING", items: ["willowrig.co ki saari emails spam mein", "Invoice bhi spam folder mein", "Client replies gayab", "Jaanch jaari"], at: 0, color: N.redDeep };
};

export const Breaking: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: N.ink }} />;
  const sc = scene(f);
  const line = lineAt(f);
  const tk = tickerFor(f);
  const hits = [
    { at: OPEN.land + 4, amp: 10 },
    { at: WALL.slam, amp: 26 },
    { at: CHECK.no1, amp: 9 },
    { at: CHECK.no2, amp: 9 },
    { at: TRUTH.domain, amp: 16 },
    { at: DAY.over, amp: 20 },
    { at: TAAZA.land, amp: 10 },
  ];
  return (
    <AbsoluteFill style={{ background: N.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: shake(f, hits) }}>
        <ScreenWall f={f} changes={WALL_CHANGES} top={230} />
        {sc.el}
        {!sc.offer && (
          <Super
            f={f}
            tag={sc.tag}
            tagColor={sc.green ? "#7BE0A4" : N.gold}
            at={sc.text ? sc.at ?? 0 : line?.at ?? 0}
            text={sc.text}
            words={sc.text ? undefined : line?.words}
            key={sc.text ? sc.tag : `l${line?.at}`}
          />
        )}
        <Ticker f={f} label={tk.label} items={tk.items} changeAt={tk.at} color={tk.color} y={sc.offer ? 1310 : 1306} />
        <TopBand f={f} logoAt={BRAND.logo} />
      </AbsoluteFill>
      <Flash f={f} at={WALL.slam} color="#FFE2D0" max={0.55} />
      <Flash f={f} at={TAAZA.reply} color="#E2FFE9" max={0.35} />
      <Stinger f={f} at={TURN.cut - 9} />
      <Stinger f={f} at={OFFER.cut - 9} />
      <Vignette strength={0.3} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
