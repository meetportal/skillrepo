import { registerRoot } from "remotion";
import { single } from "../single";
import { SomeAssembly } from ".";
import { DURATION } from "./timing";

registerRoot(single("SomeAssembly", SomeAssembly as never, DURATION));
