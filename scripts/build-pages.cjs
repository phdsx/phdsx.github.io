// Run with node scripts/build-pages.cjs after changing the index shell or page tree.
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { tree, pages } = require("../catalog.js");
const root = join(__dirname, "..");
const index = join(root, "index.html");
const home = '<a href="index.html">首页</a>';
const link = key => `<a href="${pages[key].href}">${pages[key].title}</a>`;
const navigation = [home, ...Object.entries(tree).map(([key, children]) => {
  if (!children.length) return link(key);
  return `<div class="branch">
          ${link(key)}
          <button aria-expanded="false" aria-controls="nav-${key}"><span class="srOnly">${pages[key].title}</span><span class="srOnly">子栏目</span><img src="icons/caret-down.svg" alt=""></button>
          <div class="submenu" id="nav-${key}" hidden>${children.map(link).join("")}</div>
        </div>`;
})].join("\n        ");
const shell = readFileSync(index,"utf8").replace(/(<nav id="navigation"[^>]*>)[\s\S]*?<\/nav>/,
  `$1\n        ${navigation}\n      </nav>`);
writeFileSync(index, shell);
for (const [key, {title,href,redirectFrom}] of Object.entries(pages)) {
  if (redirectFrom) {
    writeFileSync(join(root, redirectFrom), `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=${href}">
  <link rel="canonical" href="${href}">
  <title>${title}</title>
</head>
<body><a href="${href}">${title}</a></body>
</html>
`);
    continue;
  }
  const parent = Object.keys(tree).find(k => tree[k].includes(key));
  const path = [home, ...(parent ? [link(parent)] : []), `<span aria-current="page">${title}</span>`];
  const crumb = path.join('<img src="icons/caret-right.svg" alt="">');
  const siblings = parent ? `<div class="siblings">${tree[parent].map(link).join("")}</div>` : "";
  const page = shell.replace(/<title>.*?<\/title>/, `<title>${title} · Toolbox</title>`)
    .replace("<body>", `<body data-page="${key}" class="inner">`)
    .replace('<div class="wrap" id="content"></div>', `<div class="wrap">
      <div class="crumbs" role="navigation" aria-label="当前位置">${crumb}</div>
      <div class="pageTitle"><h1>${title}</h1>${siblings}</div>
      <div id="content"></div>
    </div>`);
  writeFileSync(join(root,href), page);
}
