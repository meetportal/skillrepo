import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { drop, fall, fitRow, glide, Ground, hand, inkOf, leave, lin, Look, mix, Row, Scene, setRow, soft, Stage, Word, zoomTo } from "../kits/living-type";
import { Carry, standRow } from "../kits/living-type/carry";
import { T } from "./timing";

/** 242: weight is weight. Thin is a beginner, black is a load, and a word gets strong one day at a time. */
const BLUE = "#A9C8EE", CHOC = "#36190A", TODAY = "#FF6A3D";
const G = { face: "google" as const };
const L = 90, W = 900, FLOOR = 1190, GAP = 26, THIN = 6;
const LOW = 26; // captions come up from behind a line just under their descenders
const quiet: Look & { floor: number } = { floor: LOW, ...G, size: 92, wght: 420, wdth: 100, track: -0.012, pairs: { zy: 0.024, ft: 0.024, rt: 0.014, ra: 0.012 } };
const up = (at: number | number[]) => ({ at, kind: "word" as const, step: 3, rise: 1.25, solid: true });

const load = (text: string, h: number) => standRow(text, { ...G, wght: 940, track: 0.014 }, W, h);
const thin = (text: string, h: number) => standRow(text, { ...G, track: 0 }, W, h, THIN);

/** Falls from dist px above and touches down exactly on frame `hit`, n frames later. */
const down = (f: number, hit: number, dist: number, n = 16) => drop(f, hit - n, dist, { g: (2 * dist) / (n * n), bounce: 0 });

/** 0: the beginner stands up, the load comes down, he pushes twice. */
const Gym: FC<{ f: number }> = ({ f }) => {
  const BIG = 290, TALL = 400, HIT = T.bhaari, FLAT = 118;
  const h = f < HIT ? mix(150, TALL, soft(f, 1, 18))
    : f < T.uthaoge ? mix(TALL, FLAT, soft(f, HIT, 9)) + 12 * Math.sin(Math.PI * lin(f, HIT + 5, HIT + 13))
    : mix(mix(mix(mix(FLAT, 215, soft(f, T.uthaoge + 1, 8)), 180, hand(f, T.uthaoge + 5, T.uthaoge + 8)), 285, soft(f, T.uthaoge + 8, 7)), 104, leave(f, 98, 4));
  const top = FLOOR - h - GAP, word = f < T.uthaoge ? "pehle din" : "uthaoge?";
  const r = thin(word, h), b = load("bhaari", BIG), start = FLOOR - TALL - GAP;
  const came = down(f, HIT, start + 40);
  return (
    <Scene name="gym">
      <Word f={f} text="gym ke" x={L} y={FLOOR - TALL - 74} {...quiet} align="l" fill={CHOC} out={{ at: 52, kind: "cut" }} />
      <Word f={f} text={word} row={r.row} size={r.size} {...G} x={L} y={FLOOR} align="l" fill={CHOC} touch />
      {(came.o ?? 1) > 0 && <Word f={f} text="bhaari" row={b.row} size={b.size} {...G} x={L} y={f < HIT ? start + (came.dy ?? 0) : top} align="l" fill={CHOC} />}
    </Scene>
  );
};

/** 112: the dry answer. */
const No: FC<{ f: number }> = ({ f }) => (
  <Scene name="no"><Word f={f} text="nahi na." x={L} y={860} {...quiet} align="l" fill={CHOC} in={{ at: [T.nahi, T.na], kind: "cut" }} /></Scene>
);

/** 144: a new inbox is thin too. The list takes on all its weight at once, crushes it and becomes the ground. */
const List: FC<{ f: number }> = ({ f }) => {
  const g = Math.pow(lin(f, T.list + 2, T.kyun + 6), 2.6), Y = 1070;
  const look: Look = { ...quiet, size: mix(92, 620, g), wght: mix(420, 1000, Math.min(1, g * 1.7)), track: mix(-0.012, 0.012, g) };
  const p = inkOf(setRow("poori list?", look), 0, L, Y, "l"), z = lin(f, T.kyun + 5, T.dark);
  const line = Y - 136 - (look.size - 92) * 0.76, foot = line - 136, head = Math.min(500, foot - 84);
  const gone = -1500 * Math.pow(lin(f, T.kyun + 2, T.kyun + 15), 2); // out of the way before the p gets there
  const inbox = thin("inbox se,", mix(110, foot - head, foot - head > 110 ? soft(f, 162, 14) : 1));
  return (
    <Scene name="list">
      <Word f={f} text="naye" x={L} y={head - 62 + gone} {...quiet} align="l" fill={CHOC} in={up(T.naye)} />
      <Word f={f} text="inbox se," row={inbox.row} size={inbox.size} {...G} x={L} y={foot + gone} align="l" fill={CHOC} floor={60} in={{ at: [162, 176], kind: "word", rise: 1.3, solid: true }} touch />
      <Word f={f} text="pehle hi din," x={L} y={line + gone} {...quiet} align="l" fill={CHOC} in={{ ...up(T.pehle), step: 0 }} />
      <g transform={zoomTo(z * z * (0.4 + 0.6 * z), p.x0 + p.w * 0.17, p.y0 + p.h * 0.62, 1, 26, 540, 960)}>
        <Word f={f} text="poori list?" x={L} y={Y} {...look} floor={f < T.list + 2 ? LOW : undefined} align="l" fill={CHOC} in={up([T.poori, T.list - 8])} set={g > 0.1} touch={g > 0.1} />
      </g>
    </Scene>
  );
};

/** 278: straight down. */
const SPAM = load("spam", 330);
const Spam: FC<{ f: number }> = ({ f }) => {
  const Y0 = 520, dist = FLOOR - 40;
  const m = down(f, T.spam, dist, 12);
  return (
    <Scene name="spam">
      <Word f={f} text="seedha" x={L} y={Y0} {...quiet} align="l" fill={BLUE} in={up(T.seedha - 1)} out={{ at: T.warm - 15, kind: "cut" }} />
      <clipPath id="slot"><rect x={0} y={Y0 + 30} width={1080} height={1500} /></clipPath>
      <g clipPath="url(#slot)">
        <Word f={f} text="spam" row={SPAM.row} size={SPAM.size} {...G} x={L} y={FLOOR + (m.dy ?? 0)} align="l" fill={BLUE} in={{ at: T.spam - 4 }} />
      </g>
    </Scene>
  );
};

/** 334: spam lends three letters. 384: one letter for each day, the outer edges stay. */
const LEN = 11;
const WY = 860, WS = 336, DAYS = [220, 330, 430, 530, 630, 725, 820], REST = 84;
const week = (f: number) => {
  const full = (i: number) => soft(f, 491 + (6 - i), 9);
  return fitRow("warm-up", { ...G, size: WS, wght: REST, track: 0 }, W, { per: (i) => { const v = mix(mix(REST, DAYS[i]!, soft(f, T.days[i]!, 7)), 770, full(i)); return { wght: v, track: 0.022 * lin(v, 300, 900) }; } });
};
const MOVE = T.warm - 14;
/** The hyphen takes on weight too: first sideways, it pushes both words out, then upwards, until it is the ground. */
const bar = (f: number) => {
  const p = inkOf(week(T.light).row, 4, L, WY, "l"), q = hand(f, T.light - 6, T.light + 4), o = Math.pow(lin(f, T.light + 3, T.light + LEN), 2);
  return { left: p.x0 * -q, right: (1080 - p.x1) * q, x0: p.x0 * (1 - q), x1: mix(p.x1, 1080, q), y0: mix(p.y0, 0, o), y1: mix(p.y1, 1920, o) };
};
const Week: FC<{ f: number }> = ({ f }) => {
  const w = week(f), go = (d: number) => glide(f, MOVE + d, 20), done = f >= MOVE + 35;
  const now = T.days.filter((d) => f >= d).length - 1, today = f < 491 ? now : -1;
  return (
    <Scene name="week">
      {!done && f >= MOVE && <Carry f={f} fill={BLUE} a={{ row: SPAM.row, x: L, y: FLOOR }} b={{ row: w.row, x: L, y: WY }} pairs={[{ from: 1, to: 6, t: go(14), tx: go(10) }, { from: 2, to: 1, t: go(4), tx: go(7) }, { from: 3, to: 3, t: go(2), tx: go(9) }]} />}
      {!done && f >= MOVE && <Word f={f} text="spam" row={SPAM.row} size={SPAM.size} {...G} x={L} y={FLOOR} align="l" fill={BLUE} hide={[1, 2, 3]} act={() => fall(f, MOVE, 1500, { g: 6, bounce: 0 })} set touch />}
      <Word f={f} text="warm-up" row={w.row} size={WS} {...G} x={L} y={WY} align="l" fill={BLUE} hide={done ? undefined : [1, 3, 6]}
        in={done ? undefined : { at: [T.warm, 0, T.warm + 3, 0, T.warm + 11, T.warm + 14, 0], kind: "letter", rise: 1, solid: true }} floor={done ? undefined : 4} act={f > T.light - 6 ? (i) => ({ dx: i < 4 ? bar(f).left : i > 4 ? bar(f).right : 0 }) : undefined} ink={(i) => (i === today ? TODAY : undefined)} />
      <Word f={f} text="thoda aaj." x={L} y={WY + 250} {...quiet} align="l" fill={BLUE} in={up([T.aaj, T.today])} out={{ at: T.zyada - 1, kind: "cut" }} />
      <Word f={f} text="thoda zyada kal." x={L} y={WY + 250} {...quiet} align="l" fill={BLUE} in={{ ...up(T.zyada), step: 0 }} out={{ at: 463, kind: "cut" }} />
      <Word f={f} text="kuch hafte baad" x={L} y={WY + 250} {...quiet} align="l" fill={BLUE} in={{ ...up(T.kuch), step: 0 }} out={{ at: T.light - 7, kind: "cut" }} />
    </Scene>
  );
};

/** 531: the opening again. The thin word comes in under the load, gets strong and lifts it. */
const H = [250, 236, 232], DOT = 70; // the dot of the i is taller than its row
/** Both words lie thin and flat under the load, as in the opening. Each gets its weight first; only then it grows and lifts. */
const stack = (f: number) => {
  const grow = (at: number, full: number, low: number, gap: number) => {
    const t = hand(f, at + 3, at + 14), give = 1 + 0.17 * (1 - soft(f, T.email, 6)), h = mix(low * give, full, t);
    return { h, own: h, wght: mix(70, 940, hand(f, at - 7, at + 5)), room: h + mix(GAP, gap, t) };
  };
  const a = grow(T.seedha2, H[1]!, 118, GAP), b = grow(T.inbox, H[2]!, 142, DOT);
  const row = (text: string, q: { own: number; wght: number }) => standRow(text, { ...G, wght: q.wght, track: 0.014 }, W, q.own);
  const inbox = { ...row("inbox", b), y: FLOOR };
  const seedha = { ...row("seedha", a), y: FLOOR - b.room };
  return { a, b, inbox, seedha, email: { ...load("email", H[0]!), y: FLOOR - a.room - b.room } };
};
/** Letters nobody needs any more lose their weight where they stand and are gone. */
const Lose: FC<{ f: number; at: number; row: Row; from: number; to: number; x: number; y: number }> = ({ f, at, row, from, to, x, y }) => (
  <>
    {f < at + 8 && row.glyphs.filter((g) => g.i >= from && g.i <= to).map((g) => {
      const b = inkOf(row, g.i, x, y, "l"), look = { ...g.look, wght: mix(g.look.wght ?? 400, 1, soft(f, at - 1, 8)) }, w = setRow(g.ch, look);
      return <Word key={g.i} f={f} text={g.ch} row={w} size={look.size} {...G} x={b.cx - (w.x1 - w.x0) / 2} y={y} align="l" fill={CHOC} act={() => ({ o: 1 - lin(f, at + 5, at + 8) })} set touch />;
    })}
  </>
);
const Lift: FC<{ f: number }> = ({ f }) => {
  const s = stack(f), off = T.name - 9;
  const away = { at: off - 5, kind: "cut" as const };
  const e = down(f, T.email, 1000), lie = (n: number) => 330 * (1 - soft(f, T.wahi - 6 + n, 9)), key = f >= off - 5;
  const seen = (y: number) => <clipPath id={`fl${y}`}><rect x={0} y={-200} width={1080} height={y + 200} /></clipPath>;
  return (
    <Scene name="lift">
      {key && <Lose f={f} at={off - 5} row={s.email.row} from={0} to={0} x={L} y={s.email.y} />}
      {key && <Lose f={f} at={off - 5} row={s.seedha.row} from={0} to={5} x={L} y={s.seedha.y} />}
      {key && <Lose f={f} at={off - 5} row={s.inbox.row} from={2} to={4} x={L} y={s.inbox.y} />}
      {seen(FLOOR + 4)}
      <Word f={f} text="wahi" x={L} y={s.email.y - H[0]! - 44 + (e.dy ?? 0)} {...quiet} floor={undefined} align="l" fill={CHOC} out={away} />
      <Word f={f} text="email" row={s.email.row} size={s.email.size} {...G} x={L} y={s.email.y + (e.dy ?? 0)} align="l" fill={CHOC} hide={key ? [0, 1, 2, 3, 4] : undefined} touch />
      <g clipPath={`url(#fl${FLOOR + 4})`}>
        {!key && <Word f={f} text="seedha" row={s.seedha.row} size={s.seedha.size} {...G} x={L} y={s.seedha.y + lie(0)} align="l" fill={CHOC} touch />}
        {!key && <Word f={f} text="inbox" row={s.inbox.row} size={s.inbox.size} {...G} x={L} y={s.inbox.y + lie(1)} align="l" fill={CHOC} touch />}
      </g>
    </Scene>
  );
};

/** 609: e-mail and in-box give the name its letters. */
const NY = 790, NS = 232;
const name = (f: number) => {
  const M = f >= T.name - 6 ? 1 : 0;
  return fitRow("mailinfra", { ...G, size: NS, wght: 640, track: -0.008 }, W, { per: (i) => ({ wght: mix(mix(640, 800, soft(f, T.paise, 20)), 120, hand(f, T.free - 2, T.free + 14) * (1 - soft(f, T.paise + (i ?? 0) * 1.5, 14))), ...(i === 0 ? { into: "M", t: M } : {}) }) });
};
const Name: FC<{ f: number }> = ({ f }) => {
  const off = T.name - 9, s = stack(off - 6), n = name(f), done = f >= off + 34, go = (d: number) => glide(f, off + d, 20);
  return (
    <Scene name="name">
      {!done && <Carry f={f} fill={CHOC} a={{ row: s.email.row, x: L, y: s.email.y }} b={{ row: n.row, x: L, y: NY }} pairs={[1, 2, 3, 4].map((q, k) => ({ from: q, to: k, t: go(k * 0.7), into: k ? undefined : "M", m: f >= T.name - 6 ? 1 : 0 }))} />}
      {!done && <Carry f={f} fill={CHOC} a={{ row: s.inbox.row, x: L, y: s.inbox.y }} b={{ row: n.row, x: L, y: NY }} pairs={[0, 1].map((q) => ({ from: q, to: q + 4, t: go(12), tx: glide(f, off, 14) }))} />}
      <Word f={f} text="mailinfra" row={n.row} size={NS} {...G} x={L} y={NY} align="l" fill={CHOC} hide={done ? undefined : [0, 1, 2, 3, 4, 5]}
        in={done ? undefined : { at: [0, 0, 0, 0, 0, 0, off + 17, off + 19, off + 21], kind: "letter", rise: 1, solid: true }} floor={done ? undefined : 4} />
      <Word f={f} text="warm-up khud chalata hai." x={L} y={NY + 150} {...quiet} size={76} align="l" fill={CHOC} in={{ ...up(T.khud), step: 0 }} out={{ at: T.free - 1, kind: "cut" }} />
      <Word f={f} text="free mein start karo." x={L} y={NY + 150} {...quiet} size={76} align="l" fill={CHOC} in={{ ...up(T.free), step: 0 }} out={{ at: T.paise - 1, kind: "cut" }} />
      <Word f={f} text="paise tab, jab kaam kare." x={L} y={NY + 150} {...quiet} size={76} align="l" fill={CHOC} in={{ ...up(T.paise), step: 0 }} />
      {f >= T.address && <Word f={f} text="mailinfra.co" x={L} y={NY + 370} {...quiet} size={128} wght={mix(120, 700, soft(f, T.address, 14)) + 120 * hand(f, T.address + 10, 839)} align="l" fill={CHOC} />}
    </Scene>
  );
};

export const Film: FC = () => {
  const f = useCurrentFrame();
  const b = bar(f);
  return (
    <AbsoluteFill>
      <Ground f={f} cuts={[[0, BLUE], [T.dark, CHOC], [T.light + LEN, BLUE]]} />
      <Stage>
        {f < T.nahi ? <Gym f={f} /> : f < 149 ? <No f={f} /> : f < T.dark ? <List f={f} /> : f < MOVE ? <Spam f={f} /> : f < T.light + LEN ? <Week f={f} /> : null}
        {f >= T.light - 6 && f < T.light + LEN && <rect x={b.x0} y={b.y0} width={b.x1 - b.x0} height={b.y1 - b.y0} fill={BLUE} />}
        {f >= T.light + LEN && f < T.name - 6 && <Lift f={f} />}
        {f >= T.name - 14 && <Name f={f} />}
      </Stage>
    </AbsoluteFill>
  );
};
