import { registerRoot } from "remotion";
import { single } from "../single";
import { KismatPeNahi } from ".";
import { film } from "./film";

registerRoot(single("KismatPeNahi", KismatPeNahi as never, film.frames));
