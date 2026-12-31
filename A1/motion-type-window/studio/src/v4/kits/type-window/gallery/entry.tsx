import React from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../../single";
import { Windows } from "..";
import { film } from "./film";

registerRoot(single("WindowGallery", () => <Windows film={film} f={useCurrentFrame()} />, film.frames));
