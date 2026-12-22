import { registerRoot } from "remotion";
import { single } from "../single";
import { EmailClinic } from ".";
import { DURATION } from "./timing";

registerRoot(single("EmailClinic", EmailClinic as never, DURATION));
