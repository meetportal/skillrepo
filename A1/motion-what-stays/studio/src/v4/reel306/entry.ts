import { registerRoot } from "remotion";
import { single } from "../single";
import { ReadTheLabel } from ".";
import { film } from "./film";

registerRoot(single("ReadTheLabel", ReadTheLabel as never, film.frames));
