/* Radio Darja: the dial needle, the tuned station and the pause button. */
(() => {
  const dial = document.querySelector('.radio-dial');
  const hero = document.querySelector('.radio-hero');
  const pause = document.querySelector('.radio-pause');
  if (!dial || !hero || !pause) return;

  const links = [...dial.querySelectorAll('a')];
  let tuned = 1;
  const point = station => dial.style.setProperty('--station', station);
  const tune = hash => {
    const index = links.findIndex(link => link.hash === hash);
    if (index < 0) return;
    tuned = index + 1;
    point(tuned);
    document.querySelectorAll('.radio-station.is-tuned').forEach(card => card.classList.remove('is-tuned'));
    document.querySelector(hash).classList.add('is-tuned');
  };
  links.forEach((link, index) => {
    ['pointerenter', 'focus'].forEach(type => link.addEventListener(type, () => point(index + 1)));
    ['pointerleave', 'blur'].forEach(type => link.addEventListener(type, () => point(tuned)));
    link.addEventListener('click', () => tune(link.hash));
  });
  window.addEventListener('hashchange', () => tune(location.hash));
  tune(location.hash);

  /* The picture rests when it is paused or out of sight. */
  let paused = false, visible = true;
  const update = () => hero.classList.toggle('is-still', paused || !visible);
  pause.hidden = matchMedia('(prefers-reduced-motion: reduce)').matches;
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.setAttribute('aria-pressed', String(paused));
    update();
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(hero);
})();
