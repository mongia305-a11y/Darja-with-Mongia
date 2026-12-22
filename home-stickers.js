(() => {
  'use strict';

  // Each sticker tilts and shows its Darja word on tap, hover or keyboard focus.
  const line = document.querySelector('.home-sticker-line');
  const stickers = document.querySelectorAll('.home-sticker');

  function open(sticker) {
    stickers.forEach(other => (other.closest('li') || other).classList.toggle('is-open', other === sticker));
    if (sticker.closest('li') || !line) return;
    const arabic = document.createElement('b');
    arabic.lang = 'ar';
    arabic.dir = 'rtl';
    arabic.textContent = sticker.dataset.ar;
    line.replaceChildren(arabic, ` · ${sticker.dataset.latin} · ${sticker.dataset.en}`);
  }

  stickers.forEach(sticker => {
    sticker.addEventListener('click', () => open(sticker));
    sticker.addEventListener('focus', () => open(sticker));
    sticker.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') open(sticker);
    });
  });

  // The seaside pictures rest while out of view, and visitors can pause them.
  const scenes = document.querySelectorAll('.home-scene');
  if ('IntersectionObserver' in window) {
    const watch = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('is-away', !entry.isIntersecting);
    }));
    scenes.forEach(scene => watch.observe(scene));
  }
  const pauseButtons = document.querySelectorAll('.home-scene-pause');
  pauseButtons.forEach(button => button.addEventListener('click', () => {
    const still = button.getAttribute('aria-pressed') !== 'true';
    scenes.forEach(scene => scene.classList.toggle('home-still', still));
    pauseButtons.forEach(other => other.setAttribute('aria-pressed', String(still)));
  }));

  // Items below the first screen arrive softly when the visitor reaches them.
  const items = document.querySelectorAll('.home-tile-band, .home-booking article, .home-words li, .benefit-icon, .home-goodbye-text');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const arrive = item => {
    item.classList.remove('home-wait');
    item.classList.add('home-seen');
  };
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting || entry.boundingClientRect.bottom < 0).forEach(entry => {
      arrive(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  items.forEach(item => {
    const box = item.getBoundingClientRect();
    if (box.top < window.innerHeight && box.left < window.innerWidth) return;
    item.classList.add('home-wait');
    item.addEventListener('focusin', () => arrive(item), { once: true });
    observer.observe(item);
  });
  window.addEventListener('beforeprint', () => items.forEach(arrive));
})();
