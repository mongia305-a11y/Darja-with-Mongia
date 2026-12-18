(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Content stays visible at every point; entering the viewport adds a small cue.
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.dataset.darjaReveal = 'shown';
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

    document.querySelectorAll('.home-page main > :is(.darja-learning-path, .beginner-path, .benefits, .pocket-section, .podcast-section, .guide-feature)').forEach(section => {
      if (section.getBoundingClientRect().top < window.innerHeight) return;
      section.addEventListener('focusin', () => {
        section.dataset.darjaReveal = 'shown';
        reveal.unobserve(section);
      }, { once: true });
      reveal.observe(section);
    });

    const stats = document.querySelector('.hero-teaching-stats');
    if (stats) {
      const showStats = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        stats.classList.add('darja-stats-seen');
        showStats.disconnect();
      }, { threshold: .2 });
      showStats.observe(stats);
    }
  }

  // Playback indicators follow media events, including buffering and completion.
  let recentControl = null;
  let recentControlAt = 0;
  let activeAudio = null;
  let activeControl = null;
  const audioStatus = document.createElement('span');
  audioStatus.className = 'darja-audio-status';
  audioStatus.setAttribute('role', 'status');
  audioStatus.setAttribute('aria-live', 'polite');
  audioStatus.setAttribute('aria-atomic', 'true');
  document.body.append(audioStatus);

  function announce(message) {
    audioStatus.textContent = message;
  }

  document.addEventListener('click', event => {
    const control = event.target.closest?.('button[data-say], button.listen-btn, button.icobtn, button.pbtn');
    if (!control) return;
    recentControl = control;
    recentControlAt = Date.now();
  }, true);

  function setAudioState(audio, state) {
    if (audio !== activeAudio) return;
    if (audio.dataset.darjaAudioState === state) return;
    audio.dataset.darjaAudioState = state;
    audio.closest('.audio-panel, .lesson-audio-line')?.setAttribute('data-darja-audio-state', state);
    activeControl?.setAttribute('data-darja-audio-state', state);
    announce(state === 'playing' ? 'Audio playing.' : 'Audio loading.');
  }

  function clearAudio(audio, outcome) {
    if (audio !== activeAudio) return;
    delete audio.dataset.darjaAudioState;
    audio.closest('.audio-panel, .lesson-audio-line')?.removeAttribute('data-darja-audio-state');
    activeControl?.removeAttribute('data-darja-audio-state');
    activeAudio = null;
    activeControl = null;
    announce(outcome === 'ended' ? 'Audio finished.' : outcome === 'error' ? 'Audio could not play.' : 'Audio paused.');
  }

  function onAudioPlay(event) {
    const audio = event.target;
    if (!(audio instanceof HTMLAudioElement)) return;
    if (activeAudio && activeAudio !== audio) {
      activeAudio.pause();
      clearAudio(activeAudio, 'pause');
    }
    activeAudio = audio;
    activeControl = recentControl?.isConnected && Date.now() - recentControlAt < 2000
      ? recentControl : null;
    recentControl = null;
    setAudioState(audio, 'buffering');
  }

  function onAudioPlaying(event) {
    if (event.target instanceof HTMLAudioElement) setAudioState(event.target, 'playing');
  }
  function onAudioWaiting(event) {
    if (event.target instanceof HTMLAudioElement) setAudioState(event.target, 'buffering');
  }
  function onAudioPause(event) {
    if (event.target instanceof HTMLAudioElement) {
      clearAudio(event.target, event.target.ended ? 'ended' : 'pause');
    }
  }
  function onAudioEnded(event) {
    if (event.target instanceof HTMLAudioElement) clearAudio(event.target, 'ended');
  }
  function onAudioError(event) {
    if (event.target instanceof HTMLAudioElement) clearAudio(event.target, event.type);
  }

  const audioEvents = {
    play: onAudioPlay,
    playing: onAudioPlaying,
    waiting: onAudioWaiting,
    stalled: onAudioWaiting,
    pause: onAudioPause,
    ended: onAudioEnded,
    emptied: onAudioError,
    error: onAudioError
  };
  for (const [type, handler] of Object.entries(audioEvents)) {
    document.addEventListener(type, handler, true);
  }

  // Lessons also play detached `new Audio()` objects. Their media events never
  // reach document, so observe those instances before their first play call.
  const observedDetachedAudio = new WeakSet();
  const nativePlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    if (this instanceof HTMLAudioElement && !this.isConnected && !observedDetachedAudio.has(this)) {
      observedDetachedAudio.add(this);
      for (const [type, handler] of Object.entries(audioEvents)) {
        this.addEventListener(type, handler);
      }
    }
    return nativePlay.apply(this, args);
  };
})();
