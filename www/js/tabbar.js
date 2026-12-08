// SECTION: tab bar — sliding indicator + tab events.
window.TabBar = (() => {
  const bar = document.getElementById('tabbar');
  const pill = document.getElementById('tabPill');
  const tabs = [...bar.querySelectorAll('.tabbar__tab')];

  function movePill(tab) {
    const b = bar.getBoundingClientRect();
    const t = tab.getBoundingClientRect();
    const w = 36;
    pill.style.transform = `translateX(${t.left - b.left + t.width / 2 - w / 2}px)`;
  }

  function select(name) {
    tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.tab === name));
    movePill(tabs.find((t) => t.dataset.tab === name));
    document.dispatchEvent(new CustomEvent('tab:change', { detail: { tab: name } }));
  }

  tabs.forEach((t) => t.addEventListener('click', () => {
    if (t.classList.contains('is-active')) return;
    Effects.haptic(8);
    SFX.play('tab');
    select(t.dataset.tab);
  }));

  function init() { movePill(bar.querySelector('.is-active')); }
  addEventListener('resize', init);

  return { init, select };
})();
