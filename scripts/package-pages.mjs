import { execFileSync } from 'node:child_process';
import { copyFile, lstat, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.resolve(root, process.argv[2] ?? '.pages-build');
if (output === root || !output.startsWith(root + path.sep)) throw new Error('Pages output must be inside its own workspace subdirectory');
const sniffOrigin = process.env.VIDEO_SNIFF_API_ORIGIN?.trim();
const sniffUrl = sniffOrigin ? new URL(sniffOrigin) : null;
if (sniffUrl && (sniffUrl.protocol !== 'https:' || sniffUrl.username || sniffUrl.password ||
    sniffUrl.pathname !== '/' || sniffUrl.search || sniffUrl.hash)) {
  throw new Error('VIDEO_SNIFF_API_ORIGIN must be an HTTPS origin');
}
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }).split('\0').filter(Boolean);
let count = 0;
for (const file of new Set(files)) {
  if (file.split('/').some(part => part.startsWith('.') || ['node_modules', 'source', '__pycache__'].includes(part)) || /\.(log|pyc|pyd)$/.test(file)) continue;
  const source = path.resolve(root, file);
  if (source.startsWith(output + path.sep)) continue;
  let info;
  try { info = await lstat(source); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
  if (!info.isFile()) continue;
  const target = path.join(output, file);
  await mkdir(path.dirname(target), { recursive: true });
  if (sniffUrl && file === 'tools/media/vip-video-parser.html') {
    const html = await readFile(source, 'utf8');
    const meta = '<meta name="video-sniff-endpoint" content="">';
    if (!html.includes(meta)) throw new Error('Video parser is missing its API configuration tag');
    const endpoint = new URL('/tools/media/video/api/sniff', sniffUrl);
    await writeFile(target, html.replace(meta, `<meta name="video-sniff-endpoint" content="${endpoint.href}">`));
  } else {
    await copyFile(source, target);
  }
  count++;
}
console.log(`Packaged ${count} static site files into ${output}`);
