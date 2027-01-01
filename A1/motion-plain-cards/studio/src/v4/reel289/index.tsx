import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { CardFilm } from "../kits/plain-cards";
import { film } from "./film";

export const PlainCardsHinglish: FC = () => <CardFilm film={film} f={useCurrentFrame()} />;
