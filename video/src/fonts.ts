import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const fontFamily = "Inter";

await Promise.all([
  loadFont({
    family: fontFamily,
    url: staticFile("fonts/Inter-400.ttf"),
    weight: "400",
  }),
  loadFont({
    family: fontFamily,
    url: staticFile("fonts/Inter-600.ttf"),
    weight: "600",
  }),
  loadFont({
    family: fontFamily,
    url: staticFile("fonts/Inter-800.ttf"),
    weight: "800",
  }),
]);
