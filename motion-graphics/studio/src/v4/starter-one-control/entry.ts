import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterOneControl } from ".";
import { film } from "./film";

registerRoot(single("StarterOneControl", StarterOneControl as never, film.frames));
