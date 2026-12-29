/** What a film.ts needs, without React, so that tools/poster_check.ts can read it. */
export * from "./film";
export * from "./form";

import type { Act } from "./film";
/** One block becomes many: all lie under the first, each travels unseen beneath its parents and then slides one place further on its own.
 *  In the poster every shape stands at the place of the first (parent -1); `at` is the frame on which a block leaves its parent. */
export const unfold = (ids: string[], places: [number, number][], parent: number[], at: number[], len = 10): Act[] => {
  const line = (i: number): number[] => (parent[i]! < 0 ? [] : [...line(parent[i]!), i]);
  return ids.flatMap((id, i) => line(i).map((k) => ({ id, at: at[k]!, len, to: { x: places[k]![0], y: places[k]![1] } })));
};
