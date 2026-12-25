import { registerRoot } from "remotion";
import { single } from "../single";
import { EveryTile } from ".";
import { DURATION } from "./timing";

registerRoot(single("EveryTile", EveryTile as never, DURATION));
