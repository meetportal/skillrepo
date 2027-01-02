import plain from "./plain.json";
import round from "./round.json";
import serif from "./serif.json";
import slab from "./slab.json";
import wide from "./wide.json";

export type RawFace = { upm: number; cap: number; xh: number; space: number; glyphs: Record<string, { o: string; p: number[]; a: number }>; kern: Record<string, number> };
/** A new face: run tools/make_face.py, import its file here, add it to this list. */
export const FACES = { serif, wide, round, slab, plain } as unknown as Record<string, RawFace>;
