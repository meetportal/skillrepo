import { AbsoluteFill } from "remotion";
import { About, at, CardProps, Caret, clamp, Door, Emboss, eventsOf, Face, FACES, Film, FilmData, FlagD, Grain, glide, inkOf, leave, mix, move, Obj, press, Ring, rise, setWord, settle, soft, Svg, Type, W, weigh } from "../kits/word-objects";
import print from "../kits/word-objects.print.json";
import film from "./film.json";

const { pale: PALE, ink: INK, accent: ACCENT } = film.colors;
/** E.card.event = the frame inside that card at which it happens. */
const E: Record<string, any> = eventsOf(film);

const pad = (n: number) => String(clamp(Math.round(n), 0, 99)).padStart(2, "0");
/** The i without its dot: the bell takes that place. */
const STEM = "M60 0V-528H259V0Z";
const L0 = 92;                                  // left edge shared by all left-set cards

/** "Hi" with a bell for a dot. Returns everything the door needs too. */
const hiWord = setWord("Hi", { size: 800, fit: 880, track: -0.025 });
const HI = at(hiWord, { cx: W / 2 - 8, base: 1090 });
const stem = (() => { const l = hiWord.letters[1]!; const x = HI.x + l.x + 60 * l.k; return { x, w: 199 * l.k, y0: HI.y - 528 * l.k, y1: HI.y, k: l.k }; })();
const UP = 70;
const Bell: React.FC<{ x: number; y: number; d: number; down: number }> = ({ x, y, d, down }) => <Obj src={`bell_${down > 0.66 ? 2 : down > 0.2 ? 1 : 0}.webp`} cx={x} cy={y} w={d * 1.5} ratio={1} />;
const bellAt = { x: stem.x + stem.w / 2, y: stem.y0 - 142, d: 224 };

const Hi: React.FC<CardProps> = ({ f }) => {
  const s = 1 + 0.035 * (1 - glide(f, -3, 24)), p = press(f, E.hi.press, 2);
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "50% 42%" }}>
    <Svg><Type word={hiWord} {...HI} fill={INK} pose={(l) => (l.i === 1 ? { d: STEM } : undefined)} /><Ring f={f} at={E.hi.press + 2} {...bellAt} r={bellAt.d / 2} color={ACCENT} /></Svg>
    <Bell x={bellAt.x} y={bellAt.y} d={bellAt.d} down={p} />
  </AbsoluteFill>;
};

const hi2 = setWord("hi?", { size: 300, track: -0.03 });
const HiAgain: React.FC<CardProps> = ({ f }) => {
  const o = at(hi2, { cx: W / 2, base: 860 }), l = hi2.letters[1]!, x = o.x + l.x + 159.5 * l.k, y = o.y - 528 * l.k - 50, p = press(f, E.hiAgain.press, 2);
  return <><Svg><Type word={hi2} {...o} fill={INK} pose={(q) => (q.i === 1 ? { d: STEM } : undefined)} /><Ring f={f} at={E.hiAgain.press + 2} x={x} y={y} r={39} color={ACCENT} /></Svg><Bell x={x} y={y} d={78} down={p} /></>;
};

const hello = setWord("hello?", { size: 74, face: "grotMid", track: -0.02 });
const Hello: React.FC<CardProps> = ({ f }) => {
  const o = at(hello, { cx: W / 2, base: 812 }), n = clamp(Math.floor((f - E.hello.type) / 2) + 1, 0, 6), last = hello.letters[n - 1];
  const x = o.x + (last ? last.x + last.a + 3 : 0);
  return <Svg><Type word={hello} {...o} fill={INK} pose={(_, i) => ({ hide: i >= n })} /><Caret f={f} x={x + 5} y0={o.y - 62} y1={o.y + 12} w={5} fill={ACCENT} busyUntil={16} /></Svg>;
};

/* You / wrote / it.   then "re" is put in front, three times, and the letters keep changing clothes */
const G: Face = "grot";
const DRAFTS: { t: string; faces: Face[] }[] = [
  { t: "wrote", faces: [G, G, G, G, G] },
  { t: "rewrote", faces: ["serif", "serif", G, G, G, G, G] },
  { t: "rerewrote", faces: ["serif", "serif", "serif", "serif", G, G, G, G, G] },
];
const drafts = DRAFTS.map((d) => setWord(d.t, { size: 200, fit: W - 2 * L0, faces: d.faces, track: -0.02, kern: d.t === "wrote" ? {} : { 2: 0.09 } }));
const you = setWord("You", { size: 190 }), it = setWord("it.", { size: 190 });
const YOU = at(you, { left: L0, base: 560 });
const Wrote: React.FC<CardProps> = ({ f }) => {
  const cuts = [0, E.wrote.re1, E.wrote.re2], n = cuts.filter((c) => f >= c).length - 1, now = drafts[n]!, was = drafts[Math.max(0, n - 1)]!;
  const t = n ? soft(f, cuts[n]! - 1, 9) : 1, mid = 800, o = at(now, { left: L0, cy: mid }), p = at(was, { left: L0, cy: mid });
  const base = (w: typeof now) => mid + (w.size * 0.528) / 2;
  const third = now.letters[2]!, ink = third.g.b[0] * third.k;      // the caret rides just in front of the word it pushes
  const caretX = n ? mix(p.x + was.letters[0]!.x, o.x + third.x, t) + ink - now.size * 0.05 : 0;
  return <Svg>
    <Type word={you} {...YOU} fill={INK} pose={rise(f, -4, 2)} />
    <g>{now.letters.map((l) => {
      const j = l.i - 2, q = n ? was.letters[j] : undefined, fresh = n > 0 && j < 0;
      const x = q ? mix(p.x + q.x, o.x + l.x, t) : o.x + l.x, s = q ? mix(q.k * (FACES[q.face].xh / FACES[l.face].xh), l.k, t) : l.k, y = q ? mix(base(was), base(now), t) : base(now);
      const first = n === 0 ? soft(f, E.wrote.wrote! + l.i * 2, 10) : 1;
      return <path key={`${n}-${l.i}`} d={l.g.d} fill={fresh ? ACCENT : INK} opacity={n === 0 ? clamp((f - E.wrote.wrote! - l.i * 2) / 3) : fresh ? clamp((f - cuts[n]! - 4) / 2) : 1} transform={`translate(${x} ${y + (1 - first) * 40}) scale(${s})`} />;
    })}</g>
    {n > 0 ? <Caret f={f} x={caretX} y0={base(now) - now.size * 0.78} y1={base(now) + now.size * 0.14} w={7} fill={ACCENT} busyUntil={cuts[n]! + 16} /> : null}
    <Type word={it} {...at(it, { right: W - L0, base: 1130 })} fill={INK} pose={rise(f, E.wrote.it!, 2)} />
  </Svg>;
};

const sentIt = setWord("sent it.", { size: 150 });
const Sent: React.FC<CardProps> = ({ f }) => {
  const cy = 1010, lip = cy + 48, h = 380, w = 640, drop = E.sent.drop, end = E.sent.in;
  const into = move(f, drop, end - drop), y = mix(640, lip + h / 2 + 12, into);
  const v = (move(f + 0.5, drop, end - drop) - move(f - 0.5, drop, end - drop)) * 560;
  const open = f < end ? soft(f, drop + 1, 6) : 1 - weigh(f, end + 1, 5, 0);
  const o = at(sentIt, { cx: W / 2, cy: 0 });
  return <>
    <Svg><Type word={you} {...YOU} y={430} fill={INK} /></Svg>
    <Obj src={`slot_${pad(open * 8)}.webp`} cx={W / 2} cy={cy + (f >= E.sent.shut ? 5 * (1 - soft(f, E.sent.shut, 6)) : 0)} w={1000} ratio={0.38} />
    <AbsoluteFill style={{ clipPath: `inset(0 0 ${1920 - lip}px 0)` }}>
      <div style={{ position: "absolute", left: W / 2 - w / 2 + 520 * (1 - soft(f, -2, 13)), top: y - h / 2, width: w, height: h, background: "#FFFFFF", borderRadius: 6, boxShadow: "14px 20px 30px rgba(22,33,27,.20), 2px 3px 5px rgba(22,33,27,.18)" }}>
        <svg width={w} height={h} viewBox={`${W / 2 - w / 2} ${-h / 2} ${w} ${h}`}><Type word={sentIt} x={o.x} y={o.y} fill={INK} blur={[0, v * 0.12]} /></svg>
      </div>
    </AbsoluteFill>
  </>;
};

const sentW = setWord("Sent", { size: 330 }), isnt = setWord("isn’t", { size: 210, face: "serif" }), seenW = setWord("seen", { size: 330 }), dot = setWord(".", { size: 330 });
const Seen: React.FC<CardProps> = ({ f }) => {
  const a = at(sentW, { left: L0, base: 640 }), b = at(isnt, { left: L0 + 8, base: 830 }), c = at(seenW, { left: L0, base: 1080 }), e = E.seen;
  const light = 0.05 + 0.95 * move(f, e.light, 12) - 0.72 * move(f, e.dark, 9);
  return <Svg>
    <Type word={sentW} {...a} fill={INK} pose={rise(f, -3, 2)} />
    <Type word={isnt} {...b} fill={INK} pose={rise(f, e.isnt, 2)} />
    {f >= 20 ? <Emboss word={seenW} {...c} ground={PALE} light={light} /> : null}
    {f >= e.stop ? <Type word={dot} {...at(dot, { left: c.x + seenW.box.x1 + 30, base: 1080 })} fill={INK} pose={() => ({ s: weigh(f, e.stop - 4, 10) })} /> : null}
  </Svg>;
};

const wasIn = setWord("It was in", { size: 220, face: "serif" });
const Spam: React.FC<CardProps> = ({ f }) => {
  const e = E.spam, n = clamp((f - e.peel) / (e.open - e.peel)) * 30, s = settle(f, -3, 0.1), pull = 10 * Math.sin(Math.PI * clamp((f - e.peel) / (e.open - e.peel)));
  return <>
    <Svg><Type word={wasIn} {...at(wasIn, { left: L0 - 6, base: 560 })} fill={PALE} pose={rise(f, -4, 1)} /></Svg>
    <Obj src={`tin_${pad(n)}.webp`} cx={W / 2 + pull} cy={860} w={1140} ratio={7 / 11.4} s={s} r={-0.6 * Math.sin(Math.PI * clamp((f - e.peel) / (e.open - e.peel)))} />
  </>;
};

const never = setWord("It was never", { size: 84, face: "grotMid", track: -0.02 }), theW = setWord("the", { size: 420, track: -0.04 });
const MIX: Face[] = ["bodoni", "pixel", "slab", "serif", "cond", G];
/** seven states: one more letter calms down each time */
const wordStates = Array.from({ length: 7 }, (_, n) => setWord("words.", { size: 300, fit: W - 2 * L0, faces: MIX.map((m, i) => (i < n ? G : m)), track: -0.03 }));
const Words: React.FC<CardProps> = ({ f }) => {
  const n = clamp(Math.floor((f - E.words.calm) / 2) + 1, 0, 6), w = wordStates[n]!;
  return <Svg>
    <Type word={never} {...at(never, { left: L0 + 4, base: 400 })} fill={PALE} pose={rise(f, -4, 1)} />
    <Type word={theW} {...at(theW, { left: L0, base: 800 })} fill={PALE} pose={rise(f, 1, 2)} />
    <Type word={w} {...at(w, { left: L0, base: 1075 })} fill={PALE} pose={rise(f, 5, 1)} />
  </Svg>;
};

const wasThe = setWord("It was the", { size: 84, face: "grotMid", track: -0.02 }), setup = setWord("setup.", { size: 260, fit: 806 });
const Setup: React.FC<CardProps> = ({ f }) => {
  const e = E.setup, r = -8 * (1 - weigh(f, e.tilt, 16, 0.05)), cy = 1010, top = cy - 60, bub = clamp(-r / 8, -0.2, 1) * 88 * 1;
  return <>
    <Svg><Type word={wasThe} {...at(wasThe, { left: L0 + 4, base: 480 })} fill={INK} pose={rise(f, -4, 1)} /></Svg>
    <AbsoluteFill style={{ transform: `rotate(${r}deg)`, transformOrigin: `540px ${cy}px` }}>
      <Obj src="level.webp" cx={W / 2} cy={cy} w={1036} ratio={3.4 / 11} />
      <Svg>
        <g transform={`translate(${W / 2 + bub} ${cy - 2})`}><rect x={-34} y={-17} width={68} height={32} rx={16} fill="#F6FBE4" opacity={0.9} /><rect x={-34} y={-17} width={68} height={32} rx={16} fill="none" stroke="#6F8038" strokeWidth={2.5} opacity={0.6} /></g>
        {[-46, 46].map((x) => <rect key={x} x={W / 2 + x - 2.5} y={cy - 27} width={5} height={54} fill={INK} />)}
        <Type word={setup} {...at(setup, { cx: W / 2, base: top })} fill={INK} pose={rise(f, 0, 2)} />
      </Svg>
    </AbsoluteFill>
  </>;
};

const needs = setWord("Cold email needs", { size: 84, face: "grotMid", track: -0.02 }), itsOwn = setWord("its own", { size: 250, face: "serif" }), address = setWord("address,", { size: 220, fit: W - 2 * L0 });
const Address: React.FC<CardProps> = ({ f }) => {
  const o = at(address, { left: L0, base: 1060 });
  return <Svg>
    <Type word={needs} {...at(needs, { left: L0 + 4, base: 480 })} fill={INK} pose={rise(f, -4, 1)} />
    <Type word={itsOwn} {...at(itsOwn, { left: L0 - 2, base: 690 })} fill={INK} pose={rise(f, 3, 1)} />
    <Type word={address} {...o} fill={INK} pose={(l) => ({ hide: l.i === 2 })} />
    <FlagD letter={address.letters[2]!} {...o} t={weigh(f, E.address.flag, 11, 0.06)} fill={INK} flag={ACCENT} />
  </Svg>;
};

const proof = setWord("proof", { size: 300, fit: W - 2 * L0 }), itsYou = setWord("it’s you,", { size: 250, face: "serif" });
const Proof: React.FC<CardProps> = ({ f }) => {
  const o = at(proof, { left: L0, base: 760 }), e = E.proof.print, l = proof.letters[3]!, b = l.g.b, cx = o.x + l.x + ((b[0] + b[2]) / 2) * l.k, cy = o.y + ((b[1] + b[3]) / 2) * l.k, k = l.k;
  return <Svg>
    <Type word={proof} {...o} fill={INK} pose={(q, n) => (q.i === 3 ? { hide: true } : rise(f, -4, 2)(q, n))} />
    {f >= e - 3 ? <g transform={`translate(${cx} ${cy}) rotate(${-7}) scale(${k * mix(1.25, 1, soft(f, e - 3, 5))}) translate(${-print.w / 2} ${-print.h / 2})`} opacity={clamp((f - e + 3) / 3)}><path d={print.d} fill={ACCENT} fillRule="evenodd" /></g> : null}
    <Type word={itsYou} {...at(itsYou, { left: L0 - 2, base: 1010 })} fill={INK} pose={rise(f, e + 5, 1)} />
  </Svg>;
};

const andNo = setWord("and no", { size: 250, face: "serif" }), start = setWord("start.", { size: 250, face: "serif" }), cold = setWord("cold", { size: 300, fit: W - 2 * L0, gap: { 2: 0.24 }, track: -0.02 });
const Flame: React.FC<{ f: number; x: number; y: number; at: number }> = ({ f, x, y, at: t0 }) => {
  if (f < t0) return null; const g = weigh(f, t0, 12, 0.06), a = 1 + 0.035 * Math.sin(f * 0.9) + 0.02 * Math.sin(f * 1.7), sway = 3 * Math.sin(f * 0.42);
  const drop = (w: number, h: number) => `M0 0C${-w} 0 ${-w * 1.05} ${-h * 0.42} ${-w * 0.35 + sway * 0.4} ${-h * 0.72}C${-w * 0.12 + sway} ${-h * 0.84} ${sway} ${-h * 0.93} ${sway * 1.4} ${-h}C${w * 0.28 + sway} ${-h * 0.8} ${w * 1.05} ${-h * 0.5} ${w * 0.95} ${-h * 0.26}C${w * 0.9} ${-h * 0.08} ${w * 0.5} 0 0 0Z`;
  return <g transform={`translate(${x} ${y}) scale(${g} ${g * a})`}><path d={drop(43, 172)} fill={ACCENT} /><path d={drop(23, 94)} fill="#FFD9A8" transform="translate(0 -6)" /></g>;
};
const Cold: React.FC<CardProps> = ({ f }) => {
  const o = at(cold, { left: L0, base: 1020 }), l = cold.letters[2]!, x = o.x + l.x + l.a / 2, e = E.cold, mh = 425, mw = mh * (2.4 / 6.8), foot = 1020, my = foot - (mh * 2.85) / 6.8 + 3, head = my - (mh * 2.85) / 6.8, t = weigh(f, e.lean, 14, 0.05);
  const lean = [{ r: 5, x: 10 }, { r: 8, x: 6 }, {}, { r: -7, x: -2 }, {}] as { r?: number; x?: number }[];
  return <>
    <Svg><Type word={andNo} {...at(andNo, { left: L0 - 2, base: 450 })} fill={INK} pose={rise(f, -4, 1)} />
      <Type word={start} {...at(start, { right: W - L0, base: 1232 })} fill={INK} pose={rise(f, 5, 1)} />
      <Type word={cold} {...o} fill={INK} pose={(q) => (q.i === 2 ? { hide: true } : { oy: 1, r: (lean[q.i]!.r ?? 0) * t, x: (lean[q.i]!.x ?? 0) * t })} /></Svg>
    <Obj src="match.webp" cx={x} cy={my} w={mw} ratio={6.8 / 2.4} />
    <Svg><Flame f={f} x={x} y={head + 30} at={e.strike} /></Svg>
  </>;
};

const nowSay = setWord("Now say", { size: 150 }), ohHi = setWord("oh, hi.", { size: 154, face: "serif" });
const DoorCard: React.FC<CardProps> = ({ f, len }) => {
  const e = E.door, p = press(f, e.press, 2), t = weigh(f, e.open, 22, 0.02) * 1, z = move(f, e.through - 4, len - e.through + 1), s = 1 + 15 * z ** 2.2, px = stem.x + stem.w * 0.4, py = (stem.y0 + stem.y1) / 2;
  const show = f >= e.hi;
  return <AbsoluteFill style={{ transform: `translate(${(W / 2 - px) * z}px, ${(960 - py) * z - UP * (1 - z)}px) scale(${s})`, transformOrigin: `${px}px ${py}px` }}>
    <Svg>
      <Type word={nowSay} {...at(nowSay, { left: HI.x + hiWord.box.x0, base: 408 })} fill={PALE} pose={(l, n) => { const p = rise(f, -4, 1)(l, n); return { ...p, o: p.o! * (1 - clamp((f - e.open) / 8)) }; }} />
      {show ? <Type word={hiWord} {...HI} fill={PALE} pose={(l, n) => (l.i === 1 ? { hide: true } : rise(f, e.hi - 2, 2, 0.05)(l, n))} /> : null}
      {show ? <Door x={stem.x} y0={stem.y0} y1={stem.y1} w={stem.w} t={t} leaf={ACCENT} shade="#A93208" light={PALE} reach={800} spread={1.05} /> : null}
      <Ring f={f} at={e.press + 2} {...bellAt} r={bellAt.d / 2} color={ACCENT} />
      <Type word={ohHi} {...at(ohHi, { right: stem.x + stem.w * 0.72, base: 1398 })} fill={INK} pose={rise(f, e.reply, 2, 0.1)} />
    </Svg>
    {show ? <Bell {...bellAt} down={p} /> : null}
  </AbsoluteFill>;
};

const name = setWord("Mailinfra", { size: 180, fit: W - 2 * L0, track: -0.03, kern: { 2: 0.042, 3: -0.014, 4: -0.014, 5: -0.01 } }), free = setWord("Start free.", { size: 82, track: -0.018 }), pay = setWord("Pay only when it works.", { size: 82, face: "grotMid", track: -0.022 }), url = setWord("mailinfra.co", { size: 82, face: "grotMid", track: -0.018 });
const End: React.FC<CardProps> = ({ f }) => {
  const e = E.end, o = at(name, { left: L0, base: 700 }), i = name.letters[2]!, k = i.k, sx = o.x + i.x + 60 * k, sw = 199 * k, cx = sx + sw / 2, t = glide(f, e.name, 20), big = mix(7, 1, t), ax = mix(W / 2 - cx, 0, t), ay = mix(240, 0, t);
  const d = 262 * k, by = 700 - 528 * k - 0.5 * d - 16 * k, p = press(f, e.press, 2), ajar = 0.42 * weigh(f, e.press + 9, 16, 0.02), u = at(url, { left: L0, base: 1160 });
  const dotOf = name.letters[4]!, dx = o.x + dotOf.x + 159.5 * k;
  return <>
    <Svg>
      <Type word={name} {...o} fill={INK} pose={(l) => { if (l.i === 2) return { hide: true }; const s = soft(f, 5 + Math.abs(l.i - 2) * 1.2, 13), from = cx - (o.x + l.x + l.a / 2); return { x: from * 0.55 * (1 - s), o: clamp((f - 5 - Math.abs(l.i - 2) * 1.2) / 4), ...(l.i === 4 ? { d: STEM } : {}) }; }} />
      <circle cx={dx} cy={by} r={d * 0.44} fill={INK} opacity={clamp((f - 12) / 4)} />
      <About x={cx} y={700} s={big} dx={ax} dy={ay}><Door x={sx} y0={700 - 528 * k} y1={700} w={sw} t={ajar} leaf={ACCENT} shade="#A93208" light="#FFFFFF" reach={0.01} /><Ring f={f} at={e.press + 2} x={cx} y={by} r={d / 2} color={ACCENT} /></About>
      <Type word={free} {...at(free, { left: L0, base: 868 })} fill={INK} pose={rise(f, e.free, 1)} />
      <Type word={pay} {...at(pay, { left: L0, base: 972 })} fill={INK} pose={rise(f, e.pay, 0.6)} />
      <Type word={url} {...u} fill={INK} pose={rise(f, e.url, 0.8)} />
    </Svg>
    <Bell x={cx + ax} y={700 + ay + (by - 700) * big} d={d * big * (f > 19 ? 0 : 1)} down={p} />
    <Svg><circle cx={cx} cy={by} r={d * 0.46 * (1 - 0.14 * p)} fill={ACCENT} opacity={clamp((f - 14) / 5)} /></Svg>
  </>;
};

export const WordObjectsFilm: React.FC = () => <AbsoluteFill><Film film={film as unknown as FilmData} views={{ hi: Hi, hiAgain: HiAgain, hello: Hello, wrote: Wrote, sent: Sent, seen: Seen, spam: Spam, words: Words, setup: Setup, address: Address, proof: Proof, cold: Cold, door: DoorCard, end: End }} /><Grain o={0.05} /></AbsoluteFill>;
