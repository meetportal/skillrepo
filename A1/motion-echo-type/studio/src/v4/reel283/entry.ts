import { registerRoot } from "remotion";
import { single } from "../single";
import { EchoType283 } from ".";
import { film } from "./film";

registerRoot(single("EchoType283", EchoType283 as never, film.frames));
