import { beijingDate, programmesForDay, programSlots } from './live-tv-guide.mjs?v=20261129schedule';

const dayMs = 86_400_000;
const timeZone = 'Asia/Shanghai';

export function createScheduleDialog(dialog, readChannel, t, locale) {
  const title = dialog.querySelector('#tv-schedule-title');
  const list = dialog.querySelector('#tv-schedule-list');
  const empty = dialog.querySelector('#tv-schedule-empty');
  const content = list.parentElement;
  const buttons = [...dialog.querySelectorAll('[data-schedule-day]')];
  let channelId;
  let day = 0;
  let rendered;
  let locateCurrent;
  let trigger;

  function update() {
    if (!dialog.open) return;
    const channel = readChannel(channelId);
    if (!channel) { dialog.close(); return; }
    const now = Date.now();
    const target = now + day * dayMs;
    const date = beijingDate(target);
    const current = day === 0 ? programSlots(channel.programmes, now).current : undefined;
    const language = locale();
    const signature = [channel.name, date, day, language, channel.programmes, channel.empty, current?.start];
    if (rendered && signature.every((value, index) => value === rendered[index])) return;
    rendered = signature;

    title.textContent = t('scheduleChannel', { channel: channel.name });
    const calendar = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', timeZone });
    for (const button of buttons) {
      const offset = Number(button.dataset.scheduleDay);
      button.textContent = t(offset ? 'scheduleTomorrow' : 'scheduleToday', { date: calendar.format(now + offset * dayMs) });
      button.setAttribute('aria-pressed', String(day === offset));
    }

    const clock = new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone });
    const programmes = programmesForDay(channel.programmes, target);
    const scroll = content.scrollTop;
    let live;
    const rows = programmes.map(programme => {
      const item = document.createElement('li');
      item.className = 'tv-schedule-row';
      const time = document.createElement('time');
      time.dateTime = new Date(programme.start).toISOString();
      const start = clock.format(programme.start);
      time.textContent = beijingDate(programme.start) < date ? t('schedulePrevious', { time: start }) : start;
      const name = document.createElement('span');
      name.className = 'tv-schedule-programme';
      name.textContent = programme.title;
      item.append(time, name);
      if (programme === current) {
        item.setAttribute('aria-current', 'time');
        const status = document.createElement('span');
        status.className = 'tv-schedule-live';
        status.textContent = t('guideNow');
        item.append(status);
        live = item;
      }
      return item;
    });
    list.replaceChildren(...rows);
    empty.hidden = Boolean(rows.length);
    empty.textContent = empty.hidden ? '' : t(channel.empty === 'guideUnavailable' ? 'scheduleNoDay' : channel.empty);
    if (locateCurrent) {
      content.scrollTop = live ? live.offsetTop - 12 : 0;
      locateCurrent = !rows.length && channel.empty === 'guideLoading';
    } else content.scrollTop = scroll;
  }

  for (const button of buttons) button.addEventListener('click', () => {
    const next = Number(button.dataset.scheduleDay);
    if (day === next) return;
    day = next;
    locateCurrent = true;
    update();
  });
  dialog.addEventListener('close', () => {
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    trigger = undefined;
  });

  return {
    open(id, button) {
      channelId = id;
      trigger = button;
      day = 0;
      rendered = undefined;
      locateCurrent = true;
      dialog.showModal();
      update();
    },
    update,
  };
}
