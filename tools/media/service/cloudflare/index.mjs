import { Buffer } from 'node:buffer';
import { httpUrl } from '../../scripts/video-sources.mjs';
import { sniffWithBrowser } from '../sniff-browser.mjs';

const apiPath = '/tools/media/video/api/sniff';

function publicUrl(value) {
  const url = httpUrl(value);
  const host = url?.hostname.replace(/\.$/, '');
  if (!host || url.port || !/\.[a-z][a-z0-9-]+$/i.test(host) || /\.(?:example|internal|invalid|lan|local|localhost|onion|test)$/i.test(host)) return null;
  return url;
}

async function readBody(body, limit, budget) {
  const reader = body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return Buffer.concat(chunks);
    size += value.byteLength;
    budget.remaining -= value.byteLength;
    if (size > limit || budget.remaining < 0) {
      await reader.cancel();
      throw new Error('页面资源超过嗅探大小限制。');
    }
    chunks.push(value);
  }
}

async function openPublicResource(url, { signal, headers }) {
  const response = await fetch(url, { headers, signal, redirect: 'manual', cache: 'no-store' });
  return {
    status: response.status,
    headers: Object.fromEntries(response.headers),
    read: budget => readBody(response.body, 3 * 1024 * 1024, budget),
    close: () => { if (!response.bodyUsed) void response.body?.cancel().catch(() => {}); },
  };
}

export function createSniffWorker({
  launchBrowser = async binding => {
    const { launch } = await import('@cloudflare/playwright');
    return launch(binding, { keep_alive: 10000, guardrails: { allowedDomains: [] } });
  },
  open = openPublicResource,
} = {}) {
  return {
    async fetch(request, env) {
      const origin = request.headers.get('Origin');
      const headers = new Headers({ 'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff' });
      const json = (data, status = 200) => Response.json(data, { status, headers });
      if (new URL(request.url).pathname !== apiPath) return json({ message: '接口不存在。' }, 404);
      if (origin !== env.SITE_ORIGIN) return json({ message: '请从 PHDSX 视频解析页面发起请求。' }, 403);
      headers.set('Access-Control-Allow-Origin', origin);
      if (request.method === 'OPTIONS') {
        headers.set('Access-Control-Allow-Methods', 'POST');
        headers.set('Access-Control-Allow-Headers', 'Content-Type');
        return new Response(null, { status: 204, headers });
      }
      if (request.method !== 'POST') return json({ message: '请提交网页地址。' }, 405);
      if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
        return json({ message: '请求格式应为 JSON。' }, 415);
      }
      let url;
      try {
        const body = await readBody(request.body, 12000, { remaining: 12000 });
        url = publicUrl(JSON.parse(body.toString()).url);
      } catch {
        return json({ message: '请求内容无效或过长。' }, 400);
      }
      if (!url) return json({ message: '请输入完整的公网网页地址。' }, 400);
      const rate = await env.SNIFF_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
      if (!rate.success) return json({ message: '请求过于频繁，请稍后重试。' }, 429);
      try {
        const data = await sniffWithBrowser(url.href, {
          signal: request.signal,
          allowedUrl: publicUrl, open, maxRequests: 40,
          launch: () => launchBrowser(env.BROWSER),
        });
        return json(data);
      } catch (error) {
        if (error.status === 429 || /\b429\b|rate.limit/i.test(error.message)) {
          return json({ message: '线上嗅探服务额度暂时用尽，请稍后重试。' }, 429);
        }
        return json({ message: '暂时无法嗅探该网页，请稍后重试。' }, 502);
      }
    },
  };
}

export default createSniffWorker();
