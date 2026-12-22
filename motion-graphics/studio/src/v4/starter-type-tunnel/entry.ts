import { registerRoot } from "remotion";
import { single } from "../single";
import { TypeTunnel } from ".";
import { DURATION } from "./timing";

registerRoot(single("TypeTunnel", TypeTunnel as never, DURATION));
