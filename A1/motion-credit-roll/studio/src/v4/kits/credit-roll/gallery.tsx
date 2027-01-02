import { FC } from "react";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { CreditFilm } from ".";
import type { Film, Line, Roll } from "./film";

/** Every act and every kind of line once, side by side, 90 frames: the act begins at 20. Copy from here. */
const card = (line: Line, more: Partial<Roll> = {}, extra: Line[] = []): Roll[] => [{ id: "a", y: 900, lines: [{ id: "x", size: 150, ...line }, ...extra], keys: [{ at: 0, v: 0 }], ...more }];
const under: Line = { names: ["next line", "and the next", "and one more"], size: 110 };
export const EXAMPLES: [string, Roll[]][] = [
  ["strike + late under", card({ role: "Salt", name: "a spoonful", do: [{ act: "strike", at: 20 }, { act: "late", at: 30, text: "a pinch" }] }, {}, [under])],
  ["late instead", card({ role: "Driver", name: "the uncle", do: [{ act: "late", side: "instead", at: 20, text: "a taxi" }] })],
  ["late after", card({ text: "Nobody was late.", size: 100, do: [{ act: "late", side: "after", at: 20, text: "Almost." }] })],
  ["late over + strike", card({ role: "Cook", name: "the chef", inner: 190, do: [{ act: "strike", at: 20 }, { act: "late", side: "over", at: 30, text: "his mother" }] })],
  ["drop", card({ role: "The Cat", name: "is not in", do: [{ act: "drop", at: 20, part: "not " }] })],
  ["nod + tint", card({ role: "The Judge", name: "agrees", do: [{ act: "nod", at: [20, 42] }, { act: "tint", at: 42, color: "accent" }] })],
  ["empty + fill", card({ role: "Guest star", empty: 460, do: [{ act: "fill", at: 20, text: "the moon", from: "right" }] })],
  ["leave", card({ role: "The Ladder", name: "left early", do: [{ act: "leave", at: 20, x: 640, y: 1560, rot: 14 }] }, {}, [under])],
  ["aside", card({ role: "The Door", name: "steps aside", do: [{ act: "aside", at: 20, x: 84, align: "l", s: 0.55 }] })],
  ["swap", card({ role: "Boss", name: "the dog", set: "hinge", hinge: 420, do: [{ act: "swap", at: 20 }] })],
  ["grow", card({ text: "louder", do: [{ act: "grow", at: 20, s: 1.7 }] }, {}, [under])],
  ["show + hide", card({ text: "here", do: [{ act: "show", at: 20 }, { act: "hide", at: 60 }] })],
  ["stay", card({ id: "x", name: "I wait", do: [{ act: "stay", at: 0, y: 700, until: 62 }] }, { y: 900, keys: [{ at: 0, v: 14 }] }, [{ ...under, gap: 420 }])],
  ["gate", card({ name: "Closed", do: [{ act: "gate", at: 0, y: 700, until: 62 }] }, { keys: [{ at: 0, v: 16 }, { at: 44, v: 0, len: 0, give: 14 }] }, [{ crowd: ["guest", "another guest"], rows: 9, size: 90, widen: [400, 1500] }])],
  ["ground", card({ text: "day" }, { keys: [{ at: 0, v: 14 }] }, [{ ground: "#2B2A55", ink: "#F4E9D2", accent: "#F2B56B", gap: 260 }, { text: "night", size: 190, gap: 320 }])],
  ["hinge, cast", card({ cast: [["Sun", "herself"], ["Rain", "uncredited"], ["Wind", "stunts"]], set: "hinge", hinge: 420, size: 110 })],
];
const look: Film["look"] = { ground: "#EADFCB", ink: "#3A1F2B", accent: "#A4481F", face: "ibarra", fade: [150, 150], roleSize: 56 };
export const films: Film[] = EXAMPLES.map(([id, rolls]) => ({ id, frames: 90, look, rolls, rest_from: 60 }));
const Gallery: FC = () => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, background: "#fff" }}>{films.map((film, i) => (
    <div key={film.id} style={{ position: "absolute", left: (i % 8) * 270, top: Math.floor(i / 8) * 520, width: 262, height: 512, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1080, height: 1920, transform: "scale(0.2426)", transformOrigin: "0 0" }}><CreditFilm film={film} f={f} /></div>
      <div style={{ position: "absolute", left: 8, top: 474, font: "24px sans-serif" }}>{film.id}</div>
    </div>))}</div>;
};
registerRoot(() => <Composition id="CreditGallery" component={Gallery} durationInFrames={90} fps={30} width={2160} height={1040} />);
