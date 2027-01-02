import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { SlotFilm } from "../kits/one-slot";
import { film } from "./film";

export const StarterOneSlot: FC = () => <SlotFilm film={film} f={useCurrentFrame()} />;
