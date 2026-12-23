// The journey around the level test. Questions, recordings and scoring live in placement-test.html;
// this file only reads them (questions, selectedAnswers, currentQuestion).
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const scene = byId('lt-scene');
  const audio = byId('question-audio');
  const listen = byId('lt-listen');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  const places = ['At the blue door', 'At the café', 'In the souk', 'By the sea'];
  // Where the picture stands: one step for each question, from the door to the beach.
  const start = 590, step = 121;

  // Each topic names what the question was about, without giving away its answer.
  const topics = [
    'A greeting', 'A number', 'What someone wants', 'The time',
    'A personal question', 'A reason', 'A daily habit', 'What someone eats',
    'A price', 'A bus time', 'A food order', 'A change of plans',
    'A decision between friends', 'The main message', 'A feeling', 'A reply to an invitation'
  ];

  const lessons = {
    'Pre-A1': ['/conversation-01-meeting-someone.html', 'Meeting Someone for the First Time'],
    'A1': ['/conversation-lesson-02.html', 'When You Don’t Understand'],
    'A2': ['/conversation-03-restaurant.html', 'At a Restaurant'],
    'B1': ['/conversation-03-restaurant.html', 'At a Restaurant'],
    'B2': ['/culture-lesson-01-traditional-clothing.html', 'Traditional Tunisian Clothing']
  };

  // The first words people read after the fireworks, for every level.
  const cheers = {
    'Pre-A1': ['Your Tunisian journey starts here!', 'Every speaker began with one first word. Shall we learn yours together?'],
    'A1': ['Your Tunisian journey has started!', 'Shall we take the next step together?'],
    'A2': ['You already understand everyday Tunisian!', 'Shall we turn it into real conversations together?'],
    'B1': ['You can follow Tunisian conversations!', 'Shall we get you joining in with confidence?'],
    'B2': ['You understand natural Tunisian Arabic!', 'Shall we make your speaking just as natural?']
  };

  let walking;
  function travel(position) {
    const target = String(start + step * position);
    if (scene.style.getPropertyValue('--lt-x') === target) return;
    scene.style.setProperty('--lt-x', target);
    scene.classList.add('is-walking');
    clearTimeout(walking);
    walking = setTimeout(() => scene.classList.remove('is-walking'), 1500);
  }

  /* Questions */
  function showPlace() {
    const stop = Math.floor(currentQuestion / 4);
    travel(currentQuestion);
    if (byId('lt-place').textContent !== places[stop]) byId('lt-place').textContent = places[stop];
    [...byId('lt-stops').children].forEach((item, index) => {
      item.classList.toggle('is-here', index === stop);
      item.classList.toggle('is-passed', index < stop);
    });
  }

  function showListening() {
    const playing = !audio.paused && !audio.ended;
    listen.classList.toggle('is-playing', playing);
    byId('lt-listen-label').textContent = playing ? 'Pause' : audio.ended ? 'Listen again' : 'Listen';
    const done = audio.duration ? audio.currentTime / audio.duration * 100 : 0;
    listen.style.setProperty('--lt-heard', audio.ended ? 0 : done);
  }

  listen.hidden = false;
  audio.classList.add('lt-hidden-player');
  listen.addEventListener('click', () => {
    if (audio.paused || audio.ended) audio.play().catch(() => {});
    else audio.pause();
  });
  ['play', 'pause', 'ended', 'timeupdate', 'emptied'].forEach(name => audio.addEventListener(name, showListening));

  byId('start-button').addEventListener('click', showPlace);
  byId('next-button').addEventListener('click', () => {
    showPlace();
    if (currentQuestion > 11) window.darjaFinale.prepare();
    // On a phone the next question can start under the menu bar.
    if (scene.getBoundingClientRect().top < 70) {
      window.scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' });
    }
  });
  byId('restart-button').addEventListener('click', () => {
    window.darjaFinale.stop();
    scene.classList.remove('is-night');
    byId('lt-sound').hidden = true;
    travel(0);
  });

  /* Result */
  byId('result-button').addEventListener('click', () => {
    travel(questions.length);
    const understood = topics.filter((topic, index) => selectedAnswers[index] === questions[index].correct);
    byId('lt-understood').hidden = understood.length === 0;
    byId('lt-understood-list').replaceChildren(...understood.map(topic => {
      const item = document.createElement('li');
      item.textContent = topic;
      return item;
    }));

    const [address, title] = lessons[byId('result-level').textContent];
    const link = byId('result-lesson-link');
    link.href = address;
    link.textContent = `Free lesson: ${title}`;
    byId('lt-share-status').textContent = '';

    const [begin, invite] = cheers[byId('result-level').textContent];
    byId('lt-cheer-start').textContent = begin;
    byId('lt-cheer-next').textContent = invite;
    byId('result-level').classList.toggle('is-long', byId('result-level').textContent.length > 2);
    scene.classList.add('is-night');
    byId('lt-sound').hidden = calm.matches;
    const still = calm.matches || document.documentElement.classList.contains('lt-still');
    window.darjaFinale.start(still);
  });

  /* Sharing: only the level is shared, never the answers. */
  const share = byId('lt-share');
  share.hidden = false;
  share.addEventListener('click', async () => {
    const level = `${byId('result-level').textContent} · ${byId('result-name').textContent}`;
    const url = 'https://darjawithmongia.com/placement-test.html';
    const text = `I travelled through Tunisia in the Tunisian Arabic level test. My level: ${level}. What is yours?`;
    const status = byId('lt-share-status');
    if (navigator.share) {
      try { await navigator.share({ title: 'Tunisian Arabic Level Test', text, url }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      status.textContent = 'Copied. You can paste it into a message or a post.';
    } catch (error) {
      status.textContent = `${text} ${url}`;
    }
  });

  /* The moving picture can be paused. */
  const pause = byId('lt-pause');
  pause.hidden = false;
  pause.addEventListener('click', () => {
    const still = document.documentElement.classList.toggle('lt-still');
    pause.setAttribute('aria-pressed', String(still));
    window.darjaFinale.pause(still);
  });

  const sound = byId('lt-sound');
  sound.addEventListener('click', () => {
    const muted = sound.classList.toggle('is-muted');
    sound.setAttribute('aria-pressed', String(muted));
    window.darjaFinale.mute(muted);
  });
})();
