import { registerRoot } from "remotion";
import { single } from "../single";
import { GoodJar } from ".";
import { DURATION } from "./timing";

registerRoot(single("GoodJar", GoodJar as never, DURATION));
