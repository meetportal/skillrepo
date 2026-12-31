import { registerRoot } from "remotion";
import { single } from "../single";
import { RingClosed } from ".";
import { film } from "./film";

registerRoot(single("RingClosed", RingClosed as never, film.frames));
