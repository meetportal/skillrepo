import { registerRoot } from "remotion";
import { single } from "../single";
import { AapkaBhejneWala } from ".";
import { film } from "./film";

registerRoot(single("AapkaBhejneWala", AapkaBhejneWala as never, film.frames));
