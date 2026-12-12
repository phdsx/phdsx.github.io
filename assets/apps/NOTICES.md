# 工具组件与素材声明

从旧站迁移的工具代码保留原 AGPL-3.0-or-later 许可，见同目录 LICENSE。第三方组件和素材仍各自适用原许可。

| 路径或组件 | 许可证 | 说明 |
| --- | --- | --- |
| `assets/vendor/exiftool-wasm-1.0.4/` | Apache-2.0 / MIT / Perl 原许可 | colorhythm 的 ExifTool WebAssembly 封装及 zeroperl、Perl、ExifTool 13.59；用于本地读取相机快门次数。保留原版文件、许可证、来源和 SHA-256，详见该目录 README。 |
| `tools/lifestyle/pokemon-map/` | 组件按原许可；宝可梦形象归其原权利人 | 保留 MapLibre 许可和 `DATA_SOURCES.md`。宝可梦配图来源为 PokéAPI sprites，不因本站许可改变；数据来源、覆盖与访问限制见项目说明。React、Lucide、Turf 和 polygon-clipping 的许可随构建依赖保留，打包资源保留许可注释。 |
| `assets/vendor/jsdiff-8.0.3/` | BSD-3-Clause | [jsdiff 8.0.3](https://github.com/kpdecker/jsdiff/tree/v8.0.3)，仅复用 Myers 差异算法的 `base.js` 和 `array.js`；文件未修改，版本和校验值见该目录 README，完整许可证见 [`LICENSE`](assets/vendor/jsdiff-8.0.3/LICENSE)。 |
| `tools/document/word-compare*` 与 `tools/document/vendor/word-compare/` | Doc Diff 对齐算法 MIT，fflate MIT，docx-preview Apache-2.0，JSZip MIT 或 GPL-3.0 | 从 Word 文档对比附件移入，沿用 fflate 0.8.2 和包含 JSZip 3.10.1 的 docx-preview 0.3.6，复用站内 jsdiff 模块。比较页面与依赖目录均提供 [随附许可](tools/document/vendor/word-compare/LICENSES.txt)。 |
| `assets/vendor/hls.js-1.7.4/` | Apache-2.0 | [hls.js 1.7.4](https://github.com/video-dev/hls.js/releases/tag/v1.7.4) 原版浏览器构建，用于电视直播的 HLS 播放。保留[上游版权声明](assets/vendor/hls.js-1.7.4/LICENSE)和[完整许可](assets/vendor/hls.js-1.7.4/APACHE-2.0.txt)。 |
| `assets/vendor/sax-1.6.1/` | BlueOak-1.0.0 | [sax 1.6.1](https://registry.npmjs.org/sax/-/sax-1.6.1.tgz) 的浏览器 ESM 构建，用于后台流式读取 XMLTV。[上游许可](assets/vendor/sax-1.6.1/LICENSE.md)随附。 |
| `tools/utility/vendor/qrcode.min.js` | MIT License | [QRCode.js](https://github.com/davidshimjs/qrcodejs)，站内二维码生成器与 B 站扫码登录共用本地模块；完整许可见 `LICENSE.qrcodejs`。 |
| `tools/document/vendor/pinyin-pro-3.27.0/` | MIT License | [pinyin-pro 3.27.0](https://www.npmjs.com/package/pinyin-pro/v/3.27.0) 的原版浏览器构建，用于 EQ 拼音生成器。完整许可见 [`LICENSE`](tools/document/vendor/pinyin-pro-3.27.0/LICENSE)。 |
| 取帧 | [取帧源码](https://github.com/phdsx/videodownloader) | M3U8 Parser 及 Mediabunny 许可见 tools/media/frames/vendor。 |
| Tailwind CSS | MIT | 见 Tailwind-LICENSE.txt。 |
| Font Awesome 4.7 | 字体 SIL OFL 1.1，CSS MIT | [Font Awesome by Dave Gandy](https://fontawesome.com/v4/license/) |
| Exif.js、OpenCC-JS | MIT | 见 assets/vendor 各组件许可。 |
