import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Windows } from "../kits/type-window";
import { Dot, Shrink, film } from "./film";

export const SankrantiKiChhat: React.FC<{ mask?: boolean }> = ({ mask }) => { const f = useCurrentFrame(); return <AbsoluteFill><Windows film={film} f={f} mask={mask}>{!mask && <><Shrink f={f} /><Dot f={f} /></>}</Windows></AbsoluteFill>; };
