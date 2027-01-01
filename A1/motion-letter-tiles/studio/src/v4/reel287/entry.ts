import { registerRoot } from "remotion";
import { single } from "../single";
import { LetterTiles287 } from ".";
import { film } from "./film";

registerRoot(single("LetterTiles287", LetterTiles287 as never, film.frames));
