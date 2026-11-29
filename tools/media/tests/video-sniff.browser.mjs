// Run with the video service's Playwright Chromium installed.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { siteResponse, startServer } from '../../../scripts/serve-site.mjs';
import { createVideoService } from '../service/video-service.mjs';
import { sniffPage } from '../service/sniff-page.mjs';
import { createSniffWorker } from '../service/cloudflare/index.mjs';
import { chromium } from '../service/node_modules/playwright/index.mjs';

const origin = 'https://player.example.org';
const fixture = new Map([
  ['/watch', ['text/html', '<iframe src="/embed"></iframe>']],
  ['/embed', ['text/html', '<video preload="none" src="/clip.mp4"></video><script>setTimeout(() => fetch("/manifest"), 100)</script>']],
  ['/clip.mp4', ['video/mp4', '']],
  ['/stream', ['application/vnd.apple.mpegurl', '#EXTM3U']],
]);
async function open(value) {
  assert.equal(new URL(value).origin, origin);
  if (new URL(value).pathname === '/short') {
    return Object.assign(Readable.from([]), { headers: { location: '/watch' }, statusCode: 302 });
  }
  if (new URL(value).pathname === '/manifest') {
    return Object.assign(Readable.from([]), { headers: { location: '/stream?token=a%2Bb' }, statusCode: 302 });
  }
  const entry = fixture.get(new URL(value).pathname);
  return Object.assign(Readable.from([Buffer.from(entry?.[1] || '')]), {
    headers: { 'content-type': entry?.[0] || 'text/plain' }, statusCode: entry ? 200 : 404,
  });
}

const service = createVideoService({ sniff: (url, options) => sniffPage(url, { ...options, open }) });
const browser = await chromium.launch({ channel: 'chromium', chromiumSandbox: true });
const server = startServer(0);
await once(server, 'listening');
let workerServer, hostedSite;
try {
  const site = 'http://127.0.0.1:' + server.address().port;
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let backend = true, requests = 0;
  const slowRequest = Promise.withResolvers();
  const releaseSlow = Promise.withResolvers();
  await page.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === site && url.pathname.endsWith('/api/sniff')) {
      requests++;
      if (req.postDataJSON().url === origin + '/slow') {
        slowRequest.resolve();
        await releaseSlow.promise;
        return route.fulfill({ json: { sources: [{ url: origin + '/stale.mp4', format: 'MP4' }] } }).catch(() => {});
      }
      if (!backend) return route.fulfill({ status: 405 });
      const response = await service(new Request(url, { method: 'POST', headers: req.headers(), body: req.postData() }));
      return route.fulfill({ status: response.status, contentType: 'application/json', body: await response.text() });
    }
    if (url.origin === origin && !backend) {
      return route.fulfill({ contentType: 'text/html', headers: { 'access-control-allow-origin': '*' },
        body: url.pathname === '/empty' ? '<p>No video</p>' : '<base href="/assets/"><video><source src="a.webm"></video><a href="a.webm">WebM</a><script>throw Error("inert")</script>' });
    }
    return url.origin === site ? route.continue() : route.abort();
  });
  await page.goto(site + '/tools/media/vip-video-parser.html');
  const input = page.locator('#video-url');
  const links = page.locator('#sources a');
  async function paste(value) {
    await page.evaluate(value => navigator.clipboard.writeText(value), value);
    await input.focus();
    await input.press('Control+v');
  }
  await paste(origin + '/short');
  await links.nth(1).waitFor({ timeout: 35000 });
  assert.deepEqual((await links.allTextContents()).sort(), [origin + '/clip.mp4', origin + '/stream?token=a%2Bb']);
  assert.equal(requests, 1);
  await page.locator('#sources button').first().click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await links.first().textContent());

  backend = false;
  await paste(origin + '/static');
  await page.getByRole('link', { name: origin + '/assets/a.webm', exact: true }).waitFor();
  assert.equal(await links.count(), 1);
  await paste(origin + '/empty');
  await page.getByText('网页源码中未找到视频。', { exact: true }).waitFor();
  assert.equal(await links.count(), 0);
  assert.ok(await page.locator('#local-help').isVisible());
  await paste('invalid');
  await page.getByText('请粘贴完整的 HTTP 或 HTTPS 网页地址。').waitFor();
  await paste(origin + '/slow');
  await slowRequest.promise;
  await paste(origin + '/direct.m3u8?quality=best');
  releaseSlow.resolve();
  await links.first().waitFor();
  assert.equal(await links.first().getAttribute('href'), origin + '/direct.m3u8?quality=best');
  assert.equal(requests, 4);
  assert.deepEqual(errors, []);
  console.log('Local browser check passed: native paste, iframe sources, copy, fallback, deduplication, empty state and direct links.');

  const worker = createSniffWorker({
    launchBrowser: () => chromium.launch({
      channel: 'chromium', chromiumSandbox: true, proxy: { server: 'http://127.0.0.1:1' },
    }),
    async open(url) {
      const upstream = await open(url);
      return {
        status: upstream.statusCode, headers: upstream.headers,
        read: () => upstream.toArray().then(chunks => Buffer.concat(chunks)),
        close: () => upstream.destroy(),
      };
    },
  });
  const methods = [];
  const versions = [];
  workerServer = createServer(async (incoming, outgoing) => {
    methods.push(incoming.method);
    const request = new Request('http://127.0.0.1' + incoming.url, {
      method: incoming.method, headers: incoming.headers,
      ...(incoming.method === 'POST' ? { body: Readable.toWeb(incoming), duplex: 'half' } : {}),
    });
    const response = await worker.fetch(request, {
      SITE_ORIGIN: 'http://127.0.0.1:' + hostedSite.address().port, SNIFF_LIMIT: { limit: async () => ({ success: true }) },
    });
    versions.push(response.status);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(await response.text());
  }).listen(0, '127.0.0.1');
  await once(workerServer, 'listening');
  const endpoint = 'http://127.0.0.1:' + workerServer.address().port + '/tools/media/video/api/sniff';
  const html = await readFile(new URL('../vip-video-parser.html', import.meta.url), 'utf8');
  const hostedHtml = html
    .replace(/<script type="text\/javascript">[\s\S]*?<\/script>/, '')
    .replace('name="video-sniff-endpoint" content=""', 'name="video-sniff-endpoint" content="' + endpoint + '"');
  hostedSite = createServer(async (incoming, outgoing) => {
    const request = new Request('http://127.0.0.1' + incoming.url);
    const response = new URL(request.url).pathname.endsWith('/vip-video-parser.html')
      ? new Response(hostedHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
      : await siteResponse(request);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  }).listen(0, '127.0.0.1');
  await once(hostedSite, 'listening');
  const failed = [];
  page.on('requestfailed', req => { if (req.url() === endpoint) failed.push(req.failure()); });
  await page.unroute('**/*');
  await page.goto('http://127.0.0.1:' + hostedSite.address().port + '/tools/media/vip-video-parser.html', { waitUntil: 'domcontentloaded' });
  await paste(origin + '/short');
  try {
    await links.nth(1).waitFor({ timeout: 30000 });
  } catch (error) {
    throw new Error('Hosted paste did not return both sources. ' + await page.locator('#status').textContent() + ' API: ' + methods + ' ' + versions + ' ' + JSON.stringify(failed), { cause: error });
  }
  assert.deepEqual((await links.allTextContents()).sort(), [origin + '/clip.mp4', origin + '/stream?token=a%2Bb']);
  assert.deepEqual(methods, ['OPTIONS', 'POST']);
  assert.equal((await fetch(endpoint, { method: 'OPTIONS', headers: { Origin: 'https://other.example' } })).status, 403);
  console.log('Hosted API check passed: real CORS preflight, paste and dynamic sources');
} finally {
  await browser.close();
  hostedSite?.closeAllConnections();
  hostedSite?.close();
  workerServer?.closeAllConnections();
  workerServer?.close();
  server.closeAllConnections();
  server.close();
}
