import { registerRoot } from "remotion";
import { single } from "../single";
import { PaperZine } from ".";
import { DURATION } from "./timing";

registerRoot(single("PaperZine", PaperZine as never, DURATION));
