import type { FC } from "react";
import { LiveEdit } from "../kits/live-edit";
import { film } from "./film";

export const Apology: FC = () => <LiveEdit film={film} />;
