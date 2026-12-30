import { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Film, Fold, Look, Mark, Move, P2, PoseKey, Say, Scene, Sheet, SheetSpec, Stamp, card, cut, envelope, flight, gate, letter, letterBox, halves, page, plane, pleat, tearOff, ticket, zigzag } from ".";

const look: Look = { ground: "#D9A441", paper: "#F6F0E2", back: "#1F6F78", ink: "#17353B", spot: "#C8452F", font: "aleo" };
const film = (sheet: SheetSpec, folds: Fold[], moves: Move[], poses: PoseKey[], says: Say[], marks: Mark[] = [], more?: Film["more"]): Film => ({ id: "gallery", frames: 120, look, sheet, forms: { a: folds }, acts: [{ at: 0, form: "a" }], moves, poses, says, marks, more, rest_from: 0, grounds: [[look.ground, 0]], bed: [], sounds: [] });
const w = 600, h = 800;
const text = (say = "One sheet", y = 150): Say => ({ say, x: w / 2, y, size: 100 });
const run = (fold: string, at = 10, len = 80): Move => ({ at, fold, to: 1, len, curve: "hand" });
const E1 = envelope(620, 400), LB = letterBox(w, 1000);
const T = ticket(w, h, { at: 0.7 }), [upper, lower] = cut(T, { y: h * 0.7 });
const cells: [string, Film, ((f: number, m: Film) => ReactNode)?][] = [
  ["card", film({ w, h }, card(w, h), [run("p1", 0, 60), run("p2", 60, 60)], [{ at: 0 }], [text(), text("folds", 420), text("up.", 680)])],
  ["zigzag", film({ w, h }, zigzag(w, h, 4), [{ ...run("z1"), fold: ["z1", "z2", "z3"] }], [{ at: 0 }], [text(), text("like", 330), text("a map", 530), text("opens", 730)])],
  ["gate", film({ w, h }, gate(w, h), [run("left"), run("right")], [{ at: 0 }], [text("Inside", 420)])],
  ["halves", film({ w, h }, halves(w, h), [run("low", 0, 40), run("mid", 40, 40), run("leaf", 80, 40)], [{ at: 0 }], [text("One", 120), text("Halves", 540)])],
  ["pleat", film({ w, h }, pleat(w, 200, 600), [{ ...run("tuck"), fold: ["tuck", "back"] }], [{ at: 0 }], [text("Send", 140), text("all of it", 340), text("today", 540), text("a few", 740)])],
  ["letter", film({ w, h: 1000 }, letter(w, 1000), [{ ...run("sideL", 0, 30), fold: ["sideL", "sideR"] }, { ...run("cornerL", 30, 30), fold: ["cornerL", "cornerR"] }, run("pocket", 60, 30), run("flap", 90, 30)], [{ at: 0, on: LB.on }], [text("Letter", 500), { say: "To you", x: w / 2, y: LB.on[1] + 24, size: 60, seen: ["sideL", "sideR", "cornerL", "cornerR", "pocket"], set: true }])],
  ["envelope", film({ w: E1.w, h: E1.h, outline: E1.outline }, E1.folds, [{ ...run("left", -9, 1), fold: ["left", "right", "bottom"] }, run("top", 60, 50)], [{ at: 0, on: E1.on, y: 900 }], [{ ...text("Hello", 110), x: 280, within: "note" }], [], { note: { sheet: { w: 560, h: 370 }, forms: { a: [] }, acts: [{ at: 0, form: "a" }], moves: [], poses: [{ at: 0, x: 540, y: 700 }, { at: 0, y: 905, len: 60 }] } }), (f, m) => <Sheet film={m} f={f} between={{ fold: "left", node: <Sheet film={m} f={f} name="note" shadow={0.5} /> }} />],
  ["plane", film({ w, h }, plane(w, h), [{ ...run("cl", 0, 24), fold: ["cl", "cr"] }, { ...run("dl", 24, 24), fold: ["dl", "dr"] }, run("half", 50, 30), { at: 82, fold: ["wing", "wing2"], to: 0.52, len: 26, flat: true }], [{ at: 0 }, { at: 82, turn: -58, len: 30 }], [text()])],
  ["flight", film({ w, h }, plane(w, h), [{ at: 0, fold: ["cl", "cr", "dl", "dr", "half"], to: 1, curve: "cut" }, { at: 0, fold: ["wing", "wing2"], to: 0.5, curve: "cut" }], [{ at: 0 }], []), (f, m) => <Sheet film={m} f={f} pose={flight([{ x: -100, y: 1500, roll: -60 }, { x: 500, y: 1000, roll: -75 }, { x: 860, y: 500, roll: -50 }, { x: 300, y: 300, roll: -70 }], f, 0, 120)} />],
  ["page", film({ w: 800, h: 560 }, page(400, 560), [run("page")], [{ at: 0 }], [{ ...text("Page", 300), x: 600, size: 90 }, { ...text("turned", 300), x: 200, seen: ["page"], size: 80 }])],
  ["ticket", film({ w, h, outline: upper }, [], [], [{ at: 0 }], [text("Admit"), { ...text("one", 730), within: "stub" }], [], { stub: { sheet: { w, h, outline: lower }, forms: { a: [] }, acts: [{ at: 0, form: "a" }], moves: [], poses: [{ at: 0 }] } }), (f, m) => <><Sheet film={m} f={f} name="stub" pose={tearOff(f, 50, { x: 540, y: 820, on: [w / 2, h / 2], rot: 0, s: 1, lift: 0, tip: 0, turn: 0 }, [w, h * 0.7] as P2)} /><Sheet film={m} f={f} /></>],
  ["stamp", film({ w, h }, [], [], [{ at: 0 }], [text(), { say: "PAID", x: w / 2, y: 530, size: 130, rot: -8, how: "stamp", in: 60, color: "spot", wght: 800 }], [{ kind: "box", x: 95, y: 395, w: 410, h: 190, r: 16, line: 9, how: "stamp", in: 60, color: "spot" }]), (f, m) => <Sheet film={m} f={f}>{(s) => <Stamp film={m} s={s} f={f} at={60} x={w / 2} y={490} w={460} h={230} />}</Sheet>],
];
/** Every form at once; look at frames 0 to 119. */
export const OneSheetGallery = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: look.ground }}>
      {cells.map(([name, m, draw], i) => (
        <div key={name} style={{ position: "absolute", left: (i % 3) * 360, top: Math.floor(i / 3) * 480, width: 360, height: 480, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: -80, transform: "scale(.3333)", transformOrigin: "0 0", width: 1080, height: 1920 }}><Scene film={m} f={f}>{draw ? draw(f, m) : <Sheet film={m} f={f} />}</Scene></div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
