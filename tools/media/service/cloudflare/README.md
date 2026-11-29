# 视频嗅探的线上部署

GitHub Pages 发布解析页面，Cloudflare 的 `phdsx-video-sniff` Worker 使用 Browser Run 加载公开网页和嵌入播放器。服务返回媒体地址，使用 Cloudflare 出站请求读取页面资源，并限制请求次数、页面大小及浏览器会话时长。

从仓库根目录安装并构建 Worker：

```powershell
npm --prefix tools/media/service/cloudflare ci
npm --prefix tools/media/service/cloudflare run check
npm --prefix tools/media/service/cloudflare run deploy
```

使用持有 Browser Run 权限的 Cloudflare 账户运行 Wrangler。配置中的 `SITE_ORIGIN` 对应正式网页来源。Browser Run 的包含额度和并发限制随账户套餐变化。

先验证发布的 HTTPS Worker，再在 GitHub 仓库的 **Settings → Secrets and variables → Actions → Variables** 中将 `VIDEO_SNIFF_API_ORIGIN` 设置为 Worker 的 HTTPS origin。GitHub Pages 工作流会在打包时把该地址写入解析页面。发布后打开 `/tools/media/vip-video-parser.html`，粘贴带动态播放器的公开网页，确认无需提交按钮即可显示媒体地址。
