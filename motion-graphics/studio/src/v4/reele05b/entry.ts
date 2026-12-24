import { registerRoot } from "remotion";
import { single } from "../single";
import { ChatStory } from ".";
import { DURATION } from "./timing";

registerRoot(single("TeamChat", ChatStory as never, DURATION));
