const homeVideo = document.querySelector('[data-home-video]');

if (homeVideo) {
  const frame = homeVideo.querySelector('.home-video-frame');
  const preview = homeVideo.querySelector('.home-video-preview');
  const player = homeVideo.querySelector('.home-video-full');
  const play = homeVideo.querySelector('.home-video-play');
  const pause = homeVideo.querySelector('.home-video-pause');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const previewDelay = 3000;
  let visible = false;
  let pausedByVisitor = false;
  let previewBlocked = false;
  let previewFinished = false;
  let previewStarted = false;
  let previewStarting = false;
  let fullRequested = false;
  let previewTimer;

  function canPreviewAutomatically() {
    return visible && !document.hidden && !motion.matches &&
      !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType) &&
      !pausedByVisitor && !previewBlocked && !previewFinished && !fullRequested;
  }

  function clearPreviewTimer() {
    window.clearTimeout(previewTimer);
    previewTimer = undefined;
  }

  function labelPause(label) {
    pause.setAttribute('aria-label', label);
    pause.classList.toggle('is-paused', label === 'Resume preview');
  }

  function showPoster() {
    preview.pause();
    previewStarting = false;
    preview.hidden = true;
    pause.hidden = true;
    frame.classList.remove('preview-loading');
  }

  function blockPreview() {
    previewBlocked = true;
    previewStarting = false;
    clearPreviewTimer();
    showPoster();
    if (document.activeElement === pause) play.focus({ preventScroll: true });
  }

  function startPreview() {
    previewTimer = undefined;
    if (!canPreviewAutomatically()) return;
    if (!preview.getAttribute('src')) preview.src = preview.dataset.previewSrc;
    previewStarted = true;
    previewStarting = true;
    frame.classList.add('preview-loading');
    preview.hidden = false;
    preview.play().catch(error => {
      previewStarting = false;
      if (error.name !== 'AbortError' && !fullRequested) blockPreview();
    });
  }

  function updatePreview() {
    clearPreviewTimer();
    if (!canPreviewAutomatically()) {
      if (pausedByVisitor && visible && !document.hidden && !motion.matches &&
          !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType) &&
          !fullRequested && !previewFinished && previewStarted) {
        preview.pause();
        preview.hidden = false;
        pause.hidden = false;
        labelPause('Resume preview');
      } else {
        showPoster();
      }
      return;
    }

    if (!preview.paused || previewStarting) return;
    previewTimer = window.setTimeout(startPreview, previewDelay);
  }

  preview.addEventListener('playing', () => {
    previewStarting = false;
    if (!canPreviewAutomatically()) {
      showPoster();
      return;
    }
    frame.classList.remove('preview-loading');
    preview.hidden = false;
    pause.hidden = false;
    labelPause('Pause preview');
  });

  preview.addEventListener('ended', () => {
    previewFinished = true;
    clearPreviewTimer();
    showPoster();
    if (document.activeElement === pause) play.focus({ preventScroll: true });
    preview.removeAttribute('src');
    preview.load();
  });

  preview.addEventListener('error', blockPreview);

  pause.addEventListener('click', () => {
    if (previewFinished || fullRequested) return;
    if (pausedByVisitor) {
      pausedByVisitor = false;
      if (canPreviewAutomatically()) {
        preview.play().catch(error => {
          if (error.name !== 'AbortError') blockPreview();
        });
      } else {
        updatePreview();
      }
    } else {
      pausedByVisitor = true;
      preview.pause();
      labelPause('Resume preview');
    }
  });

  motion.addEventListener('change', updatePreview);
  connection?.addEventListener('change', updatePreview);
  document.addEventListener('visibilitychange', updatePreview);

  let observer;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .55;
      updatePreview();
    }, { threshold: .55 });
    observer.observe(frame);

    // The materials and the booking button move for a few seconds each time they come into view.
    new IntersectionObserver(([entry]) => {
      homeVideo.classList.toggle('is-alive', entry.isIntersecting);
    }, { threshold: .4 }).observe(homeVideo.querySelector('.home-video-materials'));
  }

  play.addEventListener('click', event => {
    if (fullRequested || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      !player.canPlayType('video/mp4')) return;
    event.preventDefault();
    fullRequested = true;
    clearPreviewTimer();
    observer?.disconnect();
    showPoster();
    preview.removeAttribute('src');
    preview.load();
    play.hidden = true;
    player.src = play.href;
    player.hidden = false;
    player.focus({ preventScroll: true });
    player.play().catch(() => {
      // The visible native controls let visitors retry if autoplay is blocked.
    });
  });

  player.addEventListener('error', () => {
    player.hidden = true;
    play.hidden = false;
    play.textContent = 'Open introduction video';
    play.removeAttribute('aria-label');
    play.focus({ preventScroll: true });
  });
}
