import { registerRoot } from "remotion";
import { single } from "../single";
import { FlipBookEnglish } from ".";
import { film } from "./film";

registerRoot(single("FlipBookEnglish", FlipBookEnglish as never, film.frames));
