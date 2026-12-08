// SECTION: games grid — launcher tiles 2-4.
// To add a game later: set its `src` to the page that should open (for example 'games/rainbow.html').
// Set `usesLevel: true` if the game should open at the player's current level (adds #level-N).
window.GamesGrid = (() => {
  const GAMES = {
    rainbow: { title: 'Rainbow Arrows', src: 'games/rainbow.html' },
    snake:   { title: 'Snake Arrows',   src: 'games/snake.html' },
    animal:  { title: 'Animal Arrows',  src: 'game.html', usesLevel: true },
  };

  const panel = document.querySelector('#games .games__panel');
  let level = 1;

  function open(tile, x, y) {
    const g = GAMES[tile.dataset.game];
    if (!g) return;
    Effects.haptic(16);
    if (!g.src) {
      Effects.toast(g.title + ' is coming soon');
      tile.classList.remove('is-wobble'); void tile.offsetWidth; tile.classList.add('is-wobble');
      return;
    }
    Effects.burst(x, y, 12);
    GameHost.launch({ mode: 'level', level, title: g.title, src: g.src + (g.usesLevel ? '#level-' + level : ''), x, y });
  }

  panel.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('.gtile[data-game]');
    if (t) Effects.ripple(t, e);
  });
  panel.addEventListener('click', (e) => {
    const t = e.target.closest('.gtile[data-game]');
    if (t) open(t, e.clientX, e.clientY);
  });
  panel.addEventListener('animationend', (e) => {
    if (e.animationName === 'tileWobble') e.target.classList.remove('is-wobble');
  });

  return { setLevel: (n) => { level = n; } };
})();
