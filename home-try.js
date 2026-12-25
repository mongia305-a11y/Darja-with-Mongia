(() => {
  'use strict';

  // One-minute lesson on Home: listen, say it, answer.
  const lesson = document.querySelector('[data-try]');
  if (!lesson) return;
  const steps = [...lesson.querySelectorAll('[data-try-step]')];
  const labels = [...lesson.querySelectorAll('.try-steps li')];
  const hint = lesson.querySelector('.try-hint');
  const player = new Audio();
  let playing = null;

  function rest() {
    playing?.classList.remove('is-playing');
    playing = null;
  }

  function listen(button) {
    const again = playing === button;
    player.pause();
    rest();
    if (again) return;
    player.src = button.dataset.tryAudio;
    playing = button;
    button.classList.add('is-playing');
    player.play().catch(error => {
      if (error.name !== 'AbortError') rest();
    });
  }

  function show(index) {
    player.pause();
    rest();
    steps.forEach((step, order) => { step.hidden = order !== index; });
    labels.forEach((label, order) => {
      label.classList.toggle('is-done', order < index);
      if (order === index) label.setAttribute('aria-current', 'step');
      else label.removeAttribute('aria-current');
    });
    steps[index].querySelector('h3').focus({ preventScroll: true });
  }

  player.addEventListener('ended', rest);
  player.addEventListener('error', rest);

  lesson.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.tryAudio) listen(button);
    else if (button.classList.contains('try-next')) show(steps.indexOf(button.closest('[data-try-step]')) + 1);
    else if (button.dataset.tryAnswer === 'right') {
      show(steps.length - 1);
      listen(steps.at(-1).querySelector('.try-out .try-play'));
    } else if (button.dataset.tryAnswer) {
      button.classList.add('is-wrong');
      hint.textContent = `Almost! “${button.textContent}” means “${button.dataset.tryAnswer}” Try another one.`;
    }
  });
})();
