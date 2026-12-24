import words from "../../../public/vo/142-english-wrapped-stories/words.json";
import type { Wd } from "../kits/wrapped-stories-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1411;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const wEnd = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.end) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

const cut = (i: number) => beat(w(i) - 4);

export const wd = (i: number, extra: Partial<Wd> = {}): Wd => ({ text: words[i]!.text, at: w(i), ...extra });

export const COVER = { at: 0 };
export const SENT = { cut: cut(5), sent: w(6), lot: w(8) };
export const FROM = { cut: cut(9), ring: w(9), name: w(14), legend: [w(15), w(15) + 8] as const };
export const DEST = { cut: cut(16), flip: w(19) - 13, grow: w(19) - 6, spam: w(19) + 1 };
export const SPAM = { at: DEST.spam, rain: DEST.spam + 6 };
export const GUEST = { cut: cut(20), rows: [cut(20) - 24, cut(20) - 22, cut(20) - 20, cut(20) - 18, cut(20) - 16, cut(20) - 14, cut(20) - 12] as const, own: w(25), drop: w(25) - 8, stamp: w(27) + 8, ring: w(27) + 16, sticker: w(26) };
export const NOBODY = { cut: cut(28), roll: w(30) + 4, word: w(31), rollEnd: w(31) + 40 };
export const NEXT = { cut: cut(32), okay: w(32), next: w(33), sun: cut(32) + 2 };
export const SPLIT = { cut: cut(35), crack: w(37), legend: [w(41), w(42), w(43)] as const };
export const WARM = { cut: cut(44), days: w(45), limit: w(48), few: w(48) };
export const OFF = { cut: cut(53), chair: cut(53) - 12, sign: w(58) };
export const DEST2 = { cut: cut(60), flip: w(64) - 13, grow: w(64) - 6, inbox: w(64) + 1 };
export const INBOX = { at: DEST2.inbox, land: DEST2.inbox + 6 };
export const REPLY = { cut: cut(65), others: [cut(65) + 10, cut(65) + 16] as const, daniel: w(68), confetti: w(68) + 6, bubble: w(70) - 6 };
export const BRAND = { cut: cut(72), panel: cut(72) - 12, rows: [cut(72) - 14, cut(72) - 10, cut(72) - 6, w(76), w(76) + 8] as const };
export const SHARE = { cut: cut(77), start: w(77), url: w(80), pay: w(81), button: w(84) + 10, press: w(84) + 34 };

export type SlideId = "cover" | "sent" | "from" | "dest" | "spam" | "guest" | "nobody" | "next" | "split" | "warm" | "off" | "dest2" | "inbox" | "reply" | "brand" | "share";

export const SLIDES: { id: SlideId; at: number; deck: 0 | 1; seg: number }[] = [
  { id: "cover", at: COVER.at, deck: 0, seg: 0 },
  { id: "sent", at: SENT.cut, deck: 0, seg: 1 },
  { id: "from", at: FROM.cut, deck: 0, seg: 2 },
  { id: "dest", at: DEST.cut, deck: 0, seg: 3 },
  { id: "spam", at: SPAM.at, deck: 0, seg: 3 },
  { id: "guest", at: GUEST.cut, deck: 0, seg: 4 },
  { id: "nobody", at: NOBODY.cut, deck: 0, seg: 5 },
  { id: "next", at: NEXT.cut, deck: 1, seg: 0 },
  { id: "split", at: SPLIT.cut, deck: 1, seg: 1 },
  { id: "warm", at: WARM.cut, deck: 1, seg: 2 },
  { id: "off", at: OFF.cut, deck: 1, seg: 3 },
  { id: "dest2", at: DEST2.cut, deck: 1, seg: 4 },
  { id: "inbox", at: INBOX.at, deck: 1, seg: 4 },
  { id: "reply", at: REPLY.cut, deck: 1, seg: 5 },
  { id: "brand", at: BRAND.cut, deck: 1, seg: 6 },
  { id: "share", at: SHARE.cut, deck: 1, seg: 7 },
];

export const DECK_SEGS = [6, 8] as const;

export const TAPS = [SENT.cut, FROM.cut, DEST.cut, GUEST.cut, NOBODY.cut, NEXT.cut, SPLIT.cut, WARM.cut, OFF.cut, DEST2.cut, REPLY.cut, BRAND.cut, SHARE.cut];
