import { registerRoot } from "remotion";
import { single } from "../single";
import { ThePartNobody } from ".";
import { film } from "./film";

registerRoot(single("ThePartNobody", ThePartNobody as never, film.frames));
