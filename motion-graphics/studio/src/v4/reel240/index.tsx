import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { clamp, dotOf, fall, fitRow, glide, Ground, hand, inkOf, keepStem, leave, lin, Look, mix, press, Scene, setRow, soft, Stage, startOf, Stop, stemOf, Word, zoomTo } from "../kits/living-type";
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
const PITCH = dots[1]!.x - dots[0]!.x, COLS = Math.floor((dots[0]!.x - L) / PITCH), LINE = 118;
/** Every dot of the picture in the order it is typed. */
const field = (() => {
  const x0 = dots[0]!.x - COLS * PITCH, out: { x: number; y: number; row: number; col: number }[] = [];
  for (let row = 0; row < 11; row++) for (let col = row ? 0 : COLS; x0 + col * PITCH < L + W - 8; col++) out.push({ x: x0 + col * PITCH, y: dots[0]!.y + row * LINE, row, col });
  return out;
})();
const born = field.map((_, n) => (n < 3 ? 0 : T.still + 3 + 50 * Math.pow((n - 2) / field.length, 1 / 2.7)));
const GO = 111;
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
        return d.y + drop > 1960 ? null : <Stop key={n} x={f < 16 && n < 3 ? dotOf(now, 7 + n, L, Y, "l").x : d.x} y={d.y + drop} look={stopLook} fill={INK} />;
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
const all: Look = { ...base, size: 178 };
const calm = fitRow("everything", all, W, { stem: STEM });
const tight: Look = { ...keepStem({ ...all, wdth: 50 }, STEM), track: -0.03 };
const EDGE = 1072;
const Everything: FC<{ f: number }> = ({ f }) => {
  const go = (i: number) => leave(f, 262 + (9 - i) * 0.3, 6);
  const hit = 269, back = 18 * Math.exp(-(f - hit) / 9) * (f >= hit ? 1 : 0) * Math.sin(Math.min(1, (f - hit) / 10) * Math.PI);
  // they go on pushing
  const press_ = { ...tight, track: mix(-0.03, -0.13, hand(f, 272, 300)) }, jam = setRow("everything", press_);
  const mixLook = (i: number) => { const a = calm.per(i, "")!, t = go(i); return { slnt: -10 * hand(f, 214, 260) * (1 - hand(f, 266, 276)), wdth: mix(a.wdth!, 50, t), wght: mix(a.wght!, tight.wght!, t), track: mix(calm.look.track!, press_.track, t) }; };
  const row = f < 212 ? fitRow("everything", all, W, { stem: mix(5, STEM, soft(f, T.everything, 11)) }).row : setRow("everything", all, mixLook);
  const a0 = startOf(calm.row, L, "l"), b0 = EDGE - jam.x1, r0 = startOf(row, L, "l");
  return (
    <Scene name="everything">
      <Word f={f} text="everything" row={row} {...all} x={L} y={Y} align="l" fill={INK} touch={f >= 262} set={f >= 262}
        act={(i) => { const n = row.glyphs.findIndex((g) => g.i === i), t = go(i); return { dx: mix(a0 + calm.row.glyphs[n]!.x, b0 + jam.glyphs[n]!.x, t) - r0 - row.glyphs[n]!.x - back * (1 - i / 14) + 640 * leave(f, 299, 7) }; }} />
      <Word f={f} text="went out from" {...small} x={L} y={Y + 158} align="l" fill={INK} in={{ at: [215, 221, 227] }} out={{ at: 262 }} />
      <Word f={f} text="your main domain." {...small} x={L} y={Y + 270} align="l" fill={INK} in={{ at: [231, 237, 253] }} out={{ at: 262 }} />
      <Word f={f} text="at once." {...small} x={L} y={Y + 158} align="l" fill={INK} in={{ at: [271, 276] }} out={{ at: 303 }} />
    </Scene>
  );
};

/* ---- 5: spam ---- */
const Spam: FC<{ f: number }> = ({ f }) => {
  const y1 = 520, y2 = 716, y3 = 936, top: Look = { ...base, size: 150 }, mid: Look = { ...base, size: 196 }, big: Look = { ...base, size: 254 };
  const a = fitRow("so the filter", top, W, { stem: 25 }), b = fitRow("put it in", mid, W, { stem: 33, open: [0.5, 0.5, 0.5, 1, 0.7, 0.7, 1, 1.45, 1.45], per: (i) => (i === 3 ? { gap: -22 } : {}) });
  const open = soft(f, 349, 8) * (1 - hand(f, 375, 382));
  const it = inkOf(b.row, 4, L, y2, "l"), t = inkOf(b.row, 5, L, y2, "l"), hole = (it.x0 + t.x1) / 2, w = t.x1 - it.x0;
  /** The gap stands exactly under the word: share the width left and right of it. */
  const word = (v: number) => fitRow("spam", big, W, { stem: 54, open: [v, v, 1, 1], per: (i) => (i === 1 ? { gap: open * (w + 12) } : {}) });
  let lo = 0.1, hi = 40;
  for (let i = 0; i < 16; i++) {
    const m = (lo + hi) / 2, r = word(m).row, s = startOf(r, L, "l");
    if ((r.glyphs[1]!.x1 + r.glyphs[2]!.x0) / 2 + s < hole) lo = m; else hi = m;
  }
  const { row } = word((lo + hi) / 2);
  // the view goes into the ink of the p until ink is the ground
  const dive = Math.pow(lin(f, 381, T.separate), 1.6), inside = inkOf(row, 1, L, y3, "l");
  const down = (fall(f, 355, y3 - y2, { g: 7 }).dy ?? 0) + 330 * leave(f, 371, 6);
  return (
    <Scene name="spam">
      <g transform={dive > 0 ? zoomTo(dive, inside.x0 + 26, y3 - 80, 1, 120, 540, 960) : undefined}>
      <Word f={f} text="so the filter" row={a.row} {...top} x={L} y={y1} align="l" fill={INK} in={{ at: [308, 312, 323] }} />
      <Word f={f} text="put it in" row={b.row} {...mid} x={L} y={y2} align="l" fill={INK} hide={[4, 5]} in={{ at: [331, 336, 341] }} />
      <Word f={f} text="put it in" row={b.row} {...mid} x={L} y={y2} align="l" fill={INK} hide={[0, 1, 2, 7, 8]} touch in={{ at: [331, 336, 341] }} floor={y3 - y2} set act={() => ({ dy: down })} />
      {f >= 346 && <Word f={f} text="spam" row={row} {...big} x={L} y={y3} align="l" fill={INK} set={dive > 0} />}
      </g>
    </Scene>
  );
};

/* ---- 6: separate ---- */
const S6 = 44, whole = fitRow("separate", { ...base, size: 196 }, W, { stem: S6 });
const Separate: FC<{ f: number }> = ({ f }) => {
  const t = glide(f, 397, 20), g = whole.row.glyphs, wl = g[3]!.x1 - g[0]!.x0, wr = g[7]!.x1 - g[4]!.x0;
  // rate has two narrow letters: it needs more size to be as wide
  const a: Look = { ...base, size: mix(196, 236, t) }, b: Look = { ...base, size: mix(196, 268, t) };
  const up = fitRow("sepa", a, mix(wl, W, t), { stem: S6 }), low = fitRow("rate", b, mix(wr, W, t), { stem: S6 }), off = 1900 * leave(f, 468, 8);
  return (
    <Scene name="separate">
      {f < 397 ? <Word f={f} text="separate" row={whole.row} {...a} x={L} y={Y} align="l" fill={PALE} />
        : <>
            <Word f={f} text="sepa" row={up.row} {...a} x={L} y={mix(Y, 480, t) - off} align="l" fill={PALE} />
            <Word f={f} text="rate" row={low.row} {...b} x={L + W} y={mix(Y, 870, t) + off} align="r" fill={PALE} />
          </>}
      <Word f={f} text="sending domains" {...small} x={L} y={1056 + off} align="l" fill={PALE} in={{ at: [405, 415] }} />
      <Word f={f} text="for cold email." {...small} x={L} y={1168 + off} align="l" fill={PALE} in={{ at: [432, 437, 449] }} />
    </Scene>
  );
};

/* ---- 7: a little each day ---- */
const Day: FC<{ f: number }> = ({ f }) => (
  <Scene name="day">
    <Word f={f} text="a little each" {...small} x={L} y={338} align="l" fill={PALE} in={{ at: [477, 480, 489] }} out={{ at: 541 }} />
    {[0, 1, 2, 3].map((n) => {
      const at = 500 + n * 5, wide = (k: number) => mix(452, W, k / 3);
      if (f < at || f >= 541 + n) return null;
      const l: Look = { ...base, size: 306 }, { row } = fitRow("day", l, mix(wide(Math.max(0, n - 1)), wide(n), soft(f, at, 9)), { stem: 48 });
      return <Word key={n} f={f} text="day" row={row} {...l} x={L} y={576 + n * 240} align="l" fill={PALE} set={n > 0} />;
    })}
  </Scene>
);

/* ---- 8: three dots, a reply ---- */
const RS = 332, rl: Look = { ...base, size: RS }, RY = Y + 40;
const RW = 736, reply = fitRow("reply.", rl, RW, { stem: 58 });
const seat = dotOf(reply.row, 5, L, RY, "l");
const bigStop: Look = { ...rl, ...reply.per(5, "."), size: RS }, STEP = 86;
const TAKE = 612;
const Reply: FC<{ f: number }> = ({ f }) => {
  const show = [T.typing, T.typing + 7, T.typing + 14], away = [0, 605, 599];
  // the word draws itself out until it meets the first dot
  const { row } = fitRow("reply.", rl, mix(694, RW, soft(f, T.reply, 11)), { stem: 58 });
  return (
    <Scene name="reply">
      <Word f={f} text="you have a" {...small} x={L} y={RY - 290} align="l" fill={PALE} in={{ at: [573, 578, 583] }} />
      {f >= T.reply && <Word f={f} text="reply" as="reply." row={row} {...rl} x={L} y={RY} align="l" fill={PALE} />}
      {show.map((at, n) => {
        if (f < at) return null;
        const hop = (q: number) => { const t = lin(f, q + n * 4, q + n * 4 + 9); return -44 * 4 * t * (1 - t); };
        const t = n ? hand(f, away[n]!, away[n]! + 7) : 0;
        if (t >= 1) return null;
        const bump = n === 0 ? 1 + 0.14 * (soft(f, 611, 4) * (1 - soft(f, 614, 8))) : 1;
        return <Stop key={n} x={seat.x + STEP * (n - t)} y={seat.y + hop(562) + hop(578) - 60 * 4 * t * (1 - t)} look={bigStop} fill={GREEN} s={bump} />;
      })}
    </Scene>
  );
};

/* ---- 9, 10: the name ---- */
const nameLook: Look = { ...base, size: 156, wght: 560 };
const NSTEM = stemOf(nameLook);
const end: Look = { ...small, wdth: 72 };
const Name: FC<{ f: number }> = ({ f }) => {
  const t = glide(f, T.address, 18), text = f < T.address + 1 ? "Mailinfra.co" : "mailinfra.co", short = "Mailinfra.";
  const a = fitRow(short, nameLook, W, { stem: NSTEM }), size = mix(nameLook.size, 142, t);
  const full = fitRow("mailinfra.co", { ...nameLook, size: 142 }, W, { stem: NSTEM * 0.93 });
  const look = (i: number) => { const p = a.per(Math.min(i, 9), "")!, q = full.per(i, "")!; return { size, wdth: mix(p.wdth!, q.wdth!, t), wght: mix(p.wght!, q.wght!, t), track: mix(a.look.track!, full.look.track!, t), }; };
  const now = t > 0 ? text : short, row = setRow(now, { ...nameLook, size }, look);
  const seats = [2, 4, 9].map((i) => dotOf(a.row, i, L, Y, "l")), at = [628, 636, 645];
  const n = at.findIndex((q) => f < q);
  const from = n === 0 ? { ...seat } : seats[n - 1], start = n <= 0 ? TAKE + 5 : at[n - 1]!;
  const u = n < 0 ? 1 : lin(f, start, at[n]!);
  // co is pushed out of the stop
  const edge = t > 0 ? inkOf(row, 9, L, Y, "l").x1 + 4 : 0, out = t > 0 ? row.x1 - row.glyphs[9]!.x1 : 0, push = (1 - soft(f, T.address + 2, 14)) * out;
  const life = (k: number) => { const v = lin(f, 812 + k * 6, 823 + k * 6); return -14 * 4 * v * (1 - v); };
  return (
    <Scene name="name">
      <Word f={f} text={now} row={row} {...nameLook} x={L} y={Y} align="l" fill={INK}
        hide={[10, 11]}
        dot={(i) => { const k = [2, 4, 9].indexOf(i); return { fill: GREEN, o: f >= at[k]! ? 1 : 0, dy: life(k) + 7 * (press(f, at[k]! + 2, -1) - 1) }; }} />
      <clipPath id="co"><rect x={edge} y={0} width={1080} height={1920} /></clipPath>
      {t > 0 && <g clipPath="url(#co)"><Word f={f} text={now} row={row} {...nameLook} x={L} y={Y} align="l" fill={INK} hide={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} act={() => ({ dx: -push })} set /></g>}
      {n >= 0 && from && <Stop x={mix(from.x, seats[n]!.x, u)} y={mix(from.y, seats[n]!.y, u) - (n === 0 ? 150 : n === 1 ? 70 : 170) * 4 * u * (1 - u)} look={{ ...nameLook, wght: 700, wdth: 110 }} fill={GREEN} />}
      <Word f={f} text="does the loading" {...end} x={L} y={Y + 150} align="l" fill={INK} in={{ at: [645, 651, 655] }} out={{ at: 689 }} />
      <Word f={f} text="for you." {...end} x={L} y={Y + 262} align="l" fill={INK} in={{ at: [667, 673] }} out={{ at: 689 }} />
      <Word f={f} text="Start free." {...end} x={L} y={Y + 150} align="l" fill={INK} in={{ at: [694, 705] }} />
      <Word f={f} text="Pay only when it works." {...end} x={L} y={Y + 262} align="l" fill={INK} in={{ at: 762 }} />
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
