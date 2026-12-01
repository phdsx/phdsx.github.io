const dayMs = 86_400_000;
const beijingOffset = 8 * 3_600_000;
const cntvChannels = {
  'cctv-1': 'cctv1',
  'cctv-4-america': 'cctvamerica',
  'cctv-5': 'cctv5',
  'cctv-13': 'cctv13',
  'hebei-tv': 'hebei',
  'guangdong-tv': 'guangdong',
};
const cgtnChannels = [
  ['cgtn-english', '1', '6'],
  ['cgtn-documentary', '12', '7'],
  ['cgtn-spanish', '2', '2'],
  ['cgtn-french', '3', '3'],
  ['cgtn-arabic', '4', '4'],
  ['cgtn-russian', '5', '5'],
];
const harbinChannels = [
  ['harbin-movies', '5'],
  ['harbin-news', '3'],
  ['harbin-life', '7'],
];

export function beijingDate(time) {
  return new Date(time + beijingOffset).toISOString().slice(0, 10);
}

export function beijingDayStart(time) {
  return Math.floor((time + beijingOffset) / dayMs) * dayMs - beijingOffset;
}

export function programmesForDay(programmes, day) {
  const start = beijingDayStart(day);
  const end = start + dayMs;
  return programmes.filter(programme => programme.start < end && (programme.start >= start || programme.end > start));
}

function dailyDates(now) {
  return [-dayMs, 0, dayMs].map(offset => beijingDate(now + offset));
}

function fromClock(date, time) {
  if (typeof time !== 'string' || !/^\d{2}:\d{2}(:\d{2})?$/.test(time)) return NaN;
  return Date.parse(`${date}T${time.length === 5 ? time + ':00' : time}+08:00`);
}

function normalizePrograms(rows, inferEnd = false) {
  const starts = new Map();
  for (const row of rows) {
    const title = typeof row.title === 'string' ? row.title.trim() : '';
    if (!title || !Number.isFinite(row.start) || row.start <= 0) continue;
    if (!inferEnd && (!Number.isFinite(row.end) || row.end <= row.start)) continue;
    starts.set(row.start, { ...row, title });
  }
  const programs = [...starts.values()].sort((a, b) => a.start - b.start);
  return programs.map(({ start, end, title }, index) => {
    const scheduledEnd = inferEnd ? fromClock(beijingDate(start), '00:00') + dayMs : end;
    const next = programs[index + 1]?.start ?? Infinity;
    return { start, end: Math.min(scheduledEnd, next), title };
  });
}

export function programSlots(programs, now = Date.now()) {
  const nextIndex = programs.findIndex(program => program.start > now);
  const current = nextIndex < 0 ? programs.at(-1) : programs[nextIndex - 1];
  return { current: current?.end > now ? current : undefined, next: programs[nextIndex] };
}

async function request(url, type = 'json') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: 'no-cache' });
    if (!response.ok) throw new Error(`Programme source HTTP ${response.status}`);
    return await response[type]();
  } finally {
    clearTimeout(timer);
  }
}

async function availableDays(now, load) {
  const results = await Promise.allSettled(dailyDates(now).map(load));
  return results.flatMap(result => result.status === 'fulfilled' ? result.value : []);
}

async function loadCntv(now) {
  const dates = await availableDays(now, async date => {
    const url = new URL('https://api.cntv.cn/epg/getEpgInfoByChannelNew');
    url.search = new URLSearchParams({ c: Object.values(cntvChannels).join(','), serviceId: 'tvcctv', d: date.replaceAll('-', '') });
    const json = await request(url);
    return [json.data ?? {}];
  });
  return Object.fromEntries(Object.entries(cntvChannels).map(([id, key]) => {
    const programs = dates.flatMap(feed => Array.isArray(feed[key]?.list) ? feed[key].list : []);
    return [id, normalizePrograms(programs.map(row => ({ title: row.title, start: Number(row.startTime) * 1000, end: Number(row.endTime) * 1000 })))];
  }));
}

async function loadCgtn(now, id, queryChannel, responseChannel) {
  const programmes = await availableDays(now, async date => {
    const startTime = fromClock(date, '00:00');
    const url = new URL('https://api.cgtn.com/website/api/live/channel/epg/list');
    url.search = new URLSearchParams({ channelId: queryChannel, startTime, endTime: startTime + dayMs - 1 });
    const json = await request(url);
    if (json.status !== 200 || !Array.isArray(json.data)) return [];
    return json.data.filter(row => String(row.channelId) === responseChannel)
      .map(row => ({ title: row.name, start: Number(row.startTime), end: Number(row.endTime) }));
  });
  return { [id]: normalizePrograms(programmes) };
}

async function loadLegacyCntv(now, id, code, name) {
  const programmes = await availableDays(now, async date => {
    const url = new URL('https://api.cntv.cn/epg/epginfo');
    url.search = new URLSearchParams({ c: code, serviceId: 'tvcctv', d: date.replaceAll('-', '') });
    const data = (await request(url))[code];
    if (data?.channelName !== name || !Array.isArray(data.program)) return [];
    return data.program.map(row => ({ title: row.t, start: Number(row.st) * 1000, end: Number(row.et) * 1000 }));
  });
  return { [id]: normalizePrograms(programmes) };
}

async function loadDongguan(now) {
  const programs = await availableDays(now, async date => {
    const url = new URL('https://z.sun0769.com/api/zdg/tv/list');
    url.search = new URLSearchParams({ cateId: '1', date });
    const json = await request(url);
    if (json.errorCode !== 0 || !Array.isArray(json.data)) return [];
    return json.data.map(row => ({ title: row.name, start: fromClock(date, row.start) }));
  });
  return { 'dongguan-news': normalizePrograms(programs, true) };
}

async function loadHarbin(now, id, channelId) {
  const programs = await availableDays(now, async date => {
    const url = new URL('https://www.hrbtv.net/m2o/program_switch.php');
    url.search = new URLSearchParams({ channel_id: channelId, play_time: Math.floor(now / 1000), dates: date, shownums: '7' });
    const template = document.createElement('template');
    template.innerHTML = await request(url, 'text');
    const schedule = template.content.querySelector('#liveSchedule');
    if (schedule?.querySelector('#dates')?.value !== date || schedule.querySelector('#channel_id')?.value !== channelId) return [];
    return [...schedule.querySelectorAll('li')].map(row => {
      const clock = row.querySelector('.time')?.textContent.trim();
      const title = [...row.childNodes].filter(node => node.nodeType === 3).map(node => node.textContent).join('');
      return { title, start: fromClock(date, clock) };
    });
  });
  return { [id]: normalizePrograms(programs, true) };
}

export function refreshLiveTvGuide(publish, now = Date.now()) {
  return Promise.allSettled([
    loadCntv(now),
    loadLegacyCntv(now, 'zhejiang-tv', 'zhejiang', '浙江卫视'),
    loadLegacyCntv(now, 'xizang-chinese', 'xizang', '西藏卫视'),
    ...cgtnChannels.map(([id, query, channel]) => loadCgtn(now, id, query, channel)),
    loadDongguan(now),
    ...harbinChannels.map(([id, channel]) => loadHarbin(now, id, channel)),
  ].map(pending => pending.then(publish)));
}
