import { httpUrl, videoFormat, readVideoElements, addSource } from './video-sources.mjs';

const input = document.getElementById('video-url');
const status = document.getElementById('status');
const list = document.getElementById('sources');
const localHelp = document.getElementById('local-help');
const hostedEndpoint = document.querySelector('meta[name="video-sniff-endpoint"]').content;
const t = (zh, en) => window.PHDSXI18n?.getLanguage() === 'en' ? en : zh;
let active;

function message(text, error = false) {
  status.textContent = text;
  status.toggleAttribute('data-error', error);
}

function reset() {
  active?.abort();
  active = null;
  list.replaceChildren();
  localHelp.hidden = true;
  message('');
}

function render(sources) {
  for (const source of sources) {
    const url = httpUrl(source.url);
    if (!url) continue;
    const row = document.createElement('li');
    const format = document.createElement('strong');
    format.textContent = source.format;
    const link = document.createElement('a');
    link.href = link.textContent = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = t(toolText('复制'), 'Copy');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url.href);
        copy.textContent = t(toolText('已复制'), 'Copied');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(link);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        message(t(toolText('已选中地址，可手动复制。'), 'Address selected. Copy it manually.'));
      }
    });
    row.append(format, link, copy);
    list.append(row);
  }
}

async function browserSources(url, signal) {
  const response = await fetch(url.href, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error(t(toolText('目标网页返回 HTTP '), 'The page returned HTTP ') + response.status);
  const type = response.headers.get('content-type') || '';
  const finalUrl = new URL(response.url);
  const format = videoFormat(finalUrl, type);
  if (format) {
    await response.body?.cancel();
    return [{ url: finalUrl.href, format }];
  }
  if (type && !/text\/html|application\/xhtml\+xml/i.test(type)) {
    await response.body?.cancel();
    return [];
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, html = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 3 * 1024 * 1024) {
      await reader.cancel();
      throw new Error(t(toolText('网页超过读取上限。'), 'The page exceeds the size limit.'));
    }
    html += decoder.decode(value, { stream: true });
  }
  // Template contents stay inert. Reading a pasted page must never load its
  // frames, run scripts, or insert its markup into the tool.
  const template = document.createElement('template');
  template.innerHTML = html + decoder.decode();
  const base = httpUrl(template.content.querySelector('base[href]')?.getAttribute('href'), finalUrl) || finalUrl;
  const sources = new Map();
  for (const candidate of readVideoElements(template.content)) addSource(sources, candidate, base);
  return [...sources.values()];
}

async function resolve() {
  reset();
  const url = httpUrl(input.value.trim());
  if (!url) {
    message(t(toolText('请粘贴完整的 HTTP 或 HTTPS 网页地址。'), 'Paste a full HTTP or HTTPS page URL.'), true);
    return;
  }
  const current = active = new AbortController();
  try {
    message(t(toolText('正在嗅探网页中的视频…'), 'Looking for videos on this page…'));
    let sources, staticOnly = false;
    const direct = videoFormat(url);
    if (direct) {
      sources = [{ url: url.href, format: direct }];
    } else {
      const endpoint = hostedEndpoint || (!location.hostname.endsWith('.github.io') && './video/api/sniff');
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: url.href }), credentials: 'omit',
          signal: AbortSignal.any([current.signal, AbortSignal.timeout(40000)]),
        });
        if (response.headers.get('content-type')?.includes('application/json')) {
          const data = await response.json();
          if (response.ok && Array.isArray(data.sources)) sources = data.sources;
          else if (hostedEndpoint || ![404, 405, 503].includes(response.status)) throw new Error(data.message || t(toolText('嗅探失败。'), 'Inspection failed.'));
        }
        if (hostedEndpoint && !sources) throw new Error(t(toolText('线上嗅探服务返回了无效响应，请稍后重试。'), 'The online video service returned an invalid response. Try again shortly.'));
      }
      if (!sources) {
        staticOnly = true;
        try {
          sources = await browserSources(url, AbortSignal.any([current.signal, AbortSignal.timeout(15000)]));
        } catch (error) {
          if (current.signal.aborted) return;
          localHelp.hidden = false;
          if (error instanceof TypeError) throw new Error(t(toolText('浏览器无法读取目标网页，可能受跨域限制或网络影响。'), 'The browser could not read this page due to cross-origin rules or a network error.'));
          throw error;
        }
      }
    }
    if (current.signal.aborted) return;
    render(sources);
    const count = list.childElementCount;
    localHelp.hidden = count > 0 || !staticOnly;
    message(count ? t(toolText`找到 ${count} 个视频地址。`, `Found ${count} video source(s).`)
      : staticOnly ? t(toolText('网页源码中未找到视频。'), 'No videos were found in the page markup.')
      : t(toolText('未发现视频地址。播放器可能需要登录或手动操作。'), 'No video sources found. The player may require sign-in or interaction.'));
  } catch (error) {
    if (current.signal.aborted) return;
    if (error.name === 'TimeoutError') {
      message(t(toolText('嗅探超时，请稍后重试。'), 'Inspection timed out. Try again shortly.'), true);
    } else if (error instanceof TypeError && hostedEndpoint) {
      message(t(toolText('无法连接线上嗅探服务，请稍后重试。'), 'Could not reach the online video service. Try again shortly.'), true);
    } else {
      message(error.message, true);
    }
  }
}

input.addEventListener('paste', event => {
  const text = event.clipboardData?.getData('text/plain');
  if (!text) return;
  event.preventDefault();
  input.value = text.trim();
  void resolve();
});
input.addEventListener('input', event => {
  if (event.inputType === 'insertFromPaste') void resolve();
  else reset();
});
document.getElementById('parse-form').addEventListener('submit', event => {
  event.preventDefault();
  void resolve();
});
window.addEventListener('pagehide', reset);
