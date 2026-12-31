import { registerRoot } from "remotion";
import { single } from "../single";
import { BolaTha } from ".";
import { film } from "./film";

registerRoot(single("BolaTha", BolaTha as never, film.frames));
