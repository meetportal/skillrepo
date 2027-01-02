import { FC } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { fill, Film, GroundKey, holeOf, Mood, Orb, OrbFilm, Pile, Ring, signOf, Word } from ".";

/** One frame for every part of the kit, each a complete small film shown at one moment. Copy the entry you need.
 *  cd studio && SCALE=0.4 node stills.mjs src/v4/kits/soft-orb/gallery.tsx SoftOrbGallery /tmp/g 0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23 */
const base = { id: "gallery", frames: 200, rest_from: 100, face: "redhat", grounds: [["night", 0]] as [string, number][], bed: [], sounds: [] };
const night: GroundKey = { at: 0, color: "#15284A", type: "#FFF3D6" }, pale: GroundKey = { at: 0, color: "#F3E7CF", type: "#1B2A4A" };
const sun = (more: Partial<Orb> = {}): Orb => ({ name: "main", colors: ["#FFEFA6", "#FF8C42", "#CF2F55"], ash: "#5B5660", keys: [{ at: 0, x: 540, y: 900, r: 330 }], ...more });
const w = (say: string, more: Partial<Word> = {}): Word => ({ say, in: -20, out: 200, x: 540, y: 420, size: 170, ...more });
const mood = (m: Mood, at = 20): Item => ({ name: `mood: ${m}`, at, orbs: [sun({ keys: [{ at: 0, x: 540, y: 900, r: 330, mood: m }] })], words: [w(m)] });
const no = w("No", { size: 640, y: 860 }), stop = w("Done.", { size: 330, y: 760 }), so = signOf(base, stop), hole = holeOf(base, no, 1, 0.6);
type Item = { name: string; at: number; ground?: GroundKey[]; orbs: Orb[]; words?: Word[]; rings?: Ring[]; piles?: Pile[] };

export const ITEMS: Item[] = [
  mood("calm"), mood("listen"), mood("glad"), mood("hurried", 31), mood("strained", 33), mood("tired"), mood("out"), mood("asleep"),
  { name: "onOrb: two tones at the edge", at: 20, orbs: [sun({ keys: [{ at: 0, x: 820, y: 860, r: 420 }] })], words: [w("Morning", { y: 860, size: 230, onOrb: "#15284A" })] },
  { name: "behind: true", at: 20, orbs: [sun({ keys: [{ at: 0, x: 540, y: 1010, r: 300 }] })], words: [w("Later", { y: 760, size: 380, behind: true })] },
  { name: "as: lit", at: 20, orbs: [sun({ keys: [{ at: 0, x: 250, y: 900, r: 170, power: 1.2 }] })], words: [w("near and far", { as: "lit", y: 900, x: 700, size: 90 })] },
  { name: "rings", at: 88, orbs: [sun({ keys: [{ at: 0, x: 540, y: 860, r: 190 }] })], rings: [{ of: "main", at: 20, n: 3, every: 24, len: 90, reach: 900, width: 80 }] },
  { name: "ground how: ring", at: 32, ground: [night, { at: 20, color: "#FFC98F", type: "#15284A", how: "ring", of: "main", len: 34 }], orbs: [sun({ keys: [{ at: 0, x: 540, y: 860, r: 190 }] })], words: [w("Good morning", { size: 130 })] },
  { name: "pile, pressed flat", at: 60, orbs: [sun({ foot: true, keys: [{ at: 0, x: 540, y: 1200, r: 300, mood: "strained" }] })], piles: [{ on: "main", say: "one more", at: [10, 18, 26, 32, 38, 43, 48], size: 200, width: 760, press: 0.07 }] },
  { name: "group: one becomes three", at: 33, orbs: [-1, 0, 1].map((n) => sun({ name: `p${n}`, group: "drop", stick: 120, turn: n * 0.2, keys: [{ at: 0, x: 540, y: 900, r: 200 }, { at: 20, x: 540 + n * 330, r: 140, len: 30 }] })) },
  { name: "orbit, far side and near side", at: 60, orbs: [sun({ keys: [{ at: 0, x: 540, y: 900, r: 230 }] }), sun({ name: "a", colors: ["#FFFFFF", "#FFEFA6", "#FFC06A"], keys: [{ at: 0, r: 46 }], orbit: { of: "main", a: 400, b: 110, period: 120, start: 200, tilt: -14 } }), sun({ name: "b", colors: ["#FFFFFF", "#FFEFA6", "#FFC06A"], keys: [{ at: 0, r: 46 }], orbit: { of: "main", a: 400, b: 110, period: 120, start: 20, tilt: -14 } })] },
  { name: "round: set on a circle", at: 20, orbs: [sun({ keys: [{ at: 0, x: 540, y: 860, r: 260 }] })], words: [w("round and round", { size: 100, round: { of: "main", gap: 40, at: 0 } }), w("it goes", { size: 100, round: { of: "main", gap: 40, at: 180, under: true } })] },
  { name: "veil 0.5 from the left", at: 20, orbs: [sun({ keys: [{ at: 0, x: 540, y: 900, r: 330, veil: 0.5, veilDir: 200 }] })], words: [w("not now")] },
  { name: "edge 1: mist", at: 20, orbs: [sun({ keys: [{ at: 0, x: 540, y: 900, r: 330, edge: 0.9 }] })], words: [w("somewhere", { y: 900, onOrb: "#15284A" })] },
  { name: "signOf: it is the full stop", at: 20, orbs: [sun({ keys: [{ at: 0, x: so.x, y: so.y, r: so.r }] })], words: [{ ...stop, hide: [4] }] },
  { name: "holeOf: it sits in the o", at: 20, orbs: [sun({ keys: [{ at: 0, x: hole.x, y: hole.y, r: hole.r }] })], words: [no] },
  { name: "fill: it is the ground", at: 20, orbs: [sun({ keys: [{ at: 0, x: 540, y: 860, r: fill(540, 860) }] })], words: [w("Good\nmorning", { y: 800, size: 240, onOrb: "#4A1020" })] },
  { name: "how: out, half way", at: 8, orbs: [sun({ keys: [{ at: 0, x: 540, y: 1100, r: 260 }] })], words: [w("hello", { in: 2, how: "out", y: 560, size: 260 })] },
  { name: "on a pale ground, squash and lean", at: 20, ground: [pale], orbs: [sun({ keys: [{ at: 0, x: 540, y: 900, r: 330, squash: 0.4, lean: -12 }] })], words: [w("Hm.")] },
];
const Gallery: FC = () => {
  const i = ITEMS[useCurrentFrame()]!, film: Film = { ...base, ground: i.ground ?? [night], orbs: i.orbs, rings: i.rings, piles: i.piles, words: i.words ?? [] };
  return <OrbFilm f={i.at} film={film}><text x={540} y={1840} textAnchor="middle" fontSize={46} fontFamily="monospace" fill="#fff" stroke="#000" strokeWidth={8} paintOrder="stroke">{i.name}</text></OrbFilm>;
};
registerRoot(single("SoftOrbGallery", Gallery as never, ITEMS.length));
