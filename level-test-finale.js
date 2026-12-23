// The finale of the level test: fireworks over the sea, falling jasmine and tiles, and their sounds.
// Everything is drawn and played by the browser, except Mongia's short recording.
window.darjaFinale = (() => {
  'use strict';
  const canvas = document.getElementById('lt-sky');
  const pen = canvas.getContext('2d');
  const colors = ['#ff4f9a', '#ffc23d', '#3fb8ff', '#ff7a4a', '#4fe0a8', '#c58bff'];
  const gold = '#ffd98a';
  // When each rocket leaves (seconds), where it opens (share of the sky) and its shape.
  const show = [
    [0.1, 0.18, 0.28, 'round'], [0.5, 0.82, 0.22, 'round'], [1.2, 0.5, 0.16, 'star'], [1.6, 0.08, 0.5, 'round'],
    [2, 0.93, 0.48, 'star'], [2.5, 0.27, 0.22, 'flower'], [2.9, 0.73, 0.24, 'flower'], [3.4, 0.12, 0.2, 'willow'],
    [3.8, 0.88, 0.2, 'willow'], [4.3, 0.4, 0.14, 'round'], [4.7, 0.62, 0.18, 'star'], [5.1, 0.07, 0.42, 'flower'],
    [5.5, 0.92, 0.42, 'round'], [5.9, 0.24, 0.18, 'star'], [6.3, 0.77, 0.18, 'flower'], [6.8, 0.5, 0.15, 'willow'],
    [7.2, 0.1, 0.32, 'round'], [7.6, 0.9, 0.32, 'round'], [8, 0.2, 0.16, 'willow'], [8.4, 0.8, 0.16, 'willow'], [8.8, 0.5, 0.22, 'big']
  ];
  const flight = 0.75, showEnds = 10, calmEnds = 32;

  let width, height, sparks = [], rockets = [], clock = 0, last = 0, next = 0, frame = 0, nextCalm = showEnds + 1;
  let running = false, paused = false, inView = true, rain;

  /* Mongia's own "Mabrouk!" opens the finale */
  const voice = new Audio();
  voice.preload = 'auto';
  function prepare() { if (!voice.src) voice.src = '/audio/mabrouk.mp3'; }

  /* Sound */
  let audio, master, noise, muted = false;
  function openSound() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!audio) {
      audio = new Context();
      master = audio.createGain();
      const limiter = audio.createDynamicsCompressor();
      master.connect(limiter).connect(audio.destination);
      noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    // The fireworks stay soft until Mongia has finished speaking.
    master.gain.setValueAtTime(muted ? 0 : 0.16, audio.currentTime);
    if (!muted) {
      master.gain.setValueAtTime(0.16, audio.currentTime + 1.9);
      master.gain.linearRampToValueAtTime(0.55, audio.currentTime + 2.5);
    }
    audio.resume();
  }
  function hiss(when, length, volume, type, from, to) {
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = type;
    filter.frequency.setValueAtTime(from, when);
    filter.frequency.exponentialRampToValueAtTime(to, when + length);
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(when, Math.random());
    source.stop(when + length);
  }
  function tone(when, length, volume, from, to, shape = 'sine') {
    const source = audio.createOscillator(), gain = audio.createGain();
    source.type = shape;
    source.frequency.setValueAtTime(from, when);
    source.frequency.exponentialRampToValueAtTime(to, when + length);
    gain.gain.setValueAtTime(0.0008, when);
    gain.gain.exponentialRampToValueAtTime(volume, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + length);
    source.connect(gain).connect(master);
    source.start(when);
    source.stop(when + length + 0.02);
  }
  const whistle = () => tone(audio.currentTime, flight, 0.035, 700, 1900);
  function boom(shape) {
    const now = audio.currentTime, size = shape === 'big' ? 1.6 : 1;
    hiss(now, 0.9 * size, 0.5 * size, 'lowpass', 1500, 120);
    tone(now, 0.5 * size, 0.55, 105, 38);
    if (shape === 'willow' || shape === 'big') {
      for (let i = 0; i < 16; i += 1) hiss(now + 0.3 + Math.random() * 1.1, 0.04, 0.12, 'highpass', 3500, 5000);
    }
  }
  // A light darbuka rhythm and a few bells under the fireworks.
  function music() {
    const begin = audio.currentTime + 1, beat = 0.25;
    for (let bar = 0; bar < 4; bar += 1) {
      const at = begin + bar * 8 * beat;
      [0, 4].forEach(step => tone(at + step * beat, 0.28, 0.32, 150, 72));
      [1, 3, 6].forEach(step => hiss(at + step * beat, 0.07, 0.2, 'bandpass', 2600, 1900));
    }
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((pitch, i) => tone(begin + i * 0.18, 0.9, 0.09, pitch, pitch * 0.998, 'triangle'));
    [784, 1047, 1319, 1568].forEach((pitch, i) => tone(begin + 7.6 + i * 0.12, 1.3, 0.09, pitch, pitch * 0.998, 'triangle'));
  }
  const stamp = () => { tone(audio.currentTime, 0.3, 0.6, 130, 48); hiss(audio.currentTime, 0.12, 0.3, 'lowpass', 900, 200); };
  const sound = action => { if (audio && !muted) action(); };

  /* Drawing */
  function fit() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  // How far a spark of each shape flies in a given direction.
  const reach = {
    round: () => 0.45 + Math.random() * 0.55,
    big: () => 0.35 + Math.random() * 0.65,
    willow: () => 0.5 + Math.random() * 0.5,
    star: angle => { const part = Math.abs((angle / (Math.PI / 4)) % 1 - 0.5) * 2; return 0.62 + part * 0.38; },
    flower: angle => 0.35 + Math.abs(Math.cos(angle * 2.5)) * 0.65
  };

  function burst(x, y, shape, tint) {
    const small = width < 600;
    const size = Math.min(width * 0.3, height * 0.34) * (shape === 'big' ? 1.45 : 1);
    const count = Math.round((shape === 'big' ? 190 : shape === 'round' ? 110 : 96) * (small ? 0.75 : 1));
    const color = shape === 'willow' ? gold : colors[tint % colors.length];
    const second = shape === 'flower' ? gold : colors[(tint + 2) % colors.length];
    for (let i = 0; i < count; i += 1) {
      const angle = i / count * Math.PI * 2;
      const speed = reach[shape](angle) * size * 2.3;
      sparks.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        age: 0, life: (shape === 'willow' ? 2.3 : shape === 'big' ? 2 : 1.4) * (0.8 + Math.random() * 0.4),
        fall: shape === 'willow' ? 62 : 34, color: i % 3 ? color : second, wide: small ? 2.6 : 3.2
      });
    }
    // A small bright heart that softens quickly
    sparks.push({ x, y, vx: 0, vy: 0, age: 0, life: 0.4, fall: 0, color, wide: 0, glow: size * 0.55 });
  }

  function draw(step) {
    pen.globalCompositeOperation = 'destination-out';
    pen.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.0035, step)})`;
    pen.fillRect(0, 0, width, height);
    pen.globalCompositeOperation = 'lighter';
    pen.lineCap = 'round';

    rockets = rockets.filter(rocket => {
      rocket.age += step;
      const way = Math.min(rocket.age / flight, 1), eased = 1 - (1 - way) ** 2;
      const x = rocket.x + Math.sin(way * 9) * 2, y = height + (rocket.y - height) * eased;
      pen.globalAlpha = 0.9;
      pen.strokeStyle = gold;
      pen.lineWidth = 2.4;
      pen.beginPath();
      pen.moveTo(rocket.lastX ?? x, rocket.lastY ?? y);
      pen.lineTo(x, y);
      pen.stroke();
      rocket.lastX = x;
      rocket.lastY = y;
      if (way < 1) return true;
      burst(x, y, rocket.shape, rocket.tint);
      if (rocket.loud) sound(() => boom(rocket.shape));
      return false;
    });

    sparks = sparks.filter(spark => {
      spark.age += step;
      const left = 1 - spark.age / spark.life;
      if (left <= 0) return false;
      if (spark.glow) {
        const light = pen.createRadialGradient(spark.x, spark.y, 0, spark.x, spark.y, spark.glow);
        light.addColorStop(0, spark.color);
        light.addColorStop(1, 'transparent');
        pen.globalAlpha = left * 0.3;
        pen.fillStyle = light;
        pen.fillRect(spark.x - spark.glow, spark.y - spark.glow, spark.glow * 2, spark.glow * 2);
        return true;
      }
      const slow = Math.pow(0.07, step), x = spark.x, y = spark.y;
      spark.vx *= slow;
      spark.vy = spark.vy * slow + spark.fall * step * 2;
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
      pen.globalAlpha = Math.min(1, left * 1.7) * (left < 0.4 ? 0.55 + Math.random() * 0.45 : 1);
      pen.strokeStyle = spark.color;
      pen.lineWidth = spark.wide;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(spark.x, spark.y);
      pen.stroke();
      return true;
    });
    pen.globalAlpha = 1;
  }

  function launch(x, y, shape, tint, loud) {
    rockets.push({ x: width * x, y: height * y, shape, tint, loud, age: 0 });
    if (loud) sound(whistle);
  }

  function tick(time) {
    if (!running || paused || !inView) { frame = 0; return; }
    const step = Math.min((time - last) / 1000 || 0.016, 0.05);
    last = time;
    clock += step;
    while (next < show.length && clock >= show[next][0]) {
      launch(show[next][1], show[next][2], show[next][3], next, true);
      next += 1;
    }
    // After the show, a quiet firework now and then
    if (clock > nextCalm && clock < calmEnds) {
      launch(0.1 + Math.random() * 0.8, 0.15 + Math.random() * 0.2, ['round', 'flower', 'willow', 'star'][next % 4], next, false);
      next += 1;
      nextCalm = clock + 2.4;
    }
    draw(step);
    if (clock > calmEnds + 4) { stop(); return; }
    frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (running && !paused && inView && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  function dropRain() {
    rain = document.createElement('div');
    rain.className = 'lt-rain';
    rain.setAttribute('aria-hidden', 'true');
    const pieces = window.innerWidth < 600 ? 30 : 54;
    for (let i = 0; i < pieces; i += 1) {
      const piece = document.createElement('i');
      piece.className = ['is-jasmine', 'is-tile', 'is-petal'][i % 3];
      piece.style.left = `${(i * 61.8) % 100}%`;
      piece.style.animationDelay = `${1 + (i * 0.37) % 6}s`;
      piece.style.animationDuration = `${5 + (i * 7 % 10) * 0.3}s`;
      piece.style.setProperty('--sway', `${(i % 2 ? 1 : -1) * (30 + i * 13 % 60)}px`);
      rain.append(piece);
    }
    document.body.append(rain);
    const mine = rain;
    setTimeout(() => mine.remove(), 16000);
  }

  // For visitors who prefer less movement: a still picture of the fireworks, without sound
  function drawStill() {
    fit();
    [[0.2, 0.3, 'round'], [0.8, 0.26, 'star'], [0.5, 0.16, 'flower'], [0.08, 0.6, 'willow'], [0.92, 0.6, 'willow']]
      .forEach(([x, y, shape], i) => burst(width * x, height * y, shape, i));
    for (let i = 0; i < 26; i += 1) draw(0.016);
    sparks = [];
  }

  function start(still) {
    stop();
    fit();
    if (still) { setTimeout(drawStill, 150); return; }
    prepare();
    voice.currentTime = 0;
    voice.muted = muted;
    voice.play().catch(() => {});
    openSound();
    running = true;
    paused = false;
    clock = 0;
    next = 0;
    nextCalm = showEnds + 1;
    sound(music);
    setTimeout(() => { if (running) sound(stamp); }, 950);
    dropRain();
    wake();
  }
  function stop() {
    running = false;
    voice.pause();
    cancelAnimationFrame(frame);
    frame = 0;
    rockets = [];
    sparks = [];
    pen.clearRect(0, 0, canvas.width, canvas.height);
    rain?.remove();
    if (audio) { audio.close(); audio = null; }
  }
  function pause(value) {
    paused = value;
    if (value) voice.pause();
    else if (running && voice.currentTime > 0 && !voice.ended) voice.play().catch(() => {});
    if (audio) { if (value) audio.suspend(); else audio.resume(); }
    wake();
  }
  function mute(value) {
    muted = value;
    voice.muted = value;
    if (!audio) return;
    master.gain.cancelScheduledValues(audio.currentTime);
    master.gain.setValueAtTime(value ? 0 : 0.55, audio.currentTime);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { inView = entries[entries.length - 1].isIntersecting; wake(); }).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => { if (running) pause(document.hidden || document.documentElement.classList.contains('lt-still')); });
  window.addEventListener('resize', () => { if (running && canvas.clientWidth !== width) fit(); });

  return { prepare, start, stop, pause, mute };
})();
