/* The Jasmine Garden: the picture rests when it is paused or out of sight. */
(() => {
  const garden = document.querySelector('.garden');
  const pause = document.querySelector('.garden-pause');
  if (!garden || !pause) return;
  let paused = false, visible = true;
  const update = () => garden.classList.toggle('is-still', paused || !visible);
  pause.hidden = matchMedia('(prefers-reduced-motion: reduce)').matches;
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.setAttribute('aria-pressed', String(paused));
    update();
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(garden);
})();
