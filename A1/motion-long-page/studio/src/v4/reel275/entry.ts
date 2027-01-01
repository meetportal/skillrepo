import { registerRoot } from "remotion";
import { single } from "../single";
import { SachYehHai } from ".";
import { film } from "./film";

registerRoot(single("SachYehHai", SachYehHai as never, film.frames));
