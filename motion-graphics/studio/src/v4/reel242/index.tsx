import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { drop, fall, fitRow, glide, Ground, hand, inkOf, leave, lin, Look, mix, Scene, setRow, soft, Stage, wave, Word, zoomTo } from "../kits/living-type";
import { Carry, standRow } from "../kits/living-type/carry";
import { T } from "./timing";

/** 242: weight is weight. Thin is a beginner, black is a load, and a word gets strong one day at a time. */
const BLUE = "#A9C8EE", OX = "#35091A", TODAY = "#FF6A3D";
const G = { face: "google" as const };
const L = 90, W = 900, FLOOR = 1190, GAP = 26, THIN = 6;
const quiet: Look = { ...G, size: 92, wght: 420, wdth: 100, track: -0.012, pairs: { zy: 0.024, ft: 0.024, rt: 0.014 } };
const up = (at: number | number[]) => ({ at, kind: "word" as const, step: 3 });

const load = (text: string, h: number) => standRow(text, { ...G, wght: 940, track: 0.014 }, W, h);
const thin = (text: string, h: number) => standRow(text, { ...G, track: 0 }, W, h, THIN);

/** Falls from dist px above and touches down exactly on frame `hit`, n frames later. */
const down = (f: number, hit: number, dist: number, n = 16) => drop(f, hit - n, dist, { g: (2 * dist) / (n * n), bounce: 0 });

/** 0: the beginner stands up, the load comes down, he pushes twice. */
const Gym: FC<{ f: number }> = ({ f }) => {
  const BIG = 290, TALL = 400, HIT = T.bhaari, FLAT = 118;
  const h = f < HIT ? mix(150, TALL, soft(f, 1, 18))
    : f < T.uthaoge ? mix(TALL, FLAT, soft(f, HIT, 9)) + 12 * Math.sin(Math.PI * lin(f, HIT + 5, HIT + 13))
    : mix(mix(mix(FLAT, 196, soft(f, T.uthaoge + 1, 9)), 176, hand(f, T.uthaoge + 9, T.uthaoge + 13)), 214, soft(f, T.uthaoge + 13, 8)) * (1 - 0.52 * leave(f, 105, 6));
  const top = FLOOR - h - GAP, word = f < T.uthaoge ? "pehle din" : "uthaoge?";
  const r = thin(word, h), b = load("bhaari", BIG), start = FLOOR - TALL - GAP;
  const came = down(f, HIT, start + 40);
  return (
    <Scene name="gym">
      <Word f={f} text="gym ke" x={L} y={FLOOR - TALL - 74} {...quiet} align="l" fill={OX} out={{ at: 50, kind: "up", len: 7 }} />
      <Word f={f} text={word} row={r.row} size={r.size} {...G} x={L} y={FLOOR} align="l" fill={OX} touch />
      {(came.o ?? 1) > 0 && <Word f={f} text="bhaari" row={b.row} size={b.size} {...G} x={L} y={f < HIT ? start + (came.dy ?? 0) : top} align="l" fill={OX} />}
    </Scene>
  );
};

/** 112: the dry answer. */
const No: FC<{ f: number }> = ({ f }) => (
  <Scene name="no"><Word f={f} text="nahi na." x={L} y={860} {...quiet} align="l" fill={OX} in={{ at: [T.nahi, T.na], kind: "cut" }} /></Scene>
);

/** 144: a new inbox is thin too. The list takes on all its weight at once, crushes it and becomes the ground. */
const List: FC<{ f: number }> = ({ f }) => {
  const g = Math.pow(lin(f, T.list + 6, T.kyun + 6), 2.6), Y = 1070;
  const look: Look = { ...quiet, size: mix(92, 620, g), wght: mix(420, 1000, Math.min(1, g * 1.7)), track: mix(-0.012, 0.012, g) };
  const p = inkOf(setRow("poori list?", look), 0, L, Y, "l"), z = lin(f, T.kyun + 5, T.dark);
  const line = Y - 136 - (look.size - 92) * 0.76, foot = line - 136, head = Math.min(500, foot - 84);
  const inbox = thin("inbox se,", mix(110, foot - head, foot - head > 110 ? soft(f, 163, 14) : 1));
  return (
    <Scene name="list">
      <Word f={f} text="naye" x={L} y={head - 62} {...quiet} align="l" fill={OX} in={up(T.naye)} />
      <Word f={f} text="inbox se," row={inbox.row} size={inbox.size} {...G} x={L} y={foot} align="l" fill={OX} in={{ at: [163, 178], kind: "word" }} touch />
      <Word f={f} text="pehle hi din," x={L} y={line} {...quiet} align="l" fill={OX} in={up([190, 199, 207])} />
      <g transform={zoomTo(z * z * (0.4 + 0.6 * z), p.x0 + p.w * 0.17, p.y0 + p.h * 0.62, 1, 26, 540, 960)}>
        <Word f={f} text="poori list?" x={L} y={Y} {...look} align="l" fill={OX} in={up([T.poori, T.list])} set={g > 0.1} touch={g > 0.1} />
      </g>
    </Scene>
  );
};

/** 278: straight down. */
const SPAM = load("spam", 330);
const Spam: FC<{ f: number }> = ({ f }) => {
  const Y0 = 520, dist = FLOOR - 40;
  const m = down(f, T.spam, dist, 14);
  return (
    <Scene name="spam">
      <Word f={f} text="seedha" x={L} y={Y0} {...quiet} align="l" fill={BLUE} in={up(T.seedha - 1)} out={{ at: T.warm - 10, kind: "fade", len: 6 }} />
      <clipPath id="slot"><rect x={0} y={Y0 + 30} width={1080} height={1500} /></clipPath>
      <g clipPath="url(#slot)">
        <Word f={f} text="spam" row={SPAM.row} size={SPAM.size} {...G} x={L} y={FLOOR + (m.dy ?? 0)} align="l" fill={BLUE} />
      </g>
    </Scene>
  );
};

/** 334: spam lends three letters. 384: one letter for each day, the outer edges stay. */
const WY = 860, WS = 372, DAYS = [190, 290, 400, 520, 640, 770, 900], REST = 84;
const week = (f: number) => {
  const full = (i: number) => soft(f, 500 + (6 - i) * 1.5, 11);
  const size = mix(WS, 304, hand(f, 498, 518));
  return fitRow("warm-up", { ...G, size, wght: REST, track: 0 }, W, { per: (i) => { const v = mix(mix(REST, DAYS[i]!, soft(f, T.days[i]!, 9)), 900, full(i)); return { wght: v, track: 0.022 * lin(v, 300, 900) }; } });
};
const MOVE = T.warm - 8;
const Week: FC<{ f: number }> = ({ f }) => {
  const w = week(f), go = (d: number) => glide(f, MOVE + d, 20), done = f >= MOVE + 25;
  const now = T.days.filter((d) => f >= d).length - 1, today = f < 502 ? now : -1;
  return (
    <Scene name="week">
      {!done && f >= MOVE && <Carry f={f} fill={BLUE} a={{ row: SPAM.row, x: L, y: FLOOR }} b={{ row: w.row, x: L, y: WY }} pairs={[{ from: 1, to: 6, t: go(8), tx: go(4) }, { from: 2, to: 1, t: go(0) }, { from: 3, to: 3, t: go(2) }]} />}
      {!done && f >= MOVE && <Word f={f} text="spam" row={SPAM.row} size={SPAM.size} {...G} x={L} y={FLOOR} align="l" fill={BLUE} hide={[1, 2, 3]} act={() => fall(f, MOVE, 1500, { g: 6, bounce: 0 })} set touch />}
      <Word f={f} text="warm-up" row={w.row} size={WS} {...G} x={L} y={WY} align="l" fill={BLUE} hide={done ? undefined : [1, 3, 6]}
        in={done ? undefined : { at: [T.warm, 0, T.warm + 3, 0, T.warm + 7, T.warm + 9, 0], kind: "letter", rise: 0.2 }} ink={(i) => (i === today ? TODAY : undefined)} />
      <Word f={f} text="thoda aaj." x={L} y={WY + 250} {...quiet} align="l" fill={BLUE} in={up([T.aaj, T.today])} out={{ at: T.zyada - 8, kind: "fade", len: 6 }} />
      <Word f={f} text="thoda zyada kal." x={L} y={WY + 250} {...quiet} align="l" fill={BLUE} in={up([T.zyada, 432, T.kal])} out={{ at: T.kuch - 9, kind: "fade", len: 7 }} />
      <Word f={f} text="kuch hafte baad" x={L} y={WY + 250} {...quiet} align="l" fill={BLUE} in={up([T.kuch, 493, 505])} />
    </Scene>
  );
};

/** 531: the opening again. The thin word comes in under the load, gets strong and lifts it. */
const H = [250, 226, 226], DOT = 70; // the dot of the i is taller than its row
const stack = (f: number) => {
  const grow = (at: number, full: number, gap: number) => {
    const k = soft(f, at - 2, 18), h = full * k, own = Math.max(112, h), s = lin(own, 112, full);
    return { h, own, wght: mix(1, 940, s), room: (full + gap) * k };
  };
  const a = grow(T.seedha2, H[1]!, GAP), b = grow(T.inbox, H[2]!, DOT);
  const row = (text: string, q: { own: number; wght: number }) => standRow(text, { ...G, wght: q.wght, track: 0.014 }, W, q.own);
  const inbox = { ...row("inbox", b), y: FLOOR - b.room + b.own + DOT * Math.min(1, b.room / (H[2]! + DOT)) };
  const seedha = { ...row("seedha", a), y: FLOOR - b.room - a.room + a.own + GAP * Math.min(1, a.room / (H[1]! + GAP)) };
  return { a, b, inbox, seedha, email: { ...load("email", H[0]!), y: FLOOR - a.room - b.room } };
};
const Lift: FC<{ f: number }> = ({ f }) => {
  const s = stack(f), off = T.name - 9;
  const away = { at: off - 5, kind: "fade" as const, len: 5 };
  const e = down(f, T.email, 1000), key = f >= off;
  const seen = (y: number) => <clipPath id={`fl${y}`}><rect x={0} y={-200} width={1080} height={y + 200} /></clipPath>;
  return (
    <Scene name="lift">
      {seen(FLOOR + 4)}
      <Word f={f} text="wahi" x={L} y={s.email.y - H[0]! - 44} {...quiet} align="l" fill={OX} in={up(T.wahi)} out={away} />
      <Word f={f} text="email" row={s.email.row} size={s.email.size} {...G} x={L} y={s.email.y + (e.dy ?? 0)} align="l" fill={OX} hide={key ? [1, 2, 3, 4] : undefined} out={away} touch />
      <g clipPath={`url(#fl${FLOOR + 4})`}>
        {s.a.h > 1 && <Word f={f} text="seedha" row={s.seedha.row} size={s.seedha.size} {...G} x={L} y={s.seedha.y} align="l" fill={OX} out={away} touch />}
        {s.b.h > 1 && <Word f={f} text="inbox" row={s.inbox.row} size={s.inbox.size} {...G} x={L} y={s.inbox.y} align="l" fill={OX} hide={key ? [0, 1] : undefined} out={away} touch />}
      </g>
    </Scene>
  );
};

/** 609: e-mail and in-box give the name its letters. */
const LEN = 11;
const NY = 790, NS = 232;
const name = (f: number) => {
  const run = (at: number, len: number) => (i: number) => wave(i, mix(-3.5, 11.5, hand(f, at, at + len)), 3.2);
  const a = run(T.swell - 4, 34), b = run(800, 36), M = lin(f, T.name - 2, T.name + 9);
  return fitRow("mailinfra", { ...G, size: NS, wght: 640, track: -0.008 }, W, { per: (i) => ({ wght: mix(640, 1000, Math.max(a(i), b(i))), ...(i === 0 ? { into: "M", t: hand(M, 0, 1) } : {}) }) });
};
const Name: FC<{ f: number }> = ({ f }) => {
  const off = T.name - 9, s = stack(off), n = name(f), done = f >= off + 29, go = (d: number) => glide(f, off + d, 20);
  const pos = mix(-3.5, 11.5, hand(f, T.swell - 4, T.swell + 30)), hot = f > T.swell - 4 && f < T.swell + 30 ? Math.round(pos) : -1;
  return (
    <Scene name="name">
      {!done && <Carry f={f} fill={OX} a={{ row: s.email.row, x: L, y: s.email.y }} b={{ row: n.row, x: L, y: NY }} pairs={[1, 2, 3, 4].map((q, k) => ({ from: q, to: k, t: go(k * 0.7) }))} />}
      {!done && <Carry f={f} fill={OX} a={{ row: s.inbox.row, x: L, y: s.inbox.y }} b={{ row: n.row, x: L, y: NY }} pairs={[0, 1].map((q) => ({ from: q, to: q + 4, t: go(9), tx: go(3) }))} />}
      <Word f={f} text="mailinfra" row={n.row} size={NS} {...G} x={L} y={NY} align="l" fill={OX} hide={done ? undefined : [0, 1, 2, 3, 4, 5]}
        in={done ? undefined : { at: [0, 0, 0, 0, 0, 0, off + 14, off + 16, off + 18], kind: "letter", rise: 0.25 }} ink={(i) => (i === hot ? TODAY : undefined)} />
      <Word f={f} text="warm-up khud chalata hai." x={L} y={NY + 150} {...quiet} size={76} align="l" fill={OX} in={up([T.khud, T.swell, 675, 687])} out={{ at: T.free - 7, kind: "fade", len: 6 }} />
      <Word f={f} text="free mein start karo." x={L} y={NY + 150} {...quiet} size={76} align="l" fill={OX} in={up([T.free, 713, 721, 727])} />
      <Word f={f} text="paise tab, jab kaam kare." x={L} y={NY + 250} {...quiet} size={76} align="l" fill={OX} in={up([T.paise, 764, 784, 791, 800])} />
      <Word f={f} text="mailinfra.co" x={L} y={NY + 430} {...quiet} size={92} wght={760} align="l" fill={OX} in={{ at: T.address, kind: "fade" }} />
    </Scene>
  );
};

export const Film: FC = () => {
  const f = useCurrentFrame();
  const p = inkOf(week(T.light).row, 4, L, WY, "l"), q = Math.pow(lin(f, T.light, T.light + LEN), 2.2);
  return (
    <AbsoluteFill>
      <Ground f={f} cuts={[[0, BLUE], [T.dark, OX], [T.light + LEN, BLUE]]} />
      <Stage>
        {f < T.nahi ? <Gym f={f} /> : f < 144 ? <No f={f} /> : f < T.dark ? <List f={f} /> : f < MOVE ? <Spam f={f} /> : f < T.light + LEN ? <Week f={f} /> : null}
        {f >= T.light && f < T.light + LEN && <rect x={mix(p.x0, 0, q)} y={mix(p.y0, 0, q)} width={mix(p.w, 1080, q)} height={mix(p.h, 1920, q)} fill={BLUE} />}
        {f >= T.light + LEN && f < T.name - 9 + 7 && <Lift f={f} />}
        {f >= T.name - 9 && <Name f={f} />}
      </Stage>
    </AbsoluteFill>
  );
};
