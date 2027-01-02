import { registerRoot } from "remotion";
import { single } from "../single";
import { PeelOff322 } from ".";
import { film } from "./film";

registerRoot(single("PeelOff322", PeelOff322 as never, film.frames));
