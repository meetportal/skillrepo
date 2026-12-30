import { registerRoot } from "remotion";
import { single } from "../single";
import { LalaJiKaKhaata } from ".";
import { film } from "./film";

registerRoot(single("LalaJiKaKhaata", LalaJiKaKhaata as never, film.frames));
