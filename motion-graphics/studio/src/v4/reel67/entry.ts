import { registerRoot } from "remotion";
import { single } from "../single";
import { VoiceNotes } from ".";
import { DURATION } from "./timing";

registerRoot(single("VoiceNotes", VoiceNotes as never, DURATION));
