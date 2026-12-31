import { registerRoot } from "remotion";
import { single } from "../single";
import { RibbedGlass271 } from ".";
import { film } from "./film";

registerRoot(single("RibbedGlass271", RibbedGlass271 as never, film.frames));
