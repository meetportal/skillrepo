import { useCurrentFrame } from "remotion";
import { block, type Ctx, INK, ink, mark, type Plate, Press, ring, slip, streak, typed, wob } from "./raw";

// Page parts shared by the desk reels: strips, envelope faces, stamps, a barbell. One frame is one page (see tools/desk_reel.py).

export type Page = { plates: Plate[]; paper?: string };
export const L = 70;
export const W = 940;
const ANGLE: Record<string, number> = { [INK.black]: 45, [INK.red]: 75, [INK.blue]: 15 };

export const plate = (color: string, seed: string, amount: number, draw: (c: Ctx) => void, more: Partial<Plate> = {}): Plate => ({ ink: color, angle: ANGLE[color] ?? 15, ...slip(seed, 0, amount), draw, ...more });

/** Lines of block type, each [text, height], from the top of the page. */
export const lines = (c: Ctx, rows: [string, number, number?][], y = 60, gap = 30) => {
  ink(c, 1);
  for (const [text, h, w = W] of rows) {
    block(c, text, L, y, w, h);
    y += h + gap;
  }
  return y;
};

export const strip = (rows: [string, number][], color: string, paper?: string): Page => ({ paper, plates: [plate(color, `st${rows[0]![0]}`, 2, (c) => lines(c, rows, 52, 28))] });
export const stripHeight = (rows: [string, number][]) => rows.reduce((h, r) => h + r[1] + 28, 76);

/** A rubber stamp mark, frame and word, a little starved. */
export const stampMark = (c: Ctx, text: string, cx: number, cy: number, w: number, h: number, rot: number, seed: string) => {
  c.save();
  c.translate(cx, cy);
  c.rotate((rot * Math.PI) / 180);
  ink(c, 0.97);
  c.lineWidth = h * 0.075;
  c.strokeRect(-w / 2, -h / 2, w, h);
  block(c, text, -w / 2 + h * 0.17, -h / 2 + h * 0.18, w - h * 0.34, h * 0.64);
  streak(c, -w / 2, -h / 2, w, h, 0.22, seed);
  c.restore();
};

export const post = (c: Ctx, seed: string) => {
  ink(c, 0.8);
  for (let i = 0; i < 4; i++) mark(c, [[690, 90 + i * 34], [760, 80 + i * 34], [850, 96 + i * 34], [960, 84 + i * 34]], 7, `pm${seed}${i}`);
  mark(c, ring(640, 140, 78, 76, `pr${seed}`), 7, `pr${seed}`);
};

/** The front of an envelope: sender top left, address, postage, and what has been stamped on it. */
export const face = (from: string, to: string[], seed: string, tint: string, stamped?: { text: string; color: string; y?: number; w?: number; h?: number }): Page => ({
  paper: "#F1EDE2",
  plates: [
    plate(tint, `t${seed}`, 4, (c) => { ink(c, 0.75); c.fillRect(880, 50, 140, 170); }),
    plate(INK.black, `k${seed}`, 2, (c) => {
      typed(c, "from", 60, 100, 44, `f${seed}`);
      typed(c, from, 60, 172, Math.min(58, 480 / (from.length * 0.6)), `s${seed}`);
      to.forEach((l, i) => typed(c, l, 70, 400 + i * 88, 74, `${l}${seed}`));
      post(c, seed);
    }),
    ...(stamped ? [plate(stamped.color, `m${seed}`, 2, (c) => stampMark(c, stamped.text, 715, stamped.y ?? 455, stamped.w ?? 620, stamped.h ?? 262, -7, `x${seed}`))] : []),
  ],
});

const shade = (c: Ctx, y: number, h: number, a: number, b: number, d: number) => {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, `rgba(0,0,0,${a})`);
  g.addColorStop(0.35, `rgba(0,0,0,${b})`);
  g.addColorStop(1, `rgba(0,0,0,${d})`);
  return g;
};

/** Barbell lit from above. `sag` bends the bar down at both ends. */
export const barbell = (c: Ctx, cx: number, cy: number, w: number, size: number, sag = 0) => {
  c.save();
  c.translate(cx, cy);
  c.lineCap = "butt";
  ink(c, 0.92);
  c.lineWidth = size * 0.09;
  c.beginPath();
  c.moveTo(-w / 2, sag);
  c.quadraticCurveTo(0, -sag, w / 2, sag);
  c.stroke();
  for (const s of [-1, 1])
    [1, 0.86, 0.66].forEach((k, i) => {
      const h = size * k;
      const x = s * (w / 2 - size * 0.62 + i * size * 0.17);
      c.save();
      c.translate(x, sag * 0.55);
      c.rotate(s * sag * 0.0016);
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = "#000";
      c.beginPath();
      c.roundRect(-size * 0.085, -h / 2, size * 0.17, h, size * 0.04);
      c.fill();
      c.globalCompositeOperation = "source-over";
      c.fillStyle = shade(c, -h / 2, h, 0.35, 0.72, 1);
      c.fill();
      ink(c, 1);
      c.lineWidth = 5;
      c.stroke();
      c.restore();
    });
  c.restore();
};

export const LETTER = ["Hi Priya,", "", "saw you're hiring again.", "we get new people settled", "in their first week.", "", "worth a chat Thursday?", "", "Sam"];

/** A typed letter in a tinted box. */
export const letter = (c: Ctx, x: number, y: number, size: number, seed: string, text = LETTER) => text.forEach((l, i) => typed(c, l, x, y + i * size * 1.42, size, `${seed}${i}`));

export const tick = (c: Ctx, x: number, y: number, s: number, width: number, seed: string) => mark(c, [[x, y + s * 0.5], [x + s * 0.34, y + s * 0.9 + wob(seed, 6)], [x + s, y]], width, seed);

export const pagesOf = (pages: Page[], sheet: number): React.FC => () => {
  const f = useCurrentFrame();
  return <Press {...pages[f]!} sheet={f + sheet} />;
};
