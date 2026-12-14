(() => {
  'use strict';
  const key = 'darja-color-theme';
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let choice;

  function read() {
    try {
      const value = localStorage.getItem(key);
      return value === 'dark' || value === 'light' ? value : undefined;
    } catch { return choice; }
  }

  function apply() {
    root.dataset.theme = choice ?? (scheme.matches ? 'dark' : 'light');
    window.dispatchEvent(new CustomEvent('darja:theme-applied', { detail: root.dataset.theme }));
  }

  choice = read();
  apply();
  window.darjaTheme = {
    set(value) {
      if (value !== 'dark' && value !== 'light') return;
      choice = value;
      try { localStorage.setItem(key, value); } catch { /* The choice remains active on this page. */ }
      apply();
    },
  };
  scheme.addEventListener('change', () => { if (!choice) apply(); });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = read();
      apply();
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      choice = read();
      apply();
    }
  });
})();
