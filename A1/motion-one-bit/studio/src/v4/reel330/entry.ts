import { registerRoot } from "remotion";
import { single } from "../single";
import { OneBitEnglish } from ".";
import { film } from "./film";

registerRoot(single("OneBitEnglish", OneBitEnglish as never, film.frames));
