import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Film, H, Row, W } from ".";

// Twelve small films on one sheet; each is a complete film.ts and can be copied as it stands. Plays 60 frames, then again.
const look: Film["look"] = { ground: "#DFE3DC", ink: "#1F2A2E", tones: { a: "#2F5D62", b: "#E4A74A", c: "#FBFAF4" }, on: { a: "#FBFAF4", b: "#1F2A2E", c: "#1F2A2E" }, font: "radio", wght: 700 };
const base = { id: "gallery", frames: 120, look, rest_from: 60, bed: [], sounds: [] };
const five = ["a", "b", "c", "a", "b"].map((tone, i) => ({ id: "pqrst"[i]!, tone }));
export const PARTS: { name: string; film: Film }[] = [
  { name: "give", film: { ...base, rows: [{ id: "r", circles: five, keys: [{ at: 6, len: 24, curve: "greedy", give: { r: 0.84 } }] }], words: [{ in: "r.r", say: "Mine", at: 18 }] } },
  { name: "give, from", film: { ...base, rows: [{ id: "r", circles: five, keys: [{ at: 6, give: { q: 0.36 }, from: ["r"] }] }] } },
  { name: "wave", film: { ...base, rows: [{ id: "r", circles: five.map((c, i) => ({ ...c, share: i ? 1 : 3 })), keys: [{ at: 4, len: 18, wave: 5, shares: { p: 1, q: 1, r: 1, s: 1, t: 3 } }] }] } },
  { name: "try", film: { ...base, rows: [{ id: "r", circles: five.map((c) => ({ ...c, share: c.id === "r" ? 9 : 0.4 })), keys: [{ at: 6, len: 40, curve: "try", give: { q: 0.3 }, from: ["r"] }] }] } },
  { name: "off", film: { ...base, rows: [{ id: "r", y: 1000, circles: five.map((c) => ({ ...c, share: c.id === "r" ? 4 : 1 })), keys: [{ at: 6, len: 30, off: { r: -470 } }] }] } },
  { name: "tone: ground", film: { ...base, rows: [{ id: "r", circles: [{ id: "p", tone: "a", share: 6 }, { id: "q", tone: "ground", share: 0 }, { id: "s", tone: "b", share: 1 }], keys: [{ at: 6, len: 26, give: { q: 0.8 } }] }], words: [{ in: "r.q", say: "Nobody", at: 16 }] } },
  { name: "angle 90", film: { ...base, rows: [{ id: "r", circles: five, keys: [{ at: 4, len: 30, angle: 90, length: 1920, x: 540, y: 960, shares: { p: 1, q: 1, r: 4, s: 1, t: 1 } }] }] } },
  { name: "bend", film: { ...base, rows: [{ id: "r", circles: [...five, { id: "u", tone: "a" }, { id: "v", tone: "c" }], length: 1900, y: 900, keys: [{ at: 0, len: 36, bend: 1 }] }] } },
  { name: "in", film: { ...base, rows: [{ id: "r", circles: [{ id: "p", tone: "a", share: 5 }, { id: "q", tone: "b" }] }, { id: "s", in: "r.p", circles: [{ id: "x", tone: "b" }, { id: "y", tone: "c" }, { id: "z", tone: "b" }], keys: [{ at: 8, give: { y: 0.6 } }] }] } },
  { name: "by: area", film: { ...base, rows: [{ id: "r", by: "area", circles: [{ id: "p", tone: "a", share: 4 }, { id: "q", tone: "b", share: 1 }, { id: "s", tone: "c", share: 1 }] }] } },
  { name: "letters", film: { ...base, rows: [{ id: "r", circles: five, keys: [{ at: 30, len: 20, curve: "try", give: { r: 0.4 } }] }], letters: [{ row: "r", say: "SHARE", at: 4 }] } },
  { name: "flood", film: { ...base, rows: [{ id: "r", circles: five }], flood: [{ at: 10, len: 40, of: "r.q" }] } },
];
export const GiveAndTakeGallery: React.FC = () => {
  const f = useCurrentFrame() % 60, k = 0.31, gw = W / 3, gh = H / 4;
  return (
    <AbsoluteFill style={{ background: "#8b918c" }}>
      {PARTS.map(({ name, film }, i) => (
        <div key={name} style={{ position: "absolute", left: (i % 3) * gw + 12, top: Math.floor(i / 3) * gh + 8, width: W * k, height: 464, overflow: "hidden" }}>
          <div style={{ width: W, height: H, transform: `scale(${k}) translateY(-180px)`, transformOrigin: "0 0", position: "absolute" }}><Row film={film} f={f} /></div>
          <div style={{ position: "absolute", left: 12, top: 6, font: "600 24px sans-serif", color: "#1F2A2E" }}>{name}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
