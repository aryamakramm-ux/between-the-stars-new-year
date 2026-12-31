(() => {
  const canvas = document.getElementById('fireworks-canvas');
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const celebrationHues = [0, 26, 48, 115, 176, 208, 260, 316];
  const maxParticles = 820;
  let width = 0;
  let height = 0;
  let particles = [];
  let frame = 0;
  let active = false;
  let celebrationStarted = false;
  let celebrationRunning = false;
  let celebrationTimers = [];
  let celebrationTimeout = 0;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function burst(x, y, small = false) {
    const amount = small ? 10 : 48 + Math.floor(Math.random() * 15);
    const speed = small ? 1.8 : 3.2 + Math.random() * .9;
    const baseHue = celebrationHues[Math.floor(Math.random() * celebrationHues.length)];
    for (let i = 0; i < amount; i += 1) {
      const angle = Math.PI * 2 * (i / amount) + Math.random() * .12;
      const velocity = speed * (.45 + Math.random() * .7);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life: small ? 35 + Math.random() * 20 : 68 + Math.random() * 37,
        max: small ? 55 : 105,
        radius: small ? 1 + Math.random() : 1.4 + Math.random() * 1.8,
        hue: (baseHue + Math.random() * 26 - 13 + 360) % 360
      });
    }
    if (particles.length > maxParticles) particles.splice(0, particles.length - maxParticles);
  }

  function startRendering() {
    if (active) return;
    active = true;
    cancelAnimationFrame(frame);
    render();
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    particles = particles.filter((particle) => particle.life > 0);
    for (const particle of particles) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += .025;
      particle.vx *= .991;
      particle.life -= 1;
      const alpha = Math.max(0, particle.life / particle.max);
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius * alpha, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${particle.hue}, 100%, 68%, ${alpha})`;
      ctx.shadowColor = `hsla(${particle.hue}, 100%, 70%, ${alpha})`;
      ctx.shadowBlur = 11;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (particles.length) frame = requestAnimationFrame(render);
    else {
      active = false;
      ctx.clearRect(0, 0, width, height);
    }
  }

  function stopCelebration() {
    if (!celebrationRunning) return;
    celebrationRunning = false;
    celebrationTimers.forEach((timer) => window.clearTimeout(timer));
    celebrationTimers = [];
    window.clearTimeout(celebrationTimeout);
    particles = [];
    active = false;
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, width, height);
    window.removeEventListener('wheel', stopCelebration);
    window.removeEventListener('touchmove', stopCelebration);
  }

  window.launchFireworks = function launchFireworks(options = {}) {
    if (reducedMotion.matches) return;

    if (options.celebration) {
      if (celebrationStarted) return;
      celebrationStarted = true;
      celebrationRunning = true;
      const burstCount = width < 600 ? 9 : 13;
      for (let index = 0; index < burstCount; index += 1) {
        celebrationTimers.push(window.setTimeout(() => {
          if (!celebrationRunning) return;
          const x = width * (.08 + Math.random() * .84);
          const y = height * (.12 + Math.random() * .4);
          burst(x, y);
          startRendering();
        }, index * 125));
      }
      celebrationTimeout = window.setTimeout(stopCelebration, 2100);
      window.addEventListener('wheel', stopCelebration, { once: true, passive: true });
      window.addEventListener('touchmove', stopCelebration, { once: true, passive: true });
      return;
    }

    const x = Number.isFinite(options.x) ? options.x : width * (.25 + Math.random() * .5);
    const y = Number.isFinite(options.y) ? options.y : height * (.18 + Math.random() * .42);
    burst(x, y, Boolean(options.small));
    if (!options.small) {
      window.setTimeout(() => burst(x - 38, y + 26, false), 180);
      window.setTimeout(() => burst(x + 43, y - 18, false), 340);
    }
    startRendering();
  };

  window.addEventListener('resize', resize, { passive: true });
  resize();
})();
