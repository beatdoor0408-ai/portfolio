const films = document.querySelectorAll('.music-films video');

function setupFilm(video) {
  let started = false;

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

  video.addEventListener('play', () => {
    for (const other of films) if (other !== video) other.pause();
  });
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
