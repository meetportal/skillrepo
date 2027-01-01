import { registerRoot } from "remotion";
import { single } from "../single";
import { GuideLines301 } from ".";
import { film } from "./film";

registerRoot(single("GuideLines301", GuideLines301 as never, film.frames));
