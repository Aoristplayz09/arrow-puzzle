// Shared sound effects: tiny synthesised sounds (no audio files). Honors the player's mute choice.
window.SFX = (() => {
  const KEY = 'arrowpuzzle.sound';
  let ac = null;
  let on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}

  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, t0, d, type, v, f2) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v || .15, t + .012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + d + .05);
  }
  const P = {
    tap:   () => tone(660, 0, .06, 'sine', .12, 820),
    ui:    () => tone(500, 0, .05, 'sine', .08, 420),
    tab:   () => tone(600, 0, .06, 'sine', .1, 760),
    start: () => { tone(330, 0, .1, 'triangle', .14, 520); tone(520, .08, .14, 'triangle', .14, 780); },
    ok:    () => { tone(440, 0, .1, 'triangle', .18, 740); tone(740, .07, .14, 'sine', .12, 1100); },
    bad:   () => { tone(220, 0, .2, 'sawtooth', .13, 110); tone(165, .07, .22, 'square', .07, 80); },
    hint:  () => { tone(988, 0, .12, 'sine', .14); tone(1319, .09, .14, 'sine', .12); tone(1760, .18, .2, 'sine', .1); },
    combo: () => { tone(523, 0, .08, 'triangle', .16); tone(784, .07, .08, 'triangle', .16); tone(1047, .14, .16, 'triangle', .16); },
    coin:  () => { tone(988, 0, .08, 'square', .09); tone(1319, .07, .28, 'square', .09); },
    win:   () => {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .2, 'triangle', .2));
      [523, 659, 784, 1047].forEach((f) => tone(f, .5, .8, 'sine', .1));
      [1568, 1976, 2349].forEach((f, i) => tone(f, .75 + i * .08, .18, 'sine', .07));
    },
    lose:  () => { tone(392, 0, .2, 'triangle', .18); tone(330, .18, .2, 'triangle', .18); tone(262, .36, .45, 'triangle', .18, 200); },
  };
  return {
    play(n) { if (on && P[n]) { try { P[n](); } catch (e) {} } },
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} return on; },
  };
})();
