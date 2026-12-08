// SECTION: ads. One place for every ad in the app.
//
// Where ads appear
//   banner        top of the home / daily screens           -> provider.banner(el)
//   interstitial  when a game is closed, and every Config.levelsPerAd levels (skippable)
//   rewarded      the Hint button when the player is out of hints (watch to the end for +Config.hintsPerAd)
//
// Games run in iframes and ask this page for ads through postMessage, so the ad network
// only has to be connected here. Replace `mock` below with a real provider
// (AdMob through Capacitor, Google Ad Manager / AdSense for Games on the web). Each method keeps this shape:
//   banner(el)        draws/loads the banner into el
//   interstitial()    Promise<boolean>   resolves when the ad is closed
//   rewarded()        Promise<boolean>   true only if the player earned the reward
window.Ads = (() => {
  const app = document.getElementById('app');
  const C = () => window.Config;
  const COUNT_KEY = 'arrowpuzzle.adLevels';

  // ---- mock provider: a clearly labelled placeholder so the full flow can be tried ----
  function overlay(kind) {
    return new Promise((resolve) => {
      const rewarded = kind === 'rewarded';
      const len = rewarded ? C().rewardedLength : C().interstitialLength;
      const skipAt = C().interstitialSkipAfter;

      const el = document.createElement('div');
      el.className = 'adov';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Advertisement');
      el.innerHTML =
        '<div class="adov__bar"><span class="adov__tag">AD</span><span class="adov__time"></span><button class="adov__btn" type="button"></button></div>' +
        '<div class="adov__card"><div><h3>Your ad appears here</h3><p>Connect an ad network in js/ads.js to show real ads.</p></div></div>' +
        '<div class="adov__prog"><i></i></div>' +
        (rewarded ? '<button class="adov__claim" type="button" hidden>Claim +' + C().hintsPerAd + ' hints 💡</button>' : '');
      app.appendChild(el);

      const btn = el.querySelector('.adov__btn');
      const time = el.querySelector('.adov__time');
      const bar = el.querySelector('.adov__prog i');
      const claim = el.querySelector('.adov__claim');
      const t0 = performance.now();
      let done = false;

      function close(ok) {
        if (done) return;
        done = true;
        clearInterval(timer);
        el.classList.add('is-out');
        setTimeout(() => { el.remove(); resolve(ok); }, 260);
      }

      function tick() {
        const s = (performance.now() - t0) / 1000;
        bar.style.width = Math.min(100, (s / len) * 100) + '%';
        if (rewarded) {
          btn.textContent = '✕ Close';
          if (s >= len) { time.textContent = 'Reward ready'; claim.hidden = false; }
          else time.textContent = 'Reward in ' + Math.ceil(len - s) + 's';
        } else {
          if (s >= skipAt) { btn.disabled = false; btn.textContent = 'Skip ›'; time.textContent = 'Ad'; }
          else { btn.disabled = true; btn.textContent = 'Skip in ' + Math.ceil(skipAt - s); time.textContent = 'Ad'; }
          if (s >= len) close(true);
        }
      }
      const timer = setInterval(tick, 100);
      tick();

      btn.addEventListener('click', () => { if (!btn.disabled) close(!rewarded); });
      if (claim) claim.addEventListener('click', () => { SFX.play('coin'); close(true); });
    });
  }

  const mock = {
    banner(el) {
      el.innerHTML = '<span class="adbanner__tag">AD</span><span class="adbanner__text">Banner ad space · 320×50</span>';
    },
    interstitial: () => overlay('interstitial'),
    rewarded: () => overlay('rewarded'),
  };

  const provider = mock; // <- swap for a real provider

  // ---- public API ----
  function mountBanner(el) {
    if (!el) return;
    if (!C().bannerEnabled) { el.hidden = true; return; }
    provider.banner(el);
  }

  async function interstitial() {
    if (!C().adsEnabled) return;
    await provider.interstitial();
  }

  // Called for requests coming from the games (see game-host.js)
  async function request(kind) {
    const c = C();
    if (!c.adsEnabled) return { ok: true, reward: c.hintsPerAd };
    if (kind === 'rewarded') {
      const ok = await provider.rewarded();
      return { ok, reward: ok ? c.hintsPerAd : 0 };
    }
    if (kind === 'level') {
      let n = 1;
      try { n = (parseInt(localStorage.getItem(COUNT_KEY), 10) || 0) + 1; localStorage.setItem(COUNT_KEY, n); } catch {}
      if (n % c.levelsPerAd === 0) await provider.interstitial();
      return { ok: true };
    }
    await provider.interstitial();
    return { ok: true };
  }

  return { mountBanner, interstitial, request };
})();
