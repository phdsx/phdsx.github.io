import { Buffer } from 'node:buffer';
import { setTimeout as delay } from 'node:timers/promises';
import { addSource, readVideoElements, videoFormat } from '../scripts/video-sources.mjs';

export async function sniffWithBrowser(value, { signal: clientSignal, launch, allowedUrl, open, maxRequests = 100 }) {
  const url = allowedUrl(value);
  if (!url) throw Object.assign(new Error('请输入完整的公网网页地址。'), { status: 400 });
  const browser = await launch();
  const stop = new AbortController();
  const signal = AbortSignal.any([stop.signal, AbortSignal.timeout(22000), ...(clientSignal ? [clientSignal] : [])]);
  const close = () => { void browser.close().catch(() => {}); };
  signal.addEventListener('abort', close, { once: true });
  const sources = new Map();
  const budget = { remaining: 12 * 1024 * 1024 };
  let requests = 0, navigationError = '';
  try {
    signal.throwIfAborted();
    const context = await browser.newContext({ acceptDownloads: false, serviceWorkers: 'block' });
    const page = await context.newPage();
    const isMain = req => {
      try { return req.isNavigationRequest() && req.frame() === page.mainFrame(); }
      catch { return false; } // A popup's initial request may have no frame yet.
    };
    await context.routeWebSocket('**/*', socket => socket.close());
    await context.route('**/*', async route => {
      const req = route.request();
      let response;
      try {
        let target = allowedUrl(req.url());
        if (!target || req.method() !== 'GET' || budget.remaining <= 0 ||
            ['image', 'font', 'stylesheet', 'texttrack'].includes(req.resourceType())) {
          return await route.abort();
        }
        const headers = {};
        for (const name of ['accept', 'user-agent', 'origin', 'referer']) {
          if (req.headers()[name]) headers[name] = req.headers()[name];
        }
        for (let hop = 0; ; hop++) {
          if (++requests > maxRequests) throw new Error('页面请求超出嗅探上限。');
          response = await open(target.href, { signal, headers });
          if (![301, 302, 303, 307, 308].includes(response.status) || !response.headers.location) break;
          const redirect = allowedUrl(new URL(response.headers.location, target).href);
          if (!redirect || hop >= 5) throw new Error('无法访问跳转目标。');
          response.close();
          // Chromium follows HTTP redirects outside Playwright's route handler.
          // A fresh navigation keeps the real document URL and checks every hop.
          if (req.isNavigationRequest()) return await route.fulfill({
            status: 200, headers: { 'content-type': 'text/html', refresh: '0;url=' + redirect.href }, body: '',
          });
          target = redirect;
        }
        const status = response.status;
        const type = response.headers['content-type'] || '';
        if (status >= 200 && status < 300 && videoFormat(target, type)) {
          addSource(sources, { value: target.href, type });
          return await route.abort();
        }
        if (isMain(req) && status >= 400) navigationError = '目标网页返回 HTTP ' + status + '。';
        const output = {};
        for (const name of ['content-type', 'access-control-allow-origin', 'content-security-policy']) {
          if (typeof response.headers[name] === 'string') output[name] = response.headers[name];
        }
        const body = status >= 300 || req.resourceType() === 'media' ? Buffer.alloc(0) : await response.read(budget);
        await route.fulfill({ status, headers: output, body });
      } catch {
        if (!navigationError && isMain(req)) navigationError = '无法读取目标网页，请检查地址或稍后重试。';
        await route.abort().catch(() => {});
      } finally {
        response?.close();
      }
    });
    try {
      await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 12000 });
    } catch {
      if (!sources.size && !navigationError && page.url() === 'about:blank') navigationError = '网页加载超时或连接失败。';
    }
    if (!navigationError && !signal.aborted) {
      // Trigger lazy players without clicking unrelated links, forms, or ads.
      for (const frame of page.frames()) {
        await frame.evaluate(() => document.querySelectorAll('video').forEach(video => {
          video.muted = true;
          void video.play().catch(() => {});
        })).catch(() => {});
      }
      await delay(3500, undefined, { signal });
      for (const frame of page.frames()) {
        try {
          const base = await frame.evaluate(() => document.baseURI);
          for (const candidate of await frame.evaluate(readVideoElements)) addSource(sources, candidate, base);
        } catch { /* A player can replace its frame while loading. */ }
      }
    }
    if (!sources.size && navigationError) throw new Error(navigationError);
    return { sources: [...sources.values()].filter(item => allowedUrl(item.url)) };
  } finally {
    signal.removeEventListener('abort', close);
    stop.abort();
    await browser.close().catch(() => {});
  }
}
