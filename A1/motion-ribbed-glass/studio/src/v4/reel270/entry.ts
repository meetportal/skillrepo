import { registerRoot } from "remotion";
import { single } from "../single";
import { RibbedGlass270 } from ".";
import { film } from "./film";

registerRoot(single("RibbedGlass270", RibbedGlass270 as never, film.frames));
