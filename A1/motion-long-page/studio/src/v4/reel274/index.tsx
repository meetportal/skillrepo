import type React from "react";
import { useCurrentFrame } from "remotion";
import { Page } from "../kits/long-page";
import { film } from "./film";

export const ThePartNobody: React.FC = () => <Page film={film} f={useCurrentFrame()} />;
