import type { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { type Act, type Film, Letters, Page, type Para, styleIn, type View } from ".";

/** One small film for every verb. The frame of the sheet runs through all of them; frame 70 shows each at work. */
const cell = (label: string, say: string, edits: Act[], more: { text?: Para[]; view?: View[] } = {}): [string, Film] => [label, {
  id: "gallery", frames: 200, rest_from: 100, look: { ground: "#E4E1D3", ink: "#26313A", pale: "#B2B1A4", font: "rethink", size: 150, wght: 520, noteSize: 78, lead: 1.2 },
  cast: { a: { name: "ana", color: "#A8431C", hand: "calm" }, b: { name: "ben", color: "#1F5E8C", hand: "calm", edge: "l" } },
  text: more.text ?? [{ id: "x", say }], edits, view: more.view ?? [{ at: 0, to: "all", zoom: 0.92 }],
}];
export const cells: [string, Film][] = [
  cell("type", "We are ", [{ at: 38, by: "a", type: "open again." }]),
  cell("type with < and |", "The ", [{ at: 20, by: "a", type: "kye<<ey| is here" }]),
  cell("erase", "Probably soon.", [{ at: 62, by: "a", erase: 5 }]),
  cell("select", "Ask me no more questions", [{ at: 48, by: "a", select: "no more questions" }]),
  cell("put over a selection", "See you soon.", [{ at: 30, by: "a", select: "soon" }, { at: 66, by: "a", put: "at home" }]),
  cell("cut", "Really good bread", [{ at: 68, by: "a", cut: "Really" }]),
  cell("drag", "late, never", [{ at: 58, by: "a", drag: "never", before: "late", len: 24 }]),
  cell("open", "", [{ at: 50, by: "b", open: "n", after: "x", type: "and one new" }], { text: [{ id: "x", say: "First" }, { id: "y", say: "Second" }] }),
  cell("split", "Before after", [{ at: 62, by: "b", split: "n", before: "after" }]),
  cell("strike", "Sold out today", [{ at: 60, by: "a", strike: "today" }]),
  cell("mark", "Only the bread is ours", [{ at: 56, by: "b", mark: "the bread" }]),
  cell("note, add", "On the house", [{ at: 36, by: "b", note: "Whose house?", on: "house" }]),
  cell("keep, blot", "I do not know what to do", [{ at: 44, keep: "I do|know", line: "x" }]),
  cell("pale, light", "Read this one first", [{ at: 1, pale: "#x", len: 1 }, { at: 50, light: "Read this one first", len: 34 }]),
  cell("tint", "Yours and mine", [{ at: 40, by: "a", tint: "Yours" }, { at: 40, by: "b", tint: "mine" }]),
  cell("two people", "Bread wine", [{ at: 40, by: "a", type: " and", after: "Bread" }, { at: 44, by: "b", type: " for all", line: "x" }]),
  cell("undo", "Keep it", [{ at: 20, by: "a", cut: "Keep" }, { at: 66, by: "a", undo: 1 }]),
  cell("send, put from", "Letter sent.", [{ at: 20, send: "sent." }, { at: 64, by: "a", put: "back.", from: "r", line: "x" }]),
  cell("meet", "", [{ at: 56, meet: "Tea", until: 110, len: 24 }], { text: [{ id: "x", say: "Tea" }, { id: "y", say: "Tea", align: "r", width: 700 }] }),
  cell("hide", "One word only", [{ at: 60, hide: "One word" }]),
  cell("camera on words", "Everything but the light is off", [], { view: [{ at: 0, to: "all" }, { at: 40, to: "light", zoom: 2.2 }] }),
];
export const LiveEditGallery: FC = () => {
  const f = useCurrentFrame(), W = 360, H = 274;
  return <AbsoluteFill style={{ backgroundColor: "#E4E1D3" }}><svg width={1080} height={1920}>
    {cells.map(([label, film], i) => <g key={label} transform={`translate(${(i % 3) * W} ${Math.floor(i / 3) * H})`}>
      <clipPath id={`c${i}`}><rect width={W} height={H} /></clipPath>
      <g clipPath={`url(#c${i})`}><g transform="translate(18 -130) scale(0.315)"><Page film={film} f={f} /></g></g>
      <rect width={W} height={50} fill="#E4E1D3" />
      <rect x={0.5} y={0.5} width={W - 1} height={H - 1} fill="none" stroke="#B2B1A4" />
      <Letters text={label} x={20} y={36} style={{ ...styleIn(film), size: 22, wght: 600 }} fill="#26313A" />
    </g>)}
  </svg></AbsoluteFill>;
};
