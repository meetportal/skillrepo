import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterWaterLine } from ".";
import { film } from "./film";

registerRoot(single("StarterWaterLine", StarterWaterLine as never, film.frames));
