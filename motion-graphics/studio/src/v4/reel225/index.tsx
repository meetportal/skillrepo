import { useCurrentFrame } from "remotion";
import { block, type Ctx, type Drag, envelope, fire, HOLD, INK, ink, knock, mark, type Plate, pose, Press, ring, rnd, slip, streak, typed, wob } from "../kits/raw";
import { END_AT, S_BOUNCE, S_LIMIT, S_OFFER, S_ONE, S_OPENS, S_REPLIES, S_SPREAD, S_WARM, t } from "./timing";

type Sheet = { plates: Plate[]; paper?: string; drag?: Drag };
/** p counts drawings since the cut; on(i) is true once word i is spoken; since(i) counts drawings after it. */
type Beat = { p: number; on: (i: number) => boolean; since: (i: number) => number };

const L = 70;
const W = 940;

// A sheet pulled off the glass while the lamp is still moving, for the first drawings after some cuts.
const pull = (p: number, len: number, seed: string, amount = 260): Drag | undefined => {
  if (p >= len) return undefined;
  const k = 1 - p / len;
  const from = 500 + rnd(`${seed}f`) * 700;
  return (y) => {
    const u = Math.max(0, (y - from) / 420);
    return [y < from ? y : from + (y - from) * (1 - 0.8 * k * Math.min(1, u)), k * amount * Math.sin(Math.min(2.2, u) * 1.4) + (y > from ? wob(`${seed}${y >> 3}`, 5 * k) : 0)];
  };
};

const hook = ({ p, on, since }: Beat): Sheet => ({
  plates: [
    { ink: INK.blue, angle: 15, ...slip("h1", p, 13), draw: (c) => { ink(c, 0.3); c.save(); c.translate(560, 1330); c.rotate(-0.12); c.fillRect(-505, -310, 1010, 625); c.restore(); } },
    {
      ink: INK.red, angle: 75, cell: 13, ...slip("h2", p, 12),
      draw: (c) => {
        fire(c, p, on(3) ? Math.max(1160, 1340 - since(3) * 30) : 1500 - p * 14);
        if (on(3)) { ink(c, 1); block(c, "BURNING?", L - 12, 700, W + 24, 330); }
      },
    },
    {
      ink: INK.black, ...slip("h3", 0, 3),
      draw: (c) => {
        envelope(c, 540, 1310, 1000, -7, "hook");
        ink(c, 1);
        block(c, "IS YOUR", L, 290, 420, 118);
        block(c, "DOMAIN", L, 432, W, 250);
      },
    },
  ],
});

const replies = ({ p, on }: Beat): Sheet => {
  const rows = Math.min(7, 2 + Math.floor(p / 1.4));
  const load = [1, 0.8, 0.52, 0.3, 0.2, 0.14, 0.1];
  return {
    plates: [
      { ink: INK.red, angle: 75, ...slip("r2", p, 9), draw: (c) => { if (on(5)) { ink(c, 1); block(c, on(6) ? "DRY UP" : "DRY", L, 985, on(6) ? W : 520, 300); } } },
      {
        ink: INK.black, cell: 14, ...slip("r1", p, 4),
        draw: (c) => {
          for (let i = 0; i < rows; i++) {
            const y = 180 + i * 262;
            ink(c, load[i]!);
            block(c, "REPLIES", 40 + wob(`rx${i}`, 22), y, 1000, 236);
            streak(c, 0, y, 1080, 236, Math.min(0.9, i * 0.3), `rs${i}`);
          }
        },
      },
    ],
  };
};

const opens = ({ p, on, since }: Beat): Sheet => {
  const gone = on(8) ? since(8) : 0;
  return {
    paper: "#DDD8CB",
    drag: gone ? (y) => [y + Math.sin(y / 97) * gone * 5, y > 1030 ? wob(`g${y >> 4}`, gone * 2.5) : wob(`g${y >> 4}`, gone * gone * 1.6) + Math.sin(y / 210) * gone * 16] : undefined,
    plates: [
      { ink: INK.blue, angle: 15, ...slip("o1", p, 8), draw: (c) => { if (on(8)) { ink(c, 1); block(c, "VANISH", 95, 1080, 890, 215); } } },
      { ink: INK.black, cell: 16, load: 1 - gone * 0.1, ...slip("o2", p, 5), draw: (c) => { ink(c, Math.max(0.05, 1 - gone * 0.085)); block(c, "OPENS", 30, 270, 1020, 770); if (gone) streak(c, 0, 250, 1080, 820, Math.min(1, gone * 0.12), "os"); for (let i = 0; i < 2; i++) { ink(c, 0.2 - i * 0.08); block(c, "OPENS", 30, 1370 + i * 300, 1020, 250); } } },
    ],
  };
};

const PILE = Array.from({ length: 13 }, (_, i) => ({ x: 200 + rnd(`px${i}`) * 680, y: 1690 - Math.floor(i / 2) * 118 + wob(`py${i}`, 40), r: wob(`pr${i}`, 24), w: 540 + rnd(`pw${i}`) * 110 }));
const bounces = ({ p, on }: Beat): Sheet => {
  const n = Math.min(PILE.length, 2 + Math.floor(p * 0.85));
  const falling = p * 0.85 - Math.floor(p * 0.85) < 0.5 && n < PILE.length;
  const stamp = (c: Ctx, e: (typeof PILE)[number], i: number) => {
    c.save();
    c.translate(e.x + wob(`sx${i}`, 60), e.y + 10);
    c.rotate(((e.r + wob(`sr${i}`, 16)) * Math.PI) / 180);
    ink(c, 0.75 + rnd(`sa${i}`) * 0.25);
    c.lineWidth = 9;
    c.strokeRect(-200, -52, 400, 104);
    block(c, "RETURNED", -178, -32, 356, 64);
    streak(c, -210, -60, 420, 120, 0.5 * rnd(`sk${i}`), `ss${i}`);
    c.restore();
  };
  return {
    plates: [
      { ink: INK.red, angle: 75, ...slip("b1", p, 9), draw: (c) => { PILE.slice(0, n - (falling ? 1 : 0)).forEach((e, i) => { if (i % 3 !== 1) stamp(c, e, i); }); if (on(10)) { ink(c, 1); block(c, on(11) ? "PILE UP" : "PILE", L, 500, on(11) ? W : 520, 215); } } },
      { ink: INK.black, ...slip("b2", p, 3), draw: (c) => { PILE.slice(0, n).forEach((e, i) => envelope(c, e.x, falling && i === n - 1 ? e.y - 260 : e.y, e.w, e.r + (falling && i === n - 1 ? 14 : 0), `p${i}`)); ink(c, 1); block(c, "BOUNCES", L, 282, W, 190); } },
    ],
  };
};

const LETTER = ["Hi Priya,", "", "saw you're hiring again.", "we get new people settled", "in their first week.", "", "worth a chat Thursday?", "", "Sam"];
const offer = ({ p, on, since }: Beat): Sheet => ({
  drag: pull(p, 2, "offer", -240),
  plates: [
    { ink: INK.blue, angle: 15, ...slip("f1", p, 10), draw: (c) => { ink(c, 0.22); c.save(); c.translate(560, 1290); c.rotate(0.045); c.fillRect(-440, -500, 890, 1230); c.restore(); if (on(16)) { ink(c, 1); mark(c, ring(560, 1130, 462, 350, "ofr"), 17, "ofr", since(16) / 5); } } },
    { ink: INK.red, angle: 75, ...slip("f2", p, 9), draw: (c) => { if (on(14)) { ink(c, 1); block(c, "NOT", 480, 262, 530, 270); } } },
    {
      ink: INK.black, ...slip("f3", p, 3),
      draw: (c) => {
        c.save();
        c.translate(570, 1290);
        c.rotate(0.045);
        const g = c.createLinearGradient(-440, -500, 440, 700);
        g.addColorStop(0, "rgba(0,0,0,0.02)");
        g.addColorStop(1, "rgba(0,0,0,0.3)");
        c.fillStyle = g;
        c.fillRect(-440, -500, 880, 1220);
        ink(c, 0.75);
        c.lineWidth = 4;
        c.strokeRect(-440, -500, 880, 1220);
        LETTER.forEach((l, i) => typed(c, l, -385, -365 + i * 78, 53, `lt${i}`));
        c.restore();
        ink(c, 1);
        block(c, "IT IS", L, 262, 370, 270);
        if (on(15)) block(c, on(16) ? "YOUR OFFER" : "YOUR", L, 556, on(16) ? W : 380, 175);
      },
    },
  ],
});

const one = ({ p, on, since }: Beat): Sheet => {
  const n = on(21) ? Math.min(16, 1 + since(21)) : 1;
  return {
    plates: [
      { ink: INK.red, angle: 75, ...slip("n1", p, 13), draw: (c) => { ink(c, 1); block(c, on(19) ? "ONE" : "IT IS", L, 262, on(19) ? 400 : W, 330); if (on(20)) block(c, "DOMAIN", 500, 262, 510, 330); } },
      { ink: INK.blue, angle: 15, ...slip("n2", p, 14), draw: (c) => { for (let i = 0; i < n; i += 2) envelope(c, 540 + wob(`nx${i}`, i * 11), 1190 + wob(`ny${i}`, i * 15), 860, wob(`nr${i}`, i * 1.8), `n${i}`, 0.9); } },
      {
        ink: INK.black, ...slip("n3", p, 4),
        draw: (c) => {
          for (let i = 0; i < n; i++) {
            c.save();
            // no knock between passes: every send prints on top of the last until the sheet is mud
            c.translate(540 + wob(`mx${i}`, i * 12), 1190 + wob(`my${i}`, i * 16));
            c.rotate(wob(`mr${i}`, i * 0.03));
            ink(c, 0.9);
            c.lineWidth = 6;
            c.strokeRect(-430, -266, 860, 532);
            c.beginPath();
            c.moveTo(-430, -266);
            c.lineTo(0, 60);
            c.lineTo(430, -266);
            c.stroke();
            ink(c, 0.05);
            c.fillRect(-430, -266, 860, 532);
            c.restore();
          }
          ink(c, 1);
          if (on(21)) block(c, "DOING", L, 625, 300, 100);
          if (on(22)) block(c, on(24) ? "ALL THE WORK" : "ALL THE", 395, 625, on(24) ? 615 : 340, 100);
        },
      },
    ],
  };
};

const CARDS = [
  { x: 292, y: 660, r: -2.2, a: INK.blue, d: "trywillowrig.com" },
  { x: 795, y: 690, r: 1.6, a: INK.red, d: "getwillowrig.com" },
  { x: 285, y: 1062, r: 1.1, a: INK.red, d: "willowrig.co" },
  { x: 790, y: 1096, r: -1.4, a: INK.blue, d: "hqwillowrig.com" },
  { x: 296, y: 1468, r: -1, a: INK.blue, d: "willowrig.io" },
  { x: 792, y: 1500, r: 2, a: INK.red, d: "willowrig.email" },
];
const spread = ({ p, on, since }: Beat): Sheet => {
  const n = on(27) ? Math.min(6, 2 + Math.floor(since(27) / 2)) : 1;
  const flat = (color: string) => (c: Ctx) =>
    CARDS.slice(0, n).forEach((k) => {
      if (k.a !== color) return;
      c.save();
      c.translate(k.x, k.y);
      c.rotate((k.r * Math.PI) / 180);
      ink(c, 0.62);
      c.fillRect(-235, -180, 470, 360);
      c.beginPath();
      c.rect(-222, 98, 444, 68);
      knock(c);
      c.restore();
    });
  return {
    plates: [
      { ink: INK.red, angle: 75, ...slip("s1", p, 4), draw: flat(INK.red) },
      { ink: INK.blue, angle: 15, ...slip("s2", p, 4), draw: (c) => { flat(INK.blue)(c); ink(c, 1); if (!on(30)) block(c, "Mailinfra", L, 262, W, 200); } },
      {
        ink: INK.black, ...slip("s3", p, 2),
        draw: (c) => {
          CARDS.slice(0, n).forEach((k, i) => {
            envelope(c, k.x, k.y - 48, 380, k.r, `c${i}`);
            c.save();
            c.translate(k.x, k.y);
            c.rotate((k.r * Math.PI) / 180);
            typed(c, k.d, -(k.d.length * 0.3 * 44), 146, 44, k.d);
            c.restore();
          });
          ink(c, 1);
          if (on(30)) block(c, "SEPARATE", L, 210, W, 118);
          if (on(31)) block(c, "DOMAINS", L, 344, W, 118);
        },
      },
    ],
  };
};

const warm = ({ p, on }: Beat): Sheet => ({
  plates: [
    {
      ink: INK.red, angle: 75, cell: 17, ...slip("w1", p, 4),
      draw: (c) => {
        const y = 1330 - Math.min(1, p / 11) * 420;
        const g = c.createRadialGradient(540, y, 120, 540, y, 860);
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(0.36, "rgba(0,0,0,0.88)");
        g.addColorStop(0.4, "rgba(0,0,0,0.5)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 1080, 1920);
      },
    },
    { ink: INK.blue, angle: 15, ...slip("w2", p, 4), draw: (c) => { ink(c, 0.5); c.fillRect(-20, 1420, 1120, 520); } },
    {
      ink: INK.black, ...slip("w3", p, 2),
      draw: (c) => {
        [[210, 1450, -5], [870, 1470, 6], [540, 1530, 1]].forEach(([x, y, r], i) => envelope(c, x!, y!, 560, r!, `w${i}`));
        ink(c, 1);
        block(c, "WARMS", L, 262, W, 300);
        if (on(33)) block(c, on(34) ? "EVERY INBOX" : "EVERY", L, 588, on(34) ? W : 420, 130);
      },
    },
  ],
});

const limit = ({ p, on, since }: Beat): Sheet => {
  const drawn = p * 0.5;
  return {
    plates: [
      { ink: INK.blue, angle: 15, ...slip("l1", p, 3), draw: (c) => { ink(c, 1); block(c, "SAFE", L, 262, W, 330); if (on(38)) block(c, "LIMITS", L, 1045, W, 260); } },
      { ink: INK.red, angle: 75, ...slip("l2", p, 3), draw: (c) => { ink(c, 1); if (on(38)) mark(c, [[60, 960], [420, 940], [700, 964], [1025, 938]], 20, "lim", since(38) / 3); } },
      { ink: INK.black, ...slip("l3", p, 2), draw: (c) => { ink(c, 1); envelope(c, 560, 1680, 900, 4, "lim"); ink(c, 1); for (let i = 0; i < 4; i++) mark(c, [[230 + i * 165 + wob(`t${i}`, 14), 640 + wob(`u${i}`, 16)], [222 + i * 165, 770], [214 + i * 165 + wob(`v${i}`, 16), 900 + wob(`z${i}`, 14)]], 38, `tal${i}`, drawn - i * 0.9); } },
    ],
  };
};

const end = ({ p }: Beat): Sheet => {
  const amt = Math.max(1, 9 - p * 1.6);
  return {
    plates: [
      { ink: INK.red, angle: 75, ...slip("e1", p, amt), draw: (c) => { ink(c, 0.6); c.beginPath(); c.arc(560, 1130, 400, 0, 7); c.fill(); ink(c, 1); mark(c, [[90, 610], [380, 588], [650, 606], [1000, 574]], 24, "und", (p - 6) / 5); } },
      { ink: INK.blue, angle: 15, ...slip("e2", p, amt), draw: (c) => { ink(c, 1); block(c, "mailinfra.co", L, 290, W, 250); } },
      { ink: INK.black, ...slip("e3", p, 1), draw: (c) => envelope(c, 540, 1150, 820, -5 + Math.max(0, 3 - p) * 2, "end") },
    ],
  };
};

const SHEETS: [number, (b: Beat) => Sheet][] = [
  [0, hook],
  [S_REPLIES, replies],
  [S_OPENS, opens],
  [S_BOUNCE, bounces],
  [S_OFFER, offer],
  [S_ONE, one],
  [S_SPREAD, spread],
  [S_WARM, warm],
  [S_LIMIT, limit],
  [END_AT, end],
];

export const RawPrint: React.FC = () => {
  const f = useCurrentFrame();
  const [start, make] = [...SHEETS].reverse().find(([at]) => f >= at)!;
  const p = pose(f, start);
  const held = start + p * HOLD;
  const sheet = make({ p, on: (i) => held >= t(i) - 2, since: (i) => Math.max(0, Math.floor((held - t(i) + 2) / HOLD)) });
  return <Press {...sheet} sheet={start + p} />;
};
