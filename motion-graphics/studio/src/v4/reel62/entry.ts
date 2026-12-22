import { registerRoot } from "remotion";
import { single } from "../single";
import { ClayHouse } from "./index";
import { DURATION } from "./timing";

registerRoot(single("ClayHouse", ClayHouse as never, DURATION));
