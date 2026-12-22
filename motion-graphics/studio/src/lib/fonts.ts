import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const faces: { family: string; file: string; weight: string; style: "normal" | "italic" }[] = [
  { family: "Poppins", file: "Poppins-Medium.ttf", weight: "500", style: "normal" },
  { family: "Poppins", file: "Poppins-SemiBold.ttf", weight: "600", style: "normal" },
  { family: "Poppins", file: "Poppins-Bold.ttf", weight: "700", style: "normal" },
  { family: "Poppins", file: "Poppins-ExtraBold.ttf", weight: "800", style: "normal" },
  { family: "Poppins", file: "Poppins-Black.ttf", weight: "900", style: "normal" },
  { family: "Lora", file: "Lora-SemiBoldItalic.ttf", weight: "600", style: "italic" },
  { family: "Lora", file: "Lora-BoldItalic.ttf", weight: "700", style: "italic" },
  { family: "Geist", file: "r6-Geist-Variable.ttf", weight: "100 900", style: "normal" },
  { family: "Inter", file: "r6-Inter-Variable.ttf", weight: "100 900", style: "normal" },
  { family: "Instrument Serif", file: "r6-InstrumentSerif-Regular.ttf", weight: "400", style: "normal" },
  { family: "Instrument Serif", file: "r6-InstrumentSerif-Italic.ttf", weight: "400", style: "italic" },
  { family: "Kalam", file: "r6-Kalam-Regular.ttf", weight: "400", style: "normal" },
  { family: "Kalam", file: "r6-Kalam-Bold.ttf", weight: "700", style: "normal" },
];

export const fontsReady = Promise.all(
  faces.map((f) => loadFont({ family: f.family, url: staticFile(`fonts/${f.file}`), weight: f.weight, style: f.style })),
);
