import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainCardsHinglish } from ".";
import { film } from "./film";

registerRoot(single("PlainCardsHinglish", PlainCardsHinglish as never, film.frames));
