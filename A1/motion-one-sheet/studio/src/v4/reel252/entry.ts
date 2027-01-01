import { registerRoot } from "remotion";
import { single } from "../single";
import { PleaseReviewThisCard } from ".";
import { film } from "./film";

registerRoot(single("PleaseReviewThisCard", PleaseReviewThisCard as never, film.frames));
