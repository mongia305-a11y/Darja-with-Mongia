(function () {
  'use strict';
  if (window.darjaNewsletterReady) return;
  window.darjaNewsletterReady = true;

  const key = 'darjaNewsletterPreference';
  const selector = 'form[data-darja-signup]';
  const signupPage = !!document.querySelector('[data-darja-newsletter-page]');
  const promotions = window.darjaPromotions;
  // Local markup remains visible even if Kit's scripts are blocked by a browser.
  const formHTML = "<form class=\"darja-signup darja-flipbook-offer\" data-darja-signup data-darja-flipbook-offer data-sv-form=\"9978820\" data-uid=\"bcbed786bc\" data-format=\"inline\" data-version=\"5\" data-options='{\"settings\":{\"after_subscribe\":{\"action\":\"message\",\"success_message\":\"Thank you! Please check your inbox and confirm your email to open your free flipbook. If you cannot find the email, check your spam or promotions folder.\"},\"recaptcha\":{\"enabled\":false},\"return_visitor\":{\"action\":\"show\"}}}' action=\"https://app.kit.com/forms/9978820/subscriptions\" method=\"post\"><div class=\"darja-signup-layout\"><div class=\"darja-fb-visual\"><figure class=\"darja-fb-book\"><img src=\"/images/performance/darja-in-60-phrases-cover-99715a4ee7-320.webp\" srcset=\"/images/performance/darja-in-60-phrases-cover-99715a4ee7-200.webp 200w, /images/performance/darja-in-60-phrases-cover-99715a4ee7-320.webp 320w, /images/performance/darja-in-60-phrases-cover-99715a4ee7-480.webp 480w, /images/performance/darja-in-60-phrases-cover-99715a4ee7-640.webp 640w\" sizes=\"(max-width: 600px) 118px, (max-width: 860px) 156px, 220px\" width=\"1400\" height=\"1984\" loading=\"lazy\" decoding=\"async\" alt=\"Cover of the free interactive flipbook “Darja in 60 Phrases” by Darja with Mongia: Everyday Tunisian Arabic, little by little.\"></figure><ul class=\"darja-fb-benefits\" aria-label=\"What the flipbook includes\"><li><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 5.5c2.6-1.5 5.6-1.5 9 .6 3.4-2.1 6.4-2.1 9-.6v13.6c-2.6-1.5-5.6-1.5-9 .6-3.4-2.1-6.4-2.1-9-.6z\"/><path d=\"M12 6.1v13.6\"/></svg><span>60 useful phrases</span></li><li><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m3 18 4-11 4 11M4.4 14.2h5.2\"/><path d=\"M14 8h7m-2.4-2.4L21 8l-2.4 2.4M21 16h-7m2.4 2.4L14 16l2.4-2.4\"/></svg><span>Arabic + Latin transliteration</span></li><li><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3.5 4.5h10v7.5H8l-4.5 3.5z\"/><path d=\"M13.5 9h7v7.5l-3-2.5h-6.5v-2\"/><path d=\"M6.5 8.2h4\"/></svg><span>English translations</span></li><li><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 15v-3a8 8 0 0 1 16 0v3\"/><rect x=\"3\" y=\"14\" width=\"4.5\" height=\"6.5\" rx=\"1.6\"/><rect x=\"16.5\" y=\"14\" width=\"4.5\" height=\"6.5\" rx=\"1.6\"/></svg><span>Audio included</span></li></ul></div><div class=\"darja-signup-content\"><p class=\"darja-fb-label\">Free interactive flipbook</p><h2 class=\"darja-fb-title\">Start speaking Tunisian Arabic today</h2><svg class=\"darja-fb-ornament\" viewBox=\"0 0 112 14\" aria-hidden=\"true\"><path d=\"M2 7h42M68 7h42\"/><rect x=\"51\" y=\"2\" width=\"10\" height=\"10\"/><rect x=\"51\" y=\"2\" width=\"10\" height=\"10\" transform=\"rotate(45 56 7)\"/></svg><p class=\"darja-fb-desc\">Get 60 everyday Tunisian Arabic phrases with audio, transliteration and English translations — completely free.</p><ul class=\"darja-signup-errors\" data-element=\"errors\" role=\"alert\"></ul><div class=\"darja-signup-fields\" data-element=\"fields\"><label><span>First name <span class=\"darja-fb-optional\">(optional)</span></span><input name=\"fields[first_name]\" type=\"text\" autocomplete=\"given-name\" autocapitalize=\"words\" placeholder=\"e.g. Sara\"></label><label><span>Email address</span><input name=\"email_address\" type=\"email\" autocomplete=\"email\" inputmode=\"email\" placeholder=\"e.g. sara@example.com\" required></label><button type=\"submit\" data-element=\"submit\"><span>Send me the free flipbook</span></button></div><p class=\"darja-fb-privacy\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"5\" y=\"11\" width=\"14\" height=\"9.5\" rx=\"2\"/><path d=\"M8 11V8a4 4 0 0 1 8 0v3\"/></svg><span>Free access. Unsubscribe anytime.</span></p><p class=\"darja-fb-note\">After signing up, check your inbox and confirm your email to receive the flipbook.</p><a class=\"darja-signup-provider\" href=\"https://kit.com/\" target=\"_blank\" rel=\"noopener\">Built with Kit</a></div></div></form>";
  let clientLoading = false;
  let timer, retry, dialog, slot, fallback, form, origin, nextSibling, previousFocus;
  let shown = false;
  let subscribed = false;
  let elapsed = false;
  let loading = false;
  let loadAttempts = 0;

  function alreadySubscribed() {
    if (subscribed) return true;
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return !!saved && saved.subscribed === true;
    } catch (_) { return false; }
  }

  function dismissedRecently() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return !!saved && Number(saved.dismissedUntil) > Date.now();
    } catch (_) { return false; }
  }

  function canOpenAutomatically() {
    return !shown && !alreadySubscribed() && !dismissedRecently() &&
      (!promotions || promotions.canShow('newsletter'));
  }

  function dismissPopup() {
    if (!dialog || !dialog.open) return;
    try {
      const saved = JSON.parse(localStorage.getItem(key)) || {};
      if (!saved.subscribed) {
        saved.dismissedUntil = Date.now() + 7 * 24 * 60 * 60 * 1000;
        localStorage.setItem(key, JSON.stringify(saved));
      }
    } catch (_) { /* The current visit is still limited by session state. */ }
    closePopup();
  }

  function stopAutomaticOpening() {
    clearTimeout(timer);
    clearTimeout(retry);
    elapsed = false;
    promotions?.setNewsletterPending?.(false);
  }

  function rememberSubscription() {
    subscribed = true;
    try {
      localStorage.setItem(key, JSON.stringify({ subscribed: true }));
    } catch (_) { /* The preference still applies for this page. */ }
    stopAutomaticOpening();
  }

  function privacyReady() {
    const privacy = document.getElementById('cookieConsent');
    return !privacy || privacy.hidden && !privacy.open;
  }

  function busy() {
    if (document.visibilityState === 'hidden') return true;
    if (document.querySelector('dialog[open]')) return true;
    if (document.activeElement && document.activeElement.matches('input, textarea, select, [contenteditable="true"]')) return true;
    return Array.from(document.querySelectorAll('audio, video')).some(media => !media.paused && !media.ended && !media.muted);
  }

  function closePopup() {
    if (!dialog || !dialog.open) return;
    dialog.close();
    document.documentElement.classList.remove('darja-newsletter-open');
    if (form && origin) origin.insertBefore(form, nextSibling && nextSibling.parentNode === origin ? nextSibling : null);
    if (previousFocus && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
  }

  // A blue Tunisian door covers the book and opens when the window appears.
  function addDoor(target) {
    const book = target.querySelector('.darja-fb-book');
    if (!book || book.querySelector('.darja-fb-door')) return;
    const door = document.createElement('span');
    door.className = 'darja-fb-door';
    door.setAttribute('aria-hidden', 'true');
    door.innerHTML = '<i></i><i></i>';
    book.append(door);
    const cover = book.querySelector('img');
    if (cover) cover.loading = 'eager';
  }

  function createDialog() {
    dialog = document.createElement('dialog');
    dialog.id = 'darjaNewsletterDialog';
    dialog.className = 'darja-newsletter-dialog';
    dialog.setAttribute('aria-label', 'Get the free flipbook Darja in 60 Phrases');
    dialog.innerHTML = '<div class="darja-newsletter-bar"><img src="/images/full-logo.png" width="150" height="63" alt="Darja with Mongia"><button type="button" class="darja-newsletter-close" aria-label="Close newsletter signup" autofocus><span aria-hidden="true">×</span></button></div><div class="darja-newsletter-slot"></div><div class="darja-newsletter-fallback"><h2>Get the free flipbook</h2><p>60 everyday Tunisian Arabic phrases with audio, sent to your email.</p></div><p class="darja-newsletter-help"><a href="/newsletter.html" target="_blank" rel="noopener">Open the signup form in a new tab</a></p>';
    slot = dialog.querySelector('.darja-newsletter-slot');
    fallback = dialog.querySelector('.darja-newsletter-fallback');
    // Kit may finish initializing or replace its markup after the dialog opens.
    // Keep a useful signup route visible even when the embed is unavailable.
    new MutationObserver(updateFallback).observe(slot, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'data-format'] });
    dialog.querySelector('button').addEventListener('click', dismissPopup);
    dialog.addEventListener('cancel', event => { event.preventDefault(); dismissPopup(); });
    document.body.appendChild(dialog);
  }

  function usableForm(candidate) {
    return !!candidate && candidate.dataset.format === 'inline' &&
      !!candidate.querySelector('input[name="email_address"]') &&
      !!candidate.querySelector('button[type="submit"], button[data-element="submit"]') &&
      !candidate.hidden && getComputedStyle(candidate).display !== 'none';
  }

  function updateFallback() {
    const embedded = slot.querySelector(selector);
    const success = embedded && embedded.querySelector('.formkit-alert-success');
    const visible = usableForm(embedded) && embedded.getBoundingClientRect().height > 0 ||
      !!success && success.getBoundingClientRect().height > 0 && !!success.textContent.trim();
    if (fallback.hidden !== !!visible) fallback.hidden = !!visible;
  }

  function enhanceForm(candidate) {
    if (candidate.dataset.darjaEnhanced) return;
    candidate.dataset.darjaEnhanced = 'true';
    // Kit's script stores a visitor ID, so contact Kit only once someone uses the form.
    candidate.addEventListener('focusin', loadClient, { once: true });
    const input = candidate.querySelector('input[name="email_address"]');
    if (input) {
      input.type = 'email';
      input.autocomplete = 'email';
      input.inputMode = 'email';
    }
    const observer = new MutationObserver(() => {
      const success = candidate.querySelector('.formkit-alert-success');
      if (!success || !success.textContent.trim() || success.hidden || getComputedStyle(success).display === 'none') return;
      rememberSubscription();
      observer.disconnect();
      // Let the visitor read Kit's confirmation before returning to the page.
      if (dialog && dialog.open) {
        const notice = document.createElement('p');
        notice.className = 'darja-newsletter-notice';
        notice.setAttribute('role', 'status');
        notice.textContent = 'Check your email to confirm your subscription. Thank you!';
        document.body.appendChild(notice);
        setTimeout(closePopup, 2500);
        setTimeout(() => notice.remove(), 12000);
      }
    });
    observer.observe(candidate, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
  }

  function loadForm() {
    if (loading) return;
    loading = true;
    if (document.querySelector(selector)) return;
    const host = document.createElement('div');
    host.hidden = true;
    host.id = 'darjaNewsletterSource';
    host.innerHTML = formHTML;
    document.body.appendChild(host);
  }

  function loadClient() {
    if (clientLoading || !document.querySelector(selector)) return;
    clientLoading = true;
    // Optional enhancement handles Kit's confirmations. HTML POST still works
    // without this script; the script never creates or controls the form layout.
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://f.convertkit.com/ckjs/ck.5.js';
    document.body.appendChild(script);
  }

  function attemptOpen(manual = false) {
    if ((!manual && !canOpenAutomatically()) || !privacyReady() || typeof HTMLDialogElement === 'undefined') {
      if (!manual) stopAutomaticOpening();
      return false;
    }
    if (dialog && dialog.open) return true;
    if (busy()) {
      if (!manual) retry = setTimeout(() => attemptOpen(false), 2000);
      return false;
    }
    form = document.querySelector(selector);
    if (!usableForm(form)) {
      loadForm();
      form = document.querySelector(selector);
    }
    if (!usableForm(form)) {
      if (loadAttempts++ < 20) { retry = setTimeout(() => attemptOpen(manual), 1000); return false; }
      // Never open a header-only popup if an embed is blocked, stale or incomplete.
      form = null;
    }
    if (form) enhanceForm(form);
    // Do not interrupt a visitor who has already reached the inline signup form.
    const bounds = form && form.getBoundingClientRect();
    if (!manual && bounds && bounds.height > 0 && bounds.top < window.innerHeight && bounds.bottom > 0) {
      stopAutomaticOpening();
      return false;
    }
    if (!dialog) createDialog();
    origin = form && form.parentNode;
    nextSibling = form && form.nextSibling;
    previousFocus = document.activeElement;
    if (form) {
      slot.appendChild(form);
      addDoor(form);
    }
    dialog.showModal();
    shown = true;
    promotions?.markShown('newsletter');
    stopAutomaticOpening();
    updateFallback();
    document.documentElement.classList.add('darja-newsletter-open');
    return true;
  }

  function schedule() {
    if (!privacyReady()) {
      stopAutomaticOpening();
      closePopup();
      return;
    }
    if (signupPage || /placement-test\.html$/.test(location.pathname) || !canOpenAutomatically()) {
      stopAutomaticOpening();
      return;
    }
    clearTimeout(timer);
    clearTimeout(retry);
    elapsed = false;
    promotions?.setNewsletterPending?.(true);
    timer = setTimeout(() => { elapsed = true; attemptOpen(); }, 5000);
  }

  function init() {
    const privacy = document.getElementById('cookieConsent');
    if (privacy) new MutationObserver(schedule).observe(privacy, { attributes: true, attributeFilter: ['open', 'hidden'] });
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || link.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.hash !== '#newsletter' || !privacyReady()) return;
      if (attemptOpen(true)) event.preventDefault();
    });
    const forms = new MutationObserver(() => {
      const candidate = document.querySelector(selector);
      if (candidate) { enhanceForm(candidate); forms.disconnect(); }
    });
    forms.observe(document.body, { childList: true, subtree: true });
    const existing = document.querySelector(selector);
    if (existing) { enhanceForm(existing); forms.disconnect(); }
    document.addEventListener('visibilitychange', () => {
      if (elapsed && document.visibilityState === 'visible' && !(dialog && dialog.open)) {
        clearTimeout(retry);
        attemptOpen(false);
      }
    });
    window.addEventListener('storage', event => {
      if (event.key !== key || canOpenAutomatically()) return;
      stopAutomaticOpening();
      closePopup();
    });
    schedule();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
