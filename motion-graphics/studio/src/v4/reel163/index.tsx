import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/vo/163-hinglish-terminal/words.json";
import {
  AlarmClock,
  AsciiChart,
  BlockBar,
  type CamKey,
  camAt,
  clamp01,
  CONTENT,
  Desk,
  DeskCaption,
  DeskLamp,
  DOMAINS,
  Keyboard,
  layerStyle,
  Line,
  mix,
  Monitor,
  Mug,
  ND,
  Notebook,
  PAD,
  PixelWord,
  pixelWidth,
  Preload,
  Room,
  type Seg,
  shakeAt,
  shownAt,
  SideWindows,
  Tick,
  TermWindow,
  TimeTitle,
  Viewport,
} from "../kits/night-terminal-desk-pro";
import { EASE, Grain, keys, snap, tween, Vignette } from "../kits/premium";
import {
  BILL_AT,
  BRAND,
  CAPTION_HIDE,
  CASCADE_AT,
  CTA,
  CTA_AT,
  DAILY,
  DAY_AT,
  DNS_TICK_AT,
  DOM_ROW_AT,
  DOMAIN_MARK,
  DOMS_ENTER,
  DOMS_T,
  HEAD_ENTER,
  HEAD_T,
  HIT,
  HOOK,
  INV,
  LIMIT_ENTER,
  LIMIT_SET,
  LIMIT_T,
  LIST_AT,
  NAME_AT,
  NAMES,
  PLAN,
  PLAN_CUT,
  PLAN_T,
  PLAN_TEXT,
  PLANMD,
  PRESSES,
  PROG,
  PUSH2,
  RAIN,
  REPLY_AT,
  ROUTE_ENTER,
  ROUTE_OK,
  ROUTE_SCROLL,
  ROUTE1_T,
  ROUTE2_T,
  SEND,
  SEND_ENTER,
  SEND1_T,
  SEND2_T,
  STATUS_AT,
  STATUS_ROW_AT,
  VO_AT,
  WARM_ENTER,
  WARM_SCROLL,
  WARM_T,
  WIDE2,
} from "./timing";

const CAMS: CamKey[] = [
  { at: 0, dur: 1, s: 0.45, x: 560, y: 1080 },
  { at: 1, dur: PLAN.plan - 10, s: 0.5, x: 600, y: 1110 },
  { at: PLAN.plan - 8, dur: 54, s: 1.0, x: 540, y: 800 },
  { at: PLAN.plan + 46, dur: 200, s: 1.03, x: 540, y: 792 },
  { at: RAIN.errors - 4, dur: 44, s: 0.86, x: 540, y: 850 },
  { at: HIT.bounce - 3, dur: 1, s: 1.04, x: 540, y: 792 },
  { at: HIT.bounce - 1, dur: 160, s: 1.07, x: 532, y: 782 },
  { at: INV.ab - 6, dur: 40, s: 1.1, x: 526, y: 740 },
  { at: PLANMD.toh - 3, dur: 1, s: 1.0, x: 540, y: 800 },
  { at: PLANMD.toh - 1, dur: 80, s: 1.03, x: 540, y: 790 },
  { at: PLAN_CUT, dur: 1, s: 1.0, x: 540, y: 800 },
  { at: PLAN_CUT + 1, dur: 140, s: 1.02, x: 540, y: 795 },
  { at: WARM_SCROLL, dur: 150, s: 1.0, x: 540, y: 804 },
  { at: ROUTE_SCROLL, dur: 90, s: 1.03, x: 536, y: 790 },
  { at: WIDE2, dur: 44, s: 0.43, x: 560, y: 1040 },
  { at: PUSH2, dur: 52, s: 1.06, x: 530, y: 640 },
  { at: BRAND.yeh - 2, dur: 40, s: 1.0, x: 540, y: 820 },
  { at: CTA_AT, dur: 1, s: 0.98, x: 540, y: 792 },
  { at: CTA_AT + 1, dur: 200, s: 1.03, x: 540, y: 792 },
];

const BIG = 66;
const SEND_SIZE = 60;
const DOM_SIZE = 64;
const IND = PAD + DOM_SIZE * 1.04;
const cur = (f: number, times: number[], done: number) => (f >= done ? "none" : times.length && f >= times[0]! - 30 ? (f - (times[shownAt(times, f) - 1] ?? -99) < 8 ? "solid" : "blink") : "blink");

const A = { pre: 30, head: 270, names: 370, list: 780, send: 900, prog: 1110, sent: 1200, casc: 1480 };
const CASC_STEP = 64;
const SUM_Y = A.casc + CASCADE_AT.length * CASC_STEP + 60;
const INV_Y = SUM_Y + 756;

const CODES: [string, string][] = [
  ["550", "bounced"],
  ["550", "spam"],
  ["421", "rate limited"],
  ["550", "rejected"],
  ["421", "deferred"],
  ["550", "blocked"],
];
const CASC_NAMES = ["Arjun Mehta", "Nora Lind", "Priya Nair", "Daniel Okafor", "Maya Chen"];

const scrollA = (f: number) => {
  let s = keys(f, [
    [SEND.send - 10, 0],
    [SEND.send + 4, A.send - 680],
    [PROG.at - 4, A.send - 680],
    [PROG.at + 8, A.send - 470],
  ], EASE.inOut);
  const n = shownAt(CASCADE_AT, f);
  if (n > 0) s = Math.max(s, A.casc + n * CASC_STEP - 1040);
  if (f >= HIT.bounce - 3) s = SUM_Y - 160;
  if (f >= INV.ab - 6) s = SUM_Y - 160 + 348 * EASE.inOut(clamp01((f - (INV.ab - 6)) / 14));
  return s;
};

const vis = (y: number) => y > -260 && y < CONTENT.h + 40;

const TapeA: React.FC<{ f: number }> = ({ f }) => {
  const s = scrollA(f);
  const y = (v: number) => v - s;
  const headN = shownAt(HEAD_T, f);
  const s1 = shownAt(SEND1_T, f);
  const s2 = shownAt(SEND2_T, f);
  const stalled = f >= PROG.stall;
  const progP = keys(f, [
    [PROG.at, 0],
    [PROG.stall, 0.52],
  ], EASE.out);
  const mark = tween(f, DOMAIN_MARK, DOMAIN_MARK + 8, EASE.inOut);
  const markX = PAD + "  --from sam@".length * SEND_SIZE * 0.6;
  const meterP = 1 - tween(f, HIT.reputation, HIT.zero + 2, EASE.inOut);
  const meterColor = meterP > 0.6 ? ND.green : meterP > 0.3 ? ND.amber : ND.red;
  const zeroS = f >= HIT.zero ? snap(f, HIT.zero) : 0;
  const blockedS = f >= INV.nahi ? snap(f, INV.nahi) : 0;
  return (
    <>
      {vis(y(A.pre)) ? <Line f={f} y={y(A.pre)} segs={[{ t: "Last login: Thu on console", c: ND.faint }]} size={50} /> : null}
      {vis(y(A.pre + 80)) ? <Line f={f} y={y(A.pre + 80)} prompt segs={[{ t: "git", c: ND.dim, w: 700 }, { t: " pull", c: ND.dim }]} size={50} /> : null}
      {vis(y(A.pre + 160)) ? <Line f={f} y={y(A.pre + 160)} segs={[{ t: "Already up to date.", c: ND.faint }]} size={50} /> : null}
      {vis(y(A.head)) ? <Line f={f} y={y(A.head)} prompt segs={[{ t: "head", c: ND.cmd, w: 800 }, { t: " all.csv", c: ND.file }]} n={headN} size={BIG} cursor={f < HEAD_ENTER ? (f >= HEAD_T[0]! - 2 && f - (HEAD_T[Math.max(0, headN - 1)] ?? 0) < 8 ? "solid" : "blink") : "none"} /> : null}
      {NAMES.map((name, k) => (vis(y(A.names + k * 80)) ? <Line key={name} f={f} y={y(A.names + k * 80)} appear={NAME_AT[k]} segs={[{ t: name, c: ND.fg }]} size={60} /> : null))}
      {vis(y(A.list)) ? <Line f={f} y={y(A.list)} appear={LIST_AT} segs={[{ t: "… ", c: ND.dim }, { t: "poori list", c: ND.amber, w: 800 }]} size={62} /> : null}
      {f >= HEAD_ENTER + 26 && vis(y(A.send)) ? <Line f={f} y={y(A.send)} prompt segs={[{ t: "send", c: ND.cmd, w: 800 }, { t: " --list", c: ND.flag }, { t: " all.csv", c: ND.file }, { t: " \\", c: ND.dim }]} n={s1} size={SEND_SIZE} cursor={s2 > 0 || f >= SEND_ENTER ? "none" : cur(f, SEND1_T, SEND2_T[0]!)} /> : null}
      {s2 > 0 && vis(y(A.send + 84)) ? (
        <>
          <div style={{ position: "absolute", left: markX - 6, top: y(A.send + 84) + SEND_SIZE * 1.12, width: 12 * SEND_SIZE * 0.6 + 12, height: 8, borderRadius: 4, background: ND.amber, transform: `scaleX(${mark})`, transformOrigin: "0 50%", boxShadow: `0 0 14px ${ND.amber}` }} />
          <Line f={f} y={y(A.send + 84)} segs={[{ t: "  --from", c: ND.flag }, { t: " sam@", c: ND.str }, { t: "willowrig.co", c: mark > 0 ? ND.amber : ND.str, w: mark > 0 ? 800 : 600 }]} n={s2} size={SEND_SIZE} cursor={f >= SEND_ENTER ? "none" : cur(f, SEND2_T, SEND_ENTER)} />
        </>
      ) : null}
      {f >= PROG.at && vis(y(A.prog)) ? (
        <>
          <Line f={f} y={y(A.prog)} segs={[{ t: stalled ? "stalled" : "sending", c: stalled ? ND.red : ND.dim, w: 700 }]} size={58} />
          <BlockBar x={PAD + 8.6 * 58 * 0.6} y={y(A.prog) + 12} w={580} h={50} p={progP} cells={20} color={stalled ? ND.red : ND.green} head f={f} />
        </>
      ) : null}
      {["Priya Nair", "Daniel Okafor", "Maya Chen"].map((name, k) =>
        vis(y(A.sent + k * 80)) ? <Line key={name} f={f} y={y(A.sent + k * 80)} appear={PROG.sent[k]} icon="tick" iconP={tween(f, PROG.sent[k]!, PROG.sent[k]! + 6)} segs={[{ t: name.padEnd(15), c: ND.fg }, { t: "sent", c: ND.green, w: 700 }]} size={60} /> : null,
      )}
      {CASCADE_AT.map((at, k) => {
        const yy = y(A.casc + k * CASC_STEP);
        if (!vis(yy) || f < at) return null;
        const [code, word] = CODES[k % CODES.length]!;
        return <Line key={k} f={f} y={yy} icon="cross" segs={[{ t: code, c: ND.red, w: 800 }, { t: ` ${word.padEnd(13)}`, c: ND.red, w: 700 }, { t: CASC_NAMES[k % CASC_NAMES.length]!, c: "rgba(255,190,180,0.6)" }]} size={50} />;
      })}
      {f >= HIT.bounce - 3 ? (
        <>
          <Line f={f} y={y(SUM_Y)} appear={HIT.bounce - 3} icon="cross" segs={[{ t: "bounced   ", c: ND.red, w: 800 }, { t: "550", bg: ND.red, ink: ND.redInk }]} size={74} />
          <Line f={f} y={y(SUM_Y + 160)} appear={HIT.spam} icon="cross" segs={[{ t: "spam      ", c: ND.red, w: 800 }, { t: "flagged", bg: ND.red, ink: ND.redInk }]} size={74} />
          <Line f={f} y={y(SUM_Y + 320)} appear={HIT.rate} icon="cross" segs={[{ t: "rate limit", c: ND.red, w: 800 }, { t: "421", bg: ND.red, ink: ND.redInk }]} size={74} />
          <Line f={f} y={y(SUM_Y + 500)} appear={HIT.aur} segs={[{ t: "reputation ", c: ND.dim, w: 700 }, { t: "willowrig.co", c: ND.str, w: 700 }]} size={62} />
          {f >= HIT.aur ? <BlockBar x={PAD} y={y(SUM_Y + 600)} w={620} h={96} p={meterP} cells={16} color={meterColor} /> : null}
          {zeroS > 0 ? (
            <div style={{ position: "absolute", left: PAD + 660, top: y(SUM_Y + 602), transform: `scale(${0.6 + 0.4 * zeroS})`, transformOrigin: "0 50%" }}>
              <Line f={f} y={0} x={0} segs={[{ t: "zero", bg: ND.red, ink: ND.redInk }]} size={76} glow="rgba(255,70,56,0.6)" />
            </div>
          ) : null}
        </>
      ) : null}
      {f >= INV.ab - 6 ? (
        <>
          <Line f={f} y={y(INV_Y)} appear={INV.ab} segs={[{ t: "[billing] ", c: ND.blue, w: 700 }, { t: "auto-send", c: ND.dim }]} size={60} />
          <Line f={f} y={y(INV_Y + 100)} appear={INV.invoices} segs={[{ t: "invoice-0412", c: ND.fg, w: 800 }, { t: " → client:", c: ND.dim }]} size={68} />
          {blockedS > 0 ? (
            <div style={{ position: "absolute", left: PAD, top: y(INV_Y + 232), transform: `scale(${0.7 + 0.3 * blockedS})`, transformOrigin: "0 50%" }}>
              <Line f={f} y={0} x={0} icon="cross" segs={[{ t: "blocked", bg: ND.red, ink: ND.redInk }]} size={120} glow="rgba(255,70,56,0.6)" />
            </div>
          ) : null}
        </>
      ) : null}
    </>
  );
};

const PlanEditor: React.FC<{ f: number }> = ({ f }) => {
  const n = shownAt(PLAN_T, f);
  const lines = PLAN_TEXT.slice(0, n).split("\n");
  const typing = f < PLAN_T[PLAN_T.length - 1]! + 2;
  const segsFor = (line: string): Seg[] => {
    if (line.startsWith("#")) return [{ t: line, c: ND.cmd, w: 800 }];
    if (line.startsWith("- main:")) return [{ t: "- ", c: ND.flag }, { t: "main:", c: ND.str, w: 700 }, { t: line.slice(7), c: ND.fg, w: 700 }];
    return [{ t: line.slice(0, 2), c: ND.flag }, { t: line.slice(2), c: ND.fg, w: 700 }];
  };
  return (
    <>
      {lines.map((line, i) => (
        <Line key={i} f={f} y={80 + i * 170} segs={segsFor(line)} size={88} cursor={i === lines.length - 1 ? (typing ? "solid" : "blink") : "none"} />
      ))}
      {Array.from({ length: 6 - lines.length }, (_, k) => (
        <Line key={`t${k}`} f={f} y={80 + (lines.length + k) * 170} segs={[{ t: "~", c: "rgba(127,178,255,0.4)" }]} size={88} />
      ))}
      <div style={{ position: "absolute", left: 0, top: CONTENT.h - 110, width: CONTENT.w, height: 110, background: "rgba(255,198,109,0.1)", borderTop: "1.5px solid rgba(255,198,109,0.25)" }} />
      <Line f={f} y={CONTENT.h - 90} segs={[{ t: typing ? "-- INSERT --" : '"plan.md" written', c: ND.cmd, w: 700 }]} size={54} />
    </>
  );
};

const E = { doms: 40, rows: 400, warm: 1000, route: 2040 };

const scrollE = (f: number) =>
  keys(f, [
    [WARM_SCROLL, 0],
    [WARM_SCROLL + 12, E.warm - 40],
    [ROUTE_SCROLL, E.warm - 40],
    [ROUTE_SCROLL + 12, E.route - 40],
  ]);

const DOM_PARTS = ["domains add", "trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const DnsChip: React.FC<{ f: number; label: string; at: number }> = ({ f, label, at }) => {
  const on = f >= at;
  const p = on ? snap(f, at) : 0;
  return (
    <div style={{ height: 82, padding: "0 22px 0 14px", display: "flex", alignItems: "center", borderRadius: 12, border: `2.5px solid ${on ? ND.green : "rgba(241,234,223,0.22)"}`, background: on ? `rgba(79,227,148,${0.18 * p})` : "transparent", transform: `scale(${1 + 0.06 * Math.sin(Math.PI * clamp01(p))})`, fontFamily: "DeskMono", fontWeight: 800, fontSize: 58, color: on ? ND.green : "rgba(241,234,223,0.4)" }}>
      {on ? <Tick size={58} p={tween(f, at, at + 6)} /> : <span style={{ width: 68 }} />}
      {label}
    </div>
  );
};

const TapeE: React.FC<{ f: number }> = ({ f }) => {
  const s = scrollE(f);
  const y = (v: number) => v - s;
  const n = shownAt(DOMS_T, f);
  let rest = n;
  const parts = DOM_PARTS.map((p) => {
    const shown = Math.max(0, Math.min(p.length, rest));
    rest -= p.length + 1;
    return shown;
  });
  const curLine = parts.reduce((a, v, i) => (v > 0 ? i : a), 0);
  const typingDoms = f < DOMS_ENTER;
  const warmN = shownAt(WARM_T, f);
  const limitN = shownAt(LIMIT_T, f);
  const r1 = shownAt(ROUTE1_T, f);
  const r2 = shownAt(ROUTE2_T, f);
  const okS = f >= ROUTE_OK ? snap(f, ROUTE_OK) : 0;
  const delS = f >= BILL_AT + 8 ? snap(f, BILL_AT + 8) : 0;
  return (
    <>
      {DOM_PARTS.map((p, i) => {
        if (i > 0 && parts[i] === 0) return null;
        const segs: Seg[] = i === 0 ? [{ t: "domains", c: ND.cmd, w: 800 }, { t: " add", c: ND.flag, w: 700 }] : [{ t: p, c: ND.str, w: 700 }];
        return vis(y(E.doms + i * 80)) ? <Line key={p} f={f} y={y(E.doms + i * 80)} x={i === 0 ? PAD : IND + 20} prompt={i === 0} segs={segs} n={parts[i]} size={DOM_SIZE} cursor={typingDoms && i === curLine ? (f - (DOMS_T[Math.max(0, n - 1)] ?? 0) < 6 ? "solid" : "blink") : "none"} /> : null;
      })}
      {DOMAINS.map((d, r) => {
        const yy = y(E.rows + r * 185);
        if (!vis(yy) || f < DOM_ROW_AT[r]!) return null;
        return (
          <div key={d}>
            <Line f={f} y={yy} appear={DOM_ROW_AT[r]} icon="tick" iconP={tween(f, DOM_ROW_AT[r]!, DOM_ROW_AT[r]! + 6)} segs={[{ t: d.padEnd(17), c: ND.fg, w: 800 }, { t: "added", c: ND.green, w: 700 }]} size={60} />
            {f >= DOM_ROW_AT[r]! + 4 ? (
              <div style={{ position: "absolute", left: PAD + 56, top: yy + 82, display: "flex", gap: 20 }}>
                {["SPF", "DKIM", "DMARC"].map((label, c) => <DnsChip key={label} f={f} label={label} at={DNS_TICK_AT[r]![c]!} />)}
              </div>
            ) : null}
          </div>
        );
      })}
      {f >= WARM_SCROLL ? (
        <>
          <Line f={f} y={y(E.warm)} prompt segs={[{ t: "warmup", c: ND.cmd, w: 800 }, { t: " start", c: ND.fg, w: 700 }, { t: " --all", c: ND.flag }]} n={warmN} size={BIG} cursor={f < WARM_ENTER ? "solid" : "none"} />
          <Line f={f} y={y(E.warm + 96)} appear={WARM_ENTER + 4} segs={[{ t: "warm-up", c: ND.amber, w: 800 }, { t: " · har domain", c: ND.dim, w: 600 }]} size={56} />
          {f >= WARM_ENTER + 6 ? <AsciiChart f={f} x={PAD - 6} y={y(E.warm + 190)} heights={[1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5]} at={DAY_AT} rows={7} cell={56} colW={66} labelSize={54} limitRow={5} limitAt={LIMIT_SET} labels={["M", "T", "W", "T", "F", "S", "S", "M", "T", "W", "T", "F", "S", "S"]} /> : null}
          {f >= LIMIT_T[0]! - 8 ? <Line f={f} y={y(E.warm + 750)} prompt segs={[{ t: "limit", c: ND.cmd, w: 800 }, { t: " --per-day", c: ND.flag }, { t: " 30", c: ND.str, w: 800 }]} n={limitN} size={BIG} cursor={f < LIMIT_ENTER ? (limitN > 0 ? "solid" : "blink") : "none"} /> : null}
          <Line f={f} y={y(E.warm + 846)} appear={LIMIT_SET} icon="tick" iconP={tween(f, LIMIT_SET, LIMIT_SET + 6)} segs={[{ t: "limit set", c: ND.fg, w: 800 }, { t: " · har domain", c: ND.dim }]} size={58} />
        </>
      ) : null}
      {f >= ROUTE_SCROLL ? (
        <>
          <Line f={f} y={y(E.route)} prompt segs={[{ t: "route", c: ND.cmd, w: 800 }, { t: " willowrig.co", c: ND.str, w: 700 }, { t: " \\", c: ND.dim }]} n={r1} size={BIG} cursor={r2 === 0 && f < ROUTE_ENTER ? "solid" : "none"} />
          {r2 > 0 ? <Line f={f} y={y(E.route + 86)} segs={[{ t: "  --only", c: ND.flag }, { t: " invoices", c: ND.file, w: 700 }]} n={r2} size={BIG} cursor={f < ROUTE_ENTER ? "solid" : "none"} /> : null}
          {okS > 0 ? (
            <div style={{ position: "absolute", left: PAD, top: y(E.route + 290), transform: `scale(${0.8 + 0.2 * okS})`, transformOrigin: "0 50%" }}>
              <Line f={f} y={0} x={0} segs={[{ t: "willowrig.co: invoices only", bg: ND.green, ink: ND.greenInk }]} size={54} glow="rgba(79,227,148,0.45)" />
            </div>
          ) : null}
          <Line f={f} y={y(E.route + 460)} appear={BILL_AT} segs={[{ t: "[billing] ", c: ND.blue, w: 700 }, { t: "retry", c: ND.dim }]} size={58} />
          <Line f={f} y={y(E.route + 560)} appear={BILL_AT + 3} segs={[{ t: "invoice-0412", c: ND.fg, w: 800 }, { t: " → client:", c: ND.dim }]} size={68} />
          {delS > 0 ? (
            <div style={{ position: "absolute", left: PAD, top: y(E.route + 700), transform: `scale(${0.75 + 0.25 * delS})`, transformOrigin: "0 50%" }}>
              <Line f={f} y={0} x={0} icon="tick" segs={[{ t: "delivered", bg: ND.green, ink: ND.greenInk }]} size={104} glow="rgba(79,227,148,0.5)" />
            </div>
          ) : null}
        </>
      ) : null}
    </>
  );
};

const ReplyScreen: React.FC<{ f: number }> = ({ f }) => {
  const got = f >= REPLY_AT;
  const band = tween(f, REPLY_AT, REPLY_AT + 8);
  const dots = ".".repeat(1 + (Math.floor(f / 10) % 3));
  const logoP = tween(f, STATUS_AT, STATUS_AT + 12);
  const sc = 260 * tween(f, STATUS_ROW_AT[0]! - 8, STATUS_ROW_AT[0]! + 6, EASE.inOut) - 300 * (1 - tween(f, REPLY_AT - 2, REPLY_AT + 10, EASE.inOut));
  const y = (v: number) => v - sc;
  const rows: Seg[][] = [
    [{ t: "trywillowrig.com  ", c: ND.fg, w: 700 }, { t: "healthy", c: ND.green, w: 700 }],
    [{ t: "getwillowrig.io   ", c: ND.fg, w: 700 }, { t: "healthy", c: ND.green, w: 700 }],
    [{ t: "willowrig.email   ", c: ND.fg, w: 700 }, { t: "healthy", c: ND.green, w: 700 }],
    [{ t: "warm-up on · limit set", c: ND.fg, w: 700 }],
    [{ t: "willowrig.co  ", c: ND.str, w: 700 }, { t: "invoices", c: ND.green, w: 700 }],
  ];
  return (
    <>
      <Line f={f} y={y(50)} prompt segs={[{ t: "replies", c: ND.cmd, w: 800 }, { t: " --watch", c: ND.flag }]} size={BIG} />
      <Line f={f} y={y(150)} segs={[{ t: got ? "1 new reply" : `waiting${dots}`, c: got ? ND.green : ND.dim, w: got ? 700 : 600 }]} size={58} />
      {got ? (
        <>
          <div style={{ position: "absolute", left: PAD - 30, top: y(240), width: 950 * band, height: 318, borderRadius: 16, background: "rgba(79,227,148,0.13)", boxShadow: `0 0 60px rgba(79,227,148,${0.18 * band})` }} />
          <div style={{ position: "absolute", left: PAD - 30, top: y(240), width: 9, height: 318 * band, borderRadius: 5, background: ND.green, boxShadow: `0 0 16px ${ND.green}` }} />
          <Line f={f} y={y(262)} appear={REPLY_AT} segs={[{ t: "reply from ", c: ND.green, w: 800 }, { t: "Neha Sharma:", c: ND.fg, w: 800 }]} size={64} glow="rgba(79,227,148,0.35)" />
          <Line f={f} y={y(358)} appear={REPLY_AT + 3} segs={[{ t: '"Haan, interesting.', c: ND.fg, w: 700 }]} size={64} />
          <Line f={f} y={y(454)} appear={REPLY_AT + 6} segs={[{ t: ' Is hafte call karein?"', c: ND.fg, w: 700 }]} size={64} />
          <Line f={f} y={y(596)} appear={REPLY_AT + 10} segs={[{ t: "via ", c: ND.dim }, { t: "trywillowrig.com", c: ND.str, w: 700 }, { t: " · 9:30", c: ND.dim }]} size={54} />
        </>
      ) : null}
      {f >= STATUS_AT ? <Img src={staticFile("logos/mailinfra-logo-on-dark.svg")} style={{ position: "absolute", left: PAD, top: y(712), height: 80, opacity: logoP, transform: `translateY(${(1 - logoP) * 14}px)` }} /> : null}
      {rows.map((segs, k) => (
        <Line key={k} f={f} y={y(822 + k * 76)} appear={STATUS_ROW_AT[k]} icon="tick" iconP={tween(f, STATUS_ROW_AT[k]!, STATUS_ROW_AT[k]! + 6)} segs={segs} size={56} />
      ))}
    </>
  );
};

const center = (chars: number, size: number) => (CONTENT.w - chars * size * 0.6) / 2;

const CtaScreen: React.FC<{ f: number }> = ({ f }) => {
  const box = tween(f, CTA_AT, CTA_AT + 12, EASE.out);
  const pix = tween(f, CTA_AT + 4, CTA_AT + 24, (t) => t);
  const cell = 25;
  const pw = pixelWidth("Mailinfra", cell);
  const freeN = (f >= CTA.free ? 4 : 0) + (f >= CTA.mein ? 5 : 0);
  const startN = (f >= CTA.start ? 5 : 0) + (f >= CTA.karo ? 6 : 0);
  const chipS = f >= CTA.karo + 8 ? snap(f, CTA.karo + 8) : 0;
  const offer = "Paise tab, jab kaam kare";
  const offerN = f >= CTA.kare ? 24 : f >= CTA.kaam ? 19 : f >= CTA.jab ? 14 : f >= CTA.tab ? 10 : f >= CTA.paise ? 5 : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 24, top: 26, width: 972, height: 830, borderRadius: 28, border: "3.5px solid rgba(255,182,72,0.85)", background: "linear-gradient(180deg, rgba(255,182,72,0.07) 0%, rgba(79,227,148,0.05) 100%)", boxShadow: "0 0 50px rgba(255,182,72,0.18), inset 0 0 50px rgba(255,182,72,0.08)", clipPath: `inset(0 0 ${(1 - box) * 100}% 0 round 28px)` }} />
      <PixelWord text="Mailinfra" x={(CONTENT.w - pw) / 2} y={86} cell={cell} p={pix} />
      <Line f={f} y={316} x={center(9, 104)} segs={[{ t: "Free mein", c: ND.fg, w: 800 }]} n={freeN} size={104} glow="rgba(255,236,210,0.25)" />
      <Line f={f} y={432} x={center(11, 104)} segs={[{ t: "start karo.", c: ND.fg, w: 800 }]} n={startN} size={104} glow="rgba(255,236,210,0.25)" />
      {chipS > 0 ? (
        <div style={{ position: "absolute", left: center(12, 76) - 22, top: 584, transform: `scale(${0.7 + 0.3 * chipS})`, transformOrigin: "50% 50%" }}>
          <Line f={f} y={0} x={0} segs={[{ t: "mailinfra.co", bg: ND.green, ink: ND.greenInk }]} size={76} glow="rgba(79,227,148,0.5)" />
        </div>
      ) : null}
      {offerN > 0 ? <Line f={f} y={728} x={center(25, 56)} segs={[{ t: offer, c: ND.amber, w: 800 }]} n={offerN} size={56} /> : null}
      {f >= CTA.kare + 6 ? <Line f={f} y={910} prompt segs={[]} size={BIG} cursor="blink" /> : null}
    </>
  );
};

export const RaatKeDoBaje: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, CAMS);
  const a = keys(f, [
    [RAIN.phir, 0],
    [RAIN.errors + 24, 0.75],
    [HIT.bounce, 1],
    [INV.end, 1],
    [PLANMD.toh + 24, 0],
  ]);
  const alarm = a * (0.92 + 0.08 * Math.sin(f / 9));
  const dawn = keys(f, [
    [WIDE2, 0],
    [WIDE2 + 44, 1],
  ]);
  const lamp = 1 - dawn;
  const glow = mix(ND.warm, ND.alarm, alarm);
  const glowAmt = (0.62 + 0.3 * alarm) * (1 - 0.45 * dawn);
  const s1 = shakeAt(f, HIT.bounce, 8);
  const s2 = shakeAt(f, INV.nahi, 7);
  const s3 = shakeAt(f, RAIN.errors, 3, 10);
  const sh = { x: s1.x + s2.x + s3.x, y: s1.y + s2.y + s3.y };
  const page = f < PLANMD.toh - 3 ? "a" : f < PLAN_CUT ? "plan" : f < WIDE2 + 20 ? "e" : f < CTA_AT ? "reply" : "cta";
  const title = page === "plan" ? "plan.md · vim" : page === "cta" ? "mailinfra" : "outbound · zsh";
  const wide = cam.s < 0.6;
  const clock = f < WIDE2 + 18 ? "2:00" : "9:30";
  return (
    <AbsoluteFill style={{ background: "#060506", overflow: "hidden" }}>
      <Preload />
      <div style={layerStyle(cam, sh, 0.62)}>
        <Viewport c={cam} depth={0.62}>
          <Room f={f} dawn={dawn} glow={glow} glowAmt={glowAmt} />
        </Viewport>
      </div>
      <div style={layerStyle(cam, sh)}>
        <Viewport c={cam}>
        <Desk dawn={dawn} lamp={lamp} glow={glow} glowAmt={glowAmt} />
        <Monitor dawn={dawn} lamp={lamp} glow={glow} glowAmt={glowAmt}>
          <SideWindows f={f} />
          <TermWindow title={title} alarm={page === "a" ? alarm : 0}>
            {page === "a" ? <TapeA f={f} /> : null}
            {page === "plan" ? <PlanEditor f={f} /> : null}
            {page === "e" ? <TapeE f={f} /> : null}
            {page === "reply" ? <ReplyScreen f={f} /> : null}
            {page === "cta" ? <CtaScreen f={f} /> : null}
          </TermWindow>
        </Monitor>
        <AlarmClock x={1130} y={1650} time={clock} ampm="AM" dawn={dawn} f={f} />
        <Keyboard f={f} presses={PRESSES} dawn={dawn} />
        <Notebook x={1150} y={2300} dawn={dawn} />
        <Mug f={f} x={-330} y={1930} dawn={dawn} lamp={lamp} steam={1 - dawn * 0.5} scale={1.45} />
        <DeskLamp on={lamp} dawn={dawn} />
        </Viewport>
      </div>
      <TimeTitle f={f} at={WIDE2 + 28} out={PUSH2 + 4} text="2 weeks later" y={290} />
      <DeskCaption f={f} words={words} voAt={VO_AT} y={wide ? 300 : 1420} hide={CAPTION_HIDE} />
      <Vignette strength={0.34} color="6,3,2" />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};
