// Listen buttons on the phrase pages: one recording at a time, press again to stop.
(() => {
  'use strict';
  const player = new Audio();
  let current = null;
  function stop() {
    player.pause();
    if (current) delete current.dataset.playing;
    current = null;
  }
  player.addEventListener('ended', stop);
  document.addEventListener('click', event => {
    const button = event.target.closest('.phrase-play');
    if (!button) return;
    const again = button === current;
    stop();
    if (again) return;
    current = button;
    button.dataset.playing = '';
    player.src = button.dataset.audio;
    player.play().catch(() => { if (current === button) stop(); });
  });
})();
