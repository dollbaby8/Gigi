import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Title } from "./Title";

const TitleSceneInner = ({
  headline,
  subline,
  accentColor,
}: {
  readonly headline: string;
  readonly subline: string;
  readonly accentColor: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Interactive.Div
        name="Accent bar"
        style={{
          width: 160,
          height: 10,
          backgroundColor: accentColor,
          borderRadius: 5,
          marginBottom: 40,
          scale: interpolate(frame, [0, 0.6 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      <Title
        name="Headline"
        style={{
          fontSize: 120,
          fontWeight: 800,
          color: "#ffffff",
          lineHeight: 1.05,
          letterSpacing: -2,
          textAlign: "center",
          maxWidth: 1500,
          opacity: interpolate(frame, [0.2 * fps, 1 * fps], [0, 1], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0.2 * fps, 1 * fps],
            ["0px 60px", "0px 0px"],
            {
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        {headline}
      </Title>
      <Title
        name="Subline"
        style={{
          fontSize: 52,
          fontWeight: 400,
          color: accentColor,
          marginTop: 36,
          textAlign: "center",
          maxWidth: 1400,
          opacity: interpolate(frame, [0.9 * fps, 1.6 * fps], [0, 1], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0.9 * fps, 1.6 * fps],
            ["0px 40px", "0px 0px"],
            {
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        {subline}
      </Title>
    </>
  );
};

export const TitleScene = Interactive.create({
  Component: TitleSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    headline: { type: "string", default: "", description: "Headline" },
    subline: { type: "string", default: "", description: "Subline" },
    accentColor: {
      type: "color",
      default: "#c9a24a",
      description: "Accent color",
    },
  },
});
