import { registerRoot } from "remotion";
import { single } from "../single";
import { MarbleJar } from ".";
import { DURATION } from "./timing";

registerRoot(single("MarbleJar", MarbleJar as never, DURATION));
