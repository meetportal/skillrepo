import { registerRoot } from "remotion";
import { single } from "../single";
import { GiveAndTakeEnglish } from ".";
import { film } from "./film";

registerRoot(single("GiveAndTakeEnglish", GiveAndTakeEnglish as never, film.frames));
