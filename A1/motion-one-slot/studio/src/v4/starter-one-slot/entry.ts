import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterOneSlot } from ".";
import { film } from "./film";

registerRoot(single("StarterOneSlot", StarterOneSlot as never, film.frames));
