import { registerRoot } from "remotion";
import { single } from "../single";
import { EvidenceBoard } from ".";
import { DURATION } from "./timing";

registerRoot(single("EvidenceBoard", EvidenceBoard as never, DURATION));
