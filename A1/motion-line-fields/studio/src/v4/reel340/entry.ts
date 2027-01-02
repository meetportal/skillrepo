import { registerRoot } from "remotion";
import { single } from "../single";
import { LineFieldsA } from ".";
import { film } from "./film";

registerRoot(single("LineFieldsA", LineFieldsA as never, film.frames));
