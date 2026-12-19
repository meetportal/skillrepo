import words from "../../../public/vo/01-hinglish-spam-folder/words.json";
import { FPS } from "../../lib/brand";
import { type Word, wordAt } from "../../lib/words";

export const W = words as Word[];
export const VO_AT = 6;
export const t = (i: number) => Math.round(wordAt(W, i).start * FPS) + VO_AT;
export const voEnd = Math.round(wordAt(W, W.length - 1).end * FPS) + VO_AT;

export const S = {
  hook: [0, t(6)],
  spam: [t(6), t(12)],
  setup: [t(12), t(20)],
  gate: [t(20), t(26)],
  brand: [t(26), t(38)],
  burn: [t(38), t(43)],
  scale: [t(43), t(46) + 6],
} as const;

export const END_AT = t(46) + 6;
export const END_LEN = 112;
export const DURATION = END_AT + END_LEN;
