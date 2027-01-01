import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainList305 } from ".";
import { film } from "./film";

registerRoot(single("PlainList305", PlainList305 as never, film.frames));
