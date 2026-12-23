import { registerRoot } from "remotion";
import { single } from "../single";
import { Kanche } from ".";
import { DURATION } from "./timing";

registerRoot(single("Kanche", Kanche as never, DURATION));
