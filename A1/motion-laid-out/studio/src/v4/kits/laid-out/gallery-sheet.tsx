import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Film, KINDS, Table, homeOf, map, pack } from ".";
import type { Thing } from ".";

/** Frame 0: every thing of the family in one solved lay per page. */
const names = Object.keys(KINDS), look = { ground: "#E9E2D3", ink: "#26313F", paper: "#FCF8EF", a: "#E4683C", b: "#6FA8A0", c: "#E9B949", font: "encode", wght: 700 };
const tone = ["paper", "b", "c", "b", "paper", "c"], page = (list: string[]): Film => ({ id: "gallery", frames: 1, rest_from: 0, look, grid: { cell: 100, gap: 20, y: 960 }, things: Object.fromEntries(list.map((k, i): [string, Thing] => [k, { kind: k, body: k === "folderback" || k === "book" || k === "key" ? "b" : tone[i % 6], mark: "a", ...(["sign", "tag", "ticket", "sticker", "tile", "card", "seal"].includes(k) ? { say: k, body: "paper", color: k === "sticker" ? "paper" : "ink" } : {}) }])), lays: { all: pack(list, { cols: 8, seed: 3 }) }, acts: [{ at: 0, lay: "all", how: "cut" }] });
const third = Math.ceil(names.length / 3), pages = [0, 1, 2].map((i) => page(names.slice(i * third, (i + 1) * third)));
void homeOf; void map;
export const Gallery: FC = () => { const f = useCurrentFrame(); return <Table film={pages[f] ?? pages[0]!} f={0} />; };
