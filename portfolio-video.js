const films = document.querySelectorAll('.music-films video');

function timestamp(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

function setupFilm(video) {
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = video.dataset.duration;
  slider.step = '0.1';
  slider.value = '0';
  slider.setAttribute('aria-label', video.getAttribute('aria-label').replace('Play', 'Seek through'));

  const elapsed = document.createElement('span');
  const bar = document.createElement('div');
  bar.className = 'film-seek';
  bar.append(slider, elapsed);
  video.after(bar);

  let started = false;
  let editing = false;
  let pendingTime = null;

  function showTime(seconds) {
    slider.value = seconds;
    const value = timestamp(seconds);
    slider.setAttribute('aria-valuetext', value + ' of ' + timestamp(Number(slider.max)));
    elapsed.textContent = value;
  }

  function start() {
    if (started) return;
    started = true;
    const playlist = video.dataset.playlist;
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = playlist;
      video.preload = 'metadata';
      video.load();
    } else if (window.Hls && Hls.isSupported()) {
      const player = new Hls({ maxBufferLength: 10, maxMaxBufferLength: 18 });
      player.loadSource(playlist);
      player.attachMedia(video);
    } else {
      video.preload = 'metadata';
      video.load();
    }
  }

  function seekWhenReady() {
    if (pendingTime === null || !video.readyState || !video.seekable.length) return;
    const end = video.seekable.end(video.seekable.length - 1);
    if (pendingTime > end + 0.25) return;
    video.currentTime = Math.min(pendingTime, end);
    pendingTime = null;
  }

  slider.addEventListener('input', () => {
    editing = true;
    start();
    showTime(slider.valueAsNumber);
  });
  slider.addEventListener('change', () => {
    editing = false;
    pendingTime = slider.valueAsNumber;
    seekWhenReady();
  });
  slider.addEventListener('pointercancel', () => {
    editing = false;
    showTime(video.currentTime);
  });

  for (const event of ['loadedmetadata', 'durationchange', 'progress', 'canplay']) {
    video.addEventListener(event, seekWhenReady);
  }
  video.addEventListener('timeupdate', () => {
    if (!editing && pendingTime === null) showTime(video.currentTime);
  });
  video.addEventListener('play', () => {
    for (const other of films) if (other !== video) other.pause();
  });
  showTime(0);
  video.addEventListener('pointerdown', start, { once: true });
  video.addEventListener('focus', start, { once: true });
  if ('IntersectionObserver' in window) {
    const nearby = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        start();
        nearby.disconnect();
      }
    }, { rootMargin: '240px' });
    nearby.observe(video);
  } else {
    start();
  }
}

films.forEach(setupFilm);
