import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterGuideLines } from ".";
import { film } from "./film";

registerRoot(single("StarterGuideLines", StarterGuideLines as never, film.frames));
