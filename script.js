document.addEventListener('DOMContentLoaded', () => {
  /* =========================================
     1. FLOATING HEARTS CANVAS
  ========================================= */
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor(burstX = null, burstY = null) {
      this.isBurst = burstX !== null;
      this.x = burstX ?? Math.random() * canvas.width;
      this.y = burstY ?? Math.random() * canvas.height;
      this.size = Math.random() * 10 + 6;
      this.speedY = this.isBurst ? (Math.random() - 0.7) * 8 : -(Math.random() * 0.7 + 0.3);
      this.speedX = this.isBurst ? (Math.random() - 0.5) * 8 : (Math.random() - 0.5) * 0.6;
      this.alpha = this.isBurst ? 1 : Math.random() * 0.45 + 0.15;
      this.color = ['#e05779', '#f2849e', '#d4a373', '#c94a6a'][Math.floor(Math.random() * 4)];
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.isBurst) {
        this.speedY += 0.15;
        this.alpha -= 0.015;
      } else if (this.y < -20) {
        this.y = canvas.height + 20;
        this.x = Math.random() * canvas.width;
      }
    }

    draw() {
      if (this.alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.translate(this.x, this.y);

      const s = this.size / 15;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-5 * s, -5 * s, -12 * s, 2 * s, 0, 12 * s);
      ctx.bezierCurveTo(12 * s, 2 * s, 5 * s, -5 * s, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 28; i++) {
    particles.push(new Particle());
  }

  function triggerHeartBurst(x, y, count = 45) {
    for (let i = 0; i < count; i++) {
      particles.push(new Particle(x, y));
    }
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => !p.isBurst || p.alpha > 0);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animateCanvas);
  }
  animateCanvas();

  /* =========================================
     2. TEDDY PASSWORD GATE LOGIC (DEFAULT: 230826)
  ========================================= */
  const DEFAULT_PIN = '230826';
  const RESET_CODE_WORD = 'love';

  let activePin = localStorage.getItem('sisterLovePin') || DEFAULT_PIN;
  let enteredPin = '';
  let angerLevel = 0;
  let hintStep = 0;
  let isTransitioning = false;

  const hints = [
  'Hint 1: Namma special marriage date ninaichu paaru (DDMMYY).',
  'Hint 2: Date-oda day 23.',
  'Hint 3: Month August (08).',
  `Hint 4: Ippo irukkura secret code ${activePin}!`
];

  const teddyContainer = document.getElementById('teddyContainer');
  const teddySpeech = document.getElementById('teddySpeech');
  const browLeft = document.getElementById('browLeft');
  const browRight = document.getElementById('browRight');
  const teddyMouth = document.getElementById('teddyMouth');
  const dots = document.querySelectorAll('#pinDots .dot');
  const hintBox = document.getElementById('hintBox');
  const lockScreen = document.getElementById('lockScreen');
  const journeyOverlay = document.getElementById('journeyOverlay');
  const mainSite = document.getElementById('mainSite');

  function refreshHints() {
    hints[3] = `Hint 4: Current secret code is ${activePin}!`;
  }

  function updateTeddyFace(mood, level = 0) {
    teddyContainer.className = 'teddy-wrapper';

    if (mood === 'neutral') {
      browLeft.setAttribute('y1', '74');
      browLeft.setAttribute('y2', '74');
      browRight.setAttribute('y1', '74');
      browRight.setAttribute('y2', '74');
      teddyMouth.setAttribute('d', 'M 88 120 Q 100 128 112 120');
    } else if (mood === 'happy') {
      teddyContainer.classList.add('state-happy');
      browLeft.setAttribute('y1', '70');
      browLeft.setAttribute('y2', '67');
      browRight.setAttribute('y1', '67');
      browRight.setAttribute('y2', '70');
      teddyMouth.setAttribute('d', 'M 84 117 Q 100 135 116 117');
    } else if (mood === 'angry') {
      const clamped = Math.min(6, Math.max(1, level));
      teddyContainer.classList.add(`anger-${clamped}`, 'shake');
      const tilt = clamped * 2.2;
      browLeft.setAttribute('y1', String(70 - tilt * 0.4));
      browLeft.setAttribute('y2', String(73 + tilt));
      browRight.setAttribute('y1', String(73 + tilt));
      browRight.setAttribute('y2', String(70 - tilt * 0.4));
      const frownDepth = 122 - clamped * 2.5;
      teddyMouth.setAttribute('d', `M 86 125 Q 100 ${frownDepth} 114 125`);
    }
  }

  function renderDots() {
    dots.forEach((dot, idx) => {
      dot.classList.remove('filled-ok', 'filled-bad');
      if (idx < enteredPin.length) {
        if (enteredPin[idx] === activePin[idx]) {
          dot.classList.add('filled-ok');
        } else {
          dot.classList.add('filled-bad');
        }
      }
    });
  }

  function handleDigitInput(num) {
    if (isTransitioning || enteredPin.length >= activePin.length) return;

    const currentIndex = enteredPin.length;
    enteredPin += num;
    renderDots();

    const isDigitCorrect = num === activePin[currentIndex];
    playNumberPressSound(isDigitCorrect, currentIndex);

    if (isDigitCorrect) {
      if (activePin.startsWith(enteredPin)) {
        angerLevel = Math.max(0, angerLevel - 1);
        updateTeddyFace('happy');
        const happyPhrases = [
  'Super start! Thodaru ♥',
  'Semma! Teddy-kku indha number romba pidichirukku!',
  'Paadhi vandhachu, thangam!',
  'Namma pathi unakku nalla theriyum! ✨',
  'Ore oru digit dhaan baaki!!',
  'YAY!! En manasa unlock pannitta! ♥'
];
        teddySpeech.textContent = happyPhrases[currentIndex];
      } else {
        teddySpeech.textContent = 'Right digit here, but an earlier one is wrong!';
      }
    } else {
      angerLevel++;
      updateTeddyFace('angry', angerLevel);
      const angryPhrases = [
  'Hmm? Indha digit seri dhaana? 🤨',
  'Hey! Thappu number! Teddy-kku kovam varudhu...',
  'Grr! Thirumba thappa? Yosichu podu! 😠',
  'Teddy kovathula red aaguraan!! Thappa podadha! 😡',
  'KAADHULA PUGAI VARUDHU!! Hint button use pannu! 🤬',
  'MAX KOVAM!! Reset panni code word podu! 🔥'
];
      teddySpeech.textContent = angryPhrases[Math.min(angerLevel - 1, angryPhrases.length - 1)];
    }

    if (enteredPin === activePin) {
      isTransitioning = true;
      updateTeddyFace('happy');
      triggerHeartBurst(window.innerWidth / 2, window.innerHeight / 2, 60);

      setTimeout(() => {
        journeyOverlay.classList.add('active');
      }, 900);

      setTimeout(() => {
        lockScreen.classList.add('unlocked');
        mainSite.classList.remove('locked');
        journeyOverlay.classList.remove('active');
        initRevealObserver();
      }, 3100);
    }
    // Check full 6-digit password match
    if (enteredPin.length === activePin.length && enteredPin === activePin) {
      isTransitioning = true;
      updateTeddyFace('happy');
      playMusicAfterFullPassword();
      triggerHeartBurst(window.innerWidth / 2, window.innerHeight / 2, 60);

      setTimeout(() => {
        journeyOverlay.classList.add('active');
      }, 900);

      setTimeout(() => {
        lockScreen.classList.add('unlocked');
        mainSite.classList.remove('locked');
        journeyOverlay.classList.remove('active');
        initRevealObserver();
      }, 3100);
    }
  }

  document.querySelectorAll('.key-btn[data-num]').forEach((btn) => {
    btn.addEventListener('click', () => handleDigitInput(btn.dataset.num));
  });

  document.getElementById('delBtn').addEventListener('click', () => {
    if (isTransitioning || enteredPin.length === 0) return;
    playBackspaceSound();
    enteredPin = enteredPin.slice(0, -1);
    renderDots();
    if (enteredPin.length === 0 && angerLevel === 0) {
      updateTeddyFace('neutral');
      teddySpeech.textContent = 'Enter our special 6-digit secret code!';
    }
  });

  document.getElementById('hintBtn').addEventListener('click', () => {
    refreshHints();
    hintBox.classList.add('visible');
    hintBox.textContent = hints[hintStep];
    hintStep = (hintStep + 1) % hints.length;
  });

  // Reset Button -> Verify Code Word ("love") -> Set New 6-Digit Password
  const resetModal = document.getElementById('resetModal');
  const codeStep = document.getElementById('codeStep');
  const newPassStep = document.getElementById('newPassStep');
  const codeWordInput = document.getElementById('codeWordInput');
  const newPinInput = document.getElementById('newPinInput');
  const resetError = document.getElementById('resetError');
  const newPinError = document.getElementById('newPinError');

  function closeResetModal() {
    resetModal.classList.remove('active');
  }

  document.getElementById('resetBtn').addEventListener('click', () => {
    codeWordInput.value = '';
    newPinInput.value = '';
    resetError.textContent = '';
    newPinError.textContent = '';
    codeStep.classList.remove('hidden-step');
    newPassStep.classList.add('hidden-step');
    resetModal.classList.add('active');
    setTimeout(() => codeWordInput.focus(), 100);
  });

  document.getElementById('cancelResetBtn').addEventListener('click', closeResetModal);
  document.getElementById('cancelNewPinBtn').addEventListener('click', closeResetModal);

  function verifyCodeWord() {
    const val = codeWordInput.value.trim().toLowerCase();
    if (val === RESET_CODE_WORD) {
      resetError.textContent = '';
      codeStep.classList.add('hidden-step');
      newPassStep.classList.remove('hidden-step');
      setTimeout(() => newPinInput.focus(), 100);
    } else {
      resetError.textContent = 'Thappana code word! "love" nu type pannunga.';
    }
  }

  function saveNewPassword() {
    const cleanPin = newPinInput.value.replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      newPinError.textContent = 'Kandippa 6 digits irukkanum.';
      return;
    }

    activePin = cleanPin;
    localStorage.setItem('sisterLovePin', activePin);
    refreshHints();

    enteredPin = '';
    angerLevel = 0;
    hintStep = 0;
    renderDots();
    hintBox.classList.remove('visible');
    hintBox.textContent = '';

    updateTeddyFace('happy');
    teddySpeech.textContent = 'Pudhu password set aayiduchu! Teddy ippo happy ♥';
    closeResetModal();
    triggerHeartBurst(window.innerWidth / 2, window.innerHeight * 0.35, 30);
  }

  document.getElementById('verifyCodeBtn').addEventListener('click', verifyCodeWord);
  codeWordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') verifyCodeWord();
  });

  document.getElementById('saveNewPinBtn').addEventListener('click', saveNewPassword);
  newPinInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveNewPassword();
  });

  /* =========================================
     3. SCROLL REVEAL OBSERVER
  ========================================= */
  function initRevealObserver() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  /* =========================================
     4. INTERACTIVE WAX-SEALED LOVE LETTER + MUSIC
  ========================================= */
  const waxSealBtn = document.getElementById('waxSealBtn');
  const envelopeFront = document.getElementById('envelopeFront');
  const letterPaper = document.getElementById('letterPaper');
  const closeLetterBtn = document.getElementById('closeLetterBtn');

  function playLetterOpenMusic() {
    try {
      const ctx = typeof getKeypadAudioCtx === 'function'
        ? getKeypadAudioCtx()
        : new (window.AudioContext || window.webkitAudioContext)();

      const now = ctx.currentTime;
      // Soft romantic major-9th arpeggio: C5, E5, G5, B5, D6
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];

      notes.forEach((freq, idx) => {
        const startTime = now + idx * 0.11;
        const duration = 0.85;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.14, startTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
      });
    } catch (_) {}
  }

  waxSealBtn?.addEventListener('click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);
    playLetterOpenMusic();

    envelopeFront.classList.add('breaking');
    setTimeout(() => {
      envelopeFront.style.display = 'none';
      envelopeFront.classList.remove('breaking');
      letterPaper.classList.add('open');
    }, 360);
  });

  closeLetterBtn?.addEventListener('click', () => {
    letterPaper.classList.remove('open');
    envelopeFront.style.display = 'flex';
  });

  /* =========================================
     5. 3D FLIP CARDS
  ========================================= */
  document.querySelectorAll('.flip-card').forEach((card) => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });

  /* =========================================
     6. CELEBRATORY SHOWER BUTTON
  ========================================= */
  document.getElementById('loveShowerBtn').addEventListener('click', () => {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        triggerHeartBurst(Math.random() * window.innerWidth, window.innerHeight * 0.6, 35);
      }, i * 180);
    }
  });

  /* =========================================
     7. PERSONALIZATION & LIVE COUNTER (2026-08-23)
  ========================================= */
  const defaultData = {
    husband: 'En Uyire',
    wife: 'உங்க செல்ல ராட்சசி! 😜❤️',
    date: '2026-08-23',
    letter:
      'வெளியில ரொம்ப அமைதியா, சீரியஸா இருக்கிற மாதிரி நடிக்கிறீங்க...\nஆனா என் மேல நீங்க வச்சிருக்கிற அந்தக் காதல் எனக்கு மட்டும்தான் தெரியும்! 😉❤️\n\nஆனா ஒன்னு... நீங்க எவ்வளவுதான் பிஸியா இருந்தாலும்,\nஎன் ஒரு பார்வையில உங்க மொத்த கவனத்தையும்\nஎன் பக்கம் திருப்புற மேஜிக் என்கிட்ட மட்டும்தான் இருக்கு! 😎✨\n\nநான் சும்மா கோபமா முகத்தைத் திருப்பிக்கிட்டா போதும்,\nபின்னாடியே வந்து என்னைக் கொஞ்சி, சமாதானப்படுத்துறதுல\nநீங்க பெரிய கில்லாடிதான்! 🙈❤️\n"உன்னைக் கட்டிக்கிட்டு நான் படுற பாடு இருக்கே..."னு\nநீங்க செல்லமா அலுத்துக்கும்போது, உங்களை இன்னும் வம்பிழுக்கணும்னு தோணுது! 😜\n\nநீங்க வெளியில எவ்வளவுதான் கெத்தா சுத்தினாலும்,\nவீட்டுக்குள்ள வந்தா என் வழிக்கு வந்துதான் ஆகணும்! 😎\nசீக்கிரம் வீட்டுக்கு வாங்க...\nஉங்களைத் தொல்லை பண்ணவும், உங்ககிட்ட செல்லமா சண்டை போடவும்,\nஉங்க தோள்ல சாஞ்சு கதை பேசவும் நான் வெயிட் பண்றேன்! ❤️✨'
  };

  let loveData = JSON.parse(localStorage.getItem('sisterLoveSite_v2')) || defaultData;

  function applyData() {
    document.getElementById('displayHusband').textContent = loveData.husband;
    document.getElementById('letterHusband').textContent = loveData.husband;
    document.getElementById('displayWife').textContent = loveData.wife;

    const formattedDate = new Date(loveData.date + 'T00:00:00').toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    document.getElementById('displayDateText').textContent = formattedDate;

    const letterBody = document.getElementById('letterBody');
    letterBody.innerHTML = loveData.letter
      .split('\n\n')
      .map((para) => `<p>${para.replace(/\n/g, '<br>')}</p>`)
      .join('');
  }

  function updateCounter() {
    const start = new Date(loveData.date + 'T00:00:00').getTime();
    const now = Date.now();
    const diff = Math.max(0, now - start);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById('days').textContent = days;
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
  }

  applyData();
  updateCounter();
  setInterval(updateCounter, 1000);

  // Personalize Modal Controls
  const modal = document.getElementById('customModal');
  document.getElementById('openCustomBtn').addEventListener('click', () => {
    document.getElementById('inputHusband').value = loveData.husband;
    document.getElementById('inputWife').value = loveData.wife;
    document.getElementById('inputDate').value = loveData.date;
    document.getElementById('inputLetter').value = loveData.letter;
    modal.classList.add('active');
  });

  document.getElementById('closeModalBtn').addEventListener('click', () => {
    modal.classList.remove('active');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });

  document.getElementById('customForm').addEventListener('submit', (e) => {
    e.preventDefault();
    loveData = {
      husband: document.getElementById('inputHusband').value.trim() || defaultData.husband,
      wife: document.getElementById('inputWife').value.trim() || defaultData.wife,
      date: document.getElementById('inputDate').value || defaultData.date,
      letter: document.getElementById('inputLetter').value.trim() || defaultData.letter
    };
    localStorage.setItem('sisterLoveSite_v2', JSON.stringify(loveData));
    applyData();
    updateCounter();
    modal.classList.remove('active');
    triggerHeartBurst(window.innerWidth / 2, window.innerHeight / 2, 50);
  });

  const pullUpBtn = document.getElementById('pullUpBtn');
  const loveTeddiesScene = document.getElementById('loveTeddiesScene');
  const letterSection = document.getElementById('letter-section');

  if (pullUpBtn && loveTeddiesScene && letterSection) {
    pullUpBtn.addEventListener('click', () => {
      loveTeddiesScene.classList.add('pulled');
      pullUpBtn.textContent = 'Letter-kku kootitu poren... ♥';

      const rect = loveTeddiesScene.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 35);

      setTimeout(() => {
        letterSection.scrollIntoView({ behavior: 'smooth' });
      }, 1150);

      setTimeout(() => {
        loveTeddiesScene.classList.remove('pulled');
        pullUpBtn.textContent = 'Keezha Vaanga ↑';
      }, 2800);
    });
  }

  /* =========================================
     LOOPING BGM (ONLY AFTER ALL 6 DIGITS MATCH)
  ========================================= */
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicLabel = document.getElementById('musicLabel');

  let isMusicPlaying = false;
  let allSixDigitsCorrect = false;

  if (bgMusic) {
    bgMusic.loop = true;
    bgMusic.volume = 0.65;
    bgMusic.pause();
    bgMusic.currentTime = 0;
  }

  function syncMusicUI(playing) {
    isMusicPlaying = playing;
    if (!musicToggleBtn || !musicLabel) return;
    if (playing) {
      musicToggleBtn.classList.add('playing');
      musicLabel.textContent = 'Playing';
    } else {
      musicToggleBtn.classList.remove('playing');
      musicLabel.textContent = 'Play';
    }
  }

  function playMusicAfterFullPassword() {
    if (enteredPin.length !== activePin.length || enteredPin !== activePin) return;
    allSixDigitsCorrect = true;
    if (!bgMusic) return;
    bgMusic.currentTime = 0;
    bgMusic.play().then(() => {
      syncMusicUI(true);
    }).catch(() => {
      syncMusicUI(false);
    });
  }

  function pauseBgm() {
    if (!bgMusic) return;
    bgMusic.pause();
    syncMusicUI(false);
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!allSixDigitsCorrect) return;
      if (isMusicPlaying) {
        pauseBgm();
      } else {
        bgMusic.play().then(() => syncMusicUI(true)).catch(() => {});
      }
    });
  }
  
  /* =========================================
     KEYPAD BUTTON PRESS SOUND (WEB AUDIO - LOUDER)
  ========================================= */
  let keypadAudioCtx = null;

  function getKeypadAudioCtx() {
    if (!keypadAudioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      keypadAudioCtx = new AudioContextClass();
    }
    if (keypadAudioCtx.state === 'suspended') {
      keypadAudioCtx.resume();
    }
    return keypadAudioCtx;
  }

  function playNumberPressSound(isCorrect = true, stepIndex = 0) {
    try {
      const ctx = getKeypadAudioCtx();
      const now = ctx.currentTime;

      if (isCorrect) {
        const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
        const freq = scale[Math.min(stepIndex, scale.length - 1)];

        // Main clear tone
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, now);
        osc1.frequency.exponentialRampToValueAtTime(freq * 1.04, now + 0.11);

        gain1.gain.setValueAtTime(0.001, now);
        gain1.gain.exponentialRampToValueAtTime(0.32, now + 0.01);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.19);

        // Soft upper shimmer for extra clarity on small speakers
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 2, now);

        gain2.gain.setValueAtTime(0.001, now);
        gain2.gain.exponentialRampToValueAtTime(0.14, now + 0.01);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now);
        osc2.stop(now + 0.13);
      } else {
        // Louder low buzz/bonk when a digit is wrong
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(125, now + 0.2);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.28, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
      }
    } catch (_) {}
  }

  function playBackspaceSound() {
    try {
      const ctx = getKeypadAudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.09);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.22, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch (_) {}
  }

  /* =========================================
     8. INTERACTIVE LOVE COUPONS
  ========================================= */
  const defaultCoupons = [
  { id: 'c1', badge: 'Eppo Venalum', title: 'Back & Shoulder Massage', desc: 'Work mudichu vandha apram 20 mins full relaxation massage.' },
  { id: 'c2', badge: 'Date Night', title: 'Movie & Snack Choice', desc: 'Movie, snacks, blanket ellame un choice dhaan—no complaints.' },
  { id: 'c3', badge: 'Morning Treat', title: 'Kaalai Coffee / Breakfast', desc: 'Anboda senju tharuven, koodave oru hug-um.' },
  { id: 'c4', badge: 'Sweet Escape', title: 'Long Drive & Dessert', desc: 'Nalla paatu, open road, unakku pidicha sweet.' }
];

  let redeemedIds = JSON.parse(localStorage.getItem('sisterLoveRedeemedCoupons')) || [];
  const couponsGrid = document.getElementById('couponsGrid');

  function renderCoupons() {
    if (!couponsGrid) return;
    couponsGrid.innerHTML = '';

    defaultCoupons.forEach((coupon) => {
      const isRedeemed = redeemedIds.includes(coupon.id);
      const card = document.createElement('div');
      card.className = `coupon-card${isRedeemed ? ' redeemed' : ''}`;
      card.innerHTML = `
        ${isRedeemed ? '<span class="redeemed-stamp">Redeemed ♥</span>' : ''}
        <span class="coupon-badge">${coupon.badge}</span>
        <h3>${coupon.title}</h3>
        <p>${coupon.desc}</p>
        <div class="coupon-status">${isRedeemed ? 'Tap again to unmark' : 'Tap to Redeem ♥'}</div>
      `;

      card.addEventListener('click', (e) => {
        if (redeemedIds.includes(coupon.id)) {
          redeemedIds = redeemedIds.filter((id) => id !== coupon.id);
        } else {
          redeemedIds.push(coupon.id);
          const rect = card.getBoundingClientRect();
          triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
        }
        localStorage.setItem('sisterLoveRedeemedCoupons', JSON.stringify(redeemedIds));
        renderCoupons();
      });

      couponsGrid.appendChild(card);
    });
  }
  renderCoupons();

  /* =========================================
     9. "OPEN WHEN..." MINI ENVELOPES
  ========================================= */
  const openWhenNotes = [
  {
    title: 'Enna Romba Miss Pannumbodhu',
    sub: 'Tap panni note paaru',
    msg: 'Kannu moodi oru deep breath edu—naan un kooda dhaan irukken. Seekiram serndhuduvaom, thangam. Eppovum un nenappula dhaan irukken. ♥'
  },
  {
    title: 'Romba Kashtama / Tough Day-ah Irukkumbodhu',
    sub: 'Tap panni note paaru',
    msg: 'Ellathayum thaniya sumakka vendam. Konjam relax pannu—nee evlo strong-nu enakku theriyum. Un mela enakku eppovum perumaiyum kaadhalum dhaan.'
  },
  {
    title: 'Sirikkanum-nu Thonumbodhu',
    sub: 'Tap panni note paaru',
    msg: 'Serious-ah irundhaalum, en paarvai-kku nee romba azhagu dhaan! Ippo oru sirippu kudu—adhu dhaan en favourite kaatchi!'
  }
];

  const envelopesRow = document.getElementById('envelopesRow');
  const openWhenModal = document.getElementById('openWhenModal');
  const openWhenTitle = document.getElementById('openWhenTitle');
  const openWhenMessage = document.getElementById('openWhenMessage');

  if (envelopesRow) {
    openWhenNotes.forEach((note) => {
      const env = document.createElement('div');
      env.className = 'mini-envelope';
      env.innerHTML = `
        <div class="env-seal-icon">✉</div>
        <h3>${note.title}</h3>
        <span>${note.sub}</span>
      `;
      env.addEventListener('click', () => {
        openWhenTitle.textContent = note.title;
        openWhenMessage.textContent = note.msg;
        openWhenModal.classList.add('active');
        const rect = env.getBoundingClientRect();
        triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 20);
      });
      envelopesRow.appendChild(env);
    });
  }

  function closeOpenWhen() {
    openWhenModal.classList.remove('active');
  }
  document.getElementById('closeOpenWhenBtn')?.addEventListener('click', closeOpenWhen);
  document.getElementById('doneOpenWhenBtn')?.addEventListener('click', closeOpenWhen);
  openWhenModal?.addEventListener('click', (e) => {
    if (e.target === openWhenModal) closeOpenWhen();
  });

  /* =========================================
     10. POLAROID MEMORY GALLERY
  ========================================= */
  const defaultPolaroids = [
  {
    image: 'img1.jpeg',
    placeholder: 'Memory 01 ♥',
    caption: 'Sivappu pookkal naduvula sirippu',
    date: 'Garden Memory',
    note: 'Suthi pookkal irundhaalum, frame-la romba azhagu nee dhaan.'
  },
  {
    image: 'img2.jpeg',
    placeholder: 'Memory 02 💍',
    caption: 'Marakka mudiyadha punidha naal',
    date: '23.08.2026',
    note: 'Namma rendu manasum onna serndha eppovum marakkaadha naal.'
  },
  {
    image: 'img3.jpeg',
    placeholder: 'Memory 03 ♥',
    caption: 'En favourite aal pakkathula',
    date: 'Sweet Moment',
    note: 'Un kooda irukkura simple naatkal kooda romba special.'
  },
  {
    image: 'img4.jpeg',
    placeholder: 'Memory 04 🌿',
    caption: 'Veyil-layum serndhu nadandha payanam',
    date: 'Day Out',
    note: 'Un kai pudichu nadakkum bodhu endha vazhiyum light-ah theriyum.'
  },
  {
    image: 'img5.jpeg',
    placeholder: 'Memory 05 ✨',
    caption: 'Maalai neram un kooda',
    date: '4:28 PM',
    note: 'Marakka koodadha oru azhagu maalai ninaivu.'
  },
  {
    image: 'img6.jpeg',
    placeholder: 'Memory 06 🙏',
    caption: 'Kovil aasirvadham & pudhu kolangal',
    date: 'Special Day',
    note: 'Namma vazhkai-la varura ovvoru aasirvadhamum nandri.'
  },
  {
    image: 'img7.jpeg',
    placeholder: 'Memory 07 ♥',
    caption: 'Anbana sirippu & santhosham',
    date: 'Cherished Day',
    note: 'Un sirippu dhaan ellame seri-nu solra en favourite signal.'
  }
];

  let polaroids = JSON.parse(localStorage.getItem('sisterLovePolaroids')) || defaultPolaroids;
  const polaroidGrid = document.getElementById('polaroidGrid');
  const polaroidModal = document.getElementById('polaroidModal');
  const polaroidForm = document.getElementById('polaroidForm');

  function renderPolaroids() {
    if (!polaroidGrid) return;
    polaroidGrid.innerHTML = '';

    polaroids.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'polaroid-card';
      const mediaHtml = item.image
        ? `<img src="${item.image}" alt="${item.caption}" />`
        : `<div class="polaroid-placeholder">${item.placeholder || '♥'}</div>`;

      card.innerHTML = `
        <div class="polaroid-frame">${mediaHtml}</div>
        <div class="polaroid-caption">${item.caption}</div>
        <div class="polaroid-date">${item.date}</div>
      `;
      polaroidGrid.appendChild(card);
    });
  }
  renderPolaroids();

  document.getElementById('openPolaroidModalBtn')?.addEventListener('click', () => {
    polaroidForm.reset();
    polaroidModal.classList.add('active');
  });

  document.getElementById('closePolaroidBtn')?.addEventListener('click', () => {
    polaroidModal.classList.remove('active');
  });

  polaroidModal?.addEventListener('click', (e) => {
    if (e.target === polaroidModal) polaroidModal.classList.remove('active');
  });

  function savePolaroidEntry(imageSrc, caption, date) {
    polaroids.unshift({
      image: imageSrc,
      placeholder: caption,
      caption,
      date
    });
    try {
      localStorage.setItem('sisterLovePolaroids', JSON.stringify(polaroids));
    } catch (_) {
      // If a large uploaded image exceeds localStorage quota, still display in current session
    }
    renderPolaroids();
    polaroidModal.classList.remove('active');
    triggerHeartBurst(window.innerWidth / 2, window.innerHeight / 2, 30);
  }

  polaroidForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('polaroidFile');
    const urlInput = document.getElementById('polaroidUrl').value.trim();
    const caption = document.getElementById('polaroidCaption').value.trim();
    const date = document.getElementById('polaroidDate').value.trim();

    if (fileInput.files && fileInput.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        savePolaroidEntry(ev.target.result, caption, date);
      };
      reader.readAsDataURL(fileInput.files[0]);
    } else {
      savePolaroidEntry(urlInput, caption, date);
    }
  });

  /* =========================================
     11. EDITABLE FUTURE BUCKET LIST & PROMISES
  ========================================= */
  const defaultBucketItems = [
  { id: 'b1', type: 'Bucket List', text: 'Kadal orathula serndhu sunrise paakanum', done: false },
  { id: 'b2', type: 'Promise', text: 'Porumaiyum anbhum oda eppovum kaadhu kuduthu keppen', done: false },
  { id: 'b3', type: 'Bucket List', text: 'Rendu perum mattum oru surprise weekend trip poganum', done: false },
  { id: 'b4', type: 'Promise', text: 'Kovam vandhaalum hug pannama thoonga maaten', done: false }
];

  let bucketItems = JSON.parse(localStorage.getItem('sisterLoveBucket')) || defaultBucketItems;
  const bucketListEl = document.getElementById('bucketList');
  const bucketForm = document.getElementById('bucketForm');

  function saveBucket() {
    localStorage.setItem('sisterLoveBucket', JSON.stringify(bucketItems));
  }

  function renderBucketList() {
    if (!bucketListEl) return;
    bucketListEl.innerHTML = '';

    bucketItems.forEach((item) => {
      const row = document.createElement('div');
      row.className = `bucket-item${item.done ? ' done' : ''}`;

      const main = document.createElement('div');
      main.className = 'bucket-main';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'bucket-check';
      checkbox.checked = item.done;
      checkbox.addEventListener('change', () => {
        item.done = checkbox.checked;
        saveBucket();
        renderBucketList();
        if (item.done) {
          const rect = row.getBoundingClientRect();
          triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
        }
      });

      const tag = document.createElement('span');
      tag.className = 'bucket-tag';
      tag.textContent = item.type;

      const textSpan = document.createElement('span');
      textSpan.className = 'bucket-text';
      textSpan.textContent = item.text;

      main.appendChild(checkbox);
      main.appendChild(tag);
      main.appendChild(textSpan);

      const actions = document.createElement('div');
      actions.className = 'bucket-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'icon-action-btn';
      editBtn.textContent = 'Edit';

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-action-btn';
      delBtn.textContent = '✕';

      editBtn.addEventListener('click', () => {
        if (editBtn.textContent === 'Edit') {
          const input = document.createElement('input');
          input.type = 'text';
          input.className = 'bucket-edit-input';
          input.value = item.text;
          main.replaceChild(input, textSpan);
          input.focus();
          editBtn.textContent = 'Save';

          const commitEdit = () => {
            const updated = input.value.trim();
            if (updated) {
              item.text = updated;
              saveBucket();
            }
            renderBucketList();
          };

          input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') commitEdit();
          });
          editBtn.onclick = commitEdit;
        }
      });

      delBtn.addEventListener('click', () => {
        bucketItems = bucketItems.filter((b) => b.id !== item.id);
        saveBucket();
        renderBucketList();
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      row.appendChild(main);
      row.appendChild(actions);
      bucketListEl.appendChild(row);
    });
  }
  renderBucketList();

  bucketForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const typeSelect = document.getElementById('bucketType');
    const textInput = document.getElementById('bucketInput');
    const val = textInput.value.trim();
    if (!val) return;

    bucketItems.unshift({
      id: 'b_' + Date.now(),
      type: typeSelect.value,
      text: val,
      done: false
    });
    saveBucket();
    renderBucketList();
    textInput.value = '';
    triggerHeartBurst(window.innerWidth / 2, window.innerHeight * 0.7, 20);
  });
  
  /* =========================================
     12. 10-CHECKPOINT HILLS CURVE ROAD (5s STOP PER POINT + CONTINUOUS BGM2)
  ========================================= */
  const checkpointsData = [
    {
      step: 'Point 01',
      title: 'Oruvarukkoruvar Theriyama Irundha Naatkal',
      desc: 'Rendu perum veru veru ulagathula, onna serndhu vara payanam innum theriyama irundha kaalam.',
      animClass: 'anim-1',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <circle class="dot-a" cx="22" cy="29" r="6" fill="#c94a6a" />
          <circle class="dot-b" cx="36" cy="29" r="6" fill="#d4a373" />
        </svg>`
    },
    {
      step: 'Point 02',
      title: 'Periya Response-kku Commit Aana Naal',
      desc: 'Namma future eppadi irukkum-nu theriyattiye, manasaara oru periya mudivu edutha tharunam.',
      animClass: 'anim-2',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <circle class="seal-ring" cx="29" cy="29" r="14" fill="none" stroke="#c94a6a" stroke-width="3" />
          <text x="29" y="34" text-anchor="middle" font-size="14" fill="#8e2443">✦</text>
        </svg>`
    },
    {
      step: 'Point 03',
      title: 'Konja Naatkal Dhaan Baaki',
      desc: 'Periya naal varappogudhu-nu nenachukitte odina naatkal—neram kitta vara vara thudippu.',
      animClass: 'anim-3',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <circle cx="29" cy="29" r="15" fill="#fdecef" stroke="#c94a6a" stroke-width="2.5" />
          <line class="tick-hand" x1="29" y1="29" x2="29" y2="17" stroke="#8e2443" stroke-width="3" stroke-linecap="round" />
          <circle cx="29" cy="29" r="2.8" fill="#c94a6a" />
        </svg>`
    },
    {
      step: 'Point 04',
      title: 'Rendu Uyirum Ondraana Naal (23.08.26)',
      desc: 'Rendu idhayamum onna serndhu ore uyira maarina antha punidha, marakka mudiyadha naal.',
      animClass: 'anim-4',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="54" height="54">
          <path class="merge-heart-left" d="M 22 36 C 12 29 10 20 17 17 C 20.5 15.8 22 18.5 22 20 C 22 18.5 23.5 15.8 27 17 C 34 20 32 29 22 36 Z" fill="#e0315a" />
          <path class="merge-heart-right" d="M 36 36 C 26 29 24 20 31 17 C 34.5 15.8 36 18.5 36 20 C 36 18.5 37.5 15.8 41 17 C 48 20 46 29 36 36 Z" fill="#c94a6a" />
          <path class="merged-glow" d="M 29 41 C 14 31 11 17 21 13 C 26 11 29 15 29 18 C 29 15 32 11 37 13 C 47 17 44 31 29 41 Z" fill="#e0315a" />
        </svg>`
    },
    {
      step: 'Point 05',
      title: 'Namma Life-a Enjoy Panra Naatkal',
      desc: 'Sirippu, kooda nadakkura payanam, chinna santhoshangal—ovvoru naalayum rasichu vazhrom.',
      animClass: 'anim-5',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <text class="joy-icon" x="29" y="36" text-anchor="middle" font-size="22" fill="#e0315a">♥</text>
        </svg>`
    },
    {
      step: 'Point 06',
      title: 'Chinna Sandai & Sellama Konjal',
      desc: 'Kovam vandhaalum konjam nerathula sirippa maarura namma cute moments.',
      animClass: 'anim-6',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <text class="wiggle-icon" x="29" y="35" text-anchor="middle" font-size="20">🌸</text>
        </svg>`
    },
    {
      step: 'Point 07',
      title: 'Pudhu Kanavugal & Payanangal',
      desc: 'Serndhu paakanum-nu ninaikura pudhu idangal, pudhu kadhaigal.',
      animClass: 'anim-7',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <text class="spin-icon" x="29" y="36" text-anchor="middle" font-size="20" fill="#c94a6a">✦</text>
        </svg>`
    },
    {
      step: 'Point 08',
      title: 'Kashtathulayum Thuna Nirkum Anbu',
      desc: 'Endha nerathulayum kai vidama kooda nikkura nambikkaiyum paasamum.',
      animClass: 'anim-8',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <text class="shield-icon" x="29" y="36" text-anchor="middle" font-size="20" fill="#8e2443">❖</text>
        </svg>`
    },
    {
      step: 'Point 09',
      title: 'Chinna Chinna Surprise-gal',
      desc: 'Edhirpaakkadha nerathula varura anbu, care, unmai paasam.',
      animClass: 'anim-9',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <text class="bubble-icon" x="29" y="36" text-anchor="middle" font-size="20" fill="#e0315a">♡</text>
        </svg>`
    },
    {
      step: 'Point 10',
      title: 'Forever & Ever Together',
      desc: 'Indha payanam eppovum mudiyadhu—oru aayul muzhuvathum un kooda dhaan.',
      animClass: 'anim-10',
      badgeSvg: `
        <svg viewBox="0 0 58 58" width="52" height="52">
          <text class="forever-icon" x="29" y="37" text-anchor="middle" font-size="22" fill="#e0315a">∞</text>
        </svg>`
    }
  ];

  const payanamAudio = new Audio('bgm2.mp3');
  payanamAudio.loop = true;
  payanamAudio.volume = 0.7;

  const checkpointTrack = document.getElementById('checkpointTrack');
  const hillsStage = document.getElementById('hillsStage');
  const hillsSvg = document.getElementById('hillsSvg');
  const hillsBackdrop = document.getElementById('hillsBackdrop');
  const hillsRoadShoulder = document.getElementById('hillsRoadShoulder');
  const hillsRoadAsphalt = document.getElementById('hillsRoadAsphalt');
  const hillsRoadCenterLine = document.getElementById('hillsRoadCenterLine');
  const hillsRoadProgress = document.getElementById('hillsRoadProgress');
  const bikeTeddies = document.getElementById('bikeTeddies');
  const playJourneyBtn = document.getElementById('playJourneyBtn');
  const stepJourneyBtn = document.getElementById('stepJourneyBtn');

  const POINT_STOP_MS = 5000; // Teddy stops for 5 seconds at each point
  let activeCheckpointIndex = 0;
  let isPayanamPlaying = false;
  let pointStopTimeout = null;
  let ridePulseTimer = null;
  let resumeMainMusicAfterPayanam = false;

  function switchToPayanamMusic() {
    resumeMainMusicAfterPayanam = Boolean(bgMusic && !bgMusic.paused);
    if (bgMusic && !bgMusic.paused) {
      bgMusic.pause();
      if (typeof syncMusicUI === 'function') syncMusicUI(false);
    }
    if (payanamAudio.paused) {
      payanamAudio.currentTime = 0;
      payanamAudio.play().catch(() => {});
    }
  }

  function restoreMainMusicAfterPayanam() {
    payanamAudio.pause();
    payanamAudio.currentTime = 0;
    if (resumeMainMusicAfterPayanam && bgMusic) {
      bgMusic.play().then(() => {
        if (typeof syncMusicUI === 'function') syncMusicUI(true);
      }).catch(() => {});
    }
    resumeMainMusicAfterPayanam = false;
  }

  function drawHillsRoad() {
    if (!hillsStage || !hillsSvg || !checkpointTrack) return;
    const nodes = Array.from(checkpointTrack.querySelectorAll('.checkpoint-node'));
    if (!nodes.length) return;

    const stageRect = hillsStage.getBoundingClientRect();
    const w = stageRect.width;
    const h = stageRect.height;
    hillsSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    if (hillsBackdrop) {
      let hillsMarkup = '';
      const hillCount = 4;
      const stepH = h / hillCount;
      for (let i = 0; i < hillCount; i++) {
        const yBase = (i + 1) * stepH + 35;
        const peakY = yBase - stepH * 0.78;
        const leftToRight = i % 2 === 0;
        const dHill = leftToRight
          ? `M 0 ${h} L 0 ${yBase} Q ${w * 0.35} ${peakY}, ${w * 0.75} ${yBase + 10} T ${w} ${yBase - 12} L ${w} ${h} Z`
          : `M 0 ${h} L 0 ${yBase - 12} Q ${w * 0.45} ${yBase + 15}, ${w * 0.72} ${peakY} T ${w} ${yBase} L ${w} ${h} Z`;
        const fillUrl = i % 2 === 0 ? 'url(#hillBackGrad)' : 'url(#hillFrontGrad)';
        hillsMarkup += `<path d="${dHill}" fill="${fillUrl}" />`;
      }
      hillsBackdrop.innerHTML = hillsMarkup;
    }

    const pts = nodes.map((node) => {
      const badge = node.querySelector('.checkpoint-badge-wrap');
      const rect = badge.getBoundingClientRect();
      return {
        x: rect.left - stageRect.left + rect.width / 2,
        y: rect.top - stageRect.top + rect.height / 2
      };
    });

    let roadPath = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const hillCrestY = Math.min(prev.y, curr.y) - 24;
      const midX = (prev.x + curr.x) / 2;
      roadPath += ` Q ${midX} ${hillCrestY}, ${curr.x} ${curr.y}`;
    }

    [hillsRoadShoulder, hillsRoadAsphalt, hillsRoadCenterLine, hillsRoadProgress].forEach((el) => {
      if (el) el.setAttribute('d', roadPath);
    });

    if (hillsRoadProgress) {
      const totalLen = hillsRoadProgress.getTotalLength();
      hillsRoadProgress.style.strokeDasharray = `${totalLen}`;
      const ratio = pts.length > 1 ? activeCheckpointIndex / (pts.length - 1) : 0;
      hillsRoadProgress.style.strokeDashoffset = `${totalLen * (1 - ratio)}`;
    }
  }

  function moveBikeToCheckpoint(index, isMovingStep = false) {
    if (!checkpointTrack || !bikeTeddies || !hillsStage) return;
    const nodes = checkpointTrack.querySelectorAll('.checkpoint-node');
    if (!nodes.length) return;

    activeCheckpointIndex = index;

    nodes.forEach((node, idx) => {
      node.classList.toggle('active', idx === activeCheckpointIndex);
    });

    const targetNode = nodes[activeCheckpointIndex];
    const badgeEl = targetNode.querySelector('.checkpoint-badge-wrap');
    const stageRect = hillsStage.getBoundingClientRect();
    const badgeRect = badgeEl.getBoundingClientRect();

    const centerX = badgeRect.left - stageRect.left + badgeRect.width / 2;
    const topY = badgeRect.top - stageRect.top - 18;

    bikeTeddies.style.left = `${centerX}px`;
    bikeTeddies.style.top = `${topY}px`;

    // Show riding bounce briefly while arriving, then stop at the point
    clearTimeout(ridePulseTimer);
    if (isMovingStep) {
      bikeTeddies.classList.add('riding');
      ridePulseTimer = setTimeout(() => {
        bikeTeddies.classList.remove('riding');
      }, 750);
    } else {
      bikeTeddies.classList.remove('riding');
    }

    drawHillsRoad();
  }

  function scheduleNextCheckpointStop() {
    clearTimeout(pointStopTimeout);
    if (!isPayanamPlaying) return;

    pointStopTimeout = setTimeout(() => {
      if (!isPayanamPlaying) return;

      if (activeCheckpointIndex >= checkpointsData.length - 1) {
        // Payanam finished all 10 points -> stop bgm2 and resume bgm
        stopAutoJourney();
        return;
      }

      moveBikeToCheckpoint(activeCheckpointIndex + 1, true);
      scheduleNextCheckpointStop();
    }, POINT_STOP_MS);
  }

  function renderCheckpoints() {
    if (!checkpointTrack) return;
    checkpointTrack.innerHTML = '';

    checkpointsData.forEach((cp, idx) => {
      const sideClass = idx % 2 === 0 ? 'hill-left' : 'hill-right';
      const node = document.createElement('div');
      node.className = `checkpoint-node ${sideClass} ${cp.animClass}${idx === 0 ? ' active' : ''}`;
      node.innerHTML = `
        <div class="checkpoint-badge-wrap">${cp.badgeSvg}</div>
        <div class="checkpoint-content">
          <span class="checkpoint-step-label">${cp.step}</span>
          <h3 class="checkpoint-title">${cp.title}</h3>
          <p class="checkpoint-desc">${cp.desc}</p>
        </div>
      `;

      node.addEventListener('click', () => {
        stopAutoJourney();
        moveBikeToCheckpoint(idx, true);
        const rect = node.getBoundingClientRect();
        triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, idx === 3 ? 32 : 14);
      });

      checkpointTrack.appendChild(node);
    });

    requestAnimationFrame(() => {
      drawHillsRoad();
      moveBikeToCheckpoint(0, false);
    });
  }

  function stopAutoJourney() {
    isPayanamPlaying = false;
    clearTimeout(pointStopTimeout);
    pointStopTimeout = null;
    clearTimeout(ridePulseTimer);
    ridePulseTimer = null;

    if (bikeTeddies) {
      bikeTeddies.classList.remove('riding');
    }
    if (playJourneyBtn) {
      playJourneyBtn.textContent = '▶ Play Payanam';
    }
    restoreMainMusicAfterPayanam();
  }

  stepJourneyBtn?.addEventListener('click', () => {
    stopAutoJourney();
    const nextIdx = (activeCheckpointIndex + 1) % checkpointsData.length;
    moveBikeToCheckpoint(nextIdx, true);
  });

  playJourneyBtn?.addEventListener('click', () => {
    if (isPayanamPlaying) {
      stopAutoJourney();
      return;
    }

    isPayanamPlaying = true;
    playJourneyBtn.textContent = '⏸ Pause Payanam';
    switchToPayanamMusic();

    // Start at Point 01 if already at the last point, and pause 5s at each point
    const startIdx = activeCheckpointIndex >= checkpointsData.length - 1 ? 0 : activeCheckpointIndex;
    moveBikeToCheckpoint(startIdx, true);
    scheduleNextCheckpointStop();
  });

  window.addEventListener('resize', () => {
    drawHillsRoad();
    moveBikeToCheckpoint(activeCheckpointIndex, false);
  });

  renderCheckpoints();

  /* =========================================
     13. SURPRISE GIFT BOX BLAST (IMG1 TO IMG7 + BGM3)
  ========================================= */
  const openGiftBoxBtn = document.getElementById('openGiftBoxBtn');
  const replayGiftBoxBtn = document.getElementById('replayGiftBoxBtn');
  const surpriseBlastLayer = document.getElementById('surpriseBlastLayer');
  const giftBoxHint = document.getElementById('giftBoxHint');
  const surpriseBoxSection = document.getElementById('surprise-box-section');
  const defaultGiftHintText = giftBoxHint?.textContent || 'Gift box-a tap panni open pannunga ♥';

  const surprisePhotos = [
    { src: 'img1.jpeg', label: 'En Uyir' },
    { src: 'img2.jpeg', label: '23.08.26' },
    { src: 'img3.jpeg', label: 'Namma Sirippu' },
    { src: 'img4.jpeg', label: 'Kannaal Pesum' },
    { src: 'img5.jpeg', label: 'Anbu Thuli' },
    { src: 'img6.jpeg', label: 'En Kaadhal' },
    { src: 'img7.jpeg', label: 'Endrum Nee' }
  ];

  const heartColors = ['#e0315a', '#c94a6a', '#ff5c8a', '#d4a373'];

  const giftBoxAudio = new Audio('bgm3.mp3');
  giftBoxAudio.loop = true;
  giftBoxAudio.volume = 0.72;

  let giftBlastInterval = null;
  let isGiftBlastActive = false;
  let resumeMainMusicAfterGift = false;

  function switchToGiftBoxMusic() {
    if (typeof bgMusic !== 'undefined' && bgMusic) {
      if (!bgMusic.paused) {
        resumeMainMusicAfterGift = true;
        bgMusic.pause();
        if (typeof syncMusicUI === 'function') syncMusicUI(false);
      }
    }
    if (giftBoxAudio.paused) {
      giftBoxAudio.currentTime = 0;
      giftBoxAudio.play().catch(() => {});
    }
  }

  function restoreMainMusicAfterGift() {
    giftBoxAudio.pause();
    giftBoxAudio.currentTime = 0;
    if (resumeMainMusicAfterGift && typeof bgMusic !== 'undefined' && bgMusic) {
      bgMusic.play().then(() => {
        if (typeof syncMusicUI === 'function') syncMusicUI(true);
      }).catch(() => {});
    }
    resumeMainMusicAfterGift = false;
  }

  function resetGiftBoxBlast() {
    isGiftBlastActive = false;
    clearInterval(giftBlastInterval);
    giftBlastInterval = null;

    if (surpriseBlastLayer) {
      surpriseBlastLayer.innerHTML = '';
    }

    const lid = openGiftBoxBtn?.querySelector('.gift-lid');
    if (lid) {
      lid.style.transition = 'none';
      lid.style.opacity = '0';
    }
    openGiftBoxBtn?.classList.remove('opened');
    void openGiftBoxBtn?.offsetWidth;
    if (lid) {
      lid.style.opacity = '';
      lid.style.transition = '';
    }

    if (giftBoxHint) {
      giftBoxHint.textContent = defaultGiftHintText;
    }
    if (replayGiftBoxBtn) {
      replayGiftBoxBtn.style.display = 'none';
    }

    restoreMainMusicAfterGift();
  }

  function getPhotoSlots() {
    const isMobile = window.innerWidth < 640;
    if (isMobile) {
      return [
        { tx: -115, ty: -120, rot: '-8deg' }, // Memory 01
        { tx: 0,    ty: -145, rot: '4deg' },  // 23.08.26 (img2)
        { tx: 115,  ty: -120, rot: '8deg' },  // Memory 03
        { tx: -122, ty: 10,   rot: '-6deg' }, // Memory 04
        { tx: 122,  ty: 10,   rot: '6deg' },  // Memory 05
        { tx: -88,  ty: 112,  rot: '-5deg' }, // Memory 06
        { tx: 0,    ty: 78,   rot: '-2deg' }  // Memory 07 (below gift box)
      ];
    }
    return [
      { tx: -235, ty: -105, rot: '-8deg' }, // Memory 01
      { tx: -85,  ty: -135, rot: '-4deg' }, // 23.08.26 (img2)
      { tx: 95,   ty: -135, rot: '4deg' },  // Memory 03
      { tx: 245,  ty: -100, rot: '8deg' },  // Memory 04
      { tx: -205, ty: 55,   rot: '-6deg' }, // Memory 05
      { tx: 205,  ty: 55,   rot: '6deg' },  // Memory 06
      { tx: 0,    ty: 64,   rot: '-2deg' }  // Memory 07 (below gift box)
    ];
  }

  function spawnHeartsAndButterfliesWave() {
    if (!surpriseBlastLayer) return;

    surpriseBlastLayer.querySelectorAll('.blast-particle').forEach((el) => el.remove());

    // Butterflies around the frame
    for (let i = 0; i < 8; i++) {
      const bEl = document.createElement('span');
      const angle = -165 + i * 23;
      const rad = (angle * Math.PI) / 180;
      const distX = Math.cos(rad) * 165;
      const distY = Math.sin(rad) * 120 - 20;

      bEl.className = 'blast-particle butterfly';
      bEl.textContent = '🦋';
      bEl.style.setProperty('--tx', `${Math.round(distX)}px`);
      bEl.style.setProperty('--ty', `${Math.round(distY)}px`);
      bEl.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 35)}deg`);
      bEl.style.setProperty('--sz', `${(1.2 + Math.random() * 0.4).toFixed(2)}rem`);
      bEl.style.setProperty('--dur', `${(1.6 + Math.random() * 0.45).toFixed(2)}s`);
      bEl.style.animationDelay = `${(i * 0.06).toFixed(2)}s`;

      surpriseBlastLayer.appendChild(bEl);
    }

    // Mini hearts bursting outward
    for (let i = 0; i < 14; i++) {
      const hEl = document.createElement('span');
      const angle = (i / 14) * Math.PI * 2;
      const radius = 75 + (i % 3) * 35;
      const distX = Math.cos(angle) * radius;
      const distY = Math.sin(angle) * radius * 0.75 - 10;

      hEl.className = 'blast-particle heart';
      hEl.textContent = '♥';
      hEl.style.setProperty('--tx', `${Math.round(distX)}px`);
      hEl.style.setProperty('--ty', `${Math.round(distY)}px`);
      hEl.style.setProperty('--rot', `${Math.round((i % 2 === 0 ? 1 : -1) * 25)}deg`);
      hEl.style.setProperty('--sz', `${(0.95 + (i % 3) * 0.25).toFixed(2)}rem`);
      hEl.style.setProperty('--hcol', heartColors[i % heartColors.length]);
      hEl.style.setProperty('--dur', `${(1.4 + (i % 4) * 0.2).toFixed(2)}s`);
      hEl.style.animationDelay = `${(i * 0.04).toFixed(2)}s`;

      surpriseBlastLayer.appendChild(hEl);
    }
  }

  function startRepeatedBlastLoop() {
    clearInterval(giftBlastInterval);
    spawnHeartsAndButterfliesWave();
    giftBlastInterval = setInterval(() => {
      spawnHeartsAndButterfliesWave();
    }, 1000);
  }

  function launchGiftBoxBlast(replayPhotos = true) {
    if (!surpriseBlastLayer || !openGiftBoxBtn) return;
    isGiftBlastActive = true;
    openGiftBoxBtn.classList.add('opened');

    if (giftBoxHint) {
      giftBoxHint.textContent = 'En manasukulla irukura kaadhalum, namma sirippum—ellam indha chinna box-kulla ♥';
    }
    if (replayGiftBoxBtn) {
      replayGiftBoxBtn.style.display = 'inline-block';
    }

    switchToGiftBoxMusic();

    const rect = openGiftBoxBtn.getBoundingClientRect();
    if (typeof triggerHeartBurst === 'function') {
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 32);
    }

    if (replayPhotos) {
      surpriseBlastLayer.querySelectorAll('.blast-photo').forEach((el) => el.remove());
      const slots = getPhotoSlots();

      surprisePhotos.forEach((photo, idx) => {
        const slot = slots[idx] || { tx: 0, ty: -120, rot: '0deg' };
        const card = document.createElement('div');
        card.className = 'blast-photo';
        card.style.setProperty('--tx', `${slot.tx}px`);
        card.style.setProperty('--ty', `${slot.ty}px`);
        card.style.setProperty('--rot', slot.rot);
        card.style.animationDelay = `${idx * 0.07}s`;

        card.innerHTML = `<img src="${photo.src}" alt="${photo.label}" /><span>${photo.label}</span>`;
        surpriseBlastLayer.appendChild(card);
      });
    }

    startRepeatedBlastLoop();
  }

  openGiftBoxBtn?.addEventListener('click', () => {
    if (openGiftBoxBtn.classList.contains('opened')) {
      isGiftBlastActive = true;
      switchToGiftBoxMusic();
      spawnHeartsAndButterfliesWave();
      const rect = openGiftBoxBtn.getBoundingClientRect();
      if (typeof triggerHeartBurst === 'function') {
        triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
      }
      return;
    }
    launchGiftBoxBlast(true);
  });

  replayGiftBoxBtn?.addEventListener('click', () => {
    resetGiftBoxBlast();
    launchGiftBoxBlast(true);
  });

  // Reset blast, close box, stop bgm3, and resume bgm when leaving the gift box section
  if (surpriseBoxSection && 'IntersectionObserver' in window) {
    const giftSectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && (isGiftBlastActive || openGiftBoxBtn?.classList.contains('opened') || !giftBoxAudio.paused)) {
            resetGiftBoxBlast();
          }
        });
      },
      { threshold: 0.12 }
    );
    giftSectionObserver.observe(surpriseBoxSection);
  }

  /* =========================================
     14. THEATER RIBBON CUT, VIDEO.MP4 & BGM4.MP3
  ========================================= */
  const theaterVideoSection = document.getElementById('theater-video-section');
  const theaterStage = document.getElementById('theaterStage');
  const theaterVideo = document.getElementById('theaterVideo');
  const cutRibbonBtn = document.getElementById('cutRibbonBtn');
  const closeCurtainBtn = document.getElementById('closeCurtainBtn');
  const theaterActions = document.getElementById('theaterActions');

  const theaterBgmAudio = new Audio('bgm4.mp3');
  theaterBgmAudio.loop = true;
  theaterBgmAudio.volume = 0.65;

  let isTheaterOpen = false;
  let resumeMainMusicAfterTheater = false;

  function startTheaterMusic() {
    if (typeof bgMusic !== 'undefined' && bgMusic && !bgMusic.paused) {
      resumeMainMusicAfterTheater = true;
      bgMusic.pause();
      if (typeof syncMusicUI === 'function') syncMusicUI(false);
    }
    if (theaterBgmAudio.paused) {
      theaterBgmAudio.currentTime = 0;
      theaterBgmAudio.play().catch(() => {});
    }
  }

  function stopTheaterMusicAndRestore() {
    theaterBgmAudio.pause();
    theaterBgmAudio.currentTime = 0;
    if (resumeMainMusicAfterTheater && typeof bgMusic !== 'undefined' && bgMusic) {
      bgMusic.play().then(() => {
        if (typeof syncMusicUI === 'function') syncMusicUI(true);
      }).catch(() => {});
    }
    resumeMainMusicAfterTheater = false;
  }

  function resetTheaterToRibbonPrompt() {
    isTheaterOpen = false;

    if (theaterVideo) {
      theaterVideo.pause();
      theaterVideo.currentTime = 0;
    }

    if (theaterStage) {
      theaterStage.classList.remove('opened');
    }

    if (theaterActions) {
      theaterActions.style.display = 'none';
    }

    stopTheaterMusicAndRestore();
  }

  function openTheaterScreen() {
    if (!theaterStage) return;
    isTheaterOpen = true;
    theaterStage.classList.add('opened');
    if (theaterActions) theaterActions.style.display = 'block';

    startTheaterMusic();

    if (theaterVideo) {
      theaterVideo.currentTime = 0;
      theaterVideo.play().catch(() => {});
    }

    if (typeof triggerHeartBurst === 'function' && cutRibbonBtn) {
      const rect = cutRibbonBtn.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
    }
  }

  cutRibbonBtn?.addEventListener('click', openTheaterScreen);
  closeCurtainBtn?.addEventListener('click', resetTheaterToRibbonPrompt);

  if (theaterVideoSection && 'IntersectionObserver' in window) {
    let wasSectionVisible = false;

    const theaterSectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !wasSectionVisible) {
            wasSectionVisible = true;
            resetTheaterToRibbonPrompt();
          } else if (!entry.isIntersecting) {
            wasSectionVisible = false;
            if (isTheaterOpen || !theaterBgmAudio.paused) {
              resetTheaterToRibbonPrompt();
            }
          }
        });
      },
      { threshold: 0.25 }
    );

    theaterSectionObserver.observe(theaterVideoSection);
  }

});