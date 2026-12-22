import { registerRoot } from "remotion";
import { single } from "../single";
import { InfiniteZoom } from ".";
import { DURATION } from "./timing";

registerRoot(single("InfiniteZoom", InfiniteZoom as never, DURATION));
