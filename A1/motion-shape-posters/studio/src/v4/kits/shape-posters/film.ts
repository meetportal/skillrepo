import type { Form, Shape } from "./form";
import type { EaseName } from "./motion";

/** One line of type. x, y (baseline) in units, size in px. */
export type Words = {
  text: string; x: number; y: number; size: number; wght?: number; wdth?: number; track?: number; pairs?: Record<string, number>;
  align?: "l" | "c" | "r";
  /** palette key */
  fill: string;
  /** film frame, or one per word taken from the voice; default: as the shapes land */
  at?: number | number[];
  /** film frame where it has to go; default: when the next poster starts */
  out?: number;
  in?: "rise" | "letter" | "cut";
  /** a very large word: the check wants one or two in a film */
  big?: boolean;
  /** seen only inside this shape */
  mask?: string;
  /** travels with this shape, through acts and changes; x, y is its place when the shape has come to rest */
  rides?: string;
  /** a set piece that may run off the frame; not checked for the safe area */
  set?: boolean;
};
/** What an act changes. r as one number is the radius of a disc, or the same corner all round on a block. */
export type Goal = Partial<Omit<Shape, "r">> & { r?: Shape["r"] | number };
/** A shape moves inside its poster. In `to` x and y are the shape's CENTRE, turn is degrees round it. `to` may be a function of the shape and its place among the chosen ones. */
export type Act = {
  /** an id, a list, or "x*" for all ids that start with x */
  id: string | string[];
  at: number; len?: number; step?: number; ease?: EaseName;
  to?: Goal | ((s: Shape, i: number) => Goal);
  /** falls or swings round a point of the poster: a block tips over its lower corner, a sheet round its nail. Degrees, plus is clockwise */
  tip?: { over: [number, number]; turn: number };
};
/** The part two shapes share, in its own colour. */
export type Overlap = { a: string; b: string; fill: string };
/** Inside the shape `region` every palette key in `swap` is painted as its value: other shapes above it in the list, and type. */
export type Exchange = { region: string; swap: Record<string, string> };
export type Poster = {
  name: string;
  /** film frame where the change into this poster starts; the first one is 0 */
  at: number;
  len?: number;
  /** frames between neighbours, in the given order */
  stagger?: number;
  order?: "left" | "right" | "top" | "bottom" | "near" | "far" | "diagonal" | "list";
  path?: "straight" | "grid" | "grid-y" | "arc";
  ease?: EaseName;
  ground: string;
  /** id of the old shape that grows until it is the new ground, or the edge it comes from: left, right, top, bottom (default) */
  groundFrom?: string;
  /** the growing ground lies over the old shapes and swallows them, the new shapes come on top of it */
  groundOver?: boolean;
  shapes: Shape[];
  /** old shapes that leave the frame instead of merging; "stay" waits in place to be covered by groundOver */
  leave?: Record<string, "left" | "right" | "top" | "bottom" | "point" | "stay">;
  type?: Words[];
  acts?: Act[];
  overlaps?: Overlap[];
  exchange?: Exchange;
  /** symmetrical on purpose, allowed once in a film */
  still?: boolean;
};
export type Film = { id: string; frames: number; face: "schibsted" | "host" | "bricolage" | string; palette: Record<string, string>; posters: Poster[] };
export type { Form, Shape };
