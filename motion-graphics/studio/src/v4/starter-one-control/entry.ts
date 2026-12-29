import { registerRoot } from "remotion";
import { single } from "../single";
import { Starter } from ".";
import { film } from "./film";

registerRoot(single("StarterOneControl", Starter as never, film.frames));
