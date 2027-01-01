import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainListShort } from ".";
import { film } from "./film";

registerRoot(single("PlainListShort", PlainListShort as never, film.frames));
