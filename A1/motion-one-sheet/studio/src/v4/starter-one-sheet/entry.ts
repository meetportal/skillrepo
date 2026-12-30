import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterOneSheet } from ".";
import { film } from "./film";

registerRoot(single("StarterOneSheet", StarterOneSheet as never, film.frames));
