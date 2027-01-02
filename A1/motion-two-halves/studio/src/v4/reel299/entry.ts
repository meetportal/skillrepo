import { registerRoot } from "remotion";
import { single } from "../single";
import { TwoHalvesHinglish } from ".";
import { film } from "./film";

registerRoot(single("TwoHalvesHinglish", TwoHalvesHinglish as never, film.frames));
