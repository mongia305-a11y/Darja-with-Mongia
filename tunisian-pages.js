(() => {
  'use strict';

  // The launch offer is announced only before it starts. Dates follow Paris time.
  const offer = document.querySelector('[data-tp-offer]');
  if (offer) {
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    offer.hidden = today >= '2027-03-07';
    const button = offer.querySelector('[data-tp-copy]');
    const status = offer.querySelector('[aria-live]');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(offer.querySelector('code').textContent.trim());
        status.textContent = 'Code copied.';
      } catch (_) {
        status.textContent = 'Select and copy the code above.';
      }
    });
  }

  // Headings and cards glide in once, like on Home.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll('.tp-title, .tp-title-c, .tp-lesson, .tp-ticket, .tp-step, .tp-note, .tp-stat, .tp-letter, .tp-diploma, .tp-reason, .tp-script, .tp-faq details');
  const arrive = item => {
    item.classList.remove('home-wait');
    item.classList.add('home-seen');
  };
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach((entry, order) => entry.target.style.setProperty('--glide-wait', `${Math.min(order, 4) * 90}ms`));
    entries.filter(entry => entry.isIntersecting || entry.boundingClientRect.bottom < 0).forEach(entry => {
      arrive(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  items.forEach(item => {
    if (item.getBoundingClientRect().top < innerHeight) return;
    item.classList.add('home-wait', 'home-glide');
    item.addEventListener('focusin', () => arrive(item), { once: true });
    item.addEventListener('animationend', event => {
      if (event.animationName === 'home-glide') item.classList.remove('home-glide', 'home-seen');
    });
    observer.observe(item);
  });
  addEventListener('beforeprint', () => document.querySelectorAll('.home-wait').forEach(arrive));
})();
