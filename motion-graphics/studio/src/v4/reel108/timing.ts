import words from "../../../public/vo/108-english-sports-broadcast/words.json";
import type { CaptionLine } from "../kits/golf-broadcast-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1245;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

const cut = (i: number) => beat(w(i) - 3);

export const HOOK = { cut: 0, lower: w(2) - 4, push: w(2), tag: w(6) };
export const READ = { cut: cut(8), lower: w(8) };
export const POSTURE = { cut: cut(11), lower: w(11), tri: w(12) };
export const DOMAIN = { cut: cut(13), ring: w(14), slab: w(18), back: w(19) - 14, hit: w(19) + 4 };
export const CROWD = { cut: cut(20), cover: w(21), deep: w(23) };
export const SPAM = { cut: cut(24), splash: w(28), slabOut: w(28) + 34 };
export const INVOICE = { cut: cut(29), plops: [w(30) + 6, w(32) + 4, w(34)] as const, lower: w(35) };
export const REPLAY = { at: w(40), aim: w(44) };
export const NEWDOMAIN = { cut: cut(46), ring: w(47), warm: w(48) - 2, practice: w(48) };
export const SLOWMO = { cut: cut(53), back: w(53), hit: w(56) + 20 };
export const ROLL = { cut: cut(57), drop: w(61), lip: w(61) - 4 };
export const REPLY = { cut: cut(62), card: w(62), msg: w(65) };
export const EQUIP = { cut: cut(66), lower: w(66), logo: w(68) };
export const OFFER = { cut: cut(69), plates: [w(69), w(72), w(73), w(75)] as const };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(2, 7, READ.cut),
  caption(13, 14, w(15) - 3),
  caption(15, 19, DOMAIN.slab - 1),
  caption(20, 23, SPAM.cut, CROWD.cut + 2),
  caption(24, 28, SPAM.splash - 1, SPAM.cut + 2),
  caption(29, 34, w(35) - 3, INVOICE.cut + 2),
  caption(35, 39, REPLAY.at - 10),
  caption(40, 45, NEWDOMAIN.cut, REPLAY.at + 8),
  caption(48, 52, SLOWMO.cut),
  caption(53, 56, ROLL.cut, SLOWMO.cut + 2),
  caption(57, 60, ROLL.drop - 2, ROLL.cut + 2),
  caption(62, 65, EQUIP.cut, REPLY.cut + 2),
];
