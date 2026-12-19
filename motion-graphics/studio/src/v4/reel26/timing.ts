import words from "../../../public/vo/26-hinglish-weather-map/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_STORM = t(5) - 6;
export const S_RAIN = t(9) - 6;
export const S_FIX = t(20) - 6;
export const S_SUN = t(30) - 6;
export const END_AT = t(35) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
