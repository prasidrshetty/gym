(() => {
  const panel = document.querySelector('#hours-live');
  if (!panel) return;

  const readHours = (group) => {
    const times = [...document.querySelectorAll(`[data-hours="${group}"] time`)];
    if (times.length !== 2) return null;
    const toSeconds = (value) => {
      const match = /^(\d{2}):([0-5]\d)$/.exec(value || '');
      if (!match || Number(match[1]) > 23) return NaN;
      return Number(match[1]) * 3600 + Number(match[2]) * 60;
    };
    const open = toSeconds(times[0].getAttribute('datetime'));
    const close = toSeconds(times[1].getAttribute('datetime'));
    if (!Number.isFinite(open) || !Number.isFinite(close) || close <= open) return null;
    return { open, close, openText: times[0].textContent.trim(), closeText: times[1].textContent.trim() };
  };

  const weekdayHours = readHours('weekday');
  const sundayHours = readHours('sunday');
  if (!weekdayHours || !sundayHours) return;

  const zone = 'Asia/Kolkata';
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const partsFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, weekday: 'long', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const clockFormat = new Intl.DateTimeFormat('en-IN', {
    timeZone: zone, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
  });
  const status = document.querySelector('#hours-status');
  const clock = document.querySelector('#hours-clock');
  const timerLabel = document.querySelector('#hours-timer-label');
  const timer = document.querySelector('#hours-timer');
  const next = document.querySelector('#hours-next');
  const pad = (value) => String(value).padStart(2, '0');

  function update() {
    const now = new Date();
    const parts = Object.fromEntries(partsFormat.formatToParts(now)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]));
    const dayIndex = days.indexOf(parts.weekday);
    if (dayIndex < 0) return;

    const seconds = Number(parts.hour) * 3600 + Number(parts.minute) * 60 + Number(parts.second);
    const today = dayIndex === 0 ? sundayHours : weekdayHours;
    const isOpen = seconds >= today.open && seconds < today.close;
    const beforeOpening = seconds < today.open;
    const nextDayIndex = (dayIndex + 1) % 7;
    const nextDayHours = nextDayIndex === 0 ? sundayHours : weekdayHours;
    const remaining = isOpen
      ? today.close - seconds
      : beforeOpening ? today.open - seconds : 86400 - seconds + nextDayHours.open;
    const targetHours = isOpen || beforeOpening ? today : nextDayHours;
    const targetDay = isOpen || beforeOpening ? 'Today' : days[nextDayIndex];
    const targetTime = isOpen ? targetHours.closeText : targetHours.openText;

    const statusText = isOpen ? 'Open now' : 'Closed now';
    if (status.textContent !== statusText) status.textContent = statusText;
    panel.dataset.open = String(isOpen);
    clock.textContent = `${parts.weekday} · ${clockFormat.format(now).toUpperCase()} IST`;
    clock.dateTime = now.toISOString();
    timerLabel.textContent = isOpen ? 'CLOSES IN' : 'OPENS IN';
    timer.textContent = `${pad(Math.floor(remaining / 3600))}:${pad(Math.floor(remaining % 3600 / 60))}:${pad(remaining % 60)}`;
    next.textContent = `${targetDay} at ${targetTime}`;
    panel.hidden = false;
  }

  update();
  window.setInterval(update, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) update();
  });
})();
