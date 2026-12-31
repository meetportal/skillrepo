import { registerRoot } from "remotion";
import { single } from "../../single";
import { VoiceLineGallery } from "./gallery-sheet";

registerRoot(single("VoiceLineGallery", VoiceLineGallery as never, 120));
