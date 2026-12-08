// SECTION: background — floating ghost arrows, sparkles and a gentle pointer parallax.
window.Background = (() => {
  const host = document.getElementById('bgFloaters');
  const bg = document.getElementById('bg');

  // x/y in %, size in px, rotation in deg
  const ARROWS = [
    { x: 80, y: 5, s: 82, r: 45 },
    { x: 4, y: 26, s: 92, r: 38 },
    { x: 80, y: 62, s: 90, r: 40 },
    { x: 56, y: 84, s: 44, r: 40 },
  ];
  const SPARKS = [
    { x: 14, y: 12, s: 36 },
    { x: 84, y: 25, s: 24 },
    { x: 62, y: 63, s: 36 },
    { x: 30, y: 38, s: 14 },
  ];

  function make(cls, d, i) {
    const n = document.createElement('i');
    n.className = 'floater ' + cls;
    Object.assign(n.style, { left: d.x + '%', top: d.y + '%', width: d.s + 'px', height: d.s + 'px' });
    n.style.setProperty('--rot', (d.r || 0) + 'deg');
    n.style.setProperty('--dur', (cls.includes('arrow') ? 6 + i * 1.3 : 2.4 + i * 0.7) + 's');
    n.style.animationDelay = -i * 1.1 + 's';
    n.dataset.depth = cls.includes('arrow') ? 14 : 24;
    host.appendChild(n);
    return n;
  }

  const nodes = [
    ...ARROWS.map((d, i) => make('floater--arrow', d, i)),
    ...SPARKS.map((d, i) => make('floater--spark', d, i)),
  ];

  // Parallax (pointer on desktop, device tilt on supported phones)
  let tx = 0, ty = 0, cx = 0, cy = 0, raf;
  function loop() {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    bg.style.setProperty('--px', cx.toFixed(3));
    bg.style.setProperty('--py', cy.toFixed(3));
    nodes.forEach((n) => {
      const k = Number(n.dataset.depth);
      n.style.translate = `${cx * k}px ${cy * k}px`;
    });
    raf = requestAnimationFrame(loop);
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 2;
      ty = (e.clientY / innerHeight - 0.5) * 2;
    });
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    });
    loop();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf); else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) loop();
  });

  return { nodes };
})();
