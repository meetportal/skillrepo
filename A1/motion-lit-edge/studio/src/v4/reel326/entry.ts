import { registerRoot } from "remotion";
import { single } from "../single";
import { LitEdge326 } from ".";
import { film } from "./film";

registerRoot(single("LitEdge326", LitEdge326 as never, film.frames));
