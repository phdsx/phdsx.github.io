// 首页和搜索共用这份静态目录。工具顺序由 shortcuts 指定，与访问记录无关。
const shortcuts = ["image", "json", "qr", "time", "color", "count", "url", "base64"];
const shortDescriptions = {
  image: "缩放图片与转换格式", json: "校验、美化与压缩",
  qr: "文字或链接生成二维码", time: "日期与时间戳互转",
  color: "HEX 与 RGB 互转", count: "统计字符、单词与字节",
  url: "转义和还原网址参数", base64: "UTF-8 文本编解码"
};
// Each key corresponds to a public HTML file. The build script uses the same tree.
const tree = {
  works: ["releases", "tools", "projects"],
  resources: ["software", "github", "bookmarks"],
  ai: [], lab: [], library: ["blacklist", "lists"], articles: []
};
const pages = {
  works: { title: "我的作品", icon: "toolbox-fill", tone: "blue", href: "works.html" },
  releases: { title: "软件发布", icon: "image-fill", tone: "blue", href: "releases.html" },
  tools: { title: "在线工具", icon: "toolbox-fill", tone: "jade", href: "tools.html" },
  projects: { title: "开源项目", icon: "brackets-curly-bold", tone: "indigo", href: "projects.html" },
  resources: { title: "资源导航", icon: "stack-simple-fill", tone: "jade", href: "resources.html" },
  software: { title: "软件推荐", icon: "stack-simple-fill", tone: "jade", href: "software.html" },
  github: { title: "GitHub 精选", icon: "github-logo-fill", tone: "steel", href: "github.html" },
  bookmarks: { title: "网站收藏", icon: "link-bold", tone: "purple", href: "bookmarks.html" },
  ai: { title: "AI 工具", icon: "sparkle-fill", tone: "purple", href: "ai.html" },
  lab: { title: "实验室", icon: "flask-fill", tone: "orange", href: "lab.html" },
  library: { title: "资料库", icon: "folder-open-fill", tone: "cyan", href: "library.html" },
  blacklist: { title: "品牌黑名单", icon: "shield-warning", tone: "steel", href: "blacklist.html" },
  lists: { title: "其他名单", icon: "list", tone: "blue", href: "lists.html" },
  articles: { title: "文章", icon: "book-open-text", tone: "indigo", href: "articles.html" }
};
const categoryLinks = Object.keys(tree).map(key=>pages[key]);
const features = [
  { label: "软件发布", title: "轻图", subtitle: "本地图片处理工具", action: "查看发布", href: "releases.html", cover: "lens" },
  { label: "精选项目", title: "LocalSend", subtitle: "局域网跨设备传输文件", action: "查看项目", href: "https://github.com/localsend/localsend", cover: "transfer" }
];
const explore = [
  { title: "AI 工具集", subtitle: "对话、绘画与创作", action: "查看合集", href: "ai.html", cover: "spark" },
  { title: "GitHub 精选", subtitle: "开源项目与资源", action: "浏览项目", href: "github.html", cover: "code" },
  { title: "Demo 实验室", subtitle: "创意与交互实验", action: "探索 Demo", href: "lab.html", cover: "lab" }
];
const tools = [
  { id: "image", title: "图片压缩", desc: "调整尺寸、压缩与转换格式", icon: "image-fill", tone: "blue", href: "litepic.html", tags: "图片处理 png jpg jpeg webp 缩放" },
  { id: "json", title: "JSON 格式化", desc: "校验、美化和压缩 JSON", icon: "brackets-curly-bold", tone: "jade" },
  { id: "qr", title: "二维码生成", desc: "将文字或链接保存为二维码", icon: "qr-code-bold", tone: "purple", tags: "qrcode" },
  { id: "time", title: "时间戳转换", desc: "Unix 时间戳与本地日期互转", icon: "clock-bold", tone: "orange", tags: "timestamp 日期" },
  { id: "color", title: "颜色转换", desc: "选取颜色，转换 HEX 和 RGB", icon: "swatches-fill", tone: "rose", tags: "色值 调色板" },
  { id: "count", title: "字数统计", desc: "统计字符、字节、汉字与单词", icon: "text-aa-bold", tone: "indigo", tags: "文本处理" },
  { id: "url", title: "URL 编解码", desc: "转义和还原网址参数", icon: "link-bold", tone: "cyan", tags: "链接" },
  { id: "base64", title: "Base64 编解码", desc: "编码与解码 UTF-8 文本", icon: "binary-bold", tone: "steel" },
  { id: "clean", title: "文本去重", desc: "去除重复行和空白行", icon: "broom", tone: "orange" },
  { id: "days", title: "日期计算", desc: "计算两个日期相隔的天数", icon: "calendar", tone: "blue" },
  { id: "uuid", title: "UUID 生成", desc: "生成随机 UUID v4 标识符", icon: "hash", tone: "jade" },
  { id: "units", title: "文件大小换算", desc: "换算字节与二进制容量单位", icon: "archive", tone: "purple" }
];

const releases = [
  { title: "轻图", desc: "调整图片尺寸、质量和格式。单文件版可离线使用。", version: "1.0", href: "litepic.html", download: "litepic.html", art: "assets/lens.webp" }
];
const projects = [
  { title: "Toolbox", desc: "工具与资源导航站源码", icon: "stack-fill", tone: "blue", href: "https://github.com/phdsx/phdsx.github.io" },
  { title: "轻图", desc: "单文件图片工具源码", icon: "image-fill", tone: "indigo", href: "https://github.com/phdsx/phdsx.github.io/blob/master/litepic.html" }
];
const software = [
  { title: "Visual Studio Code", desc: "代码编辑与调试", logo: "visual-studio-code", href: "https://code.visualstudio.com/", tags: "vscode 开发 编辑器" },
  { title: "Obsidian", desc: "本地双向链接笔记", logo: "obsidian-icon", href: "https://obsidian.md/", tags: "知识库 markdown" },
  { title: "Figma", desc: "界面设计与原型协作", logo: "figma", href: "https://www.figma.com/" },
  { title: "Notion", desc: "团队文档与项目管理", logo: "notion-icon", href: "https://www.notion.com/" },
  { title: "Firefox", desc: "开源网页浏览器", logo: "firefox", href: "https://www.firefox.com/", tags: "火狐" },
  { title: "Blender", desc: "3D 建模与动画制作", logo: "blender", href: "https://www.blender.org/" },
  { title: "Sublime Text", desc: "轻量文本编辑器", logo: "sublimetext-icon", href: "https://www.sublimetext.com/" },
  { title: "Postman", desc: "API 调试与测试", logo: "postman-icon", href: "https://www.postman.com/" },
  { title: "Docker", desc: "构建和运行容器", logo: "docker-icon", href: "https://www.docker.com/" }
];
const github = [
  { title: "GitHub Trending", desc: "浏览热门开源仓库", href: "https://github.com/trending" },
  { title: "GitHub Explore", desc: "按主题发现项目", href: "https://github.com/explore" },
  { title: "Awesome", desc: "按领域整理的资源清单", href: "https://github.com/sindresorhus/awesome" },
  { title: "PowerToys", desc: "Windows 效率工具集", href: "https://github.com/microsoft/PowerToys" },
  { title: "LocalSend", desc: "局域网跨设备传输文件", href: "https://github.com/localsend/localsend" },
  { title: "Ventoy", desc: "多系统启动盘制作工具", href: "https://github.com/ventoy/Ventoy" },
  { title: "TrafficMonitor", desc: "任务栏网速与性能监控", href: "https://github.com/zhongyang219/TrafficMonitor" },
  { title: "ShareX", desc: "截图和屏幕录制", href: "https://github.com/ShareX/ShareX" },
  { title: "Free Programming Books", desc: "多语言编程学习资源", href: "https://github.com/EbookFoundation/free-programming-books" }
];
const ai = [
  { title: "ChatGPT", desc: "通用对话与内容创作", group: "对话与搜索", logo: "openai", href: "https://chatgpt.com/" },
  { title: "Claude", desc: "写作与文档分析", group: "对话与搜索", logo: "claude-color", href: "https://claude.ai/" },
  { title: "DeepSeek", desc: "对话与推理", group: "对话与搜索", logo: "deepseek-color", href: "https://chat.deepseek.com/" },
  { title: "Gemini", desc: "多模态对话", group: "对话与搜索", logo: "gemini-color", href: "https://gemini.google.com/" },
  { title: "Perplexity", desc: "联网搜索与资料整理", group: "对话与搜索", logo: "perplexity-color", href: "https://www.perplexity.ai/" },
  { title: "Cursor", desc: "AI 编程编辑器", group: "编程", logo: "cursor", href: "https://cursor.com/" },
  { title: "Midjourney", desc: "图像生成与创意探索", group: "图像与影音", logo: "midjourney", href: "https://www.midjourney.com/" },
  { title: "可灵 AI", desc: "图像与视频生成", group: "图像与影音", logo: "kling-color", href: "https://klingai.com/", tags: "kling" },
  { title: "Suno", desc: "音乐与歌曲生成", group: "图像与影音", logo: "suno", href: "https://suno.com/" }
];
const lab = [
  { id: "flow", title: "引力微光", desc: "移动指针，拨动粒子光轨", icon: "sparkle", tone: "indigo" },
  { id: "gradient", title: "渐变工坊", desc: "调整色彩和角度，复制 CSS", icon: "swatches", tone: "rose" }
];

// 只添加已核实的记录。格式为 { name: "名称", reason: "说明", source: "https://…", date: "年-月-日" }
const brands = [];
const bookmarks = [
  { title: "开源字体库", desc: "Google Fonts 字体预览与下载", icon: "text-aa", tone: "purple", href: "https://fonts.google.com/" },
  { title: "配色参考", desc: "浏览 Color Hunt 配色方案", icon: "palette", tone: "rose", href: "https://colorhunt.co/" },
  { title: "Web 开发手册", desc: "MDN 中文文档", icon: "book-open-text", tone: "blue", href: "https://developer.mozilla.org/zh-CN/" },
  { title: "图标资料库", desc: "Phosphor 多种字重的矢量图标", icon: "squares-four", tone: "jade", href: "https://phosphoricons.com/" },
  { title: "公共领域藏品", desc: "Smithsonian 开放获取资源", icon: "archive", tone: "orange", href: "https://www.si.edu/openaccess" }
];
const articles = [
  { id: "pictures", title: "图片压缩时，先调尺寸还是先调质量？", desc: "图片处理", body: [
    "先看图片最终会显示多大。一张 4000 像素宽的照片，如果只放在 600 像素宽的卡片里，可以先试试导出成 1200 像素宽的图片，给高像素密度屏幕留出余量。",
    "在轻图中打开原图，设置最大宽度，再选择 WebP 或 JPEG。把质量先设为 85，对比文件大小和预览。放大查看发丝、树叶、暗部渐变，这些地方比较容易出现压缩痕迹。",
    "带有小字的截图适合保留 PNG。需要透明背景时，选择 PNG 或 WebP。导出后留一份原稿，下一次修改时从原稿开始。"
  ], more: "litepic.html", action: "打开轻图" },
  { id: "portable", title: "把浏览器工具做成一个可以带走的文件", desc: "开发笔记", body: [
    "试着断开网络，再双击下载好的轻图。选图、预览和导出都可以工作，因为页面用到的样式和脚本都放在同一个 HTML 文件里。",
    "图片由文件选择器交给浏览器，通过对象 URL 加载，再按目标尺寸绘制到 Canvas。导出时用 toBlob 得到新文件，用带 download 属性的链接交给用户保存。",
    "这种做法适用于处理本地输入的小工具。若要引用外部字体、脚本或图片，要逐项检查离线情况下它们是否仍然可用。"
  ] },
  { id: "dates", title: "同一个时间戳，为什么会显示不同的日期？", desc: "实用技巧", body: [
    "时间戳表示一个确定的瞬间，日历上的日期取决于所在时区。比如时间戳 0 在 UTC 是 1970 年 1 月 1 日零点，在上海是当天早上八点。",
    "遇到相差几十年的转换结果，先确认单位。JavaScript 的 Date 使用毫秒，许多接口返回秒。把秒数乘以 1000，就能得到对应的毫秒数。",
    "可以在时间戳工具里输入 0，切换单位，然后对照本地时间和 UTC 时间。两者指向同一个瞬间。"
  ], more: "#tools/time", action: "试试时间戳转换" }
];

const collections = [
  { title: "开源桌面软件", items: [...software, ...github].filter(item =>
    ["Firefox", "Blender", "LocalSend", "PowerToys", "Ventoy", "ShareX"].includes(item.title)) },
  { title: "设计资源", items: bookmarks.filter(item =>
    ["开源字体库", "配色参考", "图标资料库"].includes(item.title)) }
];
if (typeof module !== "undefined") module.exports = { tree, pages };
