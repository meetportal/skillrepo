import { registerRoot } from "remotion";
import { single } from "../single";
import { OneControl } from ".";
import { film } from "./film";

registerRoot(single("OneControl250", OneControl as never, film.frames));
