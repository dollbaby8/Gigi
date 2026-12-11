import type React from "react";
import { Interactive } from "remotion";
import { fontFamily } from "./fonts";

const TitleInner = ({
  children,
  style,
}: {
  readonly children: React.ReactNode;
  readonly style: React.CSSProperties;
}) => <div style={{ fontFamily, margin: 0, ...style }}>{children}</div>;

export const Title = Interactive.create({
  Component: TitleInner,
  layout: "none",
  schema: {
    ...Interactive.textSchema,
    ...Interactive.childrenSchema,
  },
});
