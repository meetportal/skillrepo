import { FC, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Everything, Film, Say, VoiceLineDef } from ".";
import { arc, coil, flat, hill, ring, slope, step, swing, through } from "./forms";
import data from "../../starter-voice-line/voice.json";

const look = { ground: "#EFE7D6", below: "#DCD0B8", ink: "#23355B", second: "#C8452E", font: "bricolage", wght: 750 };
const say = (s: string, how: Say["how"], more: Partial<Say> = {}): Say => ({ say: s, x: 540, y: 1000, size: 260, in: 20, out: 110, how, ...more });
const cells: [string, Record<string, VoiceLineDef>, Say[]][] = [
  ["flat, amp 120, field", { a: { keys: [{ at: 0, form: flat(960), amp: 120, w: 12, field: "below" }] } }, []],
  ["bars 1", { a: { keys: [{ at: 0, form: flat(960), amp: 200, w: 12 }, { at: 20, bars: 1 }] } }, []],
  ["bars 1, grow up", { a: { grow: "up", pitch: 40, bar: 22, keys: [{ at: 0, form: flat(1100, 100, 980), amp: 300, w: 12, bars: 1 }] } }, []],
  ["swell 60", { a: { keys: [{ at: 0, form: flat(960, 90, 990), swell: 60, w: 12 }] } }, []],
  ["ring", { a: { keys: [{ at: 0, form: flat(960), amp: 40, w: 12, field: "below" }, { at: 20, len: 30, form: ring(540, 900, 330) }] } }, []],
  ["ring, bars, up", { a: { grow: "up", pitch: 30, bar: 14, keys: [{ at: 0, form: ring(540, 900, 260), amp: 120, w: 12, bars: 1 }] } }, []],
  ["coil", { a: { keys: [{ at: 0, form: flat(960), w: 12 }, { at: 20, len: 40, form: coil(540, 900, 340) }] } }, []],
  ["arc, hill, step, swing, through", { a: { keys: [{ at: 0, form: arc(500, 160), w: 12 }] }, b: { keys: [{ at: 0, form: hill(800, [[300, 120, 300], [760, 200, 340]]), w: 12 }] }, c: { keys: [{ at: 0, form: step(1000, 1200, 300, 760), w: 12 }] }, d: { keys: [{ at: 0, form: swing(1400, 60, 3), w: 12 }] }, e: { keys: [{ at: 0, form: through([[100, 1600], [400, 1720], [700, 1560], [980, 1700]]), w: 12, color: "second" }] } }, []],
  ["how bars", { a: { keys: [{ at: 0, form: flat(910), w: 12 }] } }, [say("Hello", "bars")]],
  ["how rise", { a: { keys: [{ at: 0, form: flat(1030), w: 12 }] } }, [say("Hello", "rise")]],
  ["how inline", { a: { keys: [{ at: 0, form: flat(930), w: 12 }] } }, [say("Hello", "inline")]],
  ["how ride, calm", { a: { keys: [{ at: 0, form: flat(1100), amp: 120, w: 12, wave: 2 }] } }, [say("Hello", "ride", { calm: [70, 30], y: 1000 })]],
  ["how along", { a: { keys: [{ at: 0, form: slope(-40, 700, 1120, 1300), w: 12 }] } }, [say("Hello", "along", { u: 0.05, run: [{ at: 40, len: 60, u: 0.45 }] })]],
  ["two voices braid (phase)", { a: { keys: [{ at: 0, form: flat(960), amp: 120, w: 12 }] }, b: { phase: 0.5, keys: [{ at: 0, form: flat(960), amp: 120, w: 12, color: "second" }] } }, []],
  ["gives way", { a: { keys: [{ at: 0, form: flat(900), amp: 110, w: 12 }] }, b: { gives: [{ to: "a", px: 260 }], keys: [{ at: 0, form: flat(980), w: 12, color: "second" }] } }, []],
  ["ripple, from, up", { a: { keys: [{ at: 0, form: flat(700), w: 12, from: 0.5, to: 0.5 }, { at: 0, len: 40, from: 0, to: 1 }], ripples: [{ at: 50, x: 0.75, amp: 30, len: 40 }] }, b: { keys: [{ at: 0, form: flat(1300), w: 12, color: "second" }, { at: 60, len: 30, up: 300 }] } }, []],
];
const Cell: FC<{ i: number; children: ReactNode; name: string }> = ({ i, children, name }) => <svg x={(i % 4) * 270} y={Math.floor(i / 4) * 480} width={270} height={480} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill={look.ground} stroke="#A99C80" strokeWidth={8} />{children}<text x={60} y={150} fontSize={60} fill={look.ink} fontFamily="monospace">{name.slice(0, 27)}</text></svg>;
export const VoiceLineGallery: FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><svg viewBox="0 0 1080 1920">{cells.map(([name, lines, says], i) => <Cell key={name} i={i} name={name}><Everything film={{ id: "g", frames: 120, look, voice: data as Film["voice"], lines, says, rest_from: 0, bed: [], sounds: [] }} f={f} /></Cell>)}</svg></AbsoluteFill>; };
