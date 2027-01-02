import type { FC } from "react";
import { useCurrentFrame } from "remotion";
import { ListFilm } from "../kits/plain-list";
import { film } from "./film";

export const PlainListShort: FC = () => <ListFilm film={film} f={useCurrentFrame()} />;
