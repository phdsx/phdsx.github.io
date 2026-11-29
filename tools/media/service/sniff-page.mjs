import { openPageResource, publicPageUrl, readResourceBody } from './public-page.mjs';
import { sniffWithBrowser } from './sniff-browser.mjs';

async function launchBrowser() {
  try {
    const { chromium } = await import('playwright');
    return await chromium.launch({
      channel: 'chromium', chromiumSandbox: true, timeout: 10000,
      ...(process.env.VIDEO_LOGIN_BROWSER ? { executablePath: process.env.VIDEO_LOGIN_BROWSER } : {}),
      // Every allowed HTTP request is fulfilled by openPageResource. Give the
      // browser no direct network path for unhandled traffic or redirects.
      proxy: { server: 'http://127.0.0.1:1', bypass: '<-loopback>' },
      args: ['--disable-quic', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp'],
    });
  } catch {
    throw Object.assign(new Error('嗅探浏览器未就绪，请安装视频服务的 Playwright Chromium。'), { status: 503 });
  }
}

export function sniffPage(value, { signal, open = openPageResource, launch = launchBrowser } = {}) {
  return sniffWithBrowser(value, {
    signal, launch,
    allowedUrl: publicPageUrl,
    async open(url, options) {
      const response = await open(url, options);
      return {
        status: response.statusCode,
        headers: response.headers,
        read: budget => readResourceBody(response, budget),
        close: () => response.destroy(),
      };
    },
  });
}
