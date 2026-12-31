import { registerRoot } from "remotion";
import { single } from "../single";
import { TwoInksA } from ".";
import { film } from "./film";

registerRoot(single("TwoInksA", TwoInksA as never, film.frames));
