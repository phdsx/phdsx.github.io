# 视频在线解析 · 多平台下载

## 电视直播

[电视直播页](live-tv.html)属于「媒体工具」。浏览器直接从直播提供方读取 HTTPS HLS，使用原生 HLS 或固定版本的 hls.js。频道配置与官网入口在 [`data/live-tv-channels.json`](data/live-tv-channels.json)，收藏和最近观看保存在浏览器。GitHub Pages 可直接发布该页面。本地使用 `node scripts/serve-site.mjs 8194` 预览。

2026-11-29 使用 Edge 在 `https://phdsx.github.io` 来源下验证首发 7 路。每路在 45 秒测试窗口中出画，播放进度持续前进约 40–44 秒，并通过了页面内换台检查。CCTV-1 使用华声在线线路，CCTV-4 中文国际美洲版使用 WCETV 线路。两条浙江候选线路出现卡顿，CCTV-13 直链返回 403，CCTV-13 保留[央视网观看入口](https://tv.cctv.com/live/cctv13/)。

播放器下方的「播放线路」会显示有多条线路的频道选项，同一个频道会记住上次所选线路。CCTV-1 可选经画面和节目单核对的华声在线站内线路，或新窗口打开央视网。浙江卫视可在 1080p 和 720p 间切换。CCTV-5 使用已实测出画的[央视网播放器](https://tv.cctv.com/live/cctv5/)，其节目单可以在站内查看。

兰州新闻综合采用兰州广电的 1080p 线路，并已核对画面台标。兰州广电的节目接口目前未返回可用数据，频道提供直播和[官方频道页](https://www.lzr.com.cn/folder25/folder26/folder28/)。

### 公开频道

「公开频道」从 [iptv-org 中国区 M3U](https://iptv-org.github.io/iptv/countries/cn.m3u) 读取候选，逐一核对 `tvg-id` 和已人工核对台标的线路。页面只列出最近一次浏览器检查通过的频道和检查时间。「导入 M3U」也可一键将上游清单导入自定义频道。

参考 [Guovin/iptv-api](https://github.com/Guovin/iptv-api) 和 [IPTV Nexus](https://github.com/StreamMaine/iptv-api) 的筛选流程，Pages 任务按北京时间每天缓存一次实播结果。检查使用网站的 hls.js 和浏览器跨域规则，确认直播画面与播放进度均前进。发布时采用新结果，源列表不可用或这一轮所有候选均播放失败时保留上次结果或已实测的初始记录。候选记录在 [`data/live-tv-open-catalog.json`](data/live-tv-open-catalog.json)，本地可运行 `node scripts/check-live-tv-catalog.mjs tools/media/data/live-tv-open-status.json --edge`。

参考 [iptv-org/epg 的央视适配器](https://github.com/iptv-org/epg/tree/master/sites/tv.cctv.com)，西藏卫视使用核对过的 `xizang` 与频道名匹配节目。预览、预约和 XMLTV 自定义列表继续使用现有节目单机制。

### 自定义 M3U

在频道列表展开「导入 M3U」，可粘贴 HTTPS 播放列表链接或选择本地 `.m3u`、`.m3u8` 文件。导入后在「自定义」选台。列表与频道信息保存在当前浏览器的 IndexedDB，刷新后可继续使用，也可在「已导入的列表」移除。重新导入同一个链接或同名文件会更新该列表。

远程列表需要允许浏览器跨域读取，其相对地址按最终列表地址解析。本地列表请使用完整 HTTPS 频道地址。单路 HLS 可直接粘贴它的 HTTPS 地址。频道播放使用现有 HLS 播放器，MP4、WebM 等浏览器支持的格式使用原生播放器。

自定义节目单会读取 M3U 头部自带的 `x-tvg-url` 或 `url-tvg` 等 XMLTV 地址，支持 `.xml` 和 `.xml.gz`。在「已导入的列表」打开对应的「节目单设置」可保存手动地址。留空保存可恢复自带地址，多个地址按输入顺序读取。

节目单以 M3U 的 `tvg-id` 对照 XMLTV 的 `programme channel`，节目时间按 XMLTV 时区解析后以北京时间显示。旧版已保存的列表可重新导入一次，以补齐之前未保存的 `tvg-id` 和自带地址。XMLTV 地址也保存在当前浏览器，源站需允许 HTTPS 跨域读取。

### 节目单来源

频道列表以北京时间显示「正在播出」和「接下来」。点击内置频道或已配置 XMLTV 的自定义频道旁的「节目单」，可以切换今天和明天的完整安排。今天的节目单会高亮并定位正在播出的节目。跨午夜的节目显示在它覆盖的日期。打开页面和停留期间会从节目单来源读取数据，当天编排暂缺时会显示状态，播放仍可使用。

还未开播的节目可以在节目单内预约或取消。预约保存在当前浏览器，刷新后恢复。电视直播页打开时，节目开播前 5 分钟会出现页内提醒，5 分钟内预约会立即提醒。支持桌面通知的浏览器可以在节目单里授权通知。到开播时间后预约自动清除。

电视直播页顶部的「我的预约」汇总内置频道和自定义频道的预约，按北京时间的开播顺序展示，可直接取消。

| 频道 | 核对依据 |
| --- | --- |
| CCTV-1、CCTV-4 中文国际美洲版、CCTV-13、河北卫视 | 央视节目单分别使用 `cctv1`、`cctvamerica`、`cctv13` 和 `hebei`，响应返回独立频道记录。[央视节目单](https://tv.cctv.com/epg/) · [CCTV-4 美洲版](https://tv.cctv.com/live/cctvamerica/) · [河北卫视](https://www.hebrts.cn/19/19js/st/ds/hbws/index.shtml) |
| CCTV-5 体育 | 央视节目单使用 `cctv5`。直播由央视官网播放器提供。[央视体育直播](https://tv.cctv.com/live/cctv5/) |
| CGTN 英语、CGTN 纪录 | CGTN 官网请求频道号 `1` 和 `12`，节目记录分别使用 `6` 和 `7`。[CGTN 直播](https://www.cgtn.com/tv) · [CGTN 纪录](https://www.cgtn.com/channel/documentary.html) |
| 东莞新闻综合 | 东莞阳光网 `cateId=1` 的逐日节目接口，与页面上的新闻综合频道对应。[东莞新闻综合](https://dgrtv.sun0769.com/online/279.html) |
| 哈尔滨影视 | HRB 蓝网 `channel_id=5` 的逐日节目接口，同时核对响应中的日期和频道号。[哈尔滨影视频道](https://www.hrbtv.net/folder79/folder87/) |
| CGTN 西班牙语、法语、阿拉伯语、俄语 | CGTN 逐日节目接口分别使用 `2`、`3`、`4`、`5` 并核对返回的频道号。[CGTN 直播](https://www.cgtn.com/tv) |
| 哈尔滨新闻综合、哈尔滨生活 | HRB 蓝网分别使用 `channel_id=3` 和 `7`。[新闻综合频道](https://www.hrbtv.net/folder79/folder81/) · [生活频道](https://www.hrbtv.net/folder79/folder85/) |
| 浙江卫视 | 央视网节目接口使用 `zhejiang` 并核对返回的频道名。[新蓝网直播](https://zmtv.cztv.com/cmsh5-share/prod/cztv-tvLive/index.html?pageId=101) |
| 广东卫视 | 央视网节目接口使用 `guangdong`。直播采用 WCETV 线路，实测核对画面台标、频道名及当天和次日节目单。[广东广播电视台](https://www.gdtv.cn/tvChannelDetail/49) |

入口：`tools/media/bilibili-downloader.html`，分类为在线工具 → 媒体工具，同时收录于站内搜索。

现已接入 B站、抖音、小红书和 YouTube。本文主要记录 B站实现；新增三平台使用独立 yt-dlp / FFmpeg 服务，安装、部署、平台访问限制及实际验证情况见 [多平台服务说明](service/README.md)。入口路径保持兼容，自动按链接选择接口。

支持普通 B 站投稿的完整链接、分享文字、BV / AV 号、b23.tv 短链接与分 P。清晰度和编码来自当前请求实际返回的视频流，优先选择 H.264；不把接口仅声明支持但未返回的视频档位当作可下载项。页面会说明游客 / 登录状态，以及未返回的档位。番剧、直播、付费、充电专属、试看和旧式多段 FLV 暂不支持。

## 运行与部署

站点已有 Cloudflare Worker，本工具复用其部署。前端直接请求同源 `/tools/media/bilibili/api/*`；Worker 访问 B 站 API、处理 WBI 签名并流式转发媒体。浏览器无法直接跨域读取 B 站 API 或设置其防盗链 Referer，因此 **仅发布到 GitHub Pages 不会提供解析、下载能力**，页面会在请求时明确提示服务未连接。

本地预览（Node 22 或更新版本，需要网络能够访问 B 站）：

```powershell
node scripts/serve-site.mjs 8194
```

打开 `http://127.0.0.1:8194/tools/media/bilibili-downloader.html`。

不要双击 HTML 或通过 `file://` 打开：浏览器会限制本地模块与接口请求，而且本地文件没有解析后端。文件模式下页面会禁用解析，并显示启动命令和 HTTP 入口。出现“无法连接解析服务”时，请检查本地 Node 服务是否仍在运行；仅启动静态文件服务器也无法提供视频 API。

Worker 源码入口为 `worker/site.ts`，解析实现为 `worker/bilibili.mjs`，扫码登录实现为 `worker/bilibili-auth.mjs`。仓库包含可部署的 `.worker/site.mjs`。修改 Worker 源码后重建：

```powershell
npm --prefix tools/lifestyle/pokemon-map/deployment ci
node scripts/build-worker.mjs
```

构建复用已有工具的 esbuild；也可以使用该工具原有的 `npm run build`，两者都会从 `worker/site.ts` 重建共享 Worker。`wrangler.jsonc` 的 `run_worker_first` 同时包含地图 API 与视频 API 路由。部署使用仓库原有 Cloudflare Wrangler 流程，服务必须支持流式响应和 Range 请求；本次代码变更不会自动发布站点。

## 扫码登录

点击「B站扫码登录」，使用 B 站 App 扫码并在手机确认。页面每 3 秒检查一次状态，支持待扫码、已扫码待确认、过期、刷新与取消；隐藏页面时暂停轮询。成功后显示账号昵称及会员状态，清空手动凭据，并自动重新解析当前视频。已登录时提供「退出登录」，退出后重新以游客身份解析；退出仅清除本站会话，不注销用户在 B 站 App 的登录。

二维码由现有本地 `tools/utility/vendor/qrcode.min.js` 绘制，不向第三方二维码服务发送登录 URL。兼容 B 站当前 `account.bilibili.com/h5/account-h5/auth/scan-web` 和旧版 `passport.bilibili.com/h5-app/passport/login/scan` 地址。二维码密钥放在加密 HttpOnly 挑战 Cookie 中，有效期 3 分钟；轮询接口不接受客户端提交的任意二维码密钥。确认成功后，仅抽取 SESSDATA，调用 B 站 `nav` 确认登录，再写入 AES-GCM 加密的 HttpOnly / SameSite=Strict 会话 Cookie；HTTPS 下附加 Secure，Cookie 路径限定到视频 API。原始凭据与刷新令牌不返回页面，也不写入 localStorage。每个会话令牌仍有 8 小时上限；页面打开期间每 15 分钟调用同源 POST `auth/renew`，重新验证上游账号成功后才重新签发。恢复页面可见时也会验证，临时网络失败保留本地状态并在一分钟后重试，离开页面停止续期。服务重启、上游失效或长时间无法联网导致令牌过期时仍需重新登录；不保存新的磁盘密钥。

四个平台通过「登录 / Session 所属平台」分别管理：B站支持扫码与手动 SESSDATA，抖音与小红书支持各自官方二维码及备用 Cookie，YouTube 提供手动 Cookie。抖音、小红书的扫码服务需安装独立浏览器依赖，见 [service/README.md](service/README.md)。会话按平台、本站浏览器双重隔离，切换平台不退出；每个平台可单独退出，下载自动使用对应扫码会话，手动 Cookie 优先。手动凭据仅保存在当前页面内存，切换平台会保存并恢复各自的内容，不会跨平台发送；解析失败或视频元数据缓存过期也不清空凭据。刷新后手动凭据重新开始为空，或可单独清除某个平台，其他平台不受影响。历史返回缓存保留同一页面的内存状态。视频下载链接 / 服务端元数据仍按自身时效更新，下载时若发现过期，会用已保留的本平台会话重新解析。

本地服务自动生成仅保存在进程内的随机会话密钥，服务重启后需重新扫码。线上 Worker **必须**配置固定的 `BILIBILI_SESSION_SECRET`（至少 32 字符的高强度随机值），以便不同实例解密同一浏览器会话。使用已有 Wrangler 环境配置：

```powershell
npx wrangler secret put BILIBILI_SESSION_SECRET
```

按提示粘贴自行生成的随机密钥，不要将其写入源码或提交 Git。未配置密钥时游客解析仍然可用，扫码登录返回明确的服务未配置提示。密钥轮换会使旧登录和二维码失效。服务只向 B 站官方登录域和 API 域发请求，不跟随回调登录 URL，不存储长期刷新令牌。

## 音视频下载

`scripts/bilibili-mux.mjs` 使用本地固定版本的 Mediabunny 将独立 DASH 视频与 AAC 音轨封装为单个 MP4，不解码、不转码。支持 H.264 / H.265 / AV1；播放器是否能播放后两种编码取决于设备，优先推荐 H.264。单文件 MP4 也会重新封装为 MP4。

小视频使用内存缓冲和 Blob 直接下载。预计大于 200 MiB 时，桌面 Chrome / Edge 使用文件选择器和位置写入逐步保存，成功后提交文件，取消或失败时中止文件。不支持文件写入的浏览器使用 Blob 下载；预计大于 400 MiB 时提示选择较低画质或使用桌面浏览器，实际内存上限依设备而定。链接过期需重新解析。CDN 首选标准 HTTPS，跳过 `:8082` P2P 地址并保留、依次尝试官方 CDN 备用地址。

手动填写 SESSDATA 仍作为备用入口，优先于扫码会话。手动凭据仅通过 POST JSON 发送到同源服务，再以 Cookie 转发至 `api.bilibili.com`；不会返回到 API 结果、放入 URL、写入 localStorage 或转发给媒体 CDN，页面刷新、离开时清除。扫码会话的存储和期限见上节。服务不记录请求体或 Cookie，所有 API 响应 `Cache-Control: no-store`。仅在信任部署服务时登录或填写 SESSDATA；账号权限和平台访问验证仍然适用，游客通常只能获得部分清晰度，不绕过权限。

接口不开放通用跨域代理：解析 URL 和短链的每一跳都校验平台，媒体地址限制为 B 站 `bilivideo.com / bilivideo.cn` 的 HTTPS 标准端口与 `/upgcxcode/` 媒体路径，禁止跳转，支持单段 Range。跨站请求及超长请求体会被拒绝。公开部署可在 Cloudflare 配置站点流量限额，按自己的带宽预算运行。

## 验证

```powershell
node --test tools/media/tests/*.test.mjs scripts/serve-site.test.mjs
node scripts/check-navigation.mjs
node scripts/check-site-links.mjs
```

接口测试覆盖 URL / 短链校验、WBI 签名、分 P、实际清晰度、登录态失效、试看与付费拒绝、请求体上限、源校验和 Range 转发。媒体测试使用本地生成的 1 秒 H.264 + AAC 样本，验证内存和文件写入两种模式均保留 12 个视频包、完整声音轨道和时长，并验证取消行为。

扫码测试覆盖当前 / 旧版二维码、等待 / 确认 / 过期状态、凭据提取与账号二次校验、加密 Cookie、跨源及篡改拒绝、过期会话、退出、取消、自动使用扫码会话解析，以及前端轮询、刷新、网络失败和下载期间禁用登录操作。新增后共 30 项测试通过，TypeScript 检查通过。真实 B 站二维码生成及待扫码轮询、浏览器本地二维码显示已验证；完整账号确认及登录后高清以模拟接口覆盖，未代用户完成个人账号登录。

2026-10-25 实际联调：以 `BV1bK411W797?p=2` 测试解析 → 同源代理 → 下载 → 合成流程，生成约 6.93 MB 的 640×360 MP4；ffprobe 确认 H.264 视频和 AAC 音频两条轨道、约 97.94 秒时长，ffmpeg 完整解码无错误。随后在真实浏览器中完成同一视频的解析、清晰度选择、MP4 合成和保存，保存文件也通过 ffprobe 检查。手机宽度下无横向溢出。未使用账号凭据，登录高清行为由接口模拟测试覆盖，未对真实登录态验证。

## 参考与许可

- [yt-dlp 的 Bilibili extractor](https://github.com/yt-dlp/yt-dlp/blob/master/yt_dlp/extractor/bilibili.py)：参考 WBI / DASH 流程，本工具未复制其 Python 代码。
- [Mediabunny 1.62.1](https://github.com/Vanilagy/mediabunny)：MPL-2.0，本地文件和许可证位于 `assets/vendor/mediabunny-1.62.1/`；未修改库。
- [js-md5 0.8.3](https://github.com/emn178/js-md5)：MIT，位于 `assets/vendor/js-md5-0.8.3/`，增加 ESM 包装，使用便携 JavaScript 实现。
- [QRCode.js](https://github.com/davidshimjs/qrcodejs)：复用站内二维码工具的本地模块，MIT，许可证保留在 `tools/utility/vendor/LICENSE.qrcodejs`。
- 测试媒体由 FFmpeg 的 `testsrc` / `sine` 程序生成，不含外部音视频素材。真实视频测试产物仅放在忽略的 `.local-tools/`，不随站点分发。
