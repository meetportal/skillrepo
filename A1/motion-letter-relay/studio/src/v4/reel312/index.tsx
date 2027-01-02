import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { RelayFilm } from "../kits/letter-relay";
import { film } from "./film";

export const LetterRelayRoad: FC = () => <RelayFilm film={film} f={useCurrentFrame()} />;
