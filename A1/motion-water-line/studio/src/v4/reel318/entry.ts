import { registerRoot } from "remotion";
import { single } from "../single";
import { WaterLineNeverPast } from ".";
import { film } from "./film";

registerRoot(single("WaterLineNeverPast", WaterLineNeverPast as never, film.frames));
