// Bootstrap: load data, drive the loader, reveal sections, wire screens and the game.
(async function boot() {
  const pad = (n) => String(n).padStart(2, '0');
  const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

  const mainScreen = document.getElementById('screen');
  const dailyScreen = document.getElementById('dailyScreen');

  function paint(home, activity, animate) {
    DailyCard.render(home.daily);
    NewGame.render(home.level, animate);
    GamesGrid.setLevel(home.level);
    Calendar.render({ today: home.daily.date, completed: activity.completed, starTotal: home.stars, todayDone: home.daily.completed });
    ActivityLog.render(activity.history);
  }

  async function load() {
    const [home, activity] = await Promise.all([Api.home(), Api.activity()]);
    return { home, activity };
  }

  async function refresh() {
    try {
      const { home, activity } = await load();
      paint(home, activity, true);
    } catch (e) { console.warn('Refresh failed', e); }
  }

  Ads.mountBanner(document.getElementById('adBanner'));
  Loader.set(0.1);

  let data;
  try {
    data = await load();
    Loader.set(0.7);
  } catch (e) {
    console.warn('Backend unreachable, using offline defaults', e);
    data = {
      home: { level: 1, stars: 0, daily: { date: localToday(), completed: false } },
      activity: { completed: [], history: [] },
    };
  }

  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  Loader.set(0.95);

  paint(data.home, data.activity, false);

  await Loader.finish();
  TabBar.init();

  // Staggered entrance
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    setTimeout(() => el.classList.add('is-in'), Number(el.dataset.reveal) * 140);
  });

  // ---- Tabs switch screens ----
  document.addEventListener('tab:change', (e) => {
    const daily = e.detail.tab === 'daily';
    mainScreen.classList.toggle('is-off', daily);
    dailyScreen.classList.toggle('is-off', !daily);
    if (daily) refresh();
  });

  // ---- Play today's daily from the calendar ----
  document.addEventListener('daily:play', (e) => DailyCard.play(e.detail && e.detail.x, e.detail && e.detail.y));

  // ---- After the game closes, pull fresh level / calendar / history ----
  document.addEventListener('game:closed', refresh);
})();
