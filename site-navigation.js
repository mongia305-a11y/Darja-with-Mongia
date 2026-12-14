(() => {
  'use strict';

  const pages = [
    ['Home', '/', /^(\/|\/index\.html)$/],
    ['Free Lessons', '/free-lessons.html', /^\/(free-lessons|colors|conversation-|culture-lesson-|farm-animals|furniture-of-the-house|grammar-lesson-|rooms-of-the-house)/],
    ['Live Lessons', '/live-lessons/', /^\/live-lessons\/?$/],
    ['Level Test', '/placement-test.html', /^\/placement-test\.html$/],
    ['Podcast', '/podcast.html', /^\/podcast\.html$/],
    ['Shop', '/shop/', /^\/shop(?:[./]|$)/],
    ['About', '/meet-your-teacher/', /^\/meet-your-teacher\/?$/],
  ];

  const topics = [
    ['Start here · Beginners', '#start-here'],
    ['All free lessons', ''],
    ['Vocabulary', '?category=vocabulary#lessons'],
    ['Conversations', '?category=conversation#lessons'],
    ['Grammar', '?category=grammar#lessons'],
    ['Tunisian culture', '?category=culture#lessons'],
  ];

  const bookingPath = '/live-lessons/#lesson-options';
  const compact = matchMedia('(max-width: 1050px)');
  let nextMenuId = 0;

  function link(label, href) {
    const element = document.createElement('a');
    element.textContent = label;
    element.href = href;
    return element;
  }

  function build(mount) {
    if (mount.dataset.navigationReady) return;
    mount.dataset.navigationReady = 'true';
    const list = document.createElement('ul');
    list.className = 'darja-navigation-list';
    list.id = 'darja-site-links-' + ++nextMenuId;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = 'Menu';
    toggle.className = 'darja-navigation-toggle';
    toggle.setAttribute('aria-controls', list.id);

    for (const [label, href, active] of pages) {
      const row = document.createElement('li');
      const anchor = link(label, href);
      if (active.test(location.pathname)) {
        const exactPage = new URL(href, location.origin).pathname === location.pathname
          || ((label === 'Home') && location.pathname === '/index.html');
        anchor.setAttribute('aria-current', exactPage ? 'page' : 'location');
      }
      row.append(anchor);

      if (label === 'Free Lessons') {
        const details = document.createElement('details');
        details.className = 'darja-navigation-topics';
        const summary = document.createElement('summary');
        summary.setAttribute('aria-label', 'Free Lessons topics');
        summary.textContent = '⌄';
        const nested = document.createElement('ul');
        for (const [topic, suffix] of topics) {
          const item = document.createElement('li');
          item.append(link(topic, href + suffix));
          nested.append(item);
        }
        details.append(summary, nested);
        row.append(details);
      }
      list.append(row);
    }

    const booking = link('Book a Lesson', bookingPath);
    booking.className = 'darja-navigation-book';
    mount.replaceChildren(toggle, list, booking);

    function setMenu(open) {
      toggle.setAttribute('aria-expanded', String(open));
      list.hidden = compact.matches && !open;
      if (!open) mount.querySelector('details').open = false;
    }

    setMenu(false);
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    window.addEventListener('pageshow', () => setMenu(false));
    compact.addEventListener('change', () => setMenu(false));
    mount.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const details = mount.querySelector('details');
      if (details.open) {
        details.open = false;
        details.querySelector('summary').focus();
      } else if (compact.matches && !list.hidden) {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('pointerdown', event => {
      if (!mount.contains(event.target)) setMenu(false);
    });
  }

  function buildFooter(footer) {
    if (footer.dataset.footerReady) return;
    footer.dataset.footerReady = 'true';
    const nav = document.createElement('nav');
    nav.className = 'darja-footer-navigation';
    nav.setAttribute('aria-label', 'More from Darja with Mongia');
    for (const [label, href] of [
      ['Free Lessons', '/free-lessons.html'],
      ['Live Lessons', '/live-lessons/'],
      ['Level Test', '/placement-test.html'],
      ['Podcast', '/podcast.html'],
      ['Shop', '/shop/'],
      ['About', '/meet-your-teacher/'],
      ['Contact', 'mailto:contact@darjawithmongia.com'],
      ['Booking policy', '/live-lessons/#booking-policy'],
    ]) {
      const target = new URL(href, location.origin);
      const existing = Array.from(footer.querySelectorAll('a[href]')).some(anchor => {
        const current = new URL(anchor.href);
        return (current.origin === target.origin && current.pathname === target.pathname
          && current.hash === target.hash) || current.href === target.href;
      });
      if (!existing) nav.append(link(label, href));
    }
    if (nav.childElementCount) footer.append(nav);
  }

  document.querySelectorAll('[data-darja-navigation]').forEach(build);
  document.querySelectorAll('[data-darja-footer]').forEach(buildFooter);

  // The Shop and lesson pages render after the shared script runs.
  if (!document.querySelector('[data-darja-navigation]')) {
    const observer = new MutationObserver(() => {
      const mount = document.querySelector('[data-darja-navigation]');
      if (!mount) return;
      observer.disconnect();
      build(mount);
      document.querySelectorAll('[data-darja-footer]').forEach(buildFooter);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
