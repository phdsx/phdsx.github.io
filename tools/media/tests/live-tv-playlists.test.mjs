import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeM3u, importM3uFile, parseM3u, xmlTvAddresses } from '../scripts/live-tv-playlists.mjs';

test('extracts exact tvg-id values and resolves XMLTV header addresses', () => {
  const text = '#EXTM3U x-tvg-url="../one.xml.gz,https://epg.example/two.xml" url-tvg="http://old.example/guide.xml"\n#EXTINF:-1 tvg-id="CCTV1.cn@HD",央视一套\nhttps://tv.example/live.m3u8';
  const parsed = parseM3u(text, 'https://tv.example/lists/my.m3u');
  assert.equal(parsed.entries[0].tvgId, 'CCTV1.cn@HD');
  assert.deepEqual(parsed.guideUrls, ['https://tv.example/one.xml.gz', 'https://epg.example/two.xml']);
  assert.deepEqual(xmlTvAddresses('https://epg.example/two.xml#tag, https://epg.example/two.xml, http://epg.example/three.xml'), {
    addresses: ['https://epg.example/two.xml'], skipped: 1,
  });
});

test('retains M3U labels and groups and resolves remote relative entries', () => {
  const text = '\ufeff#EXTM3U\r\n#EXTINF:-1 tvg-name="备用,台名" group-title="新闻,综合",示例,频道\r\n../tv/live.m3u8\r\n#EXTINF:-1 tvg-name="备用台名",\r\n#EXTGRP:专题\r\n/video/test.mp4?key=a%2Bb';
  const result = parseM3u(text, 'https://tv.example/lists/main.m3u');
  assert.deepEqual(result, { skipped: 0, entries: [
    { name: '示例,频道', group: '新闻,综合', stream: 'https://tv.example/tv/live.m3u8', media: 'hls' },
    { name: '备用台名', group: '专题', stream: 'https://tv.example/video/test.mp4?key=a%2Bb', media: 'file' },
  ] });
  assert.equal(parseM3u("#EXTM3U\n#EXTINF:-1 group-title='Music,Jazz',Radio\nhttps://radio.example/live.m3u8").entries[0].group, 'Music,Jazz');
});

test('skips duplicates, HTTP, other schemes and relative local addresses', () => {
  const text = '#EXTM3U\n#EXTINF:-1,本地相对地址\nchannel.m3u8\nhttp://tv.example/plain\njavascript:alert(0)\nhttps://user:pass@tv.example/secret\nhttps://tv.example/news.m3u8\nhttps://tv.example/news.m3u8';
  const result = parseM3u(text);
  assert.equal(result.skipped, 5);
  assert.equal(result.entries[0].name, 'news.m3u8');
  assert.equal(result.entries.length, 1);
  assert.equal(parseM3u('<html>Access denied</html>', 'https://tv.example/list').entries.length, 0);
});

test('distinguishes HLS manifests from channel lists and accepts UTF-16 input', async () => {
  const hls = '#EXTM3U\n#EXT-X-TARGETDURATION:6\n#EXTINF:6,\nsegment.ts';
  assert.equal(parseM3u(hls, 'https://tv.example/live.m3u8').hls, true);
  await assert.rejects(importM3uFile(new File([hls], 'live.m3u8')), /playlistHlsFile/);
  const utf16 = Buffer.from('\ufeff#EXTM3U\n#EXTINF:-1,闻讯\nhttps://tv.example/live.m3u8', 'utf16le');
  assert.match(decodeM3u(utf16), /闻讯/);
  assert.equal(decodeM3u(Uint8Array.of(0xb2, 0xe2, 0xca, 0xd4)), '测试');
});

test('updating the same file preserves the identity of unchanged channels', async () => {
  const original = await importM3uFile(new File(['#EXTM3U\n#EXTINF:-1,原名\nhttps://tv.example/live.m3u8'], 'custom.m3u'));
  const update = await importM3uFile(new File(['#EXTM3U\n#EXTINF:-1,新名\nhttps://tv.example/live.m3u8'], 'custom.m3u'));
  assert.equal(original.playlist.id, update.playlist.id);
  assert.equal(original.playlist.channels[0].id, update.playlist.channels[0].id);
  assert.equal(update.playlist.channels[0].name, '新名');
});
