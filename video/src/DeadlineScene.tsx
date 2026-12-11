import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Title } from "./Title";

const DeadlineSceneInner = ({
  bigNumber,
  caption,
}: {
  readonly bigNumber: string;
  readonly caption: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Title
        name="Big number"
        style={{
          fontSize: 260,
          fontWeight: 800,
          color: "#c9a24a",
          lineHeight: 1,
          letterSpacing: -8,
          scale: interpolate(frame, [0, 0.8 * fps], [0.6, 1], {
            easing: Easing.spring({ damping: 200 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {bigNumber}
      </Title>
      <Title
        name="Caption"
        style={{
          fontSize: 60,
          fontWeight: 600,
          color: "#ffffff",
          textAlign: "center",
          maxWidth: 1400,
          marginTop: 40,
          lineHeight: 1.2,
          opacity: interpolate(frame, [0.7 * fps, 1.3 * fps], [0, 1], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0.7 * fps, 1.3 * fps],
            ["0px 40px", "0px 0px"],
            {
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        {caption}
      </Title>
    </>
  );
};

export const DeadlineScene = Interactive.create({
  Component: DeadlineSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    bigNumber: { type: "string", default: "", description: "Big number" },
    caption: { type: "string", default: "", description: "Caption" },
  },
});
