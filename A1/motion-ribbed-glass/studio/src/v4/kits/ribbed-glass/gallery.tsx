import { FC } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { Film, Form, Glass, Lens, Pane, Word } from ".";

/** Every part as one still, frame number = place in this list. Take what you like and give it keys. */
const G = "#D9DEC9", INK = "#263A2E", CORAL = "#F07F5A", SKY = "#7FB3D3";
const pane = (k: object, o: Partial<Pane> = {}): Pane => ({ name: "p", keys: [{ at: 0, rib: 72, ...k }], ...o });
const word = (say: string, far: number, o: Partial<Word> = {}): Word => ({ say, in: 0, out: 1, x: 540, y: 820, size: 250, wght: 700, far, how: "cut", go: "cut", ...o });
const disc = (o: object = {}): Form => ({ kind: "disc", keys: [{ at: 0, x: 540, y: 820, r: 330, far: 70, color: CORAL, ...o }] });
export const ITEMS: [string, Pane[], Word[], Form[]?, Lens[]?][] = [
  ["far 0: whole", [pane({})], [word("Glass", 0)], [disc()]],
  ["far 14: trembles", [pane({})], [word("Glass", 14)], [disc()]],
  ["far 40: teases", [pane({})], [word("Glass", 40)], [disc()]],
  ["far 110: only shape", [pane({})], [word("Glass", 110)], [disc({ far: 160 })]],
  ["reed, round ribs", [pane({ rib: 90 }, { profile: "reed" })], [word("Glass", 60)], [disc()]],
  ["split, two faces", [pane({ rib: 90 }, { profile: "split" })], [word("Glass", 24)], [disc()]],
  ["lying ribs", [pane({ angle: 90 })], [word("Glass", 30)], [disc()]],
  ["ribs at a slant", [pane({ angle: 24, w: 1500, h: 2400 })], [word("Glass", 30)], [disc()]],
  ["half melted", [pane({ power: 0.35 })], [word("Glass", 60)], [disc()]],
  ["pane over half", [pane({ x: 810, w: 540 })], [word("Glass", 50)], [disc()]],
  ["column", [pane({ w: 216 })], [word("Glass", 40)], [disc()]],
  ["door", [pane({ open: 50, h: 1500, w: 980 })], [word("Glass", 30)], [disc()]],
  ["slip", [pane({})], [word("Glass", 0, { slip: [{ at: -26, to: 700, step: 2, len: 26 }] })], [disc()]],
  ["two words in one pane", [pane({ rib: 90 })], [word("Yes", 0, { size: 400, facet: [{ at: 0, a: -1, b: 0 }] }), word("No", 0, { size: 400, facet: [{ at: 0, a: 0, b: 1 }], color: CORAL })]],
  ["lens clears", [pane({})], [word("Glass", 40)], [disc()], [{ name: "l", keys: [{ at: 0, x: 420, y: 820, r: 220, mag: 1.35 }] }]],
  ["word only in the lens", [pane({})], [word("found", 0, { size: 120, x: 600, through: "l" }), word("Glass", 70, { y: 500 })], [disc({ far: 90 })], [{ name: "l", keys: [{ at: 0, x: 600, y: 820, r: 240, mag: 1.2 }] }]],
  ["two words along the lens", [pane({})], [word("before", 0, { size: 200, side: { lens: "l", keep: "right" } }), word("after", 0, { size: 200, color: CORAL, side: { lens: "l", keep: "left" } })], [], [{ name: "l", keys: [{ at: 0, x: 560, y: 820, r: 170, mag: 1.2 }] }]],
  ["lens without a pane", [], [word("so small\nit is polite", 0, { size: 84, lead: 1.3 })], [disc({ color: SKY })], [{ name: "l", keys: [{ at: 0, x: 660, y: 890, r: 190, mag: 2 }] }]],
  ["printed on the pane", [pane({ y: 820, w: 860, h: 900 })], [word("Glass", 90), word("please knock", 0, { on: "p", x: 0, y: 340, size: 72 })], [disc()]],
  ["ring, slab, bar", [pane({})], [], [{ kind: "ring", line: 90, keys: [{ at: 0, x: 540, y: 560, r: 240, color: INK }] }, { kind: "slab", round: 60, keys: [{ at: 0, x: 400, y: 1200, w: 420, h: 420, rot: 20, color: CORAL }] }, { kind: "bar", keys: [{ at: 0, x: 820, y: 1200, w: 90, h: 700, color: SKY }] }]],
];
const RibbedGlassGallery: FC = () => {
  const i = useCurrentFrame(), [, panes, words, forms, lenses] = ITEMS[i]!;
  const film: Film = { id: "gallery", frames: 1, rest_from: 0, face: "gabarito", room: [{ at: 0, ground: G, ink: INK }], panes, words, forms, lenses, grounds: [], bed: [], sounds: [] };
  return <Glass f={0} film={film} />;
};
registerRoot(single("RibbedGlassGallery", RibbedGlassGallery as never, ITEMS.length));
