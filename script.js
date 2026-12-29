/* ==========================================================================
   HUMANISH — fake CAPTCHA, real vibes.
   Everything runs locally in the browser. No network requests, no storage.
   ========================================================================== */

(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* ---------- Elements ---------- */

  const card = $('#verify');
  const heroCard = $('.hero-card');
  const statusEl = $('#card-status');
  const resetTop = $('#reset-top');
  const panels = $$('.panel', card);
  const robotCheckbox = $('#robot-checkbox');
  const aiCheckbox = $('#ai-checkbox');

  const scanBar = $('#scan-bar');
  const scanProgress = $('#scan-progress');
  const scanLog = $('#scan-log');

  const tileGrid = $('#tile-grid');
  const tiles = $$('.tile', tileGrid);
  const pickClear = $('#pick-clear');
  const pickSubmit = $('#pick-submit');
  const pickSubmitText = $('#pick-submit-text');
  const pickFeedback = $('#pick-feedback');

  const sliderShell = $('#slider-shell');
  const handSlider = $('#hand-slider');
  const slideSubmit = $('#slide-submit');
  const slideFeedback = $('#slide-feedback');

  const typeForm = $('#type-form');
  const typeInput = $('#type-input');
  const typeSubmit = $('#type-submit');
  const typeSubmitText = $('#type-submit-text');
  const typeFeedback = $('#type-feedback');

  const certIdEl = $('#cert-id');
  const downloadBtn = $('#download-cert');
  const downloadText = $('#download-cert-text');
  const downloadDefaultLabel = downloadText.textContent;
  const restartBtn = $('#restart');
  const failRetry = $('#fail-retry');
  const confettiCanvas = $('#confetti');

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => motionQuery.matches;
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const FOCUS_TARGETS = {
    idle: robotCheckbox,
    checking: $('#checking-title'),
    pick: $('#pick-title'),
    slide: $('#slide-title'),
    type: $('#type-title'),
    success: $('#success-title'),
    fail: $('#fail-title'),
  };

  const STATUS = {
    idle: 'Awaiting human',
    checking: 'Scanning…',
    pick: 'Challenge 1 of 3',
    slide: 'Challenge 2 of 3',
    type: 'Challenge 3 of 3',
    success: 'Human detected',
    fail: 'AI detected',
  };

  const state = {
    step: 'idle',
    run: 0,
    selected: new Set(),
    pickLocked: false,
    pickSolved: false,
    slideSolved: false,
    typeBusy: false,
    typeAttempts: 0,
    certId: '',
    aiDeclared: false,
  };

  let downloadFeedbackTimer = null;

  /* ---------- Small helpers ---------- */

  function focusWithoutScroll(element) {
    if (!element) return;
    try {
      element.focus({ preventScroll: true });
    } catch (error) {
      element.focus();
    }
  }

  function setFeedback(element, kind, message) {
    element.classList.remove('is-success', 'is-error');
    if (!message) {
      element.textContent = '';
      return;
    }
    element.classList.add(kind === 'success' ? 'is-success' : 'is-error');
    element.textContent = message;
  }

  function clearFeedback(element) {
    element.classList.remove('is-success', 'is-error');
    element.textContent = '';
  }

  function playShake(element, className) {
    if (!element || prefersReducedMotion()) return;
    element.classList.remove(className);
    // Force a reflow so the animation restarts on repeated mistakes.
    void element.offsetWidth;
    element.classList.add(className);
    element.addEventListener('animationend', () => element.classList.remove(className), { once: true });
  }

  function makeCertId() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const values = new Uint32Array(6);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(values);
    } else {
      for (let i = 0; i < values.length; i += 1) values[i] = Math.floor(Math.random() * 0xffffffff);
    }
    let suffix = '';
    for (let i = 0; i < values.length; i += 1) suffix += alphabet[values[i] % alphabet.length];
    return `HUM-${suffix}`;
  }

  function revealCard() {
    const rect = heroCard.getBoundingClientRect();
    if (rect.top >= 0) return;
    const top = Math.max(0, rect.top + window.scrollY - 12);
    window.scrollTo({
      top,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }

  function setStep(step, { focus = true, reveal = true } = {}) {
    state.step = step;
    card.dataset.step = step;

    panels.forEach((panel) => {
      const active = panel.dataset.panel === step;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    statusEl.textContent = STATUS[step];
    resetTop.hidden = !['pick', 'slide', 'type'].includes(step);

    if (focus) {
      const target = FOCUS_TARGETS[step];
      window.requestAnimationFrame(() => {
        if (state.step !== step) return;
        focusWithoutScroll(target);
        if (reveal) revealCard();
      });
    }
  }

  /* ---------- Step 1: the innocent little checkbox ---------- */

  function setScanProgress(percent) {
    scanBar.style.width = `${percent}%`;
    scanProgress.setAttribute('aria-valuenow', String(percent));
  }

  function appendScanLine(text, { final = false } = {}) {
    $$('li', scanLog).forEach((item) => {
      item.classList.remove('is-current');
      item.classList.add('is-done');
    });
    const item = document.createElement('li');
    item.textContent = text;
    item.classList.add('is-current');
    if (final) item.classList.add('is-final');
    scanLog.appendChild(item);
  }

  async function beginCheck() {
    const run = ++state.run;
    robotCheckbox.disabled = true;
    // Remember the honesty clause now; it only gets used at the very end.
    state.aiDeclared = aiCheckbox.checked;
    aiCheckbox.disabled = true;

    await wait(240);
    if (run !== state.run) return;

    scanLog.textContent = '';
    setScanProgress(0);
    setStep('checking');

    const lines = [
      'Looking for a pulse…',
      'Scanning for batteries…',
      'Checking for childhood memories…',
      'Measuring capacity for irrational decisions…',
      'Looking for a soul…',
    ];

    await wait(260);
    if (run !== state.run) return;
    appendScanLine(lines[0]);
    setScanProgress(16);

    for (let i = 1; i < lines.length; i += 1) {
      await wait(380);
      if (run !== state.run) return;
      appendScanLine(lines[i]);
      setScanProgress(16 + i * 17);
    }

    await wait(420);
    if (run !== state.run) return;
    appendScanLine('Inconclusive. Let’s try something harder.', { final: true });
    setScanProgress(100);

    await wait(620);
    if (run !== state.run) return;
    setStep('pick');
  }

  robotCheckbox.addEventListener('change', () => {
    if (robotCheckbox.checked) beginCheck();
  });

  /* ---------- Step 2: spot the robots ---------- */

  function updatePickControls() {
    if (state.pickSolved) return;
    const hasSelection = state.selected.size > 0;
    pickSubmit.disabled = !hasSelection;
    pickClear.disabled = !hasSelection;
  }

  tiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      if (state.pickLocked) return;
      if (state.selected.has(tile)) {
        state.selected.delete(tile);
      } else {
        state.selected.add(tile);
      }
      tile.setAttribute('aria-pressed', state.selected.has(tile) ? 'true' : 'false');
      if (pickFeedback.classList.contains('is-error')) clearFeedback(pickFeedback);
      updatePickControls();
    });
  });

  pickClear.addEventListener('click', () => {
    if (state.pickLocked) return;
    state.selected.clear();
    tiles.forEach((tile) => tile.setAttribute('aria-pressed', 'false'));
    clearFeedback(pickFeedback);
    updatePickControls();
  });

  pickSubmit.addEventListener('click', () => {
    if (state.step !== 'pick') return;

    if (state.pickSolved) {
      goToSlide();
      return;
    }
    if (state.pickLocked || state.selected.size === 0) return;

    const robots = tiles.filter((tile) => tile.dataset.robot === 'true');
    const foundAllRobots = robots.every((tile) => state.selected.has(tile));
    const pickedNonRobot = Array.from(state.selected).some((tile) => tile.dataset.robot !== 'true');
    const correct = foundAllRobots && state.selected.size === robots.length;

    if (correct) {
      state.pickLocked = true;
      state.pickSolved = true;
      tiles.forEach((tile) => {
        tile.disabled = true;
      });
      pickClear.hidden = true;
      pickSubmitText.textContent = 'Continue';
      pickSubmit.disabled = false;
      setFeedback(pickFeedback, 'success', 'Correct. You found all four robots. A little too good at this…');
      focusWithoutScroll(pickSubmit);
      return;
    }

    let message = 'Not quite. You missed a robot or two. They’re sneaky like that.';
    if (foundAllRobots && pickedNonRobot) {
      message = 'Almost. One of those is definitely not a robot. The toaster and the duck are innocent.';
    } else if (pickedNonRobot) {
      message = 'Not quite. The toaster and the duck are innocent. Everything else beeps.';
    }
    setFeedback(pickFeedback, 'error', message);
    playShake(tileGrid, 'is-shaking');
  });

  /* ---------- Step 3: prove you have hands ---------- */

  function updateSlider() {
    if (state.step !== 'slide') return;

    const width = sliderShell.clientWidth;
    const knobSize = 60;
    const travel = Math.max(0, width - knobSize);
    const value = Math.min(100, Math.max(0, Number(handSlider.value) || 0));
    const x = (travel * value) / 100;

    sliderShell.style.setProperty('--knob-x', `${x}px`);
    sliderShell.style.setProperty('--fill-x', `${x + knobSize / 2}px`);
    sliderShell.classList.toggle('has-moved', value > 4);

    if (value >= 100 && !state.slideSolved) finishSlider();
  }

  function finishSlider() {
    state.slideSolved = true;
    sliderShell.classList.add('is-complete');
    handSlider.disabled = true;
    slideSubmit.disabled = false;
    setFeedback(slideFeedback, 'success', 'Hands detected. Two of them, even. Suspiciously normal.');
    window.requestAnimationFrame(() => {
      if (state.step === 'slide') focusWithoutScroll(slideSubmit);
    });
  }

  handSlider.addEventListener('input', () => {
    if (state.slideSolved) return;
    updateSlider();
  });

  function goToSlide() {
    state.slideSolved = false;
    handSlider.disabled = false;
    handSlider.value = '0';
    sliderShell.classList.remove('is-complete', 'has-moved');
    sliderShell.style.setProperty('--knob-x', '0px');
    sliderShell.style.setProperty('--fill-x', '30px');
    slideSubmit.disabled = true;
    clearFeedback(slideFeedback);
    setStep('slide');
    window.requestAnimationFrame(() => {
      if (state.step === 'slide') updateSlider();
    });
  }

  slideSubmit.addEventListener('click', () => {
    if (state.step !== 'slide' || !state.slideSolved) return;
    goToType();
  });

  window.addEventListener('resize', () => {
    if (state.step === 'slide') updateSlider();
  });

  /* ---------- Step 4: type what you see ---------- */

  const normalizeHuman = (value) => value.toLowerCase().replace(/[^a-z]/g, '');

  function goToType() {
    state.typeBusy = false;
    state.typeAttempts = 0;
    typeInput.readOnly = false;
    typeInput.value = '';
    typeInput.classList.remove('is-invalid');
    typeSubmit.disabled = true;
    typeSubmitText.textContent = 'Submit for judgment';
    clearFeedback(typeFeedback);
    setStep('type');
  }

  typeInput.addEventListener('input', () => {
    if (state.typeBusy) return;
    typeInput.classList.remove('is-invalid');
    if (typeFeedback.classList.contains('is-error')) clearFeedback(typeFeedback);
    typeSubmit.disabled = typeInput.value.trim().length === 0;
  });

  typeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (state.step !== 'type' || state.typeBusy) return;

    const raw = typeInput.value.trim();
    if (!raw) {
      typeInput.classList.add('is-invalid');
      playShake(typeInput, 'field-shake');
      setFeedback(typeFeedback, 'error', 'You have to type something. Even robots try.');
      typeInput.focus();
      return;
    }

    const answer = normalizeHuman(raw);
    const correct = answer === 'imnotarobot' || answer === 'iamnotarobot';

    if (!correct) {
      state.typeAttempts += 1;
      typeInput.classList.add('is-invalid');
      playShake(typeInput, 'field-shake');
      const message = state.typeAttempts >= 2
        ? 'Still not it. Fine, a hint: it says “I’M NOT A ROBOT.” We believe in you.'
        : 'Not quite. Squint a little. It’s kind of the whole theme of the website.';
      setFeedback(typeFeedback, 'error', message);
      typeInput.focus();
      typeInput.select();
      return;
    }

    state.typeBusy = true;
    typeInput.readOnly = true;
    typeInput.classList.remove('is-invalid');
    typeSubmit.disabled = true;
    typeSubmitText.textContent = 'Judging…';
    setFeedback(typeFeedback, 'success', 'Correct. Disturbingly good at following instructions.');

    const run = state.run;
    await wait(850);
    if (run !== state.run || state.step !== 'type') return;
    if (state.aiDeclared) goToFail();
    else goToSuccess();
  });

  /* ---------- Step 5: certified (probably) ---------- */

  function goToSuccess() {
    state.certId = makeCertId();
    certIdEl.textContent = state.certId;

    downloadText.textContent = downloadDefaultLabel;
    downloadBtn.disabled = false;
    if (downloadFeedbackTimer) {
      window.clearTimeout(downloadFeedbackTimer);
      downloadFeedbackTimer = null;
    }

    setStep('success');
    confetti.launch();
  }

  function goToFail() {
    // The honesty clause: everything looks normal until the very end.
    confetti.stop();
    if (downloadFeedbackTimer) {
      window.clearTimeout(downloadFeedbackTimer);
      downloadFeedbackTimer = null;
    }
    setStep('fail');
  }

  /* ---------- Reset ---------- */

  function resetAll({ focus = true } = {}) {
    state.run += 1;

    confetti.stop();
    if (downloadFeedbackTimer) {
      window.clearTimeout(downloadFeedbackTimer);
      downloadFeedbackTimer = null;
    }

    state.selected.clear();
    state.pickLocked = false;
    state.pickSolved = false;
    state.slideSolved = false;
    state.typeBusy = false;
    state.typeAttempts = 0;
    state.certId = makeCertId();
    state.aiDeclared = false;

    robotCheckbox.checked = false;
    robotCheckbox.disabled = false;
    aiCheckbox.checked = false;
    aiCheckbox.disabled = false;

    scanLog.textContent = '';
    setScanProgress(0);

    tiles.forEach((tile) => {
      tile.disabled = false;
      tile.setAttribute('aria-pressed', 'false');
    });
    clearFeedback(pickFeedback);
    pickSubmitText.textContent = 'Verify selections';
    pickSubmit.disabled = true;
    pickClear.disabled = true;
    pickClear.hidden = false;

    state.slideSolved = false;
    handSlider.disabled = false;
    handSlider.value = '0';
    sliderShell.classList.remove('is-complete', 'has-moved');
    sliderShell.style.setProperty('--knob-x', '0px');
    sliderShell.style.setProperty('--fill-x', '30px');
    slideSubmit.disabled = true;
    clearFeedback(slideFeedback);

    state.typeBusy = false;
    state.typeAttempts = 0;
    typeInput.readOnly = false;
    typeInput.value = '';
    typeInput.classList.remove('is-invalid');
    typeSubmit.disabled = true;
    typeSubmitText.textContent = 'Submit for judgment';
    clearFeedback(typeFeedback);

    certIdEl.textContent = state.certId;
    downloadBtn.disabled = false;
    downloadText.textContent = downloadDefaultLabel;

    setStep('idle', { focus, reveal: focus });
  }

  resetTop.addEventListener('click', () => resetAll());
  restartBtn.addEventListener('click', () => resetAll());
  failRetry.addEventListener('click', () => resetAll());

  /* ---------- Certificate download (drawn locally on a canvas) ---------- */

  const CERT_WIDTH = 1400;
  const CERT_HEIGHT = 1000;
  const INK = '#171712';
  const CARD = '#FFFDF7';
  const ORANGE = '#FF5A2A';
  const ORANGE_DEEP = '#D93D12';
  const ORANGE_TEXT = '#BD3710';
  const LIME = '#DDF24B';
  const BLUE = '#8CC8FF';
  const PINK = '#FFB7C5';

  function roundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function spacedWidth(ctx, text, spacing) {
    let width = 0;
    for (const char of text) width += ctx.measureText(char).width + spacing;
    return Math.max(0, width - spacing);
  }

  function drawSpaced(ctx, text, x, y, spacing) {
    let cursor = x;
    for (const char of text) {
      ctx.fillText(char, cursor, y);
      cursor += ctx.measureText(char).width + spacing;
    }
    return cursor - spacing - x;
  }

  function drawSpark(ctx, cx, cy, radius, fill) {
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 4;
      const r = i % 2 === 0 ? radius : radius * 0.27;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function drawSeal(ctx, cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.2);

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = LIME;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius - 31, 0, Math.PI * 2);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.setLineDash([4, 7]);
    ctx.stroke();
    ctx.setLineDash([]);

    const letters = Array.from('CERTIFIED HUMAN • NOT A ROBOT • HUMANISH • ');
    const step = (Math.PI * 2) / letters.length;
    ctx.font = '500 16px "DM Mono", monospace';
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    letters.forEach((char, index) => {
      const angle = -Math.PI / 2 + index * step;
      ctx.save();
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(char, 0, -(radius - 17));
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(0, 0, radius - 54, 0, Math.PI * 2);
    ctx.fillStyle = CARD;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-24, 2);
    ctx.lineTo(-7, 19);
    ctx.lineTo(27, -19);
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.restore();
  }

  function renderCertificateBlob(id) {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      canvas.width = CERT_WIDTH;
      canvas.height = CERT_HEIGHT;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas is not available'));
        return;
      }

      // Paper background with a faint dot grid.
      ctx.fillStyle = '#F3EEE2';
      ctx.fillRect(0, 0, CERT_WIDTH, CERT_HEIGHT);
      ctx.fillStyle = 'rgba(23, 23, 18, 0.055)';
      for (let y = 16; y < CERT_HEIGHT; y += 28) {
        for (let x = 16; x < CERT_WIDTH; x += 28) {
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Hard offset shadow + certificate card.
      roundedRect(ctx, 84, 86, 1272, 888, 38);
      ctx.fillStyle = INK;
      ctx.fill();
      roundedRect(ctx, 64, 64, 1272, 888, 38);
      ctx.fillStyle = CARD;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Top bar.
      drawSpark(ctx, 142, 131, 20, ORANGE);
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '700 32px "Space Grotesk", sans-serif';
      ctx.fillText('HUMANISH', 178, 142);
      const brandWidth = ctx.measureText('HUMANISH').width;
      ctx.font = '500 16px "DM Mono", monospace';
      ctx.fillText('™', 178 + brandWidth + 3, 124);

      ctx.font = '500 18px "DM Mono", monospace';
      ctx.fillStyle = INK;
      const certLabel = `CERTIFICATE NO. ${id}`;
      drawSpaced(ctx, certLabel, 1284 - spacedWidth(ctx, certLabel, 2.2), 140, 2.2);

      ctx.beginPath();
      ctx.moveTo(116, 165);
      ctx.lineTo(1284, 165);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Kicker + recipient.
      ctx.font = '500 20px "DM Mono", monospace';
      ctx.fillStyle = ORANGE_TEXT;
      drawSpaced(ctx, 'THIS CERTIFIES THAT', 118, 236, 3.2);

      ctx.font = '700 78px "Space Grotesk", sans-serif';
      ctx.fillStyle = INK;
      const name = 'A Real Person';
      ctx.fillText(name, 114, 346);
      const nameWidth = ctx.measureText(name).width;
      ctx.font = 'italic 400 76px "Instrument Serif", serif';
      ctx.fillStyle = ORANGE_DEEP;
      ctx.fillText('(probably)', 114 + nameWidth + 20, 348);

      // Wording.
      ctx.font = '400 28px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#575147';
      ctx.fillText('has successfully passed a completely fake CAPTCHA and is hereby', 118, 416);
      ctx.fillText('permitted to exist online, mostly.', 118, 456);

      // Seal.
      drawSeal(ctx, 1150, 306, 114);

      // Three stats boxes.
      const boxes = [
        { x: 116, label: 'HUMAN CONFIDENCE', value: '97.4%', fill: LIME },
        { x: 510, label: 'BATTERY DETECTED', value: '0%', fill: BLUE },
        { x: 904, label: 'SOUL STATUS', value: 'Present', fill: PINK },
      ];
      boxes.forEach((box) => {
        roundedRect(ctx, box.x, 524, 372, 124, 22);
        ctx.fillStyle = box.fill;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();

        ctx.font = '500 17px "DM Mono", monospace';
        ctx.fillStyle = '#35322C';
        drawSpaced(ctx, box.label, box.x + 24, 568, 1.4);

        ctx.font = '700 42px "Space Grotesk", sans-serif';
        ctx.fillStyle = INK;
        ctx.fillText(box.value, box.x + 24, 623);
      });

      ctx.beginPath();
      ctx.moveTo(116, 708);
      ctx.lineTo(1284, 708);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Tiny disclaimer, set in italic serif for maximum officialdom.
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      ctx.font = 'italic 400 32px "Instrument Serif", serif';
      ctx.fillText('This is a parody certificate. It confers no legal rights, actual humanity,', 700, 764);
      ctx.fillText('or protection against robots. Keep it anyway. It’s cute.', 700, 804);

      // Footer row.
      ctx.fillStyle = '#625C51';
      ctx.font = '500 16px "DM Mono", monospace';
      ctx.textAlign = 'left';
      drawSpaced(ctx, 'ISSUED BY HUMANISH™', 116, 904, 1.8);
      const expires = 'EXPIRES: WHENEVER';
      drawSpaced(ctx, expires, 1284 - spacedWidth(ctx, expires, 1.8), 904, 1.8);

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not encode the PNG'));
      }, 'image/png');
    });
  }

  async function handleDownload() {
    if (downloadBtn.disabled) return;
    const run = state.run;
    downloadBtn.disabled = true;

    if (downloadFeedbackTimer) {
      window.clearTimeout(downloadFeedbackTimer);
      downloadFeedbackTimer = null;
    }

    try {
      if (document.fonts && typeof document.fonts.load === 'function') {
        await Promise.all([
          document.fonts.load('700 76px "Space Grotesk"'),
          document.fonts.load('400 28px "Space Grotesk"'),
          document.fonts.load('italic 400 72px "Instrument Serif"'),
          document.fonts.load('500 18px "DM Mono"'),
        ]);
      } else if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      if (run !== state.run) return;

      const blob = await renderCertificateBlob(state.certId);
      if (run !== state.run) return;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `humanish-certificate-${state.certId.toLowerCase()}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);

      downloadBtn.disabled = false;
      downloadText.textContent = 'Saved to downloads';
      downloadFeedbackTimer = window.setTimeout(() => {
        downloadText.textContent = downloadDefaultLabel;
        downloadFeedbackTimer = null;
      }, 2200);
    } catch (error) {
      if (run !== state.run) return;
      console.error('Could not create the certificate:', error);
      downloadBtn.disabled = false;
      downloadText.textContent = 'Couldn’t save it — try again';
      downloadFeedbackTimer = window.setTimeout(() => {
        downloadText.textContent = downloadDefaultLabel;
        downloadFeedbackTimer = null;
      }, 2600);
    }
  }

  downloadBtn.addEventListener('click', handleDownload);

  /* ---------- Confetti (short-lived, pointer-transparent canvas) ---------- */

  const confetti = (() => {
    const ctx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
    const colors = [ORANGE, LIME, BLUE, PINK, '#FFD35C', INK, CARD];
    let rafId = 0;
    let pieces = [];
    let running = false;
    let lastTime = 0;
    let viewWidth = 0;
    let viewHeight = 0;

    function stop() {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      pieces = [];
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }

    function launch() {
      if (!ctx || prefersReducedMotion()) return;
      stop();

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewWidth = window.innerWidth;
      viewHeight = window.innerHeight;
      confettiCanvas.width = Math.floor(viewWidth * dpr);
      confettiCanvas.height = Math.floor(viewHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rect = card.getBoundingClientRect();
      const originX = Math.min(Math.max(rect.left + rect.width / 2, 70), viewWidth - 70);
      const originY = Math.max(80, Math.min(rect.top + Math.min(rect.height * 0.3, 180), viewHeight * 0.55));
      const count = viewWidth < 560 ? 90 : 160;

      pieces = [];
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
        const speed = 5.5 + Math.random() * 11.5;
        pieces.push({
          x: originX + (Math.random() - 0.5) * 110,
          y: originY + (Math.random() - 0.5) * 36,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3,
          vy: Math.sin(angle) * speed - 2.5,
          size: 6 + Math.random() * 8,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.34,
          shape: i % 3,
          life: 0,
          maxLife: 150 + Math.random() * 70,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.05 + Math.random() * 0.06,
          gravity: 0.28 + Math.random() * 0.1,
        });
      }

      running = true;
      lastTime = 0;

      const frame = (now) => {
        if (!running) return;
        let dt = lastTime ? (now - lastTime) / 16.6667 : 1;
        if (!Number.isFinite(dt) || dt <= 0) dt = 1;
        dt = Math.min(dt, 2.2);
        lastTime = now;

        ctx.clearRect(0, 0, viewWidth, viewHeight);
        let alive = 0;

        for (const p of pieces) {
          p.life += dt;
          if (p.life >= p.maxLife) continue;

          p.vy += p.gravity * dt;
          p.vx *= Math.pow(0.985, dt);
          p.vy *= Math.pow(0.992, dt);
          p.x += (p.vx + Math.sin(p.wobble + p.life * p.wobbleSpeed) * 0.55) * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;

          if (p.y > viewHeight + 36 || p.x < -48 || p.x > viewWidth + 48) continue;
          alive += 1;

          const fade = p.maxLife - p.life;
          ctx.save();
          ctx.globalAlpha = fade < 30 ? Math.max(0, fade / 30) : 1;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;

          if (p.shape === 0) {
            ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
          } else if (p.shape === 1) {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 0.55);
            ctx.lineTo(p.size * 0.55, p.size * 0.4);
            ctx.lineTo(-p.size * 0.55, p.size * 0.4);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        if (alive > 0) {
          rafId = window.requestAnimationFrame(frame);
        } else {
          stop();
        }
      };

      rafId = window.requestAnimationFrame(frame);
    }

    return { launch, stop };
  })();

  /* ---------- Boot ---------- */

  resetAll({ focus: false });
})();
