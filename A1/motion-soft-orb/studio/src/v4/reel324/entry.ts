import { registerRoot } from "remotion";
import { single } from "../single";
import { SoftOrbEnglish } from ".";
import { film } from "./film";

registerRoot(single("SoftOrbEnglish", SoftOrbEnglish as never, film.frames));
