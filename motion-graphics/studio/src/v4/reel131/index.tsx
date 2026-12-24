import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  armArt,
  Bench,
  Board,
  boil,
  type Cam,
  Chair,
  CourtCaptions,
  CourtStage,
  CT,
  Dock,
  Dust,
  Easel,
  Envelope,
  exhibitTag,
  Figure,
  Floor,
  frameOn,
  Gavel,
  gavelAngle,
  Ink,
  JUDGE,
  judgeArt,
  type Light,
  loadLogo,
  mixCam,
  Pew,
  shake,
  tableCam,
  Window,
  Shafts,
  Sheet,
  Slam,
  SoundBlock,
  stampArt,
  Table,
  typedLine,
  type V3,
  Wall,
  WoodBox,
} from "../kits/courtroom-pro";
import { EASE, Grain, tween, Vignette, Wordmark } from "../kits/premium";
import {
  BINDER,
  binderCover,
  BOARD,
  CHARGE,
  chargeCard,
  circleArt,
  coldOnly,
  DAY,
  dayCard,
  DOMAIN_Y,
  DOMAINCARD,
  domainCard,
  DOMAINS,
  ENV,
  envelopeFront,
  exhibitA,
  exhibitABack,
  exhibitB,
  exhibitC,
  limitLine,
  listBracket,
  LOG_ROW,
  logBar,
  logSheet,
  MAIL,
  MAIL_AT,
  MAILCARD,
  mailCard,
  mainDomainNote,
  NOTICE,
  noticeSheet,
  pill,
  PLACARD,
  placard,
  RECORDSHEET,
  recordSheet,
  REPLYCARD,
  replyCard,
  signature,
  toggle,
  VERDICT,
  verdictSheet,
} from "./art";
import { ACQUIT, APPEAL, BRIEF, CAPTIONS, DOCK, DURATION, END, EXA, EXB, EXC, GUILTY, HOOK, LINES, LOG, MAIN, RECORD, RELEASE, REPLY, SENTENCE } from "./timing";

const FLAT: V3 = [-Math.PI / 2, 0, 0];
const LINEAR = (x: number) => x;
const flash = (f: number, at: number, tail = 4) => (f < at ? 0 : Math.exp(-(f - at) / tail));
const drift = (f: number, a: number, b: number, from: Cam, to: Cam) => mixCam(from, to, tween(f, a, b, LINEAR));
const look = (pos: V3, tgt: V3, fov = 46): Cam => ({ pos, tgt, fov });
const ENV_Y = 8.3;

const X = { bench: 0, dock: 60, easel: -60, table: 120, pew: 180, top: 240 };
const BOARD_Y = 1.4 + BOARD.h / 2;

type ShotId = "hook" | "dock" | "exA" | "exB" | "guilty" | "sentence" | "appeal" | "exC" | "log" | "main" | "acquit" | "release" | "reply" | "brief" | "record";

const SHOTS: [ShotId, number][] = [
  ["hook", 0],
  ["dock", DOCK.cut],
  ["exA", EXA.cut],
  ["exB", EXB.cut],
  ["guilty", GUILTY.cut],
  ["sentence", SENTENCE.cut],
  ["appeal", APPEAL.cut],
  ["exC", EXC.cut],
  ["log", LOG.cut],
  ["main", MAIN.cut],
  ["acquit", ACQUIT.cut],
  ["release", RELEASE.cut],
  ["reply", REPLY.cut],
  ["brief", BRIEF.cut],
  ["record", RECORD.cut],
];

const shotAt = (f: number) => {
  let cur = SHOTS[0]!;
  for (const s of SHOTS) if (f >= s[1]) cur = s;
  const i = SHOTS.indexOf(cur);
  return { id: cur[0], from: cur[1], to: SHOTS[i + 1]?.[1] ?? END };
};

const easelCam = (f: number, from: number, to: number, s0 = 82, s1 = 86) => drift(f, from, to, frameOn(X.easel, BOARD_Y, s0, { mid: 730, ox: -1.2, oy: 1.2 }), frameOn(X.easel, BOARD_Y, s1, { mid: 730, ox: 0.6, oy: 0.8 }));

const camFor = (id: ShotId, f: number, from: number, to: number): Cam => {
  switch (id) {
    case "hook":
      return drift(f, 0, to, look([1.2, 2.4, 13.6], [0, 7.1, -3], 52), look([0.6, 2.6, 12.6], [0, 7.3, -3], 51));
    case "dock":
      return drift(f, from, to, frameOn(X.dock, ENV_Y, 90, { mid: 570, ox: 1.4, oy: 1.6 }), frameOn(X.dock, ENV_Y, 94, { mid: 570, ox: -0.4, oy: 1.2 }));
    case "release":
      return drift(f, from, to, frameOn(X.dock, ENV_Y, 90, { mid: 570, ox: -1, oy: 1.4 }), frameOn(X.dock, ENV_Y, 94, { mid: 570, ox: 0.6, oy: 1.2 }));
    case "exA":
    case "exB":
    case "exC":
    case "log":
      return easelCam(f, from, to);
    case "sentence": {
      const base = easelCam(f, from, to, 80, 82);
      const close = frameOn(X.easel, BOARD_Y - 0.4, 95, { mid: 700, ox: -0.3, oy: 0.4 });
      return mixCam(base, close, tween(f, SENTENCE.push, SENTENCE.push + 26, EASE.inOut));
    }
    case "guilty":
    case "acquit":
      return drift(f, from, to, tableCam(X.top - 0.9, 0.9, 106, { mid: 770, tilt: 0.5, ox: -0.6 }), tableCam(X.top - 0.9, 0.9, 110, { mid: 770, tilt: 0.48, ox: 0.2 }));
    case "appeal":
      return drift(f, from, to, tableCam(X.table - 0.2, 0.4, 93, { mid: 700, ox: 0.6 }), tableCam(X.table - 0.2, 0.4, 96, { mid: 700, ox: 0.1 }));
    case "reply":
      return drift(f, from, to, tableCam(X.table, 0.6, 100, { mid: 740 }), tableCam(X.table, 0.6, 104, { mid: 740 }));
    case "brief":
      return drift(f, from, to, tableCam(X.table - 0.1, 0.6, 95, { mid: 720, ox: -0.5 }), tableCam(X.table - 0.1, 0.6, 98, { mid: 720 }));
    case "record":
      return mixCam(tableCam(X.table - 0.3, 0.9, 90, { mid: 830, ox: 0.6 }), tableCam(X.table - 0.3, 0.9, 94, { mid: 830 }), tween(f, from, END, EASE.out));
    case "main":
      return drift(f, from, to, frameOn(X.pew, 5.4, 94, { mid: 680, ox: 1.2, oy: 3 }), frameOn(X.pew, 5.4, 98, { mid: 680, ox: -0.4, oy: 2.6 }));
  }
};

const lightFor = (id: ShotId): Light => {
  switch (id) {
    case "hook":
      return { aim: [0, 7, -2], power: 7.5, angle: 0.55 };
    case "dock":
    case "release":
      return { aim: [X.dock, 5, 0], power: 7, angle: 0.5 };
    case "exA":
    case "exB":
    case "exC":
    case "log":
    case "sentence":
      return { aim: [X.easel, 6.5, 0], power: 6.2, angle: 0.55, fill: 0.45 };
    case "guilty":
    case "acquit":
      return { aim: [X.top, 0, 0], from: [-16, 17, 8], power: 6.4, angle: 0.5, fill: 0.4 };
    case "main":
      return { aim: [X.pew, 5, 0], power: 6.6, angle: 0.55 };
    default:
      return { aim: [X.table, 0, 0], from: [-16, 18, 8], power: 6.2, angle: 0.5, fill: 0.42 };
  }
};

const HITS: [number, number][] = [
  [HOOK.raps[0], 0.1],
  [HOOK.raps[1], 0.14],
  [DOCK.spam, 0.12],
  [GUILTY.hit, 0.5],
  ...SENTENCE.stamps.map((s): [number, number] => [s, 0.06]),
  [MAIN.stamp, 0.12],
  [ACQUIT.hit, 0.4],
  [RELEASE.stamp, 0.12],
  [REPLY.land, 0.1],
];

const Room: React.FC<{ x: number; z?: number }> = ({ x, z = -8 }) => (
  <>
    <Wall x={x} z={z} />
    <Floor at={[x, 0]} />
  </>
);

const HookSet: React.FC<{ f: number }> = ({ f }) => {
  const down = HOOK.raps.some((h) => f >= h - 1 && f < h + 5);
  const v = boil(f);
  return (
    <>
      <Room x={0} />
      <Window at={[0, 14.6, -7.1]} w={9.4} h={11.5} glow={1.15} />
      <Chair at={[0, 9.4, -4.8]} />
      <Figure tex={judgeArt(down ? "down" : "up", v)} w={JUDGE.w} h={JUDGE.h} scale={1.18} at={[0.4, 6.55 + (JUDGE.h * 1.18) / 2 - 0.45, -3.3]} dark={0.92} />
      <Bench at={[0, 0, -2]} label="The Spam Filter" />
      {HOOK.raps.map((h) => (
        <Dust key={h} f={f} at={h} origin={[2.2, 6.9, -0.4]} count={6} spread={1.2} />
      ))}
    </>
  );
};

const DockSet: React.FC<{ f: number; release?: boolean }> = ({ f, release = false }) => {
  const tremble = release ? 0 : Math.sin(f * 1.7) * 0.012 + Math.sin(f * 2.9) * 0.006;
  const out = release ? tween(f, RELEASE.out, RELEASE.out + 22, EASE.in) : 0;
  const hop = release ? Math.sin(tween(f, RELEASE.out, RELEASE.out + 22, LINEAR) * Math.PI) * 0.8 : 0;
  const spam = stampArt("Spam", CT.red, 150);
  const inbox = stampArt("Inbox", CT.green, 130);
  const tagDrop = tween(f, DOCK.tag - 6, DOCK.tag + 4, EASE.out);
  const chargeIn = tween(f, DOCK.charge - 8, DOCK.charge + 4, EASE.out);
  return (
    <>
      <Room x={X.dock} />
      <group position={[X.dock + out * 14, ENV_Y + hop, -0.8]} rotation={[0, 0, tremble - out * 0.08]}>
        <Envelope front={envelopeFront()} at={[0, 0, 0]} w={ENV.w} h={ENV.h}>
          {release ? <Slam f={f} at={RELEASE.stamp} tex={inbox.tex} w={inbox.w} h={inbox.h} x={1.6} y={-1.4} rot={-0.08} /> : null}
        </Envelope>
        {!release && f >= DOCK.tag - 6 ? (
          <Sheet tex={exhibitTag("Cold email")} w={3.4} h={1.3} at={[-2.5, 1.85 + (1 - tagDrop) * 3, 0.3]} rot={[0, 0, 0.1 + (1 - tagDrop) * 0.3]} curl={0.2} />
        ) : null}
      </group>
      <Dock at={[X.dock, 0, 0]} gate={release ? tween(f, RELEASE.gate, RELEASE.gate + 14, EASE.out) : 0} />
      {!release && f >= DOCK.charge - 8 ? (
        <Sheet tex={chargeCard()} w={CHARGE.w} h={CHARGE.h} at={[X.dock - 0.6, 3.05 - (1 - chargeIn) * 1.2, 0.5]} rot={[0, 0, -0.02]} curl={0.15}>
          <Slam f={f} at={DOCK.spam} tex={spam.tex} w={spam.w} h={spam.h} x={1.4} y={-0.25} rot={-0.06} />
        </Sheet>
      ) : null}
      {release ? <Dust f={f} at={RELEASE.stamp} origin={[X.dock + 0.3, 6.6, 0]} count={8} spread={2} /> : null}
    </>
  );
};

const EaselSet: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <Room x={X.easel} />
    <Easel at={[X.easel, 0, 0]} />
    {children}
  </>
);

const Tag: React.FC<{ f: number; at: number; label: string }> = ({ f, at, label }) => {
  if (f < at - 5) return null;
  const k = tween(f, at - 5, at + 3, EASE.out);
  return <Sheet tex={exhibitTag(label)} w={3.4} h={1.3} at={[BOARD.w / 2 - 2.1, BOARD.h / 2 - 0.1 + (1 - k) * 1.5, 0.08 + (1 - k) * 0.8]} rot={[0, 0, 0.07 + (1 - k) * 0.2]} curl={0.1} />;
};

const ExA: React.FC<{ f: number }> = ({ f }) => {
  const circle = tween(f, EXA.circle, EXA.circle + 14, LINEAR);
  const note = tween(f, EXA.note, EXA.note + 18, LINEAR);
  return (
    <EaselSet>
      <Board front={exhibitA()} w={BOARD.w} h={BOARD.h} at={[X.easel, BOARD_Y, 0.3]}>
        <Tag f={f} at={EXA.tag} label="Exhibit A" />
        <Ink tex={circleArt()} w={BOARD.w} h={4} x={0.45} y={-0.15} p={circle} order={3} />
        <Ink tex={mainDomainNote()} w={BOARD.w} h={1.6} x={1.95} y={1.8} p={note} order={3} rot={-0.04} />
      </Board>
    </EaselSet>
  );
};

const ExB: React.FC<{ f: number }> = ({ f }) => {
  const day = tween(f, EXB.day - 6, EXB.day + 4, EASE.out);
  const bracket = tween(f, EXB.bracket, EXB.bracket + 14, LINEAR);
  const ring = stampArt("All at once", CT.red, 70);
  return (
    <EaselSet>
      <Board front={exhibitB()} w={BOARD.w} h={BOARD.h} at={[X.easel, BOARD_Y, 0.3]}>
        <Tag f={f} at={EXB.tag} label="Exhibit B" />
        <Ink tex={listBracket()} w={BOARD.h} h={1.6} x={0.7} y={0.1} p={bracket} order={3} rot={-Math.PI / 2} />
        {f >= EXB.day - 6 ? (
          <Sheet tex={dayCard()} w={DAY.w} h={DAY.h} at={[3.2, 0.2 + (1 - day) * 1.2, 0.12 + (1 - day) * 1.5]} rot={[0, 0, -0.06 + (1 - day) * 0.2]} curl={0.15}>
            <Slam f={f} at={EXB.circle} tex={ring.tex} w={ring.w} h={ring.h} y={-1.35} rot={0.05} />
          </Sheet>
        ) : null}
      </Board>
    </EaselSet>
  );
};

const TopSet: React.FC<{ f: number; hit: number; verdict: "guilty" | "acquit" }> = ({ f, hit, verdict }) => {
  const angle = gavelAngle(f, [hit], 0.9, 10, 0.02);
  const s = verdict === "guilty" ? stampArt("Guilty", CT.red, 168) : stampArt("Not guilty", CT.green, 118);
  const block: V3 = [X.top + 2.6, 0.23, -4.4];
  return (
    <>
      <WoodBox size={[30, 0.6, 20]} at={[X.top, -0.3, -2]} tone="dark" r={0.1} />
      <Floor at={[X.top, 0]} y={-8} />
      <SoundBlock at={block} />
      <group position={[block[0] + 3.4, 1.21, block[2] - 1.6]} rotation={[0, 0.44, 0]}>
        <group rotation={[0, 0, -angle]}>
          <Gavel at={[-3.72, 0, 0]} angle={0} />
        </group>
      </group>
      <Sheet tex={verdictSheet()} w={VERDICT.w} h={VERDICT.h} at={[X.top - 0.9, 0.03, 0.9]} rot={[-Math.PI / 2, 0, 0.03]} curl={0.12}>
        <Slam f={f} at={hit} tex={s.tex} w={s.w} h={s.h} y={-1.75} rot={verdict === "guilty" ? -0.07 : -0.04} />
      </Sheet>
      <Dust f={f} at={hit} origin={[block[0], 0.5, block[2]]} count={12} spread={3} />
      <Dust f={f} at={hit} origin={[X.top - 0.9, 0.3, -0.6]} count={8} spread={4} color="#F4E4C8" />
    </>
  );
};

const Sentence: React.FC<{ f: number }> = ({ f }) => {
  const flip = tween(f, SENTENCE.flip, SENTENCE.flip + 16, EASE.inOut);
  const spam = stampArt("Spam", CT.red, 84);
  return (
    <EaselSet>
      <Board
        front={exhibitA()}
        back={exhibitABack()}
        w={BOARD.w}
        h={BOARD.h}
        at={[X.easel, BOARD_Y, 0.3]}
        flip={flip}
        backChildren={MAIL.map((m, i) => {
          const [x, y] = MAIL_AT(i);
          return (
            <group key={i}>
              <Ink tex={mailCard(m)} w={MAILCARD.w} h={MAILCARD.h} x={x} y={y} order={2} scale={m === "Invoice" ? 1 + tween(f, SENTENCE.invoice - 14, SENTENCE.invoice - 4, EASE.out) * 0.07 : 1} />
              <Slam f={f} at={SENTENCE.stamps[i]!} tex={spam.tex} w={spam.w} h={spam.h} x={x + 0.5} y={y - 0.5} rot={-0.07 + (i % 3) * 0.05} order={4} />
            </group>
          );
        })}
      >
        {flip < 0.5 ? <Tag f={f} at={0} label="Exhibit A" /> : null}
      </Board>
    </EaselSet>
  );
};

const Appeal: React.FC<{ f: number }> = ({ f }) => {
  const sign = tween(f, APPEAL.sign, APPEAL.signed, EASE.inOut);
  const sx = -4.4 + sign * 4.2;
  const lift = f < APPEAL.sign ? tween(f, APPEAL.cut, APPEAL.sign, EASE.out) : 1 - tween(f, APPEAL.signed + 4, APPEAL.signed + 20, EASE.in);
  const v = boil(f, 3);
  return (
    <>
      <Table at={[X.table, 0, 0]} />
      <Floor at={[X.table, 0]} y={-8} />
      <Sheet tex={noticeSheet()} w={NOTICE.w} h={NOTICE.h} at={[X.table - 0.2, 0.03, 0.4]} rot={[-Math.PI / 2, 0, 0.02]} curl={0.1}>
        <Ink tex={signature()} w={4.6} h={1.8} x={-2.2} y={-2.55} p={sign} order={3} />
      </Sheet>
      <Figure tex={armArt("counsel", v)} w={9} h={4} at={[X.table + sx + 4.11 + (1 - lift) * 8, 0.9, 0.4 + 2.55 + 0.6 + 0.12 + (1 - lift) * 2]} rot={[-Math.PI / 2, 0, -0.35]} />
    </>
  );
};

const ExC: React.FC<{ f: number }> = ({ f }) => {
  const only = tween(f, EXC.only, EXC.only + 18, LINEAR);
  return (
    <EaselSet>
      <Board front={exhibitC()} w={BOARD.w} h={BOARD.h} at={[X.easel, BOARD_Y, 0.3]}>
        <Tag f={f} at={EXC.tag} label="Exhibit C" />
        {DOMAINS.map((d, i) => {
          const at = EXC.cards[i]!;
          if (f < at - 6) return null;
          const k = tween(f, at - 6, at + 4, EASE.out);
          return <Sheet key={d} tex={domainCard(d)} w={DOMAINCARD.w} h={DOMAINCARD.h} at={[-1.3 + (1 - k) * 8, DOMAIN_Y(i) - 0.2, 0.06 + (1 - k) * 0.6]} rot={[0, 0, (i - 1) * 0.012 + (1 - k) * -0.1]} curl={0.08} />;
        })}
        <Ink tex={coldOnly()} w={BOARD.w} h={1.5} x={0.1} y={-4.45} p={only} order={3} />
      </Board>
    </EaselSet>
  );
};

const Log: React.FC<{ f: number }> = ({ f }) => {
  const limit = tween(f, LOG.limit - 2, LOG.limit + 10, EASE.out);
  const ok = stampArt("Under the limit", CT.green, 74);
  return (
    <EaselSet>
      <Board front={logSheet()} w={BOARD.w} h={BOARD.h} at={[X.easel, BOARD_Y, 0.3]}>
        <Tag f={f} at={LOG.cut + 6} label="Exhibit D" />
        {LOG.rows.map((at, i) => (
          <Ink key={i} tex={logBar(i + 1)} w={5.6} h={0.64} x={-BOARD.w / 2 + 2.1 + 2.8} y={LOG_ROW(i)} p={tween(f, at - 2, at + 8 + i * 2, EASE.out)} order={3} />
        ))}
        <Ink tex={limitLine()} w={1.6} h={7} x={-BOARD.w / 2 + 6.9} y={LOG_ROW(2) - 0.55} opacity={limit} scale={0.9 + limit * 0.1} order={4} />
        <Slam f={f} at={LOG.tick} tex={ok.tex} w={ok.w} h={ok.h} x={0.2} y={-4.35} rot={-0.04} />
      </Board>
    </EaselSet>
  );
};

const Main: React.FC<{ f: number }> = ({ f }) => {
  const s = stampArt("Not involved", CT.green, 96);
  return (
    <>
      <Room x={X.pew} z={-6} />
      <Pew at={[X.pew, 0, 0]} />
      <Sheet tex={placard()} w={PLACARD.w} h={PLACARD.h} at={[X.pew, 3.25 + PLACARD.h / 2 + 0.05, 0.4]} rot={[-0.12, 0, -0.01]} curl={0.06}>
        <Slam f={f} at={MAIN.stamp} tex={s.tex} w={s.w} h={s.h} y={-1.42} x={0} rot={-0.04} />
      </Sheet>
    </>
  );
};

const Reply: React.FC<{ f: number }> = ({ f }) => {
  const k = tween(f, REPLY.cut - 8, REPLY.land - 8, EASE.out);
  const away = tween(f, REPLY.land + 4, REPLY.land + 24, EASE.in);
  const drop = f >= REPLY.land ? 0 : 1;
  const v = boil(f, 3);
  const x = (1 - k) * 9;
  return (
    <>
      <Table at={[X.table, 0, 0]} />
      <Floor at={[X.table, 0]} y={-8} />
      <Sheet tex={noticeSheet()} w={NOTICE.w} h={NOTICE.h} at={[X.table - 5.4, 0.02, -6.2]} rot={[-Math.PI / 2, 0, 0.16]} curl={0.08}>
        <Ink tex={signature()} w={4.6} h={1.8} x={-2.2} y={-2.55} order={3} />
      </Sheet>
      <Sheet tex={replyCard()} w={REPLYCARD.w} h={REPLYCARD.h} at={[X.table + x, 0.06 + drop * 0.9, 0.6]} rot={[-Math.PI / 2, 0, -0.03 + (1 - k) * 0.2]} curl={0.08} />
      <Figure tex={armArt("bailiff", v)} w={9} h={4} at={[X.table + x + 6.6 + away * 10, 1.4, 0.55]} rot={[-Math.PI / 2, 0, -0.08]} />
      <Dust f={f} at={REPLY.land} origin={[X.table, 0.2, 0.6]} count={8} spread={3.5} color="#F2E2C8" />
    </>
  );
};

const Brief: React.FC<{ f: number }> = ({ f }) => {
  const k = tween(f, BRIEF.cut - 4, BRIEF.cut + 10, EASE.out);
  return (
    <>
      <Table at={[X.table, 0, 0]} />
      <Floor at={[X.table, 0]} y={-8} />
      <Sheet tex={binderCover()} w={BINDER.w} h={BINDER.h} at={[X.table - 0.1, 0.2 + (1 - k) * 1.5, 0.6]} rot={[-Math.PI / 2, 0, -0.015 + (1 - k) * 0.06]} curl={0.04}>
        {DOMAINS.map((d, i) => (
          <Ink key={d} tex={pill()} w={2.6} h={0.8} x={BINDER.w / 2 - 1.75} y={BINDER.h / 2 - (448 + i * 105) / 100} scale={1 + flash(f, BRIEF.rows[i]!, 2.5) * 0.15} opacity={f >= BRIEF.rows[i]! ? 1 : 0} order={3} />
        ))}
        <Ink tex={toggle(f >= BRIEF.rows[2]! + 8)} w={1.9} h={1} x={BINDER.w / 2 - 1.6} y={-BINDER.h / 2 + 1.1} order={3} />
      </Sheet>
      <WoodBox size={[BINDER.w + 0.3, 0.16, BINDER.h + 0.3]} at={[X.table - 0.1, 0.08 + (1 - k) * 1.5, 0.6]} tone="dark" r={0.06} color="#7A2A20" />
    </>
  );
};

const RECORD_LINES = [
  { ...LINES.start, size: 176, y: 1.3, color: CT.ink },
  { ...LINES.url, size: 146, y: -0.7, color: CT.brand },
  { ...LINES.pay, size: 100, y: -2.45, color: CT.ink },
];

const Record: React.FC<{ f: number }> = ({ f }) => {
  const caretOn = Math.floor(f / 15) % 2 === 0;
  return (
    <>
      <Table at={[X.table, 0, 0]} />
      <Floor at={[X.table, 0]} y={-8} />
      <Sheet tex={recordSheet()} w={RECORDSHEET.w} h={RECORDSHEET.h} at={[X.table - 0.3, 0.03, 0.9]} rot={[-Math.PI / 2, 0, 0.01]} curl={0.08}>
        {RECORD_LINES.map((l) => {
          const t = typedLine(l.text, l.size, l.color, 740);
          const n = l.at.filter((x) => x <= f).length;
          if (!n) return null;
          return <Ink key={l.text} tex={t.tex} w={t.w} h={t.h} x={-RECORDSHEET.w / 2 + 0.5 + t.w / 2} y={l.y} p={t.stops[n - 1]} order={3} />;
        })}
        {caretOn && f >= LINES.pay.at[LINES.pay.at.length - 1]! ? <mesh position={[-RECORDSHEET.w / 2 + 0.5 + typedLine(LINES.pay.text, 100, CT.ink, 740).w - 0.05, -2.45, 0.02]}><planeGeometry args={[0.08, 1.0]} /><meshBasicMaterial color={CT.ink} /></mesh> : null}
      </Sheet>
      <group position={[X.table + 4.4, 0.46, -5.6]} rotation={[Math.PI / 2, 0, -0.5]}>
        <Gavel at={[0, 0, 0]} angle={0} />
      </group>
    </>
  );
};

const Scene: React.FC<{ id: ShotId; f: number }> = ({ id, f }) => {
  switch (id) {
    case "hook":
      return <HookSet f={f} />;
    case "dock":
      return <DockSet f={f} />;
    case "release":
      return <DockSet f={f} release />;
    case "exA":
      return <ExA f={f} />;
    case "exB":
      return <ExB f={f} />;
    case "guilty":
      return <TopSet f={f} hit={GUILTY.hit} verdict="guilty" />;
    case "acquit":
      return <TopSet f={f} hit={ACQUIT.hit} verdict="acquit" />;
    case "sentence":
      return <Sentence f={f} />;
    case "appeal":
      return <Appeal f={f} />;
    case "exC":
      return <ExC f={f} />;
    case "log":
      return <Log f={f} />;
    case "main":
      return <Main f={f} />;
    case "reply":
      return <Reply f={f} />;
    case "brief":
      return <Brief f={f} />;
    case "record":
      return <Record f={f} />;
  }
};

export const TheVerdict: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("court assets"));
  useEffect(() => {
    Promise.all([fontsReady, loadLogo()]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#0E0907" }} />;
  const shot = shotAt(f);
  const cam = shake(f, camFor(shot.id, f, shot.from, shot.to), HITS);
  const light = lightFor(shot.id);
  const red = shot.id === "guilty" ? flash(f, GUILTY.hit, 8) : 0;
  const shafts = shot.id === "hook" || shot.id === "dock" || shot.id === "release" || shot.id === "main";
  return (
    <AbsoluteFill style={{ background: "#0E0907", overflow: "hidden" }}>
      <CourtStage f={f} cam={cam} light={light}>
        <Scene id={shot.id} f={f} />
      </CourtStage>
      {shafts ? <Shafts f={f} strength={shot.id === "hook" ? 1 : 0.7} /> : null}
      {shot.id === "hook" ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 26% at 52% 22%, rgba(255,226,180,0.34) 0%, rgba(255,226,180,0) 100%)", mixBlendMode: "screen" }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(132deg, rgba(255,200,130,0.16) 0%, rgba(255,200,130,0.04) 36%, rgba(255,200,130,0) 56%)", mixBlendMode: "screen" }} />
      {red > 0.01 ? <AbsoluteFill style={{ background: `rgba(200,20,26,${red * 0.22})`, mixBlendMode: "multiply" }} /> : null}
      <Vignette strength={0.36} />
      <CourtCaptions f={f} lines={CAPTIONS} y={1196} />
      {f >= BRIEF.cut ? <Wordmark f={f} at={BRIEF.cut + 4} x={70} y={160} width={250} variant="white" /> : null}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

export { DURATION };
