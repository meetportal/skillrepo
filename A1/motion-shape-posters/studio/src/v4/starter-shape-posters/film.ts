import { bar, disc, Film, grid, half, quarter, square } from "../kits/shape-posters/data";

/** Ten seconds about a loaf of bread: shows every part of the kit once. Change the palette, the face and the words first. */
const CORNERS = ["br", "bl", "tr", "tl"] as const;
export const film: Film = {
  id: "starter-shape-posters",
  frames: 330,
  face: "host",
  palette: { night: "#12343B", paper: "#F3EADB", crust: "#E2703A", butter: "#F4C95D" },
  posters: [
    {
      name: "one loaf", at: 0, ground: "paper",
      shapes: [disc("loaf", 6.2, 11, 4.4, "crust")],
      type: [{ text: "One loaf.", x: 0.75, y: 4, size: 84, fill: "night", at: 2 }],
      acts: [{ id: "loaf", at: 0, len: 22, to: { y: 10.2 } }],
    },
    {
      // the disc splits into two halves, cut exactly where they already touch
      name: "two", at: 44, len: 20, ground: "paper",
      shapes: [{ ...half("left", 4.5, 9.2, 4.2, "left", "crust"), from: "loaf" }, { ...half("right", 4.5, 13.4, 4.2, "right", "night"), from: "loaf" }],
      type: [{ text: "Cut in two.", x: 0.75, y: 4, size: 84, fill: "night" }],
    },
    {
      // halves to quarters, moving on the grid; one shape becomes the ground
      name: "four", at: 90, len: 22, path: "grid", stagger: 2, ground: "night", groundFrom: "right",
      shapes: grid("q", 2, 2, (c, r, id) => ({ ...quarter(id, c ? 5 : 4, r ? 11 : 10, 3.25, CORNERS[3 - (r * 2 + c)] === "br" ? "br" : CORNERS[3 - (r * 2 + c)]!, r === c ? "crust" : "butter"), from: c ? "right" : "left" })),
      type: [{ text: "Or four.", x: 0.75, y: 4, size: 84, fill: "paper" }],
    },
    {
      // the same quarters turn in place, in a wave
      name: "turned", at: 138, len: 16, stagger: 4, order: "diagonal", ground: "night",
      shapes: grid("q", 2, 2, (c, r, id) => quarter(id, c ? 8.25 : 0.75, r ? 14.25 : 6.75, 3.25, CORNERS[r * 2 + c]!, r === c ? "crust" : "butter")),
      type: [{ text: "Turn it round.", x: 0.75, y: 4, size: 84, fill: "paper" }],
    },
    {
      // the edge: whatever crosses it changes colour, type too
      name: "edge", at: 186, len: 22, ground: "butter", groundFrom: "q1_0",
      shapes: [{ ...bar("side", 0, 8.2, 9, 7.8, "night"), from: "ground" }, { ...disc("sun", 6.2, 4.6, 1.5, "night"), from: "q0_0" }],
      exchange: { region: "side", swap: { night: "butter" } },
      acts: [{ id: "sun", at: 212, len: 14, ease: "fall", to: { y: 8.2 } }],
      type: [{ text: "Half", x: 0.62, y: 9, size: 270, fill: "night", big: true, at: 206 }],
    },
    {
      // two shapes cross, the shared part has its own colour
      name: "shared", at: 250, len: 22, ground: "paper", groundFrom: "sun",
      shapes: [{ ...disc("mine", 3.7, 12, 3.2, "crust"), from: "side" }, { ...disc("yours", 7.6, 9.2, 3.2, "butter"), from: "side" }, { ...square("crumb", 7.5, 14.4, 0.6, "night"), from: "side" }],
      overlaps: [{ a: "mine", b: "yours", fill: "night" }],
      type: [{ text: "Better shared.", x: 0.75, y: 4, size: 84, fill: "night" }],
    },
  ],
};
