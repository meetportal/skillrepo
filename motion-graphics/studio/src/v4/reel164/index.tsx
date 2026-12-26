import React from "react";
import { random, useCurrentFrame } from "remotion";
import words from "../../../public/vo/164-hinglish-clay-stopmotion/words.json";
import {
  Backdrop,
  CLAY,
  Clay,
  ClayCaption,
  ClayStage,
  ClayText,
  Cloud,
  ContactShadow,
  Cottage,
  CounterFlag,
  drawingOf,
  easeOut,
  ellipse,
  Envelope,
  type Face,
  Felt,
  FilterMachine,
  Flower,
  Gate,
  Heart,
  Hill,
  hopY,
  keyed,
  Mailbox,
  Moon,
  Office,
  on2,
  Pebble,
  Person,
  Plate,
  pop,
  Preload,
  type Pt,
  ramp,
  ReplyCard,
  Road,
  Rope,
  SpamBox,
  squashT,
  Sun,
  superellipse,
  ThoughtBubble,
  Tree,
  Tuft,
  MailinfraMark,
  Scoop,
  dof,
  clamp01 as clamp,
} from "../kits/claymation-town-pro";
import { Vignette } from "../kits/premium";
import { BACK, BRAND, CAPTION_HIDE, CATCH, CROWD, CTA, CUT, DAYS, DURATION, HOMES, HOOK, JOB, MAIN, OPEN, OUT, ROAD, STUCK, VO_AT } from "./timing";

type Cam = { s: number; x: number; y: number };
const camKeys = (f: number, keys: [number, Cam][]): Cam => {
  const t = on2(f);
  let cur = keys[0]![1];
  for (let i = 1; i < keys.length; i++) {
    const [at, k] = keys[i]!;
    const [prevAt] = keys[i - 1]!;
    if (t < prevAt) break;
    const dur = Math.max(2, at - prevAt);
    const p = keyed(t, [[prevAt, 0], [prevAt + dur, 1]]);
    if (t >= prevAt) cur = { s: cur.s + (k.s - cur.s) * p, x: cur.x + (k.x - cur.x) * p, y: cur.y + (k.y - cur.y) * p };
  }
  return cur;
};

const blinkAt = (f: number, seed: number, every = 70) => {
  const t = on2(f);
  const k = Math.floor(t / every);
  const off = Math.floor(random(`bl${seed}-${k}`) * (every - 10));
  return t - k * every >= off && t - k * every < off + 4;
};

const FarTown: React.FC<{ d: number; y: number; office?: number; blur?: 7 | 11; cottages?: boolean }> = ({ d, y, office, blur = 7, cottages = false }) => (
  <g filter={dof(blur)}>
    <Hill x={160} y={y - 120} w={900} h={170} color="#8DAA62" d={d} seed={11} />
    <Hill x={860} y={y - 150} w={1000} h={200} color="#7C9D57" d={d} seed={12} />
    <Hill x={520} y={y - 70} w={1200} h={110} color="#90AE66" d={d} seed={13} />
    {office !== undefined ? <g transform={`translate(${office} ${y}) scale(0.36)`}><Office f={d * 2} x={0} y={0} sign="willowrig.co" seed={320} /></g> : null}
    {cottages ? (
      <>
        <Cottage f={d * 2} x={760} y={y} s={0.42} wall={CLAY.pink} roof={CLAY.teal} seed={410} smoke={false} />
        <Cottage f={d * 2} x={900} y={y + 10} s={0.38} wall={CLAY.mustard} roof={CLAY.terracotta} seed={420} smoke={false} />
        <Cottage f={d * 2} x={620} y={y + 6} s={0.36} wall="#9FC4C9" roof={CLAY.plum} seed={430} smoke={false} />
      </>
    ) : null}
    <Tree x={60} y={y + 4} s={0.7} d={d} seed={21} />
    <Tree x={990} y={y + 8} s={0.8} d={d} seed={22} color="#6E9645" />
    <Tree x={430} y={y} s={0.55} d={d} seed={23} />
  </g>
);

const Foreground: React.FC<{ d: number; y?: number }> = ({ d, y = 1880 }) => (
  <g filter={dof(7)}>
    <Tuft x={70} y={y} s={2.4} d={d} seed={31} />
    <Pebble x={300} y={y + 10} r={60} d={d} seed={32} />
    <Tuft x={1010} y={y + 10} s={2.6} d={d} seed={33} color="#6E8F43" />
    <Flower x={860} y={y + 20} s={2} d={d} seed={34} />
    <Pebble x={640} y={y + 40} r={44} d={d} seed={35} color="#C7B290" />
  </g>
);

const MidDressing: React.FC<{ d: number; items: [number, number, number, "tuft" | "pebble" | "flower"][] }> = ({ d, items }) => (
  <g>
    {items.map(([x, y, s, kind], i) =>
      kind === "tuft" ? <Tuft key={i} x={x} y={y} s={s} d={d} seed={50 + i} /> : kind === "flower" ? <Flower key={i} x={x} y={y} s={s} d={d} seed={60 + i} color={i % 2 ? CLAY.pink : "#F2D06B"} /> : <Pebble key={i} x={x} y={y} r={22 * s} d={d} seed={70 + i} />,
    )}
  </g>
);

const Hook: React.FC<{ f: number }> = ({ f }) => {
  const d = drawingOf(f);
  const hop = hopY(f, HOOK.envelope - 2, 16, 70);
  const wave = 128 + 24 * Math.sin(d * 1.1);
  const tag = pop(f, HOOK.pip - 2, 10);
  const sway = Math.sin(d * 0.5) * 2;
  return (
    <>
      <Backdrop d={d} horizon={1000}>
        <Cloud x={190} y={560} s={0.9} d={d} seed={101} />
        <Cloud x={820} y={740} s={0.7} d={d} seed={106} />
        <Sun f={f} x={880} y={500} r={62} />
        <FarTown d={d} y={1010} office={170} />
      </Backdrop>
      <Felt horizon={1000} d={d} />
      <g>
        <MidDressing d={d} items={[[120, 1120, 0.9, "tuft"], [930, 1100, 0.8, "flower"], [780, 1140, 0.9, "pebble"], [260, 1180, 0.8, "pebble"]]} />
      </g>
      {tag > 0 ? (
        <g transform={`translate(540 ${545 + sway}) ${squashT(Math.max(0.02, tag))}`}>
          <Plate text="Pip" x={0} y={0} size={112} d={d} seed={120} plate={CLAY.teal} ink="#FFF3DC" hang={260} tilt={sway} minW={300} />
        </g>
      ) : null}
      <Envelope f={f} x={540} y={1590 + hop.y} s={2.45} seed={7} hat face={on2(f) > HOOK.clay ? "smile" : "happy"} armR={wave} armL={22} squash={hop.s} blink={blinkAt(f, 1, 60)} look={[0.05, -0.05]} />
      <MidDressing d={d} items={[[150, 1660, 1.8, "tuft"], [930, 1700, 1.6, "flower"], [860, 1630, 1.2, "pebble"]]} />
      <Foreground d={d} />
    </>
  );
};

const Job: React.FC<{ f: number }> = ({ f }) => {
  const d = drawingOf(f);
  const people: { at: number; x: number; skin: string; hair: string; shirt: string; seed: number }[] = [
    { at: JOB.naye, x: -210, skin: "#E9B993", hair: "#3B2A22", shirt: CLAY.teal, seed: 140 },
    { at: JOB.logon, x: 0, skin: "#B57A52", hair: "#1F1712", shirt: CLAY.mustard, seed: 150 },
    { at: JOB.pahunchna, x: 210, skin: "#8C5B3C", hair: "#2A1C15", shirt: CLAY.pink, seed: 160 },
  ];
  const bubble = pop(f, CUT.job + 2, 10);
  const point = keyed(f, [[CUT.job, 40], [CUT.job + 10, 145]]);
  return (
    <>
      <Backdrop d={d} horizon={1060}>
        <Cloud x={160} y={520} s={0.7} d={d} seed={111} />
        <FarTown d={d} y={1070} office={140} />
      </Backdrop>
      <Felt horizon={1060} d={d} />
      <Road d={d} line={[[260, 2000], [380, 1700], [620, 1430], [780, 1240], [880, 1090]]} width={(t) => 210 - t * 170} seed={170} />
      <g>
        <MidDressing d={d} items={[[110, 1160, 0.8, "tuft"], [990, 1180, 0.9, "tuft"], [560, 1130, 0.7, "flower"]]} />
      </g>
      {bubble > 0 ? (
        <g transform={`translate(650 790) ${squashT(Math.max(0.02, bubble))}`}>
          <ThoughtBubble f={f} x={0} y={0} w={760} h={500} tail={[-300, 250]} seed={130}>
            {people.map((p, i) => {
              const s = pop(f, p.at - 2, 10);
              if (s <= 0) return null;
              return (
                <g key={i} transform={`translate(${p.x} 150) ${squashT(Math.max(0.02, s))}`}>
                  <Person f={f} x={0} y={0} s={0.95} seed={p.seed} skin={p.skin} hair={p.hair} shirt={p.shirt} wave={Math.sin(d * 1.3 + i) * 0.5 + 0.5} />
                </g>
              );
            })}
          </ThoughtBubble>
        </g>
      ) : null}
      <Envelope f={f} x={330} y={1640} s={1.95} seed={7} hat face="smile" armR={point} armL={24} look={[0.7, -0.6]} blink={blinkAt(f, 2, 50)} />
      <MidDressing d={d} items={[[900, 1700, 1.8, "tuft"], [760, 1820, 1.4, "pebble"]]} />
      <Foreground d={d} />
    </>
  );
};

const OFFICE_Y = 1440;
const OfficeSet: React.FC<{ f: number; door: number; peek?: number; rattle?: number; small?: number; signPulse?: number; peekFace?: Face; sunY?: number; children?: React.ReactNode }> = ({ f, door, peek = 0, rattle = 0, small = 0, signPulse = 0, peekFace = "shock", sunY, children }) => {
  const d = drawingOf(f);
  return (
    <>
      <Backdrop d={d} horizon={1150}>
        <Cloud x={140} y={640} s={0.75} d={d} seed={121} />
        <Cloud x={960} y={820} s={0.6} d={d} seed={126} />
        {sunY !== undefined ? <Sun f={f} x={900} y={sunY} r={64} /> : null}
        <FarTown d={d} y={1160} />
      </Backdrop>
      <Felt horizon={1150} d={d} />
      <g filter={dof(2)}>
        <Tree x={90} y={1250} s={1.05} d={d} seed={131} />
        <Tree x={1000} y={1270} s={1.15} d={d} seed={132} color="#6E9645" />
      </g>
      <Office f={f} x={540} y={OFFICE_Y} door={door} peek={peek} rattle={rattle} small={small} signPulse={signPulse} peekFace={peekFace} />
      <Road d={d} line={[[540, 1400], [560, 1560], [500, 1760], [440, 2000]]} width={(t) => 110 + t * 150} seed={180} />
      {children}
      <Foreground d={d} />
    </>
  );
};

const Out: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const door = keyed(f, [[OUT.pip - 4, 0], [OUT.nikla - 2, 1]], easeOut);
  const walkT = keyed(f, [[OUT.nikla - 2, 0], [OUT.main + 6, 1]], (x) => x);
  const x = 540 + walkT * 40;
  const y = 1395 + walkT * 270;
  const s = 0.78 + walkT * 0.62;
  const walking = t > OUT.nikla - 2 && t < OUT.main + 6;
  const turn = t >= OUT.aur - 2;
  const peek = keyed(f, [[OUT.aur, 0], [OUT.nahi + 6, 1]], (v) => v);
  const pulse = Math.max(0, Math.sin(((t - OUT.main) / 16) * Math.PI)) * (t >= OUT.main && t < OUT.main + 16 ? 1 : 0);
  const hop = hopY(f, OUT.akela - 4, 12, 50);
  return (
    <OfficeSet f={f} door={door} peek={peek} rattle={t > OUT.aur ? 0.8 : 0} signPulse={pulse}>
      {t >= OUT.nikla - 4 ? (
        <Envelope f={f} x={x} y={y + hop.y} s={s} seed={7} hat walk={walking ? t * 0.42 : null} face={turn ? "shock" : "smile"} look={turn ? [-0.2, -0.9] : [0.2, 0]} armL={turn ? 70 : 26} armR={turn ? 70 : 26 + Math.sin(t * 0.42) * 14} squash={hop.s} />
      ) : null}
    </OfficeSet>
  );
};

const CROWD_COLORS = [CLAY.grey, CLAY.cream, "#E7C9B5", "#B9C2C6", "#D8CCB4", "#C9D3B0", "#E9D6A8"];
const crowdMember = (i: number, t: number, t0base: number, rate = 2) => {
  const t0 = t0base + i * rate;
  const p = t - t0;
  if (p < 0) return null;
  const dir = (random(`cd${i}`) - 0.5) * 1.5;
  const speed = 7.2 + random(`cs${i}`) * 2.6;
  const y = OFFICE_Y - 40 + p * speed;
  const x = 540 + dir * p * speed * 0.9;
  if (y > 2100 || x < -180 || x > 1260) return null;
  const s = 0.42 + ((y - OFFICE_Y + 40) / 600) * 0.78;
  return { x, y, s, phase: p * 0.55 + i, color: CROWD_COLORS[i % CROWD_COLORS.length]!, face: (["happy", "calm", "smile"] as Face[])[i % 3]! };
};

const Crowd: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const d = drawingOf(f);
  const members = Array.from({ length: 48 }, (_, i) => ({ i, m: crowdMember(i, t, CUT.crowd - 60, 3) })).filter((e) => e.m !== null) as { i: number; m: NonNullable<ReturnType<typeof crowdMember>> }[];
  members.sort((a, b) => a.m.y - b.m.y);
  const count = t < CROWD.paanch - 2 ? 0 : Math.min(500, Math.round((500 * easeOut((t - CROWD.paanch + 2) / 16)) / 10) * 10);
  const flagIn = pop(f, CROWD.saath, 10);
  const sunY = keyed(f, [[CROWD.ek - 6, -260], [CROWD.ek + 4, 560], [CROWD.ek + 8, 530], [CROWD.ek + 12, 545]], easeOut);
  const hop = hopY(f, CUT.crowd + 2, 10, 30);
  return (
    <OfficeSet f={f} door={1} sunY={t > CROWD.ek - 8 ? sunY : undefined}>
      {members.map(({ i, m }) => (
        <Envelope key={i} f={f} x={m.x} y={m.y} s={m.s} seed={1000 + i * 13} crowd body={m.color} face={m.face} walk={m.phase} look={[0, 0.3]} blink={blinkAt(f, i, 40)} />
      ))}
      {flagIn > 0 ? (
        <g transform={`translate(110 1720) ${squashT(Math.max(0.02, flagIn))}`}>
          <CounterFlag f={f} x={0} y={0} s={1.2} value={count > 0 ? String(count) : "0"} at={count >= 500 ? CROWD.sau + 4 : -1} pole={600} seed={810} />
        </g>
      ) : null}
      <Envelope f={f} x={800 + (t > CROWD.uske ? 0 : 0)} y={1770 + hop.y} s={1.3} seed={7} hat face="shock" look={[-0.6, -0.5]} armL={100} armR={60} squash={hop.s} />
    </OfficeSet>
  );
};

const QUEUE: { x: number; y: number; s: number; c: string }[] = [
  { x: 40, y: 1400, s: 0.7, c: CLAY.grey },
  { x: 250, y: 1420, s: 0.72, c: "#E7C9B5" },
  { x: 460, y: 1390, s: 0.68, c: "#CFC3AE" },
  { x: 140, y: 1580, s: 0.82, c: "#B9C2C6" },
  { x: 600, y: 1560, s: 0.8, c: "#D8CCB4" },
  { x: -70, y: 1600, s: 0.84, c: CLAY.cream },
];
const MACHINE = { x: 640, y: 1170, s: 1.1 };
const SHOULDER: Pt = [MACHINE.x - 300 * MACHINE.s, MACHINE.y - 370 * MACHINE.s];
const BOX = { x: 480, y: 1700, s: 1.05, label: -330 };

const scoopAt = (t: number) => {
  const x = keyed(t, [[CATCH.filter, 170], [CATCH.sabko, 200], [CATCH.pakda, 260], [CATCH.pakda + 10, 300], [CATCH.bade - 2, 470], [CATCH.dabbe + 12, 470], [CATCH.band + 12, 200]]);
  const y = keyed(t, [[CATCH.filter, 700], [CATCH.sabko, 960], [CATCH.pakda, 1520], [CATCH.pakda + 10, 1300], [CATCH.bade - 2, 1080], [CATCH.dabbe + 12, 1080], [CATCH.band + 12, 720]]);
  const r = keyed(t, [[CATCH.pakda, 0], [CATCH.bade, -10], [CATCH.dabbe, 64], [CATCH.dabbe + 12, 64], [CATCH.band + 12, 0]]);
  return { x, y, r };
};

const Catch: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const d = drawingOf(f);
  const sc = scoopAt(t);
  const scooped = t >= CATCH.pakda;
  const dumped = t >= CATCH.dabbe + 2;
  const lid = keyed(f, [[CATCH.band - 6, 1], [CATCH.band, 0]], (x) => x * x);
  const impact = t >= CATCH.band && t < CATCH.band + 10;
  const boxSq = t < CATCH.band ? 1 : keyed(f, [[CATCH.band, 0.8], [CATCH.band + 4, 1.06], [CATCH.band + 8, 1]]);
  const boxPop = pop(f, CATCH.pakda + 6, 10);
  const look: [number, number] = t < CATCH.pakda ? [-0.9, 0.6] : t < CATCH.band ? [-0.4, 0.9] : [-0.3, 0.6];
  const march = Math.min(t - CUT.filter, 36);
  const walking = t - CUT.filter < 36;
  const fall = clamp((t - CATCH.dabbe - 2) / 8);
  return (
    <ClayStage f={f} cam={{ s: 1 + 0.02 * ramp(f, CUT.filter, CUT.stuck, (x) => x), x: 540, y: 960 }} shake={impact ? 1 : 0}>
      <Backdrop d={d} horizon={1040}>
        <Cloud x={150} y={560} s={0.65} d={d} seed={131} />
        <FarTown d={d} y={1050} />
      </Backdrop>
      <Felt horizon={1040} d={d} />
      <FilterMachine f={f} x={MACHINE.x} y={MACHINE.y} s={MACHINE.s} look={look} chomp={t > CATCH.pakda && t < CATCH.band ? 0.6 : 0} blink={blinkAt(f, 9, 60)} />
      {!scooped
        ? QUEUE.map((q, i) => <Envelope key={i} f={f} x={q.x + march * 2.2} y={q.y} s={q.s} seed={2000 + i * 7} crowd body={q.c} face={t > CATCH.sabko ? "shock" : "calm"} walk={walking ? (t - CUT.filter) * 0.5 + i : null} look={[0.8, -0.3]} />)
        : null}
      {!scooped ? <Envelope f={f} x={330 + march * 2.2} y={1740} s={1.05} seed={7} hat face={t > CATCH.sabko ? "shock" : "calm"} look={[0.8, -0.4]} walk={walking ? (t - CUT.filter) * 0.5 : null} armL={t > CATCH.sabko ? 90 : 24} armR={t > CATCH.sabko ? 90 : 24} /> : null}
      {boxPop > 0 ? (
        <g transform={`translate(${BOX.x} ${BOX.y}) ${squashT(Math.max(0.02, boxPop))} translate(${-BOX.x} ${-BOX.y})`}>
          <SpamBox f={f} x={BOX.x} y={BOX.y} s={BOX.s} lid={lid} squash={boxSq} labelY={BOX.label} labelSize={112}>
            {dumped && t < CATCH.band
              ? QUEUE.slice(0, 5).map((q, i) => <Envelope key={i} f={f} x={-220 + i * 110} y={-560 + fall * 150 - (i % 2) * 30} s={0.5} seed={2000 + i * 7} crowd body={q.c} face="shock" legs={false} rot={(i - 2) * 12} shadow={false} />)
              : null}
            {dumped && t < CATCH.band ? <Envelope f={f} x={40} y={-560 + fall * 120} s={0.6} seed={7} hat face="shock" legs={false} rot={10} shadow={false} armL={120} armR={120} /> : null}
          </SpamBox>
        </g>
      ) : null}
      <Scoop f={f} from={SHOULDER} x={sc.x} y={sc.y} r={sc.r}>
        {scooped && !dumped
          ? QUEUE.slice(0, 5).map((q, i) => <Envelope key={i} f={f} x={-120 + i * 60} y={-34 - (i % 2) * 44} s={0.4} seed={2000 + i * 7} crowd body={q.c} face="shock" legs={false} rot={(i - 2) * 14} shadow={false} />)
          : null}
        {scooped && !dumped ? <Envelope f={f} x={20} y={-80} s={0.48} seed={7} hat face="shock" legs={false} rot={-8} shadow={false} armL={110} armR={110} /> : null}
      </Scoop>
      {impact
        ? Array.from({ length: 8 }, (_, k) => {
            const a = (k / 8) * Math.PI - Math.PI;
            const u = (t - CATCH.band) / 10;
            return <Clay key={k} pts={ellipse(30 - u * 16, 24 - u * 12, 20, BOX.x + Math.cos(a) * (340 + u * 130), BOX.y - 420 + Math.sin(a) * 70 - u * 40)} color="#EADFCB" d={d} seed={590 + k} prints={0.2} opacity={1 - u} />;
          })
        : null}
      <Foreground d={d} />
    </ClayStage>
  );
};

const Stuck: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const d = drawingOf(f);
  const wiggle = t >= STUCK.phas - 2 && t < STUCK.gaya + 8 ? Math.sin(d * 2.2) * 5 : 0;
  const droop = keyed(f, [[STUCK.gaya, 0], [STUCK.gaya + 10, 1]]);
  const tagIn = pop(f, STUCK.invoice - 4, 10);
  const tear = keyed(f, [[STUCK.phas, 0], [STUCK.gaya + 16, 1]], (x) => x);
  return (
    <ClayStage f={f} cam={{ s: 1 + 0.03 * ramp(f, CUT.stuck, CUT.road, (x) => x), x: 540, y: 960 }}>
      <Backdrop d={d} horizon={1000}>
        <g filter={dof(11)}>
          <FilterMachine f={f} x={250} y={1080} s={0.6} look={[0.6, 0.6]} mood={0} />
        </g>
        <Cloud x={860} y={520} s={0.6} d={d} seed={141} />
      </Backdrop>
      <Felt horizon={1000} d={d} />
      <SpamBox f={f} x={540} y={1820} s={1.78} lid={0} lidRot={-3 + wiggle * 0.2} labelY={-300}>
        <Envelope f={f} x={150} y={-470 + droop * 12} s={0.6} seed={77} body={CLAY.mustard} flapColor="#D1952F" face="sad" legs={false} rot={-14 + wiggle - droop * 6} tear={tear} armL={130 + wiggle * 4} armR={150 - wiggle * 4} shadow={false} cheeks={false} />
      </SpamBox>
      {tagIn > 0 ? (
        <g transform={`translate(870 790) rotate(${8 + wiggle * 0.8 + Math.sin(d * 0.8) * 3}) ${squashT(Math.max(0.02, tagIn))}`}>
          <Rope line={[[-60, -120], [-20, -60], [0, -40]]} r={4} color={CLAY.wood} d={d} seed={150} prints={0} rim={0} ao={0} gloss={0} />
          <Plate text="INVOICE" x={0} y={0} size={70} d={d} seed={151} plate="#F6E9CF" ink={CLAY.red} />
        </g>
      ) : null}
      <Foreground d={d} y={1900} />
    </ClayStage>
  );
};

const ROAD_LINE: Pt[] = [[300, 2000], [360, 1760], [540, 1540], [600, 1320], [470, 1120], [560, 930], [660, 790]];

const RoadScene: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const d = drawingOf(f);
  const reveal = keyed(f, [[ROAD.naya - 4, 0.12], [ROAD.raasta + 4, 0.6], [ROAD.banaya + 4, 1]], (x) => x);
  const hop = hopY(f, ROAD.banaya - 2, 16, 90);
  const antic = t >= ROAD.pip - 2 && t < ROAD.naya - 4 ? 0.9 : 1;
  const arms = t < ROAD.naya - 4 ? 30 : 140 + Math.sin(d * 1.4) * 10;
  const tip = ROAD_LINE[Math.min(ROAD_LINE.length - 1, Math.round(reveal * ROAD_LINE.length) - 1)]!;
  return (
    <>
      <Backdrop d={d} horizon={760}>
        <Cloud x={220} y={520} s={0.7} d={d} seed={161} />
        <Sun f={f} x={860} y={500} r={60} />
        <g filter={dof(7)}>
          <Hill x={520} y={650} w={1300} h={120} color="#90AE66" d={d} seed={162} />
          <g transform="translate(170 770) scale(0.34)">
            <SpamBox f={f} x={0} y={0} lid={0} labelY={-300} />
          </g>
          <g transform="translate(330 770) scale(0.3)">
            <FilterMachine f={f} x={0} y={0} />
          </g>
        </g>
      </Backdrop>
      <Felt horizon={760} d={d} />
      <Road d={d} line={ROAD_LINE} width={(u) => 220 - u * 180} reveal={reveal} seed={190} />
      {reveal < 0.99
        ? [0, 1, 2].map((k) => <Clay key={k} pts={ellipse(22 - k * 4, 18 - k * 3, 18, tip[0] + (k - 1) * 30, tip[1] - 20 - k * 16 - (d % 2) * 6)} color="#F1E3C6" d={d} seed={195 + k} prints={0.2} opacity={0.85} />)
        : null}
      <MidDressing d={d} items={[[140, 1000, 0.8, "tuft"], [930, 980, 0.9, "flower"], [860, 1250, 1.1, "pebble"], [160, 1400, 1.2, "tuft"], [940, 1480, 1.3, "tuft"]]} />
      <Envelope f={f} x={680} y={1700 + hop.y} s={2.0} seed={7} hat face={t < ROAD.toh + 6 ? "worried" : "proud"} look={[-0.3, -0.6]} armL={arms} armR={arms} squash={hop.s * antic} blink={blinkAt(f, 3, 50)} />
      <Foreground d={d} />
    </>
  );
};

type Home = { x: number; y: number; s: number; wall: string; roof: string; door: string; sign: string; at: number; signAt: number; seed: number };
const HOMES_LIST: Home[] = [
  { x: 790, y: 800, s: 0.74, wall: CLAY.pink, roof: CLAY.teal, door: CLAY.plum, sign: "willowrig.email", at: HOMES.apne - 6, signAt: HOMES.alag, seed: 440 },
  { x: 290, y: 1050, s: 0.95, wall: CLAY.mustard, roof: CLAY.terracotta, door: CLAY.teal, sign: "getwillowrig.io", at: HOMES.chhote, signAt: HOMES.domains - 4, seed: 450 },
  { x: 760, y: 1330, s: 1.12, wall: "#9FC4C9", roof: CLAY.plum, door: CLAY.terracotta, sign: "trywillowrig.com", at: HOMES.ghar, signAt: HOMES.domains + 2, seed: 460 },
];
const HOME_ROAD: Pt[] = [[160, 2000], [260, 1720], [470, 1480], [560, 1210], [520, 960], [600, 800], [700, 700]];

const homeDoor = (h: Home): Pt => [h.x, h.y - 6];

type Friend = { home: number; t0: number; seed: number; color: string };
const FRIENDS: Friend[] = (() => {
  const list: Friend[] = [];
  const add = (n: number, start: number, gap: number) => {
    for (let k = 0; k < n; k++) list.push({ home: (list.length + 2) % 3, t0: start + k * gap, seed: 3000 + list.length * 11, color: CROWD_COLORS[list.length % CROWD_COLORS.length]! });
  };
  add(2, DAYS.pehle - 6, 8);
  add(5, DAYS.phir - 4, 4);
  add(10, DAYS.phir2 - 4, 2);
  return list;
})();

const friendPos = (fr: Friend, t: number) => {
  const p = t - fr.t0;
  if (p < 0) return null;
  const h = HOMES_LIST[fr.home]!;
  const [dx, dy] = homeDoor(h);
  const u = Math.min(1, p / 16);
  const sx = dx + (h.x > 540 ? -1 : 1) * 120 * u;
  const sy = dy + 40 * u;
  const q = Math.max(0, p - 16);
  const x = sx + (h.x > 540 ? -1 : -0.4) * q * 9;
  const y = sy + q * 11;
  if (y > 2100 || x < -200) return null;
  const s = h.s * 0.42 * (1 + (y - dy) / 900);
  return { x, y, s, phase: p * 0.6 };
};

const NIGHTS: [number, number][] = [
  [DAYS.two + 4, DAYS.phir - 2],
  [DAYS.five + 6, DAYS.phir2 - 2],
];
const nightAt = (t: number) => {
  let v = 0;
  for (const [a, b] of NIGHTS) v = Math.max(v, keyed(t, [[a, 0], [a + 4, 1], [b - 4, 1], [b, 0]], (x) => x));
  return v;
};

const Homes: React.FC<{ f: number; days: boolean }> = ({ f, days }) => {
  const t = on2(f);
  const d = drawingOf(f);
  const night = days ? nightAt(t) : 0;
  const inDay = night < 0.5;
  const sunY = days ? keyed(t, NIGHTS.flatMap(([a, b]) => [[a, 520], [a + 6, -300], [b - 6, -300], [b, 520]] as [number, number][])) : 520;
  const moonY = days ? keyed(t, NIGHTS.flatMap(([a, b]) => [[a + 2, -300], [a + 8, 520], [b - 8, 520], [b - 2, -300]] as [number, number][])) : -300;
  const count = t >= DAYS.ten ? "10" : t >= DAYS.five ? "5" : t >= DAYS.two ? "2" : "";
  const countAt = t >= DAYS.ten ? DAYS.ten - 2 : t >= DAYS.five ? DAYS.five - 2 : DAYS.two - 2;
  const flagIn = days ? pop(f, DAYS.two - 6, 10) : 0;
  const friends = days ? FRIENDS.map((fr) => ({ fr, p: friendPos(fr, t) })).filter((e) => e.p !== null) : [];
  const waiting = days ? [0, 1, 2].map((hi) => FRIENDS.filter((fr) => fr.home === hi && fr.t0 > t).length) : [0, 0, 0];
  const cold = !days ? [HOMES.sirf, HOMES.cold, HOMES.email] : [];
  return (
    <>
      <Backdrop d={d} horizon={720} night={night * 0.85}>
        <Cloud x={420} y={470} s={0.55} d={d} seed={171} />
        {sunY > -200 ? <Sun f={f} x={200} y={sunY} r={64} /> : null}
        {moonY > -200 ? <Moon f={f} x={200} y={moonY} r={70} /> : null}
        <g filter={dof(7)}>
          <Hill x={300} y={610} w={1000} h={130} color="#8DAA62" d={d} seed={172} />
          <Hill x={900} y={600} w={900} h={150} color="#7C9D57" d={d} seed={173} />
          <Tree x={60} y={730} s={0.6} d={d} seed={174} />
          <Tree x={1020} y={728} s={0.62} d={d} seed={175} />
        </g>
      </Backdrop>
      <Felt horizon={720} d={d} />
      <Road d={d} line={HOME_ROAD} width={(u) => 200 - u * 165} seed={200} />
      <MidDressing d={d} items={[[110, 820, 0.6, "tuft"], [990, 980, 0.8, "flower"], [80, 1360, 1.1, "tuft"], [600, 1600, 1.0, "pebble"], [990, 1560, 1.3, "tuft"]]} />
      {HOMES_LIST.map((h, i) => {
        const sq = pop(f, h.at - 4, 12);
        const signS = pop(f, h.signAt - 2, 10);
        const others = friends.filter((e) => e.fr.home === i);
        return (
          <g key={i}>
            <Cottage f={f} x={h.x} y={h.y} s={h.s} wall={h.wall} roof={h.roof} door={h.door} seed={h.seed} squash={sq} lit={0.55 + night * 0.45} doorOpen={days ? 0.85 : 0} />
            {!days && sq > 0
              ? cold.map((at, k) => {
                  const ps = pop(f, at - 2 + i * 2, 8);
                  if (ps <= 0) return null;
                  const side = k === 0 ? -1 : 1;
                  return (
                    <g key={k} transform={`translate(${h.x + side * (150 + k * 30) * h.s} ${h.y + 10}) ${squashT(Math.max(0.02, ps))}`}>
                      <Envelope f={f} x={0} y={0} s={h.s * 0.36} seed={3500 + i * 10 + k} crowd body={CROWD_COLORS[(i + k) % 5]} face="smile" look={[0, 0.2]} />
                    </g>
                  );
                })
              : null}
            {days && waiting[i]! > 0 ? <Envelope f={f} x={h.x - 2} y={h.y - 4} s={h.s * 0.34} seed={3900 + i} crowd body={CROWD_COLORS[i]} face="smile" look={[0, 0.3]} /> : null}
            {others.map(({ fr, p }) => (
              <Envelope key={fr.seed} f={f} x={p!.x} y={p!.y} s={p!.s} seed={fr.seed} crowd body={fr.color} face="smile" walk={p!.phase} look={[-0.3, 0.3]} />
            ))}
            {signS > 0 ? (
              <g transform={`translate(${h.x} ${h.y - 222 * h.s}) ${squashT(Math.max(0.02, signS))}`}>
                <Plate text={h.sign} x={0} y={0} size={52} d={d} seed={h.seed + 50} plate="#F6E8CA" ink={CLAY.ink} tilt={(i - 1) * 2} />
              </g>
            ) : null}
          </g>
        );
      })}
      {night > 0 ? <rect x={-100} y={700} width={1280} height={1340} fill="#1E2547" opacity={night * 0.38} /> : null}
      {flagIn > 0 && count ? (
        <g transform={`translate(110 1590) ${squashT(Math.max(0.02, flagIn))}`}>
          <CounterFlag f={f} x={0} y={0} value={count} at={countAt} color={CLAY.teal} pole={430} seed={820} />
        </g>
      ) : null}
      {!days ? <Envelope f={f} x={300} y={1760} s={1.2} seed={7} hat face="proud" armR={130 + Math.sin(d * 1.2) * 16} armL={30} look={[0.6, -0.6]} blink={blinkAt(f, 4, 50)} /> : <Envelope f={f} x={330} y={1800} s={1.2} seed={7} hat face="smile" armR={140 + Math.sin(d * 1.2) * 18} armL={30} look={[0.5, -0.5]} />}
      <Foreground d={d} />
    </>
  );
};

const Open: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const d = drawingOf(f);
  const mood = keyed(f, [[OPEN.dekha, 0], [OPEN.dekha + 8, 1]], (x) => x);
  const open = keyed(f, [[OPEN.raasta - 2, 0], [OPEN.khol + 2, 1]], easeOut);
  const look: [number, number] = t < OPEN.dekha ? [-0.6, 0.8] : [0.2, 0.9];
  const GATE_X = 1035;
  const line = Array.from({ length: 7 }, (_, i) => {
    const t0 = CUT.open - 40 + i * 9;
    const p = t - t0;
    const stopX = 520 - i * 135;
    let x = -160 + p * 7;
    if (t < OPEN.khol) x = Math.min(x, stopX);
    else x = Math.min(-160 + p * 7, Math.max(stopX, stopX + (t - OPEN.khol) * 9));
    const past = clamp((x - 560) / 320);
    const y = 1690 + (i % 2) * 60 - past * 380;
    const s = (0.8 + (i % 2) * 0.05) * (1 - past * 0.55);
    return { x, y, s, past, moving: x < stopX - 1 || t >= OPEN.khol, i };
  });
  const flag = keyed(f, [[OPEN.diya, 0], [OPEN.diya + 6, 1]]);
  return (
    <>
      <Backdrop d={d} horizon={1040}>
        <Cloud x={160} y={560} s={0.65} d={d} seed={181} />
        <FarTown d={d} y={1050} />
      </Backdrop>
      <Felt horizon={1040} d={d} />
      <FilterMachine f={f} x={470} y={1170} s={1.1} mood={mood} look={look} blink={blinkAt(f, 11, 50)} />
      <Scoop f={f} from={[470 - 300 * 1.1, 1170 - 370 * 1.1]} x={110} y={720} r={-6} />
      <Mailbox f={f} x={830} y={1330} s={0.95} label="INBOX" flag={flag} />
      {line.filter((e) => e.past > 0 && e.past < 1).map((e) => (
        <Envelope key={e.i} f={f} x={e.x} y={e.y} s={e.s} seed={3000 + e.i * 11} crowd body={CROWD_COLORS[e.i % 7]} face="smile" walk={t * 0.55 + e.i} />
      ))}
      <Gate f={f} x={GATE_X} y={1770} open={open} len={600} flip />
      {line.filter((e) => e.past <= 0 && e.x > -150).map((e) => (
        <Envelope key={e.i} f={f} x={e.x} y={e.y} s={e.s} seed={3000 + e.i * 11} crowd body={CROWD_COLORS[e.i % 7]} face={mood > 0.5 ? "smile" : "calm"} walk={e.moving ? t * 0.55 + e.i : null} look={[0.6, -0.3]} />
      ))}
      {t >= OPEN.diya
        ? [0, 1, 2].map((k) => {
            const ps = pop(f, OPEN.diya + k * 4, 10);
            const rise = (on2(f) - OPEN.diya - k * 4) * 1.4;
            return ps > 0 ? <Heart key={k} f={f} x={780 + k * 90} y={880 - rise - k * 30} s={ps * (0.9 - k * 0.15)} seed={850 + k} /> : null;
          })
        : null}
      <Foreground d={d} />
    </>
  );
};

const MainScene: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const small = pop(f, MAIN.sirf - 4, 12);
  const door = keyed(f, [[MAIN.invoices - 10, 0], [MAIN.invoices - 2, 1]], easeOut);
  const walkT = keyed(f, [[MAIN.invoices - 2, 0], [CUT.back, 1]], (x) => x);
  const pulse = t >= MAIN.main && t < MAIN.main + 16 ? Math.sin(((t - MAIN.main) / 16) * Math.PI) : 0;
  return (
    <OfficeSet f={f} door={door} small={small} signPulse={pulse} sunY={520}>
      {t >= MAIN.invoices - 4 ? (
        <Envelope f={f} x={540 + walkT * 60} y={1395 + walkT * 300} s={0.78 + walkT * 0.5} seed={77} body={CLAY.mustard} flapColor="#D1952F" face="smile" walk={t * 0.42} tag="INVOICE" tagSwing={Math.sin(t * 0.4) * 6} cheeks={false} armR={40 + Math.sin(t * 0.42) * 12} />
      ) : null}
    </OfficeSet>
  );
};

const KAVYA = { name: "Kavya Reddy", initials: "KR", subject: "Re: ek chhota sa sawaal", lines: ["Achha laga.", "Kal baat karein?"] };

const TownBack: React.FC<{ f: number }> = ({ f }) => {
  const d = drawingOf(f);
  return (
    <>
      <Backdrop d={d} horizon={720}>
        <Cloud x={420} y={470} s={0.55} d={d} seed={171} />
        <Sun f={f} x={200} y={520} r={64} />
        <g filter={dof(7)}>
          <Hill x={300} y={610} w={1000} h={130} color="#8DAA62" d={d} seed={172} />
          <Hill x={900} y={600} w={900} h={150} color="#7C9D57" d={d} seed={173} />
        </g>
      </Backdrop>
      <Felt horizon={720} d={d} />
      <Road d={d} line={HOME_ROAD} width={(u) => 200 - u * 165} seed={200} />
      <MidDressing d={d} items={[[110, 820, 0.6, "tuft"], [990, 980, 0.8, "flower"], [80, 1360, 1.1, "tuft"], [990, 1560, 1.3, "tuft"]]} />
      {HOMES_LIST.map((h, i) => (
        <g key={i}>
          <Cottage f={f} x={h.x} y={h.y} s={h.s} wall={h.wall} roof={h.roof} door={h.door} seed={h.seed} lit={0.6} />
          <Envelope f={f} x={h.x + (h.x > 540 ? -1 : 1) * 170 * h.s} y={h.y + 12} s={h.s * 0.38} seed={3600 + i} crowd body={CROWD_COLORS[i + 2]} face="smile" look={[0, 0.3]} />
          <Plate text={h.sign} x={h.x} y={h.y - 222 * h.s} size={52} d={d} seed={h.seed + 50} plate="#F6E8CA" ink={CLAY.ink} tilt={(i - 1) * 2} />
        </g>
      ))}
    </>
  );
};

const Back: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const d = drawingOf(f);
  const walkT = keyed(f, [[CUT.back, 0], [BACK.aaya, 1]], (x) => x);
  const walking = t < BACK.aaya;
  const x = 430 - walkT * 20;
  const y = 1420 + walkT * 300;
  const s = 1.0 + walkT * 0.85;
  const lift = keyed(f, [[BACK.haath - 2, 0], [BACK.reply + 2, 1]], easeOut);
  const cardS = pop(f, BACK.reply - 8, 12);
  const hop = hopY(f, BACK.aaya - 2, 14, 60);
  return (
    <>
      <TownBack f={f} />
      <Envelope f={f} x={x} y={y + hop.y} s={s} seed={7} hat face="smile" walk={walking ? t * 0.42 : null} armR={walking ? 30 : 30 + lift * 120} armL={walking ? 24 : 40} squash={hop.s} blink={blinkAt(f, 5, 50)} look={[0, -0.4 * lift]}
        hold={cardS <= 0 ? <g transform="rotate(-10) scale(0.18)"><ReplyCard f={f} x={0} y={-260} {...KAVYA} /></g> : undefined} />
      {cardS > 0 ? (
        <g transform={`translate(540 ${780}) ${squashT(Math.max(0.02, cardS))}`}>
          <ReplyCard f={f} x={0} y={0} rot={-2} {...KAVYA} />
        </g>
      ) : null}
      <Foreground d={d} />
    </>
  );
};

const Cta: React.FC<{ f: number }> = ({ f }) => {
  const t = on2(f);
  const d = drawingOf(f);
  const board = pop(f, CUT.cta, 12);
  const brand = pop(f, BRAND.mailinfra - 2, 10);
  const free = pop(f, CTA.free - 2, 10);
  const start = pop(f, CTA.start - 2, 10);
  const url = pop(f, CTA.karo + 4, 10);
  const pay = pop(f, CTA.paise - 2, 10);
  const minis = t < CTA.free - 8 ? 1 : Math.max(0, 1 - (t - CTA.free + 8) / 6);
  const wave = 128 + 22 * Math.sin(d * 1.1);
  return (
    <>
      <Backdrop d={d} horizon={1240}>
        <Cloud x={120} y={1050} s={0.6} d={d} seed={201} />
        <FarTown d={d} y={1250} cottages />
      </Backdrop>
      <Felt horizon={1240} d={d} />
      <g transform={`translate(540 1300) ${squashT(Math.max(0.02, board))} translate(-540 -1300)`}>
        <ContactShadow x={560} y={1330} rx={520} ry={50} opacity={0.6} />
        <Rope line={[[250, 1150], [230, 1330]]} r={22} color={CLAY.wood} d={d} seed={230} />
        <Rope line={[[830, 1150], [850, 1330]]} r={22} color={CLAY.wood} d={d} seed={231} />
        <Clay pts={superellipse(1000, 930, 6, 96, 552, 748)} color="#3A2A1C" d={d} seed={232} prints={0} rim={0} ao={0} gloss={0} opacity={0.32} />
        <Clay pts={superellipse(1000, 930, 6, 96, 540, 730)} color="#E6CFA6" d={d} seed={233} lump={0.008} prints={0.3} rim={0.3} ao={0.25} gloss={0.1} />
        <Clay pts={superellipse(950, 880, 6, 96, 536, 724)} color="#F3E4C6" d={d} seed={234} lump={0.008} prints={0.45} rim={0.4} ao={0.25} gloss={0.25} />
        {brand > 0 ? (
          <g transform={`translate(540 470) ${squashT(Math.max(0.02, brand))}`}>
            <MailinfraMark f={f} x={-342} y={-6} s={0.95} />
            <ClayText text="Mailinfra" x={84} y={44} size={132} color={CLAY.blue} d={d} seed={240} />
          </g>
        ) : null}
        {brand > 0 ? <Rope line={[[160, 590], [920, 586]]} r={6} color="#D6BE92" d={d} seed={241} prints={0} rim={0} ao={0.1} gloss={0} /> : null}
        {minis > 0
          ? HOMES_LIST.map((h, i) => (
              <g key={i} transform={`translate(${250 + i * 290} 1010) ${squashT(Math.max(0.02, minis * pop(f, CUT.cta + 4 + i * 4, 10)))}`}>
                <Cottage f={f} x={0} y={0} s={0.8} wall={h.wall} roof={h.roof} door={h.door} seed={h.seed} smoke={false} />
              </g>
            ))
          : null}
        {free > 0 ? (
          <g transform={`translate(540 718) ${squashT(Math.max(0.02, free))}`}>
            <ClayText text="Free mein" x={0} y={0} size={128} color={CLAY.ink} d={d} seed={242} />
          </g>
        ) : null}
        {start > 0 ? (
          <g transform={`translate(540 850) ${squashT(Math.max(0.02, start))}`}>
            <ClayText text="start karo" x={0} y={0} size={128} color={CLAY.terracotta} d={d} seed={243} />
          </g>
        ) : null}
        {url > 0 ? (
          <g transform={`translate(540 960) ${squashT(Math.max(0.02, url))}`}>
            <Plate text="mailinfra.co" x={0} y={0} size={84} d={d} seed={244} plate={CLAY.blue} ink="#FFF3DC" minW={640} />
          </g>
        ) : null}
        {pay > 0 ? (
          <g transform={`translate(540 1106) ${squashT(Math.max(0.02, pay))}`}>
            <ClayText text="Paise tab, jab kaam kare" x={0} y={0} size={68} color={CLAY.tealDark} d={d} seed={245} />
          </g>
        ) : null}
      </g>
      <Envelope f={f} x={820} y={1720} s={1.2} seed={7} hat face="smile" armR={wave} armL={30} blink={blinkAt(f, 6, 50)} look={[-0.3, -0.5]} />
      <Envelope f={f} x={230} y={1690} s={0.62} seed={3011} crowd body={CLAY.grey} face="smile" look={[0.4, -0.4]} />
      <Envelope f={f} x={420} y={1790} s={0.7} seed={3022} crowd body={CLAY.cream} face="smile" look={[0.3, -0.5]} />
      <Foreground d={d} />
    </>
  );
};

const camFor = (f: number): { s: number; x: number; y: number } => {
  const t = on2(f);
  if (t < CUT.job) return camKeys(f, [[0, { s: 1, x: 540, y: 960 }], [HOOK.envelope + 20, { s: 1.05, x: 540, y: 985 }]]);
  if (t < CUT.office) return camKeys(f, [[CUT.job, { s: 1.02, x: 540, y: 960 }], [CUT.office, { s: 1.05, x: 560, y: 950 }]]);
  if (t < CUT.crowd) return camKeys(f, [[CUT.office, { s: 1, x: 540, y: 960 }], [OUT.main, { s: 1.04, x: 540, y: 930 }], [OUT.aur, { s: 1.04, x: 540, y: 930 }], [OUT.nahi + 10, { s: 1.0, x: 540, y: 960 }]]);
  if (t < CUT.filter) return camKeys(f, [[CUT.crowd, { s: 0.94, x: 540, y: 990 }], [CUT.filter, { s: 0.97, x: 540, y: 980 }]]);
  if (t < CUT.homes) return camKeys(f, [[CUT.road, { s: 1.0, x: 540, y: 960 }], [CUT.homes, { s: 1.03, x: 540, y: 960 }]]);
  if (t < CUT.open) return camKeys(f, [[CUT.homes, { s: 1, x: 540, y: 960 }], [CUT.days, { s: 1.02, x: 540, y: 970 }], [CUT.open, { s: 1.04, x: 530, y: 975 }]]);
  if (t < CUT.main) return camKeys(f, [[CUT.open, { s: 1, x: 540, y: 960 }], [CUT.main, { s: 1.03, x: 540, y: 960 }]]);
  if (t < CUT.back) return camKeys(f, [[CUT.main, { s: 1.0, x: 540, y: 960 }], [MAIN.sirf, { s: 1.03, x: 540, y: 975 }]]);
  if (t < CUT.cta) return camKeys(f, [[CUT.back, { s: 1, x: 540, y: 960 }], [BACK.reply, { s: 1.03, x: 540, y: 940 }]]);
  return camKeys(f, [[CUT.cta, { s: 1, x: 540, y: 960 }], [DURATION, { s: 1.025, x: 540, y: 940 }]]);
};

export const PipKiKahani: React.FC = () => {
  const f = useCurrentFrame();
  const t = on2(f);
  const caption = <ClayCaption f={f} words={words} voAt={VO_AT} hide={CAPTION_HIDE} top={272} />;
  let scene: React.ReactNode;
  let own = false;
  if (t < CUT.job) scene = <Hook f={f} />;
  else if (t < CUT.office) scene = <Job f={f} />;
  else if (t < CUT.crowd) scene = <Out f={f} />;
  else if (t < CUT.filter) scene = <Crowd f={f} />;
  else if (t < CUT.stuck) {
    scene = <Catch f={f} />;
    own = true;
  } else if (t < CUT.road) {
    scene = <Stuck f={f} />;
    own = true;
  } else if (t < CUT.homes) scene = <RoadScene f={f} />;
  else if (t < CUT.days) scene = <Homes f={f} days={false} />;
  else if (t < CUT.open) scene = <Homes f={f} days />;
  else if (t < CUT.main) scene = <Open f={f} />;
  else if (t < CUT.back) scene = <MainScene f={f} />;
  else if (t < CUT.cta) scene = <Back f={f} />;
  else scene = <Cta f={f} />;
  return (
    <>
      <Preload />
      {own ? scene : <ClayStage f={f} cam={camFor(f)}>{scene}</ClayStage>}
      {caption}
      <Vignette strength={0.32} color="30,16,6" />
    </>
  );
};

export const SHOTS = [
  { id: "hook", from: 0, to: CUT.job - 1, what: "Close on Pip, a cream clay envelope with stubby arms, big eyes and a postage stamp hat, waving on a felt tabletop town; a teal clay name plate Pip drops in on strings, he hops on envelope." },
  { id: "job", from: CUT.job, to: CUT.office - 1, what: "Pip points up at a clay thought bubble where three clay people pop in one by one and wave: new people to reach; a clay road leads off into the distance." },
  { id: "main-domain", from: CUT.office, to: CUT.crowd - 1, what: "The big brick clay office with the roof sign willowrig.co; the teal door swings open and Pip walks out toward camera; the sign bounces on main domain; on Aur akela nahi Pip turns in shock as envelope faces fill every window and the door rattles." },
  { id: "five-hundred", from: CUT.crowd, to: CUT.filter - 1, what: "A crowd of clay envelopes pours out of the door toward camera, walking on twos; a red clay counter flag pops up and counts to 500; a clay sun drops in on a wire for one day." },
  { id: "spam-filter", from: CUT.filter, to: CUT.stuck - 1, what: "The grumpy clay sieve machine labelled spam filter glares at the queue; its shovel arm scoops the crowd and Pip, swings over the big plum box labelled SPAM and dumps them in; the lid slams with a squash, a camera shake and clay dust." },
  { id: "invoice", from: CUT.stuck, to: CUT.road - 1, what: "Close on the closed SPAM box: a mustard invoice envelope is pinched under the lid with a sad face and a rolling tear, a clay tag INVOICE swinging beside it." },
  { id: "new-road", from: CUT.road, to: CUT.homes - 1, what: "Pip, determined, raises his arms and a clay road unrolls from his feet into the distance in stepped puffs, the spam box and filter small and soft in the background; he hops proudly." },
  { id: "homes", from: CUT.homes, to: CUT.days - 1, what: "Three small clay cottages squash up along the road; shop signs slap onto them, willowrig.email, getwillowrig.io and trywillowrig.com; little envelopes pop up beside each door for cold email only." },
  { id: "days", from: CUT.days, to: CUT.open - 1, what: "Same town: friends walk out of the cottage doors a few at a time while a clay sun and moon swap on wires and the sky goes to night and back; a teal counter flag reads 2, then 5, then 10." },
  { id: "gate", from: CUT.open, to: CUT.main - 1, what: "The filter machine looks at the queue, softens and smiles; the striped gate lifts and the envelopes walk through to a clay INBOX mailbox whose flag pops up, hearts rising." },
  { id: "invoices-only", from: CUT.main, to: CUT.back - 1, what: "Back at the office the sign bounces on main domain; a teal sign sirf invoices pops up by the door and the smiling invoice envelope walks out with its INVOICE tag." },
  { id: "reply", from: CUT.back, to: CUT.cta - 1, what: "Pip walks back down the road toward camera holding a little card, hops, and raises it: the clay reply card fills the frame, Kavya Reddy, Re: ek chhota sa sawaal, Achha laga. Kal baat karein?" },
  { id: "cta", from: CUT.cta, to: DURATION - 1, what: "A big clay board on wooden legs squashes up on the felt; clay letters press in: the blue envelope mark and Mailinfra, Free mein, start karo, mailinfra.co on a blue band, Paise tab, jab kaam kare; Pip waves beside two friends." },
];
