import { registerRoot } from "remotion";
import { single } from "../single";
import { Apology } from ".";
import { film } from "./film";

registerRoot(single("Apology", Apology as never, film.frames));
