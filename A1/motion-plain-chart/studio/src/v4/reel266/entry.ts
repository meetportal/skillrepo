import { registerRoot } from "remotion";
import { single } from "../single";
import { SlowChart } from ".";
import { film } from "./film";

registerRoot(single("SlowChart", SlowChart as never, film.frames));
