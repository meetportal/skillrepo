import jost from "./jost.json";
import kumbh from "./kumbh.json";
import spartan from "./spartan.json";
import urbanist from "./urbanist.json";

export type Face = { cap: number; x: number; glyphs: Record<string, [number, string]>; kern: Record<string, number> };
/** One line for each face made with tools/make_face.py. */
export const FACES = { jost, kumbh, spartan, urbanist } as unknown as Record<string, Face>;
