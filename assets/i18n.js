(function () {
  const STORAGE_KEY = 'phdsx-language';
  const LANGUAGE_PARAM = 'lang';
  const languages = { zh: 'zh-CN', en: 'en' };
  const languageAliases = { zh: 'zh', 'zh-cn': 'zh', chinese: 'zh', en: 'en', 'en-us': 'en', english: 'en' };
  const messages = {
    'liveTV.name': ['电视直播', 'Live TV'],
    'liveTV.pageTitle': ['电视直播 - PHDSX', 'Live TV - PHDSX'],
    'liveTV.description': ['收看央视和地方台直播，搜索、收藏和切换频道。', 'Watch live CCTV and regional TV, search channels and save favorites.'],
    'liveTV.media': ['媒体工具', 'Media tools'],
    'liveTV.intro': ['在浏览器里收看央视、卫视和地方台。', 'Watch CCTV and regional stations in your browser.'],
    'liveTV.player': ['直播播放器', 'Live player'],
    'liveTV.guide': ['频道列表', 'Channels'],
    'liveTV.guideNow': ['正在播出', 'On now'],
    'liveTV.guideNext': ['接下来', 'Up next'],
    'liveTV.guideLoading': ['正在加载节目单…', 'Loading programme guide…'],
    'liveTV.guideUnavailable': ['节目单暂缺', 'Programme guide unavailable'],
    'liveTV.guideNoProgramme': ['暂无节目', 'No programme listed'],
    'liveTV.guideTomorrow': ['明天 {time}', 'Tomorrow {time}'],
    'liveTV.guideTimezone': ['节目时间为北京时间', 'Programme times are in Beijing time'],
    'liveTV.custom': ['自定义', 'Custom'],
    'liveTV.playlistImport': ['导入 M3U', 'Import M3U'],
    'liveTV.playlistLink': ['播放列表链接', 'Playlist URL'],
    'liveTV.playlistLoadLink': ['导入链接', 'Import URL'],
    'liveTV.playlistFile': ['导入本地文件', 'Import a file'],
    'liveTV.playlistHelp': ['支持 .m3u 和 .m3u8。已导入的列表保存在当前浏览器。', 'Supports .m3u and .m3u8. Imported lists are saved in this browser.'],
    'liveTV.playlistSaved': ['已导入的列表', 'Imported playlists'],
    'liveTV.playlistRemove': ['移除', 'Remove'],
    'liveTV.playlistRemoveNamed': ['移除列表 {name}', 'Remove playlist {name}'],
    'liveTV.playlistRemoved': ['已移除列表 {name}。', 'Removed playlist {name}.'],
    'liveTV.playlistRemoveFailed': ['浏览器未能移除列表，请重试。', 'The browser could not remove this playlist. Try again.'],
    'liveTV.playlistLoading': ['正在导入播放列表…', 'Importing playlist…'],
    'liveTV.playlistImported': ['已导入 {count} 个频道。', 'Imported channels: {count}.'],
    'liveTV.playlistSkipped': ['已跳过 {count} 条重复或不支持的地址。', 'Duplicate or unsupported addresses skipped: {count}.'],
    'liveTV.playlistSession': ['浏览器未能保存，这个列表仅本次打开时可用。', 'The browser could not save this playlist. It is available for this session.'],
    'liveTV.playlistSaveFailed': ['浏览器未能保存更新，已保留原列表。', 'The browser could not save the update. The previous playlist is still available.'],
    'liveTV.playlistInvalidLink': ['请输入有效的 HTTPS 播放列表链接。', 'Enter a valid HTTPS playlist URL.'],
    'liveTV.playlistFetchFailed': ['无法读取链接。请检查地址和跨域设置，或下载后导入本地文件。', 'Unable to read the URL. Check its address and cross-origin settings, or download and import the file.'],
    'liveTV.playlistNoChannels': ['未找到可导入的频道。请检查列表是否包含 HTTPS 频道地址。', 'No channels were found. Check the playlist for HTTPS channel addresses.'],
    'liveTV.playlistHlsFile': ['这是单路 HLS 播放清单。请粘贴它的 HTTPS 地址。', 'This is a single HLS stream. Paste its HTTPS URL to import it.'],
    'liveTV.playlistReadFailed': ['无法读取此播放列表，请检查文件后重试。', 'Unable to read this playlist. Check the file and try again.'],
    'liveTV.noCustomChannels': ['导入 M3U 链接或本地文件后，就能在这里选台。', 'Import an M3U URL or a local file to choose channels here.'],
    'liveTV.moreChannels': ['显示更多频道', 'Show more channels'],
    'liveTV.customPlaybackError': ['此频道暂时无法播放，请重试或检查频道地址。', 'This channel is unavailable. Try again or check the stream address.'],
    'liveTV.xmlTvSettings': ['节目单设置', 'Programme guide settings'],
    'liveTV.xmlTvAddress': ['XMLTV 地址', 'XMLTV URL'],
    'liveTV.xmlTvSave': ['保存', 'Save'],
    'liveTV.xmlTvAuto': ['已识别 {count} 个自带地址。手动填写会覆盖，留空后保存可恢复。', 'Detected playlist URLs: {count}. Enter an override, or save an empty field to use the playlist URLs.'],
    'liveTV.xmlTvManual': ['选填 HTTPS XMLTV 地址。多个地址用逗号分隔。', 'Enter an optional HTTPS XMLTV URL. Separate multiple URLs with commas.'],
    'liveTV.xmlTvNoIds': ['列表没有已保存的 tvg-id。请重新导入带 tvg-id 的 M3U。', 'This playlist has no saved tvg-id values. Re-import an M3U that contains them.'],
    'liveTV.xmlTvMissingId': ['频道缺少 tvg-id', 'Channel has no tvg-id'],
    'liveTV.xmlTvUnavailable': ['节目单读取失败，请检查地址、跨域设置和文件格式。', 'Unable to read the guide. Check the URL, cross-origin settings and file format.'],
    'liveTV.xmlTvUnmatched': ['节目单中没有匹配的 tvg-id。', 'The guide contains no matching tvg-id values.'],
    'liveTV.xmlTvChannelUnmatched': ['节目单未匹配到此频道', 'No matching programme guide for this channel'],
    'liveTV.xmlTvMatched': ['已匹配 {count} 个频道。', 'Matched channels: {count}.'],
    'liveTV.xmlTvInvalid': ['请输入 HTTPS XMLTV 地址，多个地址用逗号分隔。', 'Enter HTTPS XMLTV URLs separated by commas.'],
    'liveTV.xmlTvSaved': ['已更新节目单地址。', 'Programme guide URL updated.'],
    'liveTV.xmlTvSaveFailed': ['浏览器未能保存节目单地址，请重试。', 'The browser could not save the guide URL. Try again.'],
    'liveTV.search': ['搜索频道', 'Search channels'],
    'liveTV.filters': ['频道筛选', 'Filter channels'],
    'liveTV.all': ['全部', 'All'],
    'liveTV.national': ['央视与总台', 'National'],
    'liveTV.regional': ['地方台', 'Regional'],
    'liveTV.favorites': ['收藏', 'Favorites'],
    'liveTV.recent': ['最近', 'Recent'],
    'liveTV.channelCount': ['{count} 个频道', '{count} channels'],
    'liveTV.noMatches': ['没有匹配的频道。', 'No matching channels.'],
    'liveTV.noFavorites': ['点频道旁的星标，把它加到收藏。', 'Select the star beside a channel to add it to Favorites.'],
    'liveTV.noRecent': ['收看过的频道会出现在这里。', 'Channels you watch will appear here.'],
    'liveTV.favorite': ['收藏频道', 'Favorite channel'],
    'liveTV.favorited': ['已收藏', 'Favorited'],
    'liveTV.favoriteChannel': ['收藏{channel}', 'Favorite {channel}'],
    'liveTV.unfavoriteChannel': ['取消收藏{channel}', 'Remove {channel} from favorites'],
    'liveTV.official': ['去官网观看', 'Watch on official site'],
    'liveTV.officialOnly': ['官网观看', 'Official site'],
    'liveTV.officialMessage': ['请前往频道官网观看直播。', 'Open the broadcaster’s website to watch this channel.'],
    'liveTV.watch': ['播放直播', 'Play live'],
    'liveTV.retry': ['重试播放', 'Retry playback'],
    'liveTV.loadingChannels': ['正在加载频道…', 'Loading channels…'],
    'liveTV.catalogError': ['频道列表暂时无法加载，请刷新页面重试。', 'The channel list could not load. Refresh the page to try again.'],
    'liveTV.connecting': ['正在连接直播…', 'Connecting to live TV…'],
    'liveTV.playing': ['正在播放 {channel}', 'Playing {channel}'],
    'liveTV.buffering': ['正在缓冲…', 'Buffering…'],
    'liveTV.playbackError': ['直播暂时无法播放，请重试或去官网观看。', 'This stream is unavailable. Try again or watch on the official site.'],
    'liveTV.unsupported': ['当前浏览器无法播放此直播。', 'This browser cannot play the stream.'],
    'liveTV.note': ['直播由频道方提供。节目信号暂不可用时，可以使用官网入口。收藏和最近观看保存在当前浏览器。', 'Live streams are supplied by their providers. Use the official site if a stream is unavailable. Favorites and recently watched channels are saved in this browser.'],
    'video.dyQrLogin': ['抖音扫码登录', 'Douyin QR sign in'],
    'video.xhsQrLogin': ['小红书扫码登录', 'Xiaohongshu QR sign in'],
    'video.dyQrSignedOut': ['抖音扫码状态：未登录', 'Douyin QR status: signed out'],
    'video.xhsQrSignedOut': ['小红书扫码状态：未登录', 'Xiaohongshu QR status: signed out'],
    'video.dyQrTitle': ['用抖音 App 扫码登录', 'Scan with the Douyin app'],
    'video.xhsQrTitle': ['用小红书 App 扫码登录', 'Scan with the Xiaohongshu app'],
    'video.dyLogout': ['退出抖音登录', 'Sign out of Douyin'],
    'video.xhsLogout': ['退出小红书登录', 'Sign out of Xiaohongshu'],
    'video.dyQrRefresh': ['刷新抖音二维码', 'Refresh Douyin QR code'],
    'video.xhsQrRefresh': ['刷新小红书二维码', 'Refresh Xiaohongshu QR code'],
    'video.dyQrCancel': ['取消抖音扫码', 'Cancel Douyin QR login'],
    'video.xhsQrCancel': ['取消小红书扫码', 'Cancel Xiaohongshu QR login'],
    'video.platformQrLoading': ['正在加载官方登录二维码…', 'Loading official login QR code…'],
    'video.platformQrHelp': ['扫码后请在手机上确认。二维码过期后可刷新，平台访问验证仍然适用。', 'Confirm sign in on your phone after scanning. Refresh expired QR codes; platform verification still applies.'],
    'video.dyQrPrivacy': ['抖音会话独立保留，仅用于抖音下载。页面打开期间自动验证续期，切换平台不会退出；可单独退出。登录凭据保留在本站下载服务内存中，不返回页面。', 'Your Douyin session is kept independently and used only for Douyin downloads. It is verified and renewed while this page is open. Switching platforms preserves it; sign out separately. Credentials remain in download service memory.'],
    'video.xhsQrPrivacy': ['小红书会话独立保留，仅用于小红书下载。页面打开期间自动验证续期，切换平台不会退出；可单独退出。登录凭据保留在本站下载服务内存中，不返回页面。', 'Your Xiaohongshu session is kept independently and used only for Xiaohongshu downloads. It is verified and renewed while this page is open. Switching platforms preserves it; sign out separately. Credentials remain in download service memory.'],
    'video.authPlatform': ['登录 / Session 所属平台', 'Login / Session platform'],
    'video.authScope': ['四个平台分别保存会话，切换不会清空。手动凭据保留到本页刷新或主动清除；解析时自动匹配视频平台。', 'Sessions are kept separately for all four platforms. Switching preserves credentials until this page is refreshed or you clear them. Parsing automatically selects the video’s platform.'],
    'video.authClearCurrent': ['清除本平台手动 Cookie', 'Clear this platform’s manual Cookie'],
    'video.biliQrSignedOut': ['B站扫码状态：未登录', 'Bilibili QR status: signed out'],
    'video.multiName': ['视频在线解析 · 多平台下载', 'Online video downloader'],
    'video.multiPage': ['视频在线解析 · 多平台下载 - PHDSX', 'Online video downloader - PHDSX'],
    'video.multiDescription': ['支持 B站、抖音、小红书和 YouTube，选择清晰度并下载 MP4。', 'Download Bilibili, Douyin, Xiaohongshu and YouTube videos in your chosen quality.'],
    'video.multiIntro': ['粘贴视频链接，选好清晰度，把喜欢的内容保存下来。', 'Paste a video link, choose a quality, and save your video.'],
    'video.autoPlatform': ['自动识别平台', 'Auto-detect platform'],
    'video.multiUrl': ['视频地址', 'Video URL'],
    'video.multiPlaceholder': ['粘贴 B站、抖音、小红书或 YouTube 分享链接', 'Paste a Bilibili, Douyin, Xiaohongshu or YouTube share link'],
    'video.multiHelp': ['自动识别平台，支持完整分享文字、短链接、YouTube Shorts；B站支持 BV / AV 号与分 P。', 'Auto-detects share text, short links and YouTube Shorts. Bilibili also supports BV / AV IDs and parts.'],
    'video.platformCookieTitle': ['平台登录 Cookie（可选）', 'Platform login Cookie (optional)'],
    'video.platformCookie': ['当前平台 Cookie', 'Cookie for the current platform'],
    'video.cookiePlaceholder': ['平台提示需要登录时，粘贴你自己的 Cookie 请求头值', 'If login is required, paste your own Cookie header value'],
    'video.cookieHelp': ['此凭据仅用于上方所选平台，不读取浏览器现有登录，也不跨平台复用。切换后再回来仍会保留，直到刷新本页或手动清除。仅使用自己的 Cookie。', 'This credential belongs only to the selected platform. It is not reused across platforms. Switching away and back preserves it until page refresh or manual clearing. Use only your own Cookie.'],
    'video.originalMulti': ['在原平台打开 ↗', 'Open original ↗'],
    'video.multiMux': ['B站在浏览器合成，其他平台由下载服务合并为 MP4。长视频建议使用桌面 Chrome 或 Edge。', 'Bilibili is muxed in your browser; other platforms use the download service. Use desktop Chrome or Edge for long videos.'],
    'video.multiPlatforms': ['四个平台，一个入口', 'Four platforms, one tool'],
    'video.multiLimits': ['支持 B站、抖音、小红书与 YouTube 的单条视频。平台访问限制仍然适用；仅下载有权保存的内容。', 'Supports individual videos on Bilibili, Douyin, Xiaohongshu and YouTube. Platform restrictions still apply. Download only content you are entitled to save.'],
    'video.multiService': ['需要本站解析与下载服务，不支持直接双击 HTML。', 'Requires the site parsing and download service. Do not open the HTML file directly.'],
    'video.ytdlp': ['多平台解析使用 yt-dlp', 'Multi-platform parsing: yt-dlp'],
    'video.biliMux': ['B站媒体合成使用 Mediabunny', 'Bilibili muxing: Mediabunny'],
    'tools.bilibiliName': ['视频在线解析 · B站下载', 'Online video downloader · Bilibili'],
    'tools.bilibiliDescription': ['粘贴 B 站链接，选择分 P 与清晰度，下载带声音的 MP4。', 'Paste a Bilibili link, choose a part and quality, and download MP4 with audio.'],
    'video.title': ['视频在线解析', 'Online video downloader'],
    'video.pageTitle': ['视频在线解析 · B站下载 - PHDSX', 'Bilibili video downloader - PHDSX'],
    'video.intro': ['粘贴 B 站视频链接，选好清晰度，把喜欢的内容保存下来。', 'Paste a Bilibili link, choose a quality, and save your video.'],
    'video.url': ['B 站视频地址', 'Bilibili video URL'],
    'video.placeholder': ['粘贴 bilibili.com / b23.tv 链接或 BV 号', 'Paste a bilibili.com / b23.tv link or BV ID'],
    'video.paste': ['粘贴', 'Paste'],
    'video.resolve': ['解析视频', 'Resolve video'],
    'video.help': ['支持分享文字、BV / AV 号、短链接与多分 P 视频。', 'Supports share text, BV / AV IDs, short links and multipart videos.'],
    'video.login': ['需要更高清晰度？使用自己的登录凭据', 'Need higher quality? Use your own login session'],
    'video.session': ['SESSDATA（可选）', 'SESSDATA (optional)'],
    'video.sessionPlaceholder': ['仅填写 SESSDATA 的值，不要粘贴完整 Cookie', 'SESSDATA value only; do not paste the full Cookie'],
    'video.sessionHelp': ['在 B 站登录后，可在浏览器开发者工具 → Application / 存储 → Cookies 中找到 SESSDATA。它等同登录凭据，仅在信任本服务时填写；通过本站服务转发至 B 站，不写入浏览器存储。刷新页面即清除。', 'After signing in to Bilibili, find SESSDATA in browser developer tools → Application / Storage → Cookies. This is a login credential: enter it only if you trust this service. It is forwarded to Bilibili through this service, never saved in browser storage, and cleared on refresh.'],
    'video.clear': ['清除登录凭据', 'Clear login credential'],
    'video.ready': ['准备就绪，先粘贴一个链接。', 'Ready. Paste a video link to begin.'],
    'video.fileCommand': ['在项目根目录运行以下命令，并保持终端运行：', 'Run this command in the project root and keep the terminal running:'],
    'video.openLocal': ['打开本地工具 ↗', 'Open local tool ↗'],
    'video.qrGuest': ['游客模式 · 登录可获取更多清晰度', 'Guest mode · Sign in for more qualities'],
    'video.qrLogin': ['B站扫码登录', 'Sign in with Bilibili QR'],
    'video.qrLogout': ['退出登录', 'Sign out'],
    'video.qrTitle': ['用 B站 App 扫码登录', 'Scan with the Bilibili app'],
    'video.qrGenerating': ['正在生成二维码…', 'Generating QR code…'],
    'video.qrHelp': ['扫码后请在手机上确认。二维码约 3 分钟过期；高清档位仍取决于视频和账号权限。', 'Confirm on your phone after scanning. The QR code expires in about 3 minutes. Qualities still depend on the video and account access.'],
    'video.qrRefresh': ['刷新二维码', 'Refresh QR code'],
    'video.qrCancel': ['取消扫码', 'Cancel QR login'],
    'video.qrPrivacy': ['此扫码登录仅用于 B站。页面打开期间自动验证并续期，不因切换平台而退出；可主动退出，平台自身失效时需重新登录。', 'QR login is for Bilibili only. While this page is open, the session is verified and renewed, including after switching platforms. You can sign out; upstream expiry still requires a new login.'],
    'video.manualLogin': ['手动填写登录凭据（备用）', 'Enter login credential manually (fallback)'],
    'video.manualClear': ['清除手动凭据', 'Clear manual credential'],
    'video.part': ['视频分 P', 'Video part'],
    'video.quality': ['下载清晰度 / 编码', 'Quality / codec'],
    'video.download': ['下载 MP4（含声音）', 'Download MP4 with audio'],
    'video.cancel': ['取消下载', 'Cancel download'],
    'video.save': ['保存已合成的视频', 'Save the merged video'],
    'video.original': ['在 B 站打开 ↗', 'Open on Bilibili ↗'],
    'video.cover': ['视频封面', 'Video cover'],
    'video.qualityTitle': ['按原画质保存', 'Keep original quality'],
    'video.qualityHelp': ['列出视频实际返回的分辨率和编码。高清档位取决于视频源及账号权限。', 'Lists actual available resolutions and codecs. Higher qualities depend on source and account access.'],
    'video.muxTitle': ['声音画面自动合成', 'Video and audio combined'],
    'video.muxHelp': ['在浏览器本地封装为 MP4，无需安装软件。长视频建议使用桌面版 Chrome 或 Edge。', 'Muxed locally to MP4 in your browser. For long videos, use desktop Chrome or Edge.'],
    'video.platformTitle': ['当前支持 B 站', 'Bilibili supported'],
    'video.platformHelp': ['支持普通投稿视频。下载链接有时效，失效后重新解析；仅下载有权保存的内容。', 'Supports regular uploaded videos. Resolve again if links expire. Save only content you are entitled to download.'],
    'video.service': ['视频在浏览器本地合成，不自动保存输入内容。', 'Videos are combined locally in your browser. Your input is not automatically saved.'],
    'video.source': ['解析实现参考 yt-dlp', 'Parsing reference: yt-dlp'],
    'video.muxSource': ['媒体合成使用 Mediabunny', 'Media muxing: Mediabunny'],
    'tours.pingtanName': ['平潭 · 海坛岛', 'Pingtan · Haitan Island'],
    'tours.pingtan': ['沿真实岸线与地形鸟瞰、飞行，探访北港、镜沙和仙人井；局部地貌为参考近似，附来源与缺失说明。', 'Fly over mapped coastline and terrain, and explore Beigang, Jingsha and Xianren Well, with approximate local models, sources and missing-data notes.'],
    'tours.qinghai': ['青海', 'Qinghai'],
    'tours.xiangshanName': ['香山', 'Fragrant Hills'],
    'tours.northGardenName': ['国家植物园北园', 'China National Botanical Garden · North Garden'],
    'tours.xiningZooName': ['西宁野生动物园', 'Xining Wildlife Park'],
    'tours.xiangshan': ['沿真实地形与步道探索勤政殿、静翠湖和香炉峰，查看场景来源与精度说明。', 'Explore mapped paths and terrain around Qinzheng Hall, Jingcui Lake and Xianglu Peak, with sources and accuracy notes.'],
    'tours.northGarden': ['鸟瞰或步行探索北园、温室与湖畔，查看开放地图和地形重建的依据。', 'Explore the north garden, greenhouse and lakes on foot or from above, with map and terrain sources.'],
    'tours.xiningZoo': ['在公开地图与高程构成的三维园区中漫游，核对地点资料与还原边界。', 'Explore a 3D park based on public maps and elevation, with place records and reconstruction limits.'],
    'tours.returnQinghai': ['返回青海景点', 'Back to Qinghai tours'],
    'tools.pokemonName': ['宝可梦视野地图', 'Pokémon Viewport Map'],
    'tools.pokemonDescription': ['按地图视野查看宝可梦、道馆和补给站，支持地区数据源与筛选。', 'Browse Pokémon, gyms and PokéStops in the map viewport, with regional sources and filters.'],
    'common.tours': ['3D云游', '3D Tours'],
    'tours.china': ['中国', 'China'],
    'tours.beijing': ['北京', 'Beijing'],
    'tours.tiantanName': ['天坛', 'Temple of Heaven'],
    'tours.forbiddenCityName': ['故宫', 'Forbidden City'],
    'tours.summerPalaceName': ['颐和园', 'Summer Palace'],
    'tours.beijingZooName': ['北京动物园', 'Beijing Zoo'],
    'tours.beijingZooTitle': ['北京动物园 · 3D云游 - PHDSX', 'Beijing Zoo · 3D Tours - PHDSX'],
    'tours.beijingZoo': ['按公开地图漫游园区，查询有来源的场馆与动物分布资料。', 'Explore the mapped grounds and look up sourced venue and animal records.'],
    'tours.tiantanTitle': ['天坛 · 3D云游 - PHDSX', 'Temple of Heaven · 3D Tours - PHDSX'],
    'tours.forbiddenCityTitle': ['故宫 · 3D云游 - PHDSX', 'Forbidden City · 3D Tours - PHDSX'],
    'tours.summerPalaceTitle': ['颐和园 · 3D云游 - PHDSX', 'Summer Palace · 3D Tours - PHDSX'],
    'tours.homeSearch': ['搜索工具、游戏、景点、文章…', 'Search tools, games, destinations, articles…'],
    'tours.title': ['3D云游 - PHDSX', '3D Tours - PHDSX'],
    'tours.intro': ['按国家、地区探索，在三维场景中走进建筑与山水。', 'Explore architecture and landscapes in 3D, organized by country and region.'],
    'tours.description': ['按国家、地区浏览天坛、故宫、颐和园等交互式三维景点。', 'Browse interactive 3D tours of the Temple of Heaven, Forbidden City and Summer Palace by country and region.'],
    'tours.country': ['国家', 'Country'],
    'tours.region': ['地区', 'Region'],
    'tours.allCountries': ['全部国家', 'All countries'],
    'tours.allRegions': ['全部地区', 'All regions'],
    'tours.search': ['搜索景点', 'Search destinations'],
    'tours.placeholder': ['搜索景点或地标，例如：祈年殿、昆明湖', 'Search destinations or landmarks, e.g. Temple of Heaven'],
    'tours.empty': ['没有找到符合条件的景点。', 'No destinations match your filters.'],
    'tours.reset': ['重置筛选', 'Reset filters'],
    'tours.enter': ['开始云游 →', 'Start tour →'],
    'tours.count': ['共 {count} 个景点', '{count} destinations'],
    'tours.help': ['拖动旋转、滚轮缩放，也可切换步行模式。', 'Drag to rotate, scroll to zoom, or switch to walking mode.'],
    'tours.preview': ['三维场景预览', '3D scene preview'],
    'tours.return': ['返回北京景点', 'Back to Beijing tours'],
    'tours.tiantan': ['祈年殿、皇穹宇与圜丘，沿南北轴线漫游天坛。', 'Explore the Hall of Prayer, Imperial Vault and Circular Mound along the park’s axis.'],
    'tours.forbiddenCity': ['从午门到御花园，鸟瞰宫城或沿中轴步行。', 'See the palace from above or walk its central axis, from the Meridian Gate to the Imperial Garden.'],
    'tours.summerPalace': ['环游昆明湖，探访佛香阁、长廊与十七孔桥。', 'Tour Kunming Lake, the Tower of Buddhist Incense, the Long Corridor and the Seventeen-Arch Bridge.'],
    'ubuntu.commonTools': ['常用工具', 'Favorite tools'],
    'ubuntu.allApps': ['全部应用', 'All applications'],
    'ubuntu.closeApps': ['关闭全部应用', 'Close all applications'],
    'ubuntu.appLinks': ['应用入口', 'Applications'],
    'ubuntu.allToolsLink': ['全部工具 →', 'All tools →'],
    'ubuntu.qrShortcut': ['二维码', 'QR codes'],
    'ubuntu.textShortcut': ['文本工具', 'Text tools'],
    'ubuntu.desktop': ['显示桌面', 'Show desktop'],
    'ubuntu.launcher': ['快捷启动', 'Quick launch'],
    'ubuntu.home': ['主页', 'Home'],
    'ubuntu.tools': ['在线工具', 'Online tools'],
    'ubuntu.appearance': ['外观设置', 'Appearance'],
    'ubuntu.back': ['后退', 'Back'],
    'ubuntu.forward': ['前进', 'Forward'],
    'ubuntu.navigation': ['打开导航', 'Open navigation'],
    'ubuntu.minimize': ['最小化窗口', 'Minimize window'],
    'ubuntu.maximize': ['最大化窗口', 'Maximize window'],
    'ubuntu.close': ['收起窗口，显示桌面', 'Hide window and show desktop'],
    'ubuntu.more': ['更多内容', 'More pages'],
    'ubuntu.stories': ['阅读与游戏', 'Reading and games'],
    'ubuntu.footer': ['页脚导航', 'Footer navigation'],
    'home.personalTitle': ['PHDSX · 个人主页', 'PHDSX · Personal homepage'],
    'home.personalHeading': ['PHDSX 的个人主页', 'PHDSX’s personal homepage'],
    'home.personalIntro': ['学习笔记、个人作品与一些有趣的小东西。', 'Learning notes, personal projects and a few things just for fun.'],
    'home.personalLinks': ['个人内容', 'Personal pages'],
    'home.smallTools': ['在线小工具', 'Handy tools'],
    'home.smallToolsHelp': ['按用途筛选，直接打开。', 'Filter by purpose. Open a tool directly.'],
    'home.toolsTitle': ['全部工具', 'All tools'],
    'home.toolsHelp': ['按用途选择，点击即可使用。', 'Browse by purpose. Open any tool directly.'],
    'home.toolsDescription': ['按用途浏览、搜索和筛选实用在线工具。', 'Browse, search and filter useful online tools by purpose.'],
    'home.toolsNoScript': ['可直接打开下方工具；启用 JavaScript 后可搜索和筛选。', 'Open any tool below. Enable JavaScript to search and filter.'],
    'directory.noScript': ['启用 JavaScript 后可使用搜索和筛选；也可以直接打开上方工具。', 'Enable JavaScript to search and filter, or open any tool above.'],
    "porcelain.0": ["好工具，让日常更轻松。", "Good tools. Easier days."],
    "porcelain.1": ["工具、阅读与灵感，一个顺手的起点。", "Tools, reading and inspiration. Your everyday starting point."],
    "porcelain.2": ["搜索你需要的工具", "Find the tool you need"],
    "porcelain.3": ["让小事更简单", "Make everyday tasks easier"],
    "porcelain.4": ["博客笔记", "Blog & notes"],
    "porcelain.5": ["小说连载", "Serial fiction"],
    "porcelain.6": ["电话黄页", "Phone directory"],
    "porcelain.7": ["PHDSX © 2026 · 让小事更简单", "PHDSX © 2026 · Make everyday tasks easier"],

    "workspace.tool.0": ["PPT 放映悬浮倒计时", "PPT presentation countdown"],
    "workspace.tool.1": ["图片水印与 EXIF 编辑器", "Image watermark & EXIF editor"],
    "workspace.tool.2": ["逐字生成并校验 Word 拼音 EQ 域代码。", "Generate and validate Pinyin EQ field codes for Word."],
    "workspace.tool.3": ["适合 PPT 放映时悬浮显示倒计时。", "A floating timer for your presentations."],
    "workspace.tool.4": ["根据上下班时间显示剩余工作时长。", "See how much time remains in your workday."],
    "workspace.tool.5": ["按小时、分钟和秒设置一段倒计时。", "Set a timer in hours, minutes and seconds."],
    "workspace.tool.6": ["快速减小图片体积。", "Reduce image file sizes in seconds."],
    "workspace.tool.7": ["上传多张图片并逐张调整裁剪区域。", "Crop uploaded images one at a time."],
    "workspace.tool.8": ["将同一裁剪设置批量应用到多张图片。", "Apply the same crop to multiple images."],
    "workspace.tool.9": ["添加文字、图片或 EXIF 水印，并支持裁剪。", "Add watermarks, edit EXIF and crop images."],
    "workspace.tool.10": ["快速切换英文大小写。", "Convert text between uppercase and lowercase."],
    "workspace.tool.11": ["清理重复行和重复内容。", "Remove duplicate lines and content."],
    "workspace.tool.12": ["整理空白与格式，让文本更易读。", "Clean up whitespace and text formatting."],
    "workspace.tool.13": ["统计字数、字符和段落。", "Count words, characters and paragraphs."],
    "workspace.tool.14": ["将文字、网址和小型文件转换为二维码。", "Turn text, URLs and small files into QR codes."],
    "workspace.tool.15": ["随机组合主食、菜品与饮料。", "Find a random meal and drink combination."],
    "workspace.tool.16": ["生成不具有预测意义的随机模拟结果。", "A random simulation for entertainment only."],
    "workspace.tool.17": ["根据简单选项生成娱乐结果。", "A playful calculator for entertainment only."],
    "workspace.tool.18": ["输入视频地址并选择解析线路。", "Enter a video URL and select a parser."],

    "workspace.0": ["你的日常，从这里开始", "A little easier, every day"],
    "workspace.1": ["探索我的作品", "Explore my projects"],
    "workspace.2": ["PHDSX · 个人工作台", "PHDSX · Personal workspace"],
    "workspace.3": ["把时间留给更重要的事。", "Make time for what matters."],
    "workspace.4": ["实用工具、阅读与灵感，一个顺手的起点。", "Useful tools, reading and inspiration. All in one place."],
    "workspace.5": ["搜索工具、游戏、文章…", "Search tools, games, articles…"],
    "workspace.6": ["全部 17 项工具 →", "All 17 tools →"],
    "workspace.7": ["工作之外，换个频道", "Take a different path"],
    "workspace.8": ["读一点新内容，也给自己一点放松的时间。", "Find something to read, or take a moment to unwind."],
    "workspace.9": ["阅读 / 连载小说", "READ / SERIAL FICTION"],
    "workspace.10": ["学习 / 博客笔记", "LEARN / NOTES"],
    "workspace.11": ["休息 / 游戏厅", "PLAY / GAMES"],
    "workspace.12": ["走进故事，继续探索未知。", "Step into a story and explore the unknown."],
    "workspace.13": ["开始阅读 →", "Start reading →"],
    "workspace.14": ["记录学习中的方法与实践。", "Methods and discoveries from learning by doing."],
    "workspace.15": ["阅读笔记 →", "Read the notes →"],
    "workspace.16": ["来一局，放松一下", "A little time to play"],
    "workspace.17": ["象棋、方块、益智小游戏。", "Chess, falling blocks and puzzle games."],
    "workspace.18": ["进入游戏厅 →", "Explore games →"],
    "workspace.19": ["PHDSX · 让小事更简单", "PHDSX · Make everyday tasks easier"],
    "workspace.20": ["更新记录", "Updates"],
    "workspace.21": ["PHDSX / 工具箱", "PHDSX / Toolbox"],
    "workspace.22": ["少一点重复，多一点效率", "Less repetition. More flow."],
    "workspace.23": ["顺手的工具，都在这里。", "The right tool, right here."],
    "workspace.24": ["处理图片、整理文字、专注工作。找到需要的，直接开始。", "Edit images, organize text and focus on work. Pick a tool and get started."],
    "workspace.25": ["搜索工具", "Search tools"],
    "workspace.26": ["搜索工具名称或用途，例如：压缩、二维码、Word", "Search by name or purpose: compress, QR, Word"],
    "workspace.27": ["17 项工具", "17 tools"],
    "workspace.28": ["我的收藏", "My favorites"],
    "workspace.29": ["没有找到合适的工具", "No matching tools"],
    "workspace.30": ["换个关键词，或查看全部工具。", "Try another keyword, or browse all tools."],
    "workspace.31": ["重置筛选", "Reset filters"],
    "workspace.32": ["最近使用", "Recently used"],

    'common.backHome': ['返回首页', 'Back home'],
    'common.skip': ['跳到主要内容', 'Skip to main content'],
    'common.expandNav': ['展开站点导航', 'Expand site navigation'],
    'common.collapseNav': ['收起站点导航', 'Collapse site navigation'],
    'common.mainNav': ['主导航', 'Main navigation'],
    'common.site': ['常用', 'Everyday'],
    'common.reading': ['阅读', 'Reading'],
    'common.publishing': ['探索', 'Explore'],
    'common.home': ['首页', 'Home'],
    'common.tools': ['工具', 'Tools'],
    'common.games': ['游戏', 'Games'],
    'common.blog': ['博客', 'Blog'],
    'common.directory': ['黄页', 'Directory'],
    'common.novels': ['小说', 'Novels'],
    'common.software': ['软件作品', 'Software'],
    'common.radar': ['AI 雷达', 'AI Radar'],
    'common.blacklist': ['品牌黑名单', 'Brand blacklist'],
    'common.keepUpdating': ['持续整理与更新', 'Curated and updated'],
    'common.personalHub': ['PHDSX 个人主页', 'PHDSX Personal Hub'],
    'common.sourceCode': ['获取源代码', 'Get source code'],
    'common.viewLicense': ['查看 AGPL-3.0-or-later 许可证', 'View the AGPL-3.0-or-later license'],
    'common.backTo': ['返回', 'Back to'],
    'common.start': ['开始', 'Start'],
    'common.open': ['打开', 'Open'],
    'common.read': ['阅读', 'Read'],
    'common.onlineUse': ['在线使用', 'Use online'],
    'common.clear': ['清除', 'Clear'],
    'common.all': ['全部', 'All'],
    'common.updated': ['更新于', 'Updated'],
    'language.switchToEnglish': ['切换至英文', 'Switch to English'],
    'language.switchToChinese': ['切换至中文', 'Switch to Chinese'],
    'language.english': ['英文', 'English'],
    'language.chinese': ['中文', 'Chinese'],
    'search.categories': ['搜索分类', 'Search categories'],
    'search.siteContent': ['搜索站内内容', 'Search site content'],
    'search.button': ['搜索', 'Search'],
    'search.hot': ['热门：', 'Popular:'],
    'search.allPlaceholder': ['搜索全部内容', 'Search everything'],
    'search.categoryPlaceholder': ['搜索{category}', 'Search {category}'],
    'search.allCategories': ['全部分类', 'All categories'],
    'search.found': ['找到 {count} 个相关入口', '{count} matching entries'],
    'search.noResult': ['没有找到相关入口', 'No matching entries'],
    'search.noMatch': ['没有找到与“{query}”匹配的内容。', 'No content matches “{query}”.'],
    'catalog.tools': ['工具', 'tools'],
    'catalog.games': ['游戏', 'games'],
    'catalog.item': ['项', 'items'],
    'catalog.gameItem': ['款游戏', 'games'],
    'catalog.toolUnit': ['项工具', 'tools'],
    'catalog.showing': ['正在显示{heading}分类，共 {count} {unit}。', 'Showing {heading}: {count} {unit}.'],
    'catalog.subShowing': ['正在显示{label}子分类，共 {count} {unit}。', 'Showing {label}: {count} {unit}.'],
    'catalog.noTools': ['暂时没有可用内容。', 'No content is available right now.'],
    'blog.noMatch': ['没有找到符合当前筛选条件的文章。', 'No articles match the current filters.'],
    'novel.startReading': ['开始阅读', 'Start reading'],
    'novel.continueReading': ['继续阅读第 {chapter} 章', 'Continue from chapter {chapter}'],
    'home.title': ['快速找到你要用的内容', 'Find what you need, quickly'],
    'home.lede': ['工具、游戏、博客、小说、软件作品与品牌记录，都从这里开始。', 'Tools, games, blogs, novels, software, and brand records all start here.'],
    'home.quickLinks': ['快捷入口', 'Quick links'],
    'home.dashboard': ['站点概览', 'Site overview'],
    'home.online': ['在线', 'Online'],
    'home.allFeatures': ['全部功能', 'All features'],
    'home.gamesAndIdeas': ['游戏与灵感', 'Games & inspiration'],
    'home.latest': ['最新内容', 'Latest content'],
    'home.works': ['作品与记录', 'Works & records'],
    'home.directory': ['黄页直达', 'Directory shortcuts'],
    'home.popular': ['热门入口', 'Popular'],
    'home.allTools': ['全部工具', 'All tools'],
    'home.allGames': ['全部游戏', 'All games'],
    'home.viewAll': ['查看全部', 'View all'],
    'home.blogDirectory': ['博客目录', 'Blog index'],
    'home.fullDirectory': ['完整黄页', 'Full directory'],
    'home.viewReleases': ['查看发布', 'View releases'],
    'home.toolNote': ['按使用场景整理，常用入口优先。', 'Organized by use case, with frequently used tools first.'],
    'home.organized': ['按使用场景整理，快速找到合适的入口。', 'Organized by use case, so you can find the right entry quickly.'],
    'home.localGames': ['适合短暂放松的本地小游戏。', 'Small local games for a quick break.'],
    'home.imageProcess': ['图片处理', 'Image processing'],
    'home.imageProcessNote': ['压缩、裁剪与输出', 'Compress, crop, and export'],
    'home.textEfficiency': ['文本效率', 'Text productivity'],
    'home.textEfficiencyNote': ['整理、统计与转换', 'Format, count, and convert'],
    'home.timeWork': ['时间与工作', 'Time & work'],
    'home.timeWorkNote': ['倒计时与演示辅助', 'Countdowns and presentation helpers'],
    'home.lifeFun': ['生活与趣味', 'Life & fun'],
    'home.lifeFunNote': ['轻松选择与娱乐', 'Easy choices and entertainment'],
    'home.reduceSize': ['减小体积', 'Reduce file size'],
    'home.adjustFrame': ['调整画面', 'Adjust the frame'],
    'home.batchCrop': ['统一裁剪', 'Crop in batches'],
    'home.addMark': ['添加标记', 'Add a mark'],
    'home.perCharacterTone': ['逐字调号', 'Tone per character'],
    'home.cleanDuplicates': ['清理重复', 'Clean duplicates'],
    'home.charactersParagraphs': ['字符段落', 'Characters & paragraphs'],
    'home.formatText': ['整理格式', 'Format text'],
    'home.englishConversion': ['英文转换', 'English case conversion'],
    'home.textFile': ['文字与文件', 'Text & files'],
    'home.presentationFloat': ['演示悬浮', 'Presentation overlay'],
    'home.workRhythm': ['工作节奏', 'Work rhythm'],
    'home.timeCounter': ['时分秒计时', 'Hours, minutes & seconds'],
    'home.mediaEntry': ['媒体入口', 'Media entry'],
    'home.randomMenu': ['随机菜单', 'Random menu'],
    'home.funTest': ['趣味测试', 'Fun test'],
    'home.continueReading': ['继续阅读', 'Continue reading'],
    'home.localChess': ['本地双人对弈', 'Local two-player match'],
    'home.classicBlocks': ['经典方块消除', 'Classic block clearing'],
    'home.casualFruit': ['休闲切水果', 'Casual fruit slicing'],
    'home.canvasShooter': ['Canvas 射击游戏', 'Canvas shooter'],
    'home.work': ['作品', 'Work'],
    'home.record': ['记录', 'Record'],
    'home.realtime': ['实时', 'Live'],
    'home.reading': ['小说', 'Novel'],
    'home.radarLinkTitle': ['AI 雷达', 'AI Radar'],
    'home.radarLinkDescription': ['模型能力评分与 Codex 重置预测', 'Model capability scores and Codex reset forecasts'],
    'home.radarLinkAction': ['查看雷达 →', 'View radar →'],
    'home.radarLinkAria': ['打开 AI 雷达：模型能力评分与 Codex 重置预测', 'Open AI Radar: model capability scores and Codex reset forecasts'],
    'tools.lede': ['先选择一级分类，再通过二级标签切换具体工具场景。', 'Choose a primary category, then use the secondary tags to switch tool scenarios.'],
    'tools.categories': ['工具分类', 'Tool categories'],
    'tools.secondary': ['二级分类', 'Secondary category'],
    'tools.document': ['文档办公', 'Documents & office'],
    'tools.time': ['时间', 'Time'],
    'tools.image': ['图片', 'Image'],
    'tools.text': ['文本与编码', 'Text & encoding'],
    'tools.lifestyle': ['生活与趣味', 'Life & fun'],
    'tools.media': ['媒体', 'Media'],
    'tools.word': ['Word 辅助', 'Word helper'],
    'tools.presentation': ['演示辅助', 'Presentation helper'],
    'tools.crop': ['裁剪处理', 'Cropping'],
    'tools.watermark': ['水印与元数据', 'Watermark & metadata'],
    'tools.textFormat': ['文本排版', 'Text formatting'],
    'tools.textClean': ['文本清理', 'Text cleanup'],
    'tools.textStats': ['文本统计', 'Text statistics'],
    'tools.case': ['字符转换', 'Character conversion'],
    'tools.generalTimer': ['通用计时', 'General timer'],
    'tools.workTimer': ['工作计时', 'Work timer'],
    'tools.video': ['视频解析', 'Video parsing'],
    'tools.food': ['饮食决策', 'Food decisions'],
    'tools.simulation': ['趣味模拟', 'Fun simulation'],
    'tools.noData': ['暂时没有可用数据。', 'No data is available right now.'],
    'games.lede': ['30 款小游戏都在这里，选一款直接开始。', 'All 30 games are here. Pick one and start playing.'],
    'games.tu95': ['TU-95 飞行训练', 'TU-95 Flight Training'],
    'games.tu95Note': ['原版飞行训练中文适配：起飞、空中加油、躲避导弹与空投，六项任务，无广告。', 'The original flight game with a Chinese adaptation: takeoff, aerial refuelling, missiles and parachute drops across six missions. No ads.'],
    'games.holeCity': ['黑洞吞噬城市', 'Hole City'],
    'games.holeCityNote': ['原版城市、地图与吞噬玩法，越吃越大。中文本地版，无广告与内购。', 'Explore the original city and maps, swallowing objects to grow. Chinese local edition without ads or in-app purchases.'],
    'games.penaltyCup': ['点球大战 2', 'Penalty Shooters 2'],
    'games.penaltyCupNote': ['保留原版人物动画、球场美术与完整赛制，选择联赛和球队，交替射门与扑救。中文本地版，无广告。', 'Original player animations, stadium art and tournament rules, with league and team selection. Chinese local edition without ads.'],
    'games.hillClimb': ['登山赛车 Lite', 'Hill Climb Racing Lite'],
    'games.hillClimbNote': ['原版车辆、关卡和物理驾驶，收集金币并升级座驾。中文本地版，无广告与内购。', 'Original vehicles, stages and physics, with coin upgrades. Chinese local edition, without ads or in-app purchases.'],
    'games.superMario': ['超级玛丽', 'Super Mario Bros.'],
    'games.superMarioNote': ['跳跃、踩怪、收集金币，挑战经典 1-1 关卡与地下金币房，支持键盘和触屏。', 'Jump, stomp enemies and collect coins in World 1-1 and its underground bonus room. Keyboard and touch controls.'],
    'games.spaceCadetPinball': ['三维弹球', '3D Pinball'],
    'games.spaceCadetPinballNote': ['重温太空军校生：原版球台、物理碰撞、任务与音效，支持键盘和触屏。', 'Revisit Space Cadet with the classic table, physics, missions and sounds. Keyboard and touch controls.'],
    'games.bombman': ['炸弹超人', 'Bomberman'],
    'games.bombmanNote': ['按经典截图重绘的本地对战：1 名玩家迎战 3 名电脑对手。', 'A screenshot-inspired local battle against three computer opponents.'],
    'games.xiuxian': ['我的文字修仙全靠刷', 'Text Cultivation'],
    'games.xiuxianNote': ['修炼、探索秘境、挑战首领，存档保存在浏览器中。原作：谦君。', 'Cultivate, explore realms, and challenge bosses. Saves stay in your browser. Original game by Jun Qian.'],
    'games.snake': ['贪吃蛇', 'Snake'],
    'games.snakeNote': ['吃果实、躲尾巴，挑战越来越快的节奏。', 'Eat fruit, avoid your tail, and keep up as the pace quickens.'],
    'games.plane': ['飞机大战', 'Plane Battle'],
    'games.planeNote': ['驾驶战机闪避敌人，持续开火得分。', 'Dodge enemy craft and keep firing for a high score.'],
    'games.tank': ['坦克大战', 'Tank Battle'],
    'games.tankNote': ['移动、瞄准、射击，守住基地。', 'Move, aim, fire, and defend your base.'],
    'games.birds': ['愤怒的小鸟', 'Angry Birds'],
    'games.birdsNote': ['拉动弹弓，控制抛物线击倒目标。', 'Pull back the slingshot and hit the targets.'],
    'games.match': ['消消乐', 'Match Three'],
    'games.matchNote': ['交换相邻宝石，在有限步数内达成目标。', 'Swap neighboring gems and reach the target before running out of moves.'],
    'games.stars': ['星图', 'Star Map'],
    'games.starsNote': ['按顺序连接星辰，完成三幅星座图。', 'Connect stars in order to complete three constellations.'],
    'games.difference': ['大家来找茬', 'Spot the Difference'],
    'games.differenceNote': ['对照左右画面，找出五处不同。', 'Compare the scenes and find five differences.'],
    'games.parkingChallenge': ['停车场倒车挑战', 'Parking Challenge'],
    'games.parkingChallengeNote': ['驾驶小车完成倒车入库和侧方停车，挑战 15 个逐渐变窄的车位。', 'Drive into parking bays, reverse into spots, and take on 15 increasingly tight levels.'],
    'games.freeKick': ['弧线任意球', 'Curve Free Kick'],
    'games.freeKickNote': ['选择击球点、角度与力度，借风势绕过人墙，挑战门将的 3D 任意球射门。', 'Choose the contact point, aim and power to bend a free kick past the wall and goalkeeper.'],
    'games.stormSiege': ['风暴攻城', 'Storm Siege'],
    'games.stormSiegeNote': ['调整炮口角度、力度和引信，借风势击毁敌方城堡的 3D 攻城战。', 'Aim your cannon, set its power and fuse, and use the wind to bring down the enemy castle in 3D.'],
    'games.threeKingdomsBaye': ['三国霸业', 'Three Kingdoms: Baye'],
    'games.threeKingdomsBayeNote': ['步步高电子词典经典策略游戏，词典原版完整移植，支持键盘和触屏操作。', 'The classic BBK dictionary strategy game, ported with keyboard and touch controls.'],
    'games.gomoku': ['五子棋', 'Gomoku'],
    'games.gomokuNote': ['黑白轮流落子，五子连线获胜，支持双人对弈与悔棋。', 'Take turns placing stones and connect five to win. Local two-player play with undo.'],
    'games.doudizhu': ['斗地主', 'Dou Dizhu'],
    'games.doudizhuNote': ['纯浏览器单机对战，两名电脑玩家陪你叫地主、出牌。', 'Play Dou Dizhu offline in your browser against two computer players.'],
    'gomoku.mode': ['本地双人 · 15 × 15', 'Local two-player · 15 × 15'],
    'gomoku.lede': ['黑白交替，五子相连。和朋友面对面来一局。', 'Black and white, five in a row. Play face to face with a friend.'],
    'gomoku.back': ['返回游戏', 'Back to games'],
    'gomoku.help': ['点击交叉点落子；也可用方向键移动，按回车或空格落子。', 'Click an intersection, or use arrow keys to move and Enter or Space to place a stone.'],
    'gomoku.current': ['当前棋局', 'Current game'],
    'gomoku.moves': ['已落子', 'Stones played'],
    'gomoku.last': ['上一手', 'Last move'],
    'gomoku.restart': ['重新开局', 'New game'],
    'gomoku.undo': ['悔棋一步', 'Undo move'],
    'gomoku.rulesTitle': ['对弈规则', 'How to play'],
    'gomoku.rule1': ['黑方先手，双方轮流在空交叉点落子。', 'Black plays first. Take turns placing a stone on an empty intersection.'],
    'gomoku.rule2': ['横、竖或斜向连成五子及以上即可获胜。', 'Connect five or more stones horizontally, vertically, or diagonally to win.'],
    'gomoku.rule3': ['自由规则，不设禁手；棋盘落满仍无人获胜则和棋。', 'Freestyle rules with no forbidden moves. A full board with no winner is a draw.'],
    'gomoku.marker': ['蓝色圆点标记上一手，金色圆环标记获胜连线。', 'A blue dot marks the last move. Gold rings mark the winning line.'],
    'gomoku.black': ['黑方', 'Black'],
    'gomoku.white': ['白方', 'White'],
    'gomoku.empty': ['空位', 'Empty'],
    'gomoku.board': ['五子棋棋盘', 'Gomoku board'],
    'gomoku.won': ['{player}获胜！', '{player} wins!'],
    'gomoku.draw': ['棋盘已满，和棋', 'Board full — draw'],
    'gomoku.turn': ['{player}落子', '{player} to play'],
    'games.junqi': ['军棋', 'Junqi'],
    'games.junqiNote': ['明棋人机或双人对战，排兵布阵，夺取军旗。', 'Play open-board army chess against the computer or a friend. Capture the flag to win.'],
    'games.categories': ['游戏分类', 'Game categories'],
    'games.startGame': ['开始游戏', 'Play now'],
    'games.traditional': ['传统棋类', 'Traditional board games'],
    'games.action': ['动作', 'Action'],
    'games.puzzle': ['益智', 'Puzzle'],
    'games.shooting': ['射击挑战', 'Shooting challenge'],
    'games.reflex': ['反应挑战', 'Reflex challenge'],
    'games.blocks': ['方块消除', 'Block clearing'],
    'games.traffic': ['交通规划', 'Traffic planning'],
    'games.sorting': ['分类整理', 'Sorting'],
    'games.chess': ['棋类', 'Board games'],
    'games.chineseChess': ['中国象棋', 'Chinese chess'],
    'games.tetris': ['俄罗斯方块', 'Tetris'],
    'games.fruit': ['水果忍者', 'Fruit Ninja'],
    'games.submarine': ['潜艇大战', 'Submarine battle'],
    'games.frontline': ['前线指挥', 'Frontline Command'],
    'games.frontlineNote': ['采集蓝晶、生产装甲部队，在原创 HTML5 战场上摧毁敌方指挥部。', 'Harvest crystals, build armored units, and destroy the enemy command center in an original HTML5 battlefield.'],
    'games.starDefense': ['星环塔防', 'Star Ring Defense'],
    'games.starDefenseNote': ['在发光基座布置三类炮塔，升级火力并守住八波机械虫群。', 'Build three tower types, upgrade your firepower, and survive eight waves of machines.'],
    'games.sortingGame': ['沙子分类', 'Sand sorting'],
    'games.actionNote': ['考验瞄准、反应速度和即时操作的游戏。', 'Games that test aim, reaction speed, and quick controls.'],
    'games.puzzleNote': ['通过观察、规划、消除和分类逐步完成关卡。', 'Complete levels through observation, planning, clearing, and sorting.'],
    'games.chessNote': ['遵循明确规则、强调布局与对弈策略的游戏。', 'Games with clear rules focused on layout and strategy.'],
    'games.shootingNote': ['深海题材 Canvas 射击小游戏。', 'A deep-sea Canvas shooting game.'],
    'games.reflexNote': ['切水果休闲小游戏。', 'A casual fruit-slicing game.'],
    'games.blocksNote': ['经典方块消除，响应式 Canvas 小游戏。', 'Classic block clearing in a responsive Canvas game.'],
    'games.trafficNote': ['按箭头挪车，让同色乘客上车，挑战有限接客位。', 'Move cars by their arrows, match passengers by color, and manage limited pickup spaces.'],
    'games.sortingNote': ['把同色沙粒整理进同一个瓶子，所有辅助功能免费使用。', 'Sort sand of the same color into one bottle; all helpers are free.'],
    'blog.lede': ['支持按日期排序、按主题分类和关键词搜索，Markdown 内容会在站内阅读页展示。', 'Sort by date, filter by topic, and search keywords; Markdown is shown in the built-in reader.'],
    'blog.search': ['搜索博客文章', 'Search blog articles'],
    'blog.sort': ['排序方式', 'Sort order'],
    'blog.newest': ['日期从新到旧', 'Newest first'],
    'blog.oldest': ['日期从旧到新', 'Oldest first'],
    'blog.titleAZ': ['标题 A-Z', 'Title A–Z'],
    'blog.topic': ['主题分类', 'Topics'],
    'directory.lede': ['集中保存常用服务电话和联系人信息，手机上可直接点击拨号。', 'Keep frequently used service numbers and contacts in one place; tap to call on mobile.'],
    'directory.services': ['常用服务', 'Common services'],
    'directory.operator': ['运营商客服电话', 'Carrier customer service'],
    'directory.exampleCompany': ['示例公司固话', 'Example company landline'],
    'directory.testData': ['黄页测试数据', 'Directory test data'],
    'directory.exampleContact': ['示例联系人', 'Example contact'],
    'directory.mobileExample': ['移动电话示例', 'Mobile number example'],
    'software.title': ['软件作品 - PHDSX', 'Software - PHDSX'],
    'software.description': ['PHDSX 软件作品，分为自制软件与优秀软件推荐，汇集作品发布、使用说明和软件精选。', 'PHDSX software: original apps and recommended software, with releases, usage guides and curated picks.'],
    'software.lede': ['探索独立开发的自制软件，也发现值得一试的优秀软件。', 'Explore original apps and discover excellent software worth trying.'],
    'software.sections': ['软件分区', 'Software sections'],
    'software.selfMade': ['自制软件', 'Original software'],
    'software.selfMadeDescription': ['自己动手开发的实用软件与浏览器工具，提供版本信息和使用入口。', 'Practical apps and browser tools I built, with version details and access links.'],
    'software.recommendations': ['优秀软件推荐', 'Recommended software'],
    'software.recommendationsDescription': ['分享值得一试的优秀软件，介绍适用场景、支持平台与项目发行入口。', 'Discover useful software, with use cases, supported platforms and project release links.'],
    'software.publishedSelfMade': ["已发布自制软件","Published original apps"],
    'software.curatedCount': ["已收录推荐软件","Recommended apps"],
    'software.checked': ["资料核对：2026-10-10。以下为项目公开资料整理，版本与兼容性以项目说明为准。","Checked on 2026-10-10 against public project information. Refer to the projects for current versions and compatibility."],
    'software.maintainer': ["维护者","Maintainer"],
    'software.verifiedVersion': ["核对版本 / 发布日期","Verified version / Release date"],
    'software.requirements': ["运行要求","Requirements"],
    'software.license': ["使用与源码","Availability and source"],
    'software.features': ["主要功能","Key features"],
    'software.preview': ["公开预览版","Public preview"],
    'software.freeToUse': ["免费使用","Free to use"],
    'software.noEmulator': ["无需安卓模拟器","No Android emulator"],
    'software.project': ["项目介绍","Project overview"],
    'software.installDocs': ["安装文档","Installation guide"],
    'software.feedback': ["问题反馈","Report an issue"],
    'software.downloadApk': ["下载 APK","Download APK"],
    'software.downloadWindows': ["下载 Windows 版","Download for Windows"],
    'software.installAndConnect': ["安装与连接","Installation and connection"],
    'software.installAndUpdate': ["安装与更新","Installation and updates"],
    'software.diplaySubtitle': ["安卓车机 CarPlay 接收器","CarPlay receiver for Android head units"],
    'software.diplayDescription': ["让兼容的比亚迪安卓车机接收 iPhone 的 CarPlay，适合希望在原车屏幕使用导航、音乐与电话的用户。","Bring iPhone CarPlay to compatible BYD Android head units for navigation, music and calls on the car's screen."],
    'software.diplayVersion': ["0.2.16（公开预览） · 2026-10-09","0.2.16 (public preview) · 2026-10-09"],
    'software.diplayRequirements': ["允许安装 APK 的比亚迪车机，Android 7.1+（API 25+），配合 iPhone 使用。","A BYD head unit allowing APK installation, Android 7.1+ (API 25+), and an iPhone."],
    'software.diplayLicense': ["开源，GPL-3.0；部分界面组件涉及 AGPL-3.0，详见项目许可。","Open source under GPL-3.0, with some UI components under AGPL-3.0; see the project licenses."],
    'software.diplayFeatureConnection': ["提供 USB 有线、车机热点、Wi-Fi Direct 和同一局域网等连接方式。","Connect over USB, the car's hotspot, Wi-Fi Direct or a shared local network."],
    'software.diplayFeatureDisplay': ["可调分辨率、帧率、图标与文字大小，提供中文界面和深浅主题。","Adjust resolution, frame rate, icon and text sizes; includes Chinese and light/dark themes."],
    'software.diplayFeatureVehicle': ["部分固件支持仪表 / HUD 导航；可选车辆数据功能需要已授权的网络 ADB。","Selected firmware supports dashboard/HUD navigation; optional vehicle data requires authorized network ADB."],
    'software.diplayNote': ["兼容性说明：未经 Apple 认证；Android 7.1–8.1 尚待实车确认，其他汽车品牌不在支持范围内，未来 iOS 兼容性也不保证。","Compatibility: not Apple-certified. Android 7.1–8.1 still needs vehicle testing; other car brands are unsupported. Future iOS compatibility is not guaranteed."],
    'software.diplayInstallDownload': ["停车后从发行页获取 DiPlay-0.2.16.apk，按车机允许的方式安装；APK 安装在车机上，手机端无需安装。","While parked, get DiPlay-0.2.16.apk from Releases and install it using the head unit's supported method. Install on the car; no phone app is needed."],
    'software.diplayInstallPermissions': ["关闭其他手机投屏应用，按实际使用功能授权蓝牙、Wi-Fi 和麦克风等权限；核心 CarPlay 连接不要求 ADB。","Close other projection apps. Grant Bluetooth, Wi-Fi and microphone permissions as needed. Core CarPlay does not require ADB."],
    'software.diplayInstallConnection': ["无线连接可在设置中配置车机热点并与 iPhone 配对；有线连接需使用支持数据传输的 USB 端口和数据线。具体步骤见安装文档。","For wireless, configure the car hotspot and pair the iPhone. USB needs a data-capable port and cable. Follow the installation guide."],
    'software.hongguoName': ["红果短剧电脑版","Hongguo Desktop"],
    'software.hongguoSubtitle': ["渠道有数独立维护的非官方 Windows 短剧播放器","Unofficial Windows short-drama player independently maintained by 渠道有数"],
    'software.hongguoDescription': ["在 Windows 电脑上搜索短剧、收藏片单并接着上次观看，直接安装桌面程序即可使用，适合习惯用电脑追剧的用户。","Search short dramas, save favorites and resume watching on Windows through a desktop app."],
    'software.hongguoMaintainer': ["渠道有数（独立维护）","渠道有数 (independent maintainer)"],
    'software.hongguoRequirements': ["Windows 10 / 11，x64（64 位）；需要 Microsoft WebView2 运行环境。","Windows 10 / 11 x64 (64-bit), with Microsoft WebView2 Runtime."],
    'software.hongguoLicense': ["免费使用；此仓库用于发行和反馈，应用源码未公开。","Free to use. This repository provides releases and feedback; the application source is not public."],
    'software.hongguoFeatureBrowse': ["按分类浏览、搜索剧名、手动选集，并按标题查找同系列的其他季。","Browse categories, search titles, select episodes and find other seasons by title."],
    'software.hongguoFeaturePlayback': ["支持自动连播、最高 3 倍速、本机收藏和观看进度续播。","Autoplay, up to 3× speed, local favorites and playback progress."],
    'software.hongguoFeatureHotkey': ["可自定义老板键（默认 Ctrl+Shift+B），隐藏时暂停、恢复窗口后续播。","A configurable boss key (default Ctrl+Shift+B) pauses when hidden and resumes when restored."],
    'software.hongguoNote': ["使用说明：收藏和观看记录仅保存在当前电脑，不与手机 App 或其他电脑同步；剧集与播放可用性取决于内容来源和网络情况。","Favorites and history stay on this PC without phone or cross-PC sync. Content and playback availability depend on the source and network."],
    'software.hongguoInstallDownload': ["从发行页下载 hongguo-1.0.12-windows-x86_64-setup.exe（约 108.6 MiB）；源码 ZIP、.sig 和 latest.json 并非安装包。","Download hongguo-1.0.12-windows-x86_64-setup.exe (about 108.6 MiB) from Releases. Source ZIP, .sig and latest.json are not installers."],
    'software.hongguoInstallRuntime': ["按提示安装。缺少 WebView2 时安装程序会联网补装；补装失败可从微软官网获取 x64 版 WebView2 Runtime 后重试。","Follow setup. It downloads WebView2 if missing; if that fails, get the x64 WebView2 Runtime from Microsoft and retry."],
    'software.hongguoInstallUpdate': ["更新前在软件设置中完全退出程序，再运行安装包。当前安装包未配置 Windows 发布者代码签名，请对照原发行页的来源和 SHA-256 摘要核验文件。","Fully exit through Settings before upgrading. The installer has no Windows publisher code signature; verify its source and SHA-256 against the original release."],
    'software.footer': ['自制软件 · 优秀软件推荐', 'Original apps · Recommended software'],
    'software.eqDescription': ['为 Word 文档逐字生成拼音 EQ 域代码，支持声调符号、声调数字、逐字校验、复制和 TXT 导出。', 'Generate per-character Pinyin EQ field codes for Word, with tone marks, tone numbers, validation, copying and TXT export.'],
    'software.eqVersion': ['版本 1.0.0', 'Version 1.0.0'],
    'software.current': ['当前已发布作品', 'Published work'],
    'software.online': ['在线使用', 'Use online'],
    'software.noInstall': ['无需安装', 'No installation'],
    'software.efficiency': ['效率工具', 'Productivity tool'],
    'novels.lede': ['收录原创连载故事，按章节持续更新。阅读进度会保存在当前浏览器中。', 'Original serial stories, updated chapter by chapter. Reading progress is saved in this browser.'],
    'novels.chapterList': ['章节目录', 'Chapter list'],
    'blacklist.metrics': ['黑名单数据概览', 'Blacklist overview'],
    'blacklist.records': ['收录记录', 'Records'],
    'blacklist.categories': ['品牌分类', 'Brand categories'],
    'blacklist.regions': ['涉及国家或地区', 'Countries or regions'],
    'blacklist.databaseUpdated': ['数据库更新', 'Database updated'],
    'blacklist.noticeTitle': ['阅读说明', 'Reading notes'],
    'blacklist.notice': ['记录用于归档相关事件及处理进展；请结合详情页中的事件描述与来源自行判断。演示记录会被明确标注。', 'Records archive relevant events and follow-up. Use the event description and sources on each detail page to form your own view. Demo records are marked clearly.'],
    'blacklist.filterSearch': ['筛选品牌黑名单', 'Filter brand blacklist'],
    'blacklist.searchRecords': ['检索档案', 'Search archive'],
    'blacklist.clearFilters': ['清除全部条件', 'Clear all filters'],
    'blacklist.keyword': ['品牌或事件关键词', 'Brand or event keywords'],
    'blacklist.keywordPlaceholder': ['输入名称、别名或事件标题', 'Enter a name, alias, or event title'],
    'blacklist.primaryCategory': ['品牌一级分类', 'Primary brand category'],
    'blacklist.secondaryCategory': ['品牌二级分类', 'Secondary brand category'],
    'blacklist.reason': ['入黑原因', 'Listing reason'],
    'blacklist.country': ['所属国家或地区', 'Country or region'],
    'blacklist.sort': ['排序', 'Sort'],
    'blacklist.allCategories': ['全部品牌分类', 'All brand categories'],
    'blacklist.allSecondary': ['全部二级分类', 'All secondary categories'],
    'blacklist.allReasons': ['全部原因分类', 'All reasons'],
    'blacklist.allCountries': ['全部国家或地区', 'All countries or regions'],
    'blacklist.latestFirst': ['最新入黑优先', 'Newest listings first'],
    'blacklist.name': ['品牌名称', 'Brand name'],
    'blacklist.selectRecord': ['选择记录查看完整档案', 'Select a record to view the full archive'],
    'blacklist.noMatch': ['没有找到符合当前条件的品牌记录。', 'No brand records match the current filters.'],
    'blacklist.loading': ['正在读取数据库…', 'Loading database…'],
    'blacklist.loadError': ['数据库暂时无法读取，请稍后刷新页面。', 'The database is temporarily unavailable. Please refresh later.'],
    'radar.refreshAll': ['刷新全部', 'Refresh all'],
    'radar.syncing': ['正在同步三个来源…', 'Syncing three sources…'],
    'radar.reading': ['正在读取', 'Loading'],
    'radar.live': ['实时', 'Live'],
    'radar.failed': ['读取失败', 'Failed'],
    'radar.visualUnavailable': ['部分可用 · 视觉暂缺', 'Partial · Visual unavailable'],
    'radar.softwareUnavailable': ['部分可用 · 软件工程暂缺', 'Partial · Software unavailable'],
    'radar.availableTiers': ['显示 {shown} / {total} 个档位，缺失维度显示 --', 'Showing {shown} / {total} tiers; missing scores shown as --'],
    'radar.partialSources': ['；{count} 个来源部分可用，缺失维度可重试', '; {count} sources partially available; missing scores can be retried'],
    'radar.partialSourceUpdated': ['可用评分已更新，缺失维度可稍后重试', 'Available scores updated; retry missing scores later'],
    'radar.hero': ['集中查看模型能力评分与 Codex 重置预测。打开页面时自动拉取最新数据，也可随时手动刷新。', 'View model capability scores and Codex reset forecasts in one place. Data loads on entry and can be refreshed anytime.'],
    'radar.noteTitle': ['独立数据聚合', 'Independent data aggregation'],
    'radar.note': ['本站仅展示来源站公开数据，不代表 OpenAI 官方结论。预测值具有不确定性，请点击来源链接查看完整说明。', 'This site only displays public data from the source sites and does not represent OpenAI. Forecasts are uncertain; follow the source links for full context.'],
    'radar.capability': ['模型能力评分', 'Model capability scores'],
    'radar.capabilityDescription': ['综合智能为同一模型档位的软件工程与视觉推理 IQ 等权平均值；分数与原站同步，不代表绝对能力。', 'Composite intelligence is the equal-weight average of software engineering and visual reasoning IQ for the same model tier; scores sync from the source and are not absolute measures.'],
    'radar.bestCombined': ['综合智能最高', 'Highest composite'],
    'radar.bestSoftware': ['软件工程最高', 'Highest software engineering'],
    'radar.bestVisual': ['视觉推理最高', 'Highest visual reasoning'],
    'radar.waitData': ['等待数据', 'Waiting for data'],
    'radar.noData': ['暂无可用数据', 'No data available'],
    'radar.searchPlaceholder': ['搜索模型或推理档位', 'Search model or effort'],
    'radar.forecast': ['Codex Reset 预测', 'Codex Reset forecast'],
    'radar.hours24': ['24 小时内', 'Within 24 hours'],
    'radar.hours48': ['48 小时内', 'Within 48 hours'],
    'radar.confidence': ['模型置信度', 'Model confidence'],
    'radar.age': ['距上次重置', 'Since last reset'],
    'radar.window': ['历史高发时段', 'Common historical window'],
    'radar.evidence': ['预测依据', 'Forecast evidence'],
    'radar.feed': ['雷达动态', 'Radar feed'],
    'radar.events': ['事件与信号记录', 'Events & signals'],
    'radar.readingEvidence': ['正在读取预测依据…', 'Loading forecast evidence…'],
    'radar.readingFeed': ['正在读取雷达内容…', 'Loading radar feed…'],
    'radar.forecastPulse': ['Forecast pulse', 'Forecast pulse'],
    'radar.readingSignals': ['正在读取信号记录…', 'Loading signal log…'],
    'radar.next48': ['Next 48 hours', 'Next 48 hours'],
    'radar.readingSignal': ['正在读取预测信号', 'Loading forecast signal'],
    'radar.sourceTime': ['来源更新时间：', 'Source updated:'],
    'radar.dataTime': ['数据更新时间：', 'Data updated:'],
    'radar.imageMirror': ['视觉数据经只读镜像获取', 'Visual data via read-only mirror'],
    'radar.dataMirror': ['数据经只读镜像获取', 'Data via read-only mirror'],
    'radar.forecastBasis': ['Forecast evidence', 'Forecast evidence'],
    'radar.tiboRadar': ['Tibo radar', 'Tibo radar'],
    'radar.openSource': ['打开来源 ↗', 'Open source ↗'],
    'radar.openFull': ['查看完整雷达 ↗', 'View full radar ↗'],
    'radar.openCodexRadar': ['前往 CodexRadar ↗', 'Go to CodexRadar ↗'],
    'radar.preparing': ['准备读取三个来源…', 'Preparing three sources…'],
    'radar.updated': ['全部已更新 · {time}', 'All updated · {time}'],
    'radar.partialUpdated': ['已更新 {success} / {total} 个来源，失败项可单独重试', '{success} / {total} sources updated; failed sources can be retried'],
    'radar.sourceUpdated': ['该来源已更新 · {time}', 'Source updated · {time}'],
    'radar.refreshing': ['正在刷新 {source}…', 'Refreshing {source}…'],
    'radar.retry': ['刷新失败，请稍后重试或打开来源站查看', 'Refresh failed. Try again later or open the source site'],
    'radar.noEvidence': ['当前没有公开预测依据。', 'No public forecast evidence right now.'],
    'radar.noRadarFeed': ['当前没有可展示的雷达动态。', 'No radar updates to display right now.'],
    'radar.noPulse': ['Forecast pulse 当前没有重要信号事件。', 'Forecast pulse has no important signal events right now.'],
    'radar.tiboSignal': ['Tibo 动态', 'Tibo update'],
    'radar.explicitReset': ['明确重置信号', 'Explicit reset signal'],
    'radar.noMatchingModels': ['没有匹配的模型档位。', 'No matching model tiers.'],
    'radar.noMergedScores': ['暂时没有可合并的评分数据。', 'No mergeable score data right now.'],
    'radar.sharedTiers': ['显示 {shown} / {total} 个共同有效档位', 'Showing {shown} / {total} shared valid tiers'],
    'radar.updatedSource': ['来源更新时间：', 'Source updated:'],
    'radar.dataUpdated': ['数据更新时间：', 'Data updated:'],
    'radar.lowConfidence': ['低', 'Low'],
    'radar.mediumConfidence': ['中', 'Medium'],
    'radar.highConfidence': ['高', 'High'],
    'radar.days': ['天', 'days'],
    'radar.verdictElevated': ['高信号 · 保持关注', 'Elevated signal · Stay alert'],
    'radar.verdictWatch': ['观察信号 · 持续跟踪', 'Watch signal · Keep tracking'],
    'radar.verdictLow': ['低信号 · 保持克制', 'Low signal · Stay measured'],
    'radar.verdictQuiet': ['暂无明显信号', 'No notable signal'],
    'radar.verdictUpdated': ['预测信号已更新', 'Forecast signal updated'],
    'radar.signalEvent': ['信号事件', 'Signal event'],
    'radar.unclearModel': ['未知模型', 'Unknown model'],
    'radar.forecastSignalUpdated': ['预测信号已更新', 'Forecast signal updated'],
    'radar.resetConfirmed': ['已确认重置', 'Reset confirmed'],
    'radar.serviceEvent': ['服务事件', 'Service event'],
    'radar.impact': ['影响 +{impact}', 'Impact +{impact}'],
    'radar.allSources': ['全部已更新', 'All updated'],
    'radar.viewDetails': ['查看详细内容', 'View details']
  };

  const textPairs = [
    ['相机快门次数', 'Camera shutter count'],
    ['相机快门次数 - PHDSX', 'Camera shutter count - PHDSX'],
    ['本地读取相机原片中的快门次数、机械快门次数与图像计数。', 'Read shutter, mechanical shutter and image counters locally from original camera photos.'],
    ['文本差异比对', 'Text diff'],
    ['Word 文档对比', 'Word document comparison'],
    ['本地对比两份 .docx 的文字、表格和图形，预览原页并另存修订稿。', 'Compare text, tables and graphics in two .docx files, preview the pages and save an edited copy locally.'],
    ['文本差异比对 - PHDSX', 'Text diff - PHDSX'],
    ['对比两段文字的新增、删除和修改，支持忽略空格与空白字符。', 'Compare additions, deletions and edits in two texts, with optional whitespace handling.'],
    ['PHDSX 个人主页', 'PHDSX Personal Hub'],
    ['PHDSX · 2026', 'PHDSX · 2026'],
    ['工具 · 游戏 · 博客 · 小说 · 黄页', 'Tools · Games · Blog · Novels · Directory'],
    ['工具 · 游戏 · 博客 · 小说 · 软件作品 · AI 雷达 · 品牌黑名单', 'Tools · Games · Blog · Novels · Software · AI Radar · Brand blacklist'],
    ['软件作品 · 持续发布', 'Software · Ongoing releases'],
    ['品牌记录 · 事实核验 · 持续更新', 'Brand records · Fact checking · Continuously updated'],
    ['AI 雷达 · 自动读取公开来源', 'AI Radar · Public sources auto-loaded'],
    ['PHDSX PERSONAL HUB', 'PHDSX PERSONAL HUB'],
    ['全部', 'All'], ['工具', 'Tools'], ['游戏', 'Games'], ['博客', 'Blog'], ['小说', 'Novels'], ['黄页', 'Directory'], ['软件', 'Software'], ['雷达', 'Radar'], ['黑名单', 'Blacklist'],
    ['站点', 'Site'], ['阅读', 'Reading'], ['发布与记录', 'Publishing & records'], ['首页', 'Home'], ['站点概览', 'Site overview'], ['在线', 'Online'], ['常用', 'Popular'],
    ['搜索分类', 'Search categories'], ['搜索站内内容', 'Search site content'], ['搜索', 'Search'], ['热门：', 'Popular:'], ['全部工具', 'All tools'], ['全部游戏', 'All games'], ['查看全部', 'View all'], ['全部功能', 'All features'], ['最新内容', 'Latest content'], ['博客目录', 'Blog index'], ['黄页直达', 'Directory shortcuts'], ['完整黄页', 'Full directory'], ['作品与记录', 'Works & records'], ['查看发布', 'View releases'],
    ['工具直达', 'Tool shortcuts'], ['热门入口', 'Popular'], ['工具、游戏、博客、小说、软件作品与品牌记录，都从这里开始。', 'Tools, games, blogs, novels, software, and brand records all start here.'], ['按使用场景整理，常用入口优先。', 'Organized by use case, with frequently used tools first.'], ['按使用场景整理，快速找到合适的入口。', 'Organized by use case, so you can find the right entry quickly.'], ['适合短暂放松的本地小游戏。', 'Small local games for a quick break.'],
    ['工具', 'Tools'], ['游戏与灵感', 'Games & inspiration'], ['图片处理', 'Image processing'], ['压缩、裁剪与输出', 'Compress, crop, and export'], ['文本效率', 'Text productivity'], ['整理、统计与转换', 'Format, count, and convert'], ['时间与工作', 'Time & work'], ['倒计时与演示辅助', 'Countdowns and presentation helpers'], ['生活与趣味', 'Life & fun'], ['轻松选择与娱乐', 'Easy choices and entertainment'],
    ['图片压缩', 'Image compression'], ['图片裁剪', 'Image cropping'], ['批量图片裁剪', 'Batch image cropping'], ['图片水印与 EXIF', 'Image watermark & EXIF'], ['EQ 拼音域代码', 'EQ Pinyin field code'], ['EQ 单字拼音域代码生成器', 'EQ per-character Pinyin field code generator'], ['文本去重', 'Text deduplication'], ['字数统计', 'Word counter'], ['文本格式化', 'Text formatter'], ['大小写转换', 'Case converter'], ['二维码生成', 'QR code generator'], ['PPT 倒计时', 'PPT countdown'], ['下班倒计时', 'Workday countdown'], ['自定义倒计时', 'Custom countdown'], ['VIP 视频解析', 'VIP video parser'], ['吃啥饭', 'What to eat'], ['雷击概率娱乐计算器', 'Lightning probability fun calculator'], ['子女性别娱乐模拟器', 'Child gender fun simulator'],
    ['减小体积', 'Reduce file size'], ['调整画面', 'Adjust the frame'], ['统一裁剪', 'Crop in batches'], ['添加标记', 'Add a mark'], ['逐字调号', 'Tone per character'], ['清理重复', 'Clean duplicates'], ['字符段落', 'Characters & paragraphs'], ['整理格式', 'Format text'], ['英文转换', 'English case conversion'], ['文字与文件', 'Text & files'], ['演示悬浮', 'Presentation overlay'], ['工作节奏', 'Work rhythm'], ['时分秒计时', 'Hours, minutes & seconds'], ['媒体入口', 'Media entry'], ['随机菜单', 'Random menu'], ['趣味测试', 'Fun test'], ['继续阅读', 'Continue reading'], ['本地双人对弈', 'Local two-player match'], ['经典方块消除', 'Classic block clearing'], ['休闲切水果', 'Casual fruit slicing'], ['Canvas 射击游戏', 'Canvas shooter'], ['作品', 'Work'], ['记录', 'Record'], ['实时', 'Live'], ['小说', 'Novel'],
    ['文档办公', 'Documents & office'], ['时间', 'Time'], ['图片', 'Image'], ['文本与编码', 'Text & encoding'], ['生活与趣味', 'Life & fun'], ['媒体', 'Media'], ['Word 辅助', 'Word helper'], ['演示辅助', 'Presentation helper'], ['裁剪处理', 'Cropping'], ['水印与元数据', 'Watermark & metadata'], ['文本排版', 'Text formatting'], ['文本清理', 'Text cleanup'], ['文本统计', 'Text statistics'], ['字符转换', 'Character conversion'], ['通用计时', 'General timer'], ['工作计时', 'Work timer'], ['视频解析', 'Video parsing'], ['饮食决策', 'Food decisions'], ['趣味模拟', 'Fun simulation'], ['打开', 'Open'], ['在线使用', 'Use online'], ['清除全部条件', 'Clear all filters'], ['开始', 'Start'], ['阅读', 'Read'],
    ['传统棋类', 'Traditional board games'], ['动作', 'Action'], ['益智', 'Puzzle'], ['射击挑战', 'Shooting challenge'], ['反应挑战', 'Reflex challenge'], ['方块消除', 'Block clearing'], ['交通规划', 'Traffic planning'], ['分类整理', 'Sorting'], ['棋类', 'Board games'], ['中国象棋', 'Chinese chess'], ['俄罗斯方块', 'Tetris'], ['水果忍者', 'Fruit Ninja'], ['潜艇大战', 'Submarine battle'], ['沙子分类', 'Sand sorting'], ['Parking Pulse', 'Parking Pulse'],
    ['博客', 'Blog'], ['全部', 'All'], ['Python 教程笔记', 'Python tutorial notes'], ['站点更新记录', 'Site update log'], ['日期从新到旧', 'Newest first'], ['日期从旧到新', 'Oldest first'], ['标题 A-Z', 'Title A–Z'], ['搜索博客文章', 'Search blog articles'], ['主题分类', 'Topics'], ['Python', 'Python'], ['站点', 'Site'],
    ['黄页', 'Directory'], ['常用服务', 'Common services'], ['运营商客服电话', 'Carrier customer service'], ['示例公司固话', 'Example company landline'], ['黄页测试数据', 'Directory test data'], ['示例联系人', 'Example contact'], ['移动电话示例', 'Mobile number example'],
    ['软件作品发布', 'Software releases'], ['当前已发布作品', 'Published work'], ['更新于 2026-08-29', 'Updated 2026-08-29'], ['无需安装', 'No installation'], ['效率工具', 'Productivity tool'], ['Web', 'Web'],
    ['小说', 'Novels'], ['连载中 · 科幻悬疑', 'Ongoing · Sci-fi mystery'], ['零号回声', 'Zero Echo'], ['第一章 凌晨频段', 'Chapter 1: The Dawn Frequency'], ['第二章 失效的时间戳', 'Chapter 2: The Invalid Timestamp'], ['第三章 城市静默', 'Chapter 3: The City Falls Silent'], ['章节目录', 'Chapter list'], ['开始阅读', 'Start reading'], ['已更新 3 章 · 2026-07-29', '3 chapters · 2026-07-29'],
    ['品牌黑名单', 'Brand blacklist'], ['收录记录', 'Records'], ['品牌分类', 'Brand categories'], ['涉及国家或地区', 'Countries or regions'], ['数据库更新', 'Database updated'], ['阅读说明', 'Reading notes'], ['检索档案', 'Search archive'], ['品牌或事件关键词', 'Brand or event keywords'], ['品牌一级分类', 'Primary brand category'], ['品牌二级分类', 'Secondary brand category'], ['入黑原因', 'Listing reason'], ['所属国家或地区', 'Country or region'], ['排序', 'Sort'], ['全部品牌分类', 'All brand categories'], ['全部二级分类', 'All secondary categories'], ['全部原因分类', 'All reasons'], ['全部国家或地区', 'All countries or regions'], ['最新入黑优先', 'Newest listings first'], ['品牌名称', 'Brand name'], ['选择记录查看完整档案', 'Select a record to view the full archive'], ['正在读取数据库…', 'Loading database…'], ['没有找到符合当前条件的品牌记录。', 'No brand records match the current filters.'], ['数据库暂时无法读取，请稍后刷新页面。', 'The database is temporarily unavailable. Please refresh later.'],
    ['AI 雷达', 'AI Radar'], ['刷新全部', 'Refresh all'], ['正在同步三个来源…', 'Syncing three sources…'], ['正在读取', 'Loading'], ['模型能力评分', 'Model capability scores'], ['综合智能最高', 'Highest composite'], ['软件工程最高', 'Highest software engineering'], ['视觉推理最高', 'Highest visual reasoning'], ['等待数据', 'Waiting for data'], ['暂无可用数据', 'No data available'], ['搜索模型或推理档位', 'Search model or effort'], ['Codex Reset 预测', 'Codex Reset forecast'], ['24 小时内', 'Within 24 hours'], ['48 小时内', 'Within 48 hours'], ['模型置信度', 'Model confidence'], ['距上次重置', 'Since last reset'], ['历史高发时段', 'Common historical window'], ['预测依据', 'Forecast evidence'], ['雷达动态', 'Radar feed'], ['事件与信号记录', 'Events & signals'], ['正在读取预测依据…', 'Loading forecast evidence…'], ['正在读取雷达内容…', 'Loading radar feed…'], ['正在读取信号记录…', 'Loading signal log…'], ['正在读取预测信号', 'Loading forecast signal'], ['来源更新时间：', 'Source updated:'], ['数据更新时间：', 'Data updated:'], ['视觉数据经只读镜像获取', 'Visual data via read-only mirror'], ['数据经只读镜像获取', 'Data via read-only mirror'], ['打开来源 ↗', 'Open source ↗'], ['查看完整雷达 ↗', 'View full radar ↗'], ['前往 CodexRadar ↗', 'Go to CodexRadar ↗'], ['准备读取三个来源…', 'Preparing three sources…'], ['明确重置信号', 'Explicit reset signal'], ['Tibo 动态', 'Tibo update'], ['已确认重置', 'Reset confirmed'], ['服务事件', 'Service event'], ['低', 'Low'], ['中', 'Medium'], ['高', 'High'], ['未知模型', 'Unknown model'], ['预测信号已更新', 'Forecast signal updated'], ['没有匹配的模型档位。', 'No matching model tiers.'], ['暂时没有可合并的评分数据。', 'No mergeable score data right now.'], ['当前没有公开预测依据。', 'No public forecast evidence right now.'], ['当前没有可展示的雷达动态。', 'No radar updates to display right now.'], ['Forecast pulse 当前没有重要信号事件。', 'Forecast pulse has no important signal events right now.'], ['Forecast evidence', 'Forecast evidence'], ['Tibo radar', 'Tibo radar'], ['FORECAST PULSE', 'FORECAST PULSE'], ['LIVE SIGNAL DESK', 'LIVE SIGNAL DESK'], ['MODEL CAPABILITY', 'MODEL CAPABILITY'], ['RESET FORECAST', 'RESET FORECAST'], ['Next 48 hours', 'Next 48 hours'], ['AI 雷达 · 自动读取公开来源', 'AI Radar · Public sources auto-loaded'],
    ['AI 雷达 - PHDSX', 'AI Radar - PHDSX'], ['博客阅读 - PHDSX', 'Blog reader - PHDSX'], ['博客 - PHDSX', 'Blog - PHDSX'], ['黄页 - PHDSX', 'Directory - PHDSX'], ['游戏 - PHDSX', 'Games - PHDSX'], ['软件作品发布 - PHDSX', 'Software releases - PHDSX'], ['工具 - PHDSX', 'Tools - PHDSX'], ['品牌黑名单详情 - PHDSX', 'Brand blacklist details - PHDSX'], ['品牌黑名单 - PHDSX', 'Brand blacklist - PHDSX'], ['响应式俄罗斯方块', 'Responsive Tetris'], ['水果忍者 - PHDSX', 'Fruit Ninja - PHDSX'], ['潜艇大战 (Deep Sea Hunter)', 'Submarine Battle (Deep Sea Hunter)'], ['停车脉冲 · Parking Pulse', 'Parking Pulse · Parking Pulse'], ['沙子分类 · PHDSX', 'Sand sorting · PHDSX'], ['正在前往潜艇大战 - PHDSX', 'Redirecting to Submarine Battle - PHDSX'], ['小说 - PHDSX', 'Novels - PHDSX'], ['小说阅读 - PHDSX', 'Novel reader - PHDSX'], ['品牌黑名单 · 本地管理台', 'Brand blacklist · Local console'], ['EQ 单字拼音域代码生成器 - PHDSX', 'EQ per-character Pinyin field code generator - PHDSX'], ['PPT放映悬浮倒计时工具', 'PPT presentation floating countdown'], ['子女性别娱乐模拟器 - PHDSX', 'Child gender fun simulator - PHDSX'], ['雷击概率娱乐计算器 - PHDSX', 'Lightning probability fun calculator - PHDSX'], ['批量图片裁剪工具 - PHDSX', 'Batch image cropper - PHDSX'], ['照片压缩工具', 'Photo compression tool'], ['图片裁剪工具 - PHDSX', 'Image cropper - PHDSX'], ['图片水印与 EXIF 编辑器 - PHDSX', 'Image watermark & EXIF editor - PHDSX'], ['干饭抽签决定器 - 今天吃什么不再是难题', 'Meal draw - decide what to eat'], ['VIP 视频解析 - PHDSX', 'VIP video parser - PHDSX'], ['大小写转换工具', 'Case converter'], ['文本去重工具 - 简单高效的重复内容处理', 'Text deduplicator - fast and simple'], ['文本格式化工具 - 美化您的文本内容', 'Text formatter - make text beautiful'], ['字数统计工具 - 详细的文本统计分析', 'Word counter - detailed text statistics'], ['自定义倒计时 - PHDSX', 'Custom countdown - PHDSX'], ['下班倒计时', 'Workday countdown'], ['二维码生成 - PHDSX', 'QR code generator - PHDSX'],
    ['AI 雷达聚合 CodexRadar 模型能力评分、Codex Reset 预测与雷达动态，以及 Will Codex Reset 的未来 48 小时预测。', 'AI Radar aggregates CodexRadar model capability scores, Codex Reset forecasts and radar updates, plus Will Codex Reset forecasts for the next 48 hours.'], ['按一级分类与二级标签浏览和切换 PHDSX 网页游戏。', 'Browse and switch PHDSX web games by primary category and secondary tags.'], ['PHDSX 软件作品发布页，集中展示版本、平台、更新时间和使用入口。', 'PHDSX software release page with versions, platforms, update times, and access links.'], ['按一级分类与二级标签浏览和切换 PHDSX 在线工具。', 'Browse and switch PHDSX online tools by primary category and secondary tags.'], ['品牌黑名单详细入黑事件、时间线、原因类别与信息来源。', 'Brand blacklist entries with event details, timelines, reasons, and sources.'], ['品牌黑名单资料库，支持按名称、品牌分类、原因分类和所属国家检索记录。', 'Brand blacklist database searchable by name, brand category, reason, and country.'], ['逐字生成并校验 Word EQ 单字拼音域代码，支持调号、调值、复制与 TXT 导出。', 'Generate and validate per-character Word EQ Pinyin field codes, with tones, copying, and TXT export.']
  ];

  const pairByText = new Map();
  textPairs.forEach(([zh, en]) => {
    if (!pairByText.has(zh)) pairByText.set(zh, { zh, en });
    if (!pairByText.has(en)) pairByText.set(en, { zh, en });
  });
  Object.values(messages).forEach(([zh, en]) => {
    if (!pairByText.has(zh)) pairByText.set(zh, { zh, en });
    if (!pairByText.has(en)) pairByText.set(en, { zh, en });
  });

  let currentLanguage = resolveLanguage();
  let applying = false;
  const changeListeners = new Set();
  document.documentElement.lang = languages[currentLanguage];
  document.documentElement.dataset.language = currentLanguage;

  function resolveLanguage() {
    const queryLanguage = normalizeLanguage(new URL(location.href).searchParams.get(LANGUAGE_PARAM));
    if (queryLanguage) return queryLanguage;
    try {
      const storedLanguage = normalizeLanguage(localStorage.getItem(STORAGE_KEY));
      if (storedLanguage) return storedLanguage;
    } catch (error) { /* Storage may be disabled. */ }
    const browserLanguage = (navigator.languages || [navigator.language || 'zh'])[0].toLowerCase();
    return browserLanguage.startsWith('zh') ? 'zh' : 'en';
  }

  function normalizeLanguage(value) {
    return languageAliases[String(value || '').toLowerCase()] || null;
  }

  function interpolate(value, variables) {
    return String(value).replace(/\{(\w+)\}/g, (match, key) => variables && variables[key] != null ? variables[key] : match);
  }

  function t(key, fallback, variables) {
    const message = messages[key];
    const value = message ? message[currentLanguage === 'en' ? 1 : 0] : (fallback || key);
    return interpolate(value, variables);
  }

  function translateValue(value, language) {
    const pair = pairByText.get(String(value || '').trim());
    if (!pair) return value;
    return (language || currentLanguage) === 'en' ? pair.en : pair.zh;
  }

  function translateNode(node) {
    if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue || !node.parentElement) return;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA'].includes(node.parentElement.tagName)) return;
    const trimmed = node.nodeValue.trim();
    if (!trimmed) return;
    const translated = translateValue(trimmed);
    if (translated !== trimmed) node.nodeValue = node.nodeValue.replace(trimmed, translated);
  }

  function translateAttributes(root) {
    root.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      element.textContent = t(key, element.textContent);
    });
    root.querySelectorAll('[data-i18n-attr]').forEach((element) => {
      element.dataset.i18nAttr.split(';').forEach((entry) => {
        const [attribute, key] = entry.split(':');
        if (attribute && key) element.setAttribute(attribute.trim(), t(key.trim(), element.getAttribute(attribute.trim()) || ''));
      });
    });
    root.querySelectorAll('[placeholder], [title], [aria-label], [alt]').forEach((element) => {
      ['placeholder', 'title', 'aria-label', 'alt'].forEach((attribute) => {
        if (element.hasAttribute(attribute)) {
          const value = element.getAttribute(attribute);
          const translated = translateValue(value);
          if (translated !== value) element.setAttribute(attribute, translated);
        }
      });
    });
  }

  function translate(root) {
    if (!root) return;
    applying = true;
    document.documentElement.lang = languages[currentLanguage];
    document.documentElement.dataset.language = currentLanguage;
    document.title = translateValue(document.title);
    document.querySelectorAll('meta[name="description"]').forEach((element) => {
      const translated = translateValue(element.content);
      if (translated !== element.content) element.content = translated;
    });
    translateAttributes(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) translateNode(node);
    updateToggleLabels();
    applying = false;
  }

  function updateToggleLabels() {
    document.querySelectorAll('[data-i18n-toggle]').forEach((button) => {
      button.textContent = currentLanguage === 'en' ? 'Chinese' : 'English';
      button.setAttribute('aria-label', t(currentLanguage === 'en' ? 'language.switchToChinese' : 'language.switchToEnglish'));
      button.title = t(currentLanguage === 'en' ? 'language.switchToChinese' : 'language.switchToEnglish');
    });
  }

  function updateUrl() {
    try {
      const url = new URL(location.href);
      url.searchParams.set(LANGUAGE_PARAM, currentLanguage);
      history.replaceState(history.state, '', url.href);
    } catch (error) { /* History is unavailable in some embedded contexts. */ }
  }

  function setLanguage(language, options) {
    const nextLanguage = normalizeLanguage(language);
    if (!nextLanguage || nextLanguage === currentLanguage) {
      if (options && options.updateUrl) updateUrl();
      return;
    }
    currentLanguage = nextLanguage;
    try { localStorage.setItem(STORAGE_KEY, nextLanguage); } catch (error) { /* Storage may be disabled. */ }
    if (!options || options.updateUrl !== false) updateUrl();
    translate(document.body);
    const detail = { language: currentLanguage };
    document.dispatchEvent(new CustomEvent('phdsx:languagechange', { detail }));
    changeListeners.forEach((listener) => listener(currentLanguage));
  }

  function ensureFloatingToggle() {
    if (!document.body || document.querySelector('.site-header, .phdsx-shell, [data-i18n-toggle]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'i18n-floating-toggle';
    button.dataset.i18nToggle = '';
    document.body.appendChild(button);
    updateToggleLabels();
  }

  function installFloatingToggleStyles() {
    if (document.querySelector('[data-phdsx-i18n-style]')) return;
    const style = document.createElement('style');
    style.dataset.phdsxI18nStyle = '';
    style.textContent = `.i18n-floating-toggle{position:fixed;top:16px;right:16px;z-index:2147483000;display:inline-flex;align-items:center;justify-content:center;min-width:42px;min-height:32px;padding:0 10px;border:1px solid #dfe6ee;border-radius:7px;color:#101828;background:#fff;box-shadow:0 6px 18px rgba(16,24,40,.12);font:750 11px/1 Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer}.i18n-floating-toggle:hover{border-color:#1769e0;color:#1769e0;background:#f3f7fd}`;
    (document.head || document.documentElement).appendChild(style);
  }

  window.PHDSXI18n = {
    getLanguage: () => currentLanguage,
    getLocale: () => languages[currentLanguage],
    t,
    translateValue,
    translate,
    setLanguage,
    onChange: (listener) => { changeListeners.add(listener); return () => changeListeners.delete(listener); }
  };

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-i18n-toggle]');
    if (toggle) setLanguage(currentLanguage === 'en' ? 'zh' : 'en');
  });

  function initializeDocument() {
    translate(document.body);
    const observer = new MutationObserver((records) => {
      if (applying) return;
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) translate(node);
        else translateNode(node);
      }));
    });
    observer.observe(document.body, { childList: true, subtree: true });
    installFloatingToggleStyles();
    window.setTimeout(ensureFloatingToggle, 0);
  }

  if (document.body) initializeDocument();
  else document.addEventListener('DOMContentLoaded', initializeDocument, { once: true });
}());
