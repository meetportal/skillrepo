import { registerRoot } from "remotion";
import { single } from "../single";
import { LastPiece } from ".";
import { DURATION } from "./timing";

registerRoot(single("LastPiece", LastPiece as never, DURATION));
