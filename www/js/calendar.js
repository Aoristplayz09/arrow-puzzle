// SECTION: calendar — month grid with the days the user finished the daily challenge.
window.Calendar = (() => {
  const grid = document.getElementById('calGrid');
  const title = document.getElementById('calTitle');
  const prev = document.getElementById('calPrev');
  const next = document.getElementById('calNext');
  const playBtn = document.getElementById('calPlay');
  const playText = document.getElementById('calPlayText');
  const starEl = document.getElementById('starCount');

  const STAR = '<svg class="cal__star" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor"/></svg>';
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

  let todayKey = '';
  let ty = 0, tm = 0;      // today's year / month (0-11)
  let vy = 0, vm = 0;      // month being viewed
  let done = new Set();
  let stars = null;

  function draw(dir) {
    const first = new Date(vy, vm, 1);
    const offset = first.getDay();
    const days = new Date(vy, vm + 1, 0).getDate();
    title.textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    next.disabled = vy === ty && vm === tm; // no browsing into the future

    grid.innerHTML = '';
    for (let i = 0; i < offset; i++) {
      const b = document.createElement('span');
      b.className = 'cal__blank';
      grid.appendChild(b);
    }
    for (let d = 1; d <= days; d++) {
      const key = keyOf(vy, vm, d);
      const isDone = done.has(key);
      const isToday = key === todayKey;
      const isFuture = key > todayKey;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cal__day' + (isDone ? ' is-done' : '') + (isToday ? ' is-today' : '');
      b.dataset.key = key;
      b.disabled = isFuture;
      const label = new Date(vy, vm, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
      b.setAttribute('aria-label', label + (isDone ? ', completed' : '') + (isToday ? ', today' : ''));
      b.innerHTML = d + (isDone ? STAR : '');
      grid.appendChild(b);
    }
    if (dir) {
      grid.classList.remove('slide-next', 'slide-prev');
      void grid.offsetWidth;
      grid.classList.add(dir > 0 ? 'slide-next' : 'slide-prev');
    }
  }

  function shift(delta) {
    const d = new Date(vy, vm + delta, 1);
    vy = d.getFullYear(); vm = d.getMonth();
    Effects.haptic(8);
    draw(delta);
  }
  prev.addEventListener('click', () => shift(-1));
  next.addEventListener('click', () => shift(1));

  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.cal__day');
    if (!b || b.disabled) return;
    Effects.haptic(10);
    if (b.dataset.key === todayKey) {
      if (!Config.dailyEnabled) { Effects.toast('No challenge today'); return; }
      const r = b.getBoundingClientRect();
      document.dispatchEvent(new CustomEvent('daily:play', { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }));
    } else if (done.has(b.dataset.key)) {
      Effects.toast('Daily challenge completed ✓');
    } else {
      Effects.toast('Missed day. Only today can be played');
    }
  });

  playBtn.addEventListener('click', (e) => {
    document.dispatchEvent(new CustomEvent('daily:play', { detail: { x: e.clientX, y: e.clientY } }));
  });

  function render({ today, completed, starTotal, todayDone }) {
    const first = !todayKey;
    todayKey = today;
    const [y, m] = today.split('-').map(Number);
    ty = y; tm = m - 1;
    if (first) { vy = ty; vm = tm; }
    done = new Set(completed);
    draw();

    const off = !Config.dailyEnabled;
    playBtn.disabled = off;
    playBtn.classList.toggle('is-done', !off && todayDone);
    playText.textContent = off ? 'No challenge' : todayDone ? 'Replay' : 'Play today';

    if (stars !== starTotal) {
      const bump = stars !== null;
      stars = starTotal;
      starEl.textContent = starTotal;
      if (bump) { starEl.classList.remove('is-bump'); void starEl.offsetWidth; starEl.classList.add('is-bump'); }
    }
  }

  return { render };
})();
