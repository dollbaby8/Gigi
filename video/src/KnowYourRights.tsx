import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { useVideoConfig } from "remotion";
import { BulletScene } from "./BulletScene";
import { DeadlineScene } from "./DeadlineScene";
import { TitleScene } from "./TitleScene";

export const KnowYourRights = () => {
  const { fps } = useVideoConfig();

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="Opening" durationInFrames={4 * fps}>
        <TitleScene
          headline="Fired for speaking up?"
          subline="Retaliation is illegal. Know your rights."
          accentColor="#c9a24a"
          style={{
            backgroundColor: "#0b1f3a",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: 100,
          }}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence
        name="Protected activity"
        durationInFrames={6 * fps}
      >
        <BulletScene
          heading="Your employer can't punish you for:"
          style={{
            backgroundColor: "#0b1f3a",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "flex-start",
            padding: "100px 200px",
          }}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence name="Deadline" durationInFrames={4 * fps}>
        <DeadlineScene
          bigNumber="180 days"
          caption="Deadlines to file a charge can be this short. Don't wait."
          style={{
            backgroundColor: "#0b1f3a",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: 100,
          }}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence name="Closing" durationInFrames={4 * fps}>
        <TitleScene
          headline="Free legal help for Texas workers."
          subline="Reach out before the clock runs out."
          accentColor="#0b1f3a"
          style={{
            backgroundColor: "#c9a24a",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: 100,
          }}
        />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
