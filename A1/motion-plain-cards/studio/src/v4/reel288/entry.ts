import { registerRoot } from "remotion";
import { single } from "../single";
import { PlainCardsEnglish } from ".";
import { film } from "./film";

registerRoot(single("PlainCardsEnglish", PlainCardsEnglish as never, film.frames));
