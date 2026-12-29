import { addFace, layout, startX, Style } from "../gradient-flow/type";
import { chance, clamp } from "./ease";
import { Form, FormKey, formAt, LensKey, lensAt } from "./form";
import figtree from "./figtree.json";
import onest from "./onest.json";
import schibsted from "./schibsted-grotesk.json";

addFace("onest", onest);
addFace("figtree", figtree);
addFace("schibsted", schibsted);

export type Look = {
  /** plain ground, body of the control, words on it, the one live colour, words on the live colour */
  ground: string; body: string; ink: string; live: string; on: string;
  /** a cut-in track or field; mixed from body and ink when left out */
  well?: string;
  /** second voice for small words; ink at 62 percent when left out */
  quiet?: string;
};
export type Say = {
  /** the words; a line break makes a second line */
  say: string;
  /** first and last frame on screen. A list gives each word its frame, for a voice. */
  in: number | number[]; out: number;
  size: number; wght?: number; track?: number; lead?: number;
  /** from the centre of the form, or from its left or right edge with `side` */
  dx?: number; dy?: number; side?: "l" | "c" | "r";
  /** count dy from the top or bottom edge instead of the middle: for a card that grows while its words stand still */
  edge?: "t" | "m" | "b";
  /** ink, live, on, quiet or a colour of its own */
  color?: string;
  /** focus: sharpens in place. rise: comes up a third of its height. type: a caret writes it. cut: is there. */
  how?: "focus" | "rise" | "type" | "cut";
  /** how it goes; focus blurs away, up leaves upwards, cut is gone */
  go?: "focus" | "up" | "cut";
  /** frame of the last spoken word, for the reading check */
  last?: number;
  /** words that run through the edge on purpose: the check leaves them alone */
  loose?: boolean;
  pairs?: Record<string, number>;
  /** stand on the baseline these words would have: for two texts in one row */
  row?: string;
  /** drawn by the film itself, with Typed, Wheel, Grow, Carry, or Type at `place(film, say, form)[0]`: here it is only measured */
  own?: boolean;
  /** the name of another form in `film.more` that holds these words */
  within?: string;
};
export type Press = { at: number; hold?: number; depth?: number; /** the name of a form in `film.more` that is pressed instead of the control */ within?: string };
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number; room?: number };
export type Bed = { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number };
export type Film = {
  id: string; frames: number; rest_from: number; face: string; look: Look;
  forms: FormKey[];
  /** further forms that came out of the control, by name: a card behind it, a part split off */
  more?: Record<string, FormKey[]>;
  says: Say[]; presses?: Press[]; lens?: LensKey[];
  grounds: [string, number][]; bed: Bed[]; sounds: Sound[]; fx_db?: number; bed_db?: number;
  /** track of the film's type: em at normal size */
  track?: number;
};

export const colourIn = (look: Look) => (name: string) => (name in look ? (look as unknown as Record<string, string>)[name]! : name);
export const styleOf = (film: { face: string; track?: number }, s: { size: number; wght?: number; track?: number; pairs?: Record<string, number> }): Style => ({
  // large words are set tighter than small ones
  size: s.size, wght: s.wght ?? 600, font: film.face, pairs: s.pairs, track: s.track ?? film.track ?? -0.012 - 0.024 * clamp((s.size - 48) / 150),
});
export const inkWidth = (text: string, st: Style) => { const l = layout(text, st); return l.x1 - l.x0; };
/** Width of a form that holds these words with `air` on each side. */
export const hug = (film: { face: string; track?: number }, s: { say: string; size: number; wght?: number; track?: number; pairs?: Record<string, number> }, air: number) =>
  Math.round(Math.max(...s.say.split("\n").map((t) => inkWidth(t, styleOf(film, s)))) + 2 * air);
/** From the middle of a line to its baseline: words with many tall letters sit on their capitals, others a little higher. */
export const drop = (text: string, st: Style) => {
  const l = layout(text, st), tall = [...text].filter((c) => /[A-Zbdfhiklt@]/.test(c)).length / Math.max(1, [...text].filter((c) => c !== " ").length);
  return (l.xh + (l.cap - l.xh) * clamp(0.35 + tall)) / 2;
};
/** Where the lines of a say stand at a given form. */
export const place = (film: Film, s: Say, form: Form) => {
  const st = styleOf(film, s), lines = s.say.split("\n"), lead = (s.lead ?? 1.12) * s.size;
  const align = s.side ?? "c", ax = form.x + (align === "l" ? -form.w / 2 : align === "r" ? form.w / 2 : 0) + (s.dx ?? 0);
  return lines.map((text, i) => {
    const l = layout(text, st), y = form.y + (s.edge === "t" ? -form.h / 2 : s.edge === "b" ? form.h / 2 : 0) + (s.dy ?? 0) + (i - (lines.length - 1) / 2) * lead + drop(s.row ?? text, st), left = startX(l, ax, align);
    return { text, st, x: ax, y, align, x0: left + l.x0, x1: left + l.x1, y0: y + l.top, y1: y + l.bottom };
  });
};
export const formIn = (film: Film, f: number, name?: string): Form => {
  const keys = name ? film.more?.[name] : film.forms;
  if (!keys) throw new Error(`film.more has no form called "${name}"`);
  return formAt(f, keys, colourIn(film.look));
};
export const frameOf = (film: Film, f: number, name?: string) => ({ form: formIn(film, f, name), lens: lensAt(f, film.lens) });
/** Ink box of one letter of a line, for a camera that goes to it. `i` counts letters and spaces from 0. */
export const letterOf = (l: ReturnType<typeof place>[number], i: number) => {
  const all = layout(l.text, l.st), left = startX(all, l.x, l.align), g = all.glyphs.find((q) => q.i === i);
  if (!g) throw new Error(`no letter ${i} in "${l.text}"`);
  return { x: left + (g.x0 + g.x1) / 2, y: l.y + (g.y0 + g.y1) / 2, x0: left + g.x0, x1: left + g.x1, w: g.x1 - g.x0, h: g.y1 - g.y0 };
};

export type Edit = { at: number; type?: string; erase?: number; /** put the caret before this letter, counted from the start */ to?: number; /** frames per letter, 2.6 when left out */ pace?: number };
/** The frame of every key of a typed line, uneven like a hand: slower after a space and a stop, quick inside a word. Use the frames for the sound. */
export const keysOf = (edits: Edit[], seed = 1): { f: number; do: "type" | "erase" | "to"; ch: string; to: number }[] => {
  const out: { f: number; do: "type" | "erase" | "to"; ch: string; to: number }[] = [];
  for (const e of edits) {
    let f = e.at;
    if (e.to !== undefined) out.push({ f, do: "to", ch: "", to: e.to });
    const n = e.type ? [...e.type] : Array.from({ length: e.erase ?? 0 }, () => "");
    n.forEach((ch, i) => {
      out.push({ f: Math.round(f), do: e.type ? "type" : "erase", ch, to: 0 });
      const p = e.pace ?? (e.type ? 2.6 : 1.8);
      f += p * (0.7 + 0.7 * chance(i + e.at, seed)) + (/[ .,@-]/.test(ch) ? p * 0.7 : 0) + (chance(i * 3 + e.at, seed + 5) > 0.88 ? p : 0);
    });
  }
  return out;
};
