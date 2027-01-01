import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainListStarter } from ".";
import { film } from "./film";

registerRoot(single("PlainListStarter", PlainListStarter as never, film.frames));
