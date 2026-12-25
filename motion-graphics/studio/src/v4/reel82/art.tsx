import { registerRoot } from "remotion";
import { block, envelope, INK, ink, mark, typed } from "../kits/raw";
import { barbell, L, lines, type Page, pagesOf, plate, strip, W } from "../kits/raw-pages";
import { single } from "../single";

const { black, blue } = INK;
const orange = "#E8641B";
const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

const PAGES: Page[] = [
  { plates: [
    plate(orange, "g1", 9, (c) => { lines(c, [["SABSE BHAARI?", 230]], 1240); ink(c, 0.45); c.beginPath(); c.arc(540, 880, 330, 0, 7); c.fill(); }),
    plate(black, "g2", 3, (c) => { lines(c, [["GYM KA", 210, 620], ["PEHLA DIN", 240]]); barbell(c, 540, 880, 1060, 560, 34); }),
  ] },
  { plates: [
    plate(orange, "n1", 11, (c) => { ink(c, 1); block(c, "NA.", 120, 800, 840, 620); }),
    plate(black, "n2", 3, (c) => { ink(c, 1); block(c, "NAHI", L, 70, W, 660); }),
  ] },
  // 2 the new inbox under a whole list
  { plates: [
    plate(orange, "i1", 9, (c) => { ink(c, 0.5); c.fillRect(-20, 1290, 1120, 260); lines(c, [["POORI LIST?", 240]], 330); }),
    plate(black, "i2", 3, (c) => {
      lines(c, [["NAYA INBOX", 230]]);
      for (let i = 0; i < 9; i++) envelope(c, 300 + (i % 3) * 240 + (i > 5 ? 20 : 0), 985 - Math.floor(i / 3) * 105, 300, [-6, 4, 9, -3, 7, -8, 5, -4, 3][i]!, `pl${i}`);
      barbell(c, 540, 1130, 1040, 330, 42);
      envelope(c, 540, 1330, 430, -3, "tiny");
    }),
  ] },
  { plates: [
    plate(orange, "s1", 10, (c) => { ink(c, 1); block(c, "SPAM", L - 15, 420, W + 30, 620); }),
    plate(black, "s2", 4, (c) => { lines(c, [["SEEDHA", 290]]); envelope(c, 560, 1400, 860, 9, "sp"); }),
  ] },
  strip([["WARM-UP", 250]], orange),
  { plates: [plate(blue, "a1", 2, (c) => { ink(c, 1); block(c, "THODA AAJ", 60, 60, 960, 260); }), plate(black, "a2", 1, (c) => envelope(c, 540, 590, 400, -4, "aaj"))] },
  { plates: [plate(blue, "k1", 2, (c) => { ink(c, 1); block(c, "THODA ZYADA KAL", 60, 60, 960, 240); }), plate(black, "k2", 1, (c) => [[250, 560, -5], [540, 610, 3], [830, 555, 6]].forEach(([x, y, r], i) => envelope(c, x!, y!, 370, r!, `kal${i}`)))] },
  // 7 the calendar the pen works on: every box a little fuller than the one before
  { plates: [
    plate(blue, "c1", 2, (c) => { lines(c, [["ROZ EK TICK", 230]]); }),
    plate(orange, "c2", 2, (c) => { for (let i = 0; i < 21; i++) { const h = 12 + i * 9.5; ink(c, 0.5); c.fillRect(66 + (i % 7) * 136, 735 + Math.floor(i / 7) * 270 - h, 132, h); } }),
    plate(black, "c3", 1, (c) => {
      ink(c, 1);
      DAYS.forEach((d, i) => typed(c, d, 104 + i * 136, 430, 84, `d${i}`));
      for (let i = 0; i <= 7; i++) mark(c, [[64 + i * 136, 468], [66 + i * 136, 900], [64 + i * 136, 1278]], 8, `v${i}`);
      for (let i = 0; i <= 3; i++) mark(c, [[60, 468 + i * 270], [540, 466 + i * 270], [1020, 468 + i * 270]], 8, `h${i}`);
      block(c, "THODA THODA", L, 1335, W, 130);
    }),
  ] },
  // 8 the same layout as page 3, and this time it ends well
  { plates: [
    plate(blue, "x1", 1, (c) => { ink(c, 1); block(c, "INBOX", L - 15, 420, W + 30, 620); }),
    plate(orange, "x3", 1, (c) => { ink(c, 0.55); c.beginPath(); c.arc(560, 1290, 200, 0, 7); c.fill(); }),
    plate(black, "x2", 1, (c) => { lines(c, [["SEEDHA", 290]]); envelope(c, 560, 1350, 700, -4, "ok"); }),
  ] },
  { plates: [
    plate(blue, "m1", 1, (c) => lines(c, [["Mailinfra", 270]])),
    plate(orange, "m2", 1, (c) => { ink(c, 1); for (let i = 0; i < 7; i++) c.fillRect(84 + i * 134, 1450 - (60 + i * 78), 108, 60 + i * 78); }),
    plate(black, "m3", 1, (c) => { ink(c, 1); block(c, "WARM-UP", L, 390, W, 230); block(c, "KHUD CHALATA HAI", L, 650, W, 170); }),
  ] },
  { plates: [
    plate(orange, "e1", 1, (c) => { ink(c, 0.6); c.beginPath(); c.arc(540, 1130, 330, 0, 7); c.fill(); }),
    plate(blue, "e2", 1, (c) => { ink(c, 1); block(c, "mailinfra.co", L, 505, W, 220); }),
    plate(black, "e3", 1, (c) => { envelope(c, 540, 1140, 700, -5, "end"); lines(c, [["FREE MEIN", 200], ["START KARO", 185]], 60, 26); }),
  ] },
  strip([["PAISE TAB,", 200], ["JAB KAAM KARE", 200]], black),
];

registerRoot(single("GymArt", pagesOf(PAGES, 2820) as never, PAGES.length));
