import { registerRoot } from "remotion";
import { single } from "../single";
import { LaidOutDesk } from ".";
import { film } from "./film";

registerRoot(single("LaidOutDesk", LaidOutDesk as never, film.frames));
