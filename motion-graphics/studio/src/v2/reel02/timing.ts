import words from "../../../public/vo/02-english-one-domain/words.json";
import { FPS } from "../../lib/brand";
import { type Word, wordAt } from "../../lib/words";

export const W = words as Word[];
export const VO_AT = 6;
export const t = (i: number) => Math.round(wordAt(W, i).start * FPS) + VO_AT;
export const voEnd = Math.round(wordAt(W, W.length - 1).end * FPS) + VO_AT;

export const END_AT = t(45) + 10;
export const END_LEN = 112;
export const DURATION = END_AT + END_LEN;

export const CELL = { w: 1180, h: 1480 };
export const cell = (col: number, row: number): [number, number] => [col * CELL.w, row * CELL.h];
