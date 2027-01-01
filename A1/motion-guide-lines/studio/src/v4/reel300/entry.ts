import { registerRoot } from "remotion";
import { single } from "../single";
import { GuideLines300 } from ".";
import { film } from "./film";

registerRoot(single("GuideLines300", GuideLines300 as never, film.frames));
