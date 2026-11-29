import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { gzipSync } from 'node:zlib';
import { addSource, videoFormat } from '../scripts/video-sources.mjs';
import { isPublicAddress, publicPageUrl, readResourceBody } from '../service/public-page.mjs';
import { createVideoService } from '../service/video-service.mjs';

test('media candidates retain signed queries, resolve relative URLs and exclude blob URLs and segments', () => {
  const sources = new Map();
  const base = 'https://media.example/watch/';
  for (const value of ['../a.m3u8?sig=x%2By#stream', '/a.m3u8?sig=x%2By', 'blob:https://media.example/id', '/chunk.ts']) {
    addSource(sources, { value }, base);
  }
  addSource(sources, { value: '/stream?id=1', type: 'video/webm; codecs=vp9' }, base);
  assert.deepEqual([...sources.values()], [
    { url: 'https://media.example/a.m3u8?sig=x%2By', format: 'HLS' },
    { url: 'https://media.example/stream?id=1', format: 'WEBM' },
  ]);
  assert.equal(videoFormat(new URL(base + 'missing.mp4'), 'text/html'), '');
  assert.equal(videoFormat(new URL(base + 'chunk.m4s'), 'video/mp4'), '');
});

test('browser transport allows public destinations only', () => {
  for (const url of ['file:///c:/a', 'http://localhost', 'http://0177.0.0.1', 'http://[::ffff:127.0.0.1]', 'http://printer.local', 'https://a:b@example.com', 'http://example.com:8080']) {
    assert.equal(publicPageUrl(url), null);
  }
  for (const ip of ['192.168.4.2', '100.64.1.1', '169.254.169.254', 'fd00::1', '2002:7f00:1::', '0.0.0.0']) assert.equal(isPublicAddress(ip), false);
  for (const ip of ['1.1.1.1', '2606:4700:4700::1111']) assert.equal(isPublicAddress(ip), true);
});

test('decompressed document bytes count against the request budget', async () => {
  const resource = () => Object.assign(Readable.from([gzipSync('example')]), { headers: { 'content-encoding': 'gzip' } });
  const budget = { remaining: 8 };
  assert.equal((await readResourceBody(resource(), budget)).toString(), 'example');
  assert.equal(budget.remaining, 1);
  await assert.rejects(readResourceBody(resource(), budget), /上限|限制/);
});

test('sniff route accepts same-site JSON and returns only detected sources without issuing a login session', async () => {
  const sources = [{ url: 'https://media.example/example.mp4', format: 'MP4' }];
  let calls = 0;
  const service = createVideoService({ sniff: async url => { calls++; assert.equal(url, 'https://media.example/watch'); return { sources }; } });
  const request = origin => new Request('https://tool.example/tools/media/video/api/sniff', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify({ url: 'https://media.example/watch' }),
  });
  assert.equal((await service(request('https://other.example'))).status, 403);
  const result = await service(request('https://tool.example'));
  assert.deepEqual(await result.json(), { sources });
  assert.equal(result.headers.has('set-cookie'), false);
  assert.equal(calls, 1);
});
