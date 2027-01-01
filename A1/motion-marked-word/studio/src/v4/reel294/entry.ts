import { registerRoot } from "remotion";
import { single } from "../single";
import { MarkedWordGuilty } from ".";
import { film } from "./film";

registerRoot(single("MarkedWordGuilty", MarkedWordGuilty as never, film.frames));
