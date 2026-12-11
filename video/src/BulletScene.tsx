import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "./fonts";
import { Title } from "./Title";

const BulletSceneInner = ({ heading }: { readonly heading: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Title
        name="Heading"
        style={{
          fontSize: 84,
          fontWeight: 800,
          color: "#ffffff",
          letterSpacing: -1,
          marginBottom: 60,
          opacity: interpolate(frame, [0, 0.6 * fps], [0, 1], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {heading}
      </Title>
      <Interactive.Div
        name="Bullet 1"
        style={{
          fontFamily,
          fontSize: 56,
          fontWeight: 600,
          color: "#ffffff",
          backgroundColor: "#16315c",
          borderLeft: "12px solid #c9a24a",
          padding: "28px 48px",
          borderRadius: 8,
          marginBottom: 28,
          width: 1300,
          opacity: interpolate(frame, [0.8 * fps, 1.4 * fps], [0, 1], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0.8 * fps, 1.4 * fps],
            ["-80px 0px", "0px 0px"],
            {
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        Reporting discrimination or harassment
      </Interactive.Div>
      <Interactive.Div
        name="Bullet 2"
        style={{
          fontFamily,
          fontSize: 56,
          fontWeight: 600,
          color: "#ffffff",
          backgroundColor: "#16315c",
          borderLeft: "12px solid #c9a24a",
          padding: "28px 48px",
          borderRadius: 8,
          marginBottom: 28,
          width: 1300,
          opacity: interpolate(frame, [1.5 * fps, 2.1 * fps], [0, 1], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [1.5 * fps, 2.1 * fps],
            ["-80px 0px", "0px 0px"],
            {
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        Filing a wage or safety complaint
      </Interactive.Div>
      <Interactive.Div
        name="Bullet 3"
        style={{
          fontFamily,
          fontSize: 56,
          fontWeight: 600,
          color: "#ffffff",
          backgroundColor: "#16315c",
          borderLeft: "12px solid #c9a24a",
          padding: "28px 48px",
          borderRadius: 8,
          width: 1300,
          opacity: interpolate(frame, [2.2 * fps, 2.8 * fps], [0, 1], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [2.2 * fps, 2.8 * fps],
            ["-80px 0px", "0px 0px"],
            {
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        Refusing to break the law
      </Interactive.Div>
    </>
  );
};

export const BulletScene = Interactive.create({
  Component: BulletSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    heading: { type: "string", default: "", description: "Heading" },
  },
});
