// SECTION: loader — progress bar driven by real tasks, with a minimum display time so it never flashes.
window.Loader = (() => {
  const el = document.getElementById('loader');
  const bar = el.querySelector('.loader__bar i');
  const MIN_MS = 1100;
  const started = performance.now();
  let progress = 0;

  function set(p) {
    progress = Math.max(progress, Math.min(p, 1));
    bar.style.width = progress * 100 + '%';
  }

  // Trickle so the bar always feels alive while waiting on the network
  const trickle = setInterval(() => { if (progress < 0.85) set(progress + (0.85 - progress) * 0.12); }, 140);

  async function finish() {
    clearInterval(trickle);
    set(1);
    const wait = Math.max(0, MIN_MS - (performance.now() - started));
    await new Promise((r) => setTimeout(r, wait + 250));
    el.classList.add('is-done');
    document.getElementById('app').setAttribute('aria-busy', 'false');
    await new Promise((r) => setTimeout(r, 450));
  }

  return { set, finish };
})();
