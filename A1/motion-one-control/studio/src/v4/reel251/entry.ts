import { registerRoot } from "remotion";
import { single } from "../single";
import { OkMatDabao } from ".";
import { film } from "./film";

registerRoot(single("OneControl251", OkMatDabao as never, film.frames));
