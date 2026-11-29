const storeName = 'playlists';
const nativeExtension = /\.(?:mp4|m4v|webm|ogv|ogg|mp3|m4a|aac|wav|opus)$/i;
let databasePromise;

export function playlistAddress(value, base) {
  try {
    const url = new URL(value, base);
    if (url.protocol === 'https:' && !url.username && !url.password) return url;
  } catch { /* Relative addresses require a remote playlist URL as their base. */ }
  return undefined;
}

function addressName(url) {
  const leaf = url.pathname.split('/').filter(Boolean).at(-1);
  if (!leaf) return url.hostname;
  try { return decodeURIComponent(leaf); } catch { return leaf; }
}

function attributes(text) {
  return [...text.matchAll(/\b(tvg-name|tvg-id|group-title|x-tvg-url|url-tvg|tvg-url|url-xml)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))/gi)]
    .map(([, key, quoted, single, plain]) => [key.toLowerCase(), (quoted ?? single ?? plain).trim()]);
}

function metadata(line) {
  const [, prefix, name] = line.match(/^((?:[^"',]|"[^"]*"|'[^']*')*),(.*)$/) ?? [];
  const values = Object.fromEntries(attributes(prefix ?? line));
  return { name: name?.trim() || values['tvg-name'], group: values['group-title'], tvgId: values['tvg-id'] };
}

export function xmlTvAddresses(value, base) {
  const addresses = new Set();
  let skipped = 0;
  for (const item of value.split(',').map(part => part.trim()).filter(Boolean)) {
    const url = playlistAddress(item, base);
    if (!url) { skipped++; continue; }
    url.hash = '';
    addresses.add(url.href);
  }
  return { addresses: [...addresses], skipped };
}

export function parseM3u(text, base) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).map(line => line.trim());
  const header = lines.find(Boolean) ?? '';
  const entries = [];
  let skipped = 0;
  if (/^[<{\[]/.test(header)) return { entries, skipped };
  if (lines.some(line => /^#EXT-X-/i.test(line))) return { entries, skipped, hls: true };
  const extended = /^#\s*EXTM3U\b/i.test(header);
  const urlKeys = new Set(['x-tvg-url', 'url-tvg', 'tvg-url', 'url-xml']);
  const guideUrls = new Set();
  for (const line of lines) {
    if (!/^#\s*(?:EXTM3U\b|(?:x-tvg-url|url-tvg|tvg-url|url-xml)\s*=)/i.test(line)) continue;
    for (const [key, value] of attributes(line)) {
      if (urlKeys.has(key)) xmlTvAddresses(value, base).addresses.forEach(url => guideUrls.add(url));
    }
  }
  const seen = new Set();
  let channel;
  let group;
  for (const line of lines) {
    if (/^#EXTINF:/i.test(line)) channel = metadata(line.slice(8));
    else if (/^#EXTGRP:/i.test(line)) group = line.slice(8).trim();
    else if (line && !line.startsWith('#')) {
      const looksLikeAddress = /^([a-z][a-z0-9+.-]*:|\/|\.\.?\/)/i.test(line) || /\.[a-z0-9]+(?:[?#]|$)/i.test(line);
      const url = (extended || channel || looksLikeAddress) && playlistAddress(line, base);
      if (!url || seen.has(url.href)) skipped++;
      else {
        seen.add(url.href);
        const entry = { name: channel?.name || addressName(url), group: channel?.group || group || '', stream: url.href, media: nativeExtension.test(url.pathname) ? 'file' : 'hls' };
        if (channel?.tvgId) entry.tvgId = channel.tvgId;
        entries.push(entry);
      }
      channel = undefined;
      group = undefined;
    }
  }
  return { entries, skipped, ...(guideUrls.size ? { guideUrls: [...guideUrls] } : {}) };
}

export function decodeM3u(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { return new TextDecoder('gb18030').decode(bytes); }
}

async function hash(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest.subarray(0, 16), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function playlistRecord(kind, key, name, { entries, guideUrls = [] }) {
  const id = await hash(`${kind}\0${key}`);
  const channels = await Promise.all(entries.map(async entry => ({ ...entry, id: `m3u-${await hash(`${id}\0${entry.stream}`)}` })));
  return { id, name, channels, guideUrls, importedAt: Date.now() };
}

export async function importM3uLink(value) {
  const url = playlistAddress(value);
  if (!url) throw new Error('playlistInvalidLink');
  url.hash = '';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let parsed;
  try {
    const response = await fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    parsed = parseM3u(decodeM3u(await response.arrayBuffer()), response.url || url.href);
  } catch {
    throw new Error('playlistFetchFailed');
  } finally {
    clearTimeout(timeout);
  }
  const name = addressName(url);
  if (parsed.hls) parsed.entries.push({ name, stream: url.href, group: '', media: 'hls' });
  if (!parsed.entries.length) throw new Error('playlistNoChannels');
  return { playlist: await playlistRecord('url', url.href, `${url.hostname}${name === url.hostname ? '' : ' · ' + name}`, parsed), skipped: parsed.skipped };
}

export async function importM3uFile(file) {
  const parsed = parseM3u(decodeM3u(await file.arrayBuffer()));
  if (parsed.hls) throw new Error('playlistHlsFile');
  if (!parsed.entries.length) throw new Error('playlistNoChannels');
  return { playlist: await playlistRecord('file', file.name, file.name, parsed), skipped: parsed.skipped };
}

function database() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open('phdsx-live-tv-playlists', 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'id' });
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); databasePromise = undefined; };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
    }).catch(error => { databasePromise = undefined; throw error; });
  }
  return databasePromise;
}

async function access(mode, run) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const request = run(transaction.objectStore(storeName));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function updatePlaylist(id, update) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const read = store.get(id);
    let record;
    read.onsuccess = () => {
      try {
        record = update(read.result);
        store.put(record);
      } catch (error) {
        transaction.abort();
        reject(error);
      }
    };
    transaction.oncomplete = () => resolve(record);
    transaction.onabort = () => reject(transaction.error);
  });
}

export const savedM3uPlaylists = () => access('readonly', store => store.getAll());
export const saveM3uPlaylist = playlist => updatePlaylist(playlist.id, previous => ({
  ...playlist,
  manualGuideUrls: previous?.manualGuideUrls ?? playlist.manualGuideUrls ?? [],
}));
export const setM3uGuideUrls = (id, manualGuideUrls) => updatePlaylist(id, previous => {
  if (!previous) throw new Error('Playlist not found');
  return { ...previous, manualGuideUrls };
});
export const removeM3uPlaylist = id => access('readwrite', store => store.delete(id));
