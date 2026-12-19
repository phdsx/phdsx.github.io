import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', process.argv[2] || '.');
const roots = [root];
const files = [];

for (const sourceRoot of roots) await collect(sourceRoot);

const missing = [];
for (const file of files) {
  const source = await readFile(file, 'utf8');
  const text = file.endsWith('.html') ? source.replace(/<!--[\s\S]*?-->/g, '') : source;
  const references = file.endsWith('.html')
    ? [...text.matchAll(/(?:href|src)=["']([^"']+)["']/gi)].map((match) => match[1])
    : [...text.matchAll(/url\(["']?([^"')]+)["']?\)/gi)].map((match) => match[1]);
  for (const reference of references) {
    if (reference.includes('${')) continue;
    if (/^(?:[a-z]+:|\/\/|#|data:)/i.test(reference)) continue;
    const clean = decodeURIComponent(reference.split(/[?#]/)[0]);
    if (!clean) continue;
    const target = clean.startsWith('/')
      ? path.join(root, clean.replace(/^\/+/, ''))
      : path.resolve(path.dirname(file), clean);
    try {
      await access(target);
    } catch {
      missing.push(`${path.relative(root, file)} -> ${reference}`);
    }
  }
}

if (missing.length) {
  console.error(`发现 ${missing.length} 个无效本地引用：`);
  missing.forEach((item) => console.error(`- ${item}`));
  process.exit(1);
}

console.log(`本地引用检查通过，共扫描 ${files.length} 个 HTML/CSS 文件。`);

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || ['docs', 'content', 'scripts', 'source', 'node_modules', 'manager'].includes(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      // Creator's build output and templates are not served site pages.
      if (path.relative(root, fullPath).replaceAll('\\', '/') === 'games/arcade/hole-city-cocos/build' ||
          path.relative(root, fullPath).replaceAll('\\', '/') === 'games/arcade/hole-city-cocos/build-templates') continue;
      if (directory === root && !['assets', 'tools', 'games', 'novels', 'brand-blacklist', 'tours', 'toolbox', 'vendor'].includes(entry.name)) continue;
      await collect(fullPath);
    } else if (/\.(?:html|css)$/i.test(entry.name)) {
      files.push(fullPath);
    }
  }
}
