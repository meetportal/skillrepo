import { registerRoot } from "remotion";
import { single } from "../single";
import { CityJam } from ".";
import { DURATION } from "./timing";

registerRoot(single("CityJam", CityJam as never, DURATION));
