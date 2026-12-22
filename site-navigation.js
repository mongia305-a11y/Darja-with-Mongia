(() => {
  'use strict';

  function link(label, href) {
    const element = document.createElement('a');
    element.textContent = label;
    element.href = href;
    return element;
  }

  const header = document.querySelector('[data-shared-header]');
  if (!header) return;
  const compact = matchMedia('(max-width: 1139px)');
  const nav = header.querySelector('nav');
  const menu = header.querySelector('[data-shared-menu]');
  const themes = header.querySelectorAll('[data-shared-theme]');
  const topics = header.querySelector('.darja-topic-dropdown');
  const more = header.querySelector('.darja-more-dropdown');
  const disclosures = [topics, more];

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    header.toggleAttribute("data-menu-open", compact.matches && open);
    topics.open = false;
    more.open = compact.matches;
  }

  function refreshTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    for (const theme of themes) {
      const label = theme.querySelector('[data-theme-label]');
      if (label) {
        label.textContent = next === 'dark' ? 'Dark mode' : 'Light mode';
      } else {
        theme.title = `Switch to ${next} mode`;
        theme.setAttribute('aria-label', theme.title);
      }
    }
  }

  const path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
  const lesson = /^\/(colors|conversation-|culture-lesson-|farm-animals|furniture-of-the-house|grammar-lesson-|rooms-of-the-house)/.test(path);
  const section = lesson ? '/free-lessons.html' : path === '/shop.html' || path === '/survival-guide-audio.html' ? '/shop' : path;
  for (const item of nav.querySelectorAll('.darja-header-links > li > a, .darja-more-dropdown a')) {
    if (item.pathname.replace(/\/$/, '') === (section === '/' ? '' : section) && item.protocol !== 'mailto:') {
      item.setAttribute('aria-current', section === path ? 'page' : 'location');
    }
  }
  if (more.querySelector('[aria-current]')) more.dataset.current = '';

  header.dataset.ready = '';
  menu.hidden = false;
  setMenu(false);
  refreshTheme();
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) nav.querySelector('a').focus();
  });
  for (const theme of themes) {
    theme.hidden = false;
    theme.addEventListener('click', () => window.darjaTheme.set(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
  }
  window.addEventListener('darja:theme-applied', refreshTheme);
  window.addEventListener('pageshow', () => setMenu(false));
  compact.addEventListener('change', () => setMenu(false));
  for (const disclosure of disclosures) {
    disclosure.addEventListener('toggle', () => {
      if (disclosure.open && !compact.matches) {
        for (const other of disclosures) if (other !== disclosure) other.open = false;
      }
    });
  }
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (compact.matches && header.hasAttribute("data-menu-open")) {
      setMenu(false);
      menu.focus();
    } else {
      const current = disclosures.find(disclosure => disclosure.open);
      if (current) {
        current.open = false;
        current.querySelector('summary').focus();
      } else return;
    }
    event.preventDefault();
  });
  document.addEventListener('pointerdown', event => {
    if (!header.contains(event.target)) setMenu(false);
  });

  function buildFooter(footer) {
    if (footer.dataset.footerReady) return;
    footer.dataset.footerReady = 'true';
    const nav = document.createElement('nav');
    nav.className = 'darja-footer-navigation';
    nav.setAttribute('aria-label', 'More from Darja with Mongia');
    for (const [label, href] of [
      ['Free Lessons', '/free-lessons.html'],
      ['Private Lessons', '/live-lessons/'],
      ['Find Your Level', '/placement-test.html'],
      ['Podcast', '/podcast.html'],
      ['Shop', '/shop/'],
      ['About', '/meet-your-teacher/'],
      ['Contact', 'mailto:contact@darjawithmongia.com'],
      ['Booking policy', '/live-lessons/#booking-policy'],
      ['Privacy policy', '/privacy-policy.html'],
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

  function mountFooters() {
    document.querySelectorAll('[data-darja-footer]').forEach(buildFooter);
    return document.querySelector('[data-footer-ready]');
  }
  if (!mountFooters() && document.getElementById('root')) {
    const observer = new MutationObserver(() => {
      if (mountFooters()) observer.disconnect();
    });
    observer.observe(document.getElementById('root'), {childList:true, subtree:true});
  }
})();
