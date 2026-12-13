import { Composition, Folder, Still } from "remotion";
import { Saved } from "./episodes/ep07-saved/Saved";
import { DURATION as SAVED_DURATION } from "./episodes/ep07-saved/timeline";
import { UmbrellaDuty } from "./episodes/ep08-umbrella-duty/UmbrellaDuty";
import { DURATION as UMBRELLA_DURATION } from "./episodes/ep08-umbrella-duty/timeline";
import { BigBounce } from "./episodes/ep09-big-bounce/BigBounce";
import { DURATION as BOUNCE_DURATION } from "./episodes/ep09-big-bounce/timeline";
import { OneFlare } from "./episodes/ep10-one-flare/OneFlare";
import { DURATION as FLARE_DURATION } from "./episodes/ep10-one-flare/timeline";
import { WrongDoor } from "./episodes/ep11-wrong-door/WrongDoor";
import { RightThere } from "./episodes/ep12-right-there/RightThere";
import { WetFloor } from "./episodes/ep14-wet-floor/WetFloor";
import { DURATION as WET_DURATION } from "./episodes/ep14-wet-floor/timeline";
import { StaticZap } from "./episodes/ep13-static-zap/StaticZap";
import { FrozenTurkey, FrozenTurkeyThumb, S01_DURATION } from "./episodes/s01-frozen-turkey/FrozenTurkey";
import { Shiver, S02_DURATION } from "./episodes/s02-shiver/Shiver";
import { HotLaptop, S03_DURATION } from "./episodes/s03-hot-laptop/HotLaptop";
import { DURATION as ZAP_DURATION } from "./episodes/ep13-static-zap/timeline";
import { DURATION as POOL_DURATION } from "./episodes/ep12-right-there/timeline";
import { DURATION as DOOR_DURATION } from "./episodes/ep11-wrong-door/timeline";
import { CastSheet } from "./rig2d/CastSheet";
import { FlatSheet } from "./rig2d/FlatSheet";
import { CastSheet3D, LookBeach, LookPark, LookStreet } from "./world3d/LookSheet";
import { ChannelAvatar, ChannelBanner, ChannelBannerSafeArea } from "./channel/ChannelArt";
import { TheButton } from "./episodes/ep01-the-button/TheButton";
import { FiveMoreMinutes } from "./episodes/ep02-five-more-minutes/FiveMoreMinutes";
import { TheShortcut } from "./episodes/ep03-the-shortcut/TheShortcut";
import { TheBoulder } from "./episodes/ep04-the-boulder/TheBoulder";
import { DURATION as BOULDER_DURATION } from "./episodes/ep04-the-boulder/timeline";
import { SpacedOut } from "./episodes/ep05-spaced-out/SpacedOut";
import { DURATION as SPACE_DURATION } from "./episodes/ep05-spaced-out/timeline";
import { TheJar } from "./episodes/ep06-the-jar/TheJar";
import { DURATION as JAR_DURATION } from "./episodes/ep06-the-jar/timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TheButton"
        component={TheButton}
        durationInFrames={45 * 30}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FiveMoreMinutes"
        component={FiveMoreMinutes}
        durationInFrames={Math.round(34.5 * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TheShortcut"
        component={TheShortcut}
        durationInFrames={38 * 30}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TheBoulder"
        component={TheBoulder}
        durationInFrames={Math.round(BOULDER_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SpacedOut"
        component={SpacedOut}
        durationInFrames={Math.round(SPACE_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TheJar"
        component={TheJar}
        durationInFrames={Math.round(JAR_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Saved"
        component={Saved}
        durationInFrames={Math.round(SAVED_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="UmbrellaDuty"
        component={UmbrellaDuty}
        durationInFrames={Math.round(UMBRELLA_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BigBounce"
        component={BigBounce}
        durationInFrames={Math.round(BOUNCE_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneFlare"
        component={OneFlare}
        durationInFrames={Math.round(FLARE_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WrongDoor"
        component={WrongDoor}
        durationInFrames={Math.round(DOOR_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RightThere"
        component={RightThere}
        durationInFrames={Math.round(POOL_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WetFloor"
        component={WetFloor}
        durationInFrames={Math.round(WET_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="StaticZap"
        component={StaticZap}
        durationInFrames={Math.round(ZAP_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FrozenTurkey"
        component={FrozenTurkey}
        durationInFrames={Math.round(S01_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Still id="FrozenTurkeyThumb" component={FrozenTurkeyThumb} width={1080} height={1920} />
      <Composition
        id="HotLaptop"
        component={HotLaptop}
        durationInFrames={Math.round(S03_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Shiver"
        component={Shiver}
        durationInFrames={Math.round(S02_DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Folder name="LookFlat">
        <Still id="FlatSheet" component={FlatSheet} width={1080} height={1920} />
      </Folder>
      <Folder name="Look3D">
        <Still id="CastSheet3D" component={CastSheet3D} width={1080} height={1920} />
        <Still id="LookBeach" component={LookBeach} width={1080} height={1920} />
        <Still id="LookPark" component={LookPark} width={1080} height={1920} />
        <Still id="LookStreet" component={LookStreet} width={1080} height={1920} />
      </Folder>
      <Folder name="Rig2D">
        <Still id="CastSheet" component={CastSheet} width={1080} height={1920} />
      </Folder>
      <Folder name="Channel">
        <Still id="ChannelAvatar" component={ChannelAvatar} width={800} height={800} />
        <Still id="ChannelBanner" component={ChannelBanner} width={2560} height={1440} />
        <Still id="ChannelBannerSafeArea" component={ChannelBannerSafeArea} width={2560} height={1440} />
      </Folder>
    </>
  );
};
