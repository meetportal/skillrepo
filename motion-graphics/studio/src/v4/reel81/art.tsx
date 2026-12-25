import { registerRoot } from "remotion";
import { block, type Ctx, envelope, INK, ink, knock, mark, ring, typed } from "../kits/raw";
import { face, L, lines, type Page, pagesOf, plate, stampMark, strip, tick, W } from "../kits/raw-pages";
import { single } from "../single";

const { black, red } = INK;
const green = "#1E7B4F";

// An envelope that has seen every trick: heavy brows, tired eyes, a moustache.
const brute = (c: Ctx, cy: number) => {
  envelope(c, 540, cy, 900, 0, "boss", 0.8);
  for (const s of [-1, 1]) {
    const x = 540 + s * 170;
    c.beginPath(); c.ellipse(x, cy - 70, 98, 78, 0, 0, 7); knock(c);
    ink(c, 1); c.lineWidth = 9; c.stroke();
    c.beginPath(); c.arc(x + 22, cy - 48, 36, 0, 7); c.fill();
    c.beginPath(); c.ellipse(x, cy - 70, 98, 78, 0, Math.PI, 2 * Math.PI); ink(c, 0.62); c.fill();
    ink(c, 1);
    mark(c, [[x - s * 130, cy - 130], [x, cy - 182], [x + s * 130, cy - 205]], 52, `brow${s}`);
    c.beginPath(); c.moveTo(540, cy + 62); c.bezierCurveTo(540 + s * 90, cy + 20, 540 + s * 190, cy + 70, 540 + s * 290, cy + 40); c.bezierCurveTo(540 + s * 230, cy + 200, 540 + s * 70, cy + 190, 540, cy + 115); c.fill();
  }
};

const invoice = (stamped: boolean): Page => ({ plates: [
  plate(green, "i1", 5, (c) => { ink(c, 0.26); c.fillRect(L, 300, W, 90); c.fillRect(L, 610, W, 150); }),
  plate(black, "i2", 2, (c) => { lines(c, [["INVOICE", 200]], 55); typed(c, "Willowrig studio", 95, 365, 66, "iv0"); typed(c, "website design", 95, 480, 60, "iv1"); typed(c, "hosting", 95, 565, 60, "iv2"); typed(c, "please pay by Friday", 95, 705, 66, "iv3"); }),
  ...(stamped ? [plate(red, "i3", 2, (c) => stampMark(c, "SPAM", 560, 520, 790, 300, -7, "is"))] : []),
] });

const PAGES: Page[] = [
  { plates: [
    plate(red, "f1", 5, (c) => { ink(c, 0.5); c.beginPath(); c.arc(540, 1080, 420, 0, 7); c.fill(); }),
    plate(black, "f2", 3, (c) => { ink(c, 1); block(c, "MAIN HOON", L, 60, W, 170); block(c, "SPAM FILTER", L, 262, W, 300); brute(c, 1090); }),
  ] },
  { plates: [
    plate(red, "g1", 6, (c) => { lines(c, [["BHEJNE WALA", 300]], 285); mark(c, ring(480, 1040, 440, 210, "who"), 24, "who"); }),
    plate(green, "g2", 8, (c) => { ink(c, 0.28); c.fillRect(60, 760, 960, 700); }),
    plate(black, "g3", 2, (c) => { lines(c, [["PEHLE", 190, 560]]); typed(c, "from", 130, 985, 80, "fr"); typed(c, "sam@willowrig", 130, 1105, 88, "sa"); ink(c, 0.55); for (let i = 0; i < 3; i++) c.fillRect(130, 1290 + i * 56, 780 - i * 150, 20); }),
  ] },
  { plates: [
    plate(red, "n1", 6, (c) => lines(c, [["ITNE SAARE?", 260]], 645)),
    plate(black, "n2", 3, (c) => { lines(c, [["NAYA", 260], ["DOMAIN", 260]]); envelope(c, 540, 1230, 820, 3, "naya"); }),
  ] },
  face("willowrig.co", ["Priya,", "Kestrel"], "p1", red),
  face("willowrig.co", ["Tom,", "Sales"], "p2", red),
  face("willowrig.co", ["Anya,", "Support"], "p3", red),
  face("willowrig.co", ["Priya,", "Kestrel"], "q", red),
  face("willowrig.co", ["Priya,", "Kestrel"], "q", red, { text: "SPAM", color: red }),
  invoice(false),
  invoice(true),
  strip([["SORRY, BOSS", 230]], black),
  strip([["ALAG", 190], ["DOMAINS", 190]], green),
  strip([["AARAM SE", 190], ["WARM-UP", 190]], red),
  face("trywillowrig.com", ["Priya,", "Kestrel"], "d1", green),
  face("getwillowrig.com", ["Tom,", "Sales"], "d2", green),
  face("hqwillowrig.com", ["Anya,", "Support"], "d3", green),
  face("trywillowrig.com", ["Priya,", "Kestrel"], "r", green),
  face("trywillowrig.com", ["Priya,", "Kestrel"], "r", green, { text: "INBOX", color: green }),
  { plates: [
    plate(green, "s1", 2, (c) => { lines(c, [["Mailinfra", 270]]); ["a", "b"].forEach((k, i) => tick(c, 80, 820 + i * 310, 170, 34, k)); }),
    plate(black, "s3", 1, (c) => { ink(c, 1); block(c, "SAB SET KARTA HAI", L, 390, W, 190); block(c, "DOMAINS", 310, 800, 700, 210); block(c, "WARM-UP", 310, 1110, 700, 210); }),
  ] },
  { plates: [
    plate(red, "e1", 1, (c) => { ink(c, 0.6); c.beginPath(); c.arc(540, 1130, 330, 0, 7); c.fill(); }),
    plate(green, "e2", 1, (c) => { ink(c, 1); block(c, "mailinfra.co", L, 505, W, 220); }),
    plate(black, "e3", 1, (c) => { envelope(c, 540, 1140, 700, -5, "end"); lines(c, [["FREE MEIN", 200], ["START KARO", 185]], 60, 26); }),
  ] },
  strip([["PAISE TAB,", 200], ["JAB KAAM KARE", 200]], black),
];

registerRoot(single("FilterArt", pagesOf(PAGES, 1810) as never, PAGES.length));
