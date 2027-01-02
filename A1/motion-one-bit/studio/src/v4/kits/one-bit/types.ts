import type { Curve } from "./ease";

/** Keys: the first one is the start; each later one begins at `at` and takes `len` frames. Name only what changes. */
export type Key<T> = Partial<T> & { at: number; len?: number; curve?: Curve };
export type Law = "ordered" | "blue" | "lines" | "cluster" | "diffuse";
/** az: where the light stands, degrees: -90 left, 0 behind the viewer, 90 right, 180 behind the scene. el: height, 0 ground to 90 above. power 0 out to 1. amb: light in the shade, 0 to 1. */
export type Sun = { az: number; el: number; power: number; amb: number };
/** A light that stands in the scene: place in world px, reach in px. */
export type Lamp = { x: number; y: number; z: number; reach: number; power: number; amb: number };
export type Pose = { x: number; y: number; z: number; turn: number; lean: number; tip: number; s: number };
export type PoseKey = Key<Pose> & { /** height of a jump on the way, px */ arc?: number };
/** Text or an envelope flap on the front or back of a box or letter; lines parted by "|". It always shows in the other ink and goes out with the light. */
export type Print = { say?: string; /** line to line, in sizes, 1.35 */ lead?: number; flap?: boolean; size?: number; y?: number; face?: string; track?: number };
type Common = Partial<Pose> & {
  id: string; move?: PoseKey[]; from?: number; to?: number;
  /** How much light the body gives back: 1 white, 0 black. Keys make it change. */
  albedo?: number | { at: number; len?: number; v: number }[];
  /** Fills from the foot: share of its height that gives back light, 0 to 1, the rest stays dark. */
  level?: { at: number; len?: number; v: number }[];
  /** Thin line of points where two lit faces would run into each other. Default true. */
  edge?: boolean;
  /** turn, lean and tip go round the foot (default) or round the middle. */
  pivot?: "foot" | "middle";
  /** What it says may leave the safe area: a set piece. */
  set?: boolean;
  /** false: throws no shadow. */
  shadow?: boolean;
};
export type Body = Common & (
  | { kind: "ball"; r: number }
  | { kind: "dome"; r: number }
  | { kind: "box"; w: number; h: number; d: number; round?: number; print?: Print; back?: Print }
  | { kind: "letter"; w: number; h?: number; d?: number; print?: Print; back?: Print }
  | { kind: "can"; r: number; h: number }
  | { kind: "cone"; r: number; h: number }
  | { kind: "slope"; w: number; h: number; d: number }
  | { kind: "steps"; n: number; w: number; h: number; d: number }
  | { kind: "profile"; points: [number, number][]; d: number }
  | { kind: "ring"; r: number; thick: number }
  | { kind: "word"; say: string; size: number; d?: number; face?: string; track?: number; lies?: boolean; /** the front is drawn sharp as type, only its shadow is points; color as in texts. Stands straight: no turn, lean, tip */ crisp?: boolean; color?: string }
  | { kind: "relief"; a: string; b: string; w: number; h: number; size?: number; sizeB?: number; face?: string; track?: number; /** line to line, in sizes, 1.32 */ lead?: number; ghost?: number }
);
/** A tone laid flat on the picture, no body: shares of ink from `from` to `to` along `angle` (0 to the right, 90 down). */
export type Field = { at?: number; out?: number; x?: number; y?: number; w?: number; h?: number; angle?: number; keys: Key<{ from: number; to: number; x: number; y: number }>[]; say?: string; size?: number; face?: string; track?: number };
export type View = { x: number; y: number; zoom: number };
export type Enter = { how: "cut" | "density" | "wipe"; len?: number; angle?: number; soft?: number };
export type Scene = {
  at: number; ink: string; ground: string;
  /** "shade" (default): the points are the shade, on a light ground. "light": the points are the light, on a dark ground. */
  points?: "shade" | "light";
  law?: Law; cell?: number; cells?: { at: number; cell: number }[];
  /** Height on screen of the ground at z 0. Default 1400. */
  floor?: number;
  /** false: no ground, nothing catches a shadow. A number 0 to 1: how much light it gives back. */
  ground_light?: number | false;
  /** How far the camera looks down, degrees 0 to 80. Default 24. */
  tilt?: number;
  /** An upright wall behind the scene, at this z. */
  wall?: number;
  light?: Key<Sun>[]; lamp?: Key<Lamp>[]; camera?: Key<View>[];
  /** Softness of the edge of shadows, 0 hard to 1. Default 0.3. */
  soft?: number;
  bodies?: Body[]; fields?: Field[]; enter?: Enter;
  /** The two inks change places on these frames. */
  swap?: number[];
};
export type Text = {
  say: string; /** left edge, middle or right edge, see align */ x: number; /** base line */ y: number; /** height of a capital, px */ size: number;
  at: number; out?: number; align?: "l" | "c" | "r"; face?: string; track?: number;
  /** "ink", "ground" or a colour. Default "ink". */
  color?: string;
  /** How it comes: through the points ("points"), in reading direction ("wipe"), at once ("cut"). */
  enter?: "points" | "wipe" | "cut"; len?: number;
  /** A frame for each word. */
  beats?: number[];
  /** Keeps the grain this many px away from it, cut on the grid. */
  clear?: number;
  move?: Key<{ x: number; y: number }>[];
  /** Not checked for the safe area or the ground: a set piece. */
  set?: boolean;
  /** Frame of the last spoken word of a line that comes with the voice. */
  last?: number;
};
export type Film = {
  id: string; frames: number; step?: number; cell?: number; law?: Law; face?: string;
  scenes: Scene[]; texts?: Text[];
  /** What the bodies say: for the check, so that words made of points count as text. Filled by the check itself for word and relief. */
  rest_from: number;
  /** Level of the small dry sound the flipping points make, dB; false for none. Default -34. */
  grain?: number | false;
  bed?: Record<string, unknown>[]; sounds?: Record<string, unknown>[]; fx_db?: number; bed_db?: number;
};
