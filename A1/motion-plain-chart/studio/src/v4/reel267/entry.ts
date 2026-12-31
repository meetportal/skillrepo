import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainChartB } from ".";
import { film } from "./film";

registerRoot(single("PlainChartB", PlainChartB as never, film.frames));
