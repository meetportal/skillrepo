import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainSigns314 } from ".";
import { film } from "./film";

registerRoot(single("PlainSigns314", PlainSigns314 as never, film.frames));
