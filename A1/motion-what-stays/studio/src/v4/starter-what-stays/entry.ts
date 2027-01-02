import { registerRoot } from "remotion";
import { single } from "../single";
import { WhatStaysStarter } from ".";
import { film } from "./film";

registerRoot(single("WhatStaysStarter", WhatStaysStarter as never, film.frames));
