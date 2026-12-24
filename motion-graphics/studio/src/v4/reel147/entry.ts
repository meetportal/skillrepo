import { registerRoot } from "remotion";
import { single } from "../single";
import { MuseumPiece } from ".";
import { DURATION } from "./timing";

registerRoot(single("MuseumPiece", MuseumPiece as never, DURATION));
