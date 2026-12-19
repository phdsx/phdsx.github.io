// 简体中文源文案 → [繁體中文, English]，缺失的翻译回退到源文案。
const messages = {
 "推荐项目": ["推薦專案","Recommended projects"],
 "可交互的网页组件与界面示例": ["可互動的網頁元件與介面範例","Interactive web components and UI demos"],
 "在 Windows 上用 AirDrop 互传文件": ["在 Windows 上用 AirDrop 互傳檔案","AirDrop file sharing on Windows"],
 "Windows 任务管理与性能监控": ["Windows 工作管理與效能監控","Windows task manager and performance monitor"],
 "博客笔记": ["部落格筆記","Blog"],
 "编程教程与站点记录": ["程式設計教學與網站紀錄","Programming tutorials and site updates"],
 "小说连载": ["小說連載","Serial fiction"],
 "零号回声": ["零號回聲","Echo Zero"],
 "电话黄页": ["電話黃頁","Phone directory"],
 "常用服务电话": ["常用服務電話","Service numbers"],
 "游戏厅": ["遊戲廳","Game Room"],
 "从 A 股模拟器到双人棋局，探索 33 款游戏": ["從 A 股模擬器到雙人棋局，探索 33 款遊戲","Explore 33 games, from stock trading to board games"],
 "红果短剧电脑版": ["紅果短劇電腦版","Hongguo Desktop"],
 "Windows 第三方播放器 · 原下载页已失效": ["Windows 第三方播放器 · 原下載頁已失效","Windows player · Original download unavailable"],
 "在兼容的安卓车机上使用 CarPlay": ["在相容的 Android 車機上使用 CarPlay","CarPlay for compatible Android head units"],
 "3D 云游": ["3D 雲遊","3D tours"],
 "在北京、福建和青海探索 11 个三维场景": ["在北京、福建和青海探索 11 個三維場景","Explore 11 scenes in Beijing, Fujian and Qinghai"],
 "鹈鹕自行车测试": ["鵜鶘自行車測試","The pelican bicycle test"],
 "AI 实验": ["AI 實驗","AI experiment"],
 "相机快门次数": ["相機快門次數","Shutter count"],
 "读取原片中的快门与拍摄计数": ["讀取原片中的快門與拍攝計數","Read shutter counts from original files"],
 "图片裁剪": ["圖片裁剪","Crop images"],
 "逐张调整照片裁剪区域": ["逐張調整照片裁剪區域","Set a separate crop for each image"],
 "批量图片裁剪": ["批次圖片裁剪","Batch crop"],
 "将同一裁剪区域应用到多张图": ["將相同裁剪區域套用至多張圖片","Apply one crop to multiple images"],
 "图片水印与 EXIF 编辑器": ["圖片浮水印與 EXIF 編輯器","Watermark & EXIF"],
 "添加文字、图片或 EXIF 水印": ["加入文字、圖片或 EXIF 浮水印","Add text, images and camera metadata"],
 "文本差异比对": ["文字差異比對","Text diff"],
 "对比两段文字的增删与修改": ["比較兩段文字的增刪與修改","Highlight changes between two texts"],
 "大小写转换": ["大小寫轉換","Change case"],
 "切换英文大小写与首字母格式": ["切換英文大小寫與首字母格式","Change letter case and capitalization"],
 "文本格式化": ["文字格式化","Format text"],
 "整理段落、空格和换行": ["整理段落、空格和換行","Clean up spacing and line breaks"],
 "Word 文档对比": ["Word 文件比對","Compare Word files"],
 "比对 DOCX 文件并导出修订稿": ["比對 DOCX 檔案並匯出修訂稿","Compare DOCX files and export revisions"],
 "EQ 单字拼音域代码生成器": ["EQ 單字拼音功能變數產生器","Word pinyin fields"],
 "为汉字生成 Word 拼音域代码": ["為漢字產生 Word 拼音功能變數","Generate EQ fields for Chinese characters"],
 "PPT 放映悬浮倒计时": ["PPT 放映懸浮倒數計時","Presentation timer"],
 "可拖动的演示计时器": ["可拖曳的簡報計時器","Floating timer for presentations"],
 "下班倒计时": ["下班倒數計時","Work countdown"],
 "按作息计算剩余工作时间": ["依作息計算剩餘工作時間","Time left in the workday"],
 "自定义倒计时": ["自訂倒數計時","Custom countdown"],
 "按时、分、秒设置计时器": ["依時、分、秒設定計時器","Set hours, minutes and seconds"],
 "视频转动图": ["影片轉動圖","Video to GIF or WebP"],
 "批量将视频转为 WebP 或 GIF 动图，支持打包下载。": ["批次將影片轉為 WebP 或 GIF 動圖，支援打包下載。","Convert videos to animated WebP or GIF in batches and download a ZIP."],
 "电视直播": ["電視直播","Live TV"],
 "收看国内与全球直播，查看节目单和预约": ["收看國內與全球直播，查看節目表與預約","Watch Chinese and international TV with schedules and reminders"],
 "分享链接账号识别": ["分享連結帳號識別","Share link inspector"],
 "从完整抖音链接识别分享人 UID": ["從完整抖音連結識別分享者 UID","Read the sharer UID from a full Douyin URL"],
 "视频在线解析 · 多平台下载": ["影片線上解析 · 多平台下載","Multi-platform video"],
 "识别平台，使用本地版解析播放页": ["識別平台，使用本機版解析播放頁","Identify platforms and open the local downloader"],
 "VIP 视频解析": ["VIP 影片解析","Video link parser"],
 "提取可访问网页中的视频地址": ["擷取可存取網頁中的影片網址","Extract media URLs from readable pages"],
 "取帧 · 视频下载": ["取幀 · 影片下載","Frame · Video downloader"],
 "保存媒体直链和 M3U8 点播": ["儲存媒體直連和 M3U8 隨選影片","Save direct video links and M3U8 streams"],
 "宝可梦视野地图": ["寶可夢視野地圖","Pokémon map"],
 "查看宝可梦、道馆和补给站": ["查看寶可夢、道館與補給站","Explore Pokémon, gyms and PokéStops"],
 "吃啥饭": ["吃啥飯","Meal picker"],
 "随机搭配主食、菜品和饮料": ["隨機搭配主食、菜色和飲料","Pick a main dish, sides and drink"],
 "子女性别娱乐模拟器": ["子女性別娛樂模擬器","Baby gender simulator"],
 "随机生成结果，仅供娱乐": ["隨機產生結果，僅供娛樂","A random result just for fun"],
 "雷击概率娱乐计算器": ["雷擊機率娛樂計算器","Lightning calculator"],
 "趣味问答，模拟雷击概率": ["趣味問答，模擬雷擊機率","A playful lightning quiz"],
 "全部分类": ["全部分類","All categories"],
 "工具分类": ["工具分類","Tool category"],
 "文本处理": ["文字處理","Text"],
 "文档与办公": ["文件與辦公","Office"],
 "时间工具": ["時間工具","Time"],
 "视频与媒体": ["影片與媒體","Media"],
 "通用工具": ["通用工具","Utilities"],
 "生活工具": ["生活工具","Lifestyle"],
 "趣味工具": ["趣味工具","Fun"],
 "本地版源码": ["本機版原始碼","Local source"],
 "网页版保存视频直链和 M3U8 点播，本地版支持多平台播放页。": ["網頁版儲存影片直連和 M3U8 隨選影片，本機版支援多平台播放頁。","Save direct links and M3U8 streams online. Use the local app for video pages."],
 "模型评测": ["模型評測","Benchmarks"],
 "AI 雷达": ["AI 雷達","AI Radar"],
 "模型评分、视觉 IQ 与重置预测": ["模型評分、視覺 IQ 與重設預測","Model scores, visual IQ and reset forecasts"],
 "将文字、网址或小文件转为二维码": ["將文字、網址或小檔案轉為 QR 碼","Encode text, URLs and small files"],
 "我的作品": ["我的作品","My work"],
 "资源导航": ["資源導航","Resources"],
 "在线工具": ["線上工具","Online tools"],
 "工具": ["工具","Tools"],
 "全站": ["全站","Site"],
 "搜索范围": ["搜尋範圍","Search scope"],
 "筛选工具": ["篩選工具","Filter tools"],
 "按名称、用途或格式筛选，如取色、压缩、WebP": ["依名稱、用途或格式篩選，如取色、壓縮、WebP","Filter by name, task or format, e.g. resize or WebP"],
 "筛选工具或关联词…": ["篩選工具或關聯詞…","Filter tools…"],
 "常用关联词": ["常用關聯詞","Common keywords"],
 "清除筛选": ["清除篩選","Clear filters"],
 "没有匹配的工具": ["沒有符合的工具","No matching tools"],
 "共 {n} 个工具": ["共 {n} 個工具","{n} tools"],
 "共 1 个工具": ["共 1 個工具","1 tool"],
 "网站收藏": ["網站收藏","Bookmarks"],
 "其他名单": ["其他名單","Other lists"],
 "工具与资源导航站源码": ["工具與資源導覽站原始碼","Source for this directory"],
 "单文件图片工具源码": ["單檔圖片工具原始碼","Single-file image editor source"],
 "开源桌面软件": ["開源桌面軟體","Open-source desktop apps"],
 "设计资源": ["設計資源","Design resources"],
 "按主题整理的软件和网站": ["按主題整理的軟體和網站","Apps and sites by topic"],
 "查看名单": ["檢視名單","View lists"],
 "在线使用或下载": ["線上使用或下載","Use online or offline"],
 "图片、文本与开发": ["圖片、文字與開發","Images, text & code"],
 "查看工具": ["檢視工具","Browse tools"],
 "浏览源码": ["瀏覽原始碼","View source"],
 "桌面与效率应用": ["桌面與生產力應用","Desktop apps"],
 "查看软件": ["檢視軟體","Browse apps"],
 "字体、图标与文档": ["字型、圖示與文件","Fonts, icons & docs"],
 "浏览网站": ["瀏覽網站","Browse sites"],
 "子栏目": ["子欄目","Subsections"],
 "当前位置": ["目前位置","Breadcrumbs"],
 "首页": ["首頁","Home"],
 "工具箱": ["工具箱","Tools"],
 "软件": ["軟體","Software"],
 "AI 导航": ["AI 導航","AI Hub"],
 "实验室": ["實驗室","Lab"],
 "资料库": ["資料庫","Library"],
 "文章": ["文章","Articles"],
 "主导航": ["主導航","Main navigation"],
 "导航菜单": ["導航選單","Menu"],
 "全站搜索": ["全站搜尋","Search all resources"],
 "搜索工具、软件、项目、文章…": ["搜尋工具、軟體、專案、文章…","Search tools, apps, projects and articles…"],
 "清空搜索": ["清空搜尋","Clear search"],
 "搜索结果": ["搜尋結果","Search results"],
 "常用工具": ["常用工具","Quick tools"],
 "缩放图片与转换格式": ["縮放圖片與轉換格式","Resize & convert images"],
 "校验、美化与压缩": ["驗證、排版與壓縮","Validate, format & minify"],
 "文字或链接生成二维码": ["文字或連結轉 QR 碼","Convert text or links"],
 "日期与时间戳互转": ["日期與時間戳互轉","Convert dates & times"],
 "HEX 与 RGB 互转": ["HEX 與 RGB 互轉","Convert HEX and RGB"],
 "统计字符、单词与字节": ["統計字元、單字與位元組","Count words and bytes"],
 "UTF-8 文本编解码": ["UTF-8 文字編解碼","Convert UTF-8 text"],
 "快捷分类": ["快捷分類","Categories"],
 "AI 工具": ["AI 工具","AI tools"],
 "精选项目": ["精選專案","Featured project"],
 "查看发布": ["檢視發佈","View release"],
 "查看项目": ["檢視專案","View project"],
 "探索更多": ["探索更多","Explore more"],
 "GitHub 精选": ["GitHub 精選","GitHub picks"],
 "已 Star 的项目": ["已 Star 的專案","Starred projects"],
 "全部语言": ["全部語言","All languages"],
 "未标注语言": ["未標註語言","Unspecified"],
 "按编程语言筛选": ["依程式語言篩選","Filter by language"],
 "项目排序": ["專案排序","Sort repositories"],
 "最近收藏": ["最近收藏","Recently starred"],
 "Star 数最多": ["Star 數最多","Most stars"],
 "加载更多": ["載入更多","Load more"],
 "暂无项目简介": ["暫無專案簡介","No description provided"],
 "暂无公开收藏": ["暫無公開收藏","No public stars yet"],
 "浏览项目": ["瀏覽專案","Browse"],
 "Demo 实验室": ["Demo 實驗室","Demo lab"],
 "回到顶部": ["回到頂部","Back to top"],
 "关闭": ["關閉","Close"],
 "语言": ["語言","Language"],
 "工具与资源": ["工具與資源","Tools & Resources"],
 "常用在线工具、软件推荐、GitHub 开源项目、AI 工具、创意实验和文章资料。": ["常用線上工具、軟體推薦、GitHub 開源專案、AI 工具、創意實驗和文章資料。","Everyday tools, software picks, GitHub projects, AI apps, creative demos and articles."],
 "软件中心": ["軟體中心","Software"],
 "GitHub 导航": ["GitHub 導航","GitHub directory"],
 "轻图": ["輕圖","LitePic"],
 "本地图片处理工具": ["本地圖片處理工具","Local image editor"],
 "立即使用": ["立即使用","Open app"],
 "AI 工具集": ["AI 工具集","AI tools"],
 "对话、绘画与创作": ["對話、繪畫與創作","Chat, art & more"],
 "查看合集": ["檢視合集","Browse"],
 "创意与交互实验": ["創意與互動實驗","Interactive demos"],
 "探索 Demo": ["探索 Demo","Explore"],
 "图片压缩": ["圖片壓縮","Compress"],
 "调整尺寸、压缩与转换格式": ["調整尺寸、壓縮與轉換格式","Resize, compress and convert images"],
 "JSON 格式化": ["JSON 格式化","Format JSON"],
 "校验、美化和压缩 JSON": ["校驗、美化和壓縮 JSON","Validate, format and minify JSON"],
 "二维码生成": ["QR 碼生成","QR code"],
 "将文字或链接保存为二维码": ["將文字或連結儲存為QR 碼","Turn text or a link into a QR code"],
 "时间戳转换": ["時間戳轉換","Timestamp"],
 "Unix 时间戳与本地日期互转": ["Unix 時間戳與本地日期互轉","Convert Unix time to local time and back"],
 "颜色转换": ["顏色轉換","Colors"],
 "选取颜色，转换 HEX 和 RGB": ["選取顏色，轉換 HEX 和 RGB","Pick a color and convert HEX and RGB"],
 "字数统计": ["字數統計","Word count"],
 "统计字符、字节、汉字与单词": ["統計字元、位元組、漢字與單詞","Count characters, bytes and words"],
 "URL 编解码": ["URL 編解碼","URL codec"],
 "转义和还原网址参数": ["轉義和還原網址引數","Encode or decode URL parameters"],
 "Base64 编解码": ["Base64 編解碼","Base64 codec"],
 "编码与解码 UTF-8 文本": ["編碼與解碼 UTF-8 文本","Encode or decode UTF-8 text"],
 "文本去重": ["文本去重","Clean text"],
 "去除重复行和空白行": ["去除重複行和空白行","Remove duplicate or blank lines"],
 "日期计算": ["日期計算","Date difference"],
 "计算两个日期相隔的天数": ["計算兩個日期相隔的天數","Count the days between two dates"],
 "UUID 生成": ["UUID 生成","UUID generator"],
 "生成随机 UUID v4 标识符": ["生成隨機 UUID v4 識別符號","Generate a random UUID v4"],
 "文件大小换算": ["檔案大小換算","File size converter"],
 "换算字节与二进制容量单位": ["換算位元組與二進位制容量單位","Convert bytes and binary units"],
 "调整图片尺寸、质量和格式。单文件版可离线使用。": ["調整圖片尺寸、品質和格式。單檔版可離線使用。","Resize and convert images. Download a single HTML file to use offline."],
 "代码编辑与调试": ["程式碼編輯與除錯","Code editing and debugging"],
 "本地双向链接笔记": ["本地雙向連結筆記","Linked notes on your device"],
 "界面设计与原型协作": ["介面設計與原型協作","Design and prototyping"],
 "团队文档与项目管理": ["團隊文件與專案管理","Team docs and projects"],
 "开源网页浏览器": ["開源網頁瀏覽器","Open-source web browser"],
 "3D 建模与动画制作": ["3D 建模與動畫製作","3D modeling and animation"],
 "轻量文本编辑器": ["輕量文本編輯器","Lightweight text editor"],
 "API 调试与测试": ["API 除錯與測試","API debugging and testing"],
 "构建和运行容器": ["構建和執行容器","Build and run containers"],
 "浏览热门开源仓库": ["瀏覽熱門開源倉庫","Discover trending repositories"],
 "按主题发现项目": ["按主題發現專案","Browse projects by topic"],
 "按领域整理的资源清单": ["按領域整理的資源清單","Curated lists by field"],
 "Windows 效率工具集": ["Windows 效率工具集","Productivity tools for Windows"],
 "局域网跨设备传输文件": ["區域網跨裝置傳輸檔案","Share files on a local network"],
 "多系统启动盘制作工具": ["多系統啟動盤製作工具","Create multiboot USB drives"],
 "任务栏网速与性能监控": ["工作列網速與效能監控","Monitor network speed and system usage"],
 "截图和屏幕录制": ["截圖和螢幕錄製","Capture screenshots and video"],
 "多语言编程学习资源": ["多語言程式設計學習資源","Programming books in many languages"],
 "通用对话与内容创作": ["通用對話與內容創作","Chat and content creation"],
 "对话与搜索": ["對話與搜尋","Chat & search"],
 "写作与文档分析": ["寫作與文件分析","Writing and document analysis"],
 "对话与推理": ["對話與推理","Chat and reasoning"],
 "多模态对话": ["多模態對話","Multimodal chat"],
 "联网搜索与资料整理": ["聯網搜尋與資料整理","Web search and research"],
 "AI 编程编辑器": ["AI 程式設計編輯器","AI code editor"],
 "编程": ["程式設計","Coding"],
 "图像生成与创意探索": ["影像生成與創意探索","Image generation and visual ideas"],
 "图像与影音": ["影像與影音","Creative media"],
 "可灵 AI": ["可靈 AI","Kling AI"],
 "图像与视频生成": ["影像與影片生成","Image and video generation"],
 "音乐与歌曲生成": ["音樂與歌曲生成","Generate music and songs"],
 "引力微光": ["引力微光","Gravity trails"],
 "移动指针，拨动粒子光轨": ["移動指標，撥動粒子光軌","Guide glowing particles with your pointer"],
 "渐变工坊": ["漸變工坊","Gradient studio"],
 "调整色彩和角度，复制 CSS": ["調整色彩和角度，複製 CSS","Choose colors and an angle, then copy CSS"],
 "品牌黑名单": ["品牌黑名單","Brand blacklist"],
 "按品牌查看记录、日期与来源": ["按品牌檢視記錄、日期與來源","Browse records, dates and sources by brand"],
 "开源字体库": ["開源字型庫","Open fonts"],
 "Google Fonts 字体预览与下载": ["Google Fonts 字型預覽與下載","Preview and download Google Fonts"],
 "配色参考": ["配色參考","Color palettes"],
 "浏览 Color Hunt 配色方案": ["瀏覽 Color Hunt 配色方案","Browse palettes on Color Hunt"],
 "Web 开发手册": ["Web 開發手冊","Web development guide"],
 "MDN 中文文档": ["MDN 中文文件","MDN Web Docs"],
 "图标资料库": ["圖示資料庫","Icon library"],
 "Phosphor 多种字重的矢量图标": ["Phosphor 多種字重的向量圖示","Phosphor vector icons in multiple weights"],
 "公共领域藏品": ["公共領域藏品","Public domain collections"],
 "Smithsonian 开放获取资源": ["Smithsonian 開放獲取資源","Smithsonian Open Access"],
 "图片压缩时，先调尺寸还是先调质量？": ["圖片壓縮時，先調尺寸還是先調品質？","Resizing or quality: which comes first?"],
 "图片处理": ["圖片處理","Images"],
 "打开轻图": ["開啟輕圖","Open LitePic"],
 "把浏览器工具做成一个可以带走的文件": ["把瀏覽器工具做成一個可以帶走的檔案","How to make a browser tool portable"],
 "开发笔记": ["開發筆記","Development"],
 "同一个时间戳，为什么会显示不同的日期？": ["同一個時間戳，為什麼會顯示不同的日期？","How can one timestamp show different dates?"],
 "实用技巧": ["實用技巧","Tips"],
 "试试时间戳转换": ["試試時間戳轉換","Try the timestamp converter"],
 "全部工具": ["全部工具","All tools"],
 "查看分类": ["檢視分類","Browse category"],
 "分类": ["分類","Category"],
 "介绍": ["介紹","Info"],
 "获取": ["獲取","Get"],
 "精选推荐": ["精選推薦","Featured"],
 "软件推荐": ["軟體推薦","App picks"],
 "全部软件": ["全部軟體","All apps"],
 "开源项目": ["開源專案","Open source"],
 "文章与分享": ["文章與分享","Articles"],
 "全部文章": ["全部文章","All articles"],
 "资料与名单": ["資料與名單","Resources & lists"],
 "全部资料": ["全部資料","All resources"],
 "软件发布": ["軟體釋出","Releases"],
 "打开": ["開啟","Open"],
 "下载": ["下載","Download"],
 "全部": ["全部","All"],
 "没有找到匹配的内容，试试其他关键词。": ["沒有找到匹配的內容，試試其他關鍵詞。","No matches. Try another keyword."],
 "原始文本": ["原始文本","Source text"],
 "在这里输入或粘贴文本": ["在這裡輸入或貼上文本","Enter or paste text here"],
 "已复制": ["已複製","Copied"],
 "请手动复制": ["請手動複製","Copy manually"],
 "格式化": ["格式化","Format"],
 "压缩": ["壓縮","Minify"],
 "编码": ["編碼","Encode"],
 "解码": ["解碼","Decode"],
 "去除重复行": ["去除重複行","Remove duplicates"],
 "去除空行": ["去除空行","Remove blank lines"],
 "复制": ["複製","Copy"],
 "清空": ["清空","Clear"],
 "粘贴 JSON，例如": ["貼上 JSON，例如","Paste JSON, for example"],
 "请先输入内容。": ["請先輸入內容。","Enter some text first."],
 "JSON 格式有误。": ["JSON 格式有誤。","Invalid JSON. "],
 "无法转换，请检查输入的编码和字符。": ["無法轉換，請檢查輸入的編碼和字元。","Check the encoding and characters in your input."],
 "字符": ["字元","Characters"],
 "汉字": ["漢字","Han characters"],
 "英文单词": ["英文單詞","English words"],
 "UTF-8 字节": ["UTF-8 位元組","UTF-8 bytes"],
 "生成的二维码": ["生成的QR 碼","Generated QR code"],
 "生成二维码": ["生成QR 碼","Generate QR code"],
 "下载 PNG": ["下載 PNG","Download PNG"],
 "输入网址或文字": ["輸入網址或文字","Enter a URL or text"],
 "请输入网址或文字。": ["請輸入網址或文字。","Enter a URL or some text."],
 "内容过长，请缩短后再生成。": ["內容過長，請縮短後再生成。","The content is too long. Shorten it and try again."],
 "Unix 时间戳": ["Unix 時間戳","Unix timestamp"],
 "单位": ["單位","Unit"],
 "秒": ["秒","Seconds"],
 "毫秒": ["毫秒","Milliseconds"],
 "本地时间": ["本地時間","Local time"],
 "转为日期": ["轉為日期","To date"],
 "转为时间戳": ["轉為時間戳","To timestamp"],
 "当前时间": ["當前時間","Now"],
 "请检查时间范围。": ["請檢查時間範圍。","Check the date range."],
 "请输入时间戳。": ["請輸入時間戳。","Enter a timestamp."],
 "点选颜色": ["點選顏色","Pick a color"],
 "复制 HEX": ["複製 HEX","Copy HEX"],
 "复制 RGB": ["複製 RGB","Copy RGB"],
 "请输入三个 0 到 255 的数值。": ["請輸入三個 0 到 255 的數值。","Enter three numbers from 0 to 255."],
 "请输入 3 位或 6 位十六进制颜色。": ["請輸入 3 位或 6 位十六進位制顏色。","Enter a 3- or 6-digit hex color."],
 "起始日期": ["起始日期","Start date"],
 "结束日期": ["結束日期","End date"],
 "相隔 {0} 天，首尾都计入共 {1} 天。": ["相隔 {0} 天，首尾都計入共 {1} 天。","Days apart — {0}. Including both dates — {1}."],
 "请选择两个日期。": ["請選擇兩個日期。","Select both dates."],
 "文件大小": ["檔案大小","File size"],
 "请输入有效的非负数值。": ["請輸入有效的非負數值。","Enter a valid non-negative number."],
 "重新生成": ["重新生成","Regenerate"],
 "起点": ["起點","Start"],
 "终点": ["終點","End"],
 "角度": ["角度","Angle"],
 "复制 CSS": ["複製 CSS","Copy CSS"],
 "移动指针改变粒子轨迹": ["移動指標改變粒子軌跡","Move the pointer to change the particle paths"],
 "在画面里拖动，改变光点的旋转中心。": ["在畫面裡拖動，改變光點的旋轉中心。","Drag to change the center of rotation."],
 "暂停": ["暫停","Pause"],
 "继续": ["繼續","Resume"],
 "先看图片最终会显示多大。一张 4000 像素宽的照片，如果只放在 600 像素宽的卡片里，可以先试试导出成 1200 像素宽的图片，给高像素密度屏幕留出余量。": ["先看圖片最終會顯示多大。一張 4000 像素寬的照片，如果只放在 600 像素寬的卡片裡，可以先試試匯出成 1200 像素寬的圖片，給高像素密度螢幕留出餘量。","Start with the size at which the image will appear. If a 4,000-pixel photo is going into a 600-pixel card, try exporting it at 1,200 pixels wide. That leaves room for high-density displays."],
 "在轻图中打开原图，设置最大宽度，再选择 WebP 或 JPEG。把质量先设为 85，对比文件大小和预览。放大查看发丝、树叶、暗部渐变，这些地方比较容易出现压缩痕迹。": ["在輕圖中開啟原圖，設定最大寬度，再選擇 WebP 或 JPEG。把品質先設為 85，對比檔案大小和預覽。放大檢視髮絲、樹葉、暗部漸變，這些地方比較容易出現壓縮痕跡。","Open the original in LitePic, set the maximum width and choose WebP or JPEG. Start at 85% quality and compare the file size with the preview. Zoom in on hair, foliage and dark gradients to spot compression artifacts."],
 "带有小字的截图适合保留 PNG。需要透明背景时，选择 PNG 或 WebP。导出后留一份原稿，下一次修改时从原稿开始。": ["帶有小字的截圖適合保留 PNG。需要透明背景時，選擇 PNG 或 WebP。匯出後留一份原稿，下一次修改時從原稿開始。","Keep PNG for screenshots with small text. For transparent backgrounds, use PNG or WebP. Keep the original so you can start from it the next time you edit."],
 "试着断开网络，再双击下载好的轻图。选图、预览和导出都可以工作，因为页面用到的样式和脚本都放在同一个 HTML 文件里。": ["試著斷開網路，再雙擊下載好的輕圖。選圖、預覽和匯出都可以工作，因為頁面用到的樣式和指令碼都放在同一個 HTML 檔案裡。","Disconnect from the internet and open the downloaded copy of LitePic. Image selection, previews and exports still work because the styles and code live inside one HTML file."],
 "图片由文件选择器交给浏览器，通过对象 URL 加载，再按目标尺寸绘制到 Canvas。导出时用 toBlob 得到新文件，用带 download 属性的链接交给用户保存。": ["圖片由檔案選擇器交給瀏覽器，通過物件 URL 載入，再按目標尺寸繪製到 Canvas。匯出時用 toBlob 得到新檔案，用帶 download 屬性的連結交給使用者儲存。","A file picker supplies the image to the browser. An object URL loads it, then a canvas draws it at the chosen dimensions. The toBlob method creates a new file, and a link with the download attribute lets you save it."],
 "这种做法适用于处理本地输入的小工具。若要引用外部字体、脚本或图片，要逐项检查离线情况下它们是否仍然可用。": ["這種做法適用於處理本地輸入的小工具。若要引用外部字型、指令碼或圖片，要逐項檢查離線情況下它們是否仍然可用。","This approach works well for small tools that process local input. If your page uses external fonts, scripts or images, check each one offline."],
 "时间戳表示一个确定的瞬间，日历上的日期取决于所在时区。比如时间戳 0 在 UTC 是 1970 年 1 月 1 日零点，在上海是当天早上八点。": ["時間戳表示一個確定的瞬間，日曆上的日期取決於所在時區。比如時間戳 0 在 UTC 是 1970 年 1 月 1 日零點，在上海是當天早上八點。","A timestamp points to a single instant. The calendar date depends on the time zone. Unix timestamp 0 means midnight on January 1, 1970 in UTC and 8 a.m. that day in Shanghai."],
 "遇到相差几十年的转换结果，先确认单位。JavaScript 的 Date 使用毫秒，许多接口返回秒。把秒数乘以 1000，就能得到对应的毫秒数。": ["遇到相差幾十年的轉換結果，先確認單位。JavaScript 的 Date 使用毫秒，許多介面返回秒。把秒數乘以 1000，就能得到對應的毫秒數。","If your result is decades off, check the units first. JavaScript dates use milliseconds, while many APIs return seconds. Multiply seconds by 1,000 to get milliseconds."],
 "可以在时间戳工具里输入 0，切换单位，然后对照本地时间和 UTC 时间。两者指向同一个瞬间。": ["可以在時間戳工具裡輸入 0，切換單位，然後對照本地時間和 UTC 時間。兩者指向同一個瞬間。","Enter 0 in the timestamp converter, switch units and compare local time with UTC. Both represent the same instant."]
};
const langSelect = document.getElementById("language");
const languageKey = "toolbox.language";
function savedLanguage() {
  try { return localStorage.getItem(languageKey); } catch { return null; }
}
const languages = ["zh-CN","zh-TW","en"];
const browserLanguage = /^zh-(TW|HK|MO|Hant)/i.test(navigator.language) ? "zh-TW"
  : /^en/i.test(navigator.language) ? "en" : "zh-CN";
const requested = new URL(location.href).searchParams.get("lang") || savedLanguage();
let locale = languages.includes(requested) ? requested : browserLanguage;
function tr(value) {
  return messages[value]?.[languages.indexOf(locale)-1] ?? value;
}
function setLanguage(value) {
  document.documentElement.lang = locale = langSelect.value = value;
  try { localStorage.setItem(languageKey, value); } catch {}
}
document.documentElement.lang = langSelect.value = locale;

// Bind only the static UI text. Never translate user input or converted data.
function bindLabels(root) {
  const labels = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode, original = node.nodeValue.trim();
    if (Object.hasOwn(messages, original)) labels.push(()=>node.nodeValue=tr(original));
  }
  for (const element of root.querySelectorAll("[aria-label],[alt],[placeholder]")) {
    for (const attr of ["aria-label","alt","placeholder"]) {
      const original = element.getAttribute(attr);
      if (original && Object.hasOwn(messages,original)) labels.push(()=>element.setAttribute(attr,tr(original)));
    }
  }
  const refresh = ()=>labels.forEach(fn=>fn());
  refresh();
  return refresh;
}

// Keep all keyword translations searchable, regardless of the selected language.
const keywordLabels = {
  "图片": ["圖片","Images"],
  "文件": ["檔案","Files"],
  "相机": ["相機","Camera"],
  "裁剪": ["裁剪","Crop"],
  "批量": ["批次","Batch"],
  "水印": ["浮水印","Watermark"],
  "对比": ["比對","Compare"],
  "英文": ["英文","English"],
  "文档": ["文件","Documents"],
  "拼音": ["拼音","Pinyin"],
  "倒计时": ["倒數計時","Countdown"],
  "演示": ["簡報","Presentation"],
  "工作": ["工作","Work"],
  "时间": ["時間","Time"],
  "提醒": ["提醒","Alert"],
  "直播": ["直播","Live"],
  "视频": ["影片","Video"],
  "电视": ["電視","TV"],
  "抖音": ["抖音","Douyin"],
  "识别": ["識別","Identify"],
  "下载": ["下載","Download"],
  "解析": ["解析","Parse"],
  "地图": ["地圖","Map"],
  "生活": ["生活","Lifestyle"],
  "查询": ["查詢","Search"],
  "美食": ["美食","Food"],
  "趣味": ["趣味","Fun"],
  "模拟": ["模擬","Simulate"],
  "设计": ["設計","Design"], "压缩": ["壓縮","Compress"], "缩放": ["縮放","Resize"],
  "转换": ["轉換","Convert"], "开发": ["開發","Dev"], "校验": ["驗證","Validate"],
  "生成": ["產生","Generate"], "链接": ["連結","Links"], "文本": ["文字","Text"],
  "日期": ["日期","Date"], "统计": ["統計","Count"], "字节": ["位元組","Bytes"],
  "编解码": ["編解碼","Encoding"], "转义": ["跳脫","Escape"], "清理": ["清理","Clean"],
  "去重": ["去重","Deduplicate"], "计算": ["計算","Calculate"], "天数": ["天數","Days"],
  "随机": ["隨機","Random"], "容量": ["容量","Storage"]
};
function keywordLabel(word) {
  return keywordLabels[word]?.[languages.indexOf(locale)-1] ?? tr(word);
}
for (const tool of tools) {
  const aliases = tool.keywords.flatMap(word=>[word, ...(keywordLabels[word] || messages[word] || [])]);
  tool.tags = [tool.tags, ...aliases].join(" ");
}

// Translate the static catalog before building the search index.
for (const item of [...tools,...Object.values(pages),...projects,...recommendedProjects,...collections,...features,...explore,...releases,...software,...ai,...desktopProjects,...lab,...articles,...bookmarks]) {
  item.tags = [item.tags, item.title, item.desc, ...(messages[item.title] || []), ...(messages[item.desc] || [])].filter(Boolean).join(" ");
  for (const key of ["title","label","desc","subtitle","action","group"]) {
    if (item[key]) item[key] = tr(item[key]);
  }
  if (item.body) item.body = item.body.map(tr);
  if (item.href === "https://developer.mozilla.org/zh-CN/" && locale !== "zh-CN") {
    item.href = "https://developer.mozilla.org/" + (locale === "en" ? "en-US" : locale) + "/";
  }
}
bindLabels(document.body);
const compactSearch = matchMedia("(max-width: 460px)");
function fitSearch() {
  const input = document.getElementById("query");
  if (document.getElementById("scope")?.value === "tools") {
    input.placeholder = tr(compactSearch.matches ? "筛选工具或关联词…" : "按名称、用途或格式筛选，如取色、压缩、WebP");
    return;
  }
  input.placeholder = compactSearch.matches ?
    {"zh-CN":"搜索工具与资源…","zh-TW":"搜尋工具與資源…",en:"Search Toolbox…"}[locale] :
    tr("搜索工具、软件、项目、文章…");
}
fitSearch();
compactSearch.addEventListener("change",fitSearch);
const meta = document.querySelector('meta[name="description"]');
meta.content=tr(meta.content);
langSelect.onchange = () => {
  setLanguage(langSelect.value);
  const url = new URL(location.href);
  if (savedLanguage() === locale) url.searchParams.delete("lang");
  else url.searchParams.set("lang",locale);
  if (url.href === location.href) location.reload();
  else location.replace(url);
};
function syncSavedLanguage() {
  const saved = savedLanguage();
  if (!languages.includes(saved) || saved === locale) return;
  // Preserve text in an open utility until the panel closes.
  const panel = document.querySelector("dialog[open]");
  if (panel) {
    panel.addEventListener("close",syncSavedLanguage,{once:true});
    return;
  }
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  if (url.href === location.href) location.reload();
  else location.replace(url);
}
window.addEventListener("storage", event=>{
  if(event.key===languageKey) syncSavedLanguage();
});
window.addEventListener("pageshow",event=>{
  if(event.persisted) syncSavedLanguage();
});
