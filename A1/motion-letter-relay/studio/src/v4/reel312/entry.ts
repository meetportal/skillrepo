import { registerRoot } from "remotion";
import { single } from "../single";
import { LetterRelayRoad } from ".";
import { film } from "./film";

registerRoot(single("LetterRelayRoad", LetterRelayRoad as never, film.frames));
