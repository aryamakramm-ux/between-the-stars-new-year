(() => {
  function shiftCalendar(date, unit, amount) {
    const day = date.getDate();
    const target = new Date(date.getTime());
    target.setDate(1);
    if (unit === 'year') target.setFullYear(target.getFullYear() + amount);
    else target.setMonth(target.getMonth() + amount);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(day, lastDay));
    return target;
  }
  window.initLoveCounter = function initLoveCounter() {
    const config = window.SURPRISE_CONFIG;
    const start = new Date(config.relationshipStart);
    const elements = ['years','months','days','hours','minutes','seconds'].map((id) => document.getElementById(id));
    if (Number.isNaN(start.getTime())) return;
    function update() {
      const now = new Date();
      if (now < start) { elements.forEach((el) => { el.textContent = '0'; }); return; }
      let years = Math.max(0, now.getFullYear() - start.getFullYear());
      while (years > 0 && shiftCalendar(start, 'year', years) > now) years -= 1;
      let cursor = shiftCalendar(start, 'year', years);
      let months = Math.max(0, (now.getFullYear() - cursor.getFullYear()) * 12 + now.getMonth() - cursor.getMonth());
      while (months > 0 && shiftCalendar(cursor, 'month', months) > now) months -= 1;
      cursor = shiftCalendar(cursor, 'month', months);
      let remaining = Math.max(0, now.getTime() - cursor.getTime());
      const dayMs = 86400000, hourMs = 3600000, minuteMs = 60000;
      const days = Math.floor(remaining / dayMs); remaining -= days * dayMs;
      const hours = Math.floor(remaining / hourMs); remaining -= hours * hourMs;
      const minutes = Math.floor(remaining / minuteMs); remaining -= minutes * minuteMs;
      const seconds = Math.floor(remaining / 1000);
      [years, months, days, hours, minutes, seconds].forEach((value, index) => {
        elements[index].textContent = index < 3 ? value.toLocaleString('ar') : String(value).padStart(2, '0');
      });
    }
    update();
    window.setInterval(update, 1000);
  };
})();
