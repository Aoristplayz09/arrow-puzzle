// SECTION: daily challenge tile (tile 1). Shows "No challenge today" while Config.dailyEnabled is false.
window.DailyCard = (() => {
  const card = document.getElementById('dailyCard');
  const sub = document.getElementById('dailyPlayText');
  let date = null;
  let busy = false;

  function render(daily) {
    date = daily.date;
    const off = !Config.dailyEnabled;
    card.classList.toggle('is-empty', off);
    card.classList.toggle('is-done', !off && daily.completed);
    card.setAttribute('aria-disabled', off ? 'true' : 'false');
    sub.textContent = off ? 'No challenge today' : daily.completed ? 'Completed' : 'Tap to play';
  }

  function play(x, y) {
    if (!Config.dailyEnabled) {
      Effects.toast('No challenge today');
      card.classList.remove('is-wobble'); void card.offsetWidth; card.classList.add('is-wobble');
      return;
    }
    if (!date || busy) return;
    busy = true;
    Effects.haptic(18);
    GameHost.launch({ mode: 'daily', date, x, y });
    setTimeout(() => { busy = false; }, 900);
  }

  card.addEventListener('animationend', (e) => { if (e.animationName === 'tileWobble') card.classList.remove('is-wobble'); });
  card.addEventListener('pointerdown', (e) => Effects.ripple(card, e));
  card.addEventListener('click', (e) => {
    if (Config.dailyEnabled) Effects.burst(e.clientX, e.clientY, 12);
    play(e.clientX, e.clientY);
  });

  return { render, play };
})();
