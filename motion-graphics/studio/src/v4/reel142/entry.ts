import { registerRoot } from "remotion";
import { single } from "../single";
import { YourYear } from ".";
import { DURATION } from "./timing";

registerRoot(single("YourYear", YourYear as never, DURATION));
