import words from "../../../public/vo/47-hinglish-xray-scanner/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const SCAN_AT = t(6);
export const INSIDE_AT = t(9);
export const BAD1 = t(12);
export const BAD2 = t(16);
export const BAD3 = t(19);
export const ALERT_AT = t(21);
export const SWAP_AT = t(22) - 6;
export const SCAN2_AT = t(27);
export const GOOD1 = t(29);
export const GOOD2 = t(31);
export const GOOD3 = t(33);
export const CLEAR_AT = t(35);
export const READY_AT = t(36);
export const END_AT = t(40) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
