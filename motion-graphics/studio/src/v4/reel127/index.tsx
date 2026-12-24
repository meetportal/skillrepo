import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import {
  ArcadeText,
  Banner,
  BOT,
  botAt,
  Brawler,
  type BrawlerPose,
  breathe,
  type Cam,
  camFloor,
  clamp01,
  Corner,
  Crowd,
  DayDial,
  DISPLAY,
  FG,
  FightCaptions,
  Flash,
  Floor,
  FloorFade,
  FLOOR,
  frozen,
  HealthBar,
  Invoice,
  layer,
  lerp,
  LOOKS,
  MiniLetter,
  Moon,
  MoveCard,
  NamePlate,
  Parapet,
  Plate,
  POSE,
  poseAt,
  pulseAt,
  Reflect,
  ReplyCard,
  shakeAt,
  ShieldBot,
  Skyline,
  Sky,
  SpamWall,
  Spark,
  SpeedLines,
  Swarm,
  TrainerCard,
} from "../kits/fight-game-pro";
import { EASE, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import { DURATION, STOPS, T, VO_AT, WORDS } from "./timing";

const BOT_X1 = 830;
const BOT_X2 = 930;
const BOT_S = 0.78;
const HERO_X = 290;
const DENT: [number, number] = [-300, 880];
const R2 = T.round2;

type CamKey = { at: number; x: number; s: number; fl?: number; y?: number; dur?: number };

const CAMS: CamKey[] = [
  { at: 0, x: 566, s: 1.1, fl: 1260, dur: 0 },
  { at: T.domain, x: 380, s: 1.55, fl: 1250, dur: 22 },
  { at: T.filter, x: 740, s: 1.3, fl: 1230, dur: 10 },
  { at: T.fight - 4, x: 566, s: 1.1, fl: 1210, dur: 14 },
  { at: T.charge + 10, x: 470, s: 1.24, fl: 1230, dur: 70 },
  { at: T.launch1, x: 566, s: 1.1, fl: 1210, dur: 12 },
  { at: T.again, x: 460, s: 1.26, fl: 1230, dur: 30 },
  { at: T.launch2, x: 566, s: 1.1, fl: 1210, dur: 10 },
  { at: T.watch, x: 770, s: 2.7, y: 610, dur: 0 },
  { at: T.watch + 2, x: 772, s: 3.1, y: 600, dur: 28 },
  { at: T.lock, x: 420, s: 1.42, fl: 1240, dur: 0 },
  { at: T.counter, x: 566, s: 1.1, fl: 1210, dur: 8 },
  { at: T.bash + 8, x: -280, s: 1.05, fl: 1210, dur: 22 },
  { at: T.ko + 30, x: -280, s: 1.18, fl: 1200, dur: 40 },
  { at: R2, x: 560, s: 1.0, fl: 1210, dur: 0 },
  { at: T.drops[0] - 6, x: 540, s: 1.04, fl: 1210, dur: 30 },
  { at: T.corner, x: 1500, s: 1.3, fl: 1250, dur: 26 },
  { at: T.small, x: 540, s: 1.04, fl: 1210, dur: 0 },
  { at: T.noBlock, x: 680, s: 1.2, fl: 1220, dur: 0 },
  { at: T.slot, x: 560, s: 1.0, fl: 1210, dur: 16 },
  { at: T.cta, x: 520, s: 1.0, fl: 1350, dur: 0 },
];

const camAt = (f: number): Cam => {
  let prev = camFloor(CAMS[0]!.x, CAMS[0]!.s);
  let cur = prev;
  for (const k of CAMS) {
    if (f < k.at) break;
    const target = k.y !== undefined ? { x: k.x, s: k.s, y: k.y } : camFloor(k.x, k.s, k.fl ?? 1180);
    prev = cur;
    const p = k.dur ? EASE.inOut(clamp01((f - k.at) / k.dur)) : 1;
    cur = { x: lerp(prev.x, target.x, p), y: lerp(prev.y, target.y, p), s: lerp(prev.s, target.s, p) };
  }
  const drift = Math.sin(f / 50) * 6;
  return { x: cur.x + drift, y: cur.y, s: cur.s * (1 + 0.012 * Math.sin(f / 70)) };
};

const toScreen = (cam: Cam, x: number, y: number): [number, number] => [540 + (x - cam.x) * cam.s, 960 + (y - cam.y) * cam.s];

const PILE = Array.from({ length: 46 }, (_, i) => {
  const u = random(`pile${i}`) * 2 - 1;
  const x = DENT[0] + u * 330;
  const h = (1 - u * u) * 95;
  return { x, y: FLOOR - random(`ph${i}`) * h - 10, r: random(`pr${i}`) * 80 - 40, s: 0.9 + random(`ps${i}`) * 0.5, tag: random(`pt${i}`) > 0.5 };
});

const SpamPile: React.FC = () => (
  <g>
    {PILE.map((p, i) => (
      <MiniLetter key={i} x={p.x} y={p.y} r={p.r} s={p.s} color={i % 4 === 0 ? "#F2C9C0" : FG.paper} tag={p.tag ? FG.spam : undefined} />
    ))}
  </g>
);

const heroState = (f: number) => {
  const g = frozen(f, STOPS);
  let x = HERO_X;
  let y = FLOOR;
  let spin = 0;
  let face: "fierce" | "strain" | "hurt" | "ko" | "worried" = "fierce";
  const ks: [number, keyof typeof POSE, number?][] = [
    [0, "stance"],
    [T.charge + 4, "guard", 8],
    [T.charge + 22, "charge", 14],
    [T.launch1 + 2, "thrust", 5],
    [T.block1 + 4, "hurt", 4],
    [T.block1 + 22, "stance", 12],
    [T.again + 14, "charge", 14],
    [T.launch2 + 2, "thrust", 5],
    [T.block2 + 4, "hurt", 4],
    [T.block2 + 24, "guard", 12],
    [T.bash, "hurt", 3],
  ];
  let pose: BrawlerPose = breathe(poseAt(g, ks), g, g < T.charge + 4 || (g > T.block1 + 22 && g < T.again + 2) ? 1 : 0.3);
  if (g >= T.charge + 8 && g < T.launch1) face = "strain";
  if (g >= T.again && g < T.launch2) face = "strain";
  if ((g >= T.block1 && g < T.block1 + 20) || (g >= T.block2 && g < T.lock)) face = "hurt";
  if (g >= T.lock && g < T.bash) face = "worried";
  if (g >= T.bash) face = "hurt";
  if (g >= T.bash + 8) {
    const p = clamp01((g - (T.bash + 8)) / (T.wall - (T.bash + 8)));
    const e = EASE.in(p) * 0.35 + p * 0.65;
    x = lerp(HERO_X, DENT[0], e);
    y = lerp(FLOOR, DENT[1] + 238, e) - Math.sin(p * Math.PI) * 220;
    spin = -p * 340;
    pose = POSE.fly!;
  }
  if (g >= T.wall) {
    spin = 0;
    const slide = EASE.inOut(clamp01((g - (T.wall + 10)) / 26));
    x = DENT[0];
    y = lerp(DENT[1] + 238, FLOOR - 52, slide);
    pose = slide < 0.6 ? POSE.splat! : poseAt(g, [[0, "splat"], [T.wall + 36, "ko", 10]]);
    face = slide > 0.2 ? "ko" : "hurt";
  }
  const sq = g >= T.wall && g < T.wall + 8 ? 1 - (g - T.wall) / 8 : 0;
  pose = { ...pose, sx: pose.sx * (1 + sq * 0.18), sy: pose.sy * (1 - sq * 0.14) };
  const blink = face === "fierce" && Math.floor(f / 3) % 33 === 0 ? 1 : 0;
  return { x, y, pose, face, spin, blink };
};

const TRIO = [
  { look: LOOKS.teal!, home: 430, name: "trywillowrig.com", color: FG.teal },
  { look: LOOKS.amber!, home: 255, name: "getwillowrig.io", color: FG.amber },
  { look: LOOKS.violet!, home: 80, name: "willowrig.email", color: FG.violet },
];
const TRIO_S = 0.76;
const JAB_X = 450;
const DROP_ORDER = [2, 1, 0];

const trioState = (f: number, i: number) => {
  const g = frozen(f, STOPS);
  const me = TRIO[i]!;
  const land = T.drops[DROP_ORDER.indexOf(i)]!;
  let x = me.home;
  let y = FLOOR;
  let face: "fierce" | "happy" | "calm" = "fierce";
  let pose = breathe(POSE.stance!, g, 1, i * 5);
  if (g < land) {
    const p = clamp01((g - (land - 16)) / 16);
    y = lerp(-500, FLOOR, EASE.in(p));
    pose = POSE.guard!;
  } else if (g < land + 8) {
    const k = 1 - (g - land) / 8;
    pose = { ...pose, sy: 1 - k * 0.25, sx: 1 + k * 0.2 };
  }
  const named = T.names[i]!;
  if (g >= named && g < named + 18) {
    pose = poseAt(g, [[named, "stance"], [named + 5, "win", 5], [named + 18, "stance", 8]]);
    face = "happy";
  }
  const jab = T.jabs[i]!;
  if (g >= jab - 9 && g < jab + 18) {
    const go = EASE.out(clamp01((g - (jab - 9)) / 7));
    const back = EASE.inOut(clamp01((g - (jab + 6)) / 12));
    x = lerp(me.home, JAB_X, go * (1 - back));
    pose = poseAt(g, [[jab - 9, "stance"], [jab, "jab", 4], [jab + 8, "jab"], [jab + 16, "stance", 8]]);
  }
  if (g >= T.limit && g < T.noBlock) {
    pose = poseAt(g, [[T.limit, "stance"], [T.limit + 8, "bow", 8], [T.limit + 26, "stance", 10]]);
    face = "calm";
  }
  if (i === 0 && g >= T.clean - 12 && g < T.clean + 24) {
    const up = Math.sin(clamp01((g - (T.clean - 12)) / 36) * Math.PI);
    x = lerp(me.home, 590, Math.min(1, (g - (T.clean - 12)) / 10) * (1 - clamp01((g - (T.clean + 10)) / 14)));
    y = FLOOR - up * 260;
    pose = poseAt(g, [[T.clean - 12, "guard"], [T.clean, "jab", 5], [T.clean + 10, "jab"], [T.clean + 24, "stance", 10]]);
  }
  if (g >= T.reply + 16) {
    const cheer = i === 0 ? "win" : "cheer";
    pose = breathe(poseAt(g, [[T.reply + 16, "stance"], [T.reply + 24 + i * 3, cheer, 8]]), g, 1, i * 4);
    const hop = Math.abs(Math.sin(((g + i * 5) / 15) * Math.PI));
    y = FLOOR - (g >= T.perfect ? hop * 26 : 0);
    face = "happy";
  }
  return { x, y, pose, face };
};

export const RoundTwo: React.FC = () => {
  const f = useCurrentFrame();
  const r2 = f >= R2;
  const mood = r2 ? 1 : 0;
  const shakes = [
    { at: T.slamShield, amp: 10, len: 10 },
    { at: T.block1, amp: 18, len: 14 },
    { at: T.block2, amp: 28, len: 18 },
    { at: T.bash, amp: 34, len: 14 },
    { at: T.wall, amp: 46, len: 22 },
    { at: T.ko, amp: 14, len: 10 },
    { at: T.drops[0], amp: 6, len: 8 },
    { at: T.drops[1], amp: 6, len: 8 },
    { at: T.drops[2], amp: 8, len: 8 },
    { at: T.jabs[0], amp: 6, len: 6 },
    { at: T.jabs[1], amp: 6, len: 6 },
    { at: T.jabs[2], amp: 6, len: 6 },
    { at: T.clean, amp: 12, len: 10 },
    { at: T.perfect, amp: 10, len: 10 },
  ];
  const [shx, shy] = shakeAt(f, shakes);
  const base = camAt(f);
  const cam: Cam = { x: base.x - shx / base.s, y: base.y - shy / base.s, s: base.s };
  const g = frozen(f, STOPS);
  const BOTX = r2 ? BOT_X2 : BOT_X1;

  const hero = heroState(f);
  const botKeys: [number, keyof typeof BOT, number?][] = r2
    ? [
        [R2, "idle"],
        [T.jabs[0] - 2, "block", 5],
        [T.jabs[2] + 20, "block"],
        [T.lower + 12, "lowered", 16],
        [T.slot, "open", 10],
      ]
    : [
        [0, "block"],
        [T.slamShield - 6, "windup", 5],
        [T.slamShield, "braced", 3],
        [T.slamShield + 14, "block", 10],
        [T.block1, "braced", 2],
        [T.block1 + 16, "block", 10],
        [T.block2, "braced", 2],
        [T.block2 + 18, "block", 10],
        [T.bash - 2, "windup", 6],
        [T.bash, "bash", 2],
        [T.bash + 30, "bash"],
        [T.bash + 50, "idle", 18],
      ];
  const bot = botAt(g, botKeys);
  const visorCalm = r2 ? tween(f, T.lower, T.lower + 14) : 0;
  const visor = visorCalm > 0.5 ? FG.calm : FG.visor;
  const narrow = r2 ? 0 : tween(f, T.watch + 6, T.watch + 16) * (1 - tween(f, T.bash + 30, T.bash + 50));
  const slot = r2 ? tween(f, T.slot, T.slot + 10) : 0;

  const swarm1 = f >= T.charge + 10 && f < T.block1 + 34;
  const swarm2 = f >= T.again + 8 && f < T.block2 + 40;
  const swarmOf = (start: number, launch: number, hit: number, max: number, heat: number) => {
    const grow = EASE.out(clamp01((g - start) / (launch - start - 6)));
    const home: [number, number] = [HERO_X + 40, FLOOR - 300];
    const target: [number, number] = [BOTX - 268 * BOT_S - 30, FLOOR - 470 * BOT_S];
    const fly = EASE.in(clamp01((g - launch) / (hit - launch)));
    const burst = clamp01((f - hit) / 30);
    return { x: lerp(home[0], target[0], fly), y: lerp(home[1], target[1], fly) - Math.sin(fly * Math.PI) * 40, radius: max * (0.25 + 0.75 * grow), heat, burst, count: Math.round(14 + grow * (heat > 0.5 ? 86 : 56)) };
  };
  const sw = swarm1 ? swarmOf(T.charge + 10, T.launch1, T.block1, 190, 0.2) : swarm2 ? swarmOf(T.again + 8, T.launch2, T.block2, 250, 1) : null;

  const wallGlow = r2 ? 0 : tween(f, T.wall, T.wall + 10);
  const crack = r2 ? 0.35 : tween(f, T.wall, T.wall + 12);

  const heroEl = !r2 && (
    <Brawler x={hero.x} y={hero.y} pose={hero.pose} look={LOOKS.main!} face={hero.face} spin={hero.spin} blink={hero.blink} flapOpen={tween(f, T.invoices - 4, T.invoices + 4)} tint={FG.spam} tintAmt={f >= T.wall ? 0.12 : 0} />
  );
  const botEl = <ShieldBot x={BOTX} y={FLOOR} scale={BOT_S} pose={bot} visor={visor} narrow={narrow} slot={slot} breath={Math.sin(f / 18)} />;
  const trioEls = r2
    ? [2, 1, 0].map((i) => {
        const s = trioState(f, i);
        const jabbing = f >= T.jabs[i]! - 9 && f < T.jabs[i]! + 18;
        return { i, z: jabbing || (i === 0 && f >= T.clean - 12 && f < T.clean + 24) ? 1 : 0, el: <Brawler key={i} x={s.x} y={s.y} scale={TRIO_S} pose={s.pose} look={TRIO[i]!.look} face={s.face} blink={Math.floor((f + i * 11) / 3) % 37 === 0 ? 1 : 0} /> };
      }).sort((a, b) => a.z - b.z)
    : [];
  const mainSitting = r2 && (
    <Brawler
      x={1500}
      y={1135}
      pose={breathe(poseAt(f, [[0, "sit"], [T.ring - 4, "thumb", 6], [T.ring + 40, "sit", 10], [T.perfect, "thumb", 6]]), f, 0.6)}
      look={LOOKS.main!}
      face={f >= T.ring - 4 ? "happy" : "calm"}
      bandage
    />
  );

  const invoicesOut = !r2 && f >= T.invoices;
  const inv = [1, 2, 0].map((k) => {
    const st = T.invoices + [8, 0, 4][k]!;
    const land = T.down - 8 + [4, 0, 2][k]!;
    const up = EASE.out(clamp01((f - st) / 14));
    const p = clamp01((f - st - 14) / (land - st - 14));
    const out = [-190, 0, 190][k]!;
    const x = DENT[0] + 20 + out * up + Math.sin(f * 0.2 + k) * 24 * (1 - p) * up;
    const y = FLOOR - 120 - up * 340 + EASE.in(p) * 300;
    const r = [-16, 3, 14][k]! * (0.4 + 0.6 * p) + Math.sin(f * 0.15 + k * 2) * 20 * (1 - p) * up;
    return { x, y, r, k };
  });

  const world = (
    <g>
      <g transform={layer(cam, 0.06)}>
        <Moon mood={mood} />
      </g>
      <g transform={layer(cam, 0.2)}>
        <Skyline mood={mood} f={f} />
      </g>
      <g transform={layer(cam, 0.45)}>
        <Skyline mood={mood} f={f} near />
      </g>
      <g transform={layer(cam, 1)}>
        <Parapet mood={mood} f={f} />
        <Corner mood={mood} />
        <SpamWall f={f} glow={wallGlow} crack={crack} mood={mood} dent={DENT} top={400} signY={260} />
        <Floor mood={mood} glowRed={wallGlow} />
        <Reflect opacity={0.18}>
          {botEl}
          {heroEl}
          {trioEls.map((t) => t.el)}
        </Reflect>
        <FloorFade mood={mood} />
        <Spark f={f} at={T.wall} x={DENT[0] + 20} y={DENT[1] + 10} size={1.15} color={FG.spamHot} core="#FFF3C4" seed="w1" />
        <SpamPile />
        {mainSitting}
        {botEl}
        {heroEl}
        {trioEls.map((t) => t.el)}
        {invoicesOut && inv.map((v) => <Invoice key={v.k} x={v.x} y={v.y} r={v.r} s={0.86} stamp={clamp01((f - T.down - [6, 0, 12][v.k]!) / 6)} />)}
        {sw && <Swarm f={f} x={sw.x} y={sw.y} count={sw.count} radius={sw.radius} spin={g * 0.05} heat={sw.heat} burst={sw.burst} seed={swarm2 ? "b" : "a"} />}
        <Spark f={f} at={T.block1} x={BOTX - 268 * BOT_S - 60} y={FLOOR - 470 * BOT_S} size={1.3} color="#5BD2FF" seed="b1" />
        <Spark f={f} at={T.block2} x={BOTX - 268 * BOT_S - 60} y={FLOOR - 470 * BOT_S} size={1.8} color="#5BD2FF" seed="b2" />
        <Spark f={f} at={T.bash} x={HERO_X + 90} y={FLOOR - 250} size={1.7} color={FG.spamHot} core="#FFF3C4" seed="c1" />
        {T.jabs.map((j, i) => (
          <Spark key={j} f={f} at={j} x={JAB_X + 230} y={FLOOR - 205 + i * 8} size={0.5} color="#8FE3FF" seed={`j${i}`} />
        ))}
        <Spark f={f} at={T.clean} x={815} y={FLOOR - 470} size={0.75} color={FG.gold} core="#FFFFFF" seed="cl" />
      </g>
    </g>
  );

  const replyP = r2 ? clamp01((f - T.reply) / 16) : 0;
  const replyIn = EASE.out(replyP);
  const replyHold = r2 && f >= T.reply;
  const toHand = tween(f, T.trainer - 10, T.trainer + 6, EASE.inOut);
  const teal = r2 ? trioState(f, 0) : null;
  const handX = teal ? teal.x + (teal.pose.bx + teal.pose.fg[0]) * TRIO_S : 0;
  const handY = teal ? teal.y + (teal.pose.by + teal.pose.fg[1]) * TRIO_S - 40 : 0;
  const replyWorld: [number, number] = [lerp(lerp(BOTX, 470, replyIn), handX, toHand), lerp(lerp(FLOOR - 488 * BOT_S, 560, replyIn) - Math.sin(replyP * Math.PI) * 80, handY, toHand)];
  const replyScale = lerp(lerp(0.2, 1, replyIn), 0.3, toHand);

  const leftHp = keys(f, [[0, 1], [T.block1, 1], [T.block1 + 2, 0.64], [T.block2, 0.64], [T.block2 + 2, 0.27], [T.bash, 0.27], [T.bash + 2, 0.12], [T.wall, 0.12], [T.wall + 2, 0]], EASE.out);
  const leftTrail = keys(f, [[0, 1], [T.block1 + 14, 1], [T.block1 + 30, 0.64], [T.block2 + 16, 0.64], [T.block2 + 32, 0.27], [T.bash + 10, 0.27], [T.bash + 20, 0.12], [T.wall + 12, 0.12], [T.wall + 30, 0]]);
  const rightHp = r2 ? keys(f, [[0, 1], [T.jabs[0], 1], [T.jabs[0] + 3, 0.9], [T.jabs[1], 0.9], [T.jabs[1] + 3, 0.8], [T.jabs[2], 0.8], [T.jabs[2] + 3, 0.7], [T.clean, 0.7], [T.clean + 3, 0.5], [T.reply, 0.5], [T.reply + 10, 0.18]], EASE.out) : 1;
  const rightTrail = r2 ? keys(f, [[0, 1], [T.jabs[0] + 12, 1], [T.jabs[0] + 26, 0.9], [T.jabs[1] + 12, 0.9], [T.jabs[1] + 26, 0.8], [T.jabs[2] + 12, 0.8], [T.jabs[2] + 26, 0.7], [T.clean + 12, 0.7], [T.clean + 26, 0.5], [T.reply + 20, 0.5], [T.reply + 40, 0.18]]) : 1;

  const dayTurn = r2 ? keys(f, [[0, 0], [T.days[1] - 4, 0], [T.days[1] + 14, 1], [T.days[2] - 4, 1], [T.days[2] + 14, 2]]) : 0;
  const dialGlow = r2 ? Math.max(pulseAt(f, T.days[1], 16), pulseAt(f, T.days[2], 16)) : pulseAt(f, T.oneDay, 30) * (0.6 + 0.4 * Math.sin(f));
  const showHud = f < T.cta;
  const speed = !r2 ? Math.max(tween(f, T.again + 10, T.launch2 - 4) * (1 - tween(f, T.launch2 + 4, T.block2)), tween(f, T.bash + 8, T.bash + 12) * (1 - tween(f, T.wall - 6, T.wall))) : 0;
  const heroScreen = toScreen(cam, HERO_X + 30, FLOOR - 260);
  const cornerTag = toScreen(cam, 1500, 760);
  const flagAt = toScreen(cam, HERO_X, FLOOR - 470);
  const reticle = toScreen(cam, HERO_X + 10, FLOOR - 250);
  const crowdCheer = r2 ? tween(f, T.reply, T.reply + 10) : 0;

  return (
    <AbsoluteFill style={{ background: "#07061A", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Sky mood={mood} f={f} />
        {world}
        <SpeedLines f={f} cx={heroScreen[0]} cy={heroScreen[1]} amount={speed * 0.55} />
        {!r2 && f >= T.lock && f < T.counter && <Reticle f={f} at={T.lock} x={reticle[0]} y={reticle[1]} />}
        <g transform={`translate(${-shx * 0.6} ${-shy * 0.6})`}>
          <Crowd f={f} mood={mood} cheer={crowdCheer} y={1560} />
        </g>
      </svg>
      {!r2 && f >= T.watch && f < T.lock && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 40% at 50% 45%, rgba(255,40,30,0) 40%, rgba(120,0,0,0.45) 100%)" }} />}
      <Flash f={f} at={T.bash} len={4} color="#FFFFFF" peak={0.35} />
      <Flash f={f} at={T.wall} len={7} color={FG.spam} peak={0.35} />
      <Flash f={f} at={R2} len={4} color="#FFFFFF" peak={0.3} />

      {showHud && (
        <div style={{ position: "absolute", inset: 0 }}>
          {!r2 ? (
            <>
              <HealthBar f={f} x={70} y={290} w={390} value={leftHp} trail={leftTrail} side="left" flash={Math.max(pulseAt(f, T.block1, 6), pulseAt(f, T.block2, 6), pulseAt(f, T.wall, 8))} />
              <NamePlate x={70} y={358} text="willowrig.co" side="left" flash={Math.max(pulseAt(f, T.domain, 20), pulseAt(f, T.lock, 20))} color={f >= T.wall ? "#FF8A80" : undefined} />
            </>
          ) : (
            TRIO.map((t, i) => {
              const lit = pulseAt(f, T.names[i]!, 14);
              return (
                <div key={t.name} style={{ opacity: tween(f, T.drops[DROP_ORDER.indexOf(i)]!, T.drops[DROP_ORDER.indexOf(i)]! + 6) }}>
                  <HealthBar f={f} x={70 + lit * 10} y={284 + i * 60} w={400} h={52} value={1} trail={1} side="left" color={t.color} label={t.name} labelInside flash={lit * 0.6} frame={lit > 0.3 ? "#FFFFFF" : FG.gold} />
                </div>
              );
            })
          )}
          <HealthBar f={f} x={620} y={290} w={390} value={rightHp} trail={rightTrail} side="right" />
          <NamePlate x={70} y={358} text="SPAM FILTER" side="right" flash={pulseAt(f, T.filter + 4, 20)} />
          <DayDial x={540} y={318} r={58} turn={dayTurn} glow={dialGlow} />
        </div>
      )}

      <Banner f={f} at={-10} outAt={T.roundOut} text="ROUND ONE" size={124} y={500} slam={false} band="none" />
      <Banner f={f} at={T.fight} outAt={T.fight + 22} text="FIGHT!" size={210} y={640} color="#FFE36B" />
      <MoveCard f={f} at={T.list - 6} outAt={T.launch1 + 2} label="SPECIAL" title="THE WHOLE LIST" y={480} />
      <Plate f={f} at={T.oneDay} outAt={T.launch1 + 2} text="ALL IN ONE DAY" x={330} y={688} color={FG.gold} size={46} from="left" />
      <Banner f={f} at={T.block1} outAt={T.block1 + 30} text="BLOCKED" size={150} y={640} color="#BFEFFF" depth="#14507A" />
      <MoveCard f={f} at={T.again + 26} outAt={T.launch2 + 2} label="AGAIN" title="THE WHOLE LIST" y={480} color={FG.spam} />
      <Banner f={f} at={T.block2} outAt={T.watch - 2} text="BLOCKED" size={150} y={640} color="#BFEFFF" depth="#14507A" />
      {!r2 && f >= T.lock && f < T.counter && <Plate f={f} at={T.lock + 4} outAt={T.counter - 2} text="FLAGGED" x={flagAt[0]} y={flagAt[1]} color={FG.spam} size={50} />}
      <Banner f={f} at={T.counter} outAt={T.bash + 14} text="COUNTER" size={160} y={620} color="#FFFFFF" depth="#8A0F0A" band="rgba(140,10,8,0.92)" />
      <Banner f={f} at={T.ko} outAt={T.invoices - 2} text="K.O." size={280} y={680} color="#FFF0E0" depth="#8A0F0A" band="rgba(18,6,10,0.9)" />
      <Banner f={f} at={R2} outAt={T.drops[0] - 2} text="ROUND TWO" size={150} y={640} color="#FFF6DA" depth="#7A3A0A" />
      {r2 && f >= T.corner && f < T.small && (
        <>
          <Plate f={f} at={T.corner + 14} outAt={T.small - 6} text="willowrig.co" x={cornerTag[0]} y={cornerTag[1] - 200} color="#FFF6DA" size={50} />
          <Plate f={f} at={T.corner + 22} outAt={T.small - 6} text="SAFE ON THE BENCH" x={cornerTag[0]} y={cornerTag[1] - 116} color={FG.good} size={44} />
        </>
      )}
      <Plate f={f} at={T.days[0]} outAt={T.days[1] - 2} text="MONDAY" x={540} y={470} color={FG.gold} />
      <Plate f={f} at={T.days[1]} outAt={T.days[2] - 2} text="TUESDAY" x={540} y={470} color={FG.gold} />
      <Plate f={f} at={T.days[2]} outAt={T.limit - 2} text="WEDNESDAY" x={540} y={470} color={FG.gold} />
      <Plate f={f} at={T.limit} outAt={T.noBlock - 2} text="DAILY LIMIT REACHED" x={540} y={470} color={FG.good} />
      {T.jabs.map((j, i) => (
        <Plate key={j} f={f} at={j} outAt={j + 18} text="JAB" x={toScreen(cam, JAB_X + 200, FLOOR - 400)[0]} y={toScreen(cam, JAB_X + 200, FLOOR - 400)[1] - i * 10} color={TRIO[i]!.color} size={40} />
      ))}
      <Plate f={f} at={T.lower + 8} outAt={T.slot - 2} text="NO BLOCK" x={720} y={500} color={FG.good} size={48} />
      {replyHold && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(540 960) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
            {toHand < 0.5 ? (
              <ReplyCard x={replyWorld[0]} y={replyWorld[1]} s={replyScale} r={lerp(-18, -3, replyIn) + toHand * 8} open={tween(f, T.reply + 10, T.reply + 18)} />
            ) : (
              <MiniLetter x={replyWorld[0]} y={replyWorld[1]} s={1.7 + Math.sin(f / 6) * 0.05} r={-8 + Math.sin(f / 9) * 6} color="#E6FFF0" tag={FG.good} />
            )}
          </g>
        </svg>
      )}
      <Banner f={f} at={T.perfect} outAt={T.trainer - 4} text="PERFECT" size={170} y={880} color="#FFE36B" depth="#9A5A00" band="rgba(18,10,30,0.9)" />
      <TrainerCard
        f={f}
        at={T.trainer}
        outAt={T.cta - 4}
        x={90}
        y={480}
        rows={TRIO.map((t) => ({ name: t.name, color: t.color }))}
      />
      {f >= T.cta && <ContinueScreen f={f} />}

      <FightCaptions
        f={f}
        words={WORDS}
        voAt={VO_AT}
        hide={[
          [0, T.roundOut + 4],
          [T.block1, T.again - 2],
          [T.block2, T.watch],
          [T.counter, T.counter + 30],
          [R2, R2 + 40],
          [T.perfect, T.trainer],
          [T.cta, DURATION],
        ]}
      />
      <Vignette strength={0.3} color="6,4,20" />
      <Grain f={f} opacity={0.13} />
    </AbsoluteFill>
  );
};

const Reticle: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  const p = snap(f, at);
  const r = lerp(320, 190, p);
  const spin = (f - at) * 1.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${spin})`} opacity={Math.min(1, p * 2)}>
      <circle r={r} fill="none" stroke={FG.spamHot} strokeWidth={10} strokeDasharray="60 30" />
      <circle r={r * 0.72} fill="none" stroke={FG.spamHot} strokeWidth={5} opacity={0.8} />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d={`M0 ${-r - 40} L0 ${-r + 30}`} stroke={FG.spamHot} strokeWidth={10} transform={`rotate(${a})`} />
      ))}
    </g>
  );
};

const ContinueScreen: React.FC<{ f: number }> = ({ f }) => {
  const p = settle(f, T.cta);
  const ring = 1 - clamp01((f - T.cta) / (DURATION - T.cta + 60));
  const free = snap(f, T.free - 4);
  const url = snap(f, T.free + 2);
  const offer = tween(f, T.offer - 2, T.offer + 10);
  const arrow = Math.sin(f / 5) * 8;
  const C = 2 * Math.PI * 34;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, transform: `translateY(${(1 - p) * -120}px)`, opacity: Math.min(1, p * 1.6) }}>
      <div style={{ background: FG.hudPanel, border: `7px solid ${FG.ink}`, boxShadow: `0 0 0 6px ${FG.gold}, 14px 20px 0 rgba(0,0,0,0.5)`, borderRadius: 18, padding: "28px 40px 34px", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "space-between" }}>
          <Img src={staticFile("logos/mailinfra-logo-on-dark.svg")} style={{ width: 300 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <ArcadeText size={64} color={FG.gold} depth="#5A3A00" weight={850}>
              CONTINUE?
            </ArcadeText>
            <svg width={84} height={84} viewBox="-42 -42 84 84">
              <circle r={34} fill="none" stroke="#2A2440" strokeWidth={12} />
              <circle r={34} fill="none" stroke={FG.gold} strokeWidth={12} strokeDasharray={`${C * ring} ${C}`} transform="rotate(-90)" />
            </svg>
          </div>
        </div>
        <div style={{ marginTop: 26, transform: `scale(${0.6 + 0.4 * free})`, opacity: Math.min(1, free * 2) }}>
          <ArcadeText size={150} color="#FFF6DA" depth="#A0201B">
            START FREE
          </ArcadeText>
        </div>
        <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 22, transform: `translateY(${(1 - url) * 40}px)`, opacity: Math.min(1, url * 2) }}>
          <div style={{ background: "#2F6BD8", border: `6px solid ${FG.ink}`, boxShadow: `inset 0 10px 0 rgba(255,255,255,0.25), 8px 10px 0 rgba(0,0,0,0.5)`, borderRadius: 999, padding: "12px 46px 18px", fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, letterSpacing: "-0.03em", color: "#FFFFFF" }}>mailinfra.co</div>
          <svg width={70} height={80} viewBox="0 0 70 80" style={{ transform: `translateX(${arrow}px)` }}>
            <path d="M8 6 L64 40 L8 74 Z" fill={FG.gold} stroke={FG.ink} strokeWidth={7} strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ marginTop: 30, fontFamily: DISPLAY, fontWeight: 720, fontSize: 62, letterSpacing: "-0.035em", color: FG.gold, opacity: offer, transform: `translateY(${(1 - offer) * 20}px)`, whiteSpace: "nowrap" }}>You only pay once it's working.</div>
      </div>
    </div>
  );
};
