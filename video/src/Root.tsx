import { Composition, Folder } from "remotion";
import { BulletScene } from "./BulletScene";
import { DeadlineScene } from "./DeadlineScene";
import { KnowYourRights } from "./KnowYourRights";
import { Title } from "./Title";
import { TitleScene } from "./TitleScene";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="KnowYourRights"
        component={KnowYourRights}
        durationInFrames={495}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="Scenes">
        <Composition
          id="TitleScene"
          component={TitleScene}
          durationInFrames={120}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            headline: "Fired for speaking up?",
            subline: "Retaliation is illegal. Know your rights.",
            accentColor: "#c9a24a",
            style: {
              backgroundColor: "#0b1f3a",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            },
          }}
        />
        <Composition
          id="BulletScene"
          component={BulletScene}
          durationInFrames={180}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            heading: "Your employer can't punish you for:",
            style: {
              backgroundColor: "#0b1f3a",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-start",
              padding: "100px 200px",
            },
          }}
        />
        <Composition
          id="DeadlineScene"
          component={DeadlineScene}
          durationInFrames={120}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            bigNumber: "180 days",
            caption:
              "Deadlines to file a charge can be this short. Don't wait.",
            style: {
              backgroundColor: "#0b1f3a",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            },
          }}
        />
      </Folder>
      <Folder name="Elements">
        <Composition
          id="Title"
          component={Title}
          durationInFrames={90}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            children: "Fired for speaking up?",
            style: {
              fontSize: 120,
              fontWeight: 800,
              color: "#ffffff",
            },
          }}
        />
      </Folder>
    </>
  );
};
