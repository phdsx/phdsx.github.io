import { lookup } from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP } from 'node:net';
import { Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib';
import { httpUrl } from '../scripts/video-sources.mjs';

const reserved = new BlockList();
for (const [network, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 3], ['168.63.129.16', 32],
]) reserved.addSubnet(network, bits, 'ipv4');
for (const [network, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]]) {
  reserved.addSubnet(network, bits, 'ipv6');
}

export function isPublicAddress(address) {
  if (isIP(address) === 4) return !reserved.check(address, 'ipv4');
  return isIP(address) === 6 && /^[23]/i.test(address) && !reserved.check(address, 'ipv6');
}

export function publicPageUrl(value) {
  const url = httpUrl(value);
  if (!url || url.port) return null;
  const host = url.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (isIP(host)) return isPublicAddress(host) ? url : null;
  return host.includes('.') && !/\.(?:local|localhost|internal|home|lan)$/i.test(host) ? url : null;
}

// Connect to the vetted address itself. DNS changes and redirects cannot skip
// the address check. Chromium's intercepted requests all use this transport.
export async function openPageResource(value, { signal, headers }) {
  const url = publicPageUrl(value);
  if (!url) throw new Error('只支持标准 HTTP(S) 端口的公网网页。');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  signal.throwIfAborted();
  if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) throw new Error('只支持公网网页。');
  const address = (addresses.find(a => isIP(a.address) === 4) || addresses[0]).address;
  const transport = url.protocol === 'https:' ? https : http;
  return new Promise((resolve, reject) => {
    const request = transport.get({
      hostname: address, port: url.protocol === 'https:' ? 443 : 80,
      servername: isIP(host) ? undefined : host, path: url.pathname + url.search,
      agent: false, signal, headers: { ...headers, host: url.host, 'accept-encoding': 'identity' },
    }, resolve);
    request.on('error', reject);
  });
}

export async function readResourceBody(response, budget) {
  const chunks = [];
  let size = 0;
  const sink = new Writable({
    write(chunk, encoding, done) {
      size += chunk.length;
      budget.remaining -= chunk.length;
      if (size > 3 * 1024 * 1024 || budget.remaining < 0) return done(new Error('页面资源超过嗅探大小限制。'));
      chunks.push(chunk);
      done();
    }
  });
  const encoding = response.headers['content-encoding'];
  const decoders = { br: createBrotliDecompress, gzip: createGunzip, deflate: createInflate };
  await pipeline(response, ...(Object.hasOwn(decoders, encoding) ? [decoders[encoding]()] : []), sink);
  return Buffer.concat(chunks);
}
