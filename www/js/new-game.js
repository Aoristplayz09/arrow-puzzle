// SECTION: new game button — shows the player's current level and opens the Animal Arrows game at it.
window.NewGame = (() => {
  const btn = document.getElementById('newGameBtn');
  const levelEl = document.getElementById('levelText');
  let level = 1;
  let busy = false;

  function render(newLevel, animate = false) {
    const changed = newLevel !== level;
    level = newLevel;
    levelEl.textContent = `Level ${level}`;
    if (animate && changed) {
      levelEl.classList.remove('is-bump');
      void levelEl.offsetWidth;
      levelEl.classList.add('is-bump');
    }
  }

  btn.addEventListener('pointerdown', (e) => Effects.ripple(btn, e));
  btn.addEventListener('click', async (e) => {
    if (busy) return;
    busy = true;
    btn.classList.add('is-loading');
    Effects.haptic(22);
    Effects.burst(e.clientX, e.clientY, 16);
    await new Promise((r) => setTimeout(r, 750)); // let the loading bar play out
    GameHost.launch({ mode: 'level', level, x: e.clientX, y: e.clientY });
    setTimeout(() => { btn.classList.remove('is-loading'); busy = false; }, 900);
  });

  return { render };
})();
