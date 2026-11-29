const keyPrefix = 'phdsx-live-tv-reminder:';
const leadTime = 5 * 60_000;

export function reminderKey(channel, programme) {
  return keyPrefix + JSON.stringify([channel, programme.start, programme.title]);
}

export function notificationPermission() {
  return window.Notification?.permission;
}

function readReminders() {
  const entries = new Map();
  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key?.startsWith(keyPrefix)) continue;
      try {
        const entry = JSON.parse(localStorage.getItem(key));
        if (typeof entry?.channel === 'string' && typeof entry.name === 'string' &&
            typeof entry.title === 'string' && Number.isSafeInteger(entry.start) &&
            Math.abs(entry.start) <= 8.64e15 && reminderKey(entry.channel, entry) === key) {
          entries.set(key, entry);
        }
      } catch { /* A damaged entry does not prevent other reminders from loading. */ }
    }
  } catch { /* Browser storage can be disabled. */ }
  return entries;
}

function writeReminder(entries, key, entry) {
  try {
    if (entry) {
      localStorage.setItem(key, JSON.stringify(entry));
      entries.set(key, entry);
    } else {
      localStorage.removeItem(key);
      entries.delete(key);
    }
    return true;
  } catch { return false; }
}

export function createProgrammeReminders(onChange, notificationText) {
  let entries = new Map();
  let timer;

  function refresh(change) {
    function sync() {
      const now = Date.now();
      entries = readReminders();
      const result = typeof change === 'function' ? change(entries, now) : undefined;
      const notices = [];
      let next = Infinity;
      for (const [key, entry] of entries) {
        if (entry.start <= now) {
          writeReminder(entries, key);
          entries.delete(key);
          continue;
        }
        const due = entry.start - leadTime;
        if (due > now) {
          next = Math.min(next, due);
          continue;
        }
        next = Math.min(next, entry.start);
        if (entry.dismissed) continue;
        notices.push(entry);
        if (!entry.notified && notificationPermission() === 'granted' &&
            writeReminder(entries, key, { ...entry, notified: true })) {
          try {
            const { title, body } = notificationText(entry);
            const notification = new Notification(title, { body, tag: key });
            notification.onclick = () => { window.focus(); notification.close(); };
          } catch { /* The in-page reminder is available even without native notifications. */ }
        }
      }
      clearTimeout(timer);
      if (Number.isFinite(next)) timer = setTimeout(refresh, Math.max(0, Math.min(2_147_483_647, next - Date.now())));
      onChange(notices.sort((a, b) => a.start - b.start));
      return result;
    }

    // Serialize storage mutations and desktop notifications across open tabs when supported.
    if (navigator.locks) return navigator.locks.request(keyPrefix, sync);
    return Promise.resolve(sync());
  }

  return {
    start() {
      window.addEventListener('storage', event => {
        if (event.key === null || event.key.startsWith(keyPrefix)) refresh();
      });
      window.addEventListener('pageshow', refresh);
      window.addEventListener('focus', refresh);
      document.addEventListener('visibilitychange', refresh);
      refresh();
    },
    refresh,
    has: key => entries.has(key),
    upcoming() {
      const now = Date.now();
      return [...entries.values()].filter(entry => entry.start > now).sort((a, b) => a.start - b.start);
    },
    set(channel, name, programme, reserve) {
      return refresh((saved, now) => {
        if (programme.start <= now) return 'reminderStarted';
        const key = reminderKey(channel, programme);
        if (!reserve) return writeReminder(saved, key) ? 'reminderCanceled' : 'reminderSaveFailed';
        if (saved.has(key)) return 'reminderSaved';
        const { title, start } = programme;
        return writeReminder(saved, key, { channel, name, title, start }) ? 'reminderSaved' : 'reminderSaveFailed';
      });
    },
    dismiss() {
      return refresh((saved, now) => {
        for (const [key, entry] of saved) {
          if (entry.start > now && entry.start - leadTime <= now && !entry.dismissed) {
            writeReminder(saved, key, { ...entry, dismissed: true });
          }
        }
      });
    },
    forgetChannels(ids) {
      return refresh(saved => {
        for (const [key, entry] of saved) if (ids.has(entry.channel)) writeReminder(saved, key);
      });
    },
  };
}
