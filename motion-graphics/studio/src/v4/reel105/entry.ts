import { registerRoot } from "remotion";
import { single } from "../single";
import { ServiceAnnouncement } from ".";
import { DURATION } from "./timing";

registerRoot(single("ServiceAnnouncement", ServiceAnnouncement as never, DURATION));
