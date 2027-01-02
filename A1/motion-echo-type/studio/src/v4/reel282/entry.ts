import { registerRoot } from "remotion";
import { single } from "../single";
import { EchoType282 } from ".";
import { film } from "./film";

registerRoot(single("EchoType282", EchoType282 as never, film.frames));
