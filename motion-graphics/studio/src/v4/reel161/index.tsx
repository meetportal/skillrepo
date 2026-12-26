import type { ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/vo/161-hinglish-paper-desk/words.json";
import {
  Banner,
  boil,
  CalendarPad,
  type CalPage,
  Card,
  ChaiCup,
  Desk,
  DeskLight,
  ease2,
  Envelope,
  Fibre,
  FlyingEnvelope,
  glide,
  Hand,
  hop,
  laptopDims,
  LimitDial,
  PAPER,
  PaperCaption,
  PaperClip,
  PaperHand,
  PaperLaptop,
  PaperPhone,
  Pencil,
  Preload,
  Stamp,
  Sticker,
  Sticky,
  Stroke,
  Thermo,
  twos,
} from "../kits/papercraft-desk-pro";
import { EASE, FONT, Grain, keys, typed, Vignette } from "../kits/premium";
import { BRAND, CAPTION_HIDE, CTA, DURATION, FROM, HIT, HOOK, LATER, LIMIT, MAIN, PLAN, RESET, SEND, SPLIT, VO_AT, WARM } from "./timing";

const BIG_W = 880;
const BIG = laptopDims(BIG_W);
const SMALL_W = 480;
const SMALL_DECK = 0.12;
const ROW_Y = [290, 605, 920];
const SMALL_LID = 0.52;
const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const CHAI = { x: 200, y: 1500, r: 108 };
const PHONE = { x: 640, y: 1372, w: 360, h: 640 };
const HAND_S = 1.5;
const MOVE_DOWN = SPLIT.alag - 8;

type CamKey = { at: number; dur: number; s: number; x: number; y: number };

const CAMS: CamKey[] = [
  { at: 0, dur: 1, s: 1.05, x: 540, y: 905 },
  { at: 1, dur: 60, s: 1.07, x: 540, y: 895 },
  { at: HOOK.chai - 6, dur: 26, s: 1.0, x: 520, y: 1040 },
  { at: HOOK.laptop - 4, dur: 26, s: 1.03, x: 540, y: 900 },
  { at: HOOK.badi - 8, dur: 32, s: 1.13, x: 545, y: 660 },
  { at: PLAN.aaj - 4, dur: 50, s: 1.0, x: 560, y: 880 },
  { at: PLAN.poori - 6, dur: 40, s: 1.04, x: 600, y: 900 },
  { at: FROM.aur - 6, dur: 36, s: 1.02, x: 540, y: 860 },
  { at: FROM.company - 10, dur: 40, s: 1.15, x: 520, y: 650 },
  { at: SEND.send - 10, dur: 30, s: 1.0, x: 540, y: 880 },
  { at: SEND.aur - 4, dur: 30, s: 0.9, x: 540, y: 960 },
  { at: HIT.bounce - 6, dur: 26, s: 1.0, x: 540, y: 820 },
  { at: HIT.aur - 6, dur: 40, s: 1.0, x: 700, y: 1340 },
  { at: RESET.ruko - 4, dur: 30, s: 0.88, x: 540, y: 1000 },
  { at: RESET.plan - 6, dur: 30, s: 1.02, x: 540, y: 880 },
  { at: MOVE_DOWN, dur: 44, s: 1.1, x: 540, y: 880 },
  { at: WARM.har, dur: 90, s: 1.105, x: 538, y: 879 },
  { at: LIMIT.limit - 4, dur: 80, s: 1.11, x: 538, y: 878 },
  { at: MAIN.main - 8, dur: 36, s: 1.03, x: 540, y: 870 },
  { at: MAIN.kaam, dur: 60, s: 1.06, x: 540, y: 860 },
  { at: LATER.do - 8, dur: 34, s: 1.0, x: 540, y: 900 },
  { at: LATER.desk - 6, dur: 30, s: 1.04, x: 540, y: 860 },
  { at: BRAND.yeh - 4, dur: 50, s: 1.02, x: 540, y: 950 },
  { at: CTA.free - 10, dur: 30, s: 1.0, x: 540, y: 960 },
  { at: CTA.free + 20, dur: DURATION - CTA.free - 20, s: 1.03, x: 540, y: 962 },
];

const camAt = (f: number) => {
  let cur = { s: CAMS[0]!.s, x: CAMS[0]!.x, y: CAMS[0]!.y };
  for (const k of CAMS) {
    if (f < k.at) break;
    const p = EASE.inOut(Math.min(1, (f - k.at) / Math.max(1, k.dur)));
    cur = { s: cur.s + (k.s - cur.s) * p, x: cur.x + (k.x - cur.x) * p, y: cur.y + (k.y - cur.y) * p };
  }
  return cur;
};

const shake = (f: number) => {
  const d = f - SEND.toofan + 6;
  if (d < 0 || d > 30) return { x: 0, y: 0 };
  const amp = 7 * (1 - d / 30);
  const b = boil(Math.floor(f / 2) * 4, "shake", amp);
  return { x: b.x, y: b.y };
};

const handX = (f: number) => {
  const t = twos(f);
  if (t < RESET.ruko) return -700;
  if (t < RESET.desk) return keys(t, [[RESET.ruko, -500], [RESET.ruko + 8, 130], [RESET.ruko + 12, 110]], EASE.out);
  return keys(t, [[RESET.desk, 110], [RESET.karo + 16, 1700]], EASE.inOut);
};

const sweepPush = (f: number, left: number) => {
  if (f < RESET.desk) return 0;
  const edge = handX(f) + 150 * HAND_S - 30;
  return Math.max(0, edge - left);
};

const swept = (f: number) => f > RESET.karo + 24;

const ENVS = Array.from({ length: 40 }, (_, k) => {
  const fromPile = k < 22;
  const ang = random(`ea${k}`) * Math.PI * 2;
  const dist = 330 + random(`ed${k}`) * 560;
  const tx = Math.max(40, Math.min(1040, 540 + Math.cos(ang) * dist * 0.85));
  const ty = Math.max(220, Math.min(1820, 820 + Math.sin(ang) * dist * 1.15));
  const palette = [PAPER.white, PAPER.cream, "#F4D9C6", "#DCE9F2", "#EADBC3"];
  return {
    id: `e${k}`,
    from: (fromPile ? [760 + k * 2.2, 1080 - k * 3] : [540, 660]) as [number, number],
    to: [tx, ty] as [number, number],
    at: SEND.aur + Math.round(k * 0.7),
    rest: (random(`er${k}`) - 0.5) * 70,
    spin: (random(`es${k}`) > 0.5 ? 1 : -1) * (220 + random(`et${k}`) * 300),
    w: 132 + random(`ew${k}`) * 40,
    color: palette[k % palette.length]!,
    stamp: k % 3 === 0 ? PAPER.blue : PAPER.red,
  };
});

const Composer: React.FC<{ f: number }> = ({ f }) => {
  const from = typed("sam@willowrig.co", f, FROM.company - 2, 15, "from");
  const pressed = f >= SEND.press && f < SEND.press + 8;
  const mark = ease2(f, FROM.main - 2, FROM.main + 10, EASE.inOut);
  const caretOn = f < SEND.send;
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: FONT.ui, color: PAPER.ink }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 74, background: "#EFE6D3", display: "flex", alignItems: "center", paddingLeft: 30, gap: 16, fontWeight: 650, fontSize: 40, color: PAPER.inkSoft }}>
        <div style={{ width: 46, height: 32, borderRadius: 5, background: PAPER.red, opacity: 0.85 }} />
        Naya campaign
      </div>
      <div style={{ position: "absolute", left: 30, top: 104, display: "flex", alignItems: "baseline", gap: 22 }}>
        <span style={{ fontWeight: 600, fontSize: 44, color: PAPER.inkSoft, width: 120 }}>From</span>
        <span style={{ position: "relative", fontFamily: FONT.display, fontWeight: 660, fontSize: 64, letterSpacing: "-0.035em" }}>
          <span style={{ position: "absolute", left: "33%", right: -8, top: "18%", bottom: "2%", background: PAPER.amber, borderRadius: 6, transform: `scaleX(${mark})`, transformOrigin: "0 50%", opacity: 0.85 }} />
          <span style={{ position: "relative" }}>{from}</span>
          {caretOn && from.length < 16 ? <span style={{ display: "inline-block", width: 5, height: 58, marginLeft: 4, background: PAPER.ink, verticalAlign: "-8px", opacity: Math.floor(f / 14) % 2 ? 0 : 1 }} /> : null}
        </span>
      </div>
      <div style={{ position: "absolute", left: 30, top: 208, display: "flex", alignItems: "center", gap: 22 }}>
        <span style={{ fontWeight: 600, fontSize: 44, color: PAPER.inkSoft, width: 120 }}>To</span>
        <span style={{ padding: "6px 22px", borderRadius: 40, background: "#F6D3CF", fontWeight: 650, fontSize: 46, color: PAPER.redDeep }}>Poori list</span>
      </div>
      <div style={{ position: "absolute", left: 30, top: 300, fontWeight: 560, fontSize: 42, color: PAPER.ink }}>quick question about onboarding</div>
      <div style={{ position: "absolute", right: 30, bottom: 26, width: 230, height: 88, borderRadius: 16, background: pressed ? "#1F5498" : PAPER.blue, boxShadow: pressed ? "1px 2px 2px rgba(0,0,0,0.3)" : "3px 6px 8px rgba(0,0,0,0.3)", transform: `translate(${pressed ? 3 : 0}px, ${pressed ? 4 : 0}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 680, fontSize: 54, letterSpacing: "-0.03em", color: "#FFF8EC" }}>Send</div>
    </div>
  );
};

const SentScreen: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
    <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 84, letterSpacing: "-0.045em", color: PAPER.ink }}>Sab ko bhej diya</div>
    <div style={{ display: "flex", gap: 14 }}>
      {Array.from({ length: 8 }, (_, k) => (
        <div key={k} style={{ width: 70, height: 46, borderRadius: 4, background: k <= (f - SEND.press) / 3 ? PAPER.red : "#E5DCCB", opacity: 0.9 }} />
      ))}
    </div>
  </div>
);

const BouncedScreen: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: "34px 36px", fontFamily: FONT.ui, color: "#FFF4E6" }}>
    <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 76, letterSpacing: "-0.04em" }}>Delivery failed</div>
    {["Priya Nair", "Daniel Okafor", "Maya Chen"].map((n, k) => (
      <div key={n} style={{ marginTop: k ? 12 : 26, padding: "14px 22px", borderRadius: 12, background: "rgba(255,240,230,0.16)", fontWeight: 620, fontSize: 46 }}>{n}</div>
    ))}
  </div>
);

const FreshScreen: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: "40px 40px", display: "flex", flexDirection: "column", gap: 24 }}>
    {[0.8, 0.62, 0.7].map((wd, k) => (
      <div key={k} style={{ width: `${wd * 100}%`, height: 40, borderRadius: 10, background: "#E8DFCD" }} />
    ))}
  </div>
);

const MainScreen: React.FC<{ f: number }> = ({ f }) => {
  const rows = [
    { t: "Invoice · Linden", at: MAIN.invoices },
    { t: "Contract · Kestrel", at: MAIN.kaam - 4 },
    { t: "Team update", at: MAIN.baat - 4 },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, padding: "30px 32px", fontFamily: FONT.ui, color: PAPER.ink }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontWeight: 600, fontSize: 42, color: PAPER.inkSoft }}>From</span>
        <span style={{ fontFamily: FONT.display, fontWeight: 660, fontSize: 56, letterSpacing: "-0.035em" }}>sam@willowrig.co</span>
      </div>
      {rows.map((r, k) => {
        const p = hop(f, r.at);
        return (
          <div key={r.t} style={{ marginTop: k ? 14 : 24, width: 560, display: "flex", alignItems: "center", gap: 18, padding: "12px 20px", borderRadius: 14, background: "#EFE7D6", opacity: f >= r.at ? 1 : 0, transform: `translateX(${(1 - Math.min(1, p)) * -40}px)` }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, background: PAPER.green, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800 }}>✓</div>
            <span style={{ fontWeight: 640, fontSize: 46 }}>{r.t}</span>
          </div>
        );
      })}
    </div>
  );
};

const warmLevel = (f: number, k: number) => {
  const steps = [WARM.warm, WARM.karega, WARM.roz, WARM.thoda, WARM.thoda2, LIMIT.koi, LIMIT.nahi];
  return steps.filter((s) => f >= s + k * 3).length;
};

const SmallScreen: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  const lvl = warmLevel(f, k);
  const replied = f >= LATER.desk + k * 6;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, background: replied ? "#DDF1E3" : undefined }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 50, letterSpacing: "-0.035em", color: PAPER.ink }}>{DOMAINS[k]}</div>
      <div style={{ display: "flex", gap: 10, height: 34 }}>
        {Array.from({ length: 7 }, (_, j) => (
          <div key={j} style={{ width: 46, height: 30, borderRadius: 3, background: j < lvl ? (replied ? PAPER.green : PAPER.blue) : "#E5DCCB" }} />
        ))}
      </div>
    </div>
  );
};

const PlanSticky: React.FC<{ f: number }> = ({ f }) => {
  const t = twos(f);
  const parked = ease2(f, FROM.aur - 6, FROM.aur + 8, EASE.inOut);
  const x = 250 + parked * 560;
  const y = 330 - parked * 360;
  const s = 1 - parked * 0.42;
  const push = sweepPush(f, x + 40);
  if (swept(f)) return null;
  const flap = t >= SEND.toofan - 4 && t < SEND.toofan + 30 ? boil(f, "flap", 3).r * 4 : 0;
  return (
    <Sticky f={f} x={x + push} y={y} size={560} id="plan" rot={-3 + parked * 13 + flap} sx={s} sy={s} origin="0% 0%">
      <div style={{ position: "absolute", left: 48, top: 54 }}>
        <Hand f={f} text="Cold email:" at={-99} size={66} color={PAPER.redDeep} />
      </div>
      <div style={{ position: "absolute", left: 48, top: 170 }}>
        <Hand f={f} text="Poori list." at={-99} size={104} />
      </div>
      <div style={{ position: "absolute", left: 48, top: 320 }}>
        <Hand f={f} text="Ek saath." at={-99} size={104} />
      </div>
      <Stroke f={f} at={HOOK.badi} dur={12} w={560} h={560} d="M50 142 C140 150, 260 136, 360 146" width={10} />
      <Stroke f={f} at={PLAN.poori + 2} dur={12} w={560} h={560} d="M44 300 C170 312, 330 290, 500 304 M60 318 C200 326, 330 310, 470 320" width={9} />
      <Stroke f={f} at={PLAN.ek} dur={14} w={560} h={560} d="M470 380 C500 300, 300 300, 120 318 C20 330, 10 460, 140 478 C300 500, 520 470, 500 380 C490 340, 440 320, 400 318" width={9} />
      <Stroke f={f} at={PLAN.saath + 6} dur={8} w={560} h={560} d="M455 120 L470 200 M478 238 L480 244" width={12} />
    </Sticky>
  );
};

const NewPlan: React.FC<{ f: number }> = ({ f }) => {
  if (f < RESET.plan - 2) return null;
  const land = hop(f, RESET.plan);
  const s = 1.35 - 0.35 * Math.min(1.05, land);
  const away = ease2(f, SPLIT.alag + 2, SPLIT.alag + 14, EASE.in);
  if (away >= 1) return null;
  const items = [
    { t: "Alag domains", at: RESET.banao, tick: SPLIT.alag - 6 },
    { t: "Warm-up", at: RESET.banao + 10, tick: Infinity },
    { t: "Limit", at: RESET.banao + 18, tick: Infinity },
  ];
  return (
    <Sticky f={f} x={230 + away * 900} y={330 - away * 200} size={620} id="newplan" color={PAPER.mint} rot={2 + away * 20} sx={s} sy={s} depth={1.4 + (s - 1) * 6}>
      <div style={{ position: "absolute", left: 52, top: 50 }}>
        <Hand f={f} text="Naya plan" at={RESET.plan + 2} size={92} color={PAPER.greenDeep} />
      </div>
      {items.map((it, k) => (
        <div key={it.t} style={{ position: "absolute", left: 56, top: 200 + k * 128, display: "flex", alignItems: "center", gap: 26, opacity: twos(f) >= it.at ? 1 : 0 }}>
          <div style={{ position: "relative", width: 64, height: 64, border: `6px solid ${PAPER.ink}`, borderRadius: 8 }}>
            <Stroke f={f} at={it.tick} dur={6} w={64} h={64} d="M8 30 L26 50 L62 0" color={PAPER.greenDeep} width={10} />
          </div>
          <Hand f={f} text={it.t} at={it.at} size={80} />
        </div>
      ))}
    </Sticky>
  );
};

const SendHand: React.FC<{ f: number }> = ({ f }) => {
  const t = twos(f);
  if (t < SEND.send - 12 || t > SEND.press + 34) return null;
  const target: [number, number] = [100 + BIG.bez + BIG.screenW - 145, 400 + BIG.bez + 9 + BIG.screenH - 70];
  const y = keys(t, [[SEND.send - 12, 2150], [SEND.press - 2, target[1]], [SEND.press + 10, target[1]], [SEND.press + 34, 2200]], EASE.out);
  const x = keys(t, [[SEND.send - 12, target[0] + 60], [SEND.press - 2, target[0]], [SEND.press + 34, target[0] + 80]], EASE.out);
  const press = t >= SEND.press && t < SEND.press + 8 ? 1 : 0;
  return <PaperHand x={x} y={y} rot={-6} pose="point" s={1.15} press={press} />;
};

const CallCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < HIT.invoice - 8 || swept(f)) return null;
  const p = hop(f, HIT.invoice - 8);
  const push = sweepPush(f, 200);
  return (
    <Card x={190 + push} y={1086} w={860} h={250} id="call" f={f} color={PAPER.white} radius={22} rot={-2} depth={1.6} sx={0.6 + 0.4 * Math.min(1.08, p)} sy={0.6 + 0.4 * Math.min(1.08, p)} origin="75% 100%">
      <div style={{ position: "absolute", left: 34, top: 26, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: PAPER.navy, color: "#FFF4E4", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 36 }}>D</div>
        <span style={{ fontFamily: FONT.ui, fontWeight: 640, fontSize: 44, color: PAPER.inkSoft }}>Daniel Okafor · client</span>
      </div>
      <div style={{ position: "absolute", left: 34, top: 112, fontFamily: FONT.display, fontWeight: 720, fontSize: 92, letterSpacing: "-0.045em", color: PAPER.ink }}>Invoice kahan hai?</div>
      <Fibre id="call-print" opacity={0.6} />
    </Card>
  );
};

const PhoneScreen: React.FC<{ f: number }> = ({ f }) => {
  const ringing = f >= HIT.aur && f < RESET.ruko;
  if (!ringing) {
    return (
      <div style={{ position: "absolute", inset: 0, background: "#BFE0EE" }}>
        <div style={{ position: "absolute", left: 120, top: 120, width: 90, height: 90, borderRadius: 45, background: PAPER.amber, boxShadow: "2px 4px 6px rgba(60,40,0,0.25)" }} />
        <div style={{ position: "absolute", left: -80, right: -40, top: 330, height: 400, borderRadius: "50% 50% 0 0", background: "#7FBF95", boxShadow: "0 -3px 6px rgba(20,60,30,0.25)" }} />
        <div style={{ position: "absolute", left: 60, right: -140, top: 410, height: 400, borderRadius: "50% 50% 0 0", background: "#4E9A6E", boxShadow: "0 -3px 6px rgba(20,60,30,0.3)" }} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 90, fontFamily: FONT.ui, color: PAPER.ink }}>
      <div style={{ width: 130, height: 130, borderRadius: 65, background: PAPER.navy, color: "#FFF4E4", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 64 }}>D</div>
      <div style={{ marginTop: 26, fontWeight: 680, fontSize: 44 }}>Daniel</div>
      <div style={{ marginTop: 6, fontWeight: 560, fontSize: 40, color: PAPER.inkSoft }}>calling</div>
      <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, display: "flex", justifyContent: "space-around" }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: PAPER.red }} />
        <div style={{ width: 96, height: 96, borderRadius: 48, background: PAPER.green }} />
      </div>
    </div>
  );
};

const ReplyCards: React.FC<{ f: number }> = ({ f }) => {
  if (f < LATER.desk + 6) return null;
  const list = [
    { name: "Priya Nair", text: "Haan, details bhejo", at: LATER.desk + 6, color: PAPER.pink },
    { name: "Daniel Okafor", text: "Agle hafte call?", at: LATER.desk + 11, color: PAPER.sky },
    { name: "Maya Chen", text: "Interested hoon", at: LATER.desk + 16, color: PAPER.amber },
  ];
  const heroAt = LATER.sirf;
  const top = 380;
  const peek = 104;
  const away = ease2(f, BRAND.yeh - 4, BRAND.yeh + 8, EASE.in);
  if (away >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${-away * 1200}px, ${-away * 260}px) rotate(${-away * 8}deg)` }}>
      {list.map((c, k) => {
        if (f < c.at) return null;
        const p = hop(f, c.at);
        const s = 1.25 - 0.25 * Math.min(1.05, p);
        return (
          <Card key={c.name} x={60 + (k % 2 ? 12 : -4)} y={top + k * peek} w={960} h={300} id={`rep${k}`} f={f} color={PAPER.white} radius={20} rot={k % 2 ? 1.1 : -1.2} depth={1 + (s - 1) * 8} sx={s} sy={s}>
            <div style={{ position: "absolute", left: 30, top: 18, right: 30, display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, background: c.color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 38, color: PAPER.ink }}>{c.name[0]}</div>
              <span style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 52, color: PAPER.ink }}>{c.name}</span>
              <span style={{ marginLeft: "auto", fontFamily: FONT.ui, fontWeight: 560, fontSize: 44, color: PAPER.inkSoft }}>{c.text}</span>
            </div>
          </Card>
        );
      })}
      {f >= heroAt
        ? (() => {
            const p = hop(f, heroAt);
            const s = 1.3 - 0.3 * Math.min(1.05, p);
            return (
              <Card x={50} y={top + 3 * peek} w={980} h={430} id="hero" f={f} color={PAPER.white} radius={22} rot={-0.8} depth={1.3 + (s - 1) * 8} sx={s} sy={s}>
                <div style={{ position: "absolute", left: 40, top: 34, right: 36, display: "flex", alignItems: "center", gap: 22 }}>
                  <div style={{ width: 80, height: 80, borderRadius: 40, background: PAPER.green, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 44 }}>A</div>
                  <span style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 60, color: PAPER.ink }}>Ananya Iyer</span>
                  <span style={{ marginLeft: "auto", padding: "8px 24px", borderRadius: 34, background: PAPER.green, fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: "#fff" }}>Reply</span>
                </div>
                <div style={{ position: "absolute", left: 40, top: 150, right: 40, fontFamily: FONT.display, fontWeight: 680, fontSize: 84, lineHeight: 1.04, letterSpacing: "-0.045em", color: PAPER.ink }}>Timing perfect hai. Is hafte baat karein?</div>
                <Fibre id="hero-print" opacity={0.55} />
              </Card>
            );
          })()
        : null}
    </div>
  );
};

const MailinfraPanel: React.FC<{ f: number }> = ({ f }) => {
  if (f < BRAND.setup - 2) return null;
  const p = hop(f, BRAND.setup);
  const s = 1.3 - 0.3 * Math.min(1.05, p);
  const chips = ["Alag domains", "Warm-up on", "Limit set", "Main domain safe"];
  return (
    <>
      <Card x={60} y={390} w={960} h={610} id="panel" f={f} color={PAPER.white} radius={24} rot={-1} depth={1.4 + (s - 1) * 8} sx={s} sy={s}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 50, top: 48, width: 400 }} />
        <div style={{ position: "absolute", left: 44, top: 170, right: 44, display: "flex", flexDirection: "column", gap: 16 }}>
          {chips.map((c, k) => (
            <div key={c} style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 24px", borderRadius: 20, background: "#E2F2E8", fontFamily: FONT.ui, fontWeight: 660, fontSize: 52, color: PAPER.greenDeep, opacity: f >= BRAND.setup + 6 + k * 4 ? 1 : 0 }}>
              <span style={{ fontWeight: 800 }}>✓</span>
              {c}
            </div>
          ))}
        </div>
      </Card>
      {f >= BRAND.setup + 4 ? <PaperClip x={840} y={340} rot={8} s={1.5} color="#C7473E" /> : null}
    </>
  );
};

const Plant: React.FC<{ f: number }> = ({ f }) => {
  if (f < LATER.do) return null;
  const p = glide(f, LATER.do + 2);
  const x = 1500 - p * 720;
  const leaves = Array.from({ length: 9 }, (_, k) => k);
  return (
    <div style={{ position: "absolute", left: x, top: 1560, width: 0, height: 0 }}>
      <Card x={-130} y={-130} w={260} h={260} id="pot" f={f} color="#C8693F" radius="50%" depth={1.4}>
        <div style={{ position: "absolute", inset: 22, borderRadius: "50%", background: "#5B3A24", boxShadow: "inset 4px 6px 10px rgba(0,0,0,0.4)" }} />
      </Card>
      {leaves.map((k) => (
        <Card key={k} x={-40} y={-200} w={80} h={200} id={`leaf${k}`} f={f} color={k % 2 ? "#4E9A6E" : "#6DB585"} radius="50% 50% 50% 50% / 70% 70% 30% 30%" rot={k * 40 + 8} origin="50% 100%" depth={1.2 + (k % 3) * 0.3}>
          <div style={{ position: "absolute", left: 38, top: 20, bottom: 10, width: 4, background: "rgba(255,255,255,0.35)" }} />
        </Card>
      ))}
    </div>
  );
};

const CtaContent: React.FC<{ f: number }> = ({ f }) => {
  const pop = (at: number) => {
    const p = hop(f, at);
    return { opacity: f >= at ? 1 : 0, transform: `translateY(${(1 - Math.min(1, p)) * 30}px) scale(${0.9 + 0.1 * Math.min(1.05, p)})` };
  };
  const line = [
    { t: "Paise", at: CTA.paise },
    { t: "tab,", at: CTA.tab },
    { t: "jab", at: CTA.jab },
    { t: "kaam", at: CTA.kaam },
    { t: "kare", at: CTA.kare },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 140 }}>
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 360, ...pop(CTA.free - 4) }} />
      <div style={{ marginTop: 34, textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 138, lineHeight: 0.98, letterSpacing: "-0.05em", color: PAPER.ink }}>
        <div style={pop(CTA.free)}>Free mein</div>
        <div style={pop(CTA.start)}>start karo</div>
      </div>
      <div style={{ marginTop: 38, padding: "16px 46px 20px", borderRadius: 18, background: PAPER.blue, boxShadow: "4px 7px 10px rgba(30,30,60,0.3), inset 1.5px 1.5px 0 rgba(255,255,255,0.3)", fontFamily: FONT.display, fontWeight: 700, fontSize: 78, letterSpacing: "-0.04em", color: "#FFF8EC", ...pop(CTA.karo) }}>mailinfra.co</div>
      <div style={{ position: "relative", marginTop: 40, display: "flex", gap: 18, fontFamily: FONT.display, fontWeight: 640, fontSize: 68, letterSpacing: "-0.035em", color: PAPER.ink }}>
        {line.map((l) => (
          <span key={l.t} style={pop(l.at)}>
            {l.t}
          </span>
        ))}
        <Stroke f={f} at={CTA.kare + 6} dur={10} w={760} h={40} y={78} d="M6 20 C200 30, 520 8, 754 18" color={PAPER.green} width={12} />
      </div>
    </div>
  );
};

const Decor: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Card x={50} y={70} w={330} h={230} id="index" f={f} color={PAPER.white} radius={6} rot={-6} depth={0.9}>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: "absolute", left: 24, right: 24, top: 56 + k * 44, height: 3, background: k === 0 ? "rgba(217,58,55,0.55)" : "rgba(80,120,170,0.35)" }} />
      ))}
    </Card>
    <PaperClip x={300} y={40} rot={18} color="#C7473E" s={1.1} />
    <Card x={830} y={110} w={190} h={190} id="tape" f={f} color={PAPER.pink} radius="50%" depth={1.2}>
      <div style={{ position: "absolute", inset: 52, borderRadius: "50%", background: "#B98E60", boxShadow: "inset 3px 4px 6px rgba(60,30,0,0.45)" }} />
    </Card>
    <Pencil x={40} y={1800} len={420} rot={-14} />
    <PaperClip x={430} y={1620} rot={-30} color="#3C7BC4" s={1.1} />
    <PaperClip x={500} y={1700} rot={12} color="#9AA3AD" s={1.1} />
    <Card x={-60} y={2050} w={520} h={340} id="notebook" f={f} color={PAPER.navy} radius={14} rot={4} depth={1.2}>
      <div style={{ position: "absolute", left: 40, top: 0, bottom: 0, width: 26, background: "rgba(255,255,255,0.12)" }} />
    </Card>
    <Card x={1020} y={1180} w={260} h={360} id="side" f={f} color={PAPER.sky} radius={8} rot={8} depth={1} />
  </>
);

export const SamKaDesk: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const sh = shake(f);
  const bigKeys = (a: number, b: number): [number, number][] => [
    [MOVE_DOWN, a],
    [MOVE_DOWN + 16, b],
    [MAIN.main - 14, b],
    [MAIN.main + 2, a],
    [LATER.do - 16, a],
    [LATER.do - 2, b],
  ];
  const bigX = keys(twos(f), bigKeys(100, 360), EASE.inOut) + ease2(f, LATER.do - 2, LATER.do + 14, EASE.in) * 500;
  const bigY = keys(twos(f), bigKeys(400, 1440), EASE.inOut) + ease2(f, LATER.do - 2, LATER.do + 14, EASE.in) * 900;
  const bigGone = f >= LATER.do + 16;
  const pileN = Math.max(0, Math.min(22, Math.floor((twos(f) - PLAN.poori + 2) / 2)));
  const exploded = f >= SEND.aur;
  const chaiWild = f >= SEND.toofan - 6 && f < HIT.bounce + 20 ? Math.max(0, 1 - (f - SEND.toofan) / 70) : 0;
  const phonePush = sweepPush(f, PHONE.x);

  const screens = [
    { at: 0, node: <Composer f={f} /> },
    { at: SEND.press + 4, node: <SentScreen f={f} /> },
    { at: HIT.bounce - 2, node: <BouncedScreen />, color: PAPER.red },
    { at: RESET.karo, node: <FreshScreen /> },
    { at: MAIN.main - 10, node: <MainScreen f={f} /> },
  ];

  const sticker = f >= MAIN.sirf - 2 ? Math.min(1.1, hop(f, MAIN.sirf)) : 0;

  const small: ReactNode[] = [0, 1, 2].map((k) => {
    const at = MOVE_DOWN + 2 + k * 6;
    if (f < at) return null;
    const slide = glide(f, at);
    const shift = ease2(f, WARM.har - 14 + k * 3, WARM.har + 2 + k * 3, EASE.inOut);
    const x = -600 + slide * (300 + 600) - shift * 220;
    const bump = [SPLIT.teen, SPLIT.chhote, SPLIT.laptop][k]!;
    const b = f >= bump && f < bump + 8 ? 1 + 0.05 * Math.sin(((f - bump) / 8) * Math.PI) : 1;
    const panel = ease2(f, WARM.har - 8 + k * 3, WARM.har + 6 + k * 3, EASE.out);
    const turn = Math.min(1.1, hop(f, LIMIT.limit + k * 4)) * (f >= LIMIT.limit + k * 4 ? 1 : 0);
    const safe = f >= LIMIT.set + k * 3 ? 1 : 0;
    return (
      <div key={k}>
        {panel > 0 ? (
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${(1 - panel) * 640}px)` }}>
            <Thermo f={f} x={590} y={ROW_Y[k]! + 2} len={400} level={warmLevel(f, k) / 7} steps={7} id={`th${k}`} />
            <LimitDial f={f} x={596} y={ROW_Y[k]! + 160} r={66} turn={turn} safe={safe} id={`dial${k}`} />
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${b})`, transformOrigin: `${x + SMALL_W / 2}px ${ROW_Y[k]! + 140}px` }}>
          <PaperLaptop f={f} x={x} y={ROW_Y[k]!} w={SMALL_W} id={`small${k}`} screens={[{ at: 0, node: <SmallScreen f={f} k={k} /> }]} depth={1.3} deck={SMALL_DECK} lid={SMALL_LID} />
        </div>
      </div>
    );
  });

  const flips = Array.from({ length: 11 }, (_, k) => LATER.do + 2 + k * 4);
  const pages: CalPage[] = [
    ...["Som", "Mangal", "Budh", "Guru", "Shukra", "Shani", "Ravi"].map((d) => ({ top: "Hafta ek", big: d })),
    ...["Som", "Mangal", "Budh", "Guru"].map((d) => ({ top: "Hafta do", big: d })),
    { top: "Hafta do", big: "Do hafte baad", hand: true, bigColor: PAPER.redDeep },
  ];
  const bigOnTop = f >= MAIN.main - 14 && f < LATER.do;
  const bigLaptop = bigGone ? null : (
        <PaperLaptop
      f={f}
      x={bigX}
      y={bigY}
      w={BIG_W}
      id="big"
      screens={screens}
      deckChildren={
        sticker > 0 ? (
          <Sticker f={f} x={BIG_W - 340} y={16} d={286} id="sirf" color={PAPER.green} rot={8} s={1.5 - 0.5 * sticker}>
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 54, lineHeight: 1, letterSpacing: "-0.04em", color: "#FFF8EC" }}>sirf</div>
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 54, lineHeight: 1, letterSpacing: "-0.04em", color: "#FFF8EC" }}>invoices</div>
          </Sticker>
        ) : null
      }
    />
  );
  const calIn = f >= LATER.do - 8 ? Math.min(1.08, hop(f, LATER.do - 8)) : 0;
  const calOut = ease2(f, LATER.desk - 6, LATER.desk + 8, EASE.in);

  return (
    <AbsoluteFill style={{ background: "#8A6440", overflow: "hidden" }}>
      <Preload />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${540 + sh.x}px, ${960 + sh.y}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)` }}>
        <Desk />
        <Decor f={f} />
        <ChaiCup f={f} x={CHAI.x} y={CHAI.y} r={CHAI.r} id="chai" wild={chaiWild} />
        {!swept(f) ? (
          <PaperPhone f={f} x={PHONE.x} y={PHONE.y} w={PHONE.w} h={PHONE.h} id="phone" rot={7} ringFrom={HIT.aur} ringTo={RESET.ruko - 2} push={phonePush}>
            <PhoneScreen f={f} />
          </PaperPhone>
        ) : null}
        {bigOnTop ? null : bigLaptop}
        {!exploded
          ? Array.from({ length: pileN }, (_, k) => (
              <div key={k} style={{ position: "absolute", left: 760 + k * 2.2 - 80, top: 1080 - k * 3 - 51, width: 160, height: 102, transform: `rotate(${(random(`pr${k}`) - 0.5) * 18}deg) scale(${1 + k * 0.004})`, boxShadow: `2px 3px 4px rgba(58,32,10,0.3)`, borderRadius: 3 }}>
                <Envelope w={160} id={`p${k}`} color={ENVS[k]!.color} stamp={ENVS[k]!.stamp} />
              </div>
            ))
          : null}
        <PlanSticky f={f} />
        {exploded && !swept(f)
          ? ENVS.map((e) => <FlyingEnvelope key={e.id} f={f} id={e.id} from={e.from} to={e.to} at={e.at} rest={e.rest} spin={e.spin} w={e.w} color={e.color} stamp={e.stamp} push={sweepPush(f, e.to[0] - e.w / 2)} />)
          : null}
        {!swept(f) ? (
          <>
            <Stamp f={f} at={HIT.bounce} x={140} y={480} w={800} h={250} word="BOUNCE" id="bounce" rot={-7} size={150} push={sweepPush(f, 140)} />
            <Stamp f={f} at={HIT.spam} x={200} y={790} w={700} h={250} word="SPAM" id="spam" rot={6} size={176} push={sweepPush(f, 200)} />
          </>
        ) : null}
        <CallCard f={f} />
        <NewPlan f={f} />
        {small}
        {bigOnTop ? bigLaptop : null}
        {calIn > 0 && calOut < 1 ? (
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${calOut * -900}px, ${(1 - Math.min(1, calIn)) * -500 - calOut * 200}px) rotate(${calOut * -14}deg)` }}>
            <CalendarPad f={f} x={220} y={340} w={640} h={560} id="cal" pages={pages} flips={flips} rot={-2} flipDur={4} />
          </div>
        ) : null}
        <Plant f={f} />
        <ReplyCards f={f} />
        <MailinfraPanel f={f} />
        <SendHand f={f} />
        {f >= RESET.ruko - 2 && f < RESET.karo + 20 ? <PaperHand x={handX(f)} y={300} rot={4} pose="flat" s={HAND_S} sleeve="#C9503F" /> : null}
        <Banner f={f} at={CTA.free - 10} y={286} h={1046} id="cta">
          <CtaContent f={f} />
        </Banner>
      </div>
      <DeskLight />
      <PaperCaption f={f} words={words} voAt={VO_AT} y={f >= MOVE_DOWN + 6 && f < MAIN.main - 8 ? 1352 : f >= MAIN.main - 8 && f < LATER.do - 8 ? 1560 : f >= LATER.desk - 6 && f < BRAND.yeh ? 1310 : 1228} hide={CAPTION_HIDE} />
      <Vignette strength={0.26} color="30,14,0" />
      <Grain f={f} opacity={0.13} />
    </AbsoluteFill>
  );
};
