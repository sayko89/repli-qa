import { Composition } from "remotion";
import catalog from "../../catalog.json";
import metrics from "../data/metrics.json";
import { BeklemeDongusu, LOOP_FRAMES } from "./BeklemeDongusu";
import { DemoKartlari, demoDuration } from "./DemoKartlari";

export const FPS = 30;

export const Root = () => (
  <>
    <Composition id="BeklemeDongusu" component={BeklemeDongusu} durationInFrames={LOOP_FRAMES} fps={FPS}
      width={1280} height={720} defaultProps={{ catalog }} />
    <Composition id="DemoKartlari" component={DemoKartlari} durationInFrames={demoDuration(catalog)} fps={FPS}
      width={1920} height={1080} defaultProps={{ catalog, metrics }} />
  </>
);
