import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { after, arcband, bar, beside, box, bridges, Circle, common, contact, cut, disc, Film, fillet, GuideFilm, Item, join, LETTERS, Line, meet, P, poly, polar, rails, ring, scaffold, sector, shift, solids, tangents, turn, word } from ".";

const look = { ground: "#E6E2D9", line: "#8D8A84", ink: "#2C2D31", solid: "#2335C4", accent: "#D0461E", font: "jost" };
const rows = LETTERS.match(/.{1,8}/g)!.map((t, i) => word(t.split("").join(" ").replace(/@ |@/, ""), { x: 60, y: 260 + i * 232, height: 80 }));
/** Frames 0 to 59: every constructed letter, with its guides up to frame 29. Frames 60 to 119: every region and every construction, one a field, with its name. */
const letters: Item[] = rows.flatMap((w, i) => [...solids(w, { id: `s${i}`, at: 20, step: 0, len: 6 }), ...scaffold(w, { id: `g${i}`, at: 0, step: 0, len: 2, over: 16, weight: 2, out: { at: 30, len: 4 } }), ...rails(w, { id: `r${i}`, at: 0, len: 2, weight: 2 })]).map((i) => ({ ...i, out: i.out ?? { at: 59, how: "cut" } }));
const A: Circle = [120, 130, 56], B: Circle = [250, 120, 40];
type Field = [name: string, guides: (Line | Circle)[], solids: ReturnType<typeof disc>[], points?: P[]];
const hit = contact([40, 90], 12, 30, [240, 160, 30])!, go = after([40, 90], 12, 30, [240, 160, 30])!, corner = fillet([60, 200], [60, 60], [280, 90], 44);
const fields: Field[] = [
  ["disc", [A], [disc(...A)]], ["ring", [A], [ring(120, 130, 56, 22)]], ["arcband", [A], [arcband(120, 130, 56, 22, 90, 330)]],
  ["sector", [A], [sector(120, 130, 56, -90, 30)]], ["bar", [[[60, 180], [260, 80]]], [bar([60, 180], [260, 80], 24)]], ["box, poly", [], [box(50, 80, 90, 90), poly([[180, 170], [280, 170], [230, 80]])]],
  ["join", [A, [200, 130, 50]], [join(disc(...A), disc(200, 130, 50))]], ["cut", [A, [160, 120, 50]], [cut(disc(...A), disc(160, 120, 50))]], ["common", [A, [180, 130, 50]], [common(disc(...A), disc(180, 130, 50))]],
  ["meet", [A, [180, 130, 50]], [], meet(A, [180, 130, 50])], ["tangents", [A, ...tangents([290, 100], A).map((p) => [[290, 100], p] as Line)], [], tangents([290, 100], A)], ["bridges outer", [A, B, ...bridges(A, B)], [], bridges(A, B).flat()],
  ["bridges inner", [A, B, ...bridges(A, B, "inner")], [], bridges(A, B, "inner").flat()], ["fillet", [[[60, 200], [60, 60]], [[60, 60], [280, 90]], corner.circle], [], [corner.from, corner.to]], ["beside", [[[60, 180], [260, 100]], beside([[60, 180], [260, 100]], -40)], []],
  ["contact, after", [[240, 160, 30], [...hit, 30] as Circle, [[40, 90], hit], [go.at, polar(...go.at, 90, go.hit)], [hit, polar(...hit, 90, go.self)]], [], [go.at]], ["shift", [A], [shift(disc(120, 130, 30), 90, 0), disc(120, 130, 30)]], ["turn", [], [turn(box(90, 90, 80, 80), 30), turn(box(210, 110, 40, 40), 30, 1.2)]],
];
const parts: Item[] = fields.flatMap(([name, gs, ss, ps], n): Item[] => { const id = `f${n}`, c = { with: id, at: 60 }; return [{ id, group: true, move: [{ at: 0, len: 0, x: 20 + (n % 3) * 350, y: 60 + Math.floor(n / 3) * 300 }] }, ...ss.map((s, k): Item => ({ ...c, id: `${id}s${k}`, solid: s, fill: "cut" })), ...gs.map((q, k): Item => ({ ...c, len: 1, id: `${id}g${k}`, ...(q.length === 3 ? { circle: q as Circle } : { line: q as Line }) })), ...(ps ?? []).map((p, k): Item => ({ ...c, len: 1, id: `${id}p${k}`, point: p, tone: "accent" })), { ...c, id: `${id}t`, say: name, x: 50, y: 262, size: 40, how: "cut" }]; });
export const film: Film = { id: "gallery-guide-lines", frames: 120, rest_from: 0, look, items: [...letters, ...parts] };
export const GuideLinesGallery: FC = () => <GuideFilm film={film} f={useCurrentFrame()} />;
