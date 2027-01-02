import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterFlipBook } from ".";
import { film } from "./film";

registerRoot(single("StarterFlipBook", StarterFlipBook as never, film.frames));
