const launches = document.querySelectorAll('.music-films .film-launch');
let activePlayer;

for (const launch of launches) {
  launch.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (activePlayer) activePlayer.frame.replaceWith(activePlayer.launch);
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + launch.dataset.youtubeId + '?autoplay=1&controls=1&playsinline=1';
    frame.title = launch.getAttribute('aria-label');
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    launch.replaceWith(frame);
    activePlayer = { frame, launch };
    frame.focus();
  });
}
