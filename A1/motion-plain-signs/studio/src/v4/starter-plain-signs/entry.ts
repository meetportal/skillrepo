import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainSignsStarter } from ".";
import { film } from "./film";

registerRoot(single("PlainSignsStarter", PlainSignsStarter as never, film.frames));
