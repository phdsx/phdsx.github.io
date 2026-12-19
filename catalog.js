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
  blacklist: { title: "品牌黑名单", icon: "shield-warning", tone: "steel", href: "https://phdsx.github.io/brand-blacklist-archive/", redirectFrom: "blacklist.html" },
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
  { title: "GitHub 精选", subtitle: "已 Star 的项目", action: "浏览项目", href: "github.html", cover: "code" },
  { title: "Demo 实验室", subtitle: "创意与交互实验", action: "探索 Demo", href: "lab.html", cover: "lab" }
];
const tools = [
  { id: "image", group: "图片处理", href: "tools/image/image-compressor.html", title: "图片压缩", desc: "调整尺寸、压缩与转换格式", icon: "image-fill", tone: "blue",
    keywords: ["图片", "压缩", "缩放", "转换", "设计"],
    tags: "图片处理 图片格式 照片 图像 圖片處理 照片壓縮 圖像 壓縮圖片 图片压缩 压缩图片 改尺寸 调整大小 改大小 像素 分辨率 画质 转格式 格式转换 格式轉換 png jpg jpeg webp resize image compressor optimize quality convert" },
  { id: "json", group: "文本处理", href: "tools/text/json-formatter.html", title: "JSON 格式化", desc: "校验、美化和压缩 JSON", icon: "brackets-curly-bold", tone: "jade",
    keywords: ["开发", "格式化", "校验", "压缩"],
    tags: "json格式化 json压缩 json校验 美化 排版 缩进 縮排 验证 驗證 校验 检查 语法 json formatter format beautify pretty print validate minify stringify" },
  { id: "qr", group: "通用工具", href: "tools/utility/qr-generator.html", title: "二维码生成", desc: "将文字、网址或小文件转为二维码", icon: "qr-code-bold", tone: "purple",
    keywords: ["生成", "链接", "文本", "文件"],
    tags: "二维码生成器 生成二维码 生成二維碼 二維條碼 條碼 网址 網址 文字 制码 扫码 掃碼 qrcode qr code url link png" },
  { id: "time", group: "时间工具", title: "时间戳转换", desc: "Unix 时间戳与本地日期互转", icon: "clock-bold", tone: "orange",
    keywords: ["日期", "转换", "Unix"],
    tags: "时间 时间戳 時間戳 日期 时间转换 时间戳转换 时区 時區 本地时间 秒 毫秒 当前时间 unix timestamp datetime epoch UTC seconds milliseconds" },
  { id: "color", group: "图片处理", title: "颜色转换", desc: "选取颜色，转换 HEX 和 RGB", icon: "swatches-fill", tone: "rose",
    keywords: ["设计", "转换", "HEX", "RGB"],
    tags: "色值 颜色转换 顏色轉換 色彩 调色板 調色盤 取色器 取色 拾色器 选色 色码 色碼 十六进制 配色 rgb转hex hex转rgb color colour picker palette hex2rgb rgb2hex" },
  { id: "count", group: "文本处理", href: "tools/text/word-counter.html", title: "字数统计", desc: "统计字符、字节、汉字与单词", icon: "text-aa-bold", tone: "indigo",
    keywords: ["文本", "统计", "字节"],
    tags: "文本处理 字数统计 统计字数 字数计算 字數統計 文字 字符数 字符统计 字元 漢字 英文 单词数 词数 計數 字数统计器 字元數 word count character length byte utf8 counter" },
  { id: "url", group: "文本处理", title: "URL 编解码", desc: "转义和还原网址参数", icon: "link-bold", tone: "cyan",
    keywords: ["开发", "链接", "编解码", "转义"],
    tags: "url编码 url解码 网址 網址 链接 連結 参数 參數 轉碼 转码 还原 百分号 百分比 百分號 编码 解码 編碼 解碼 uri encodeURIComponent decodeURIComponent urlencode urldecode percent escape unescape" },
  { id: "base64", group: "文本处理", title: "Base64 编解码", desc: "编码与解码 UTF-8 文本", icon: "binary-bold", tone: "steel",
    keywords: ["文本", "编解码", "UTF-8"],
    tags: "base64编码 base64解码 转码 轉碼 编码 解码 編碼 解碼 文字 字符串 字串 utf8 b64 base64 encode decode atob btoa" },
  { id: "clean", group: "文本处理", href: "tools/text/text-deduplicator.html", title: "文本去重", desc: "去除重复行和空白行", icon: "broom", tone: "orange",
    keywords: ["文本", "清理", "去重"],
    tags: "文本去重 文字去重 去重复 重复行 删除空行 空白行 空行 重複行 去除重複 重複文字 去空行 删重 刪除空行 去空白 文本处理 去除重复行 dedup unique remove duplicate lines blank trim" },
  { id: "days", group: "时间工具", title: "日期计算", desc: "计算两个日期相隔的天数", icon: "calendar", tone: "blue",
    keywords: ["日期", "计算", "天数"],
    tags: "日期差 日期间隔 時間差 时间差 天数计算 相隔天数 相差天数 间隔天数 日期相减 日期間隔 天數計算 日曆 日历 date difference duration days between calendar" },
  { id: "uuid", group: "通用工具", title: "UUID 生成", desc: "生成随机 UUID v4 标识符", icon: "hash", tone: "jade",
    keywords: ["开发", "生成", "随机"],
    tags: "唯一标识 唯一識別碼 标识符 随机ID 隨機ID 唯一ID 随机字符串 识别码 全局唯一 guid uuidv4 uuid generator identifier random id" },
  { id: "units", group: "通用工具", title: "文件大小换算", desc: "换算字节与二进制容量单位", icon: "archive", tone: "purple",
    keywords: ["转换", "容量", "字节"],
    tags: "单位换算 单位转换 文件大小换算 文件 存储 空间 儲存空間 單位換算 檔案大小 字节换算 字節 位元組 二进制 kb mb gb tb kib mib gib tib bytes file size storage unit converter" },
  { id: "shutter-count", title: "相机快门次数", desc: "读取原片中的快门与拍摄计数", icon: "camera", tone: "steel", href: "tools/image/shutter-count.html",
    group: "图片处理", keywords: ["相机","EXIF","统计"], tags: "摄影 RAW 快门数 shutter count" },
  { id: "image-cropper", title: "图片裁剪", desc: "逐张调整照片裁剪区域", icon: "crop", tone: "jade", href: "tools/image/image-cropper.html",
    group: "图片处理", keywords: ["设计","裁剪","图片"], tags: "照片 裁切 剪裁 crop" },
  { id: "batch-image-cropper", title: "批量图片裁剪", desc: "将同一裁剪区域应用到多张图", icon: "images", tone: "blue", href: "tools/image/batch-image-cropper.html",
    group: "图片处理", keywords: ["图片","裁剪","批量"], tags: "照片 裁切 剪裁 crop" },
  { id: "image-watermark-editor", title: "图片水印与 EXIF 编辑器", desc: "添加文字、图片或 EXIF 水印", icon: "stamp", tone: "indigo", href: "tools/image/image-watermark-editor.html",
    group: "图片处理", keywords: ["图片","水印","EXIF"], tags: "相机 摄影 版权 logo 签名" },
  { id: "text-diff", title: "文本差异比对", desc: "对比两段文字的增删与修改", icon: "git-diff", tone: "indigo", href: "tools/text/text-diff.html",
    group: "文本处理", keywords: ["文本","对比","校验"], tags: "区别 比较 差别 差异 diff" },
  { id: "case-converter", title: "大小写转换", desc: "切换英文大小写与首字母格式", icon: "text-t", tone: "cyan", href: "tools/text/case-converter.html",
    group: "文本处理", keywords: ["文本","转换","英文"], tags: "大小写 首字母 upper lower" },
  { id: "text-formatter", title: "文本格式化", desc: "整理段落、空格和换行", icon: "text-align-left", tone: "jade", href: "tools/text/text-formatter.html",
    group: "文本处理", keywords: ["文本","格式化","清理"], tags: "排版 换行 縮排 段落 空行 空格" },
  { id: "word-compare", title: "Word 文档对比", desc: "比对 DOCX 文件并导出修订稿", icon: "file-doc", tone: "blue", href: "tools/document/word-compare.html",
    group: "文档与办公", keywords: ["Word","对比","文档"], tags: "修订 docx 比较 差异" },
  { id: "eq-pinyin-code", title: "EQ 单字拼音域代码生成器", desc: "为汉字生成 Word 拼音域代码", icon: "translate", tone: "orange", href: "tools/document/eq-pinyin-code.html",
    group: "文档与办公", keywords: ["Word","拼音","生成"], tags: "汉字 读音 注音 声调 中文" },
  { id: "ppt-countdown", title: "PPT 放映悬浮倒计时", desc: "可拖动的演示计时器", icon: "presentation", tone: "rose", href: "tools/document/ppt-countdown.html",
    group: "文档与办公", keywords: ["PPT","倒计时","演示"], tags: "幻灯片 计时 悬浮窗 powerpoint" },
  { id: "work-countdown", title: "下班倒计时", desc: "按作息计算剩余工作时间", icon: "hourglass", tone: "orange", href: "tools/time/work-countdown.html",
    group: "时间工具", keywords: ["倒计时","工作","计算"], tags: "上班 打工 工时" },
  { id: "countdown", title: "自定义倒计时", desc: "按时、分、秒设置计时器", icon: "timer", tone: "blue", href: "tools/time/countdown.html",
    group: "时间工具", keywords: ["倒计时","时间","提醒"], tags: "计时器 闹钟 秒表" },
  { id: "video-animation", title: "视频转动图", desc: "批量将视频转为 WebP 或 GIF 动图，支持打包下载。", icon: "video", tone: "blue", href: "tools/media/video-animation.html",
    group: "视频与媒体", keywords: ["视频","动图","批量"], tags: "GIF WebP MP4 WebM ZIP 下载 转换 video to animated gif" },
  { id: "live-tv", title: "电视直播", desc: "收看国内与全球直播，查看节目单和预约", icon: "television", tone: "purple", href: "tools/media/live-tv.html",
    group: "视频与媒体", keywords: ["直播","视频","电视"], tags: "央视 CCTV 地方台 卫视 频道 全球电视 Famelack IPTV Live TV" },
  { id: "share-account", title: "分享链接账号识别", desc: "从完整抖音链接识别分享人 UID", icon: "user-focus", tone: "cyan", href: "tools/media/share-account.html",
    group: "视频与媒体", keywords: ["链接","抖音","识别"], tags: "分享人 账号 uid douyin" },
  { id: "bilibili-downloader", title: "视频在线解析 · 多平台下载", desc: "识别平台，使用本地版解析播放页", icon: "video", tone: "rose", href: "tools/media/bilibili-downloader.html",
    group: "视频与媒体", keywords: ["视频","下载","解析"], tags: "抖音 B站 哔哩哔哩 YouTube 小红书 bilibili" },
  { id: "vip-video-parser", title: "VIP 视频解析", desc: "提取可访问网页中的视频地址", icon: "film-strip", tone: "steel", href: "tools/media/vip-video-parser.html",
    group: "视频与媒体", keywords: ["视频","解析","链接"], tags: "嗅探 直链 网页视频 M3U8 MP4" },
  { id: "frames", title: "取帧 · 视频下载", desc: "保存媒体直链和 M3U8 点播", icon: "play-circle", tone: "blue", href: "tools/media/frames/index.html",
    group: "视频与媒体", keywords: ["视频","下载","M3U8"], tags: "取帧 视频下载 直链 MP4 HLS" },
  { id: "pokemon-map", title: "宝可梦视野地图", desc: "查看宝可梦、道馆和补给站", icon: "map-pin", tone: "jade", href: "tools/lifestyle/pokemon-map/index.html",
    group: "生活工具", keywords: ["地图","生活","查询"], tags: "pokemon go 精灵 坐标 口袋妖怪" },
  { id: "meal-randomizer", title: "吃啥饭", desc: "随机搭配主食、菜品和饮料", icon: "fork-knife", tone: "orange", href: "tools/lifestyle/meal-randomizer.html",
    group: "生活工具", keywords: ["生活","随机","美食"], tags: "今天吃什么 吃什么 吃饭 抽签 午餐 晚餐" },
  { id: "child-gender-simulator", title: "子女性别娱乐模拟器", desc: "随机生成结果，仅供娱乐", icon: "baby", tone: "rose", href: "tools/fun/child-gender-simulator.html",
    group: "趣味工具", keywords: ["趣味","随机","模拟"], tags: "男孩 女孩 宝宝" },
  { id: "lightning-calculator", title: "雷击概率娱乐计算器", desc: "趣味问答，模拟雷击概率", icon: "lightning", tone: "purple", href: "tools/fun/lightning-calculator.html",
    group: "趣味工具", keywords: ["趣味","模拟","计算"], tags: "雷劈 问答 概率 测试" }
];

const releases = [
  { title: "取帧 · 视频下载", desc: "网页版保存视频直链和 M3U8 点播，本地版支持多平台播放页。", href: "tools/media/frames/index.html", source: "https://github.com/phdsx/videodownloader", icon: "play-circle", tone: "blue" },
  { title: "轻图", desc: "调整图片尺寸、质量和格式。单文件版可离线使用。", version: "1.0", href: "litepic.html", download: "litepic.html", art: "assets/lens.webp" }
];
const recommendedProjects = [
  { title: "DawnUI", desc: "可交互的网页组件与界面示例", icon: "palette", tone: "indigo", href: "https://github.com/csuyincs-creator/dawnui", tags: "csuyincs-creator 设计 动效 HTML CSS JavaScript UI" },
  { title: "nekodrop", desc: "在 Windows 上用 AirDrop 互传文件", icon: "broadcast", tone: "jade", href: "https://github.com/zheznanohana/nekodrop", tags: "zheznanohana 隔空投送 跨设备 快传 Quick Share LocalSend" },
  { title: "Argus", desc: "Windows 任务管理与性能监控", icon: "squares-four-fill", tone: "blue", href: "https://github.com/Ray-lea/Argus", tags: "Ray-lea 任务管理器 进程 系统资源 Rust GPUI" }
];
const projects = [
  { title: "Toolbox", desc: "工具与资源导航站源码", icon: "stack-fill", tone: "blue", href: "https://github.com/phdsx/phdsx.github.io" },
  { title: "轻图", desc: "单文件图片工具源码", icon: "image-fill", tone: "indigo", href: "https://github.com/phdsx/phdsx.github.io/blob/master/litepic.html" }
];
const software = [
  { title: "红果短剧电脑版", infoOnly: true, desc: "Windows 第三方播放器 · 原下载页已失效", icon: "television", tone: "rose", href: "https://github.com/kirinmin/hongguo", tags: "红果 紅果 Hongguo 短剧 追剧 Windows" },
  { title: "DiPlay", desc: "在兼容的安卓车机上使用 CarPlay", icon: "car", tone: "indigo", href: "https://github.com/shihabal3amri/DiPlay", tags: "比亚迪 BYD Android iPhone 车载 导航" },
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
const desktopProjects = [
  { title: "PowerToys", desc: "Windows 效率工具集", href: "https://github.com/microsoft/PowerToys" },
  { title: "LocalSend", desc: "局域网跨设备传输文件", href: "https://github.com/localsend/localsend" },
  { title: "Ventoy", desc: "多系统启动盘制作工具", href: "https://github.com/ventoy/Ventoy" },
  { title: "ShareX", desc: "截图和屏幕录制", href: "https://github.com/ShareX/ShareX" },
];
const ai = [
  { title: "AI 雷达", desc: "模型评分、视觉 IQ 与重置预测", group: "模型评测", href: "ai-radar.html", icon: "broadcast", tone: "purple", tags: "CodexRadar 人工智能 排行榜 Intelligence Index 重置时间" },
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
  { id: "games", title: "游戏厅", desc: "从 A 股模拟器到双人棋局，探索 33 款游戏", icon: "gamepad", tone: "indigo", href: "games.html", tags: "小游戏 遊戲 Game Arcade 股票 模拟经营 模擬經營 A股模拟器 A股模擬器 益智 街机 棋牌 五子棋 俄罗斯方块" },
  { id: "tours", title: "3D 云游", desc: "在北京、福建和青海探索 11 个三维场景", icon: "globe", tone: "blue", href: "tours.html",
    tags: "3D云游 三维 漫游 旅行 景点 旅遊 雲遊 天坛 天壇 故宫 故宮 颐和园 頤和園 圆明园 圓明園 北京动物园 北京動物園 香山 国家植物园 國家植物園 马尾船政 馬尾船政 福州 三坊七巷 平潭 海坛岛 海壇島 西宁野生动物园 西寧野生動物園 Beijing Fujian Qinghai WebGL 3D tours" },
  { id: "flow", title: "引力微光", desc: "移动指针，拨动粒子光轨", icon: "sparkle", tone: "indigo" },
  { id: "gradient", title: "渐变工坊", desc: "调整色彩和角度，复制 CSS", icon: "swatches", tone: "rose" }
];

const bookmarks = [
  { title: "开源字体库", desc: "Google Fonts 字体预览与下载", icon: "text-aa", tone: "purple", href: "https://fonts.google.com/" },
  { title: "配色参考", desc: "浏览 Color Hunt 配色方案", icon: "palette", tone: "rose", href: "https://colorhunt.co/" },
  { title: "Web 开发手册", desc: "MDN 中文文档", icon: "book-open-text", tone: "blue", href: "https://developer.mozilla.org/zh-CN/" },
  { title: "图标资料库", desc: "Phosphor 多种字重的矢量图标", icon: "squares-four", tone: "jade", href: "https://phosphoricons.com/" },
  { title: "公共领域藏品", desc: "Smithsonian 开放获取资源", icon: "archive", tone: "orange", href: "https://www.si.edu/openaccess" }
];
const articles = [
  { id: "notes", title: "博客笔记", desc: "编程教程与站点记录", icon: "book-open-text", tone: "blue", href: "blog.html", tags: "Python 教程 博客 blog" },
  { id: "novels", title: "小说连载", desc: "零号回声", icon: "book-open-text", tone: "indigo", href: "novels/index.html", tags: "小说 阅读 novel reading" },
  { id: "pelican", title: "鹈鹕自行车测试", desc: "AI 实验", icon: "book-open-text", tone: "indigo", href: "pelican.html",
    tags: "鹈鹕测试 鹈鹕骑自行车 鵜鶘測試 鵜鶘騎自行車 AI 模型 SVG 2D 动画 動畫 提示词 pelican bicycle animation DeepSeek Gemini GLM GPT Grok HY Kimi Qwen MiniMax" },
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
  { title: "开源桌面软件", items: [...software.filter(item => ["Firefox", "Blender"].includes(item.title)), ...desktopProjects] },
  { title: "设计资源", items: bookmarks.filter(item =>
    ["开源字体库", "配色参考", "图标资料库"].includes(item.title)) }
];
if (typeof module !== "undefined") module.exports = { tree, pages };
