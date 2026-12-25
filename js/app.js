/**
 * ============================================================================
 * MAIN APPLICATION — LAM LINH • 20.10 (COBALT, WHITE & WINTER EDITION)
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  const pianoEngine = new window.NoiNayCoAnhPianoEngine();

  // ==========================================================================
  // 1. TOAST NOTIFICATION
  // ==========================================================================
  let toastTimeout = null;
  function showToast(message) {
    const toast = document.getElementById('toast-notification');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3200);
  }

  // ==========================================================================
  // 2. UNIFIED 60FPS CANVAS: GENTLE WINTER SNOW + BLUE/WHITE CONFETTI
  // ==========================================================================
  const canvas = document.getElementById('ambient-canvas');
  const ctx = canvas.getContext('2d');
  let cw = (canvas.width = window.innerWidth);
  let ch = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    cw = canvas.width = window.innerWidth;
    ch = canvas.height = window.innerHeight;
  });

  let snowEnabled = true;
  const snowflakes = Array.from({ length: window.innerWidth < 640 ? 34 : 58 }, () => ({
    x: Math.random() * cw,
    y: Math.random() * ch,
    r: 1.4 + Math.random() * 2.8,
    vy: 0.45 + Math.random() * 1.0,
    vx: (Math.random() - 0.5) * 0.45,
    sway: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.5
  }));

  const confettiList = [];

  function launchBlueWhiteConfetti(originX = cw / 2, originY = ch / 2, count = 48) {
    const colors = ['#23589a', '#3b82f6', '#93c5fd', '#ffffff', '#dbeafe', '#1d4ed8'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 3 + Math.random() * 8;
      confettiList.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        gravity: 0.16,
        w: 7 + Math.random() * 6,
        h: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1
      });
    }
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, cw, ch);
    const t = performance.now() * 0.001;

    // Gentle Winter Snowflakes (Cobalt-ice & crisp white)
    if (snowEnabled) {
      for (let i = 0; i < snowflakes.length; i++) {
        const s = snowflakes[i];
        s.y += s.vy;
        s.x += s.vx + Math.sin(t + s.sway) * 0.35;

        if (s.y > ch + 10) {
          s.y = -10;
          s.x = Math.random() * cw;
        }
        if (s.x > cw + 10) s.x = -10;
        if (s.x < -10) s.x = cw + 10;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0
          ? `rgba(147, 197, 253, ${s.alpha * 0.85})`
          : `rgba(255, 255, 255, ${s.alpha})`;
        ctx.fill();
      }
    }

    // Confetti Burst Particles
    for (let i = confettiList.length - 1; i >= 0; i--) {
      const c = confettiList[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += c.gravity;
      c.rot += c.rotSpeed;
      c.alpha -= 0.012;

      if (c.alpha <= 0 || c.y > ch + 40) {
        confettiList.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, c.alpha);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(animateCanvas);
  }
  animateCanvas();

  // Snow Toggle Button
  const btnToggleSnow = document.getElementById('btn-toggle-snow');
  btnToggleSnow?.addEventListener('click', () => {
    snowEnabled = !snowEnabled;
    btnToggleSnow.classList.toggle('active', snowEnabled);
    showToast(snowEnabled ? '❄️ Đã bật hiệu ứng tuyết rơi' : 'Đã tắt tuyết rơi');
  });

  // ==========================================================================
  // 3. SECURE SHA-256 PASSCODE LOCKSCREEN (NO PLAINTEXT CODE, NO BYPASS)
  // ==========================================================================
  const introOverlay = document.getElementById('intro-overlay');
  const lockCard = document.getElementById('lockscreen-card');
  const lockDateTimeEl = document.getElementById('lock-datetime');
  const lockStatusEl = document.getElementById('lock-status-msg');
  const dotEls = Array.from(document.querySelectorAll('#passcode-dots .p-dot'));
  const keypadBtns = Array.from(document.querySelectorAll('#keypad-grid .key-btn'));
  const btnKeyDel = document.getElementById('btn-key-del');

  // Salted SHA-256 digest (passcode is never stored in plaintext)
  const PASS_SALT = 'll-cobalt-winter-2026-v1:';
  const PASS_HASH = '6c6f42c1efcfbd38b564a447ef5b13108fbb52b6d5dd9a799065c1a36504cdf9';

  let enteredCode = '';
  let isOpened = false;
  let wrongAttempts = 0;
  let lockoutUntil = 0;
  let lockoutTimer = null;

  async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(str);
      const hashBuf = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Compact pure-JS SHA-256 fallback if ever opened in a non-secure context
    const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
    const k = [
      1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221,
      3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580,
      3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986,
      2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895,
      666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037,
      2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344,
      430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779,
      1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298
    ];
    let h = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
    const bytes = new TextEncoder().encode(str);
    const bitLen = bytes.length * 8;
    const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
    padded.set(bytes);
    padded[bytes.length] = 0x80;
    const dv = new DataView(padded.buffer);
    dv.setUint32(padded.length - 4, bitLen, false);
    const w = new Uint32Array(64);
    for (let i = 0; i < padded.length; i += 64) {
      for (let j = 0; j < 16; j++) w[j] = dv.getUint32(i + j * 4, false);
      for (let j = 16; j < 64; j++) {
        const s0 = rightRotate(w[j - 15], 7) ^ rightRotate(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        const s1 = rightRotate(w[j - 2], 17) ^ rightRotate(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h7] = h;
      for (let j = 0; j < 64; j++) {
        const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h7 + S1 + ch + k[j] + w[j]) >>> 0;
        const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h7 = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h = h.map((v, idx) => (v + [a, b, c, d, e, f, g, h7][idx]) >>> 0);
    }
    return h.map((v) => v.toString(16).padStart(8, '0')).join('');
  }

  function updateLockClock() {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    if (lockDateTimeEl) {
      lockDateTimeEl.textContent = `${d}/${m} • ${hh}:${mm}`;
    }
  }
  updateLockClock();
  setInterval(updateLockClock, 15000);

  function renderDots(isError = false) {
    dotEls.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < enteredCode.length && !isError);
      dot.classList.toggle('error', isError);
    });
  }

  function setKeypadDisabled(disabled) {
    keypadBtns.forEach((b) => (b.disabled = disabled));
  }

  function startLockout(seconds) {
    lockoutUntil = Date.now() + seconds * 1000;
    setKeypadDisabled(true);
    if (lockoutTimer) clearInterval(lockoutTimer);
    const tick = () => {
      const rem = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (rem <= 0) {
        clearInterval(lockoutTimer);
        setKeypadDisabled(false);
        wrongAttempts = 0;
        if (lockStatusEl) lockStatusEl.textContent = '';
      } else if (lockStatusEl) {
        lockStatusEl.textContent = `Thử sai nhiều lần, vui lòng đợi ${rem}s`;
      }
    };
    tick();
    lockoutTimer = setInterval(tick, 500);
  }

  function unlockSite() {
    if (isOpened) return;
    isOpened = true;
    document.body.classList.remove('is-locked');
    document.body.classList.remove('modal-open');
    pianoEngine.play();
    introOverlay?.classList.add('dismissed');
    setTimeout(() => introOverlay?.remove(), 750);
    // Notify canvases (e.g., scratch card) that main layout is now visible with real width
    window.dispatchEvent(new Event('resize'));
    launchBlueWhiteConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 60);

    const now = new Date();
    if (now.getMonth() === 11 && (now.getDate() === 24 || now.getDate() === 25)) {
      showToast('❄️ Giáng sinh vui vẻ nhé, Lam Linh!');
    } else {
      showToast('Chào mừng Lam Linh!');
    }
  }

  async function handleDigitInput(digit) {
    if (isOpened || Date.now() < lockoutUntil || enteredCode.length >= 4) return;
    if (lockStatusEl) lockStatusEl.textContent = '';
    enteredCode += digit;
    renderDots(false);

    if (enteredCode.length === 4) {
      const digest = await sha256Hex(PASS_SALT + enteredCode);
      if (digest === PASS_HASH) {
        setTimeout(unlockSite, 160);
      } else {
        wrongAttempts++;
        renderDots(true);
        lockCard?.classList.remove('shake');
        void lockCard?.offsetWidth;
        lockCard?.classList.add('shake');

        if (wrongAttempts >= 5) {
          setTimeout(() => {
            enteredCode = '';
            renderDots(false);
            startLockout(15);
          }, 420);
        } else {
          if (lockStatusEl) {
            lockStatusEl.textContent = wrongAttempts >= 2
              ? 'Mật mã chưa đúng — nhập dạng rút gọn 4 số nhé'
              : 'Mật mã chưa đúng, thử lại nhé';
          }
          setTimeout(() => {
            enteredCode = '';
            renderDots(false);
          }, 500);
        }
      }
    }
  }

  document.querySelectorAll('.key-btn[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleDigitInput(btn.getAttribute('data-key'));
    });
  });

  btnKeyDel?.addEventListener('click', () => {
    if (Date.now() < lockoutUntil) return;
    if (enteredCode.length > 0) {
      enteredCode = enteredCode.slice(0, -1);
      renderDots(false);
    }
  });

  // Desktop keyboard input (digits + backspace ONLY — no Enter bypass!)
  window.addEventListener('keydown', (e) => {
    if (isOpened || Date.now() < lockoutUntil) return;
    if (/^[0-9]$/.test(e.key)) {
      handleDigitInput(e.key);
    } else if (e.key === 'Backspace' && enteredCode.length > 0) {
      enteredCode = enteredCode.slice(0, -1);
      renderDots(false);
    }
  });

  // ==========================================================================
  // 4. SEASONAL HERO GREETING
  // ==========================================================================
  (function applySeasonalGreeting() {
    const now = new Date();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const statusText = document.getElementById('seasonal-status-text');
    const heroLine = document.getElementById('hero-greeting-line');

    if (m === 12 && d >= 20 && d <= 26) {
      if (statusText) statusText.textContent = '25.12.2026 • GIÁNG SINH ĐẦU TIÊN';
      if (heroLine) heroLine.textContent = 'Giáng sinh vui vẻ nhé,';
    } else if ((m === 12 && d >= 27) || (m === 1 && d <= 5)) {
      if (statusText) statusText.textContent = 'HELLO 2027 • SINCE 20.10.2026';
      if (heroLine) heroLine.textContent = 'Chúc mừng năm mới,';
    } else {
      if (statusText) statusText.textContent = 'SINCE 20.10.2026 • OUR LITTLE SPACE';
      if (heroLine) heroLine.textContent = 'Góc nhỏ dành riêng cho';
    }
  })();

  // ==========================================================================
  // 5. PLAYER CONTROLS & 3 UPBEAT TRACK SWITCHERS
  // ==========================================================================
  const btnPlayPause = document.getElementById('btn-play-pause');
  const btnRestartSong = document.getElementById('btn-restart-song');
  const btnToggleNavMusic = document.getElementById('btn-toggle-music-Quick');
  const btnTrackUpbeat = document.getElementById('btn-track-upbeat');
  const btnTrackSpeedup = document.getElementById('btn-track-speedup');
  const btnTrackGentle = document.getElementById('btn-track-gentle');
  const progressBg = document.getElementById('song-progress-bg');

  btnPlayPause?.addEventListener('click', () => pianoEngine.togglePlay());
  btnRestartSong?.addEventListener('click', () => pianoEngine.restart());
  btnToggleNavMusic?.addEventListener('click', () => pianoEngine.togglePlay());

  function setActiveModePill(activeEl) {
    [btnTrackUpbeat, btnTrackSpeedup, btnTrackGentle].forEach((el) => {
      el?.classList.toggle('active', el === activeEl);
    });
  }

  btnTrackUpbeat?.addEventListener('click', () => {
    setActiveModePill(btnTrackUpbeat);
    pianoEngine.switchPresetTrack('upbeat');
    showToast('🎹 Đang phát: Nơi Này Có Anh (Piano Vui Tươi)');
  });

  btnTrackSpeedup?.addEventListener('click', () => {
    setActiveModePill(btnTrackSpeedup);
    pianoEngine.switchPresetTrack('speedup');
    showToast('⚡ Đang phát: Nơi Này Có Anh (TikTok Speed-Up)');
  });

  btnTrackGentle?.addEventListener('click', () => {
    setActiveModePill(btnTrackGentle);
    pianoEngine.switchPresetTrack('gentle');
    showToast('🎹 Đang phát: Nơi Này Có Anh (Piano Dịu Dàng)');
  });

  progressBg?.addEventListener('click', (e) => {
    const rect = progressBg.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    pianoEngine.seekToRatio(ratio);
  });

  // ==========================================================================
  // 6. OFFICIAL 20.10.2026 LIVE COUNTER
  // ==========================================================================
  const loveStartDate = '2026-10-20';

  function getDaysTogether() {
    const start = new Date(`${loveStartDate}T00:00:00`);
    const now = new Date();
    const diffMs = Math.max(0, now - start);
    return Math.max(1, Math.floor(diffMs / 86400000));
  }

  function updateLoveCounter() {
    const start = new Date(`${loveStartDate}T00:00:00`);
    const now = new Date();
    const diffMs = Math.max(0, now - start);

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.max(1, Math.floor(totalSeconds / 86400));
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const elDays = document.getElementById('count-days');
    const elHours = document.getElementById('count-hours');
    const elMinutes = document.getElementById('count-minutes');
    const elSeconds = document.getElementById('count-seconds');
    const wrappedDaysEl = document.getElementById('wrapped-days-num');

    if (elDays) elDays.textContent = String(days).padStart(2, '0');
    if (elHours) elHours.textContent = String(hours).padStart(2, '0');
    if (elMinutes) elMinutes.textContent = String(minutes).padStart(2, '0');
    if (elSeconds) elSeconds.textContent = String(seconds).padStart(2, '0');
    if (wrappedDaysEl) wrappedDaysEl.textContent = String(days);
  }

  updateLoveCounter();
  setInterval(updateLoveCounter, 1000);

  // ==========================================================================
  // 7. MOBILE-PROOF RUNAWAY BUTTON QUESTION
  // ==========================================================================
  const btnAcceptLove = document.getElementById('btn-accept-love');
  const btnRunaway = document.getElementById('btn-runaway');
  const contractResult = document.getElementById('contract-result');

  const funnyPrompts = [
    'Ơ kìa bấm nhầm nút rồi!',
    'Nút bên trái cơ mà',
    'Đã vào đây rồi không từ chối được đâu!',
    'Không cần suy nghĩ đâu, bấm Đồng ý đi!',
    'Nút này không bấm được đâu'
  ];
  let dodgeCount = 0;
  let lastRx = 0;
  let lastRy = 0;
  let lastDodgeTime = 0;

  function dodgeButton() {
    if (!btnRunaway) return;
    const now = performance.now();
    if (now - lastDodgeTime < 180) return;
    lastDodgeTime = now;

    btnRunaway.textContent = funnyPrompts[dodgeCount % funnyPrompts.length];
    dodgeCount++;

    const card = btnRunaway.closest('.contract-card');
    const cardWidth = card ? card.clientWidth : window.innerWidth;
    const btnWidth = btnRunaway.offsetWidth || 180;

    const safeMaxX = Math.max(45, Math.min(130, (cardWidth - btnWidth) / 2 - 16));
    const safeMaxY = window.innerWidth < 600 ? 68 : 55;

    let rx = 0;
    let ry = 0;
    for (let attempt = 0; attempt < 10; attempt++) {
      rx = (Math.random() * 2 - 1) * safeMaxX;
      ry = (Math.random() * 2 - 1) * safeMaxY;
      if (Math.hypot(rx - lastRx, ry - lastRy) > 55) break;
    }
    lastRx = rx;
    lastRy = ry;

    btnRunaway.style.transform = `translate(${Math.round(rx)}px, ${Math.round(ry)}px)`;

    if (btnAcceptLove) {
      const scale = Math.min(1.16, 1 + dodgeCount * 0.03);
      btnAcceptLove.style.transform = `scale(${scale})`;
    }
  }

  btnRunaway?.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') dodgeButton();
  });

  btnRunaway?.addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      dodgeButton();
    },
    { passive: false }
  );

  btnRunaway?.addEventListener('click', (e) => {
    e.preventDefault();
    dodgeButton();
  });

  btnAcceptLove?.addEventListener('click', () => {
    contractResult?.classList.remove('hidden');
    if (btnRunaway) btnRunaway.classList.add('hidden');
    btnAcceptLove.style.transform = 'scale(1)';
    btnAcceptLove.textContent = 'Đã đồng ý!';
    const rect = btnAcceptLove.getBoundingClientRect();
    launchBlueWhiteConfetti(rect.left + rect.width / 2, rect.top, 60);
    showToast('Đã lưu câu trả lời của Lam Linh!');
  });

  // ==========================================================================
  // 8. HEART COUNTER
  // ==========================================================================
  const btnHeartStamp = document.getElementById('btn-heart-stamp');
  const heartBurstCountEl = document.getElementById('heart-burst-count');
  let heartCount = parseInt(localStorage.getItem('linh_heart_count') || '2010', 10);

  if (heartBurstCountEl) {
    heartBurstCountEl.textContent = heartCount.toLocaleString('vi-VN');
  }

  btnHeartStamp?.addEventListener('click', () => {
    heartCount += 10;
    localStorage.setItem('linh_heart_count', String(heartCount));
    if (heartBurstCountEl) {
      heartBurstCountEl.textContent = heartCount.toLocaleString('vi-VN');
    }
    const rect = btnHeartStamp.getBoundingClientRect();
    launchBlueWhiteConfetti(rect.left + rect.width / 2, rect.top, 35);
  });

  // ==========================================================================
  // 9. SCROLL REVEAL & NAV SPY
  // ==========================================================================
  const revealItems = document.querySelectorAll('.reveal-up');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));

    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { threshold: 0.3 }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  } else {
    revealItems.forEach((el) => el.classList.add('revealed'));
  }

  // Expose helpers for features.js
  window.lamLinhFX = {
    launchConfetti: launchBlueWhiteConfetti,
    showToast,
    getDaysTogether
  };
});
