import words from "../../../public/vo/e05a-hinglish-chat-story/words.json";
import bars from "../../../public/vo/e05a-hinglish-chat-story/bars.json";

export const WORDS = words;
export const BARS = bars;

const VO_AT = 6;

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + VO_AT;
};

export const tEnd = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.end * 30) + VO_AT;
};

export const VO_START = t(0);
export const VO_END = tEnd(words.length - 1);
export const END_AT = t(47) - 2;
export const END_LEN = 112;
export const DURATION = END_AT + END_LEN;
