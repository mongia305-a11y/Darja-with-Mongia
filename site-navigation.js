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
  const lesson = /^\/(colors|conversation-|culture-lesson-|farm-animals|furniture-of-the-house|grammar-lesson-|rooms-of-the-house|thank-you-in-)/.test(path);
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

  // Mongia's channels: small tiles in every footer, and a line at the end of each free lesson.
  const channels = [
    ['YouTube', 'https://www.youtube.com/@darjawithmongia', '<rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="currentColor"/><path d="M10 9v6l5.2-3z" fill="var(--social-play, #fff)"/>'],
    ['Instagram', 'https://www.instagram.com/darja.with.mongia/', '<rect x="4" y="4" width="16" height="16" rx="4.8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16.6" cy="7.4" r="1.2" fill="currentColor"/>'],
    ['TikTok', 'https://www.tiktok.com/@darja.with.mongia', '<path d="M16.2 3c.3 2.3 1.7 3.8 4 4v3.1c-1.5 0-2.9-.5-4-1.3v6.4a5.9 5.9 0 1 1-5.1-5.8v3.2a2.7 2.7 0 1 0 1.9 2.6V3z" fill="currentColor"/>'],
  ];
  function channelLinks(withNames) {
    const list = document.createElement('ul');
    list.className = withNames ? 'darja-channels darja-channels-named' : 'darja-channels';
    for (const [name, href, art] of channels) {
      const anchor = link('', href);
      anchor.className = `darja-channel-${name.toLowerCase()}`;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.setAttribute('aria-label', `${name} (opens in a new tab)`);
      anchor.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${art}</svg>${withNames ? `<span>${name}</span>` : ''}`;
      const item = document.createElement('li');
      item.append(anchor);
      list.append(item);
    }
    return list;
  }

  function addFooterChannels(footer) {
    if (footer.querySelector('.darja-channels')) return;
    const list = channelLinks(false);
    list.setAttribute('aria-label', 'Follow Darja with Mongia');
    const contact = footer.querySelector('.footer-contact, .shop-footer-contact');
    if (contact) contact.append(list);
    else footer.insertBefore(list, footer.querySelector(':scope > .darja-footer-navigation'));
  }

  function addLessonChannels() {
    const related = document.querySelector('.related-lessons');
    const footer = document.querySelector('footer[data-darja-footer]');
    if (!lesson || !(related || footer) || document.querySelector('.darja-follow')) return;
    const box = document.createElement('section');
    box.className = 'darja-follow';
    box.setAttribute('aria-label', 'More short lessons');
    const text = document.createElement('p');
    text.innerHTML = '<b>Enjoyed this?</b> Watch more short lessons.';
    box.append(text, channelLinks(true));
    if (related) related.after(box);
    else footer.before(box);
  }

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
    document.querySelectorAll('footer.site-footer, footer[data-darja-footer]').forEach(addFooterChannels);
    return document.querySelector('[data-footer-ready]');
  }
  addLessonChannels();
  if (!mountFooters() && document.getElementById('root')) {
    const observer = new MutationObserver(() => {
      if (mountFooters()) observer.disconnect();
    });
    observer.observe(document.getElementById('root'), {childList:true, subtree:true});
  }
})();
