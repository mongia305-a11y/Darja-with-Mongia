(function () {
  'use strict';
  // Shows the agreed confirmation text after Kit accepts a signup on the flipbook offer form.
  // Kit's own script still submits the form; this file never sends data or contains the flipbook link.
  var MESSAGE = 'Thank you! Please check your inbox and confirm your email to open your free flipbook. ' +
    'If you cannot find the email, check your spam or promotions folder.';

  function watch(form) {
    var done = false;

    function update() {
      if (done) return;
      var success = form.querySelector('.formkit-alert-success, [data-element="success"]');
      if (!success) return;
      done = true;
      var hadFocus = form.contains(document.activeElement) || document.activeElement === document.body;
      success.textContent = MESSAGE;
      success.classList.add('darja-fb-success');
      success.setAttribute('role', 'status');
      success.setAttribute('tabindex', '-1');
      var fields = form.querySelector('[data-element="fields"]');
      var note = form.querySelector('.darja-fb-note');
      if (fields) fields.hidden = true;
      if (note) note.hidden = true;
      // Keep keyboard and screen-reader users on the confirmation instead of losing focus.
      if (hadFocus) {
        try { success.focus({ preventScroll: true }); } catch (_) { success.focus(); }
      }
    }

    new MutationObserver(update).observe(form, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden']
    });
    update();
  }

  function init() {
    var form = document.querySelector('form[data-darja-flipbook-offer]');
    if (form) watch(form);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
