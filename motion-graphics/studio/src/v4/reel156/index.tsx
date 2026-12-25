import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BookEdges, camAt, type CamKey, camCss, clamp01, Desk, DeskLight, fitRect, Gutter, jit, PageTurn, Preload, PrintPage, TEX } from "../kits/comic-book-pro";
import { EASE, Grain, Vignette } from "../kits/premium";
import { BackAd, Cover, P1A, PageOne, PageThree, PageTwo, SHAKE_AT } from "./pages";
import { AD, BASE, CONT, COVER, DOMAINS, FINAL, HOME, INVOICES, JAIL, SPAM, TRAIN, TURN_LEN, TWIST } from "./timing";

export const PRINT = {
  cover: `${TEX}/156-cover.jpg`,
  coverBack: `${TEX}/156-cover-back.jpg`,
  one: `${TEX}/156-one.jpg`,
  oneBack: `${TEX}/156-one-back.jpg`,
  two: `${TEX}/156-two.jpg`,
  twoBack: `${TEX}/156-two-back.jpg`,
  three: `${TEX}/156-three.jpg`,
  threeBack: `${TEX}/156-three-back.jpg`,
};

export const TURNS = [
  { at: TWIST.turn, front: PRINT.cover, back: PRINT.coverBack },
  { at: BASE.turn, front: PRINT.one, back: PRINT.oneBack },
  { at: FINAL.turn, front: PRINT.two, back: PRINT.twoBack },
  { at: AD.turn, front: PRINT.three, back: PRINT.threeBack },
];

const TF = { s: 0.98, x: 470, y: 778 };
const FULL = { s: 1.04, x: 500, y: 770 };

export const CAMS: CamKey[] = [
  { at: 0, s: 1.12, x: 500, y: 790 },
  { at: 4, dur: 80, s: 1.18, x: 492, y: 760 },
  { at: COVER.great - 8, dur: 24, s: 2.25, x: 505, y: 1120 },
  { at: COVER.kind - 8, dur: 24, s: 2.0, x: 292, y: 494 },
  { at: COVER.ready - 6, dur: 26, s: 1.08, x: 500, y: 800 },
  { at: TWIST.turn - 8, dur: 24, ...TF },
  { at: TWIST.turn + TURN_LEN + 2, dur: 30, ...fitRect(P1A, "w") },
  { at: INVOICES.same - 4, dur: 22, s: 2.3, x: 746, y: 447 },
  { at: SPAM.one - 9, dur: 24, s: 2.4, x: 255, y: 1140 },
  { at: JAIL.nobody - 7, dur: 22, s: 2.31, x: 736, y: 1140 },
  { at: JAIL.end - 28, dur: 32, ...TF },
  { at: BASE.turn + TURN_LEN + 2, dur: 16, ...FULL },
  { at: BASE.secret, dur: 28, s: 1.93, x: 310, y: 500 },
  { at: DOMAINS.separate - 6, dur: 26, s: 1.93, x: 310, y: 1040 },
  { at: DOMAINS.built - 3, dur: 22, s: 2.4, x: 330, y: 432 },
  { at: TRAIN.each, cut: true, s: 3.0, x: 791, y: 362 },
  { at: TRAIN.before - 4, dur: 20, s: 3.0, x: 791, y: 500 },
  { at: HOME.and - 6, dur: 22, s: 2.75, x: 791, y: 1176 },
  { at: HOME.safe + 9, dur: 16, ...TF },
  { at: FINAL.turn + TURN_LEN + 2, dur: 14, ...FULL },
  { at: FINAL.reply + 2, dur: 22, s: 1.55, x: 630, y: 790 },
  { at: CONT.to - 4, dur: 22, s: 1.95, x: 705, y: 1052 },
  { at: AD.turn - 12, dur: 14, ...TF },
  { at: AD.turn + TURN_LEN + 2, dur: 18, ...FULL },
  { at: AD.base - 4, dur: 30, s: 1.1, x: 500, y: 900 },
  { at: AD.start - 2, dur: 34, s: 1.18, x: 500, y: 1205, drift: 0.0003 },
];

const PAGES = [Cover, PageOne, PageTwo, PageThree, BackAd];

const DeskProps: React.FC = () => (
  <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs>
      <linearGradient id="pencil" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F9D35A" />
        <stop offset="0.5" stopColor="#E9B634" />
        <stop offset="1" stopColor="#B9861C" />
      </linearGradient>
      <linearGradient id="blade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F2F4F6" />
        <stop offset="1" stopColor="#8D949C" />
      </linearGradient>
    </defs>
    <g transform="translate(640 1700) rotate(-14)">
      <rect x={-250} y={-14} width={500} height={34} rx={4} fill="rgba(10,5,0,0.45)" transform="translate(16 22)" />
      <rect x={-250} y={-14} width={440} height={28} fill="url(#pencil)" />
      <rect x={-290} y={-14} width={44} height={28} rx={6} fill="#E58C9A" />
      <rect x={-252} y={-15} width={18} height={30} fill="#B9B4A8" />
      <path d="M190 -14 L250 0 L190 14 Z" fill="#E6C9A0" />
      <path d="M232 -4 L250 0 L232 4 Z" fill="#2A2522" />
    </g>
    <g transform="translate(150 1760) rotate(24)">
      <path d="M0 0 L250 -18 L250 -6 L0 6 Z" fill="url(#blade)" stroke="#5E646C" strokeWidth={2} />
      <path d="M0 4 L246 22 L244 34 L0 14 Z" fill="url(#blade)" stroke="#5E646C" strokeWidth={2} />
      <ellipse cx={-50} cy={-24} rx={46} ry={30} fill="none" stroke="#C8332A" strokeWidth={18} />
      <ellipse cx={-56} cy={34} rx={46} ry={30} fill="none" stroke="#C8332A" strokeWidth={18} />
      <circle cx={10} cy={6} r={8} fill="#7A8088" />
    </g>
  </svg>
);

export const IssueOne: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, CAMS);
  const stage = TURNS.filter((t) => f >= t.at).length;
  const Page = PAGES[stage]!;
  const turn = stage > 0 ? TURNS[stage - 1]! : null;
  const turning = turn !== null && f < turn.at + TURN_LEN;
  const tt = turn ? EASE.inOut(clamp01((f - turn.at) / TURN_LEN)) : 0;
  const settled = TURNS.filter((t) => f >= t.at + TURN_LEN);
  const left = settled.length ? settled[settled.length - 1]!.back : null;
  const open = f >= TWIST.turn + TURN_LEN ? 1 : 0;
  const shake = SHAKE_AT.reduce((m, at, i) => (f >= at && f < at + 12 ? Math.max(m, (1 - (f - at) / 12) * (i === 0 ? 18 : 7)) : m), 0);
  const sx = jit(`cx${f}`, shake);
  const sy = jit(`cy${f}`, shake);
  return (
    <AbsoluteFill style={{ background: "#2E1C10", overflow: "hidden" }}>
      <Preload extra={Object.values(PRINT)} />
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: camCss(cam, sx, sy) }}>
        <Desk />
        <DeskProps />
        <BookEdges open={open} />
        {left ? <PrintPage src={left} x={-1000} /> : null}
        <div style={{ position: "absolute", left: 0, top: 0 }}>
          <Page f={f} />
        </div>
        {turning && turn ? (
          <div style={{ position: "absolute", left: 0, top: 0 }}>
            <PageTurn t={tt} front={turn.front} back={turn.back} />
          </div>
        ) : null}
        <Gutter open={open} />
      </div>
      <DeskLight f={f} />
      <Vignette strength={0.34} color="24,12,2" />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};
