import { getLength, getPointAtLength } from "@remotion/paths";
import React from "react";
import { Bg, BUTTER, CROSS, DAY, DottedLetter, ease, fit, glide, HOT, leave, line, mix, NIGHT, Pal, Pencil, PLUM, RASP, Ring, SCRIPT, Sharpener, Shaving, soft, weigh } from "./parts";
import { T } from "./timing";
import { full, mid, setWord, Type, Word } from "./type";

export type Card = React.FC<{ t: number; c?: Pal }>;
const serif = { face: "serif" as const };
/** Letters arrive one after the other from a little below. */
const rise = (t: number, at: number, gap = 1.6, by = 26) => (i: number) => { const k = soft(t - at - i * gap, 9); return { y: (1 - k) * by, o: Math.min(1, k * 1.6) }; };

/* 1. a wall of the word */
const wallWord = setWord("words, words, words, words,", 400, { w: 1, track: -44 });
const advice = setWord("cold email advice:", fit("cold email advice:", 800, serif), serif);
const only = setWord("words.", fit("words.", 860), {});
export const Words: Card = ({ t, c = DAY }) => {
  const out = leave(t - T.words + 7, 8);
  const k = soft(t - T.words, 12);
  const rows = [-3, -2, -1, 1, 2, 3, 4];
  return (
    <>
      <Bg c={c.bg} />
      {out < 1 && rows.map((r) => {
        const up = r < 0, y = up ? 632 + (r + 1) * 318 : 1132 + (r - 1) * 318;
        const drift = (r % 2 ? 1 : -1) * (210 * (1 - glide(t + 3, 34)) + t * 0.35);
        return <Type key={r} word={wallWord} from="left" x={-760 + drift + (r % 2 ? 0 : 330)} y={y + (up ? -1 : 1) * out * 1500} fill={c.fg} />;
      })}
      <Type word={advice} y={mix(792, 640, glide(t - T.words + 6, 16))} fill={t < T.words ? c.ac : c.fg} />
      {t >= T.words && <g transform={`translate(540 900) scale(${mix(1.16, 1, k)}) translate(-540 -900)`}><Type word={only} y={910} fill={c.fg} /></g>}
    </>
  );
};

/* 2. shorter, sharpened */
const PH = 250, pword = setWord("shorter", fit("shorter", 640), {}), pshort = setWord("short", pword.size, {});
export const Shorter: Card = ({ t, c = DAY }) => {
  const bite = pword.ink.x1 - pword.ink.x0, shortEnd = pword.letters[4]!.x + pword.letters[4]!.ink.x1 - pword.ink.x0;
  const eaten = mix(-46, bite - shortEnd - 12, line(t - T.bite, T.bitten - T.bite));
  const left = 96 + mix(-1100, 0, soft(t - T.pencil + 1, 9)) + mix(0, 34, soft(t - T.freed + 4, 12));
  const cut = left + bite - eaten; // where the paint ends
  const shp = t < T.bite ? mix(1300, cut - 16, soft(t - T.pencil, T.bite - T.pencil)) : cut - 16 + leave(t - T.bitten - 1, 8) * 900;
  const turn = Math.sin((t - T.bite) * 1.9) * (t > T.bite && t < T.bitten ? 3 : 0);
  return (
    <>
      <Bg c={c.bg} />
      <g transform={`translate(0 ${800 + turn})`}>
        {t > T.bite + 1 && [0, 1, 2].map((i) => { const s = t - T.bite - 2 - i * 5; if (s < 0) return null; const g = soft(s, 8); return <g key={i} transform={`translate(${mix(700, [560, 860, 700][i]!, g)} ${mix(-150, [-330, -300, -430][i]!, g) + 1.5 * Math.max(0, s - 5) ** 2}) rotate(${[-20, 40, 95][i]! + s * 5}) scale(${g})`}><Shaving s={[78, 62, 50][i]!} /></g>; })}
        <g transform={`translate(${cut + PH * 1.28} 0)`}><Pencil id="pencil" h={PH} len={2200} name={{ word: t < T.bitten ? pword : pshort, right: left - cut - PH * 1.28, y: pword.size * 0.262 }} /></g>
        {shp < 1300 && <g transform={`translate(${shp} 0)`}><Sharpener h={PH} /></g>}
      </g>
    </>
  );
};

/* 3. friendlier: the two dots are the eyes */
const fr = setWord("friendlier", fit("friendlier", 880, { track: -6 }), { track: -6 });
export const Friendlier: Card = ({ t, c = DAY }) => {
  const b = weigh(t - T.smile, 13), m = mid(fr), y0 = 830;
  const R = 1 / (0.00001 + 0.00138 * b);
  return (
    <>
      <Bg c={c.bg} />
      {fr.letters.map((l, i) => {
        const cx = (l.ink.x0 + l.ink.x1) / 2, u = l.x + cx - m, a = -u / R;
        const x = 540 + R * Math.sin(-a), y = y0 + 40 * b - (R - R * Math.cos(a));
        const k = soft(t - T.friendly - Math.abs(i - 4.5) * 0.9, 9);
        const eye = l.ch === "i", winks = i === 7 ? mix(1, 0.12, Math.max(0, 1 - Math.abs(t - T.wink - 2.5) / 2.5)) : 1;
        return <g key={i} opacity={Math.min(1, k * 1.7)} transform={`translate(${x} ${y + (1 - k) * 40}) rotate(${(a * 180) / Math.PI}) translate(${-cx} 0)`}>{eye ? <DottedLetter l={l} fill={c.fg} dy={-46 * b} s={1 + 0.34 * b} sy={winks} /> : <path d={full(l)} fill={c.fg} />}</g>;
      })}
    </>
  );
};

/* 4. joke: a jack in the box */
const jk = setWord("joke", fit("joke", 760), {}), addA = setWord("add a", 150, serif);
const coil = (h: number, r: number, n = 7) => { let d = `M0 0`; for (let i = 0; i < n; i++) { const y0 = (-h * i) / n, y1 = (-h * (i + 1)) / n, q = (y1 - y0) / 2; d += `C${r * 1.35} ${y0} ${r * 1.35} ${y0 + q * 1.2} 0 ${y0 + q}S${-r * 1.35} ${y1 - q * 0.2} 0 ${y1}`; } return d; };
export const Joke: Card = ({ t, c = DAY }) => {
  const y = 960, x0 = 540 - mid(jk), j = jk.letters[0]!, k = soft(t - T.joke, 9);
  const dot = j.parts.reduce((a, b) => (b.ink.y1 < a.ink.y1 ? b : a)), body = j.parts.find((p) => p !== dot)!;
  const cx = (dot.ink.x0 + dot.ink.x1) / 2, r = (dot.ink.x1 - dot.ink.x0) / 2, rest = body.ink.y0 - dot.ink.y1;
  const pre = Math.max(0, 1 - Math.abs(t - T.spring + 2) / 2.5);
  const up = weigh(t - T.spring, 11), lean = Math.sin(Math.max(0, t - T.spring) * 0.55) * 9 * Math.exp(-Math.max(0, t - T.spring) / 6);
  const h = rest + 250 * up - pre * rest;
  return (
    <>
      <Bg c={c.bg} />
      <Type word={addA} from="left" x={x0 + jk.letters[1]!.x + jk.letters[1]!.ink.x0 + 26} y={y - 400} fill={c.fg} each={rise(t, T.joke, 1)} />
      <g transform={`translate(${x0} ${y + (1 - k) * 60})`} opacity={Math.min(1, k * 1.8)}>
        <path d={body.d} fill={c.fg} />
        <g transform={`translate(${j.x + cx} ${body.ink.y0}) rotate(${lean})`}>
          {up > 0 && <path d={coil(h + 6, r * 0.72)} fill="none" stroke={c.fg} strokeWidth={11} strokeLinecap="round" />}
          <circle cy={-h - r} r={r * (1 + 0.12 * up)} fill={up > 0 ? c.ac : c.fg} />
        </g>
        {jk.letters.slice(1).map((l, i) => <path key={i} d={full(l)} fill={c.fg} transform={`translate(${l.x} 0)`} />)}
      </g>
    </>
  );
};

/* 5. fine. */
const fine = setWord("Fine.", 118, serif);
export const Fine: Card = ({ t, c = DAY }) => (
  <><Bg c={c.bg} /><Type word={fine} y={810} fill={c.fg} each={(i) => (i < 4 ? { o: soft(t - T.fine - i * 0.8, 5) } : { o: t < T.stop ? 0 : 1, y: -30 * (1 - soft(t - T.stop, 5)) })} /></>
);

/* 6 and 13. the last letter does not arrive, and later it does */
const matter = setWord("words only matter", fit("words only matter", 720, serif), serif), ifthey = setWord("if they", matter.size, serif);
const withM = setWord("With Mailinfra,", matter.size, serif), they = setWord("they", matter.size, serif);
const arr = setWord("arrive", fit("arrive", 720), {});
const E = arr.letters[5]!, er = (E.ink.x1 - E.ink.x0) / 2 + 2, GAP = 158;
const Rolling: React.FC<{ off: number; x0: number; y: number; fill: string }> = ({ off, x0, y, fill }) => {
  const cx = (E.ink.x0 + E.ink.x1) / 2, cy = (E.ink.y0 + E.ink.y1) / 2;
  return <path d={full(E)} fill={fill} transform={`translate(${x0 + E.x + off + cx} ${y + cy}) rotate(${(off / er) * 57.2958}) translate(${-cx} ${-cy})`} />;
};
const ax0 = 540 - mid(arr) - 40;
export const Arrive: Card = ({ t, c = DAY }) => {
  const u = t - T.e, roll = u <= 0 ? 900 : GAP + (u < T.eRest - T.e ? 742 * (1 - line(u, T.eRest - T.e)) ** 2.4 : 0) + Math.sin(Math.max(0, t - T.eRest) * 0.5) * 9 * Math.exp(-Math.max(0, t - T.eRest) / 4);
  return (
    <>
      <Bg c={c.bg} />
      <Type word={matter} from="left" x={ax0 + arr.ink.x0} y={600} fill={c.fg} each={(i) => rise(t, T.arrive + (i < 5 ? 0 : i < 9 ? 17 : 26), 1)(i < 5 ? i : i < 9 ? i - 5 : i - 9)} />
      <Type word={ifthey} from="left" x={ax0 + arr.ink.x0} y={712} fill={c.fg} each={(i) => rise(t, T.arrive + 38, 1.2)(i)} />
      <Type word={arr} from="left" x={ax0 + arr.ink.x0} y={960} fill={c.fg} each={(i) => { const k = soft(t - T.letters - i * 2, 11); return { hide: i === 5, x: (1 - k) * 900, o: k > 0 ? 1 : 0 }; }} />
      <Rolling off={roll} x0={ax0} y={960} fill={c.ac} />
    </>
  );
};
export const Arrived: Card = ({ t, c = DAY }) => {
  const n = 16, u = line(t - (T.eHome - n), n), off = GAP * (1 - u ** 1.7), hit = t >= T.eHome ? Math.exp(-(t - T.eHome) / 2.5) * Math.cos((t - T.eHome) * 1.1) : 0;
  const x = ax0 + mix(0, 40, glide(t - T.eHome, 14));
  return (
    <>
      <Bg c={c.bg} />
      <Type word={withM} from="left" x={x + arr.ink.x0} y={600} fill={c.fg} each={rise(t, T.again + 3, 0.8)} />
      <Type word={they} from="left" x={x + arr.ink.x0} y={712} fill={c.fg} each={rise(t, T.again + 12, 1)} />
      <Type word={arr} from="left" x={x + arr.ink.x0} y={960} fill={c.fg} each={(i) => ({ hide: i === 5, x: -hit * [2, 3, 4, 6, 9, 0][i]! })} />
      <Rolling off={Math.max(0, off)} x0={x} y={960} fill={c.ac} />
    </>
  );
};

/* 7. a wall of posters, one of them empty */
const Hush: Card = ({ c = HOT }) => <><Bg c={c.bg} /><Type word={setWord("Hey!!!", fit("Hey!!!", 900), {})} y={1040} fill={c.fg} /></>;
const wallT = 1e4;
const POSTERS: { col: number; row: number; el: React.ReactNode }[] = [
  { col: 0, row: 0, el: <Friendlier t={T.wink - 6} c={HOT} /> },
  { col: 1, row: 0, el: <Words t={34} c={{ bg: BUTTER, fg: PLUM, ac: RASP }} /> },
  { col: 2, row: 0, el: <Joke t={wallT} c={HOT} /> },
  { col: 2, row: 1, el: <Shorter t={118} c={DAY} /> },
  { col: 0, row: 2, el: <Fine t={wallT} c={DAY} /> },
  { col: 1, row: 2, el: <Hush t={0} c={HOT} /> },
  { col: 2, row: 2, el: <Words t={70} c={{ bg: BUTTER, fg: RASP, ac: PLUM }} /> },
  { col: 0, row: -1, el: <Hush t={0} c={DAY} /> }, { col: 1, row: -1, el: <Fine t={wallT} c={HOT} /> }, { col: 2, row: -1, el: <Friendlier t={T.wink - 6} c={DAY} /> },
  { col: 0, row: 3, el: <Joke t={wallT} c={DAY} /> }, { col: 1, row: 3, el: <Friendlier t={T.wink - 6} c={DAY} /> }, { col: 2, row: 3, el: <Fine t={wallT} c={HOT} /> },
];
const PX = 1172, PY = 2012;
const Sheet: React.FC<{ col: number; row: number; children: React.ReactNode; r?: number; s?: number }> = ({ col, row, children, r = 0, s = 1 }) => (
  <g transform={`translate(${col * PX + 540} ${row * PY + 960}) rotate(${r}) scale(${s}) translate(-540 -960)`}><g clipPath="url(#sheet)">{children}</g></g>
);
export const Posters: Card = ({ t }) => {
  const a = glide(t - T.back, 30), b = ease(t - T.into, T.from - T.into + 1);
  const wide = 0.31, z = Math.exp(mix(mix(0, Math.log(wide), a) - 0.0007 * Math.max(0, t - T.back - 20), 0, b));
  // pull back from the last sheet, then in to the empty one: the point under the middle of the frame
  const q = (Math.min(1, (1 - z) / (1 - wide)));
  const cx = t < T.into ? mix(540, PX + 540, q) : PX + 540;
  const n = t - T.blank, k = soft(n, 6);
  return (
    <>
      <Bg c={PLUM} />
      <clipPath id="sheet"><rect width={1080} height={1920} /></clipPath>
      <g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-(PY + 960)})`}>
        {POSTERS.map((p, i) => <Sheet key={i} col={p.col} row={p.row}>{p.el}</Sheet>)}
        <Sheet col={0} row={1}><Arrive t={t} /></Sheet>
        {n >= 0 && <Sheet col={1} row={1} s={mix(1.35, 1, k)} r={mix(-7, 0, soft(n - 3, 10))}><Bg c={BUTTER} /></Sheet>}
      </g>
    </>
  );
};

/* 8. from: the o is a postmark */
const sent = setWord("where it’s sent", fit("where it’s sent", 640, serif), serif), fw = (() => { const w = setWord("from", fit("from", 730), {}); w.letters.forEach((l, i) => { l.x += [0, 0, 62, 130][i]!; }); return { ...w, ink: { ...w.ink, x1: w.ink.x1 + 130 } }; })();
export const From: Card = ({ t, c = DAY }) => {
  const x0 = 540 - mid(fw), y = 880, o = fw.letters[2]!, ox = x0 + o.x + (o.ink.x0 + o.ink.x1) / 2, oy = y + (o.ink.y0 + o.ink.y1) / 2, r = (o.ink.x1 - o.ink.x0) / 2;
  const k = soft(t - T.stamp + 1, 5), on = t >= T.stamp - 1, jolt = on ? 7 * Math.exp(-(t - T.stamp + 1) / 2) : 0;
  const wave = (yy: number) => { let d = `M${ox + r * 1.72} ${yy}`; for (let i = 0; i < 9; i++) d += `q30 ${i % 2 ? 22 : -22} 60 0`; return d; };
  return (
    <>
      <Bg c={c.bg} />
      <Type word={sent} from="left" x={x0 + fw.ink.x0} y={560} fill={c.fg} each={(i) => rise(t, T.from + (i < 5 ? 1 : i < 9 ? 7 : 16), 1)(i < 5 ? i : i < 9 ? i - 5 : i - 9)} />
      <g transform={`translate(0 ${jolt})`}>
        {on && <g opacity={Math.min(1, 0.3 + k)} transform={`translate(${ox} ${oy}) scale(${mix(1.25, 1, k)}) rotate(-8) translate(${-ox} ${-oy})`}>
          {[-0.95, -0.32, 0.32, 0.95].map((q) => <path key={q} d={wave(oy + q * r)} fill="none" stroke={c.ac} strokeWidth={13} />)}
        </g>}
        {fw.letters.map((l, i) => { if (i === 2) return null; const e = soft(t - T.stamp + 14 - i * 2, 10); return <path key={i} d={full(l)} fill={c.fg} opacity={Math.min(1, e * 2)} transform={`translate(${x0 + l.x} ${y + (1 - e) * 50})`} />; })}
        {on && <g transform={`translate(${ox} ${oy}) scale(${mix(1.25, 1, k)}) rotate(-8)`} opacity={Math.min(1, 0.3 + k)}>
          <circle r={r * 1.62} fill={c.bg} /><circle r={r * 1.56} fill="none" stroke={c.ac} strokeWidth={13} />
          <circle r={r * 0.8} fill="none" stroke={c.ac} strokeWidth={r * 0.42} />
          <Ring text="YOUR ADDRESS YOUR ADDRESS " r={r * 1.13} size={r * 0.33} a0={-Math.PI} fill={c.ac} />
        </g>}
      </g>
    </>
  );
};

/* 9. not your main domain: under glass */
const notYour = setWord("not your", 128, serif), dm = setWord("domain", fit("domain", 610), {}), mn = setWord("main", dm.size, {});
export const Main: Card = ({ t, c = NIGHT }) => {
  const n = T.clink - T.jar, u = line(t - T.jar, n), y = -1250 * (1 - (u < 1 ? u * u * (2.2 - 1.2 * u) : 1)) - (t > T.clink ? 9 * Math.max(0, Math.sin(Math.min(1, (t - T.clink) / 5) * Math.PI)) : 0);
  const dome = "M130 1120V700A410 410 0 0 1 950 700V1120Z";
  const x = 540 - (dm.ink.x1 - dm.ink.x0) / 2, sh = glide(t - T.clink + 3, 16);
  return (
    <>
      <Bg c={c.bg} />
      <Type word={notYour} from="left" x={x} y={596} fill={c.fg} each={rise(t, T.main + 2, 1.3)} />
      <Type word={mn} from="left" x={x} y={800} fill={c.fg} each={rise(t, T.main + 11, 1.3, 40)} />
      <Type word={dm} from="left" x={x} y={990} fill={c.fg} each={rise(t, T.main + 16, 1.3, 40)} />
      <g transform={`translate(0 ${y})`}>
        <path d={dome} fill={c.fg} fillOpacity={0.07} stroke={c.fg} strokeWidth={7} />
        <circle cx={540} cy={252} r={36} fill={c.bg} stroke={c.fg} strokeWidth={7} />
        <clipPath id="dome"><path d={dome} /></clipPath>
        <g clipPath="url(#dome)" fill="none" stroke={c.fg} strokeLinecap="round">
          <path d="M168 1030V704A372 372 0 0 1 291 429" strokeWidth={13} opacity={0.5} />
          <path d="M338 391A372 372 0 0 1 382 367" strokeWidth={13} opacity={0.5} />
          <path d={`M${mix(-300, 1500, sh)} 200l-420 1000`} strokeWidth={70} opacity={0.12} />
        </g>
      </g>
      <g transform={`translate(0 ${(1 - soft(t - T.main, 12)) * 60})`} opacity={soft(t - T.main, 8)}><rect x={84} y={1124} width={912} height={26} rx={13} fill={c.ac} /></g>
    </>
  );
};

/* 10. quiet: the bowl of the q is a dial */
const QS = fit("quiet", 860);
export const Quiet: Card = ({ t, c = NIGHT }) => {
  const k = ease(t - T.turn, T.turned - T.turn), w = mix(1, 0.02, k), word = setWord("quiet", QS, { w, track: mix(-34, 6, k) });
  const y = 880, x0 = 540 - mid(word), q = word.letters[0]!, xh = QS * 0.27, bowl = xh * 1.0, stem = mix(0.19, 0.026, k) * QS * 0.86;
  const right = x0 + q.x + q.ink.x1, cx = right - Math.max(stem, 8) - mix(-14, 16, k) - bowl, cy = y - xh, a = soft(t - T.quiet, 9);
  const s1 = setWord("a", 170, serif), s2 = setWord("one.", 170, serif), o = Math.min(1, a * 1.6), left = cx - bowl, last = x0 + word.ink.x1;
  return (
    <>
      <Bg c={c.bg} />
      <g opacity={o} transform={`translate(0 ${(1 - a) * 46})`}>
        <Type word={s1} from="left" x={left} y={570} fill={c.fg} />
        {word.letters.map((l, i) => (i ? <path key={i} d={full(l)} fill={c.fg} transform={`translate(${x0 + l.x} ${y})`} /> : null))}
        <rect x={right - stem} y={y - xh * 2 - 2} width={stem} height={xh * 2.72} fill={c.fg} />
        <circle cx={cx} cy={cy} r={bowl} fill={c.ac} />
        <path d={`M0 ${-bowl * 0.42}V${-bowl * 0.84}`} transform={`translate(${cx} ${cy}) rotate(${mix(125, -125, k)})`} stroke={c.fg} strokeWidth={18} strokeLinecap="round" />
        {Array.from({ length: 11 }, (_, i) => { const d = -125 + i * 25, lit = mix(125, -125, k) >= d - 1; return <circle key={i} cx={0} cy={-bowl * 1.2} r={7} fill={c.fg} opacity={d > 40 && d < 140 ? 0 : lit ? 1 : 0.28} transform={`translate(${cx} ${cy}) rotate(${d})`} />; })}
      </g>
      <Type word={s2} from="right" x={last} y={1140} fill={c.fg} each={rise(t, T.turned - 5, 1.2)} />
    </>
  );
};

/* 11. warm: the m is a radiator and grows columns */
const WS = 262, war = setWord("war", WS, {}), em = setWord("m", WS, {}).letters[0]!;
const hot = (k: number) => { const a = [44, 11, 30], b = [222, 34, 93]; return `rgb(${a.map((v, i) => Math.round(mix(v, b[i]!, k))).join(",")})`; };
const says = setWord("before it says", 128, serif), any = setWord("anything", 128, serif);
export const Warm: Card = ({ t }) => {
  const pitch = (em.ink.x1 - em.ink.x0) * 0.411, k1 = soft(t - T.col1, 8), k2 = soft(t - T.col2, 8), grow = pitch * (k1 + k2);
  const mx = war.ink.x1 + 20 - em.ink.x0, wide = mx + em.ink.x1 - war.ink.x0 + grow, x0 = 500 - wide / 2 - war.ink.x0, y = 800, a = soft(t - T.warm, 9);
  const heat = (i: number) => ease(t - T.col1 - 4 - i * 4, 16), xe = x0 + mx + em.ink.x1 + grow;
  const id = "heat";
  return (
    <>
      <Bg c={BUTTER} />
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x0 + mx} x2={xe} y1="0" y2="0">{[0, 1, 2, 3, 4].map((i) => <stop key={i} offset={i / 4} stopColor={hot(heat(4 - i))} />)}</linearGradient></defs>
      <g opacity={Math.min(1, a * 1.6)} transform={`translate(0 ${(1 - a) * 46})`}>
        {war.letters.map((l, i) => <path key={i} d={full(l)} fill={hot(heat(9 - i))} transform={`translate(${x0 + l.x} ${y})`} />)}
        <g fill={`url(#${id})`}>{[pitch * (k1 + k2), pitch * k1, 0].map((d, i) => <g key={i}><clipPath id={`col${i}`}><rect x={x0 + mx + d + (d > 0 ? em.ink.x0 + 24 : -40)} y={y - 400} width={900} height={420} /></clipPath><g clipPath={`url(#col${i})`}><path d={full(em)} transform={`translate(${x0 + mx + d} ${y})`} fill={`url(#${id})`} style={{ transformBox: "view-box" }} /></g></g>)}</g>
      </g>
      <g opacity={Math.min(1, a * 1.6)} transform={`translate(${xe} ${y})`}>
        <path d="M-1 -23H400" stroke={PLUM} strokeWidth={20} />
        <rect x={34} y={-42} width={52} height={38} rx={6} fill={PLUM} />
        <path d="M60 -40V-72" stroke={PLUM} strokeWidth={12} />
        <rect x={60 - 34 * Math.abs(Math.cos(0.25 + 2.7 * ease(t - T.warm - 4, 16))) - 7} y={-90} width={68 * Math.abs(Math.cos(0.25 + 2.7 * ease(t - T.warm - 4, 16))) + 14} height={22} rx={11} fill={RASP} />
      </g>
      <Type word={says} y={980} fill={PLUM} each={rise(t, T.say - 14, 0.9)} />
      <Type word={any} y={1104} fill={PLUM} each={rise(t, T.say + 9, 1.1)} />
    </>
  );
};

/* 12. the short pencil writes */
const LEN = getLength(SCRIPT), CLEN = getLength(CROSS), thenW = setWord("then write", 150, serif), stub = setWord("short", 92, {});
const at = (d: string, l: number) => getPointAtLength(d, l)!;
export const Write: Card = ({ t }) => {
  const n = T.penUp - T.pen, u = line(t - T.pen, n - 5), a = mix(u, ease(u, 1), 0.35) * LEN, b = line(t - T.penUp + 3, 4) * CLEN;
  const sx = (p: { x: number; y: number }) => ({ x: 82 + 0.93 * (p.x - 0.16 * p.y), y: 930 + 1.05 * p.y });
  const end = at(SCRIPT, LEN), c0 = at(CROSS, 0);
  let p = t < T.pen ? at(SCRIPT, 0) : t < T.penUp - 5 ? at(SCRIPT, Math.min(a, LEN)) : t < T.penUp - 3 ? { x: mix(end.x, c0.x, line(t - T.penUp + 5, 2)), y: mix(end.y, c0.y, line(t - T.penUp + 5, 2)) - 30 * Math.sin(line(t - T.penUp + 5, 2) * Math.PI) } : at(CROSS, Math.min(b, CLEN));
  const q = sx(p), come = 1 - soft(t - T.write - 4, 11), go = glide(t - T.penUp - 2, 16);
  const px = q.x + come * 700 + mix(0, 430 - q.x, go), py = q.y - come * 900 + mix(0, 1130 - q.y, go);
  const word = "matrix(0.93 0 -0.1488 1.05 82 930)";
  return (
    <>
      <Bg c={BUTTER} />
      <Type word={thenW} y={500} fill={PLUM} each={rise(t, T.write + 3, 1.1)} />
      <g transform={word} fill="none" stroke={PLUM} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round">
        {t > T.pen && <path d={SCRIPT} strokeDasharray={`${a} ${LEN + 50}`} />}
        {t > T.penUp - 3 && <path d={CROSS} strokeDasharray={`${b} ${CLEN + 50}`} />}
      </g>
      <g transform={`translate(${px} ${py}) rotate(${mix(136, 180, go) + Math.sin(a / 60) * 1.6})`}><Pencil id="stub" h={112} len={290} name={{ word: stub, right: -112 * 1.28 - 262, y: 24 }} /></g>
    </>
  );
};

/* 14. the name stands up */
const name = setWord("Mailinfra", fit("Mailinfra", 860), {}), free = setWord("Start free.", 176, serif), site = setWord("mailinfra.co", fit("mailinfra.co", 560, { w: 0.72 }), { w: 0.72, track: -18 });
const pay1 = setWord("Pay only", 104, serif), pay2 = setWord("when it works.", 104, serif);
export const Brand: Card = ({ t, c = NIGHT }) => {
  const x0 = 540 - mid(name), y = 560, L = 560, d = ease(t - T.line + 8, 14), px = 260 + L * d;
  const come = 1 - soft(t - T.line + 20, 12), rest = glide(t - T.line - 7, 18);
  return (
    <>
      <Bg c={c.bg} />
      {name.letters.map((l, i) => {
        const k = weigh(t - T.brand - 1 - i * 1.6, 9), sh = Math.max(0, 1 - Math.abs(t - T.blink - 3) / 3);
        if (k <= 0) return null;
        return <g key={i} transform={`translate(${x0 + l.x} ${y}) skewX(${(1 - k) * -38}) scale(1 ${Math.max(0.02, k)})`}>{l.ch === "i" ? <DottedLetter l={l} fill={c.fg} sy={mix(1, 0.12, sh)} /> : <path d={full(l)} fill={c.fg} />}</g>;
      })}
      <Type word={free} y={790} fill={c.fg} each={rise(t, T.free, 1.3)} />
      <Type word={site} y={948} fill={c.fg} each={rise(t, T.site, 1)} />
      {d > 0 && <path d={`M260 1000Q540 ${992} ${px} 1000`} stroke={c.ac} strokeWidth={14} fill="none" strokeLinecap="round" />}
      {t > T.line - 20 && <g transform={`translate(${mix(px, 846, rest) + come * 500} ${1000 + come * 900}) rotate(${mix(-128, -180, rest)})`}><Pencil id="stub2" h={76} len={92} /></g>}
      <Type word={pay1} y={1146} fill={c.fg} each={rise(t, T.pay, 1)} />
      <Type word={pay2} y={1258} fill={c.fg} each={rise(t, T.pay + 9, 1)} />
    </>
  );
};
