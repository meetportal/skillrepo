import { FC } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { day, dotOf, Film, Light, Room, RoomKey, Word } from ".";

/** One frame for every part of the kit, each a complete small film shown at one moment. Copy the entry you need.
 *  cd studio && SCALE=0.4 node stills.mjs src/v4/kits/soft-light/gallery.tsx SoftLightGallery /tmp/g 0,1,2,3,4,5,6,7,8,9,10,11 */
const base = { id: "gallery", frames: 200, rest_from: 100, face: "newsreader", grounds: [["wall", 0]] as [string, number][], bed: [], sounds: [] };
const night: RoomKey = { at: 0, wall: "#4A3B45", face: "#FFF1DC", dark: "#33405F", ambient: 0.05, eye: 1.9 };
const paper: RoomKey = { at: 0, wall: "#D8CDB8", ink: "#33302E", face: "#FFFBF2", dark: "#8089A0", ambient: 0.14, eye: 1.25 };
const on = [{ at: 0, to: 1, how: "cut" as const }];
type Item = { name: string; at: number; room: RoomKey[]; lights: Light[]; words: Word[] };
const w = (say: string, more: Partial<Word> = {}): Word => ({ say, in: 0, out: 200, x: 540, y: 860, size: 190, lift: 26, ...more });
const thin = w("Aprıl", { size: 300, y: 820 }), dot = dotOf({ face: "newsreader" }, thin, 3), noon = day(0.42), eve = day(0.7);

export const ITEMS: Item[] = [
  { name: "disc on a cord, swinging", at: 20, room: [night], words: [w("Tonight")], lights: [{ name: "lamp", kind: "disc", cord: true, keys: [{ at: 0, x: 540, y: 520, z: 420, r: 44 }], power: on, swing: { at: 0, dx: 150, period: 80, half: 90 } }] },
  { name: "disc as the dot of an i", at: 60, room: [night], words: [thin], lights: [{ name: "dot", kind: "disc", cord: true, keys: [{ at: 0, x: dot.x, y: dot.y, r: dot.r * 1.3, z: 420 }], power: on }] },
  { name: "eclipse: cover", at: 40, room: [night], words: [w("Not yet", { y: 1130, size: 150 })], lights: [{ name: "moon", kind: "disc", keys: [{ at: 0, x: 540, y: 660, r: 170, z: 560, k: 5200, cover: -2.2 }, { at: 0, cover: 0.42, len: 40, curve: "even" }], power: on }] },
  { name: "cone", at: 0, room: [night], words: [w("Reserved", { y: 980 })], lights: [{ name: "spot", kind: "cone", keys: [{ at: 0, x: 540, y: 120, z: 230, r: 30, aim: 90, spread: 64, soft: 9, k: 3000 }], power: on }] },
  { name: "window, dir under 90", at: 0, room: [paper], words: [w("Morning", { as: "ink", size: 210, y: 900 })], lights: [{ name: "sun", kind: "window", cols: 2, rows: 3, bar: 26, keys: [{ at: 0, x: 560, y: 860, w: 780, h: 900, dir: 24, soft: 8, far: 54, k: 4200 }], power: on }] },
  { name: "window with slats", at: 0, room: [paper], words: [w("Later", { as: "ink", size: 260 })], lights: [{ name: "sun", kind: "window", slats: 15, keys: [{ at: 0, x: 540, y: 860, w: 800, h: 980, dir: 150, soft: 7, far: 40, tilt: 0.55, k: 3300 }], power: on }] },
  { name: "shade: a word on the glass", at: 0, room: [paper], words: [w("Open", { as: "shade", by: "sun", size: 330, wght: 420 })], lights: [{ name: "sun", kind: "window", keys: [{ at: 0, x: 540, y: 860, w: 860, h: 760, dir: 14, soft: 8, far: 30, k: 4600 }], power: on }] },
  { name: "cast: light in the shape of a word", at: 0, room: [night], words: [w("Exit", { as: "cast", by: "beam", size: 380, wght: 500, focus: [{ at: 0, v: 5 }] })], lights: [{ name: "beam", kind: "cone", keys: [{ at: 0, x: 540, y: 200, z: 400, k: 3400 }], power: on }] },
  { name: "slit under a door", at: 0, room: [night], words: [w("Come in", { y: 900, size: 210, lift: 18 })], lights: [{ name: "door", kind: "slit", keys: [{ at: 0, x: 540, y: 700, w: 760, r: 10, z: 260, k: 3000 }], power: on }] },
  { name: "how: focus, letter by letter", at: 11, room: [night], words: [w("Look here", { how: "focus", step: 1.6 })], lights: [{ name: "lamp", kind: "disc", keys: [{ at: 0, x: 540, y: 500, z: 620, r: 60, k: 3600 }], power: on }] },
  { name: "day(0.42)", at: 0, room: [{ ...paper, ambient: noon.ambient, dark: noon.dark }], words: [w("Noon", { size: 280 })], lights: [{ name: "sun", kind: "window", cols: 2, rows: 2, keys: [{ at: 0, x: 540, y: 820, w: 760, h: 760, dir: noon.dir, k: noon.k, long: noon.long, soft: 8, far: 30 }], power: [{ at: 0, to: noon.power, how: "cut" }] }] },
  { name: "day(0.7)", at: 0, room: [{ ...paper, ambient: eve.ambient, dark: eve.dark }], words: [w("Evening", { size: 230 })], lights: [{ name: "sun", kind: "window", cols: 2, rows: 2, keys: [{ at: 0, x: 540, y: 860, w: 860, h: 700, dir: eve.dir, k: eve.k, long: eve.long, soft: 10, far: 70 }], power: [{ at: 0, to: eve.power, how: "cut" }] }] },
];

const Gallery: FC = () => {
  const i = ITEMS[useCurrentFrame()]!, film: Film = { ...base, room: i.room, lights: i.lights, words: i.words };
  return <Room f={i.at} film={film}><text x={540} y={1800} textAnchor="middle" fontSize={54} fontFamily="monospace" fill="#fff" stroke="#000" strokeWidth={8} paintOrder="stroke">{i.name}</text></Room>;
};
registerRoot(single("SoftLightGallery", Gallery as never, ITEMS.length));
