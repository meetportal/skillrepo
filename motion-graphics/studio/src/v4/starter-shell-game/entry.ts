import { registerRoot } from "remotion";
import { single } from "../single";
import { ShellGame } from ".";
import { DURATION } from "./timing";

registerRoot(single("ShellGame", ShellGame as never, DURATION));
