import { registerRoot } from "remotion";
import { single } from "../single";
import { LookBehindIt } from ".";
import { film } from "./film";

registerRoot(single("LookBehindIt", LookBehindIt as never, film.frames));
