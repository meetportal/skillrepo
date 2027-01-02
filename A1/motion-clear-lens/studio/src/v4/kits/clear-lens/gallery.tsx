import type { FC } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { LensFilm } from ".";
import { film } from "./gallery-film";

const LensGallery: FC = () => <LensFilm film={film} f={useCurrentFrame()} />;
registerRoot(single("LensGallery", LensGallery as never, film.frames));
