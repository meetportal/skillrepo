import { AbsoluteFill } from "remotion";
import { Border, Film, Halves, Item, creep, fit, gapOf, handOver, hesitate, hop, knock, tip } from ".";

const look: Film["look"] = { a: { ground: "#F2D7A2", ink: "#1E2A5A", second: "#C8481F" }, b: { ground: "#3350C4", ink: "#FFF6E4", second: "#FFC857" }, sheet: { paper: "#FFFFFF", ink: "#1E2A5A" }, font: "madefor", wght: 800, track: -0.04 };
const page = (cap: string, border: Border, items: Item[], more: Partial<Film> = {}): Film => ({ id: "gallery", frames: 60, look, border, items: [...items, { side: "over", kind: "word", say: cap, x: 540, y: 1800, size: 76, tone: "#FFFFFF" }], rest_from: 0, bed: [], sounds: [], ...more });
const level: Border = { y: 785 };
/** One part to a page, seen at frame 20. Every item and border below can be copied into a film. */
export const PAGES: Film[] = [
  page("both, one difference", level, [{ side: "both", kind: "word", say: "tea", x: 0, y: 70, size: 380, b: { say: "ten" } }]),
  page("across", level, [{ side: "across", kind: "word", say: "both", x: 540, y: 890, size: 430 }]),
  page("across, two words", level, [{ side: "across", kind: "word", say: "hot", x: 540, y: 1075, size: 460, b: { say: "not" } }]),
  page("upright, angle 90", { angle: 90 }, [{ side: "both", kind: "word", say: "in", x: 0, y: 70, size: 300, b: { say: "out" } }]),
  page("slanting, angle 24", { angle: 24 }, [{ side: "both", kind: "word", say: "up", x: 0, y: 70, size: 300, b: { say: "down" } }]),
  page("border half way in", level, [{ side: "both", kind: "word", say: "hello", x: 0, y: 60, size: 300, in: { at: 17, from: "border" } }]),
  page("late: 8", level, [{ side: "both", kind: "disc", x: -300, y: 0, r: 110, keys: [{ at: 8, len: 20, x: 300 }], late: 8 }]),
  page("mirror", level, [{ side: "both", kind: "half", x: 0, y: 200, r: 200, face: "top", mirror: true, b: { face: "bottom" } }, { side: "both", kind: "word", say: "lake", x: 0, y: -110, size: 200, mirror: true }]),
  page("sheets on the border", level, [{ side: "both", kind: "sheet", say: "Yes.", size: 240, x: 0, y: 260, w: 720, h: 360, b: { y: -260 } }]),
  page("turned away: quiet", level, [{ side: "both", kind: "word", say: "shh", x: 0, y: 70, size: 300 }], { quiet: [{ at: 0, a: 0.7 }] }),
  page("handed over", level, [handOver({ kind: "disc", r: 150 }, { from: [300, 560], to: [760, 1040], at: 8, len: 20 })]),
  page("hesitate", { y: 785, keys: hesitate(4, { from: 785, to: 1400 }) }, [{ side: "a", kind: "word", say: "maybe", x: 0, y: 60, size: 280 }]),
  page("knock", { y: 785, keys: knock(17, { from: 785, px: -60 }) }, [{ side: "b", kind: "disc", x: 0, y: -80, r: 120 }]),
  page("tip", { y: 785, keys: tip(0, { by: 9 }) }, [{ side: "both", kind: "word", say: "hm", x: 0, y: 70, size: 260 }]),
  page("creep", { y: 785, keys: creep(0, { from: 785, to: 485, steps: 4, every: 10 }) }, [{ side: "b", kind: "word", say: "a little", x: 0, y: 40, size: 240 }]),
  page("covered by a push", { y: 785, keys: [{ at: 0, len: 10, y: 600 }] }, [{ side: "both", kind: "word", say: "mine", x: 0, y: 70, size: 320 }]),
  page("carried: carry 1", { y: 785, keys: [{ at: 0, len: 10, y: 600, carry: 1 }] }, [{ side: "both", kind: "word", say: "mine", x: 0, y: 70, size: 320 }]),
  page("words by beats", level, [{ side: "a", kind: "word", say: "one by one", x: 0, y: 40, size: fit("one by one", 860, 300, { font: "madefor", wght: 800, track: -0.04 }), beats: [2, 12, 30], in: { at: 2, from: "border" } }]),
  page("ring, box, second", level, [{ side: "both", kind: "ring", x: -230, y: 0, r: 150, line: 44 }, { side: "both", kind: "box", x: 230, y: 0, w: 300, h: 300, round: 40, tone: "second" }]),
  page("turns with the border", { angle: 24 }, [{ side: "both", kind: "word", say: "lean", x: 0, y: 70, size: 280, turns: true }]),
  page("gapOf: between letters", { angle: 90, x: gapOf("together", { font: "madefor", wght: 800, track: -0.04, size: fit("together", 900, 400, { font: "madefor", wght: 800, track: -0.04 }) }, 90, 2) }, [{ side: "across", kind: "word", say: "together", align: "l", x: 90, y: 840, size: fit("together", 900, 400, { font: "madefor", wght: 800, track: -0.04 }) }]),
  page("hop", { angle: 90 }, [{ side: "across", kind: "disc", x: 260, y: 1100, r: 110, keys: hop(8, { x: 820, top: 700, y: 1100, len: 24 }) }]),
  page("one word eats another", { angle: 90, x: 430 }, [{ side: "a", kind: "word", say: "maybe", x: 270, y: 60, size: 260 }, { side: "b", kind: "word", say: "never", x: -270, y: 60, size: 260 }]),
  page("lean: the contents stay", { y: 785, lean: -14 }, [{ side: "both", kind: "word", say: "level", x: 0, y: 70, size: 240 }]),
  page("sheet, align l, tag", level, [{ side: "both", kind: "sheet", say: "Hello.", align: "l", x: 0, y: 0, w: 900, h: 230, size: 180 }, { side: "both", kind: "sheet", say: "no", x: 300, y: 0, w: 170, h: 100, size: 64, tone: "ground", write: "ink" }]),
];
export const Gallery: React.FC = () => (
  <AbsoluteFill style={{ background: "#16181d" }}>{PAGES.map((p, i) => <div key={i} style={{ position: "absolute", left: 6 + (i % 5) * 214, top: 8 + Math.floor(i / 5) * 380, width: 1080, height: 1920, transform: "scale(0.195)", transformOrigin: "0 0", overflow: "hidden" }}><Halves film={p} f={20} /></div>)}</AbsoluteFill>
);
