import { beijingDate, programmesForDay, programSlots } from './live-tv-guide.mjs?v=20261130priority';
import { notificationPermission, reminderKey } from './live-tv-reminders.mjs?v=20261129bookings';

const dayMs = 86_400_000;
const timeZone = 'Asia/Shanghai';

export function createScheduleDialog(dialog, readChannel, t, locale, reminders) {
  const title = dialog.querySelector('#tv-schedule-title');
  const list = dialog.querySelector('#tv-schedule-list');
  const empty = dialog.querySelector('#tv-schedule-empty');
  const notificationButton = dialog.querySelector('#tv-notification-enable');
  const status = dialog.querySelector('#tv-reminder-status');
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
    const programmes = programmesForDay(channel.programmes, target);
    const firstUpcoming = programmes.findIndex(programme => programme.start > now);
    const reserved = firstUpcoming < 0 ? [] : programmes.slice(firstUpcoming)
      .map(programme => reminderKey(channelId, programme)).filter(reminders.has);
    notificationButton.hidden = notificationPermission() !== 'default';
    const signature = [channel.name, date, day, language, channel.programmes, channel.empty, current?.start,
      firstUpcoming, JSON.stringify(reserved)];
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
    const scroll = content.scrollTop;
    const focusedKey = list.contains(document.activeElement) ? document.activeElement.dataset.reminderKey : undefined;
    let focusTarget;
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
      } else if (programme.start > now) {
        const action = document.createElement('button');
        const key = reminderKey(channelId, programme);
        const booked = reminders.has(key);
        action.type = 'button';
        action.className = 'tv-reminder-action';
        action.dataset.reminderKey = key;
        action.dataset.reserved = String(booked);
        action.textContent = t(booked ? 'reminderCancel' : 'reminderBook');
        action.setAttribute('aria-label', t(booked ? 'reminderCancelNamed' : 'reminderBookNamed', { programme: programme.title }));
        action.addEventListener('click', async () => {
          const result = await reminders.set(channelId, channel.name, programme, !booked);
          status.textContent = t(result, { programme: programme.title });
        });
        if (key === focusedKey) focusTarget = action;
        item.append(action);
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
    if (focusedKey) (focusTarget ?? content).focus({ preventScroll: true });
  }

  for (const button of buttons) button.addEventListener('click', () => {
    const next = Number(button.dataset.scheduleDay);
    if (day === next) return;
    day = next;
    locateCurrent = true;
    status.textContent = '';
    update();
  });
  notificationButton.addEventListener('click', async () => {
    let granted = false;
    try { granted = await Notification.requestPermission() === 'granted'; }
    catch { /* The reminder in the page remains available. */ }
    status.textContent = t(granted ? 'reminderNotificationEnabled' : 'reminderInPage');
    if (document.activeElement === notificationButton && notificationPermission() !== 'default') status.focus();
    reminders.refresh();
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
      status.textContent = '';
      dialog.showModal();
      update();
    },
    update,
  };
}
