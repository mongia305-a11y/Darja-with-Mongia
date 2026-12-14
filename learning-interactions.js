(() => {
  'use strict';
  let activePlayer;
  document.addEventListener('play', event => {
    const player = event.target;
    if (!(player instanceof HTMLAudioElement)) return;
    if (activePlayer && activePlayer !== player) activePlayer.pause();
    activePlayer = player;
  }, true);
})();
