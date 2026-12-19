import { Img, staticFile } from "remotion";

export const Logo: React.FC<{ variant: "white" | "color"; width: number; style?: React.CSSProperties }> = ({
  variant,
  width,
  style,
}) => <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ width, height: "auto", display: "block", ...style }} />;
