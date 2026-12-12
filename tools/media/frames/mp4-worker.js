import '../../../assets/apps/locales.js?v=20261212c';
import { remuxMp4 } from "./mp4-mux.js?v=20261212c";

self.onmessage = async ({ data: { video, audio } }) => {
  try {
    const blob = await remuxMp4(video, audio);
    self.postMessage({ blob });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
