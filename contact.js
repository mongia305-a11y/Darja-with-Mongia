/* A letter to Mongia that rises out of an airmail envelope. No automatic pop-up. */
(() => {
  'use strict';
  if (document.getElementById('darja-contact-dialog')) return;
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('contact.css?v=3', document.currentScript.src).href;
  document.head.appendChild(stylesheet);
  const dialog = document.createElement('dialog');
  dialog.id = 'darja-contact-dialog';
  dialog.className = 'darja-contact-dialog';
  dialog.setAttribute('aria-labelledby', 'darja-contact-title');
  dialog.setAttribute('aria-describedby', 'darja-contact-intro');
  // One stamp per subject. The drawings are original.
  const stampEdge = '<rect class="stamp-edge" x="3" y="3" width="66" height="78"/><rect class="stamp-paper" x="3" y="3" width="66" height="78"/>';
  const stamps = [
    ['Lessons', 'Lessons', '<rect class="s-blue" x="9" y="9" width="54" height="66"/><circle class="s-sun" cx="36" cy="33" r="13"/><path class="s-plum" d="M13 45q12-6 23 2 11-8 23-2v21q-12-5-23 2-11-7-23-2z"/><path class="s-white" d="M16 43q11-5 20 2v19q-9-6-20-2zM56 43q-11-5-20 2v19q9-6 20-2z"/><path class="s-line" d="M20 49q6-1 12 2M20 55q6-1 12 2M52 49q-6-1-12 2M52 55q-6-1-12 2"/>'],
    ['Darja question', 'Darja', '<rect class="s-rose" x="9" y="9" width="54" height="66"/><path class="s-white" d="M22 18h28a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H36L25 65V54h-3a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z"/><path class="s-stroke" d="M19 29q8-6 13 0 3 6-6 7 9 0 8 7-3 7-15 2M39 28h14l-8 19"/>'],
    ['Just saying hello', 'Hello', '<rect class="s-sand" x="9" y="9" width="54" height="66"/><path class="s-blue" d="M9 58q14-8 27 0t27 0v17H9z"/><path class="s-plum" d="M14 27q9-2 15 6 9-15 23-14-1 4-5 6 7 1 8 7l5 2-5 3q-3 14-18 14-14 0-15-14-1-6-8-10z"/><path class="s-white" d="M30 35q11-1 15-9 3 14-9 16-6 0-6-7z"/><circle class="s-white" cx="51" cy="31" r="1.7"/><path class="s-white" d="M46 45h15v11H46z"/><path class="s-line" d="M46 45l7.500 6 7.500-6"/>']
  ];
  const stampSvg = art => `<svg viewBox="0 0 72 84" aria-hidden="true" focusable="false">${stampEdge}${art}</svg>`;
  dialog.innerHTML = `
    <div class="darja-letter-scene">
      <button type="button" class="darja-contact-close" aria-label="Close contact window">×</button>
      <form action="https://formsubmit.co/contact@darjawithmongia.com" method="post" accept-charset="UTF-8" target="_blank" rel="noopener">
        <div class="darja-letter">
          <h2 class="darja-letter-hello" id="darja-contact-title" tabindex="-1" autofocus>Asslema Mongia,</h2>
          <p class="darja-letter-intro" id="darja-contact-intro">Write to me about Tunisian Arabic, a lesson or the website. I usually reply within 2 business days (Monday–Friday).</p>
          <label class="darja-letter-label" for="darja-contact-message">Your message</label>
          <textarea id="darja-contact-message" name="message" rows="4" maxlength="10000" placeholder="I would like to ask you…" aria-describedby="darja-contact-word-count" required></textarea>
          <p class="darja-contact-word-count" id="darja-contact-word-count" aria-live="polite">0 / 500 words</p>
          <div class="darja-letter-from">
            <label for="darja-contact-name">Your name
              <input id="darja-contact-name" name="name" type="text" autocomplete="name" maxlength="100" required>
            </label>
            <label for="darja-contact-email">Your email, so I can write back
              <input id="darja-contact-email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" required>
            </label>
          </div>
        </div>
        <div class="darja-envelope">
          <fieldset class="darja-stamps">
            <legend>Pick a stamp <span>(if you like)</span></legend>
            ${stamps.map(([value, label, art]) => `<label class="darja-stamp"><input type="radio" name="about" value="${value}">${stampSvg(art)}<span>${label}</span></label>`).join('')}
          </fieldset>
          <div class="darja-envelope-send">
            <button class="darja-letter-send" type="submit">Send my letter</button>
            <p class="darja-contact-note">It is sent through FormSubmit in a new tab. Your email is only used to reply to you.</p>
          </div>
          <p class="darja-contact-email">Prefer email? <a href="mailto:contact@darjawithmongia.com">contact@darjawithmongia.com</a></p>
        </div>
        <input type="hidden" name="_subject" value="New message — Darja with Mongia">
        <input type="hidden" name="_template" value="table">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_next" value="https://darjawithmongia.com/message-sent.html">
        <input type="hidden" name="_replyto" value="">
        <input type="hidden" name="_url" value="">
        <input class="darja-contact-honey" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      </form>
      <div class="darja-sealed" hidden>
        <div class="darja-sealed-envelope" aria-hidden="true">
          <span class="darja-sealed-stamp"></span>
          <p>To Mongia<br>Darja with Mongia</p>
        </div>
        <p class="darja-contact-status" role="status" tabindex="-1"></p>
        <button type="button" class="darja-letter-back">Back to my letter</button>
        <p class="darja-contact-email">Or write to <a href="mailto:contact@darjawithmongia.com">contact@darjawithmongia.com</a></p>
      </div>
    </div>
  `;
  document.body.appendChild(dialog);
  document.querySelectorAll('[data-lesson-menu-nav]').forEach(nav => {
    const about = Array.from(nav.querySelectorAll('a')).find(link => /#about$/.test(link.getAttribute('href') || ''));
    if (!about || nav.querySelector('[data-contact-open]')) return;
    const link = document.createElement('a');
    link.href = 'mailto:contact@darjawithmongia.com';
    link.textContent = 'Contact';
    link.setAttribute('data-contact-open', '');
    about.insertAdjacentElement('afterend', link);
  });
  const triggers = document.querySelectorAll('[data-contact-open]');
  triggers.forEach(trigger => {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
  });
  let previousFocus;
  let previousOverflow;
  function openDialog(trigger) {
    if (dialog.open) return;
    previousFocus = trigger || document.activeElement;
    previousOverflow = document.documentElement.style.overflow;
    showLetter();
    dialog.showModal();
    // Start in the message with a mouse; on a touch screen that would open the keyboard over the letter.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) messageField.focus({ preventScroll: true });
    document.documentElement.style.overflow = 'hidden';
  }
  triggers.forEach(trigger => trigger.addEventListener('click', event => {
    event.preventDefault();
    openDialog(trigger);
  }));
  dialog.querySelector('.darja-contact-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = previousOverflow || '';
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  });
  const form = dialog.querySelector('form');
  const scene = dialog.querySelector('.darja-letter-scene');
  const sealed = dialog.querySelector('.darja-sealed');
  const status = dialog.querySelector('.darja-contact-status');
  const messageField = form.elements.message;
  const wordCounter = dialog.querySelector('.darja-contact-word-count');
  const maxWords = 500;
  function updateWordCount() {
    // Whitespace-separated words; support Arabic and Latin spelling with numbers.
    const words = messageField.value.match(/\S+/gu) || [];
    const count = words.filter(word => /[\p{L}\p{N}]/u.test(word)).length;
    const over = count > maxWords;
    const counterText = count + ' / ' + maxWords + ' words'
      + (over ? ' — Please shorten your message.' : '');
    if (wordCounter.textContent !== counterText) wordCounter.textContent = counterText;
    wordCounter.dataset.state = over ? 'error' : 'normal';
    messageField.setCustomValidity(over ? 'Please keep your message to 500 words or fewer.'
      : (messageField.value.trim() ? '' : 'Please fill in this field.'));
    if (over) messageField.setAttribute('aria-invalid', 'true');
    else messageField.removeAttribute('aria-invalid');
    return count;
  }
  messageField.addEventListener('input', updateWordCount);
  updateWordCount();
  let sealTimer;
  function showLetter() {
    clearTimeout(sealTimer);
    scene.classList.remove('is-folding');
    sealed.hidden = true;
    form.hidden = false;
  }
  function sealLetter() {
    const chosen = form.querySelector('.darja-stamp input:checked');
    dialog.querySelector('.darja-sealed-stamp').innerHTML = chosen ? chosen.parentElement.querySelector('svg').outerHTML : stampSvg(stamps[2][2]);
    scene.classList.add('is-folding');
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 60 : 650;
    sealTimer = setTimeout(() => {
      scene.classList.remove('is-folding');
      form.hidden = true;
      sealed.hidden = false;
      status.textContent = 'Your message is being sent in a new tab. When you see the thank-you page there, it has been sent. If no tab opened, use the email link below.';
      status.focus({ preventScroll: true });
      dialog.scrollTop = 0;
    }, wait);
  }
  dialog.querySelector('.darja-letter-back').addEventListener('click', () => {
    showLetter();
    messageField.focus();
  });
  form.elements.name.addEventListener('input', () => form.elements.name.setCustomValidity(''));
  // The site's security policy blocks background requests to FormSubmit, so the
  // browser submits the form itself in a new tab, like the lesson feedback forms.
  form.addEventListener('submit', event => {
    ['name', 'message'].forEach(name => {
      const field = form.elements[name];
      field.setCustomValidity(field.value.trim() ? '' : 'Please fill in this field.');
    });
    updateWordCount();
    if (!form.reportValidity() || form.elements._honey.value) {
      event.preventDefault();
      return;
    }
    form.elements._replyto.value = form.elements.email.value;
    form.elements._url.value = window.location.origin + window.location.pathname;
    const about = form.elements.about.value;
    form.elements._subject.value = 'New message' + (about ? ' (' + about + ')' : '') + ' — Darja with Mongia';
    sealLetter();
  });
  if (window.location.hash === '#contact') openDialog(triggers[0]);
})();
