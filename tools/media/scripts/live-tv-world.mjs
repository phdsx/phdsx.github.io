// Data: https://github.com/famelack/famelack-data (MIT, Famelack LLC)
const root = 'https://raw.githubusercontent.com/famelack/famelack-data/main/tv/';
const requests = new Map();

export function readDirectory(path) {
  if (!requests.has(path)) {
    const request = fetch(root + path + '.json', { signal: AbortSignal.timeout(15000), credentials: 'omit' })
      .then(async response => {
        if (!response.ok) throw Error('Directory unavailable');
        const data = await response.json();
        if (path === 'countries_metadata' ? !data || !Object.keys(data).some(key => data[key]?.channelCount) : !Array.isArray(data) || !data.length)
          throw Error('Invalid directory');
        return data;
      }).catch(error => { requests.delete(path); throw error; });
    requests.set(path, request);
  }
  return requests.get(path);
}

export const genres = {
  all: '全球全部', news: '新闻', sports: '体育', movies: '电影', series: '剧集', music: '音乐',
  kids: '少儿', animation: '动画', documentary: '纪录片', entertainment: '娱乐', business: '财经',
  education: '教育', culture: '文化', travel: '旅行', general: '综合', science: '科学',
  cooking: '美食', lifestyle: '生活', family: '家庭', outdoor: '户外', weather: '天气',
  auto: '汽车', classic: '经典', comedy: '喜剧', interactive: '互动', legislative: '立法',
  public: '公共', relax: '休闲', religious: '宗教', shop: '购物', show: '综艺', 'top-news': '焦点新闻',
};
const regions = ['zh-CN', 'en'].map(locale => new Intl.DisplayNames(locale, { type: 'region' }));
export function countryNames(code) {
  switch (code.toUpperCase()) {
    case 'HK': return ['中国香港', 'Hong Kong, China'];
    case 'MO': return ['中国澳门', 'Macao, China'];
    case 'TW': return ['中国台湾', 'Taiwan, China'];
  }
  return regions.map(display => display.of(code.toUpperCase()) || code);
}

const aliases = {
  'CCTV-1': 'cctv-1', 'CCTV-4 America': 'cctv-4-america', CGTN: 'cgtn-english',
  'CGTN Arabic': 'cgtn-arabic', 'CGTN Documentary': 'cgtn-documentary', 'CGTN Spanish': 'cgtn-spanish',
  'CGTN French': 'cgtn-french', 'CGTN Russian': 'cgtn-russian', 'Hebei TV': 'hebei-tv',
  'Dongguan Comprehensive News Channel': 'dongguan-news', 'Harbin Comprehensive News Channel': 'harbin-news',
  'Harbin Movie Channel': 'harbin-movies', 'Lanzhou Comprehensive News Channel': 'lanzhou-news',
  'Lanzhou Culture & Tourism Channel': 'lanzhou-culture', 'Zhejiang International Channel': 'zhejiang-international',
  '浙江国际': 'zhejiang-international', 'Xizang TV Chinese': 'xizang-chinese', 'Xizang TV Tibetan': 'xizang-tibetan',
  '延边新闻综合': 'yanbian-news',
};
const translated = {
  'Anhui TV': '安徽卫视', 'Guangzhou TV': '广州电视台', 'Hunan Economy Channel': '湖南经视',
  'Jiangsu Public & News Channel': '江苏公共新闻', 'Nei Monggol TV': '内蒙古卫视',
  'CCTV-4 Europe': 'CCTV-4 欧洲', 'Baicheng TV': '白城电视台', 'Chifeng Comprehensive News Chanel': '赤峰新闻综合',
  'Jingmen Comprehensive News Channel': '荆门新闻综合', 'Siping TV': '四平电视台',
};

export function sourcesOf(channel) {
  if (channel?.streams?.length) return channel.streams;
  return channel?.stream ? [{ id: 'default', url: channel.stream, name: channel.source, media: channel.media }] : [];
}

function secure(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

// Keep local IDs for EPG, favourites and bookings. Never merge by display name across regions.
export function createDirectory(local) {
  const index = new Map(local.map(channel => [channel.id, channel]));
  const known = new Map();
  for (const channel of local) {
    for (const source of sourcesOf(channel)) if (source.url) known.set('cn:' + source.url, channel);
  }
  function add(rows) {
    const ids = new Set();
    for (const row of rows) {
      if (!/^[a-z]{2}$/i.test(row?.country) || !/^[\w-]+$/.test(row.nanoid || '') ||
          typeof row.name !== 'string' || !row.name.trim()) continue;
      const code = row.country.toLowerCase();
      const home = code === 'cn';
      const urls = Array.isArray(row.sources?.streams) ? row.sources.streams.map(secure).filter(Boolean) : [];
      const youtube = Array.isArray(row.sources?.youtube) && row.sources.youtube.map(secure)
        .find(link => /^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/[\w-]+(?:[?].*)?$/.test(link));
      if (!urls.length && !youtube) continue;
      const id = 'fm-' + code + '-' + row.nanoid;
      let channel = index.get(id) || (home && Object.hasOwn(aliases, row.name) && index.get(aliases[row.name])) ||
        urls.map(url => known.get(code + ':' + url)).find(Boolean);
      if (!channel) {
        const title = home && Object.hasOwn(translated, row.name) ? translated[row.name] : row.name;
        const name = [title, row.name];
        const badge = Array.from(title.replace(/[^一-龥a-z0-9]/gi, '') || code).slice(0, 2).join('').toUpperCase();
        channel = { id, name, group: home && /^(CCTV|CGTN)/i.test(title) ? 'national' : 'regional',
          badge, country: code, source: countryNames(code), guideConfigured: false, streams: [] };
        index.set(id, channel);
      }
      const streams = [...sourcesOf(channel)];
      for (const url of urls) {
        known.set(code + ':' + url, channel);
        if (streams.some(source => source.url === url)) continue;
        const number = streams.filter(source => !source.external).length + 1;
        streams.push({ id: 'fm:' + url, url, name: ['线路 ' + number, 'Feed ' + number] });
      }
      channel.streams = streams.sort((a, b) => Number(!!a.external) - Number(!!b.external));
      if (youtube && !channel.official) {
        const videoId = new URL(youtube).pathname.split('/').pop();
        channel.official = 'https://www.youtube.com/watch?v=' + videoId;
        if (!streams.length) channel.embed = 'https://www.youtube-nocookie.com/embed/' + videoId;
      }
      if (streams.length) delete channel.embed;
      channel.geo ||= !!row.isGeoBlocked;
      ids.add(channel.id);
    }
    return ids;
  }
  return { index, add };
}
