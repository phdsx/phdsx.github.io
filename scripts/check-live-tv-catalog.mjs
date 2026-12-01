import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseM3u } from '../tools/media/scripts/live-tv-playlists.mjs';
import { chromium } from '../tools/media/service/node_modules/playwright/index.mjs';

const [output, mode] = process.argv.slice(2);
if (!output) throw new Error('Usage: node scripts/check-live-tv-catalog.mjs OUTPUT [--edge]');
const config = JSON.parse(await readFile(new URL('../tools/media/data/live-tv-open-catalog.json', import.meta.url), 'utf8'));
const hls = fileURLToPath(new URL('../assets/vendor/hls.js-1.7.4/hls.min.js', import.meta.url));
const probePage = 'https://phdsx.github.io/.live-tv-browser-check';
const response = await fetch(config.playlist, { signal: AbortSignal.timeout(12000) });
if (!response.ok) throw new Error(`Playlist HTTP ${response.status}`);
const { entries } = parseM3u(await response.text(), response.url);
if (!entries.length) throw new Error('The upstream playlist returned no channels');
const matching = new Set(entries.map(entry => `${entry.tvgId}\n${entry.stream}`));

const browser = await chromium.launch(mode === '--edge' ? { channel: 'msedge', chromiumSandbox: true } : {});
let streams;
try {
  streams = await Promise.all(config.channels.map(async channel => {
    const { id, tvgId, stream } = channel;
    const reference = { id, stream };
    if (!matching.has(`${tvgId}\n${stream}`)) return { ...reference, status: 'missing' };

    const tab = await browser.newPage();
    try {
      const origin = new URL(stream).origin;
      await tab.route('**/*', route => {
        const address = route.request().url();
        if (address === probePage) return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Live TV stream check</title><video muted playsinline></video>' });
        return new URL(address).origin === origin ? route.continue() : route.abort();
      });
      await tab.goto(probePage);
      await tab.addScriptTag({ path: hls });
      const sample = await tab.evaluate(url => new Promise(resolve => {
        const video = document.querySelector('video');
        if (!Hls.isSupported()) { resolve({ status: 'failed' }); return; }
        const player = new Hls({ lowLatencyMode: false });
        const started = performance.now();
        let first;
        let live = false;
        let failed = false;
        player.on(Hls.Events.LEVEL_LOADED, (_, event) => { live = event.details.live; });
        player.on(Hls.Events.ERROR, (_, event) => { if (event.fatal) failed = true; });
        player.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => { failed = true; }));
        player.attachMedia(video);
        player.loadSource(url);
        const timer = setInterval(() => {
          const elapsed = performance.now() - started;
          const frames = video.getVideoPlaybackQuality().totalVideoFrames;
          if (!first && live && video.videoHeight && frames > 10) first = { elapsed, frames, time: video.currentTime };
          const finished = first && elapsed - first.elapsed >= 8000;
          if (!failed && elapsed < 28000 && !finished) return;
          const passed = !failed && live && finished && video.currentTime - first.time >= 6 && frames - first.frames >= 60;
          const result = passed ? { status: 'passed', height: video.videoHeight, startupMs: Math.round(first.elapsed) } : { status: 'failed' };
          clearInterval(timer);
          player.destroy();
          resolve(result);
        }, 200);
      }), stream);
      return { ...reference, ...sample };
    } catch (error) {
      console.warn(`${id}: ${error.message}`);
      return { ...reference, status: 'failed' };
    } finally {
      await tab.close();
    }
  }));
} finally {
  await browser.close();
}

if (streams.some(stream => stream.status === 'failed') && !streams.some(stream => stream.status === 'passed')) {
  throw new Error('No matching streams played. The previous directory is still available.');
}
await mkdir(dirname(output), { recursive: true });
await writeFile(`${output}.tmp`, JSON.stringify({ checkedAt: new Date().toISOString(), streams }, null, 2) + '\n');
await rename(`${output}.tmp`, output);
for (const stream of streams) console.log(stream.id, stream.status, stream.height ?? '');
