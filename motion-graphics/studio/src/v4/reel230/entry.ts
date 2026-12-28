import { registerRoot } from "remotion";
import { filmRoot } from "../kits/word-objects-root";
import { WordObjectsFilm } from ".";
import film from "./film.json";

registerRoot(filmRoot(WordObjectsFilm, film.cards));
