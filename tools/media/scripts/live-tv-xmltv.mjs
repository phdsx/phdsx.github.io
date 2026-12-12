import sax from '../../../assets/vendor/sax-1.6.1/sax.mjs';

const dayMs = 86_400_000;

export function xmlTvTime(value = '') {
  const parts = value.trim().match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?(?:\s*(Z|([+-])(\d{2}):?(\d{2})))?$/i);
  if (!parts) return NaN;
  const [, yyyy, mm, dd, hh, minute, sec = '0', , sign, zoneHour = '0', zoneMinute = '0'] = parts;
  const [year, month, day, hour, minuteNumber, second, offsetHour, offsetMinute] = [yyyy, mm, dd, hh, minute, sec, zoneHour, zoneMinute].map(Number);
  if (hour > 23 || minuteNumber > 59 || second > 59 || offsetHour > 23 || offsetMinute > 59) return NaN;
  const utc = Date.UTC(year, month - 1, day, hour, minuteNumber, second);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return NaN;
  const offset = (offsetHour * 60 + offsetMinute) * 60_000;
  return utc + (sign === '-' ? offset : -offset);
}

export function createXmlTvReader(ids, now, language = 'zh') {
  const parser = sax.parser(true, { strictEntities: true });
  const requested = new Set(ids);
  const channels = new Map();
  let root = false;
  let depth = 0;
  let programme;
  let title;

  function matchingChannel(id) {
    if (!requested.has(id)) return undefined;
    if (!channels.has(id)) channels.set(id, new Map());
    return channels.get(id);
  }

  parser.onopentag = ({ name, attributes }) => {
    depth++;
    if (depth === 1) {
      if (name !== 'tv') throw new Error('Expected XMLTV');
      root = true;
    } else if (depth === 2 && name === 'channel') {
      matchingChannel(attributes.id);
    } else if (depth === 2 && name === 'programme') {
      const rows = matchingChannel(attributes.channel);
      if (!rows) return;
      const start = xmlTvTime(attributes.start);
      const end = xmlTvTime(attributes.stop);
      if (!Number.isFinite(start) || start > now + 2 * dayMs || (Number.isFinite(end) ? end <= now - dayMs : start <= now - dayMs)) return;
      programme = { rows, start, end: end > start ? end : undefined, title: '', preferred: false };
    } else if (depth === 3 && name === 'title' && programme) {
      const lang = String(attributes.lang ?? '').split(/[-_]/)[0].toLowerCase();
      const preferred = language === 'zh' ? ['zh', 'zho', 'chi', 'cmn'].includes(lang) : lang === language;
      title = { text: '', preferred };
    }
  };
  const capture = text => { if (title) title.text += text; };
  parser.ontext = capture;
  parser.oncdata = capture;
  parser.onclosetag = name => {
    if (depth === 3 && name === 'title' && title) {
      const text = title.text.trim();
      if (text && (!programme.title || (title.preferred && !programme.preferred))) {
        programme.title = text;
        programme.preferred = title.preferred;
      }
      title = undefined;
    } else if (depth === 2 && name === 'programme' && programme) {
      const { rows, start, end, title: text } = programme;
      if (text && !rows.has(start)) rows.set(start, { start, end, title: text });
      programme = undefined;
    }
    depth--;
  };

  return {
    write: text => parser.write(text),
    finish() {
      parser.close();
      if (!root) throw new Error('Empty XMLTV');
      return new Map([...channels].map(([id, entries]) => {
        const programmes = [...entries.values()].sort((a, b) => a.start - b.start);
        return [id, programmes.map((row, index) => {
          const next = programmes[index + 1]?.start;
          return { ...row, end: row.end !== undefined && next !== undefined ? Math.min(row.end, next) : row.end ?? next };
        })];
      }));
    },
  };
}

async function sampleStart(stream, length) {
  const reader = stream.getReader();
  const sample = new Uint8Array(length);
  let size = 0;
  try {
    while (size < length) {
      const { done, value } = await reader.read();
      if (done) break;
      const prefix = value.subarray(0, length - size);
      sample.set(prefix, size);
      size += prefix.length;
    }
  } finally {
    // The other side of the tee is consumed after sniffing the prefix.
    reader.cancel().catch(() => {});
  }
  return sample.subarray(0, size);
}

function xmlEncoding(bytes) {
  if ((bytes[0] === 255 && bytes[1] === 254) || (bytes[0] === 60 && bytes[1] === 0)) return 'utf-16le';
  if ((bytes[0] === 254 && bytes[1] === 255) || (bytes[0] === 0 && bytes[1] === 60)) return 'utf-16be';
  const prefix = new TextDecoder().decode(bytes).match(/^\s*<\?xml\s+[^?]*\bencoding\s*=\s*["']([^"']+)["']/i);
  return prefix?.[1] ?? 'utf-8';
}

async function fetchXmlTv(url, ids, now, language) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35_000);
  try {
    const response = await fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache' });
    if (!response.ok || !response.body) throw new Error(`XMLTV HTTP ${response.status}`);
    const [sniff, source] = response.body.tee();
    const magic = await sampleStart(sniff, 2);
    const xml = magic[0] === 31 && magic[1] === 139 ? source.pipeThrough(new DecompressionStream('gzip')) : source;
    const [encoding, content] = xml.tee();
    const decoder = new TextDecoder(xmlEncoding(await sampleStart(encoding, 256)), { fatal: true });
    const parser = createXmlTvReader(ids, now, language);
    const reader = content.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      parser.write(decoder.decode(value, { stream: true }));
    }
    parser.write(decoder.decode());
    return parser.finish();
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}

export async function readXmlTvFeeds(urls, ids, now, language) {
  const results = await Promise.allSettled(urls.map(url => fetchXmlTv(url, ids, now, language)));
  const programmes = new Map();
  let read = false;
  const usable = rows => rows?.some(row => row.start > now || row.end > now);
  for (const result of results) {
    if (result.status !== 'fulfilled') continue;
    read = true;
    for (const [id, rows] of result.value) {
      if (!programmes.has(id) || (!usable(programmes.get(id)) && usable(rows))) programmes.set(id, rows);
    }
  }
  return { read, programmes };
}

if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope) {
  globalThis.onmessage = async ({ data: { urls, ids, now, language } }) => {
    globalThis.postMessage(await readXmlTvFeeds(urls, ids, now, language));
  };
}
