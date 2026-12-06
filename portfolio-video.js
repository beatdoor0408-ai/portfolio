const films = document.querySelectorAll('.music-films video');
const preparing = new WeakSet();

// Some static hosts send the full MP4 even when a browser requests a byte range.
// A local object URL lets the native controls seek through that response.
async function enableSeeking(video) {
  if (preparing.has(video) || !video.currentSrc || !Number.isFinite(video.duration)) return;
  if (video.seekable.length && video.seekable.end(video.seekable.length - 1) >= video.duration - 0.25) return;
  preparing.add(video);
  try {
    const response = await fetch(video.currentSrc);
    if (response.status !== 200) return;
    const file = await response.blob();
    const position = video.currentTime;
    const resume = !video.paused;
    video.addEventListener('loadedmetadata', () => {
      if (position) video.currentTime = position;
      if (resume && !Array.from(films).some(other => other !== video && !other.paused)) {
        video.play().catch(() => {});
      }
    }, { once: true });
    video.src = URL.createObjectURL(file);
  } catch {
    // Keep the original stream available and retry on a later play.
    preparing.delete(video);
  }
}

const nearby = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    if (target.readyState >= 1) enableSeeking(target);
    else target.addEventListener('loadedmetadata', () => enableSeeking(target), { once: true });
    nearby.unobserve(target);
  }
}, { rootMargin: '240px' });

for (const video of films) {
  nearby.observe(video);
  video.addEventListener('play', () => {
    for (const other of films) if (other !== video) other.pause();
    enableSeeking(video);
  });
}
