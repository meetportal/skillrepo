import words from "../../../public/vo/68-english-bucket-board/words.json";

export const VO_AT = 0.2;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * 30);
};

export const WORDS = words;
export const DURATION = 1170;
