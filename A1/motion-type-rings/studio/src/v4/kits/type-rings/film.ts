/** A film of rings as plain data. World pixels, the centre is [0, 0]; degrees run clockwise from the top. */
import type { Curve } from "./ease";
export type XY = [number, number];
export type Look = { ground: string; ink: string; quiet: string; accent: string; font?: string; wght?: number; wdth?: number };
/** `keep`: from this frame on the word has its own colour everywhere on the ring, not only at the reading place; before it the word looks like all the others. */
export type Item = string | { say: string; color?: string; keep?: number };
/** What every part has. Colours are names of `look` or hex. */
type Part = { name: string; at?: XY; color?: string; alpha?: number; show?: [number, number]; z?: number };

export type Ring = Part & {
  /** radius of the baseline; for spokes: where the words begin (read right) or end (read left) */
  r: number;
  size: number;
  items: Item[];
  /** the whole list again and again round the ring; "fit": as often as it fits with its natural spacing */
  copies?: number | "fit";
  /** round: words run along the circle. spoke: words stand like spokes, level at the reading place */
  set?: "round" | "spoke";
  /** where a word is read. Round: top (default) or bottom. Spoke: right (default) or left */
  read?: "top" | "bottom" | "right" | "left";
  /** even: equal angles (default). run: equal gaps, one after the other. fill: letterspaced until the end meets the beginning */
  spread?: "even" | "run" | "fill";
  /** spoke: words begin on one circle (in, default) or end on one circle (out), so that short words stand next to the ring outside them */
  align?: "in" | "out";
  /** run: gap between words in em (0.6) */
  gap?: number;
  /** run, fill: sign between the words, e.g. "·" or "/" */
  sep?: string;
  /** 0 to 1: how much of the ring is set, letter by letter from its beginning. 1 is closed */
  part?: number;
  /** middle: `part` is set from the first word outwards to both sides, so 0.5 is a clean upper half (default start) */
  partFrom?: "start" | "middle";
  /** 0 a ring, 1 a straight line through the reading place */
  open?: number;
  /** colour of everything that is not at the reading place; leave out for one colour */
  quiet?: string;
  /** the word at the reading place lies down on a straight line */
  flat?: boolean;
  /** bend the letters themselves; for heavy letters on small rings */
  bent?: boolean;
  wght?: number; wdth?: number; track?: number; font?: string; pairs?: Record<string, number>;
  /** false: this ring is texture, nobody has to read it. "run": its words are read one after the other as one sentence, with the voice */
  reads?: boolean | "run";
};
export type Band = Part & { r: number; w: number; from?: number; part?: number; open?: number; cap?: "round" | "butt"; read?: "top" | "bottom" };
export type Ticks = Part & { r: number; n: number; len: number; w: number; every?: { n: number; len: number; w?: number; color?: string }; part?: number };
export type Hand = Part & { r0: number; r1: number; w: number; dot?: number; cap?: "round" | "butt"; trace?: { r: number; w: number; color?: string; from?: number } };
export type Cover = Part & { r0: number; r1: number; hole: [number, number]; line?: number; lineColor?: string };
export type Disc = Part & { r: number };
export type TurnCurve = Curve | "brake" | "start" | "speed";
/** `to`: a word, its index, or degrees for parts without words. `by`: degrees, clockwise positive. `speed`: degrees a frame that are reached after `len`, from whatever speed it has; follow it with curve "even" (keeps that speed for its `len`, needs no `by`) or "brake". */
export type Turn = { at: number; ring: string | string[]; to?: string | number; by?: number; speed?: number; len?: number; curve?: TurnCurve; dir?: 1 | -1; full?: number; lag?: number };
export type Change = { at: number; ring: string | string[]; len?: number; curve?: Curve; lag?: number; r?: number; size?: number; part?: number; open?: number; alpha?: number; w?: number; from?: number; len2?: number; r0?: number; r1?: number; hole?: XY; pos?: XY; color?: string; quiet?: string };
export type View = { at: number; on?: XY | string; to?: XY; zoom?: number; rot?: number; len?: number; curve?: Curve };
export type Say = {
  say: string; x: number; y: number; size: number; align?: "c" | "l" | "r"; in: number; out?: number; how?: "cut" | "rise" | "fade"; leave?: "cut" | "rise" | "fade";
  on?: "screen" | "world";
  /** name of a disc, band, hand: the word lies on it, goes and turns with it, grows with a disc; x, y are then measured from its centre */
  with?: string;
  /** with a disc: the radius at which the word has its true size (default its largest while the word is there), or false: never scaled */
  grow?: number | false;
  color?: string; wght?: number; wdth?: number; track?: number; font?: string; pairs?: Record<string, number>; lead?: number; last?: number; set?: boolean; z?: number;
  /** colour under the word, for the contrast check, when it lies on a drawing of your own */
  ground?: string;
};
export type Film = {
  id: string; frames: number; look: Look;
  rings?: Ring[]; bands?: Band[]; ticks?: Ticks[]; hands?: Hand[]; covers?: Cover[]; discs?: Disc[];
  turns?: Turn[]; changes?: Change[]; views?: View[]; says?: Say[];
  /** a voice says the words: a word at a reading place then needs 8 frames of rest instead of 10 plus 6 per word */
  voice?: boolean;
  rest_from: number; /** colour, from which frame, and over how many frames it comes (default 0, a cut) */
  grounds: ([string, number] | [string, number, number])[];
  bed?: Record<string, unknown>[]; sounds?: { f: number; s: string; [k: string]: unknown }[]; fx_db?: number; bed_db?: number;
};
