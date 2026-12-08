// SECTION: game host — opens a game page full screen inside the app, syncs progress and runs its ads.
// Messages from a game (postMessage):
//   { source:'arrow-game', type:'cleared', mode, level, date }   progress for the home screen
//   { source:'arrow-game', type:'ad', kind:'level'|'rewarded', id }   the game asks for an ad; we reply with 'ad-result'
//   { source:'arrow-game', type:'exit' }                          the player pressed Home (an interstitial plays first)
window.GameHost = (() => {
  const app = document.getElementById('app');
  const host = document.getElementById('gameHost');
  const wrap = document.getElementById('gameFrame');
  let frame = null;
  let closing = false;
  let pending = Promise.resolve(); // last save, so "exit" waits for it

  function launch({ mode, level, date, src, title, x, y }) {
    if (frame) return;
    closing = false;
    SFX.play('start');

    // Circle reveal starts where the player tapped
    const r = app.getBoundingClientRect();
    host.style.setProperty('--ox', (x != null ? x - r.left : r.width / 2) + 'px');
    host.style.setProperty('--oy', (y != null ? y - r.top : r.height * 0.8) + 'px');

    frame = document.createElement('iframe');
    frame.title = title || 'Game';
    frame.addEventListener('load', () => host.classList.add('is-ready'));
    frame.src = src || 'game.html#' + (mode === 'daily' ? 'daily-' + date : 'level-' + level);
    wrap.appendChild(frame);

    host.classList.remove('is-ready');
    host.hidden = false;
    void host.offsetWidth;
    host.classList.add('is-open');
  }

  function close() {
    if (!frame) return;
    host.classList.remove('is-open');
    setTimeout(() => {
      wrap.innerHTML = '';
      frame = null;
      host.hidden = true;
    }, 850);
    document.dispatchEvent(new CustomEvent('game:closed'));
  }

  window.addEventListener('message', (e) => {
    const m = e.data;
    if (!frame || e.source !== frame.contentWindow || !m || m.source !== 'arrow-game') return;

    if (m.type === 'cleared') {
      const payload = m.mode === 'daily' ? { mode: 'daily', date: m.date } : { mode: 'level', level: m.level };
      pending = pending.then(() => Api.complete(payload)).catch(() => Effects.toast('Progress could not be saved'));
    }

    if (m.type === 'ad') {
      const from = e.source;
      Ads.request(m.kind).then((r) => {
        try { from.postMessage({ source: 'arrow-host', type: 'ad-result', id: m.id, ...r }, '*'); } catch {}
      });
    }

    if (m.type === 'exit' && !closing) {
      closing = true;
      pending.then(() => Ads.interstitial()).catch(() => {}).then(close);
    }
  });

  return { launch, close };
})();
