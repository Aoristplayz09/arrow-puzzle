// SECTION: logo — letter-pop easter egg on tap.
window.Logo = (() => {
  const root = document.getElementById('logo');
  const title = root.querySelector('.logo__title');
  let taps = 0;

  title.addEventListener('click', (e) => {
    Effects.haptic(10);
    Effects.burst(e.clientX, e.clientY, 8);
    if (++taps === 5) {
      taps = 0;
      Effects.toast('You found the secret arrow ➚');
    }
  });

  return {};
})();
