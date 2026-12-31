import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterLaidOut } from ".";
import { film } from "./film";

registerRoot(single("StarterLaidOut", StarterLaidOut as never, film.frames));
