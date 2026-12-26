import { registerRoot } from "remotion";
import { single } from "../single";
import { RaatKeDoBaje } from ".";
import { DURATION } from "./timing";

registerRoot(single("RaatKeDoBaje", RaatKeDoBaje as never, DURATION));
