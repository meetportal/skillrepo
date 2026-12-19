export type Word = { text: string; start: number; end: number };

export const clean = (text: string) => text.replace(/[.,:;?!]+$/u, "");

export const wordAt = (words: Word[], index: number): Word => {
  const w = words[index];
  if (!w) throw new Error(`no word at ${index}`);
  return w;
};
