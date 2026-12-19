import { countryNames, createDirectory, genres, readDirectory, sourcesOf } from './live-tv-world.mjs?v=world3';
import { beijingDate, programSlots, refreshLiveTvGuide } from './live-tv-guide.mjs?v=20261201catalog';
import { importM3uFile, importM3uLink, playlistAddress, removeM3uPlaylist, savedM3uPlaylists, saveM3uPlaylist, setM3uGuideUrls, xmlTvAddresses } from './live-tv-playlists.mjs';
import { createScheduleDialog } from './live-tv-schedule.mjs?v=20261201catalog';
import { createProgrammeReminders } from './live-tv-reminders.mjs?v=20261129bookings';
import { createBookingsDialog } from './live-tv-bookings.mjs';

const get = id => document.getElementById(`tv-${id}`);
const i18n = window.PHDSXI18n;
const t = (key, variables) => i18n.t(`liveTV.${key}`, undefined, variables);
const storageKey = 'phdsx-live-tv';
const saved = readSaved();
const favorites = new Set(saved.favorites);
const sourceChoices = new Map(saved.sources);
let recent = saved.recent;
let channels = [];
let builtIn = [];
let openCheckedAt;
let publicPlaylist;
let playlists = [];
const transientPlaylists = new Set();
let playlistBusy = false;
let playlistStatus;
let selected;
let session;
let filter = 'all';
let state = 'loading';
const pageSize = 80;
let channelLimit = pageSize;
const schedules = new Map();
const playlistGuides = new Map();
const guideRefreshMs = 15 * 60_000;
let guideLoaded = false;
let guideRequest;
let lastGuideRequest = 0;

const stage = get('stage');
const videoSlot = get('video-slot');
const playButton = get('play');
const sourceSelect = get('source-select');
const search = get('search');
const list = get('channel-list');
const filters = [...document.querySelectorAll('[data-tv-filter]')];
const playlistControls = get('playlist-controls');
const playlistItems = get('playlist-items');
const playlistUrl = get('playlist-url');
const playlistFile = get('playlist-file');
const publicImport = get('public-import');
const bilingual = value => value[0] === value[1] ? value[0] : i18n.getLanguage() === 'en' ? value[1] : toolText(value[0]);
const guideUrls = playlist => playlist.manualGuideUrls?.length ? playlist.manualGuideUrls : playlist.guideUrls ?? [];
const noProgrammes = [];
const reminderNotices = [...document.querySelectorAll('[data-tv-reminder-notice]')];
const reminders = createProgrammeReminders(notices => {
  const text = notices.map(reminderText).join('\n');
  for (const notice of reminderNotices) {
    const messages = notice.querySelector('[data-tv-reminder-messages]');
    notice.hidden = !text;
    if (messages.textContent !== text) messages.textContent = text;
  }
  scheduleDialog.update();
  bookingsDialog.update();
}, entry => ({ title: t('reminderNotificationTitle'), body: reminderText(entry) }));
const scheduleDialog = createScheduleDialog(get('schedule'), id => {
  const channel = channels.find(item => item.id === id);
  if (!channel) return undefined;
  return { name: bilingual(channel.name), ...programmeSource(id, channel.playlistId, channel.tvgId) };
}, t, () => i18n.getLocale(), reminders);
const bookingsDialog = createBookingsDialog(get('bookings'), get('bookings-open'), get('bookings-count'), reminders,
  reminderChannelName, t, () => i18n.getLocale());

function reminderChannelName(entry) {
  const channel = channels.find(item => item.id === entry.channel);
  return channel ? bilingual(channel.name) : entry.name;
}

function reminderText(entry) {
  return t('reminderUpcoming', { channel: reminderChannelName(entry), programme: entry.title,
    time: guideClock().format(entry.start) });
}

const region = get('region');
const pinnedRegions = ['CN', 'HK', 'MO', 'TW'];
const genre = get('genre');
const label = (cn, en) => bilingual([cn, en]);
let directory;
let globalMode = false;
let worldIds = new Set();
let locationPath = 'categories/top-news';
let countries;
let pending = false;
let failed = false;
let homeFailed = false;
let latest = 0;
let lastGood = {};
try { lastGood = JSON.parse(localStorage.getItem(storageKey + '-feeds')) || {}; } catch {}

function renderDirectory() {
  get('intro').textContent = label('收看央视、地方台和全球电视直播。', 'Watch Chinese and international live TV.');
  get('home').textContent = label('国内频道', 'China');
  get('world-label').textContent = label('全球电视', 'World TV');
  get('home').setAttribute('aria-pressed', String(!globalMode));
  get('world').setAttribute('aria-pressed', String(globalMode));
  get('discover').hidden = !globalMode;
  get('import').hidden = globalMode;
  get('global-search').hidden = !globalMode || locationPath === 'categories/all';
  get('global-search').textContent = label('搜全球', 'Search all');
  get('global-search').title = label('读取全球完整目录并搜索', 'Load and search all countries');
  for (const button of filters) {
    button.hidden = globalMode && !['all', 'favorites', 'recent'].includes(button.dataset.tvFilter);
  }
  const area = label('国家和地区', 'Country or region');
  const category = label('全球分类', 'Global genres');
  region.setAttribute('aria-label', area);
  genre.setAttribute('aria-label', category);
  const codes = Object.keys(countries || { JP: 1, US: 1, GB: 1, KR: 1 })
    .filter(code => !pinnedRegions.includes(code) && /^[A-Z]{2}$/.test(code) && (!countries || countries[code]?.channelCount > 0));
  const collator = new Intl.Collator(i18n.getLocale());
  const names = codes.map(code => [code, bilingual(countryNames(code))]);
  names.sort((a, b) => collator.compare(a[1], b[1]));
  names.unshift(...pinnedRegions.map(code => [code, bilingual(countryNames(code))]));
  region.replaceChildren(new Option(area, ''), ...names.map(([code, name]) => new Option(name + ' · ' + code, 'countries/' + code.toLowerCase())));
  genre.replaceChildren(new Option(category, ''), ...Object.entries(genres).map(([key, name]) =>
    new Option(label(name, key === 'all' ? 'All countries' : key.replace('-', ' ').replace(/^./, c => c.toUpperCase())), 'categories/' + key)));
  region.value = locationPath.startsWith('countries/') ? locationPath : '';
  genre.value = locationPath.startsWith('categories/') ? locationPath : '';
  region.options[0].disabled = genre.options[0].disabled = true;
  updateNotice();
}

function updateNotice() {
  const problem = globalMode ? failed : homeFailed;
  const loading = globalMode && pending;
  const notice = get('directory-status');
  notice.hidden = !problem && !loading;
  get('directory-retry').hidden = loading || !problem;
  get('directory-retry').textContent = t('retry');
  get('directory-message').textContent = loading ? t('loadingChannels') :
    globalMode ? label('部分全球目录未能加载。', 'Some listings could not load.') :
    label('扩展目录暂不可用，仍可使用本地频道。', 'Extra channels unavailable. Local TV still works.');
}

function syncDirectory() {
  builtIn = [...directory.index.values()];
  rebuildChannelIndex();
  renderChannels();
}

async function loadHome() {
  homeFailed = false;
  updateNotice();
  try {
    directory.add(await readDirectory('countries/cn'));
    syncDirectory();
  } catch { homeFailed = true; }
  updateNotice();
}

async function loadWorld(path) {
  const request = ++latest;
  locationPath = path;
  worldIds = new Set();
  pending = true;
  failed = false;
  renderDirectory();
  renderChannels();
  const metadata = readDirectory('countries_metadata').then(data => {
    if (request !== latest) return;
    countries = data;
    renderDirectory();
  }).catch(() => {
    if (request === latest) { failed = true; updateNotice(); }
  });
  try {
    const code = path.startsWith('countries/') && path.slice(10).toUpperCase();
    if (pinnedRegions.includes(code)) {
      await metadata;
      if (request !== latest || countries?.[code]?.channelCount === 0) return;
    }
    const rows = await readDirectory(path);
    if (request !== latest) return;
    worldIds = directory.add(rows);
  } catch {
    if (request === latest) failed = true;
  } finally {
    if (request === latest) {
      pending = false;
      syncDirectory();
      updateNotice();
    }
  }
}

function changeMode(world, path = locationPath) {
  globalMode = world;
  search.value = '';
  selectFilter('all');
  if (world) loadWorld(path);
  else renderDirectory();
}

async function restoreSaved(ids) {
  const codes = new Set();
  for (const id of ids) {
    const code = /^fm-([a-z]{2})-/.exec(id)?.[1];
    if (code && !directory.index.has(id)) codes.add(code);
  }
  if (!codes.size) return;
  for (const code of codes) {
    try { directory.add(await readDirectory('countries/' + code)); } catch { continue; }
  }
  syncDirectory();
}

function attachDirectory(local) {
  directory = createDirectory(local);
  renderDirectory();
  get('home').onclick = () => changeMode(false);
  get('world').onclick = () => changeMode(true);
  get('global-search').onclick = () => {
    selectFilter('all');
    loadWorld('categories/all');
    search.focus();
  };
  get('directory-retry').onclick = () => globalMode ? loadWorld(locationPath) : loadHome();
  region.onchange = genre.onchange = event => changeMode(true, event.target.value);
  loadHome();
}

function channelSources(channel) {
  return sourcesOf(channel);
}

function preferredSource(channel, sources = channelSources(channel)) {
  return sources.find(source => source.id === sourceChoices.get(channel?.id)) ??
    sources.find(source => source.id === lastGood[channel?.id]) ?? sources[0];
}

function describe(channel, source) {
  if (!channel.country) return source ? bilingual(source.name) : t('officialOnly');
  const count = channelSources(channel).length;
  return [bilingual(channel.source), count ? count + label(' 条线路', count === 1 ? ' feed' : ' feeds') : 'YouTube',
    channel.geo && label('地区限制', 'Geo-restricted')].filter(Boolean).join(' · ');
}
function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const ids = value => Array.isArray(value) ? value.filter(id => typeof id === 'string') : [];
    const sources = Object.entries(saved?.sources ?? {}).filter(([, source]) => typeof source === 'string');
    return { favorites: ids(saved?.favorites), recent: ids(saved?.recent).slice(0, 10), sources };
  } catch {
    return { favorites: [], recent: [], sources: [] };
  }
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ favorites: [...favorites], recent, sources: Object.fromEntries(sourceChoices) }));
  } catch { /* Keep using the in-memory copy when storage is unavailable. */ }
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function setBadge(node, channel) {
  node.textContent = channel.group === 'custom' ? channel.badge : toolText(channel.badge);
  node.dataset.group = channel.country && channel.country !== 'cn' ? 'world' : channel.group;
  if (channel.country) node.style.setProperty('--tv-hue', String((channel.name[0].codePointAt(0) * 37) % 360));
  else node.style.removeProperty('--tv-hue');
}

function favoriteAttributes(button, channel) {
  const active = favorites.has(channel.id);
  const label = t(active ? 'unfavoriteChannel' : 'favoriteChannel', { channel: bilingual(channel.name) });
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', label);
  button.title = label;
  return active;
}

function toggleFavorite(channel) {
  if (favorites.has(channel.id)) favorites.delete(channel.id);
  else favorites.add(channel.id);
  save();
  renderChannels();
  renderSelection();
}

function programmeSource(id, playlistId, tvgId) {
  const guide = playlistGuides.get(playlistId);
  const programmes = playlistId ? guide?.programmes.get(tvgId) : schedules.get(id);
  let empty = guideLoaded ? 'guideUnavailable' : 'guideLoading';
  if (playlistId) {
    if (!tvgId) empty = 'xmlTvMissingId';
    else if (!guide || guide.loading) empty = 'guideLoading';
    else empty = guide.read && !guide.programmes.has(tvgId) ? 'xmlTvChannelUnmatched' : 'guideUnavailable';
  }
  return { programmes: programmes ?? noProgrammes, empty };
}

function renderProgrammes(node, now, timeFormat) {
  const { programmes, empty } = programmeSource(node.dataset.programmes, node.dataset.playlist, node.dataset.tvgId);
  const { current, next } = programSlots(programmes, now);
  const today = beijingDate(now);
  const signature = JSON.stringify([i18n.getLanguage(), today, empty, current, next]);
  if (node.dataset.rendered === signature) return;
  node.dataset.rendered = signature;
  if (!current && !next) {
    node.replaceChildren(makeElement('span', 'tv-programme-empty', t(empty)));
    return;
  }

  const row = (slot, programme) => {
    const item = makeElement('span', 'tv-programme-row', '');
    item.dataset.slot = slot;
    const label = makeElement('span', 'tv-programme-label', t(slot === 'now' ? 'guideNow' : 'guideNext'));
    const title = makeElement('span', 'tv-programme-title', programme?.title ?? t('guideNoProgramme'));
    item.append(label, title);
    if (programme) {
      title.title = programme.title;
      const time = timeFormat.format(programme.start);
      const timeText = beijingDate(programme.start) > today ? t('guideTomorrow', { time }) : time;
      const start = makeElement('time', 'tv-programme-time', timeText);
      start.dateTime = new Date(programme.start).toISOString();
      item.append(start);
    }
    return item;
  };
  node.replaceChildren(row('now', current), row('next', next));
}

function guideClock() {
  return new Intl.DateTimeFormat(i18n.getLocale(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Shanghai' });
}

function updateProgrammes() {
  const now = Date.now();
  const timeFormat = guideClock();
  list.querySelectorAll('[data-programmes]').forEach(node => renderProgrammes(node, now, timeFormat));
  scheduleDialog.update();
}

function loadGuide() {
  if (guideRequest || !builtIn.length) return;
  lastGuideRequest = Date.now();
  guideRequest = refreshLiveTvGuide(entries => {
    for (const [channel, programmes] of Object.entries(entries)) {
      if (programmes.length) schedules.set(channel, programmes);
    }
    updateProgrammes();
  }, lastGuideRequest).finally(() => {
    guideLoaded = true;
    guideRequest = undefined;
    updateProgrammes();
  });
}

function loadPlaylistGuide(playlist, refresh = false) {
  const urls = guideUrls(playlist);
  const ids = [...new Set(playlist.channels.map(channel => channel.tvgId).filter(Boolean))];
  const previous = playlistGuides.get(playlist.id);
  if (!urls.length || !ids.length) {
    previous?.worker?.terminate();
    playlistGuides.delete(playlist.id);
    return;
  }
  const now = Date.now();
  if (!refresh && previous && (previous.loading || now - previous.requestedAt < guideRefreshMs)) return;
  previous?.worker?.terminate();
  const guide = { loading: true, read: false, programmes: (!refresh && previous?.programmes) || new Map(), requestedAt: now };
  playlistGuides.set(playlist.id, guide);

  function finish(result) {
    guide.worker?.terminate();
    guide.worker = undefined;
    if (playlistGuides.get(playlist.id) !== guide) return;
    guide.loading = false;
    guide.read = Boolean(result?.read);
    if (guide.read) guide.programmes = result.programmes;
    updateProgrammes();
    updatePlaylistGuideStatus();
  }

  try {
    const worker = new Worker(toolWorkerURL(new URL('./live-tv-xmltv.mjs', import.meta.url)), { type: 'module' });
    guide.worker = worker;
    worker.onmessage = event => finish(event.data);
    worker.onerror = event => { event.preventDefault(); finish(); };
    worker.postMessage({ urls, ids, now, language: i18n.getLanguage() });
    updateProgrammes();
    updatePlaylistGuideStatus();
  } catch {
    finish();
  }
}

function renderChannels() {
  const focusKey = list.contains(document.activeElement) ? document.activeElement.dataset.focusKey : undefined;
  const words = search.value.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const savedView = filter === 'recent' || filter === 'favorites';
  const visible = channels.filter(channel => {
    if (!savedView && filter !== 'custom') {
      if (globalMode ? !worldIds.has(channel.id) : channel.country && channel.country !== 'cn') return false;
    }
    if (filter === 'favorites' && !favorites.has(channel.id)) return false;
    if (filter === 'recent' && !recent.includes(channel.id)) return false;
    if (filter === 'open' && !channel.openCatalogue) return false;
    if (['national', 'regional', 'custom'].includes(filter) && filter !== channel.group) return false;
    if (!words.length) return true;
    const labels = [channel.id, channel.country, channel.badge, ...channel.name, ...channel.source, t(channel.group)].join(' ').normalize('NFKC').toLowerCase();
    return words.every(word => labels.includes(word));
  });
  if (filter === 'recent') visible.sort((first, second) => recent.indexOf(first.id) - recent.indexOf(second.id));

  const now = Date.now();
  const timeFormat = guideClock();
  const rows = visible.slice(0, channelLimit).map(channel => {
    const row = makeElement('li', 'tv-channel-row', '');
    const current = channel === selected;
    row.toggleAttribute('data-active', current);

    const select = makeElement('button', 'tv-channel-button', '');
    select.type = 'button';
    select.dataset.focusKey = channel.id;
    if (current) select.setAttribute('aria-current', 'true');
    const badge = makeElement('span', 'tv-monogram', '');
    setBadge(badge, channel);
    badge.setAttribute('aria-hidden', 'true');
    const copy = makeElement('span', 'tv-channel-copy', '');
    const source = preferredSource(channel);
    copy.append(makeElement('strong', '', bilingual(channel.name)), makeElement('small', '', describe(channel, source)));
    const hasGuide = channel.guideConfigured ?? (channel.group !== 'custom');
    if (hasGuide) {
      const programmes = makeElement('span', 'tv-programmes', '');
      programmes.dataset.programmes = channel.id;
      if (channel.playlistId) {
        programmes.dataset.playlist = channel.playlistId;
        programmes.dataset.tvgId = channel.tvgId || '';
      }
      renderProgrammes(programmes, now, timeFormat);
      copy.append(programmes);
    }
    select.append(badge, copy);
    select.addEventListener('click', event => {
      chooseChannel(channel);
      if (event.detail && matchMedia('(max-width: 875px)').matches && stage.getBoundingClientRect().bottom < 110) stage.scrollIntoView({ block: 'start' });
    });

    const favorite = makeElement('button', 'tv-row-favorite', '');
    favorite.type = 'button';
    favorite.dataset.focusKey = `favorite-${channel.id}`;
    favorite.textContent = favoriteAttributes(favorite, channel) ? '★' : '☆';
    favorite.addEventListener('click', () => toggleFavorite(channel));
    const actions = makeElement('div', 'tv-row-actions', '');
    actions.append(favorite);
    if (hasGuide) {
      const guide = makeElement('button', 'tv-row-guide', t('scheduleButton'));
      guide.type = 'button';
      guide.dataset.focusKey = `guide-${channel.id}`;
      guide.setAttribute('aria-haspopup', 'dialog');
      guide.setAttribute('aria-controls', 'tv-schedule');
      guide.setAttribute('aria-label', t('scheduleChannel', { channel: bilingual(channel.name) }));
      guide.addEventListener('click', () => scheduleDialog.open(channel.id, guide));
      actions.append(guide);
    }
    row.append(select, actions);
    return row;
  });
  const empty = get('empty');
  const checked = get('open-checked');
  checked.hidden = filter !== 'open' || !openCheckedAt;
  if (!checked.hidden) {
    const clock = new Intl.DateTimeFormat(i18n.getLocale(), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Shanghai' });
    checked.textContent = t('openChecked', { time: clock.format(openCheckedAt) });
  }
  get('count').textContent = channels.length ? t('channelCount', { count: visible.length }) : '';
  empty.hidden = (globalMode && (pending || failed) && !savedView) || rows.length > 0 || (!channels.length && !['custom', 'open'].includes(filter));
  const emptyMessages = { favorites: 'noFavorites', recent: 'noRecent', custom: 'noCustomChannels', open: 'noOpenChannels' };
  empty.textContent = t((!words.length && emptyMessages[filter]) || 'noMatches');
  if (globalMode && !savedView && !worldIds.size && locationPath.startsWith('countries/')) {
    empty.textContent = label('该地区暂无可用频道', 'No channels available in this region yet');
  }
  get('more').hidden = rows.length >= visible.length;
  list.replaceChildren(...rows);
  if (focusKey) {
    const target = [...list.querySelectorAll('button')].find(button => button.dataset.focusKey === focusKey);
    (target ?? filters.find(button => button.dataset.tvFilter === filter))?.focus({ preventScroll: true });
  }
  scheduleDialog.update();
}

function renderSelection() {
  const badge = get('current-badge');
  const title = get('channel-name');
  const source = get('channel-source');
  if (!selected) {
    title.textContent = t('player');
    badge.hidden = true;
    source.hidden = true;
    get('player-actions').hidden = true;
    return;
  }
  const { official } = selected;
  const sources = channelSources(selected);
  const activeSource = session?.source ?? preferredSource(selected, sources);
  const auto = sources.filter(entry => !entry.external).length > 1;
  const manual = sources.some(entry => entry.id === sourceChoices.get(selected.id));
  get('source-control').hidden = sources.length < 2;
  sourceSelect.replaceChildren(...sources.map(entry => new Option(bilingual(entry.name), entry.id)));
  if (auto) sourceSelect.prepend(new Option(label('自动', 'Auto'), ''));
  sourceSelect.value = auto && !manual ? '' : activeSource?.id ?? '';
  title.removeAttribute('data-i18n');
  title.textContent = bilingual(selected.name);
  source.textContent = activeSource ? bilingual(activeSource.name) : t('officialOnly');
  if (selected.country) source.textContent = describe(selected, activeSource) + (auto ? ' · ' + bilingual(activeSource.name) : '');
  source.hidden = sources.length > 1 && !auto;
  badge.hidden = false;
  setBadge(badge, selected);
  for (const link of [get('official'), get('stage-link')]) {
    if (official) link.href = official;
    else link.removeAttribute('href');
  }
  get('player-actions').hidden = false;
  const favorite = get('current-favorite');
  const active = favoriteAttributes(favorite, selected);
  favorite.firstElementChild.textContent = active ? '★' : '☆';
  get('favorite-label').textContent = t(active ? 'favorited' : 'favorite');
  session?.video?.setAttribute('aria-label', bilingual(selected.name));
}

function setState(next) {
  state = next;
  stage.dataset.state = next;
  get('on-air').hidden = !['playing','buffering'].includes(next) || selected?.group === 'custom';
  get('on-air').textContent = next === 'buffering' ? label('缓冲中', 'Buffering') : 'LIVE';
  const copy = {
    loading: 'loadingChannels', catalogError: 'catalogError', connecting: 'connecting', playing: 'playing',
    buffering: 'buffering', official: 'officialMessage', failed: playbackErrorKey(), unsupported: 'unsupported',
  }[next];
  let text = copy ? t(copy, { channel: selected && bilingual(selected.name) }) : '';
  if (next === 'connecting' && session?.attempt > 0) text = label('正在恢复播放', 'Reconnecting') + ' · ' + bilingual(session.source.name);
  if (next === 'failed' && selected?.country) text = label('当前网络无法播放此频道，请重试或选择其他频道。', 'Stream unavailable. Retry or choose another channel.');
  const detail = get('stage-detail');
  detail.removeAttribute('data-i18n');
  detail.textContent = text;
  detail.hidden = !text;
  get('status').textContent = text;
  get('stage-message').hidden = ['playing', 'buffering', 'ended', 'embed'].includes(next);
  const hasOfficial = Boolean(selected?.official);
  const showOfficialInStage = hasOfficial && ['official', 'failed', 'unsupported'].includes(next);
  get('stage-link').hidden = !showOfficialInStage;
  get('official').hidden = !hasOfficial || showOfficialInStage;
  playButton.hidden = !['ready', 'failed', 'tap'].includes(next);
  get('play-label').textContent = t(next === 'failed' ? 'retry' : 'watch');
}

function playbackErrorKey() {
  if (channelSources(selected).length > 1) return 'sourcePlaybackError';
  return selected?.official ? 'playbackError' : 'customPlaybackError';
}

function stop() {
  if (!session) return;
  if (session.frame) {
    session.frame.remove();
    session = undefined;
    return;
  }
  const { video, hls, timeout, listeners } = session;
  session = undefined;
  clearTimeout(timeout);
  listeners.abort();
  hls?.destroy();
  video.pause();
  video.removeAttribute('src');
  video.load();
  videoSlot.replaceChildren();
}

function rememberChannel(channel) {
  recent = [channel.id, ...recent.filter(id => id !== channel.id)].slice(0, 10);
  save();
  if (filter === 'recent') renderChannels();
}

function playSelected() {
  if (selected.embed) {
    stop();
    const frame = document.createElement('iframe');
    frame.title = bilingual(selected.name);
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = selected.embed + '?autoplay=1&playsinline=1';
    session = { frame };
    videoSlot.replaceChildren(frame);
    setState('embed');
    rememberChannel(selected);
    return;
  }
  const first = preferredSource(selected);
  const automatic = !channelSources(selected).some(entry => entry.id === sourceChoices.get(selected.id));
  const alternatives = automatic ? channelSources(selected).filter(entry => !entry.external && entry !== first) : [];
  const queue = [first, ...alternatives];
  if (first && !first.external && selected.group !== 'custom') queue.push(first);
  playFeed(queue, 0);
}

function playFeed(queue, attempt) {
  const previous = session?.video;
  stop();
  const channel = selected;
  const source = queue[attempt];
  if (!source || source.external) {
    setState('official');
    return;
  }
  const video = document.createElement('video');
  const Hls = window.Hls;
  const native = source.media === 'file' || video.canPlayType('application/vnd.apple.mpegurl');
  if (!native && !Hls?.isSupported()) {
    setState('unsupported');
    return;
  }
  if (previous) {
    video.muted = previous.muted;
    video.volume = previous.volume;
  }
  video.controls = true;
  video.playsInline = true;
  video.setAttribute('aria-label', bilingual(channel.name));
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const current = { video, listeners, source, attempt, hasPlayed: false };
  const moveFocus = document.activeElement === playButton;
  const fail = () => {
    if (session !== current) return;
    if (attempt + 1 < queue.length) {
      playFeed(queue, attempt + 1);
      return;
    }
    stop();
    setState('failed');
  };
  const armTimeout = milliseconds => {
    clearTimeout(current.timeout);
    current.timeout = setTimeout(fail, milliseconds);
  };
  session = current;
  renderSelection();
  videoSlot.replaceChildren(video);
  setState('connecting');
  armTimeout(queue.length > 2 ? 8000 : 15000);
  video.addEventListener('error', fail, options);
  video.addEventListener('ended', () => {
    if (channel.group === 'custom') {
      clearTimeout(current.timeout);
      setState('ended');
    } else fail();
  }, options);
  video.addEventListener('playing', () => {
    clearTimeout(current.timeout);
    setState('playing');
    if (current.hasPlayed) return;
    current.hasPlayed = true;
    if (queue.length > 2) {
      lastGood[channel.id] = source.id;
      try { localStorage.setItem(storageKey + '-feeds', JSON.stringify(lastGood)); } catch {}
    }
    if (moveFocus && document.activeElement === document.body) video.focus({ preventScroll: true });
    rememberChannel(channel);
  }, options);
  video.addEventListener('waiting', () => {
    if (!current.hasPlayed || video.paused) return;
    if (state === 'buffering') return;
    setState('buffering');
    armTimeout(queue.length > 2 ? 8000 : 15000);
  }, options);
  video.addEventListener('pause', () => {
    if (current.hasPlayed) {
      clearTimeout(current.timeout);
      if (state === 'buffering') setState('playing');
    }
  }, options);
  if (native) {
    video.src = source.url;
  } else {
    const hls = new Hls({ lowLatencyMode: false });
    current.hls = hls;
    hls.on(Hls.Events.ERROR, (_event, error) => { if (error.fatal) fail(); });
    hls.attachMedia(video);
    hls.loadSource(source.url);
  }
  video.play().catch(error => {
    if (session !== current || error.name !== 'NotAllowedError') return;
    stop();
    setState('tap');
  });
}

function chooseChannel(channel, play = true) {
  if (selected === channel && session && state !== 'tap') {
    session.video?.play().catch(() => {});
    return;
  }
  stop();
  selected = channel;
  renderSelection();
  renderChannels();
  const source = preferredSource(channel);
  if (play) playSelected();
  else setState(selected.embed || (source && !source.external) ? 'ready' : 'official');
}

function selectFilter(next) {
  if (next === 'custom' && globalMode) { globalMode = false; renderDirectory(); }
  filter = next;
  if (directory && (filter === 'favorites' || filter === 'recent')) restoreSaved(filter === 'favorites' ? favorites : recent);
  channelLimit = pageSize;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tvFilter === filter)));
  renderChannels();
  list.scrollTop = 0;
}

function rebuildChannelIndex() {
  playlists.sort((first, second) => second.importedAt - first.importedAt);
  channels = builtIn.concat(playlists.flatMap(playlist => playlist.channels.map(channel => ({
    id: channel.id,
    name: [channel.name, channel.name],
    group: 'custom',
    badge: Array.from(channel.name).slice(0, 2).join(''),
    source: Array(2).fill(channel.group ? `${playlist.name} · ${channel.group}` : playlist.name),
    stream: channel.stream,
    media: channel.media,
    playlistId: playlist.id,
    tvgId: channel.tvgId,
    guideConfigured: guideUrls(playlist).length > 0,
  }))));
  const refreshed = selected && channels.find(channel => channel.id === selected.id);
  if (refreshed) {
    selected = refreshed;
    renderSelection();
  } else if (selected) {
    if (channels.length) chooseChannel(channels[0], false);
    else {
      stop();
      selected = undefined;
      renderSelection();
      setState('catalogError');
    }
  }
}

function renderPlaylistStatus() {
  const node = get('playlist-status');
  if (!playlistStatus) return;
  const { key, values, error } = playlistStatus;
  const text = [t(key, values)];
  if (values?.skipped) text.push(t('playlistSkipped', { count: values.skipped }));
  if (values?.transient) text.push(t('playlistSession'));
  node.textContent = text.join(' ');
  node.hidden = false;
  node.toggleAttribute('data-error', error);
}

function showPlaylistStatus(key, values, error = false) {
  playlistStatus = { key, values, error };
  renderPlaylistStatus();
}

function setPlaylistBusy(busy) {
  playlistBusy = busy;
  playlistControls.disabled = busy;
  playlistItems.querySelectorAll('button, input').forEach(control => { control.disabled = busy; });
}

function updatePlaylistGuideStatus() {
  playlistItems.querySelectorAll('[data-xmltv-status]').forEach(node => {
    const playlist = playlists.find(item => item.id === node.dataset.xmltvStatus);
    if (!playlist) return;
    const guide = playlistGuides.get(playlist.id);
    const configured = Boolean(guideUrls(playlist).length);
    const hasIds = playlist.channels.some(channel => channel.tvgId);
    const matched = guide?.read ? playlist.channels.filter(channel => guide.programmes.has(channel.tvgId)).length : 0;
    const key = !hasIds ? 'xmlTvNoIds' : !configured ? '' : !guide || guide.loading ? 'guideLoading'
      : !guide.read ? 'xmlTvUnavailable' : matched ? 'xmlTvMatched' : 'xmlTvUnmatched';
    node.hidden = !key;
    if (key) node.textContent = t(key, { count: matched });
  });
}

function makeGuideSettings(playlist, open) {
  const details = document.createElement('details');
  details.className = 'tv-xmltv-settings';
  details.dataset.xmltv = playlist.id;
  details.open = open;
  const title = makeElement('summary', '', t('xmlTvSettings'));
  const form = document.createElement('form');
  form.noValidate = true;
  const controls = makeElement('div', 'tv-import-link', '');
  const field = document.createElement('input');
  field.type = 'text';
  field.inputMode = 'url';
  field.autocomplete = 'off';
  field.spellcheck = false;
  field.disabled = playlistBusy;
  field.id = `tv-xmltv-${playlist.id}`;
  field.placeholder = 'https://…/guide.xml';
  field.value = (playlist.manualGuideUrls ?? []).join(', ');
  field.setAttribute('aria-label', t('xmlTvAddress'));
  const saveButton = makeElement('button', '', t('xmlTvSave'));
  saveButton.type = 'submit';
  saveButton.disabled = playlistBusy;
  controls.append(field, saveButton);
  const count = playlist.guideUrls?.length ?? 0;
  const hint = makeElement('p', 'tv-import-hint', count ? t('xmlTvAuto', { count }) : t('xmlTvManual'));
  hint.id = `${field.id}-hint`;
  field.setAttribute('aria-describedby', hint.id);
  const status = makeElement('p', 'tv-import-hint', '');
  status.dataset.xmltvStatus = playlist.id;
  status.setAttribute('role', 'status');
  form.append(controls, hint, status);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    await saveGuideSettings(playlist, field.value);
    document.getElementById(field.id)?.focus();
  });
  details.append(title, form);
  return details;
}

function renderPlaylists() {
  const open = new Set([...playlistItems.querySelectorAll('details[open]')].map(node => node.dataset.xmltv));
  const rows = playlists.map(playlist => {
    const row = document.createElement('li');
    const title = makeElement('span', '', playlist.name);
    title.title = playlist.name;
    const info = document.createElement('div');
    info.append(title, makeElement('small', '', t('channelCount', { count: playlist.channels.length })));
    const remove = makeElement('button', '', t('playlistRemove'));
    remove.type = 'button';
    remove.disabled = playlistBusy;
    remove.setAttribute('aria-label', t('playlistRemoveNamed', { name: playlist.name }));
    remove.addEventListener('click', async () => {
      await deletePlaylist(playlist);
      playlistUrl.focus();
    });
    row.append(info, remove, makeGuideSettings(playlist, open.has(playlist.id)));
    return row;
  });
  playlistItems.replaceChildren(...rows);
  get('playlist-manager').hidden = !rows.length;
  updatePlaylistGuideStatus();
}

const importErrors = new Set(['playlistInvalidLink', 'playlistFetchFailed', 'playlistNoChannels', 'playlistHlsFile']);

async function addPlaylist(load) {
  if (playlistBusy) return false;
  setPlaylistBusy(true);
  showPlaylistStatus('playlistLoading');
  try {
    const { playlist: imported, skipped } = await load();
    let playlist = imported;
    const previous = playlists.find(item => item.id === playlist.id);
    playlist.manualGuideUrls = previous?.manualGuideUrls ?? [];
    try {
      playlist = await saveM3uPlaylist(playlist);
      transientPlaylists.delete(playlist.id);
    } catch {
      if (previous && !transientPlaylists.has(playlist.id)) {
        showPlaylistStatus('playlistSaveFailed', undefined, true);
        return false;
      }
      transientPlaylists.add(playlist.id);
    }
    playlists = playlists.filter(item => item.id !== playlist.id).concat(playlist);
    rebuildChannelIndex();
    loadPlaylistGuide(playlist, true);
    renderPlaylists();
    search.value = '';
    selectFilter('custom');
    if (!selected) chooseChannel(channels[0], false);
    showPlaylistStatus('playlistImported', { count: playlist.channels.length, skipped, transient: transientPlaylists.has(playlist.id) });
    return true;
  } catch (error) {
    showPlaylistStatus(importErrors.has(error?.message) ? error.message : 'playlistReadFailed', undefined, true);
    return false;
  } finally {
    setPlaylistBusy(false);
  }
}

async function deletePlaylist(playlist) {
  if (playlistBusy) return;
  setPlaylistBusy(true);
  try {
    if (!transientPlaylists.has(playlist.id)) await removeM3uPlaylist(playlist.id);
    transientPlaylists.delete(playlist.id);
    playlistGuides.get(playlist.id)?.worker?.terminate();
    playlistGuides.delete(playlist.id);
    playlists = playlists.filter(item => item.id !== playlist.id);
    const removed = new Set(playlist.channels.map(channel => channel.id));
    await reminders.forgetChannels(removed);
    for (const id of removed) favorites.delete(id);
    recent = recent.filter(id => !removed.has(id));
    save();
    rebuildChannelIndex();
    renderChannels();
    renderPlaylists();
    showPlaylistStatus('playlistRemoved', { name: playlist.name });
  } catch {
    showPlaylistStatus('playlistRemoveFailed', undefined, true);
  } finally {
    setPlaylistBusy(false);
  }
}

async function saveGuideSettings(playlist, value) {
  if (playlistBusy) return;
  const { addresses, skipped } = xmlTvAddresses(value);
  if (skipped || (value.trim() && !addresses.length)) {
    showPlaylistStatus('xmlTvInvalid', undefined, true);
    return;
  }
  setPlaylistBusy(true);
  try {
    const updated = transientPlaylists.has(playlist.id) ? { ...playlist, manualGuideUrls: addresses } : await setM3uGuideUrls(playlist.id, addresses);
    playlists = playlists.map(item => item.id === updated.id ? updated : item);
    rebuildChannelIndex();
    loadPlaylistGuide(updated, true);
    renderChannels();
    renderPlaylists();
    showPlaylistStatus('xmlTvSaved');
  } catch {
    showPlaylistStatus('xmlTvSaveFailed', undefined, true);
  } finally {
    setPlaylistBusy(false);
  }
}

get('playlist-form').addEventListener('submit', async event => {
  event.preventDefault();
  const imported = await addPlaylist(() => importM3uLink(playlistUrl.value.trim()));
  if (imported) {
    playlistUrl.value = '';
    filters.find(button => button.dataset.tvFilter === 'custom').focus();
  } else playlistUrl.focus();
});

playlistFile.addEventListener('change', async () => {
  const file = playlistFile.files[0];
  if (!file) return;
  const imported = await addPlaylist(() => importM3uFile(file));
  playlistFile.value = '';
  if (imported) filters.find(button => button.dataset.tvFilter === 'custom').focus();
  else playlistFile.focus();
});

publicImport.addEventListener('click', async () => {
  if (publicPlaylist && await addPlaylist(() => importM3uLink(publicPlaylist))) {
    filters.find(button => button.dataset.tvFilter === 'custom').focus();
  }
});

playButton.addEventListener('click', playSelected);
sourceSelect.addEventListener('change', () => {
  const sources = channelSources(selected);
  if (!sourceSelect.value) sourceChoices.delete(selected.id);
  else if (sources.some(source => source.id === sourceSelect.value)) sourceChoices.set(selected.id, sourceSelect.value);
  else return;
  stop();
  renderSelection();
  save();
  renderChannels();
  playSelected();
});
get('current-favorite').addEventListener('click', () => toggleFavorite(selected));
search.addEventListener('input', () => selectFilter(filter));
filters.forEach(button => button.addEventListener('click', () => selectFilter(button.dataset.tvFilter)));
for (const notice of reminderNotices) {
  notice.querySelector('[data-tv-reminder-dismiss]').addEventListener('click', () => {
    notice.closest('dialog')?.querySelector('.tv-schedule-content').focus();
    reminders.dismiss();
  });
}
reminders.start();
get('more').addEventListener('click', () => {
  const index = channelLimit;
  channelLimit += pageSize;
  renderChannels();
  list.querySelectorAll('.tv-channel-button')[index]?.focus();
});
i18n.onChange(() => {
  renderDirectory();
  renderSelection();
  renderChannels();
  renderPlaylists();
  renderPlaylistStatus();
  playlists.forEach(playlist => loadPlaylistGuide(playlist, true));
  reminders.refresh();
  setState(state);
});
window.addEventListener('pagehide', () => {
  stop();
  const source = preferredSource(selected);
  if (selected) setState(selected.embed || (source && !source.external) ? 'ready' : 'official');
});
function followGuideClock() {
  if (document.hidden) return;
  updateProgrammes();
  if (Date.now() - lastGuideRequest >= guideRefreshMs) loadGuide();
  playlists.forEach(playlist => loadPlaylistGuide(playlist));
}
setInterval(followGuideClock, 15_000);
document.addEventListener('visibilitychange', followGuideClock);

async function loadBuiltIn() {
  const response = await fetch(new URL('../data/live-tv-channels.json?v=20261201lanzhou', import.meta.url));
  if (!response.ok) throw new Error('Channel list request failed');
  const catalog = await response.json();
  if (!Array.isArray(catalog)) throw new Error('Invalid channel list');
  return catalog;
}

async function loadOpenCatalogue() {
  const read = async filename => {
    const response = await fetch(new URL(`../data/${filename}`, import.meta.url), { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Public channel list request failed');
    return response.json();
  };
  const [approved, report] = await Promise.all([read('live-tv-open-catalog.json'), read('live-tv-open-status.json').catch(() => undefined)]);
  const results = Array.isArray(report?.streams) ? report.streams : [];
  const passing = new Map(results.filter(item => item.status === 'passed').map(item => [item.id, item.stream]));
  const entries = approved.channels.filter(channel => passing.get(channel.id) === channel.stream)
    .map(channel => ({ ...channel, group: 'regional', openCatalogue: true, guideConfigured: Boolean(channel.guideConfigured) }));
  return { entries, checkedAt: Date.parse(report?.checkedAt), playlist: playlistAddress(approved.playlist)?.href };
}

const [catalog, custom, open] = await Promise.allSettled([loadBuiltIn(), savedM3uPlaylists(), loadOpenCatalogue()]);
builtIn = catalog.status === 'fulfilled' ? catalog.value : [];
if (open.status === 'fulfilled') {
  builtIn.push(...open.value.entries);
  openCheckedAt = open.value.checkedAt;
  publicPlaylist = open.value.playlist;
  publicImport.hidden = !publicPlaylist;
}
attachDirectory(builtIn);
playlists = custom.status === 'fulfilled' ? custom.value : [];
rebuildChannelIndex();
renderPlaylists();
playlists.forEach(playlist => loadPlaylistGuide(playlist));
playlistControls.disabled = false;
const first = channels.find(channel => channel.id === recent[0] && preferredSource(channel)) ??
  channels.find(channel => preferredSource(channel)) ?? channels[0];
if (first) {
  chooseChannel(first, false);
  loadGuide();
} else setState('catalogError');
