import { registerRoot } from "remotion";
import { single } from "../single";
import { MarkerBoardGalti } from ".";
import { DURATION } from "./timing";

registerRoot(single("MarkerBoardGalti", MarkerBoardGalti as never, DURATION));
