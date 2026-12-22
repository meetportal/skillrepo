import { registerRoot } from "remotion";
import { single } from "../single";
import { BucketBoard } from ".";
import { DURATION } from "./timing";

registerRoot(single("BucketBoard", BucketBoard as never, DURATION));
