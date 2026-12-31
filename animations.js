(() => {
  const canvas = document.getElementById('ambient-stars');
  const ctx = canvas.getContext('2d', { alpha: true });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, stars = [], frame = 0;
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(130, Math.floor(width * height / 7000)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      radius: Math.random() * 1.25 + .25, phase: Math.random() * Math.PI * 2,
      speed: .003 + Math.random() * .009
    }));
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      const alpha = reducedMotion.matches ? .28 + (Math.sin(star.phase) + 1) * .12 : .16 + (Math.sin(star.phase) + 1) * .34;
      ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 225, 165, ${alpha})`; ctx.fill();
      if (!reducedMotion.matches) star.phase += star.speed;
    }
    if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize, { passive: true });
  reducedMotion.addEventListener?.('change', () => { cancelAnimationFrame(frame); draw(); });
  resize();

  window.initRevealObserver = function initRevealObserver() {
    const nodes = document.querySelectorAll('#journey .reveal:not([data-observed])');
    if (!('IntersectionObserver' in window) || reducedMotion.matches) { nodes.forEach((node) => node.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    nodes.forEach((node) => { node.dataset.observed = 'true'; observer.observe(node); });
  };
  let pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || reducedMotion.matches) return;
    pointer.x = (event.clientX / Math.max(width, 1) - .5) * 6;
    pointer.y = (event.clientY / Math.max(height, 1) - .5) * 6;
    canvas.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0)`;
  }, { passive: true });
})();
