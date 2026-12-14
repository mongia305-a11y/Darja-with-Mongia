const homeVideo = document.querySelector('[data-home-video]');

if (homeVideo) {
  const preview = homeVideo.querySelector('.home-video-preview');
  const player = homeVideo.querySelector('.home-video-full');
  const play = homeVideo.querySelector('.home-video-play');
  const pause = homeVideo.querySelector('.home-video-pause');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let visible = false;
  let pausedByVisitor = false;
  let previewBlocked = false;
  let fullRequested = false;

  function canPreview() {
    return visible && !document.hidden && !motion.matches &&
      !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType) &&
      !pausedByVisitor && !previewBlocked && !fullRequested;
  }

  function updatePreview() {
    if (!canPreview()) {
      preview.pause();
      return;
    }

    if (!preview.getAttribute('src')) preview.src = preview.dataset.previewSrc;
    preview.play().catch(error => {
      if (error.name !== 'AbortError') {
        previewBlocked = true;
        preview.hidden = true;
        pause.hidden = true;
      }
    });
  }

  preview.addEventListener('playing', () => {
    if (!canPreview()) {
      preview.pause();
      return;
    }
    preview.hidden = false;
    pause.hidden = false;
    pause.textContent = 'Pause preview';
  });

  preview.addEventListener('ended', () => {
    previewBlocked = true;
    preview.hidden = true;
    pause.hidden = true;
    if (document.activeElement === pause) play.focus({ preventScroll: true });
  });

  pause.addEventListener('click', () => {
    pausedByVisitor = !pausedByVisitor;
    pause.textContent = pausedByVisitor ? 'Resume preview' : 'Pause preview';
    updatePreview();
  });

  function hidePreviewForPreferences() {
    updatePreview();
    if (motion.matches || connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType)) {
      preview.hidden = true;
      pause.hidden = true;
    }
  }

  motion.addEventListener('change', hidePreviewForPreferences);
  connection?.addEventListener('change', hidePreviewForPreferences);
  document.addEventListener('visibilitychange', updatePreview);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .55;
    updatePreview();
  }, { threshold: .55 });
  observer.observe(preview.parentElement);

  play.addEventListener('click', event => {
    if (fullRequested || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      !player.canPlayType('video/mp4')) return;
    event.preventDefault();
    fullRequested = true;
    observer.disconnect();
    preview.pause();
    preview.removeAttribute('src');
    preview.load();
    preview.hidden = true;
    pause.hidden = true;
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
