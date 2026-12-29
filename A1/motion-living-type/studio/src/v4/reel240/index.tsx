import { FC } from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { dotOf, fall, fitRow, glide, Ground, hand, holeRow, inkOf, clamp, leave, lin, Look, mix, Scene, setRow, soft, Stage, Stop, stemOf, Word, zoomTo } from "../kits/living-type";
import { Carry } from "../kits/living-type/carry";
import { FRAMES, T } from "./timing";

const PAPER = "#DDDAD1", INK = "#17181A", DARK = "#17181A", PALE = "#E9E7E0", GREEN = "#12B76A";
/** Left edge, width of the column, baseline of the big word. */
const L = 96, W = 888, Y = 810;
const base: Look = { face: "science", size: 170, wght: 500, wdth: 112, track: -0.012 };
const STEM = stemOf(base);
const small: Look = { face: "science", size: 90, wght: 440, wdth: 92, track: -0.005 };

/* ---- 1, 2: sending, still sending ---- */
const SENDING = "sending...";
const sending = fitRow(SENDING, base, W - 60, { stem: STEM });
const dots = [7, 8, 9].map((i) => dotOf(sending.row, i, L, Y, "l"));
const stopLook: Look = { ...sending.look, ...sending.per(8, "."), size: base.size };
/** The grid starts on the margin of the type and runs through the first dot. */
const COLS = Math.round((dots[0]!.x - dots[0]!.r - L) / (dots[1]!.x - dots[0]!.x)), PITCH = (dots[0]!.x - dots[0]!.r - L) / COLS, LINE = 118;
/** Every dot of the picture in the order it is typed. */
const field = (() => {
  const x0 = dots[0]!.x - COLS * PITCH, out: { x: number; y: number; row: number; col: number }[] = [];
  for (let row = 0; row < 11; row++) for (let col = row ? 0 : COLS; x0 + col * PITCH < L + W - 8; col++) out.push({ x: x0 + col * PITCH, y: dots[0]!.y + row * LINE, row, col });
  return out;
})();
const born = field.map((_, n) => (n < 3 ? 0 : T.still + 3 + 46 * Math.pow((n - 2) / field.length, 1 / 2.7)));
const GO = 108;
const sink = (f: number, i: number) => ({ dy: fall(f, GO - 1 + (i % 4) * 0.6, 3000, { g: 13 }).dy ?? 0 });
const Sending: FC<{ f: number }> = ({ f }) => {
  // opening: the word draws itself out, as waiting does
  const now = f < 16 ? fitRow(SENDING, base, mix(500, W - 60, soft(f, 1, 14)), { stem: STEM }).row : sending.row;
  const loop = f < 30 ? [0, 6, 13] : [30, 37, 44];
  return (
    <Scene name="sending">
      {f >= T.still && <Word f={f} text="still" x={L} y={Y - 178} {...sending.look} row={setRow("still", sending.look, sending.per)} align="l" fill={INK} act={(i) => sink(f, i)} set={f >= GO - 1} />}
      <Word f={f} text="sending" as={SENDING} row={now} act={(i) => sink(f, i)} set={f >= GO - 1} {...sending.look} x={L} y={Y} align="l" fill={INK} />
      {field.map((d, n) => {
        if (n < 3 ? f < loop[n]! : f < born[n]!) return null;
        const drop = fall(f, GO + (10 - d.row) * 0.45 + (d.col % 4) * 0.6, 3000, { g: 13 }).dy ?? 0;
        return d.y + drop > 1960 ? null : <Stop key={n} x={f < 16 && n < 3 ? dotOf(now, 7, L, Y, "l").x + n * PITCH : d.x} y={d.y + drop} look={stopLook} fill={INK} />;
      })}
    </Scene>
  );
};

/* ---- 3: waiting, load ---- */
const LOAD: Look = { ...base, size: 560 }, LY = Y + 160;
const Waiting: FC<{ f: number }> = ({ f }) => {
  // the a yawns, the n catches it
  const a = hand(f, 124, 132) * (1 - hand(f, 137, 144)), n = hand(f, 134, 141) * (1 - hand(f, 145, 151));
  const w: Look = { ...base, size: 290 };
  const { row } = fitRow("waiting", w, W, { open: [1, mix(1, 7, a), 1, 1, 1, mix(1, 7, n), 1], stem: 40 });
  return (
    <Scene name="waiting">
      <Word f={f} text="waiting" row={row} {...w} x={L} y={Y} align="l" fill={INK} />
      <Word f={f} text="for replies" {...small} x={L} y={Y + 178} align="l" fill={INK} in={{ at: [130, 136] }} />
    </Scene>
  );
};
/** The a of waiting stays and becomes the a of load. */
const was = fitRow("waiting", { ...base, size: 290 }, W, { stem: 40 });
const wasA = inkOf(was.row, 1, L, Y, "l"), wasLook = was.per(1, "a")!;
const hair = fitRow("load", { ...LOAD, wght: 100 }, W), toA = inkOf(hair.row, 2, L, LY, "l"), toLook = hair.per(2, "a")!;
const Load: FC<{ f: number }> = ({ f }) => {
  const p = 2.75 * hand(f, 165, 177) * (1 - hand(f, 185, 195));
  const { row } = fitRow("load", { ...LOAD, wght: 100 }, W, { per: (i) => ({ wght: mix(100, 840, clamp(p - i)) }) });
  const t = soft(f, T.load, 11), carry = f < T.load + 11;
  const look: Look = { ...LOAD, size: mix(290, LOAD.size, t), wght: mix(wasLook.wght!, 100, t), wdth: mix(wasLook.wdth!, toLook.wdth!, t) };
  return (
    <Scene name="load">
      <Word f={f} text="that never" {...small} x={L} y={Y - 330} align="l" fill={INK} in={{ at: [153, 157] }} />
      {carry && <Word f={f} text="a" {...look} x={mix(wasA.cx, toA.cx, t)} y={mix(Y, LY, t)} fill={INK} set />}
      <Word f={f} text="load" row={row} {...LOAD} x={L} y={LY} align="l" fill={INK} hide={carry ? [2] : []} in={{ at: [155, 156, 0, 157], kind: "letter", rise: 0 }} />
    </Scene>
  );
};

/* ---- 4: everything, at once ---- */
const all: Look = { ...base, size: 336 };
const ROWS = [["every", 640], ["thing", 912]] as const;
const calm = ROWS.map(([t]) => fitRow(t, all, W, { stem: 46 }));
const Everything: FC<{ f: number }> = ({ f }) => {
  // hairline from "load", lean while the sentence goes on, then all of it at once; two small words are left
  const go = leave(f, 266, 6), slnt = -10 * hand(f, 214, 258);
  return (
    <Scene name="everything">
      {ROWS.map(([text, y]) => {
        const { row } = fitRow(text, { ...all, slnt }, mix(W, 760, go), { stem: mix(7, 46, soft(f, T.everything, 11)) });
        return go < 1 && <Word key={text} f={f} text={text} row={row} {...all} x={L - 46 * hand(f, 260, 266) * (1 - go) + 1250 * go} y={y} align="l" fill={INK} set={f >= 260} />;
      })}
      <Word f={f} text="went out from" {...small} x={L} y={1076} align="l" fill={INK} in={{ at: [215, 221, 227] }} out={{ at: 262 }} />
      <Word f={f} text="your main domain." {...small} x={L} y={1188} align="l" fill={INK} in={{ at: [231, 237, 253] }} out={{ at: 262 }} />
      <Word f={f} text="at once." {...small} x={L} y={Y} align="l" fill={INK} in={{ at: [271, 276] }} out={{ at: 305 }} />
    </Scene>
  );
};

/* ---- 5: spam ---- */
const Spam: FC<{ f: number }> = ({ f }) => {
  const y1 = 500, y2 = 612, y3 = 850, big: Look = { ...base, size: 336 }, line = setRow("put it in", small);
  const it = inkOf(line, 4, L, y2, "l"), t = inkOf(line, 5, L, y2, "l"), w = t.x1 - it.x0, at = (it.x0 + t.x1) / 2;
  // the small word falls out of its sentence and pushes the big one apart; the gap stands exactly under it
  const open = soft(f, 351, 7) * (1 - hand(f, 375, 382));
  const word = (o: number) => o > 0.002 ? holeRow("spam", big, L, W, { after: 0, at, gap: o * (w + 44), stem: 62 }).row : fitRow("spam", big, W, { stem: 62 }).row;
  const row = word(open);
  const down = (fall(f, 347, y3 - y2, { g: 5 }).dy ?? 0) + 200 * leave(f, 373, 6);
  // the view goes into the ink of the p until ink is the ground
  const dive = Math.pow(lin(f, 380, T.separate), 1.5), p = inkOf(row, 1, L, y3, "l");
  return (
    <Scene name="spam">
      <g transform={dive > 0 ? zoomTo(dive, p.x0 + 31, y3 - 80, 1, 120, 540, 960) : undefined}>
        <Word f={f} text="so the filter" {...small} x={L} y={y1} align="l" fill={INK} in={{ at: [308, 312, 323] }} />
        <Word f={f} text="put it in" row={line} {...small} x={L} y={y2} align="l" fill={INK} hide={[4, 5]} in={{ at: [331, 336, 341] }} />
        {f < 379 && <Word f={f} text="it" {...small} x={it.x0} y={y2} align="l" fill={INK} in={{ at: 336 }} floor={y3 - y2} set act={() => ({ dy: down })} />}
        {f >= 344 && <Word f={f} text="spam" row={row} {...big} x={L} y={y3} align="l" fill={INK} set={dive > 0} />}
      </g>
    </Scene>
  );
};

/* ---- 6: separate ---- */
const S6 = 44, whole = fitRow("separate", { ...base, size: 196 }, W, { stem: S6 });
const Separate: FC<{ f: number }> = ({ f }) => {
  const t = glide(f, 399, 20), o = glide(f, 402, 20), g = whole.row.glyphs, wl = g[3]!.x1 - g[0]!.x0, wr = g[7]!.x1 - g[4]!.x0;
  // rate has two narrow letters: it needs more size to be as wide
  const a: Look = { ...base, size: mix(196, 236, o) }, b: Look = { ...base, size: mix(196, 268, o) };
  const up = fitRow("sepa", a, mix(wl, W, o), { stem: S6 }), low = fitRow("rate", b, mix(wr, W, o), { stem: S6 }), off = 1900 * leave(f, 468, 8);
  return (
    <Scene name="separate">
      {f < 399 ? <Word f={f} text="separate" row={whole.row} {...a} x={L} y={Y} align="l" fill={PALE} />
        : <>
            <Word f={f} text="sepa" row={up.row} {...a} x={L} y={mix(Y, 446, t) - off} align="l" fill={PALE} hide={f >= 466 ? [3] : []} />
            {f >= 466 && <Carry f={f} a={{ row: up.row, x: L, y: 446 }} b={{ row: setRow("a little each", small), x: L, y: 337 }} pairs={[{ from: 3, to: 0, t: hand(f, 466, 477) }]} fill={PALE} />}
            <Word f={f} text="rate" row={low.row} {...b} x={L + W} y={mix(Y, 886, t) + off} align="r" fill={PALE} />
          </>}
      <Word f={f} text="sending domains" {...small} x={L} y={1086 + off} align="l" fill={PALE} in={{ at: [405, 415] }} />
      <Word f={f} text="for cold email." {...small} x={L} y={1198 + off} align="l" fill={PALE} in={{ at: [432, 437, 449] }} />
    </Scene>
  );
};

/* ---- 7: a little each day ---- */
const MELT = T.typing;
const DAYS = [[150, 170, 18, 486], [212, 350, 30, 678], [282, 590, 45, 920], [340, W, 62, 1206]] as const;
const dayRow = (n: number, w: number) => { const [size, , stem] = DAYS[n]!; return fitRow("day", { ...base, size }, w, { stem }).row; };
const lastDay = dayRow(3, W);
const Day: FC<{ f: number }> = ({ f }) => (
  <Scene name="day">
    <Word f={f} text="a little each" {...small} x={L} y={337} align="l" fill={PALE} in={{ at: [476, 480, 489] }} out={{ at: 533 }} />
    {DAYS.map(([size, w, , y], n) => {
      const at = 500 + n * 5;
      if (f < at || f >= (n < 3 ? 533 + n * 2 : MELT)) return null;
      return <Word key={n} f={f} text="day" row={dayRow(n, mix(w * 0.88, w, soft(f, at, 9)))} {...base} size={size} x={L} y={y} align="l" fill={PALE} set={n > 0} />;
    })}
  </Scene>
);

/* ---- 8: three dots, a reply ---- */
const RS = 420, RY = Y + 84, RSTEM = 66;
const rl: Look = { ...base, size: RS, pairs: { "y.": 0.055, ly: 0.012 } };
/** The word draws itself out from t 0 to 1 and pushes the dots in front of it. */
const replyAt = (t: number) => { const size = mix(230, RS, t); return fitRow("reply.", { ...rl, size }, mix(540, W, t), { stem: mix(44, RSTEM, t) }).row; };
const reply = replyAt(1), seat = dotOf(reply, 5, L, RY, "l");
const bigStop: Look = { ...reply.glyphs[5]!.look }, STEP = seat.r * 2 + 30, C = 540;
const TAKE = 612;
/** Each letter of the last day snaps to a square where it stands; the three squares go to the middle and turn green one by one. */
const Reply: FC<{ f: number }> = ({ f }) => {
  const away = [0, 590, 585], t = soft(f, T.reply, 9), row = replyAt(t), now = dotOf(row, 5, L, RY, "l"), x0 = Math.max(C - STEP, now.x);
  return (
    <Scene name="reply">
      <Word f={f} text="you have a" {...small} x={L} y={RY - 370} align="l" fill={PALE} in={{ at: [573, 578, 583] }} />
      {f >= T.reply && <Word f={f} text="reply" as="reply." row={row} {...rl} x={L} y={RY} align="l" fill={PALE} />}
      {[0, 1, 2].map((n) => {
        const g = lastDay.glyphs[n]!, left = L - lastDay.x0, snap = lin(f, MELT + n * 4, MELT + n * 4 + 3);
        const home = { x: left + (g.x0 + g.x1) / 2, y: DAYS[3][3] - seat.r };
        if (snap < 1) { const k = mix(1, 0.42, snap); return <path key={n} d={g.d} fill={PALE} transform={`translate(${home.x} ${home.y}) scale(${k}) translate(${left + g.x - home.x} ${DAYS[3][3] - home.y - (1 - k) * -60})`} />; }
        const go = hand(f, 549, 561), lit = 563 + n * 4;
        const hop = (q: number) => { const u = lin(f, q, q + 9); return -52 * 4 * u * (1 - u); };
        const m = n ? hand(f, away[n]!, away[n]! + 7) : 0;
        if (m >= 1) return null;
        return <Stop key={n} x={mix(home.x, x0 + STEP * (n - m), go)} y={mix(home.y, seat.y, go) + hop(lit) + 0 - 70 * 4 * m * (1 - m)} look={bigStop} fill={f >= lit ? GREEN : PALE} />;
      })}
    </Scene>
  );
};

/* ---- 9, 10: the name ---- */
const nameLook: Look = { ...base, size: 156, wght: 560 };
const nameStop: Look = { ...nameLook, wght: 700, wdth: 110 };
const end: Look = { ...small, size: 80, wdth: 80 };
const Name: FC<{ f: number }> = ({ f }) => {
  const t = glide(f, T.address, 18), text = "Mailinfra.co", short = "Mailinfra.";
  // what "load" could not do: the weight goes through to the end
  const p = 10.5 * hand(f, 648, 679), heavy = (i: number) => mix(130, 620, clamp(p - i)), size = mix(nameLook.size, 142, t);
  const a = fitRow(short, nameLook, W, { per: (i) => ({ wght: i === 9 ? 700 : heavy(i) }) });
  const full = fitRow(text, { ...nameLook, size: 142 }, W, { per: () => ({ wght: 620 }) });
  const look = (i: number) => { const p = a.per(Math.min(i, 9), "")!, q = full.per(i, "")!; return { size, wdth: mix(p.wdth!, q.wdth!, t), wght: i === 9 ? 700 : i > 9 ? mix(100, 620, soft(f, 746 + (i - 10) * 3, 10)) : heavy(i), track: mix(a.look.track!, full.look.track!, t) }; };
  const now = t > 0 ? text : short, row = setRow(now, { ...nameLook, size }, look);
  const seats = [2, 4, 9].map((i) => dotOf(row, i, L, Y, "l")), at = [631, 638, 646];
  const n = at.findIndex((q) => f < q);
  const from = n === 0 ? { ...seat } : seats[n - 1], start = n <= 0 ? T.name + 3 : at[n - 1]!;
  const u = n < 0 ? 1 : lin(f, start, at[n]!);
  const life = (k: number) => { const v = lin(f, 812 + k * 6, 823 + k * 6); return -14 * 4 * v * (1 - v); };
  return (
    <Scene name="name">
      <Word f={f} text={now} row={row} {...nameLook} x={L} y={Y} align="l" fill={INK}
        hide={f < 746 ? [10, 11] : f < 749 ? [11] : []}
        in={{ at: Array.from({ length: 12 }, (_, i) => T.name + 2 + Math.max(0, 8 - i)), kind: "letter", rise: 0 }}
        dot={() => ({ o: 0 })} />
      {seats.map((q, k) => f >= at[k]! && <Stop key={k} x={q.x} y={q.y + life(k)} look={nameStop} fill={GREEN} s={mix(1, 0.91, t)} />)}
      {n >= 0 && from && <Stop x={mix(from.x, seats[n]!.x, u)} y={mix(from.y, seats[n]!.y, u) - (n === 0 ? 190 : n === 1 ? 70 : 170) * 4 * u * (1 - u)} look={nameStop} fill={GREEN} s={n === 0 ? mix(2.6, 1, u) : 1} />}
      <Word f={f} text="does the loading" {...end} x={L} y={Y + 182} align="l" fill={INK} in={{ at: [645, 651, 655] }} out={{ at: 689 }} />
      <Word f={f} text="for you." {...end} x={L} y={Y + 284} align="l" fill={INK} in={{ at: [667, 673] }} out={{ at: 689 }} />
      <Word f={f} text="Start free." {...end} x={L} y={Y + 182} align="l" fill={INK} in={{ at: [694, 705] }} />
      <Word f={f} text="Pay only when it works." {...end} x={L} y={Y + 284} align="l" fill={INK} in={{ at: 716 }} />
    </Scene>
  );
};

export const Film: FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Ground f={f} cuts={[[0, PAPER], [T.separate, DARK], [T.name, PAPER]]} />
      <Stage>
        {f < T.still + 80 && <Sending f={Math.min(f, FRAMES)} />}
        {f >= T.waiting && f < T.load && <Waiting f={f} />}
        {f >= T.load && f < T.everything && <Load f={f} />}
        {f >= T.everything && f < T.spam && <Everything f={f} />}
        {f >= T.spam && f < T.separate && <Spam f={f} />}
        {f >= T.separate && f < T.day && <Separate f={f} />}
        {f >= T.day && f < T.typing && <Day f={f} />}
        {f >= T.typing && f < T.name && <Reply f={f} />}
        {f >= T.name && <Name f={f} />}
      </Stage>
    </AbsoluteFill>
  );
};
