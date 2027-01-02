import { FC } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { EdgeFilm } from ".";
import { film } from "./gallery-film";

const LitEdgeGallery: FC = () => <EdgeFilm film={film} f={useCurrentFrame()} />;
registerRoot(single("LitEdgeGallery", LitEdgeGallery as never, film.frames));
