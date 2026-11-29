import { reminderKey } from './live-tv-reminders.mjs?v=20261129bookings';

export function createBookingsDialog(dialog, trigger, count, reminders, channelName, t, locale) {
  const list = dialog.querySelector('#tv-bookings-list');
  const empty = dialog.querySelector('#tv-bookings-empty');
  const status = dialog.querySelector('#tv-bookings-status');
  const close = dialog.querySelector('button[autofocus]');
  let rendered;

  function update() {
    const upcoming = reminders.upcoming();
    count.textContent = upcoming.length;
    count.hidden = !upcoming.length;
    if (!dialog.open) return;
    const language = locale();
    const names = upcoming.map(channelName);
    const keys = upcoming.map(entry => reminderKey(entry.channel, entry));
    const signature = JSON.stringify([language, keys, names]);
    if (signature === rendered) return;
    rendered = signature;

    const previous = [...list.querySelectorAll('button')];
    const index = previous.indexOf(document.activeElement);
    const focusedKey = previous[index]?.dataset.reminderKey;
    const clock = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      hourCycle: 'h23', timeZone: 'Asia/Shanghai' });
    list.replaceChildren(...upcoming.map((entry, index) => {
      const row = document.createElement('li');
      row.className = 'tv-schedule-row';
      const time = document.createElement('time');
      time.dateTime = new Date(entry.start).toISOString();
      time.textContent = clock.format(entry.start);
      const details = document.createElement('div');
      const title = document.createElement('span');
      title.className = 'tv-schedule-programme';
      title.textContent = entry.title;
      const channel = document.createElement('span');
      channel.className = 'tv-bookings-channel';
      channel.textContent = names[index];
      details.append(title, channel);
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'tv-reminder-action';
      cancel.dataset.reminderKey = keys[index];
      cancel.textContent = t('reminderCancel');
      cancel.setAttribute('aria-label', t('reminderCancelNamed', { programme: entry.title }));
      cancel.addEventListener('click', async () => {
        const result = await reminders.set(entry.channel, entry.name, entry, false);
        status.textContent = t(result, { programme: entry.title });
      });
      row.append(time, details, cancel);
      return row;
    }));
    empty.hidden = Boolean(upcoming.length);
    if (index >= 0) {
      const buttons = list.querySelectorAll('button');
      const next = buttons[keys.indexOf(focusedKey)] ?? buttons[Math.min(index, buttons.length - 1)] ?? close;
      next.focus({ preventScroll: true });
    }
  }

  trigger.addEventListener('click', () => {
    rendered = undefined;
    status.textContent = '';
    dialog.showModal();
    list.parentElement.scrollTop = 0;
    update();
    reminders.refresh();
  });
  dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));
  return { update };
}
