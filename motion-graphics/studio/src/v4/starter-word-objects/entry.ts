import { registerRoot } from "remotion";
import { filmRoot } from "../kits/word-objects-root";
import { StarterWordObjects } from ".";
import film from "./film.json";

registerRoot(filmRoot(StarterWordObjects, film.cards));
