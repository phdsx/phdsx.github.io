import assert from 'node:assert/strict';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { programSlots } from '../scripts/live-tv-guide.mjs';
import { createXmlTvReader, readXmlTvFeeds, xmlTvTime } from '../scripts/live-tv-xmltv.mjs';

const at = '2026-11-29T16:15:00Z';
const fixture = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE tv SYSTEM "xmltv.dtd">
<tv>
  <channel id="station.cn"><display-name>测试</display-name></channel>
  <programme start="20261130000000 +0800" channel="station.cn">
    <title lang="en">The first programme</title><title lang="zh">深夜 &amp; 新闻</title>
  </programme>
  <programme start="20261130003000 +08:00" stop="20261130010000 +0800" channel="station.cn">
    <title><![CDATA[接下来 <精选>]]></title>
  </programme>
  <programme start="20261130000000 +0800" stop="20261130010500 +0800" channel="STATION.cn"><title>不同频道</title></programme>
</tv>`;

test('parses XMLTV offsets, implicit UTC and validates calendar dates', () => {
  assert.equal(xmlTvTime('20261130001500 +0800'), Date.parse(at));
  assert.equal(xmlTvTime('20261129161500'), Date.parse(at));
  assert.equal(xmlTvTime('202611291115 -05:00'), Date.parse(at));
  assert(Number.isNaN(xmlTvTime('20260230000000 +0800')));
});

test('matches exact IDs, reads titles across chunks and infers an omitted stop from the next start', () => {
  const parser = createXmlTvReader(['station.cn', 'missing'], Date.parse(at));
  for (let index = 0; index < fixture.length; index += 7) parser.write(fixture.slice(index, index + 7));
  const guide = parser.finish();
  assert.deepEqual([...guide.keys()], ['station.cn']);
  const { current, next } = programSlots(guide.get('station.cn'), Date.parse(at));
  assert.equal(current.title, '深夜 & 新闻');
  assert.equal(next.title, '接下来 <精选>');
  assert.equal(current.end, next.start);
});

test('reads ordinary and raw gzip XMLTV and continues past a failed source', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('unavailable.xml')) return new Response('unavailable', { status: 503 });
    return new Response(url.endsWith('.gz') ? gzipSync(fixture) : fixture);
  });
  const now = Date.parse(at);
  for (const path of ['test.xml', 'test.xml.gz']) {
    const result = await readXmlTvFeeds(['https://epg.example/unavailable.xml', `https://epg.example/${path}`], ['station.cn'], now, 'en');
    assert.equal(result.read, true);
    assert.equal(programSlots(result.programmes.get('station.cn'), now).current.title, 'The first programme');
  }
});
