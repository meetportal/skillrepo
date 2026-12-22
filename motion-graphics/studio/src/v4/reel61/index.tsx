import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { clamp } from "../craft";
import { DeskMat, Dots, Sunburst, Envelope, Flames, Grid, Halftone, Ink, inView, LogoSticker, MONO, Marker, onTwos, Photocopy, Piece, PrintBars, Ransom, Spread, Sticker, Strip, Tape, Z, zineCam } from "../kits/zine";
import { EndCard } from "../reel09/endcard";
import { END_AT, mid, S_AUTH, S_BURN, S_FINAL, S_GALTI, S_INFRA, S_LIMIT, S_REVEAL, S_WARM, SEC, t } from "./timing";

const LOUD = [Z.white, Z.yellow, Z.black, Z.pink, Z.sky];
const HOT = [Z.black, Z.white, Z.yellow, Z.tomato];
const COOL = [Z.white, Z.yellow, Z.blue, Z.black];
const WARM = [Z.white, Z.yellow, Z.tomato, Z.black, Z.orange];
const FRESH = [Z.white, Z.green, Z.yellow, Z.black];
const FINAL = [Z.white, Z.cream, Z.yellow, Z.black, Z.sky];

const y = (sec: number, dy: number) => sec * SEC + dy;

const Ticket: React.FC<{ f: number; at?: number; x?: number; cy: number; w?: number; h?: number; seed: number; color?: string; rot?: number; size?: number; text: string; burn?: number }> = ({ f, at, x = 540, cy, w = 880, h = 240, seed, color = Z.white, rot = -1.5, size = 92, text, burn }) => {
  const b = burn === undefined || f < burn ? 0 : clamp((onTwos(f) - burn) / 56);
  return (
    <Piece f={f} at={at} x={x} y={cy} w={w} h={h} color={color} rot={rot + b * 4} seed={seed} rough={5} kind="card" core={false} lift={b * 0.2}>
      <div style={{ position: "absolute", inset: 14, border: `5px dashed rgba(23,22,27,0.35)`, borderRadius: 8 }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.3 }}>
        <div style={{ width: size * 0.42, height: size * 0.42, borderRadius: "50%", background: Z.tomato, flexShrink: 0 }} />
        <Ink f={f} at={at ?? 0} seed={seed}>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: "-0.02em" }}>{text}</span>
        </Ink>
      </div>
      {b > 0 ? (
        <>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, rgba(28,16,10,0.94) ${b * 45}%, rgba(110,52,20,0.6) ${b * 45 + 14}%, rgba(0,0,0,0) ${b * 45 + 34}%)` }} />
          <Halftone w={w} h={h} cell={14} color="rgba(20,10,6,0.6)" density={(u, v) => (1 - v) * 0.1 + (v > 1 - b ? 0.6 : 0) + Math.sin(u * 30) * 0.05} />
        </>
      ) : null}
    </Piece>
  );
};

const PILE = [
  { x: 260, y: 700, r: -16 },
  { x: 800, y: 720, r: 12 },
  { x: 520, y: 660, r: 4 },
  { x: 330, y: 930, r: 10 },
  { x: 770, y: 950, r: -9 },
  { x: 560, y: 990, r: -3 },
  { x: 440, y: 800, r: 18 },
  { x: 660, y: 850, r: -20 },
];

const FALL = [
  { x0: 300, x1: 230, y1: 2700, r: -14 },
  { x0: 520, x1: 470, y1: 2730, r: 9 },
  { x0: 760, x1: 720, y1: 2705, r: -6 },
  { x0: 640, x1: 880, y1: 2745, r: 16 },
];

const InboxCard: React.FC<{ f: number; at: number; x: number; cy: number; seed: number; heatFrom: number; heatTo: number; sunAt: number; rot: number }> = ({ f, at, x, cy, seed, heatFrom, heatTo, sunAt, rot }) => {
  const steps = 6;
  const heat = Math.floor(clamp((onTwos(f) - heatFrom) / (heatTo - heatFrom)) * steps) / steps;
  const fill = f < heatFrom ? 0.12 : 0.12 + 0.88 * heat;
  const col = heat < 0.5 ? Z.sky : heat < 1 ? Z.orange : Z.tomato;
  return (
    <>
      <Piece f={f} at={at} x={x} y={cy} w={300} h={580} color={Z.cream} rot={rot} seed={seed} kind="card">
        <div style={{ position: "absolute", left: 40, top: 46, width: 220, height: 148 }}>
          <Halftone w={220} h={148} cell={10} density={(u, v) => 0.1 + v * 0.42 + Math.max(0, u - 0.6) * 0.4} />
          <svg width={220} height={148} style={{ position: "absolute", inset: 0 }}>
            <rect x={4} y={4} width={212} height={140} fill="none" stroke={Z.ink} strokeWidth={8} rx={6} />
            <path d="M 8 10 L 110 88 L 212 10" fill="none" stroke={Z.ink} strokeWidth={8} strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center" }}>
          <Ink f={f} at={at} seed={seed}>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60 }}>inbox</span>
          </Ink>
        </div>
        <div style={{ position: "absolute", left: 105, top: 310, width: 90, height: 230, borderRadius: 45, background: Z.white, border: `6px solid ${Z.ink}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: col }} />
          {[0.25, 0.5, 0.75].map((k) => (
            <div key={k} style={{ position: "absolute", right: 0, top: `${k * 100}%`, width: 30, height: 5, background: Z.ink }} />
          ))}
        </div>
      </Piece>
      <Sticker f={f} at={sunAt} x={x + 92} y={cy - 250} size={150} color={Z.yellow} shape="star" seed={seed + 5} rot={12}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: Z.ink, marginTop: 6 }}>warm</span>
      </Sticker>
    </>
  );
};

const RecordTicket: React.FC<{ f: number; at: number; printAt: number; cy: number; seed: number; color: string; text: string; setAt: number; rot: number }> = ({ f, at, printAt, cy, seed, color, text, setAt, rot }) => (
  <>
    <Piece f={f} at={at} x={540} y={cy} w={920} h={280} color={color} rot={rot} seed={seed} kind="card" rough={5}>
      <div style={{ position: "absolute", left: 200, top: 18, bottom: 18, borderLeft: "6px dotted rgba(23,22,27,0.45)" }} />
      <div style={{ position: "absolute", left: 30, top: 0, bottom: 0, width: 150, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: "rotate(-90deg)", fontFamily: MONO, fontWeight: 800, fontSize: 44, color: Z.tomato, letterSpacing: "0.1em" }}>DNS</div>
      </div>
      <div style={{ position: "absolute", left: 240, top: 0, bottom: 0, display: "flex", alignItems: "center" }}>
        <Ink f={f} at={printAt} seed={seed} style={{ opacity: f >= printAt ? 1 : 0, transform: `scale(${f >= printAt && onTwos(f) - onTwos(printAt) < 2 ? 1.08 : 1})` }}>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 122, letterSpacing: "-0.03em", lineHeight: 1 }}>{text}</span>
        </Ink>
      </div>
    </Piece>
    <Sticker f={f} at={setAt} x={892} y={cy + 6} size={160} color={Z.green} seed={seed + 3} rot={-14}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: Z.white, marginTop: 6 }}>SET</span>
    </Sticker>
  </>
);

const Gauge: React.FC<{ f: number; at: number; cy: number; swingAt: number }> = ({ f, at, cy, swingAt }) => {
  const keys = [64, 64, 40, -10, -46, -58, -50, -54, -52];
  const k = Math.floor(Math.max(0, onTwos(f) - swingAt) / 2);
  const ang = f < swingAt ? 64 + Math.sin(f * 1.7) * 3 : (keys[Math.min(keys.length - 1, k)] ?? -52);
  const cx = 470;
  const by = 470;
  const arc = (a0: number, a1: number, r: number) => {
    const p = (a: number) => [cx + r * Math.cos(((a - 90) * Math.PI) / 180), by + r * Math.sin(((a - 90) * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M ${cx} ${by} L ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1} Z`;
  };
  return (
    <Piece f={f} at={at} x={540} y={cy} w={960} h={600} color={Z.cream} rot={1} seed={71} kind="card" scale={1.08}>
      <svg width={960} height={600} style={{ position: "absolute", inset: 0 }}>
        <path d={arc(-80, -28, 400)} fill={Z.green} stroke={Z.white} strokeWidth={8} />
        <path d={arc(-28, 28, 400)} fill={Z.yellow} stroke={Z.white} strokeWidth={8} />
        <path d={arc(28, 80, 400)} fill={Z.tomato} stroke={Z.white} strokeWidth={8} />
        <path d={arc(-90, 90, 190)} fill={Z.cream} />
        <g transform={`rotate(${ang} ${cx} ${by})`} style={{ filter: "drop-shadow(6px 10px 6px rgba(30,20,10,0.35))" }}>
          <path d={`M ${cx - 22} ${by} L ${cx} ${by - 380} L ${cx + 22} ${by} Z`} fill={Z.ink} stroke={Z.white} strokeWidth={5} />
        </g>
        <circle cx={cx} cy={by} r={36} fill="#C79A3B" stroke={Z.white} strokeWidth={5} />
        <circle cx={cx - 8} cy={by - 8} r={10} fill="rgba(255,255,255,0.55)" />
      </svg>
      <div style={{ position: "absolute", left: 60, top: 500, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 64, color: Z.green }}>safe</div>
      <div style={{ position: "absolute", right: 60, top: 500, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 64, color: Z.tomato }}>too much</div>
    </Piece>
  );
};

const JOIN_TAPES = [1, 2, 3, 4, 5, 6].flatMap((i) => [
  { x: 120 + (i % 2) * 40, y: i * SEC + 4, rot: -28 + i * 3, seed: i * 10 + 1 },
  { x: 940 - (i % 3) * 30, y: i * SEC - 6, rot: 24 - i * 2, seed: i * 10 + 2 },
]);

export const ZineSpread: React.FC = () => {
  const f = useCurrentFrame();
  const cam = zineCam(f, [
    { at: 0, y: 700, s: 1.04, r: -0.8 },
    { at: S_GALTI, y: mid(0) + 10, s: 1, r: 0.4 },
    { at: S_BURN, y: mid(1), s: 1, r: 0.6 },
    { at: t(12) - 6, y: mid(1) + 50, s: 1.02, r: -0.3 },
    { at: S_INFRA, y: y(2, 520), s: 1.12, r: -0.5 },
    { at: t(19) - 8, y: mid(2), s: 1, r: 0.3 },
    { at: S_WARM, y: mid(3), s: 1, r: 0.6 },
    { at: S_AUTH, y: mid(4), s: 1, r: -0.4 },
    { at: S_LIMIT, y: mid(5), s: 1, r: 0.5 },
    { at: S_FINAL, y: mid(6), s: 1, r: 0 },
    { at: S_REVEAL, y: mid(6) - 520, s: 0.6, r: -2.5 },
  ]);
  const show = (i: number) => inView(cam, i * SEC - 200, (i + 1) * SEC + 200);
  const sheets = [
    { y0: -900, y1: SEC + 40, color: Z.news, seed: 11, pattern: <PrintBars w={1220} h={SEC + 940} seed={3} top={60} /> },
    { y0: SEC - 40, y1: 2 * SEC + 40, color: Z.black, seed: 23, kind: "coarse" as const, rot: 0.5, pattern: <Dots color="rgba(255,255,255,0.06)" size={26} /> },
    { y0: 2 * SEC - 40, y1: 3 * SEC + 40, color: Z.sky, seed: 37, rot: -0.4, pattern: <Dots color="rgba(44,99,199,0.16)" /> },
    { y0: 3 * SEC - 40, y1: 4 * SEC + 40, color: Z.peach, seed: 41, rot: 0.4, kind: "coarse" as const },
    { y0: 4 * SEC - 40, y1: 5 * SEC + 40, color: Z.mint, seed: 53, rot: -0.5, pattern: <Grid /> },
    { y0: 5 * SEC - 40, y1: 6 * SEC + 40, color: Z.yellow, seed: 67, rot: 0.4, pattern: <PrintBars w={1220} h={SEC + 80} seed={9} cols={4} color="rgba(23,22,27,0.08)" /> },
    { y0: 6 * SEC - 40, y1: 7 * SEC + 260, color: Z.tomato, seed: 79, rot: -0.3, kind: "coarse" as const, pattern: <Dots color="rgba(255,255,255,0.12)" size={30} /> },
  ];
  const fallP = (i: number) => clamp((onTwos(f) - (t(12) + i * 3)) / 12);
  return (
    <AbsoluteFill style={{ background: Z.mat, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam.transform }}>
        <DeskMat />
        <Spread f={f} sheets={sheets.filter((_, i) => show(i))} />
        {JOIN_TAPES.map((j, i) => (inView(cam, j.y - 100, j.y + 100) ? <Tape key={i} f={f} x={j.x} y={j.y} rot={j.rot} seed={j.seed} w={220} /> : null))}

        {show(0) ? (
          <>
            <Piece f={f} x={130} y={1520} w={300} h={260} color={Z.pink} rot={-8} seed={5} kind="card">
              <Halftone w={300} h={260} cell={13} color={Z.tomato} density={(u, v) => 0.2 + u * 0.5 - v * 0.2} />
            </Piece>
            <Ransom f={f} at={-6} text="EK DOMAIN" x={540} y={y(0, 300)} size={170} seed={3} palette={LOUD} stagger={1} />
            <Ransom f={f} at={t(3)} text="SAARI SENDING?" x={540} y={y(0, 490)} size={130} seed={17} palette={LOUD} stagger={1} />
            <Ticket f={f} at={t(1)} cy={y(0, 820)} seed={21} text="yourbrand.com" />
            <Tape f={f} at={t(1) + 4} x={150} y={y(0, 712)} rot={-34} seed={22} />
            <Tape f={f} at={t(1) + 4} x={930} y={y(0, 930)} rot={-30} seed={23} />
            {PILE.map((e, i) => (
              <Envelope key={i} f={f} at={t(3) + i * 2} x={e.x} y={e.y} rot={e.r} seed={30 + i} w={250} />
            ))}
            <Marker f={f} at={t(6)} d="M 180 640 L 900 1040" len={900} />
            <Marker f={f} at={t(6) + 4} d="M 900 640 L 180 1050" len={900} />
            <Ransom f={f} at={t(5)} text="YAHI" x={540} y={y(0, 1130)} size={120} seed={41} palette={[Z.yellow, Z.white, Z.sky]} />
            <Ransom f={f} at={t(6)} text="GALTI" x={540} y={y(0, 1330)} size={240} seed={47} palette={HOT} />
            <Sticker f={f} at={t(0) + 10} x={960} y={y(0, 150)} size={150} color={Z.tomato} shape="star" seed={8} rot={-10} />
          </>
        ) : null}

        {show(1) ? (
          <>
            <Flames f={f} at={t(9)} x={540} y={y(1, 1180)} w={1240} h={940} seed={3} />
            <Flames f={f} at={t(9) + 6} x={300} y={y(1, 1660)} w={760} h={700} seed={11} />
            <Flames f={f} at={t(9) + 8} x={820} y={y(1, 1670)} w={720} h={760} seed={13} />
            <Ticket f={f} at={t(8) + 4} cy={y(1, 570)} seed={103} text="yourbrand.com" rot={2} burn={t(9)} />
            <Flames f={f} at={t(9) + 2} x={150} y={y(1, 900)} w={440} h={420} seed={5} />
            <Flames f={f} at={t(9) + 4} x={930} y={y(1, 910)} w={460} h={460} seed={7} />
            {f >= t(12)
              ? FALL.map((e, i) => {
                  const p = fallP(i);
                  return <Envelope key={i} f={f} x={e.x0 + (e.x1 - e.x0) * p} y={y(1, 560) + (e.y1 - y(1, 560)) * p * p} rot={e.r * p + (1 - p) * 30} seed={110 + i} w={230} lift={1 - p} />;
                })
              : null}
            <Strip f={f} at={t(8)} x={540} y={y(1, 220)} seed={101} w={920} size={70} text="Domain" accent="jal jaata hai" color={Z.cream} />
            <Piece f={f} at={t(13) - 4} x={540} y={y(1, 1270)} w={1000} h={340} color={Z.pink} rot={-2} seed={121} kind="coarse" />
            <Ransom f={f} at={t(13)} text="SPAM" x={540} y={y(1, 1270)} size={260} seed={131} palette={HOT} />
            <Tape f={f} at={t(13) + 6} x={120} y={y(1, 1120)} rot={-40} seed={133} />
          </>
        ) : null}

        {show(2) ? (
          <>
            <Sunburst f={f} at={t(15) - 2} x={540} y={y(2, 560)} size={1180} colors={[Z.sky, "#C4DAF3"]} seed={205} spin={1} />
            <LogoSticker f={f} at={t(15)} x={540} y={y(2, 300)} w={780} seed={201} />
            <Tape f={f} at={t(15) + 4} x={540} y={y(2, 172)} rot={3} seed={202} w={240} />
            <Ransom f={f} at={t(17)} text="ALAG ALAG" x={540} y={y(2, 510)} size={160} seed={211} palette={COOL} />
            <Ransom f={f} at={t(19) - 4} text="DOMAINS" x={540} y={y(2, 710)} size={180} seed={223} palette={COOL} />
            {["yourbrand.co", "getyourbrand.com", "tryyourbrand.com"].map((d, i) => (
              <React.Fragment key={d}>
                <Piece f={f} at={t(19) + 2 + i * 4} x={540} y={y(2, 960 + i * 175)} w={900} h={150} color={[Z.white, Z.yellow, Z.cream][i] ?? Z.white} rot={[-1.5, 1.2, -0.8][i] ?? 0} seed={230 + i} kind="card" rough={5}>
                  <div style={{ position: "absolute", left: 50, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 26 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: Z.green }} />
                    <Ink f={f} at={t(19) + 2 + i * 4} seed={240 + i} second={Z.risoBlue}>
                      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64 }}>{d}</span>
                    </Ink>
                  </div>
                </Piece>
                <Sticker f={f} at={t(21) + i * 4} x={905} y={y(2, 960 + i * 175)} size={120} color={Z.green} seed={250 + i} rot={-10}>
                  <svg width={60} height={60} viewBox="0 0 60 60">
                    <path d="M 12 32 L 25 44 L 48 16" fill="none" stroke={Z.white} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Sticker>
              </React.Fragment>
            ))}
          </>
        ) : null}

        {show(3) ? (
          <>
            <Ransom f={f} at={t(22)} text="HAR INBOX" x={540} y={y(3, 210)} size={160} seed={301} palette={WARM} />
            <Ransom f={f} at={t(24) - 2} text="WARM" x={540} y={y(3, 450)} size={270} seed={311} palette={WARM} />
            {[220, 540, 860].map((x, i) => (
              <InboxCard key={x} f={f} at={t(22) + 4 + i * 4} x={x} cy={y(3, 990)} seed={320 + i * 3} heatFrom={t(24) + i * 4} heatTo={t(26) + i * 4} sunAt={t(26) + 8 + i * 4} rot={[-3, 1.5, 3][i] ?? 0} />
            ))}
          </>
        ) : null}

        {show(4) ? (
          <>
            {[
              { text: "SPF", at: t(27), color: Z.white, rot: -1.5 },
              { text: "DKIM", at: t(28), color: Z.yellow, rot: 1.2 },
              { text: "DMARC", at: t(29), color: Z.white, rot: -0.8 },
            ].map((r, i) => (
              <RecordTicket key={r.text} f={f} at={S_AUTH + 4 + i * 4} printAt={r.at} cy={y(4, 330 + i * 330)} seed={401 + i * 7} color={r.color} text={r.text} setAt={t(30) + i * 4} rot={r.rot} />
            ))}
            <Ransom f={f} at={t(30)} text="SET HAI!" x={540} y={y(4, 1290)} size={210} seed={431} palette={FRESH} />
          </>
        ) : null}

        {show(5) ? (
          <>
            <Ransom f={f} at={t(34)} text="SAFE LIMIT" x={540} y={y(5, 220)} size={160} seed={501} palette={[Z.white, Z.black, Z.green, Z.sky]} />
            <Gauge f={f} at={t(33)} cy={y(5, 740)} swingAt={t(35)} />
            <div style={{ position: "absolute", left: 60, top: y(5, 1320), width: 960, borderTop: `6px dashed rgba(23,22,27,0.5)` }} />
            {[180, 400, 620, 840].map((x, i) => {
              const go = clamp((onTwos(f) - (t(37) + (3 - i) * 6)) / 8);
              const sx = 190 + i * 14;
              const sy = y(5, 1320) - i * 22;
              return <Envelope key={x} f={f} at={S_LIMIT + 6 + i * 2} x={sx + (x - sx) * go} y={sy + (y(5, 1320) - sy) * go - Math.sin(go * Math.PI) * 60} rot={([-4, 3, -2, 4][i] ?? 0) * go + (1 - go) * (i * 5 - 6)} seed={520 + i} w={260} lift={Math.sin(go * Math.PI) * 0.6} />;
            })}
          </>
        ) : null}

        {show(6) ? (
          <>
            {[
              { x: 220, y: 960, r: -18 },
              { x: 430, y: 900, r: -6 },
              { x: 650, y: 910, r: 8 },
              { x: 860, y: 970, r: 18 },
              { x: 330, y: 1060, r: -10 },
              { x: 750, y: 1070, r: 12 },
            ].map((e, i) => (
              <Envelope key={i} f={f} at={t(39) + 4 + i * 2} x={e.x} y={y(6, e.y)} rot={e.r} seed={650 + i} w={300} color={i % 2 ? Z.cream : Z.white} />
            ))}
            <Ransom f={f} at={t(39)} text="SAFE" x={540} y={y(6, 180)} size={280} seed={601} palette={FINAL} />
            <Ransom f={f} at={t(40)} text="DOMAINS." x={540} y={y(6, 430)} size={190} seed={611} palette={FINAL} />
            <Ransom f={f} at={t(41)} text="SCALABLE" x={540} y={y(6, 710)} size={200} seed={621} palette={FINAL} stagger={1} />
            <Ransom f={f} at={t(42)} text="SENDING." x={540} y={y(6, 940)} size={200} seed={631} palette={FINAL} stagger={1} />
            <LogoSticker f={f} at={S_REVEAL + 8} x={540} y={y(6, 1260)} w={760} rot={-3} seed={641} />
            <Tape f={f} at={S_REVEAL + 12} x={200} y={y(6, 1150)} rot={-30} seed={642} />
            <Tape f={f} at={S_REVEAL + 12} x={880} y={y(6, 1370)} rot={-28} seed={643} />
            <Sticker f={f} at={S_REVEAL + 14} x={920} y={y(6, 1120)} size={190} color={Z.yellow} shape="star" seed={644} rot={14} />
          </>
        ) : null}
      </AbsoluteFill>
      <Photocopy f={f} />
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Domains *safe,*", "sending *scalable.*"]} proof={["Alag domains", "Warm inboxes", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};
