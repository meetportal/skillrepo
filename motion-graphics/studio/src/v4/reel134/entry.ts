import { registerRoot } from "remotion";
import { single } from "../single";
import { ThreeCards } from ".";
import { DURATION } from "./timing";

registerRoot(single("ThreeCards", ThreeCards as never, DURATION));
