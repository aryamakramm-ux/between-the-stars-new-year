(() => {
  const config = window.SURPRISE_CONFIG;
  let started = false;
  window.initStarHeart = function initStarHeart() {
    if (started) return;
    started = true;
    const svg = document.getElementById('heart-svg');
    const group = document.getElementById('star-nodes');
    const trail = document.getElementById('heart-trail');
    const message = document.getElementById('star-message');
    const countLabel = document.getElementById('heart-progress-count');
    const progressLabel = document.getElementById('heart-progress-label');
    const total = Math.max(4, Math.min(48, Number(config.starCount) || 16));
    const messages = Array.isArray(config.starMessages) ? config.starMessages : [];
    const points = [];
    const activated = [];
    const minX = 38, maxX = 282, topY = 29, bottomY = 260;
    for (let i = 0; i < total; i += 1) {
      const t = (Math.PI * 2 * i) / total;
      const heartX = 16 * Math.pow(Math.sin(t), 3);
      const heartY = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const x = minX + ((heartX + 16) / 32) * (maxX - minX);
      const y = topY + ((5 - heartY) / 22) * (bottomY - topY);
      points.push({ x, y });
    }
    function showText(value) {
      message.classList.add('is-changing');
      window.setTimeout(() => { message.textContent = value; message.classList.remove('is-changing'); }, 140);
    }
    function updateTrail() {
      if (activated.length < 2) return;
      const activePoints = activated.map((index) => points[index]);
      const pointsText = activePoints.map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');
      trail.setAttribute('points', pointsText);
      let length = 0;
      for (let i = 1; i < activePoints.length; i += 1) {
        length += Math.hypot(activePoints[i].x - activePoints[i - 1].x, activePoints[i].y - activePoints[i - 1].y);
      }
      trail.style.setProperty('--trail-length', `${length}px`);
      trail.style.strokeDasharray = `${length}`;
      trail.style.strokeDashoffset = `${length}`;
      trail.classList.remove('drawing');
      requestAnimationFrame(() => { trail.classList.add('drawing'); trail.style.strokeDashoffset = '0'; });
    }
    function progressText(n) {
      countLabel.textContent = `${n} / ${total}`;
      progressLabel.textContent = n === total ? 'اكتمل القلب، بكل نجومه' : `النجمة ${n + 1} من ${total} تنتظر لمستك`;
      svg.setAttribute('aria-label', `قلب من النجوم: أضيئت ${n} من ${total} نجمة`);
    }
    function activate(index) {
      if (index < activated.length) {
        showText(messages[index] || `نجمتنا ${index + 1} تحمل حكاية جميلة.`);
        return;
      }
      if (index !== activated.length) {
        showText('ابدئي من النجمة التي تلمع، ثم تابعي الحكاية بترتيبها.');
        return;
      }
      activated.push(index);
      const node = group.querySelector(`[data-index="${index}"]`);
      node.classList.remove('is-next'); node.classList.add('is-lit');
      const next = group.querySelector(`[data-index="${index + 1}"]`);
      if (next) next.classList.add('is-next');
      const lineMessage = messages[index] || `نجمتنا ${index + 1} تحمل حكاية جميلة.`;
      showText(lineMessage);
      progressText(activated.length);
      updateTrail();
      const rect = svg.getBoundingClientRect();
      const point = points[index];
      if (window.launchFireworks) window.launchFireworks({ x: rect.left + point.x / 320 * rect.width, y: rect.top + point.y / 300 * rect.height, small: true });
      if (activated.length === total) complete();
    }
    function complete() {
      svg.classList.add('is-complete');
      const photo = document.getElementById('heart-photo');
      photo.hidden = false;
      requestAnimationFrame(() => photo.classList.add('visible'));
      const completeMessage = document.getElementById('heart-complete');
      completeMessage.hidden = false;
      if (window.launchFireworks) window.launchFireworks({ x: window.innerWidth * .5, y: window.innerHeight * .44 });
    }
    points.forEach((point, index) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      node.setAttribute('class', 'star-node');
      node.setAttribute('data-index', String(index));
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
      node.setAttribute('aria-label', `النجمة ${index + 1} من ${total}`);
      node.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
      const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); halo.setAttribute('class','node-halo'); halo.setAttribute('r','5.8');
      const core = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); core.setAttribute('class','node-core'); core.setAttribute('r','2.15');
      const hit = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); hit.setAttribute('class','node-hit'); hit.setAttribute('r','12');
      node.append(halo, core, hit);
      node.addEventListener('click', () => activate(index));
      node.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(index); } });
      group.appendChild(node);
    });
    group.querySelector('[data-index="0"]')?.classList.add('is-next');
    progressText(0);
  };
})();
