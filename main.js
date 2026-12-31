(() => {
  const config = window.SURPRISE_CONFIG;
  const text = config.texts || {};
  const opening = document.getElementById('opening');
  const overlay = document.getElementById('gate-overlay');
  const journey = document.getElementById('journey');
  const display = document.getElementById('code-display');
  const feedback = document.getElementById('gate-feedback');
  const digits = [];
  let gateOpen = false;

  // Text and date labels live in config.js; textContent is used except for the intentional line break in the hero title.
  document.querySelectorAll('[data-text]').forEach((node) => {
    const value = text[node.dataset.text];
    if (value === undefined) return;
    if (node.dataset.text === 'openingTitle') node.innerHTML = value;
    else node.textContent = value;
  });
  document.querySelectorAll('[data-text="newYearDate"]').forEach((node) => { node.textContent = config.newYearDate || text.newYearDate; });
  const openingTitle = document.querySelector('#opening-title [data-text="openingTitle"]');
  if (openingTitle && text.openingTitle) openingTitle.innerHTML = text.openingTitle;
  if (config.heroBackground) opening.style.setProperty('--hero-image', `url("${config.heroBackground}")`);

  function setPhoto(imageId, placeholderId, source, alt) {
    const image = document.getElementById(imageId);
    const placeholder = document.getElementById(placeholderId);
    if (!source) { image.hidden = true; placeholder.hidden = false; return; }
    image.alt = alt;
    image.onload = () => { image.hidden = false; placeholder.hidden = true; };
    image.onerror = () => { image.hidden = true; placeholder.hidden = false; };
    image.src = source;
  }
  setPhoto('moon-portrait', 'moon-placeholder', config.partnerImage, 'صورة داخل القمر');
setPhoto('heart-portrait', 'heart-placeholder', config.heartImage, 'صورة داخل القلب');

  function formatCode() {
    const raw = digits.join('');
    if (!raw) return '•• / •• / ••••';
    return `${raw.slice(0, 2)}${raw.length > 2 ? `/${raw.slice(2, 4)}` : ''}${raw.length > 4 ? `/${raw.slice(4, 8)}` : ''}`;
  }
  function refreshCode() {
    display.textContent = formatCode();
    display.setAttribute('aria-label', digits.length ? `التاريخ ${formatCode()}` : 'أدخل التاريخ على لوحة الأرقام');
    feedback.textContent = '';
  }
  function addDigit(digit) {
    if (digits.length >= 8) return;
    digits.push(digit);
    refreshCode();
  }
  function eraseDigit() { digits.pop(); refreshCode(); }
  function confirmCode() {
    const entered = formatCode();
    if (entered !== config.secretCode) {
      feedback.textContent = text.wrongCode || 'ليس هذا التاريخ، جرّب من جديد برفق.';
      digits.length = 0;
      display.textContent = '•• / •• / ••••';
      return;
    }
    feedback.textContent = '';
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    gateOpen = false;
    document.body.classList.add('is-unlocked');
    journey.hidden = false;
    if (window.launchFireworks) window.launchFireworks({ celebration: true });
    if (window.initLoveCounter) window.initLoveCounter();
    if (window.initStarHeart) window.initStarHeart();
    if (window.initRevealObserver) window.initRevealObserver();
    window.setTimeout(() => {
      document.getElementById('greeting').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      typeGreeting();
    }, 500);
  }
  function openGate() {
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    gateOpen = true;
    digits.length = 0;
    refreshCode();
    const firstKey = overlay.querySelector('[data-digit="1"]');
    window.setTimeout(() => firstKey.focus(), 80);
  }
  document.getElementById('begin-journey').addEventListener('click', openGate);
  document.getElementById('back-to-moon').addEventListener('click', () => {
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    gateOpen = false;
    document.getElementById('begin-journey').focus();
  });
  document.getElementById('keypad').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.digit !== undefined) addDigit(button.dataset.digit);
    if (button.dataset.action === 'clear') { digits.length = 0; refreshCode(); }
    if (button.dataset.action === 'backspace') eraseDigit();
  });
  document.getElementById('check-code').addEventListener('click', confirmCode);
  document.addEventListener('keydown', (event) => {
    if (gateOpen) {
      if (/^[0-9]$/.test(event.key)) { event.preventDefault(); addDigit(event.key); }
      else if (event.key === 'Backspace') { event.preventDefault(); eraseDigit(); }
      else if (event.key === 'Enter') { event.preventDefault(); confirmCode(); }
      else if (event.key === 'Escape') { event.preventDefault(); overlay.hidden = true; overlay.setAttribute('aria-hidden','true'); gateOpen = false; document.getElementById('begin-journey').focus(); }
    }
  });

  function typeGreeting() {
    const target = document.getElementById('greeting-message');
    const caret = document.getElementById('greeting-caret');
    const message = Array.from(config.greetingMessage || 'كل عام وأنت أجمل حكاية.');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { target.textContent = message.join(''); caret.hidden = true; return; }
    let index = 0;
    const tick = () => {
      target.textContent = message.slice(0, index).join('');
      index += 1;
      if (index <= message.length) window.setTimeout(tick, 31);
      else caret.hidden = true;
    };
    tick();
  }
})();
