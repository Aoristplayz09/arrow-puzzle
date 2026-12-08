// Offline build: progress is stored on this device only.
window.Config = {
  dailyEnabled: false,      // set true when the daily challenge game exists
  adsEnabled: true,         // master switch for all ads
  bannerEnabled: true,      // banner slot at the top of the app
  levelsPerAd: 4,           // interstitial after every N cleared levels
  hintsPerAd: 3,            // hints earned per rewarded ad
  interstitialLength: 6,    // mock ad only (seconds)
  interstitialSkipAfter: 3, // mock ad only (seconds until Skip)
  rewardedLength: 5,        // mock ad only (seconds)
};

// Offline API: progress lives on this device only, so every install starts as a brand-new player
// (Level 1, no stars, empty history). Same interface as the server version in public/js/api.js.
window.Api = (() => {
  const KEY = 'arrowpuzzle.save.v1';
  const MAX_HISTORY = 200;
  const pad = (n) => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  let st = null;
  try { st = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!st || typeof st.level !== 'number') st = { level: 1, stars: 0, completed: [], history: [] };

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
  const ok = (v) => Promise.resolve(JSON.parse(JSON.stringify(v)));
  const record = (e) => {
    st.history.unshift({ id: Math.random().toString(36).slice(2), ts: Date.now(), ...e });
    if (st.history.length > MAX_HISTORY) st.history.length = MAX_HISTORY;
  };

  return {
    playerId: 'local',
    home: () => ok({ level: st.level, stars: st.stars, daily: { date: today(), completed: st.completed.includes(today()) } }),
    activity: () => ok({ stars: st.stars, completed: st.completed, history: st.history }),
    complete: (b) => {
      if (b.mode === 'daily') {
        if (b.date === today() && !st.completed.includes(b.date)) {
          st.completed.push(b.date); st.stars += 3;
          record({ type: 'daily', title: 'Daily Challenge completed', date: b.date, stars: 3 });
        }
      } else if (Number(b.level) === st.level) {
        st.level += 1; st.stars += 1;
        record({ type: 'level', title: 'Cleared Level ' + b.level, level: b.level, stars: 1 });
      }
      save();
      return ok({ level: st.level, stars: st.stars });
    },
  };
})();
