import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { EASE, Grain, keys, tween, Vignette } from "../kits/premium";
import {
  Backdrop,
  type Cam,
  Cast,
  Check,
  Film,
  FilmText,
  HandLine,
  Pen,
  PenInk,
  Rail,
  ReplyCard,
  Ruler,
  RxMark,
  ScanBar,
  SetupCard,
  Slip,
  Subtitle,
  Tag,
  World,
  X,
} from "../kits/xray-pro";
import { DURATION, PHRASE_SPANS, T, VO_AT } from "./timing";

const lin = (v: number) => v;

const camAt = (f: number, stops: [number, number, Cam][]): Cam => {
  let cur = stops[0]![2];
  for (const [at, dur, to] of stops.slice(1)) {
    const p = tween(f, at, at + dur, EASE.inOut);
    cur = { x: cur.x + (to.x - cur.x) * p, y: cur.y + (to.y - cur.y) * p, s: cur.s + (to.s - cur.s) * p };
  }
  return cur;
};

const barY = (f: number) => {
  if (f < T.scanOut) return keys(f, [[0, 330], [52, 1130], [T.scanOut - 6, -150]], EASE.inOut);
  if (f < T.toCopy) return keys(f, [[T.scanOut - 6, -150], [T.scanOutEnd, 2200]], EASE.inOut);
  if (f < T.search) return keys(f, [[T.toCopy, -280], [T.toCopy + 36, 2200]], EASE.inOut);
  if (f < T.look) return keys(f, [[T.search, 2200], [T.stop, 262]], EASE.inOut);
  if (f < T.rescan) return keys(f, [[T.look, 262], [T.domain + 1, 2200]], EASE.inOut);
  return keys(f, [[T.rescan, -280], [T.rescanEnd, 2200]], EASE.inOut);
};

const shake = (f: number, at: number, amp: number, len = 12) => {
  if (f < at || f >= at + len) return [0, 0] as const;
  const k = (1 - (f - at) / len) ** 2 * amp;
  return [(random(`sx${f}`) - 0.5) * 2 * k, (random(`sy${f}`) - 0.5) * 2 * k] as const;
};

const Chest: React.FC<{ f: number; healed: boolean }> = ({ f, healed }) => {
  const local = healed ? f - T.rescan : f;
  const cam = { x: 540, y: 960, s: 1.012 + local * 0.0002 };
  const glow = healed ? tween(f, T.rescan + 14, T.see + 6) : 0;
  return (
    <AbsoluteFill>
      <Film scene={0} cam={cam} f={f} bar={barY(f)} expo={healed ? 1.0 : 1.06} envRed={healed ? 0 : 0.92} envGreen={glow} green={healed ? 0.25 * glow : 0} />
      <Rail />
    </AbsoluteFill>
  );
};

const Letter: React.FC<{ f: number }> = ({ f }) => {
  const cam = camAt(f, [
    [0, 1, { x: 540, y: 970, s: 1 }],
    [T.scanOutEnd - 10, 100, { x: 540, y: 960, s: 1.02 }],
    [T.toCopy, 30, { x: 540, y: 2560, s: 1 }],
    [T.toCopy + 34, 60, { x: 540, y: 2552, s: 1.02 }],
  ]);
  const reveal = f >= T.toCopy && f < T.toCopy + 36;
  return (
    <AbsoluteFill>
      <Film scene={1} cam={cam} f={f} bar={barY(f)} dim={0.12} dimBelow={reveal ? tween(f, T.toCopy, T.toCopy + 10) : 0} green={tween(f, T.subjectTag, T.subjectTag + 8)} />
      <Ruler offset={cam.y - 960} />
      <World cam={cam}>
        <div style={{ opacity: 1 - tween(f, T.toCopy + 2, T.toCopy + 11, EASE.inOut) }}>
          <FilmText x={76} y={330} size={115} lines={["quick question", "about onboarding"]} lh={1.04} />
        <Tag f={f} at={T.subjectTag} x={76} y={1010} size={116} tone={X.green} rot={-2}>
          Subject: healthy
        </Tag>
        </div>
        <Tag f={f} at={T.copyTag} x={70} y={2470} size={190} tone={X.green} rot={-2.5}>
          Copy: fit
        </Tag>
      </World>
      {f >= T.toCopy + 8 && (
        <AbsoluteFill style={{ clipPath: reveal ? `inset(0 0 ${Math.max(0, 1920 - barY(f))}px 0)` : undefined }}>
          <World cam={cam}>
            <FilmText x={70} y={1900} size={94} lines={["Hi Priya, new reps at", "Kestrel ramp slowly?", "We built a shortcut.", "Worth a quick look?"]} lh={1.24} />
          </World>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const NAMES = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const ROW_X = -1562;

const Arm: React.FC<{ f: number }> = ({ f }) => {
  const cam = camAt(f, [
    [0, 1, { x: 540, y: 960, s: 1.04 }],
    [T.look, 40, { x: 540, y: 966, s: 1 }],
    [T.limbs, 34, { x: 540, y: 1262, s: 0.82 }],
    [T.limbs + 44, 90, { x: 540, y: 1270, s: 0.845 }],
    [T.tiltDown, 24, { x: 540, y: 1346, s: 0.93 }],
    [T.split, 48, { x: -1100, y: 960, s: 1 }],
    [T.trio + 40, 110, { x: -1100, y: 956, s: 1.015 }],
    [T.main, 28, { x: 560, y: 1150, s: 0.93 }],
    [T.main + 36, 60, { x: 560, y: 1142, s: 0.945 }],
  ]);
  const looked = f >= T.look;
  const flicker = f < T.look ? 0.34 + 0.1 * random(`fl${Math.floor(f / 3)}`) : 1;
  const crackOpen = f < T.domain ? 0 : keys(f, [[T.domain, 0], [T.domain + 5, 1.15], [T.domain + 10, 1]], EASE.out) * (1 - tween(f, T.trio, T.trio + 30, EASE.inOut));
  const red = f < T.domain ? 0 : tween(f, T.domain, T.domain + 4) * (1 - tween(f, T.cure, T.cure + 26, EASE.inOut));
  const redR = keys(f, [[T.domain, 200], [T.domain + 18, 420], [T.limbs + 6, 460], [T.oneDomain, 2100]], EASE.inOut);
  const run = keys(f, [[T.limbs, 0], [T.oneDomain + 6, 1]], EASE.inOut);
  const swing = tween(f, T.split, T.split + 50, EASE.inOut);
  const trio = tween(f, T.trio - 4, T.trio + 18, EASE.inOut);
  const fill = [0, 1, 2].map((i) => keys(f, [[T.warm + i * 5, 0], [T.limit + 6 + i * 3, 0.8]], (v) => EASE.inOut(v) * 0.5 + v * 0.5)) as [number, number, number];
  const lim = tween(f, T.limit - 6, T.limit + 10, EASE.inOut);
  const healed = f >= T.main;
  const spamOut = T.cure + 2;
  const leave = 1 - tween(f, T.main, T.main + 7, EASE.inOut);
  return (
    <AbsoluteFill>
      <Film
        scene={2}
        cam={cam}
        f={f}
        bar={barY(f)}
        expo={f < T.look ? flicker : 1.05}
        dim={0.36}
        dimBelow={looked && f < T.domain ? 1 : 0}
        crack={crackOpen}
        red={red}
        redR={redR}
        run={f < T.trio + 10 ? run : 0}
        swing={swing}
        trio={trio}
        fill={fill}
        lit={[1, trio, trio]}
        green={healed ? tween(f, T.cast, T.rest) * 0.9 : 0}
      />
      <Ruler offset={cam.y - 960} />
      <World cam={cam}>
        {looked && f < T.trio && (
          <>
            <div style={{ clipPath: f < T.domain ? `inset(-400px -1200px ${-Math.max(-2000, (barY(f) - 960) / cam.s + cam.y)}px -400px)` : undefined, position: "absolute", left: 0, top: 0, width: 1080, height: 0 }}>
              <Tag f={f} at={T.look} outAt={T.limbs} instant x={76} y={306} size={112} tone={X.label} color={X.ink}>
                sam@
              </Tag>
              <Tag f={f} at={T.look} outAt={T.tiltDown} instant x={540} y={474} size={146} tone={f >= T.domain ? X.red : X.label} color={f >= T.domain ? "#fff" : X.ink} anchor="center" bump={T.domain} rot={f >= T.domain ? -1.5 : 0}>
                willowrig.co
              </Tag>
            </div>
            <Tag f={f} at={T.invoices} outAt={T.split - 4} x={826} y={1236} size={94} tone={f >= T.cure + 6 ? X.label : X.red} color={f >= T.cure + 6 ? X.ink : "#fff"} rot={1.5} anchor="center" bump={T.oneDomain}>
              Invoices
            </Tag>
            <Tag f={f} at={T.spam} outAt={spamOut} x={540} y={700} size={312} tone={X.red} rot={-3} anchor="center" weight={800}>
              SPAM
            </Tag>
          </>
        )}
        {f < T.main + 7 && (
          <div style={{ opacity: leave }}>
          <Tag f={f} at={T.limbs + 16} x={258 + (-1362 - 258) * swing} y={1236 + (266 - 1236) * swing - Math.sin(Math.PI * swing) * 120} size={94 - 14 * swing} tone={f >= T.cure + 6 ? X.label : X.red} color={f >= T.cure + 6 ? X.ink : "#fff"} rot={-2 + 0.5 * swing} anchor="center" bump={f < T.cure ? T.oneDomain : T.cure + 6}>
            Cold email
          </Tag>
          </div>
        )}
        {f >= T.split + 14 && f < T.main + 7 && (
          <div style={{ opacity: leave }}>
            {NAMES.map((n, i) => {
              const at = T.trio + 6 + i * 8;
              const p = tween(f, at, at + 10);
              const ok = T.limit + 10 + i * 4;
              return (
                <div key={n} style={{ position: "absolute", left: ROW_X, top: 404 + i * 264, display: "flex", alignItems: "center", gap: 26, opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * 50}px)` }}>
                  <div style={{ position: "relative", height: 90, width: 760 }}>
                    <FilmText x={0} y={0} size={86} lines={[n]} lh={1} weight={660} />
                  </div>
                  <div style={{ marginLeft: 50 }}>{f >= ok && <Check size={82} p={tween(f, ok, ok + 9)} />}</div>
                </div>
              );
            })}
            {lim > 0 && <svg width={20} height={840} viewBox="0 0 20 840" style={{ position: "absolute", left: -828, top: 476, overflow: "visible" }}>
              <line x1={10} y1={0} x2={10} y2={694 * lim} stroke="#fff" strokeWidth={8} strokeDasharray="30 20" strokeLinecap="round" />
            </svg>}
          </div>
        )}
        {healed && (
          <>
            <Tag f={f} at={T.cast} x={540} y={452} size={146} tone={X.green} anchor="center">
              willowrig.co
            </Tag>
            <Cast f={f} at={T.cast} writeAt={T.rest} x={540} y={668} />
            <Tag f={f} at={T.cast + 9} x={806} y={1250} size={94} tone={X.green} rot={1.5} anchor="center">
              Invoices
            </Tag>
          </>
        )}
      </World>
    </AbsoluteFill>
  );
};

const Prescription: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.slip) return null;
  const p = tween(f, T.slip, T.slip + 16);
  const sway = Math.sin((f - T.slip) / 21) * 0.18;
  const pw = (a: number, b: number) => tween(f, a, b, lin);
  const l1 = pw(T.write1, T.write1 + 14);
  const l2 = pw(T.write2, T.write2 + 22);
  const l3 = pw(T.pay1, T.pay1 + 24);
  const l4 = pw(T.pay2, T.payEnd - 6);
  const under = tween(f, T.payEnd + 8, T.payEnd + 22, EASE.inOut);
  const penPath: [number, number, number][] = [
    [T.cta - 5, 700, 1800],
    [T.write1, 70, 420],
    [T.write1 + 14, 900, 400],
    [T.write2, 70, 610],
    [T.write2 + 22, 920, 590],
    [T.pay1, 70, 1030],
    [T.pay1 + 24, 420, 1025],
    [T.pay2, 430, 1025],
    [T.payEnd - 6, 940, 1015],
    [T.payEnd + 8, 60, 920],
    [T.payEnd + 22, 860, 912],
    [T.payEnd + 38, 500, 1290],
  ];
  const px = keys(f, penPath.map(([a, x]) => [a, x]), lin);
  const py = keys(f, penPath.map(([a, , y]) => [a, y]), EASE.inOut);
  const writing = [
    [T.write1, T.write1 + 14],
    [T.write2, T.write2 + 22],
    [T.pay1, T.pay1 + 24],
    [T.pay2, T.payEnd - 6],
  ].some(([a, b]) => f >= a! && f <= b!);
  const jitter = writing ? Math.sin(f * 2.1) * 22 : 0;
  const steps = [0, 1, 2, 3, 4].map((i) => T.card + 12 + i * 7);
  return (
    <>
      <Backdrop opacity={0.62 * p} />
      <Slip y={224 + (1 - p) * 1800} rot={-0.7 + (1 - p) * 4 + sway}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 56, top: 92, height: 84 }} />
        <RxMark x={852} y={80} h={112} />
        <div style={{ position: "absolute", left: 56, right: 56, top: 214, height: 5, background: X.ink, opacity: 0.85 }} />
        {[1260, 1390, 1520].map((y) => (
          <div key={y} style={{ position: "absolute", left: 56, right: 56, top: y, height: 3, background: "rgba(20,40,60,0.16)" }} />
        ))}
        <HandLine text="Free mein" p={l1} x={52} y={250} size={204} seed="free" />
        <HandLine text="start karo" p={l2} x={52} y={440} size={204} seed="start" />
        {f >= T.url && (
          <div style={{ position: "absolute", left: 56, top: 694, fontFamily: "Geist", fontWeight: 740, fontSize: 142, letterSpacing: "-0.05em", lineHeight: 1, color: X.green, transform: `translateY(${(1 - tween(f, T.url, T.url + 8)) * 24}px)`, opacity: tween(f, T.url, T.url + 5) }}>mailinfra.co</div>
        )}
        <svg width={900} height={40} style={{ position: "absolute", left: 56, top: 842, overflow: "visible", filter: "url(#penink)" }}>
          <path d="M2 14 C180 2 420 22 800 8" fill="none" stroke={X.pen} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - under} opacity={under > 0 ? 1 : 0} />
        </svg>
        <HandLine text="Paise tab, jab kaam kare." p={0.4 * l3 + 0.6 * l4} x={54} y={910} size={81} spread={-0.022} seed="paise" color={X.ink} />
        <SetupCard f={f} at={T.card} outAt={T.cta - 8} steps={steps} />
        {f >= T.cta - 5 && <Pen x={px} y={py + jitter - (f > T.payEnd ? 62 : 60)} lift={writing ? 0 : 0.5} rot={0} />}
      </Slip>
    </>
  );
};

const REPLIES = [
  { name: "Daniel Okafor", role: "Linden", text: "Sure, Thursday works?", tint: "#0F6E8C" },
  { name: "Priya Nair", role: "Kestrel", text: "Interested, send details", tint: "#A2541E" },
  { name: "Maya Chen", role: "Harrow", text: "Can we talk next week?", tint: "#5B4A9C" },
];

export const EmailClinic: React.FC = () => {
  const f = useCurrentFrame();
  const y = barY(f);
  const [sx, sy] = [shake(f, T.domain, 14), shake(f, T.spam, 22), shake(f, T.inbox, 8)].reduce(([a, b], [c, d]) => [a + c, b + d] as const, [0, 0] as const);
  const below = `inset(${Math.max(0, y)}px 0 0 0)`;
  const above = `inset(0 0 ${Math.max(0, 1920 - y)}px 0)`;
  const caption = PHRASE_SPANS.find((s) => f >= s.from && f < s.to);
  const tone = f >= T.rescan ? "green" : f >= T.domain && f < T.cure ? "red" : "cyan";
  const slipCover = T.slip + 16;
  return (
    <AbsoluteFill style={{ background: X.film, overflow: "hidden" }}>
      <PenInk />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${sx || sy ? 1.02 : 1})` }}>
        {f < T.scanOutEnd && <Chest f={f} healed={false} />}
        {f >= T.scanOut && f < T.scanOutEnd && (
          <AbsoluteFill style={{ clipPath: below }}>
            <Tag f={f} at={-20} instant x={540} y={842} size={158} tone={X.red} rot={-4 + Math.sin(f / 17) * 0.5} anchor="center">
              Reply: none
            </Tag>
          </AbsoluteFill>
        )}
        {f >= T.scanOut && f < T.stop && <AbsoluteFill style={{ clipPath: f < T.scanOutEnd ? above : undefined }}><Letter f={f} /></AbsoluteFill>}
        {f >= T.search && f < T.rescanEnd && <AbsoluteFill style={{ clipPath: f < T.stop ? below : undefined }}><Arm f={f} /></AbsoluteFill>}
        {f >= T.rescan && (
          <AbsoluteFill style={{ clipPath: f < T.rescanEnd ? above : undefined }}>
            <Chest f={f} healed />
          </AbsoluteFill>
        )}
        <ScanBar y={y} tone={tone} power={f >= T.stop - 4 && f < T.look ? 0.55 + 0.45 * random(`bp${Math.floor(f / 3)}`) : 1} />
        {f < T.scanOut && (
          <Tag f={f} at={-20} instant x={540} y={842} size={158} tone={X.red} rot={-4 + Math.sin(f / 17) * 0.5} anchor="center">
            Reply: none
          </Tag>
        )}
        {f >= T.see && f < slipCover && (
          <>
            {REPLIES.map((r, i) => (
              <ReplyCard key={r.name} f={f} at={T.see + i * 7} y={584 + i * 200} outAt={slipCover} {...r} />
            ))}
            <Tag f={f} at={T.inbox} x={60} y={274} size={190} tone={X.green} rot={-2.5} weight={760}>
              Inbox
            </Tag>
          </>
        )}
      </AbsoluteFill>
      <Vignette strength={0.42} />
      <Prescription f={f} />
      {caption && f < DURATION && <Subtitle f={f} words={caption.words} voAt={VO_AT} y={1192} size={62} />}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
