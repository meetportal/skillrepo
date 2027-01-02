import { registerRoot } from "remotion";
import { single } from "../single";
import { LetterTiles286 } from ".";
import { film } from "./film";

registerRoot(single("LetterTiles286", LetterTiles286 as never, film.frames));
