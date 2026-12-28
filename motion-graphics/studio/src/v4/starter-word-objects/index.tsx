import { AbsoluteFill } from "remotion";
import { at, CardProps, Caret, clamp, Door, Film, FilmData, Grain, inkOf, rise, Select, setWord, Svg, Type, W, weigh } from "../kits/word-objects";
import film from "./film.json";

const { pale: PALE, ink: INK, accent: ACCENT } = film.colors;
const E: Record<string, any> = Object.fromEntries(film.cards.map((c) => [c.id, c.on]));
const L = 92;

/* 1. A quiet line, a loud word, and one desktop sign that acts on it. */
const any = setWord("Anyone", { size: 230, face: "serif" }), in_ = setWord("in?", { size: 560 });
const Knock: React.FC<CardProps> = ({ f }) => {
  const o = at(in_, { left: L, base: 1040 }), b = inkOf(in_, 1, o);
  return <Svg>
    <Type word={any} {...at(any, { left: L, base: 560 })} fill={INK} pose={rise(f, -4, 1)} />
    <Select f={f} at={E.knock.look} x0={b.x0 - 18} y0={b.y0 - 24} x1={b.x1 + 18} y1={b.y1 + 24} color={ACCENT} />
    <Type word={in_} {...o} fill={INK} pose={rise(f, E.knock.in, 2)} />
  </Svg>;
};

/* 2. The breath: one tiny word in an empty frame. */
const wait = setWord("wait", { size: 78, face: "grotMid" });
const Wait: React.FC<CardProps> = ({ f }) => {
  const o = at(wait, { base: 800 }), n = clamp(Math.floor((f - E.wait.type) / 2) + 1, 0, 4), l = wait.letters[n - 1];
  return <Svg><Type word={wait} {...o} fill={INK} pose={(_, i) => ({ hide: i >= n })} /><Caret f={f} x={o.x + (l ? l.x + l.a : 0) + 6} y0={738} y1={812} w={5} fill={ACCENT} busyUntil={10} /></Svg>;
};

/* 3. The meaning happens to the word: the stem of the i is a door. */
const come = setWord("Come", { size: 230, face: "serif" }), inn = setWord("in.", { size: 560 });
const Open: React.FC<CardProps> = ({ f }) => {
  const o = at(inn, { left: L, base: 960 }), l = inn.letters[0]!, k = l.k, x = o.x + l.x + 60 * k;
  return <Svg>
    <Type word={come} {...at(come, { left: L, base: 480 })} fill={PALE} pose={rise(f, -4, 1)} />
    <Type word={inn} {...o} fill={PALE} pose={(q, n) => (q.i === 0 ? { d: "M60 -590V-725H259V-590Z" } : rise(f, E.open.word, 2)(q, n))} />
    <Door x={x} y0={960 - 528 * k} y1={960} w={199 * k} t={weigh(f, E.open.open, 22, 0.02)} leaf={ACCENT} shade="#7E1033" light={PALE} hinge="left" reach={420} spread={0.5} />
  </Svg>;
};

export const StarterWordObjects: React.FC = () => <AbsoluteFill style={{ width: W }}><Film film={film as unknown as FilmData} views={{ knock: Knock, wait: Wait, open: Open }} /><Grain /></AbsoluteFill>;
