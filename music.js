(() => {
  const config = window.SURPRISE_CONFIG;
  const audio = document.getElementById('love-song');
  const disc = document.getElementById('record-disc');
  const startButton = document.getElementById('song-start');
  const pauseButton = document.getElementById('song-pause');
  const resumeButton = document.getElementById('song-resume');
  const status = document.getElementById('song-status');
  const title = document.getElementById('song-name');
  const artist = document.getElementById('song-artist');
  const cover = document.getElementById('song-cover');
  const coverPlaceholder = document.getElementById('cover-placeholder');
  const text = config.texts || {};
  title.textContent = config.songTitle || 'أغنيتنا';
  if (config.songArtist) artist.textContent = config.songArtist;
  else artist.textContent = text.songArtistHint || 'أضيفي اسم الأغنية والفنان من ات';
  if (config.songCover) {
    cover.onload = () => { cover.hidden = false; coverPlaceholder.hidden = true; };
    cover.onerror = () => { cover.hidden = true; coverPlaceholder.hidden = false; };
    cover.src = config.songCover;
  }
  if (config.songPath) audio.src = config.songPath;
  function setStatus(message) { status.textContent = message; }
  function syncControls() {
    const playing = !audio.paused && !audio.ended;
    disc.classList.toggle('is-playing', playing);
    pauseButton.disabled = !playing;
    resumeButton.disabled = playing || !config.songPath;
  }
  async function play() {
    if (!config.songPath) {
      setStatus(text.songMissing || 'أضيفي ملف الأغنية إلى assets/audio/ ثم اكتبي مساره في js/config.js.');
      return;
    }
    try { await audio.play(); setStatus(text.songPlaying || 'تدور الأسطوانة مع لحنك الآن.'); }
    catch { setStatus(text.songError || 'تعذّر تشغيل الملف؛ تأكدي من صحة المسار وصيغة الصوت.'); }
    syncControls();
  }
  startButton.addEventListener('click', play);
  pauseButton.addEventListener('click', () => { audio.pause(); setStatus(text.songPaused || 'توقّف اللحن قليلًا؛ يمكنك استكماله متى شئتِ.'); syncControls(); });
  resumeButton.addEventListener('click', play);
  audio.addEventListener('play', syncControls);
  audio.addEventListener('pause', syncControls);
  audio.addEventListener('ended', () => { syncControls(); setStatus(text.songEnded || 'انتهى اللحن؛ اضغطي هنا لتستمعي إليه من جديد.'); });
  audio.addEventListener('error', () => { syncControls(); setStatus(text.songError || 'تعذّر تحميل ملف الأغنية؛ تحققي من مساره في js/config.js.'); });
  syncControls();
})();
