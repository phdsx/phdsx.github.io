export function httpUrl(value, base) {
  if (typeof value !== 'string' || !value.trim() || value.length > 8192) return null;
  try {
    const url = new URL(value, base);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    url.hash = '';
    return url;
  } catch { return null; }
}

export function videoFormat(url, type = '') {
  const mime = type.toLowerCase().split(';')[0].trim();
  if (/^(?:audio|application)\/(?:x-|vnd\.apple\.)?mpegurl$/.test(mime)) return 'HLS';
  if (mime === 'application/dash+xml') return 'DASH';
  if (/\.(?:m4s|cmfv|cmfa|ts)$/i.test(url.pathname)) return '';
  if (mime.startsWith('audio/') || mime === 'video/mp2t' || mime === 'video/iso.segment') return '';
  if (mime.startsWith('video/')) return mime.slice(6).toUpperCase();
  if (mime && !['application/octet-stream', 'binary/octet-stream'].includes(mime)) return '';
  const ext = url.pathname.match(/\.(mp4|m4v|webm|ogv|mov|m3u8|mpd)$/i)?.[1].toUpperCase();
  return ({ M3U8: 'HLS', MPD: 'DASH' })[ext] || ext || '';
}

// Also runs inside a player frame. Keep the DOM reader self-contained.
export function readVideoElements(root = document) {
  const sources = [];
  for (const el of root.querySelectorAll('video, video source[src], meta[property^="og:video"], meta[name="twitter:player:stream"], a[href]')) {
    if (sources.length >= 100) break;
    if (el.matches('video, source')) {
      for (const value of [el.currentSrc, el.getAttribute('src')]) {
        if (value) sources.push({ value, type: el.getAttribute('type') || '', video: true });
      }
    } else if (el.matches('a')) {
      const value = el.getAttribute('href');
      if (/\.(mp4|m4v|webm|ogv|mov|m3u8|mpd)(?:[?#]|$)/i.test(value)) sources.push({ value });
    } else if (['og:video', 'og:video:url', 'og:video:secure_url', 'twitter:player:stream'].includes(el.getAttribute('property') || el.name)) {
      sources.push({ value: el.content, type: root.querySelector('meta[property="og:video:type"]')?.content });
    }
  }
  return sources;
}

export function addSource(sources, candidate, base) {
  const url = httpUrl(candidate.value, base);
  if (!url || sources.size >= 50 || sources.has(url.href)) return;
  const format = videoFormat(url, candidate.type) || (candidate.video ? 'VIDEO' : '');
  if (format) sources.set(url.href, { url: url.href, format });
}
