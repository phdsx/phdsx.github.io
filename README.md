# Toolbox

根目录是唯一站点入口。修改首页后执行 `node scripts/build-pages.cjs` 生成栏目页。用 `node scripts/legacy-links.cjs` 更新旧地址跳转页，新页面和跳转一起提交。请勿在 `toolbox/` 下维护单独的页面或资源。

GitHub Pages 的发布来源设为 GitHub Actions。推送到 `master` 后，由 `.github/workflows/pages.yml` 自动生成页面、检查链接并部署。定时更新和手动发布也使用这一条流程。请保留 Pages 的 GitHub Actions 设置，避免重复发布。

静态工具与资源导航。直接打开 `index.html` 即可使用，不需要安装依赖或启动后台。发布时将这个目录的内容放到静态站点的发布目录，保留子文件夹结构。站点使用相对地址和 URL 片段，能从任意子目录运行。

## 日常更新

右上角可选择简体中文、繁體中文或 English。首次访问按浏览器首选语言选择，其他语言默认简体中文。切换后会记住选择。可用 `?lang=en`、`?lang=zh-CN`、`?lang=zh-TW` 预览指定语言。

新文案可在 `i18n.js` 按「简体原文 → 繁体、英文」追加翻译。没有翻译时保留原文。轻图的翻译内置于 `litepic.html`，单独下载也可用。Cloudflare Web Analytics 在主页 `index.html` 加载。

编辑 UTF-8 编码的 `catalog.js` 即可更新首页、分类和搜索内容。列表顺序完全由文件决定，不根据使用频率排序。

| 位置 | 用途 |
| --- | --- |
| categoryLinks | 搜索下的六个分类入口，其中 #quick 定位到常用工具 |
| shortcuts / shortDescriptions | 常用工具区的八个固定 ID 和简短说明。默认使用工具箱中的描述 |
| features | 软件发布与精选项目两张大卡，建议封面宽高比约 2，左半部分留给文字 |
| explore | 探索更多的三张卡片，封面建议宽高比约 1.85 |
| tools | 工具箱。独立工具设置 href，内置弹窗的处理逻辑位于 tools.js |
| releases | 软件发布。填写名称、版本、说明、运行链接和下载文件路径 |
| software | 推荐软件，首页展示前六项 |
| github | GitHub 导航的项目列表 |
| ai | AI 导航，按 group 自动生成筛选按钮 |
| lab | 交互实验，支持独立页面和内置 Demo |
| resources / brands | 资料与品牌记录。品牌数据为空时显示暂无公开记录 |
| articles | 文章。body 数组中每一项是一段正文，也可用 href 指向独立文章 |

### 新增工具示例

在 tools 数组中加入一个对象，并将对应静态页面放进站点目录。id 用唯一的英文短名。若要固定到主页，可把 shortcuts 中的一个 ID 改成该 ID。

```js
{ id: "sample", title: "工具名称", desc: "简短说明", icon: "squares-four", tone: "blue", href: "sample/index.html", tags: "搜索别名" }
```

图标名对应 `icons` 下的 SVG 文件，logo 名称对应 `logos` 下的文件，均省略扩展名。外部链接使用完整 HTTPS 地址。下载文件尽量和网站放在同一域名下。

## 页面与资源

- `litepic.html` 是可单独保存的图片工具，图片只在浏览器内处理。
- `app.js` 负责导航、展示、弹窗和搜索。按 Ctrl K 或 ⌘ K 聚焦搜索，方向键选择，回车打开。
- `tools.js` 提供内置工具与交互实验。
- `assets` 存放背景和精选封面。第三方图标与库来源见 `CREDITS.txt`。
