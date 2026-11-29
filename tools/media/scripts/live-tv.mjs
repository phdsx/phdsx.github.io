import { beijingDate, programSlots, refreshLiveTvGuide } from './live-tv-guide.mjs';

const get = id => document.getElementById(`tv-${id}`);
const i18n = window.PHDSXI18n;
const t = (key, variables) => i18n.t(`liveTV.${key}`, undefined, variables);
const storageKey = 'phdsx-live-tv';
const saved = readSaved();
const favorites = new Set(saved.favorites);
let recent = saved.recent;
let channels = [];
let selected;
let session;
let filter = 'all';
let state = 'loading';
const schedules = new Map();
const guideRefreshMs = 15 * 60_000;
let guideLoaded = false;
let guideRequest;
let lastGuideRequest = 0;

const stage = get('stage');
const videoSlot = get('video-slot');
const playButton = get('play');
const search = get('search');
const list = get('channel-list');
const filters = [...document.querySelectorAll('[data-tv-filter]')];
const bilingual = value => value[i18n.getLanguage() === 'en' ? 1 : 0];

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const ids = value => Array.isArray(value) ? value.filter(id => typeof id === 'string') : [];
    return { favorites: ids(saved?.favorites), recent: ids(saved?.recent).slice(0, 10) };
  } catch {
    return { favorites: [], recent: [] };
  }
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ favorites: [...favorites], recent }));
  } catch { /* Keep using the in-memory copy when storage is unavailable. */ }
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function setBadge(node, channel) {
  node.textContent = channel.badge;
  node.dataset.group = channel.group;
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

function renderProgrammes(node, now, timeFormat) {
  const { current, next } = programSlots(schedules.get(node.dataset.programmes) ?? [], now);
  const today = beijingDate(now);
  const signature = JSON.stringify([i18n.getLanguage(), today, guideLoaded, current, next]);
  if (node.dataset.rendered === signature) return;
  node.dataset.rendered = signature;
  if (!current && !next) {
    node.replaceChildren(makeElement('span', 'tv-programme-empty', t(guideLoaded ? 'guideUnavailable' : 'guideLoading')));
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
}

function loadGuide() {
  if (guideRequest || !channels.length) return;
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

function renderChannels() {
  const focusKey = list.contains(document.activeElement) ? document.activeElement.dataset.focusKey : undefined;
  const words = search.value.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visible = channels.filter(channel => {
    if (filter === 'favorites' && !favorites.has(channel.id)) return false;
    if (filter === 'recent' && !recent.includes(channel.id)) return false;
    if ((filter === 'national' || filter === 'regional') && filter !== channel.group) return false;
    const labels = [channel.id, channel.badge, ...channel.name, ...channel.source, t(channel.group)].join(' ').normalize('NFKC').toLowerCase();
    return words.every(word => labels.includes(word));
  });
  if (filter === 'recent') visible.sort((first, second) => recent.indexOf(first.id) - recent.indexOf(second.id));

  const now = Date.now();
  const timeFormat = guideClock();
  const rows = visible.map(channel => {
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
    copy.append(makeElement('strong', '', bilingual(channel.name)), makeElement('small', '', channel.stream ? bilingual(channel.source) : t('officialOnly')));
    const programmes = makeElement('span', 'tv-programmes', '');
    programmes.dataset.programmes = channel.id;
    renderProgrammes(programmes, now, timeFormat);
    copy.append(programmes);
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
    row.append(select, favorite);
    return row;
  });
  const empty = get('empty');
  get('count').textContent = channels.length ? t('channelCount', { count: visible.length }) : '';
  empty.hidden = rows.length > 0 || !channels.length;
  empty.textContent = t(!words.length && filter === 'favorites' ? 'noFavorites' : !words.length && filter === 'recent' ? 'noRecent' : 'noMatches');
  list.replaceChildren(...rows);
  if (focusKey) {
    const target = [...list.querySelectorAll('button')].find(button => button.dataset.focusKey === focusKey);
    (target ?? filters.find(button => button.dataset.tvFilter === filter))?.focus({ preventScroll: true });
  }
}

function renderSelection() {
  if (!selected) return;
  const { official, stream } = selected;
  const badge = get('current-badge');
  const title = get('channel-name');
  title.removeAttribute('data-i18n');
  title.textContent = bilingual(selected.name);
  const source = get('channel-source');
  source.textContent = stream ? bilingual(selected.source) : t('officialOnly');
  source.hidden = false;
  badge.hidden = false;
  setBadge(badge, selected);
  get('official').href = official;
  get('stage-link').href = official;
  get('player-actions').hidden = false;
  const favorite = get('current-favorite');
  const active = favoriteAttributes(favorite, selected);
  favorite.firstElementChild.textContent = active ? '★' : '☆';
  get('favorite-label').textContent = t(active ? 'favorited' : 'favorite');
  session?.video.setAttribute('aria-label', bilingual(selected.name));
}

function setState(next) {
  state = next;
  stage.dataset.state = next;
  const copy = {
    loading: 'loadingChannels', catalogError: 'catalogError', connecting: 'connecting', playing: 'playing',
    buffering: 'buffering', official: 'officialMessage', failed: 'playbackError', unsupported: 'unsupported',
  }[next];
  const text = copy ? t(copy, { channel: selected && bilingual(selected.name) }) : '';
  const detail = get('stage-detail');
  detail.removeAttribute('data-i18n');
  detail.textContent = text;
  detail.hidden = !text;
  get('status').textContent = text;
  get('stage-message').hidden = next === 'playing' || next === 'buffering';
  const showOfficialInStage = ['official', 'failed', 'unsupported'].includes(next);
  get('stage-link').hidden = !showOfficialInStage;
  get('official').hidden = showOfficialInStage;
  playButton.hidden = !['ready', 'failed', 'tap'].includes(next);
  get('play-label').textContent = t(next === 'failed' ? 'retry' : 'watch');
}

function stop() {
  if (!session) return;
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

function playSelected() {
  stop();
  const channel = selected;
  const video = document.createElement('video');
  const Hls = window.Hls;
  const native = video.canPlayType('application/vnd.apple.mpegurl');
  if (!native && !Hls?.isSupported()) {
    setState('unsupported');
    return;
  }
  video.controls = true;
  video.playsInline = true;
  video.setAttribute('aria-label', bilingual(channel.name));
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const current = { video, listeners, hasPlayed: false };
  const moveFocus = document.activeElement === playButton;
  const fail = () => {
    if (session !== current) return;
    stop();
    setState('failed');
  };
  const armTimeout = milliseconds => {
    clearTimeout(current.timeout);
    current.timeout = setTimeout(fail, milliseconds);
  };
  session = current;
  videoSlot.replaceChildren(video);
  setState('connecting');
  armTimeout(18000);
  video.addEventListener('error', fail, options);
  video.addEventListener('ended', fail, options);
  video.addEventListener('playing', () => {
    clearTimeout(current.timeout);
    setState('playing');
    if (current.hasPlayed) return;
    current.hasPlayed = true;
    if (moveFocus && document.activeElement === document.body) video.focus({ preventScroll: true });
    recent = [channel.id, ...recent.filter(id => id !== channel.id)].slice(0, 10);
    save();
    if (filter === 'recent') renderChannels();
  }, options);
  video.addEventListener('waiting', () => {
    if (!current.hasPlayed || video.paused) return;
    setState('buffering');
    armTimeout(15000);
  }, options);
  video.addEventListener('pause', () => {
    if (current.hasPlayed) {
      clearTimeout(current.timeout);
      if (state === 'buffering') setState('playing');
    }
  }, options);
  if (native) {
    video.src = channel.stream;
  } else {
    const hls = new Hls({ lowLatencyMode: false });
    current.hls = hls;
    hls.on(Hls.Events.ERROR, (_event, error) => { if (error.fatal) fail(); });
    hls.attachMedia(video);
    hls.loadSource(channel.stream);
  }
  video.play().catch(error => {
    if (session !== current || error.name !== 'NotAllowedError') return;
    stop();
    setState('tap');
  });
}

function chooseChannel(channel, play = true) {
  if (selected === channel && session && state !== 'tap') {
    session.video.play().catch(() => {});
    return;
  }
  stop();
  selected = channel;
  renderSelection();
  renderChannels();
  if (channel.stream && play) playSelected();
  else setState(channel.stream ? 'ready' : 'official');
}

playButton.addEventListener('click', playSelected);
get('current-favorite').addEventListener('click', () => toggleFavorite(selected));
search.addEventListener('input', renderChannels);
filters.forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.tvFilter;
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  renderChannels();
}));
i18n.onChange(() => {
  renderSelection();
  renderChannels();
  setState(state);
});
window.addEventListener('pagehide', () => {
  stop();
  if (selected) setState(selected.stream ? 'ready' : 'official');
});
function followGuideClock() {
  if (document.hidden) return;
  updateProgrammes();
  if (Date.now() - lastGuideRequest >= guideRefreshMs) loadGuide();
}
setInterval(followGuideClock, 15_000);
document.addEventListener('visibilitychange', followGuideClock);

try {
  const response = await fetch(new URL('../data/live-tv-channels.json', import.meta.url));
  if (!response.ok) throw new Error('Channel list request failed');
  channels = await response.json();
  const first = channels.find(channel => channel.stream && channel.id === recent[0]) ?? channels.find(channel => channel.stream) ?? channels[0];
  if (!first) throw new Error('Channel list is empty');
  chooseChannel(first, false);
  loadGuide();
} catch {
  setState('catalogError');
}
