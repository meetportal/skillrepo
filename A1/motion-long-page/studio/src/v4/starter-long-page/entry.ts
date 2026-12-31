import { registerRoot } from "remotion";
import { single } from "../single";
import { LongPageStarter } from ".";
import { film } from "./film";

registerRoot(single("LongPageStarter", LongPageStarter as never, film.frames));
