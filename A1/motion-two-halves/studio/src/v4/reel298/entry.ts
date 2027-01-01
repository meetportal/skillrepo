import { registerRoot } from "remotion";
import { single } from "../single";
import { TwoHalves298 } from ".";
import { film } from "./film";

registerRoot(single("TwoHalves298", TwoHalves298 as never, film.frames));
