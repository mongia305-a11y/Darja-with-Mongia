(function () {
  'use strict';
  // Remembers which offer a visitor has already seen during this visit.
  if (window.darjaPromotions) return;

  const visitKey = 'darjaPromotionVisit';
  try {
    localStorage.removeItem('darjaPromotionSeen');
    localStorage.removeItem('darjaBookOfferDismissedUntil');
  } catch (_) { /* Storage may be unavailable. */ }

  function readVisit() {
    try { return JSON.parse(sessionStorage.getItem(visitKey)) || {}; } catch (_) { return {}; }
  }
  function saveVisit() {
    try { sessionStorage.setItem(visitKey, JSON.stringify(visit)); } catch (_) { /* Keep the in-page state. */ }
  }
  const visit = readVisit();
  function wasShown(kind) {
    return visit[kind + 'Shown'] === true || visit.shown === kind;
  }
  window.darjaPromotions = {
    canShow(kind) { return !wasShown(kind); },
    markShown(kind) {
      // Migrate older tab sessions that recorded a single promotion in `shown`.
      visit.newsletterShown = kind === 'newsletter' || wasShown('newsletter');
      delete visit.shown;
      saveVisit();
    }
  };
})();
