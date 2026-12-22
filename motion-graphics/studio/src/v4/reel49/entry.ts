import { registerRoot } from "remotion";
import { single } from "../single";
import { GpsReroute } from ".";
import { DURATION } from "./timing";

registerRoot(single("GpsReroute", GpsReroute as never, DURATION));
