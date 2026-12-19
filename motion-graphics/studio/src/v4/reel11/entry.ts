import { registerRoot } from "remotion";
import { single } from "../single";
import { ClayDiorama } from "./index";
import { DURATION } from "./timing";

registerRoot(single("ClayDiorama", ClayDiorama as never, DURATION));
