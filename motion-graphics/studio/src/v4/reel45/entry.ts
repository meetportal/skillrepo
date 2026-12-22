import { registerRoot } from "remotion";
import { single } from "../single";
import { WordGuess } from ".";
import { DURATION } from "./timing";

registerRoot(single("WordGuess", WordGuess as never, DURATION));
