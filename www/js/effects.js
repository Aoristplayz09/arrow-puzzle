// Shared: tactile effects reused by buttons (ripple, 3D tilt, haptics, toast).
window.Effects = (() => {
  const haptic = (ms = 12) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };

  function ripple(el, e) {
    if (window.SFX) SFX.play('tap');
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.width = span.style.height = size + 'px';
    span.style.left = (e.clientX - r.left - size / 2) + 'px';
    span.style.top = (e.clientY - r.top - size / 2) + 'px';
    el.appendChild(span);
    span.addEventListener('animationend', () => span.remove());
  }

  // Pointer-driven 3D tilt. Respects reduced motion.
  function tilt(el, max = 8) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.animation = 'none';
      el.style.transform = `perspective(700px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-3px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
      el.style.animation = '';
    });
  }

  // Confetti-ish burst of arrows from a point
  function burst(x, y, n = 14) {
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const d = 60 + Math.random() * 70;
      Object.assign(p.style, {
        position: 'fixed', left: x + 'px', top: y + 'px', width: '10px', height: '10px', zIndex: 99, pointerEvents: 'none',
        background: i % 2 ? '#fff' : '#6db0ff',
        clipPath: 'polygon(50% 0,100% 55%,68% 55%,68% 100%,32% 100%,32% 55%,0 55%)',
        transform: `rotate(${(a * 180) / Math.PI + 90}deg)`,
      });
      document.body.appendChild(p);
      p.animate(
        [
          { transform: `translate(0,0) rotate(${(a * 180) / Math.PI + 90}deg) scale(1)`, opacity: 1 },
          { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${(a * 180) / Math.PI + 90}deg) scale(.2)`, opacity: 0 },
        ],
        { duration: 650 + Math.random() * 250, easing: 'cubic-bezier(.22,1,.36,1)' }
      ).onfinish = () => p.remove();
    }
  }

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-show'), 2200);
  }

  return { ripple, tilt, burst, toast, haptic };
})();
