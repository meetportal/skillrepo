import { registerRoot } from "remotion";
import { single } from "../single";
import { StripesOneLine } from ".";
import { film } from "./film";

registerRoot(single("StripesOneLine", StripesOneLine as never, film.frames));
