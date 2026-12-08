// SECTION: activity history — scrollable list of what the player did, grouped by day, newest first.
// (Named ActivityLog because window.History is a built-in browser object.)
window.ActivityLog = (() => {
  const list = document.getElementById('histList');
  const count = document.getElementById('histCount');

  const ICONS = {
    level: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3l8 8.5h-5V21H9v-9.5H4z" fill="currentColor"/></svg>',
    daily: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor"/></svg>',
  };
  const STAR = '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor"/></svg>';

  const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
  function dayLabel(t) {
    const now = new Date();
    if (dayKey(t) === dayKey(now)) return 'Today';
    if (dayKey(t) === dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'Yesterday';
    return new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }
  const timeLabel = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  function item(e, i) {
    const el = document.createElement('div');
    el.className = 'hist__item';
    el.style.setProperty('--i', Math.min(i, 12));

    const icon = document.createElement('span');
    icon.className = 'hist__icon hist__icon--' + (e.type === 'daily' ? 'daily' : 'level');
    icon.innerHTML = ICONS[e.type] || ICONS.level;

    const body = document.createElement('div');
    body.className = 'hist__body';
    const t = document.createElement('span');
    t.className = 'hist__title';
    t.textContent = e.title;
    const time = document.createElement('span');
    time.className = 'hist__time';
    time.textContent = timeLabel(e.ts);
    body.append(t, time);

    el.append(icon, body);
    if (e.stars) {
      const s = document.createElement('span');
      s.className = 'hist__stars';
      s.innerHTML = '+' + e.stars + STAR;
      el.appendChild(s);
    }
    return el;
  }

  function render(history) {
    list.innerHTML = '';
    count.textContent = history.length ? `${history.length} ${history.length === 1 ? 'activity' : 'activities'}` : '';

    if (!history.length) {
      const empty = document.createElement('div');
      empty.className = 'hist__empty';
      empty.innerHTML = '<b>Nothing here yet</b><span>Clear a level or finish the daily challenge and it shows up here.</span>';
      list.appendChild(empty);
      return;
    }

    let lastDay = null;
    history.forEach((e, i) => {
      const k = dayKey(e.ts);
      if (k !== lastDay) {
        lastDay = k;
        const h = document.createElement('div');
        h.className = 'hist__day';
        h.textContent = dayLabel(e.ts);
        list.appendChild(h);
      }
      list.appendChild(item(e, i));
    });
    list.scrollTop = 0;
  }

  return { render };
})();
