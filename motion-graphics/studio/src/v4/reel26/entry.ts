import { registerRoot } from "remotion";
import { single } from "../single";
import { WeatherMap } from ".";
import { DURATION } from "./timing";

registerRoot(single("WeatherMap", WeatherMap as never, DURATION));
