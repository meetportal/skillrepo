import { registerRoot } from "remotion";
import { single } from "../single";
import { FocusPullEnglish } from ".";
import { film } from "./film";

registerRoot(single("FocusPullEnglish", FocusPullEnglish as never, film.frames));
