import { registerRoot } from "remotion";
import { single } from "../single";
import { SankrantiKiChhat } from ".";
import { film } from "./film";

registerRoot(single("SankrantiKiChhat", SankrantiKiChhat as never, film.frames));
