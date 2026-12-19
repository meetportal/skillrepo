import { registerRoot } from "remotion";
import { single } from "../single";
import { LaunchFilm } from ".";
import { DURATION } from "./timing";

registerRoot(single("LaunchFilm", LaunchFilm as never, DURATION));
