import { FC, ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { Bloom, Body, Choice, Control, Dots, Film, Form, Gauge, Grow, hand, lin, Outline, Pair, Ring, Scene, Shed, Sign, SignName, Slider, styleOf, Toggle, Type, Typed, Wheel } from ".";

const film: Film = {
  id: "gallery", frames: 150, rest_from: 0, face: "figtree",
  look: { ground: "#D9D3E3", body: "#FCFAF6", ink: "#241C33", live: "#1FA97A", on: "#FCFAF6" },
  forms: [{ at: 0, x: 270, y: 150, w: 420, h: 150 }], says: [{ say: "Control", in: 0, out: 150, size: 60, within: "main" }], presses: [{ at: 69, within: "main" }], more: { main: [{ at: 0, x: 270, y: 150, w: 420, h: 150 }] }, grounds: [], bed: [], sounds: [],
};
const st = (size: number) => styleOf(film, { size });
const box = (x: number, y: number, w = 420, h = 150, r = h / 2, fill = "body"): Form => ({ x, y, w, h, r, fill, o: 1 });
const SIGNS: SignName[] = ["tick", "cross", "plus", "minus", "up", "right", "down", "chevron", "fold", "bang", "pause", "dots", "dot", "lines"];

export const Gallery: FC = () => {
  const f = useCurrentFrame(), L = 270, R = 810, v = hand(f, 20, 120);
  const name = (x: number, y: number, t: string): ReactNode => <Type key={t} f={f} text={t} x={x} y={y + 122} {...st(28)} wght={500} fill={film.look.ink} />;
  const q = box(R, 370), bl = box(L, 1470), ga = box(R, 1470), sh = box(L, 1715, 420, 100);
  return (
    <Scene f={f} film={film}>
      <Control f={f} film={film} name="main" />{name(L, 150, "Control, Says, press")}
      <Body form={box(R - 130, 150, 130, 130)} /><Body form={box(R + 20, 150, 130, 130)} kind="well" /><Body form={box(R + 170, 150, 130, 130)} lift={0} fill="live" />{name(R, 150, "Body raised, well, lift 0")}
      <Pair a={box(L - 60 - 40 * v, 370, 240)} b={box(L + 70 + 130 * v, 370, 140, 140)} k={110} />{name(L, 370, "Pair")}
      <Body form={q}><Grow f={f} text="Sent to all." x={q.x - 160} y={q.y + 18} ats={[0, 30, 40]} from={0} to={200} style={st(58)} /></Body>{name(R, 370, "Grow")}
      <Body form={box(L, 590)}><Toggle f={f} x={L} y={590} w={170} flips={[66]} /></Body>{name(L, 590, "Toggle")}
      <Body form={box(R, 590)}><Slider x={R} y={590} w={330} v={0.2 + 0.6 * v} r={34} h={20} /></Body>{name(R, 590, "Slider")}
      <Control f={f} film={film} form={box(L, 810, 420, 170, 56)} says={[]}>{() => <Wheel f={f} x={L} y={810} items={["never", "rarely", "often"]} stops={[{ at: 52, to: 1, len: 26 }]} row={64} tall={170} style={st(54)} pick="live" />}</Control>{name(L, 810, "Wheel")}
      <Choice f={f} x={R} y={810} w={420} h={130} items={["Day", "Week"]} stops={[{ at: 64, to: 1 }]} style={st(48)} />{name(R, 810, "Choice")}
      <Body form={box(L, 1030)}><Ring x={L - 90} y={1030} r={42} w={11} v={v} /><Dots f={f} x={L + 90} y={1034} r={12} /></Body>{name(L, 1030, "Ring, Dots")}
      <Body form={box(R, 1030)}><Typed f={f} base="name.co" edits={[{ at: 40, to: 4 }, { at: 56, type: "-app", pace: 4 }]} x={R - 160} y={1048} style={st(56)} /></Body>{name(R, 1030, "Typed")}
      {SIGNS.map((s, i) => <Sign key={s} f={f} x={96 + i * 68} y={1240} size={44} states={[{ at: 0, sign: s }]} draw={lin(f, i * 3, i * 3 + 20)} />)}<Type f={f} text="Sign: tick cross plus minus up right down chevron fold bang pause dots dot lines" x={540} y={1318} {...st(26)} wght={500} fill={film.look.ink} />
      <Control f={f} film={film} form={bl} says={[]} under={(b) => <Bloom form={b} x={b.x + 90} y={b.y} v={0.75 * v} />} />{name(L, 1470, "Bloom")}
      <Control f={f} film={film} form={ga} says={[]} under={(b) => <Gauge form={b} v={v} />} />{name(R, 1470, "Gauge")}
      <Shed form={sh} beads={[-120, 0, 120].map((d, i) => ({ x: L + d, y: 1715 - 56 - i * 15, r: 22, t: i / 2 }))} reach={60}>{(d) => <Control f={f} film={film} form={sh} d={d} says={[]} />}</Shed>{name(L, 1690, "Shed")}
      <Body form={box(R, 1690)} /><Outline form={box(R, 1690, 404, 134, 67)} from={0} to={v} />{name(R, 1690, "Outline")}
    </Scene>
  );
};
