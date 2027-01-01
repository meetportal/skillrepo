import { registerRoot } from "remotion";
import { single } from "../../../single";
import { Gallery } from ".";
import { film } from "./film";

registerRoot(single("WordWeightGallery", Gallery as never, film.frames));
