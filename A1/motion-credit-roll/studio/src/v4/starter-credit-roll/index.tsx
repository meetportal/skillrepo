import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { CreditFilm } from "../kits/credit-roll";
import { film } from "./film";

export const StarterCreditRoll: FC = () => <CreditFilm film={film} f={useCurrentFrame()} />;
