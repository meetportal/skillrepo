import { registerRoot } from "remotion";
import { single } from "../single";
import { ClearLensEnglish } from ".";
import { film } from "./film";

registerRoot(single("ClearLensEnglish", ClearLensEnglish as never, film.frames));
