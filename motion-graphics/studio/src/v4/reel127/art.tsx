import { registerRoot, useCurrentFrame } from "remotion";
import { block, type Ctx, INK, ink, mark, type Plate, Press, ring, slip, typed } from "../kits/raw";
import { single } from "../single";

// Everything that gets printed and then photographed on the desk. One frame is one page, not a moment in time.
// tools/desk_reel.py crops each page to `h` from the top; the rest of the canvas is unused.

const envelopeFace = (to: string[], stamp: boolean, seed: number) => ({
  paper: "#F1EDE2",
  plates: [
    { ink: INK.red, angle: 75, ...slip(`v${seed}`, 0, 5), draw: (c: Ctx) => {
      ink(c, 0.75); c.fillRect(880, 50, 140, 170);
      if (stamp) { c.save(); c.translate(430 + (seed % 3) * 60, 545); c.rotate(-0.16 + (seed % 5) * 0.07); ink(c, 0.95); c.lineWidth = 13; c.strokeRect(-330, -82, 660, 164); block(c, "RETURNED", -295, -52, 590, 104); c.restore(); }
    } },
    { ink: INK.black, ...slip(`k${seed}`, 0, 2), draw: (c: Ctx) => {
      to.forEach((l, i) => typed(c, l, stamp ? 330 : 90, (stamp ? 300 : 380) + i * (stamp ? 66 : 84), stamp ? 50 : 88, `${l}${seed}`));
      ink(c, 0.8);
      for (let i = 0; i < 4; i++) mark(c, [[690, 90 + i * 34], [760, 80 + i * 34], [850, 96 + i * 34], [960, 84 + i * 34]], 7, `pm${seed}${i}`);
      mark(c, ring(640, 140, 78, 76, `pr${seed}`), 7, `pr${seed}`);
    } },
  ] as Plate[],
});

const strip = (lines: [string, number][], color: string) => ({
  plates: [{ ink: color, angle: color === INK.blue ? 15 : 45, ...slip("st", 0, 2), draw: (c: Ctx) => { ink(c, 1); let y = 55; lines.forEach(([l, h]) => { block(c, l, 55, y, 970, h); y += h + 32; }); } }] as Plate[],
});

const PAGES: { plates: Plate[]; paper?: string }[] = [
  envelopeFace(["priya@", "kestrel"], true, 1),
  envelopeFace(["the hiring", "team"], true, 2),
  envelopeFace(["tom, sales", "(again)"], true, 3),
  envelopeFace(["willowrig.co"], false, 4),
  envelopeFace(["trywillowrig", ".com"], false, 5),
  envelopeFace(["getwillowrig", ".com"], false, 6),
  envelopeFace(["hqwillowrig", ".com"], false, 7),
  envelopeFace(["willowrig.io"], false, 8),
  envelopeFace(["willowrig", ".email"], false, 9),
  strip([["Mailinfra", 250]], INK.blue),
  strip([["SEPARATE", 200], ["DOMAINS", 200]], INK.black),
  strip([["WARMS", 230], ["EVERY INBOX", 170]], INK.red),
];

const Art: React.FC = () => {
  const f = useCurrentFrame();
  return <Press {...PAGES[f]!} sheet={f + 900} />;
};

registerRoot(single("DeskArt", Art as never, PAGES.length));
