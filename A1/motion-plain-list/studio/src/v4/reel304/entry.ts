import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainList304 } from ".";
import { film } from "./film";

registerRoot(single("PlainList304", PlainList304 as never, film.frames));
