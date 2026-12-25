/**
 * ============================================================================
 * INTERACTIVE COUPLE MODULES FOR LAM LINH
 * 1. Upcoming Milestones Strip (Christmas, New Year 2027, 100 Days, Valentine)
 * 2. Couple Wrapped 2026 Story Viewer + Shareable Story Card PNG Export
 * 3. Tactile Scratch-Off Date Card + Blind Box ("Hôm Nay Ăn Gì?")
 * 4. Interactive Night-Sky Star Map (20/10/2026)
 * 5. Korean Life4Cuts 4-Cut Photobooth Studio + High-Res PNG Export
 * 6. Open When Capsules ("Mở khi...")
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  const fx = () => window.lamLinhFX || {
    launchConfetti: () => {},
    showToast: () => {},
    getDaysTogether: () => 66
  };

  // ==========================================================================
  // 1. UPCOMING MILESTONES DYNAMIC COUNTDOWN
  // ==========================================================================
  (function initUpcomingMilestones() {
    const grid = document.getElementById('upcoming-milestones-grid');
    if (!grid) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const allMilestones = [
      { title: 'Giáng sinh đầu tiên ❄️', dateStr: '25/12/2026', date: new Date('2026-12-25T00:00:00') },
      { title: 'Đón năm mới 2027', dateStr: '01/01/2027', date: new Date('2027-01-01T00:00:00') },
      { title: 'Tròn 100 ngày bên nhau', dateStr: '28/01/2027', date: new Date('2027-01-28T00:00:00') },
      { title: 'Valentine đầu tiên', dateStr: '14/02/2027', date: new Date('2027-02-14T00:00:00') },
      { title: 'Tròn 6 tháng bên nhau', dateStr: '20/04/2027', date: new Date('2027-04-20T00:00:00') },
      { title: 'Kỷ niệm 1 năm 20/10', dateStr: '20/10/2027', date: new Date('2027-10-20T00:00:00') }
    ];

    // Pick 3 active (today or upcoming) milestones
    const active = allMilestones
      .map((m) => {
        const diffDays = Math.round((m.date - today) / 86400000);
        return { ...m, diffDays };
      })
      .filter((m) => m.diffDays >= 0)
      .slice(0, 3);

    grid.innerHTML = active
      .map((m) => {
        const isToday = m.diffDays === 0;
        const badgeText = isToday ? 'Hôm nay!' : `Còn ${m.diffDays} ngày`;
        return `
          <div class="up-card ${isToday ? 'is-today' : ''}">
            <div class="up-left">
              <strong>${m.title}</strong>
              <span>${m.dateStr}</span>
            </div>
            <span class="up-badge">${badgeText}</span>
          </div>
        `;
      })
      .join('');
  })();

  // ==========================================================================
  // 2. COUPLE WRAPPED 2026 STORY VIEWER + PNG EXPORT
  // ==========================================================================
  (function initCoupleWrapped() {
    const modal = document.getElementById('wrapped-modal');
    const btnOpen = document.getElementById('btn-open-wrapped');
    const btnClose = document.getElementById('btn-close-wrapped');
    const btnPrev = document.getElementById('btn-w-prev');
    const btnNext = document.getElementById('btn-w-next');
    const tapPrev = document.getElementById('wrapped-tap-prev');
    const tapNext = document.getElementById('wrapped-tap-next');
    const counterEl = document.getElementById('w-slide-counter');
    const slides = Array.from(document.querySelectorAll('#wrapped-slides .w-slide'));
    const bars = Array.from(document.querySelectorAll('#wrapped-bars .w-bar'));
    const btnDownload = document.getElementById('btn-download-wrapped');

    let currentIdx = 0;
    let autoTimer = null;

    function showSlide(idx) {
      if (idx < 0) idx = 0;
      if (idx >= slides.length) {
        closeWrapped();
        return;
      }
      currentIdx = idx;

      slides.forEach((s, i) => s.classList.toggle('active', i === currentIdx));
      bars.forEach((b, i) => {
        b.classList.remove('done', 'active');
        void b.offsetWidth;
        if (i < currentIdx) b.classList.add('done');
        else if (i === currentIdx) b.classList.add('active');
      });

      if (counterEl) counterEl.textContent = `${currentIdx + 1} / ${slides.length}`;

      if (autoTimer) clearTimeout(autoTimer);
      autoTimer = setTimeout(() => {
        if (currentIdx < slides.length - 1) {
          showSlide(currentIdx + 1);
        }
      }, 6000);
    }

    function openWrapped() {
      modal?.classList.remove('hidden');
      document.body.classList.add('modal-open');
      showSlide(0);
    }

    function closeWrapped() {
      modal?.classList.add('hidden');
      document.body.classList.remove('modal-open');
      if (autoTimer) clearTimeout(autoTimer);
    }

    btnOpen?.addEventListener('click', openWrapped);
    btnClose?.addEventListener('click', closeWrapped);
    btnPrev?.addEventListener('click', () => showSlide(currentIdx - 1));
    btnNext?.addEventListener('click', () => showSlide(currentIdx + 1));
    tapPrev?.addEventListener('click', () => showSlide(currentIdx - 1));
    tapNext?.addEventListener('click', () => showSlide(currentIdx + 1));

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeWrapped();
    });

    // Swipe gesture support on mobile
    let touchStartX = 0;
    modal?.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    modal?.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (dx < -45) showSlide(currentIdx + 1);
      else if (dx > 45) showSlide(currentIdx - 1);
    }, { passive: true });

    // Generate & Download High-Res Story PNG Card (1080x1920)
    btnDownload?.addEventListener('click', () => {
      const c = document.createElement('canvas');
      c.width = 1080;
      c.height = 1920;
      const g = c.getContext('2d');

      const bg = g.createLinearGradient(0, 0, 1080, 1920);
      bg.addColorStop(0, '#09111f');
      bg.addColorStop(0.55, '#16335c');
      bg.addColorStop(1, '#23589a');
      g.fillStyle = bg;
      g.fillRect(0, 0, 1080, 1920);

      // Soft decorative glow circles
      const glow = g.createRadialGradient(860, 260, 20, 860, 260, 420);
      glow.addColorStop(0, 'rgba(147, 197, 253, 0.35)');
      glow.addColorStop(1, 'rgba(147, 197, 253, 0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, 1080, 1920);

      // Header
      g.fillStyle = '#93c5fd';
      g.font = '700 32px "Plus Jakarta Sans", sans-serif';
      g.fillText('OUR 2026 WRAPPED  •  SINCE 20.10.2026', 86, 150);

      g.fillStyle = '#ffffff';
      g.font = 'italic 700 108px "Cormorant Garamond", Georgia, serif';
      g.fillText('Lam Linh & Anh', 86, 285);

      const drawCardAndSave = (img) => {
        // Photo frame in center
        if (img) {
          g.save();
          g.beginPath();
          g.roundRect(86, 360, 908, 700, 40);
          g.clip();
          const scale = Math.max(908 / img.width, 700 / img.height);
          const iw = img.width * scale;
          const ih = img.height * scale;
          g.drawImage(img, 86 + (908 - iw) / 2, 360 + (700 - ih) / 2, iw, ih);
          g.restore();
        }

        // Stats Panel
        g.fillStyle = 'rgba(255, 255, 255, 0.1)';
        g.beginPath();
        g.roundRect(86, 1120, 908, 520, 36);
        g.fill();

        const days = fx().getDaysTogether();
        const rows = [
          ['Làm quen → Chính thức', '09.10 → 20.10.2026'],
          ['Số ngày bên nhau', `${days} ngày`],
          ['Chạy qua lại kiếm nhà đón em', '3 lần 😅'],
          ['Bức thư tay đầu tiên', 'Từ Lam Linh ✉️'],
          ['Mốc tiếp theo', '2027 & 100 ngày']
        ];

        rows.forEach((row, idx) => {
          const y = 1210 + idx * 88;
          g.fillStyle = 'rgba(255, 255, 255, 0.72)';
          g.font = '500 34px "Plus Jakarta Sans", sans-serif';
          g.fillText(row[0], 136, y);

          g.fillStyle = '#ffffff';
          g.font = '700 36px "Plus Jakarta Sans", sans-serif';
          const tw = g.measureText(row[1]).width;
          g.fillText(row[1], 944 - tw, y);
        });

        // Footer
        g.fillStyle = '#93c5fd';
        g.font = '600 30px "Plus Jakarta Sans", sans-serif';
        g.fillText('20.10.2026  —  MERRY CHRISTMAS & HAPPY 2027', 86, 1790);

        const link = document.createElement('a');
        link.download = 'LamLinh-2026-Wrapped.png';
        link.href = c.toDataURL('image/png');
        link.click();
        fx().launchConfetti(window.innerWidth / 2, window.innerHeight / 2, 55);
        fx().showToast('Đã lưu thẻ 2026 Wrapped về máy!');
      };

      const photo = new Image();
      photo.crossOrigin = 'anonymous';
      photo.onload = () => drawCardAndSave(photo);
      photo.onerror = () => drawCardAndSave(null);
      photo.src = 'data/photo-1.jpg';
    });
  })();

  // ==========================================================================
  // 3. DATE PLAYGROUND: SCRATCH-OFF CARD + BLIND BOX
  // ==========================================================================
  (function initDatePlayground() {
    // Tab switching
    const tabs = document.querySelectorAll('.seg-tab');
    const panelScratch = document.getElementById('tab-panel-scratch');
    const panelBlindbox = document.getElementById('tab-panel-blindbox');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panelScratch?.classList.toggle('hidden', target !== 'scratch');
        panelBlindbox?.classList.toggle('hidden', target !== 'blindbox');
        if (target === 'scratch') resizeScratchCanvas(false);
      });
    });

    // --- PART A: TACTILE SCRATCH-OFF CARD ---
    const scratchCards = [
      { tag: 'THROWBACK DATE', emoji: '🥩', title: 'Quay lại ăn Steak buổi hẹn đầu', desc: 'Lần này anh thuộc đường tới nhà đón em lắm rồi, không chạy qua chạy lại 3 lần nữa đâu nhé!' },
      { tag: 'MOVIE NIGHT', emoji: '🎬', title: 'Đi xem phim + nắm tay suốt bộ phim', desc: 'Ôn lại kỷ niệm cái nắm tay đầu tiên, kèm bắp phô mai và nước size lớn.' },
      { tag: 'SPORTY DATE', emoji: '🏸', title: 'Làm kèo cầu lông rồi đi ăn no nê', desc: 'Vận động cho vui xong thưởng ngay một bữa lẩu hoặc đồ nướng anh bao.' },
      { tag: 'PHOTO DATE', emoji: '📸', title: 'Chụp bộ Photobooth 4 tấm mới toanh', desc: 'Tạo 4 dáng thật vui rồi đem về lưu kỷ niệm nhé.' },
      { tag: 'WINTER CHILL', emoji: '🧋', title: 'Trà sữa / Matcha nóng + dạo phố tối', desc: 'Tan làm đi chậm lại một chút, nghe nhạc và kể nhau nghe chuyện cả ngày.' },
      { tag: 'FOOD DATE', emoji: '🍲', title: 'Đi ăn lẩu / đồ nướng anh bao trọn gói', desc: 'Lam Linh chỉ việc chọn quán mình thích, lịch còn lại để anh lo.' },
      { tag: 'SPECIAL PASS', emoji: '✨', title: '1 điều ước bất kỳ của Lam Linh', desc: 'Chụp màn hình tấm thẻ này lại để dùng vào bất kỳ cuối tuần nào.' }
    ];

    const sCanvas = document.getElementById('scratch-canvas');
    const sInner = document.getElementById('scratch-card-inner');
    const sProgress = document.getElementById('scratch-progress-label');
    const btnNewScratch = document.getElementById('btn-new-scratch');

    let sCtx = sCanvas ? sCanvas.getContext('2d', { willReadFrequently: true }) : null;
    let isDrawing = false;
    let isRevealed = false;
    let scratchIdx = 0;

    function fillScratchFoil() {
      if (!sCanvas || !sCtx) return;
      const w = sCanvas.width;
      const h = sCanvas.height;
      sCtx.globalCompositeOperation = 'source-over';

      const grad = sCtx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#132744');
      grad.addColorStop(0.5, '#23589a');
      grad.addColorStop(1, '#3b82f6');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, w, h);

      // Subtle diagonal shimmer lines
      sCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      sCtx.lineWidth = 2;
      for (let x = -h; x < w + h; x += 28) {
        sCtx.beginPath();
        sCtx.moveTo(x, 0);
        sCtx.lineTo(x + h, h);
        sCtx.stroke();
      }

      // Text prompt on foil
      sCtx.fillStyle = '#ffffff';
      sCtx.textAlign = 'center';
      sCtx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      sCtx.fillText('✦ CÀO ĐỂ MỞ LỊCH HẸN ✦', w / 2, h / 2 - 6);
      sCtx.fillStyle = 'rgba(219, 234, 254, 0.85)';
      sCtx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      sCtx.fillText('Dùng ngón tay hoặc chuột cào trực tiếp lên thẻ', w / 2, h / 2 + 22);
    }

    function resizeScratchCanvas(resetFoil = true) {
      if (!sCanvas || !sInner) return;
      const rect = sInner.getBoundingClientRect();
      if (rect.width === 0) return;
      sCanvas.width = Math.round(rect.width);
      sCanvas.height = Math.round(rect.height);
      if (resetFoil) {
        isRevealed = false;
        sCanvas.classList.remove('cleared');
        if (sProgress) sProgress.textContent = 'Đã cào: 0%';
        fillScratchFoil();
      }
    }

    function loadScratchCard(idx) {
      scratchIdx = idx % scratchCards.length;
      const item = scratchCards[scratchIdx];
      const tagEl = document.getElementById('scratch-tag');
      const emojiEl = document.getElementById('scratch-emoji');
      const titleEl = document.getElementById('scratch-title');
      const descEl = document.getElementById('scratch-desc');

      if (tagEl) tagEl.textContent = item.tag;
      if (emojiEl) emojiEl.textContent = item.emoji;
      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.desc;

      resizeScratchCanvas(true);
    }

    function getPointerCoords(e) {
      const rect = sCanvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * sCanvas.width,
        y: ((clientY - rect.top) / rect.height) * sCanvas.height
      };
    }

    let checkThrottle = 0;
    function scratchAt(x, y) {
      if (!sCtx || isRevealed) return;
      sCtx.globalCompositeOperation = 'destination-out';
      sCtx.beginPath();
      sCtx.arc(x, y, 26, 0, Math.PI * 2);
      sCtx.fill();

      checkThrottle++;
      if (checkThrottle % 8 === 0) {
        const data = sCtx.getImageData(0, 0, sCanvas.width, sCanvas.height).data;
        let cleared = 0;
        const step = 32; // fast sampling
        const totalSamples = Math.floor(data.length / (4 * step));
        for (let i = 3; i < data.length; i += 4 * step) {
          if (data[i] === 0) cleared++;
        }
        const pct = Math.min(100, Math.round((cleared / totalSamples) * 100));
        if (sProgress) sProgress.textContent = `Đã cào: ${pct}%`;

        if (pct >= 42 && !isRevealed) {
          isRevealed = true;
          sCanvas.classList.add('cleared');
          if (sProgress) sProgress.textContent = 'Đã mở khóa 100%!';
          const rect = sInner.getBoundingClientRect();
          fx().launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 55);
          fx().showToast('🎉 Chốt lịch hẹn này nhé Lam Linh!');
        }
      }
    }

    if (sCanvas) {
      sCanvas.addEventListener('pointerdown', (e) => {
        isDrawing = true;
        const p = getPointerCoords(e);
        scratchAt(p.x, p.y);
      });
      sCanvas.addEventListener('pointermove', (e) => {
        if (!isDrawing) return;
        e.preventDefault();
        const p = getPointerCoords(e);
        scratchAt(p.x, p.y);
      });
      window.addEventListener('pointerup', () => (isDrawing = false));

      loadScratchCard(0);
      window.addEventListener('resize', () => {
        if (!isRevealed) resizeScratchCanvas(true);
      });
    }

    btnNewScratch?.addEventListener('click', () => {
      loadScratchCard(scratchIdx + 1);
    });

    // --- PART B: BLIND BOX / GACHA FOOD & DATE PICKER ---
    const CUSTOM_STORAGE_KEY = 'lam_linh_custom_blindbox_v1';
    const defaultIdeas = [
      { cat: 'food', label: 'ĂN UỐNG', title: 'Ăn Steak (lần này anh nhớ đường rồi!)', note: 'Món ra lâu chút cũng được, hai đứa lại tha hồ nói chuyện.' },
      { cat: 'food', label: 'ĂN UỐNG', title: 'Lẩu nóng hổi + tráng miệng kem', note: 'Trời lành lạnh đi làm về ăn lẩu là hết bài!' },
      { cat: 'food', label: 'ĂN UỐNG', title: 'Đồ nướng BBQ xèo xèo', note: 'Anh phụ trách nướng, Lam Linh chỉ việc ăn.' },
      { cat: 'food', label: 'ĂN UỐNG', title: 'Matcha Latte / Trà sữa + bánh ngọt', note: 'Combo nạp đường lấy lại năng lượng sau giờ làm.' },
      { cat: 'date', label: 'ĐI CHƠI', title: 'Đánh cầu lông giải nhiệt + ăn khuya', note: 'Nơi anh từng thầm ngắm cô gái xinh xắn nhất hội!' },
      { cat: 'date', label: 'ĐI CHƠI', title: 'Xem phim suất tối + nắm tay từ đầu tới cuối', note: 'Thêm combo bắp phô mai + nước ngọt size lớn.' },
      { cat: 'date', label: 'ĐI CHƠI', title: 'Đi chụp Photobooth 4 tấm Hàn Quốc', note: 'Bắt buộc phải có ít nhất 1 tấm làm mặt hài!' },
      { cat: 'chill', label: 'CHILL NHẸ', title: 'Quán cafe nhạc Acoustic / Lo-fi', note: 'Ngồi cạnh nhau kể chuyện cả tuần qua.' },
      { cat: 'chill', label: 'CHILL NHẸ', title: 'Tự nấu một bữa ăn đơn giản cùng nhau', note: 'Nấu món gì đơn giản thôi, miễn hai đứa cùng làm là vui rồi.' },
      { cat: 'chill', label: 'CHILL NHẸ', title: 'Dạo phố đêm & ghé cửa hàng tiện lợi', note: 'Đơn giản nhưng lúc nào đi cùng Lam Linh cũng vui.' }
    ];

    let customIdeas = [];
    try {
      customIdeas = JSON.parse(localStorage.getItem(CUSTOM_STORAGE_KEY) || '[]');
    } catch (e) {}

    let activeCat = 'all';
    const filterBtns = document.querySelectorAll('#blindbox-filters .f-pill');
    const cube = document.getElementById('blindbox-cube');
    const resultBox = document.getElementById('blindbox-result');
    const btnPop = document.getElementById('btn-pop-blindbox');
    const customForm = document.getElementById('custom-idea-form');
    const customInput = document.getElementById('custom-idea-input');

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-cat');
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    function popBlindBox() {
      const pool = [...defaultIdeas, ...customIdeas].filter(
        (item) => activeCat === 'all' || item.cat === activeCat
      );
      if (pool.length === 0) return;

      cube?.classList.remove('shaking');
      void cube?.offsetWidth;
      cube?.classList.add('shaking');

      setTimeout(() => {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const catEl = document.getElementById('bbr-cat');
        const titleEl = document.getElementById('bbr-title');
        const noteEl = document.getElementById('bbr-note');

        if (catEl) catEl.textContent = pick.label;
        if (titleEl) titleEl.textContent = pick.title;
        if (noteEl) noteEl.textContent = pick.note;

        resultBox?.classList.remove('hidden');
        const rect = cube ? cube.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
        fx().launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 40);
      }, 450);
    }

    cube?.addEventListener('click', popBlindBox);
    btnPop?.addEventListener('click', popBlindBox);

    customForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = customInput?.value.trim();
      if (!val) return;
      customIdeas.push({
        cat: 'food',
        label: 'MÓN LAM LINH THÊM',
        title: val,
        note: 'Món do chính Lam Linh đề xuất — ưu tiên chốt kèo!'
      });
      localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customIdeas));
      customInput.value = '';
      fx().showToast(`Đã thêm "${val}" vào túi mù!`);
    });
  })();

  // ==========================================================================
  // 4. INTERACTIVE NIGHT-SKY STAR MAP (20/10/2026)
  // ==========================================================================
  (function initStarMap() {
    const canvas = document.getElementById('starmap-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;

    const memoryStars = [
      {
        x: 0.50, y: 0.34, label: 'Tối 09/10',
        constellation: '✦ CHÒM SAO THIÊN NGA (CYGNUS)',
        title: 'Tối 09/10 & Bữa liên hoan cầu lông',
        body: 'Tối 09/10 có chút men nên anh mới dám nhắn tin làm quen, xong lúc gặp lại thì cực kỳ ngại ngùng. Hôm liên hoan cầu lông anh chỉ thầm nhìn em xinh xắn từ xa — còn bây giờ thì thật sự tự hào khi Lam Linh là bạn gái của anh kkkk.'
      },
      {
        x: 0.30, y: 0.44, label: 'Bức thư tay',
        constellation: '✦ SAO CHỨC NỮ (VEGA • LYRA)',
        title: 'Bức thư tay đầu tiên anh từng nhận',
        body: 'Chiều hôm đó anh chuẩn bị kỹ lắm mà vẫn không ngờ lại được em tặng quà kèm bức thư tay. Đó là lần đầu tiên anh nhận được thư tay từ một người — anh giữ kỹ lắm, mỗi lần nhớ lại vẫn thấy vui.'
      },
      {
        x: 0.69, y: 0.39, label: 'Quán Steak',
        constellation: '✦ CHÒM SAO THIÊN HẬU (CASSIOPEIA)',
        title: 'Chạy qua lại 3 lần đón em & Cô gái đỏ mặt',
        body: 'Chiều xin nghỉ ở nhà chuẩn bị kỹ từng thứ nhỏ nhất, tối chạy kiếm nhà đón em mà hồi hộp cứ đi qua đi lại tận 3 lần mới thấy. Vào quán steak món ra rất lâu, hai đứa cứ nói chuyện mãi — chỉ nhớ lúc đó em ngại đỏ mặt, không dám nhìn thẳng vào anh.'
      },
      {
        x: 0.62, y: 0.64, label: 'Rạp phim',
        constellation: '✦ TỨ GIÁC PHI MÃ (PEGASUS)',
        title: 'Cái nắm tay đầu tiên',
        body: 'Ngay hôm sau buổi hẹn ăn steak, hai đứa lại rủ nhau đi xem phim — và tối hôm đó đánh dấu cái nắm tay đầu tiên của tụi mình.'
      },
      {
        x: 0.34, y: 0.68, label: 'Đêm 20/10',
        constellation: '✦ CHÒM SAO THIÊN ƯNG (AQUILA)',
        title: 'Chính thức quen nhau & Nụ hôn đầu tiên',
        body: 'Ngày 20/10/2026 — hôm hai đứa chính thức nói ra tình cảm của mình và trao nhau nụ hôn đầu tiên, đánh dấu chặng đường chính thức bên nhau.'
      },
      {
        x: 0.50, y: 0.80, label: 'Đi lâu dài',
        constellation: '✦ ĐẠI TINH VÂN LẠP HỘ (ORION RISING)',
        title: 'Cùng đi làm, đi chơi & Hiểu nhau hơn',
        body: 'Cùng đi làm, đi ăn rồi đi chơi với nhau suốt thời gian qua. Đôi lúc có vài chuyện nhỏ làm hai đứa hơi buồn, nhưng cả hai vẫn luôn ở cạnh và cố gắng hiểu nhau hơn — mong hai đứa mình giữ mãi sự ấm áp này và đi cùng nhau thật lâu.'
      }
    ];

    // Background static twinkling stars inside circle
    const bgStars = Array.from({ length: 160 }, () => {
      const r = Math.sqrt(Math.random()) * (W * 0.46);
      const a = Math.random() * Math.PI * 2;
      return {
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r,
        size: 0.6 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2
      };
    });

    // Subtle decorative constellation segments connecting our memory stars
    const links = [[0, 1], [0, 2], [2, 3], [0, 4], [4, 5], [3, 5], [1, 4]];

    let activeStarIdx = 0;
    const pillsWrap = document.getElementById('star-selector-pills');

    function selectStar(idx) {
      activeStarIdx = idx;
      const st = memoryStars[idx];
      const elCon = document.getElementById('sn-constellation');
      const elIdx = document.getElementById('sn-index');
      const elTitle = document.getElementById('sn-title');
      const elBody = document.getElementById('sn-body');

      if (elCon) elCon.textContent = st.constellation;
      if (elIdx) elIdx.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(memoryStars.length).padStart(2, '0')}`;
      if (elTitle) elTitle.textContent = st.title;
      if (elBody) elBody.textContent = st.body;

      document.querySelectorAll('#star-selector-pills .star-pill-btn').forEach((btn, i) => {
        btn.classList.toggle('active', i === idx);
      });
    }

    if (pillsWrap) {
      pillsWrap.innerHTML = memoryStars
        .map((st, i) => `<button class="star-pill-btn ${i === 0 ? 'active' : ''}" data-star="${i}">✦ ${st.label}</button>`)
        .join('');
      pillsWrap.querySelectorAll('.star-pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => selectStar(Number(btn.getAttribute('data-star'))));
      });
    }

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;

      let closest = -1;
      let minDist = 48;
      memoryStars.forEach((st, i) => {
        const d = Math.hypot(px - st.x * W, py - st.y * H);
        if (d < minDist) {
          minDist = d;
          closest = i;
        }
      });

      if (closest !== -1) selectStar(closest);
    });

    function drawStarMap() {
      const t = performance.now() * 0.002;
      ctx.clearRect(0, 0, W, H);

      // Deep night sky radial background
      const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, W * 0.5);
      bg.addColorStop(0, '#13284a');
      bg.addColorStop(0.65, '#0a1426');
      bg.addColorStop(1, '#060c18');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, W * 0.495, 0, Math.PI * 2);
      ctx.fill();

      // Celestial guide rings
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.12)';
      ctx.lineWidth = 1;
      [0.2, 0.34, 0.47].forEach((rf) => {
        ctx.beginPath();
        ctx.arc(cx, cy, W * rf, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Crosshairs
      ctx.beginPath();
      ctx.moveTo(cx, 18); ctx.lineTo(cx, H - 18);
      ctx.moveTo(18, cy); ctx.lineTo(W - 18, cy);
      ctx.stroke();

      // Twinkling background stars
      bgStars.forEach((s) => {
        const a = 0.25 + 0.65 * Math.abs(Math.sin(t + s.phase));
        ctx.fillStyle = `rgba(226, 238, 255, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Constellation lines
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 5]);
      links.forEach(([a, b]) => {
        const sa = memoryStars[a];
        const sb = memoryStars[b];
        ctx.beginPath();
        ctx.moveTo(sa.x * W, sa.y * H);
        ctx.lineTo(sb.x * W, sb.y * H);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Interactive Memory Stars
      memoryStars.forEach((st, i) => {
        const sx = st.x * W;
        const sy = st.y * H;
        const isActive = i === activeStarIdx;

        // Pulsing halo
        const pulse = isActive ? 16 + Math.sin(t * 2.5) * 4 : 9 + Math.sin(t + i) * 2;
        const halo = ctx.createRadialGradient(sx, sy, 2, sx, sy, pulse * 1.6);
        halo.addColorStop(0, isActive ? 'rgba(147, 197, 253, 0.9)' : 'rgba(147, 197, 253, 0.45)');
        halo.addColorStop(1, 'rgba(147, 197, 253, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, pulse * 1.6, 0, Math.PI * 2);
        ctx.fill();

        if (isActive) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sx, sy, pulse, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Core star diamond/dot
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, sy, isActive ? 6 : 4.2, 0, Math.PI * 2);
        ctx.fill();

        // Small label
        ctx.fillStyle = isActive ? '#ffffff' : 'rgba(219, 234, 254, 0.72)';
        ctx.font = isActive ? '700 13px "Plus Jakarta Sans", sans-serif' : '500 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(st.label, sx, sy - 16);
      });

      requestAnimationFrame(drawStarMap);
    }

    selectStar(0);
    requestAnimationFrame(drawStarMap);
  })();

  // ==========================================================================
  // 5. KOREAN LIFE4CUTS 4-CUT PHOTOBOOTH STUDIO
  // ==========================================================================
  (function initPhotobooth() {
    const canvas = document.getElementById('photobooth-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const themes = {
      cobalt:    { bg: '#1d4e89', text: '#ffffff', sub: '#93c5fd', border: 'rgba(255,255,255,0.2)' },
      porcelain: { bg: '#ffffff', text: '#0f172a', sub: '#23589a', border: '#e2e8f0' },
      midnight:  { bg: '#0d1522', text: '#f8fafc', sub: '#93c5fd', border: 'rgba(255,255,255,0.16)' },
      winter:    { bg: '#dbeafe', text: '#1e3a5f', sub: '#23589a', border: '#ffffff' }
    };

    let currentTheme = 'cobalt';
    let currentStamp = 'LAM LINH • 20.10.2026';
    let loadedImages = [];

    const defaultSources = [
      'data/photo-1.jpg',
      'data/photo-2.jpg',
      'data/photo-3.jpg',
      'data/photo-1.jpg'
    ];

    function loadImagesFromUrls(urls) {
      Promise.all(
        urls.map(
          (src) =>
            new Promise((resolve) => {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => resolve(img);
              img.onerror = () => resolve(null);
              img.src = src;
            })
        )
      ).then((imgs) => {
        loadedImages = imgs;
        renderStrip(canvas, 1);
      });
    }

    function renderStrip(targetCanvas, scale = 1) {
      const g = targetCanvas.getContext('2d');
      const W = 440 * scale;
      const H = 1180 * scale;
      targetCanvas.width = W;
      targetCanvas.height = H;

      const t = themes[currentTheme] || themes.cobalt;
      g.fillStyle = t.bg;
      g.fillRect(0, 0, W, H);

      const padX = 28 * scale;
      const padTop = 30 * scale;
      const gap = 16 * scale;
      const frameW = W - padX * 2;
      const frameH = 236 * scale;

      for (let i = 0; i < 4; i++) {
        const y = padTop + i * (frameH + gap);
        const img = loadedImages[i];

        g.save();
        g.beginPath();
        g.roundRect(padX, y, frameW, frameH, 8 * scale);
        g.clip();

        if (img) {
          // Smart cover crop
          const ratio = Math.max(frameW / img.width, frameH / img.height);
          const iw = img.width * ratio;
          const ih = img.height * ratio;
          // Slightly favor top-center for portraits
          const ox = padX + (frameW - iw) / 2;
          const oy = y + (frameH - ih) * 0.35;
          g.drawImage(img, ox, oy, iw, ih);
        } else {
          g.fillStyle = '#1e3a5f';
          g.fillRect(padX, y, frameW, frameH);
        }

        // Subtle frame outline
        g.strokeStyle = t.border;
        g.lineWidth = 2 * scale;
        g.strokeRect(padX, y, frameW, frameH);
        g.restore();
      }

      // Bottom Editorial Stamp
      const footerY = padTop + 4 * (frameH + gap) + 32 * scale;
      g.fillStyle = t.text;
      g.textAlign = 'center';
      g.font = `italic 700 ${28 * scale}px "Cormorant Garamond", Georgia, serif`;
      g.fillText('Lam Linh', W / 2, footerY);

      g.fillStyle = t.sub;
      g.font = `700 ${12 * scale}px "Plus Jakarta Sans", sans-serif`;
      g.fillText(currentStamp, W / 2, footerY + 28 * scale);

      g.fillStyle = t.sub;
      g.globalAlpha = 0.65;
      g.font = `600 ${10 * scale}px "Plus Jakarta Sans", sans-serif`;
      g.fillText('LIFE4CUTS • SINCE 20.10.2026', W / 2, footerY + 52 * scale);
      g.globalAlpha = 1;
    }

    // Swatch buttons
    document.querySelectorAll('#pb-theme-swatches .pb-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentTheme = btn.getAttribute('data-theme');
        document.querySelectorAll('#pb-theme-swatches .pb-swatch').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        renderStrip(canvas, 1);
      });
    });

    // Stamp buttons
    document.querySelectorAll('#pb-stamp-pills .pb-stamp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentStamp = btn.getAttribute('data-stamp');
        document.querySelectorAll('#pb-stamp-pills .pb-stamp-btn').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        renderStrip(canvas, 1);
      });
    });

    // Optional custom phone photos (100% local in browser)
    const uploadInput = document.getElementById('pb-custom-upload');
    uploadInput?.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []).slice(0, 4);
      if (!files.length) return;
      const urls = [];
      for (let i = 0; i < 4; i++) {
        urls.push(URL.createObjectURL(files[i % files.length]));
      }
      loadImagesFromUrls(urls);
      fx().showToast(`Đã ghép ${files.length} ảnh mới vào khung 4 tấm!`);
    });

    // Export high-res PNG (880 x 2360)
    document.getElementById('btn-download-4cut')?.addEventListener('click', () => {
      const exportCanvas = document.createElement('canvas');
      renderStrip(exportCanvas, 2);
      const link = document.createElement('a');
      link.download = `LamLinh-4Cut-${currentTheme}.png`;
      link.href = exportCanvas.toDataURL('image/png');
      link.click();
      fx().launchConfetti(window.innerWidth / 2, window.innerHeight / 2, 48);
      fx().showToast('📸 Đã tải dải ảnh 4 tấm về máy!');
    });

    loadImagesFromUrls(defaultSources);
  })();

  // ==========================================================================
  // 6. OPEN WHEN CAPSULES ("MỞ KHI...")
  // ==========================================================================
  (function initOpenWhenCapsules() {
    const capsuleData = {
      christmas: {
        tag: '25.12.2026 • GIÁNG SINH ĐẦU TIÊN',
        title: 'Giáng sinh vui vẻ nhé, Lam Linh ❄️',
        body: 'Giáng sinh đầu tiên của hai đứa kể từ cột mốc 20/10.\n\nChúc Lam Linh mùa Noel này thật nhiều niềm vui, ăn thật ngon, lúc nào cũng rạng rỡ — và tối nay đi chơi nhớ mặc áo đủ ấm nhé!',
        btn: 'Thả tuyết chúc Noel ❄️'
      },
      tired: {
        tag: 'RECHARGE MODE',
        title: 'Hôm nay đi làm hơi mệt đúng không?',
        body: 'Đừng ráng quá sức nhé — tan làm nhắn anh qua đón, hai đứa đi ăn món em thích hoặc làm ly nước mát cho nhẹ đầu.',
        btn: 'Nạp lại pin +100%'
      },
      argue: {
        tag: 'PEACE TREATY',
        title: 'Khi tụi mình hơi buồn một chút',
        body: 'Lúc nào hai đứa có chuyện làm nhau hơi buồn thì đừng im lặng lâu nhé.\n\nTụi mình cứ ngồi lại nói rõ với nhau, anh luôn sẵn sàng lắng nghe để hiểu Lam Linh hơn — rồi làm hòa đi ăn một bữa ngon là vui lại ngay.',
        btn: 'Làm hòa & đi ăn ngon 🤝'
      },
      hungry: {
        tag: 'LATE NIGHT CRAVING',
        title: 'Bụng đang kêu đúng không?',
        body: 'Nửa đêm mà nhớ tới quán steak hay nồi lẩu nóng hổi thì đúng là khó ngủ thật.\n\nLên ngay tab “Xé túi mù” ở trên chọn sẵn một món cho ngày mai, rồi nhắn anh để mai tan làm tụi mình đi ăn luôn nhé!',
        btn: 'Chốt kèo đi ăn ngay 🍜'
      },
      smile: {
        tag: 'GOOD VIBES • CHỈ HAI ĐỨA HIỂU',
        title: 'Chuyện nhỏ chỉ hai đứa hiểu',
        body: 'Nhắc nhẹ kẻo quên: Có một người hồi hộp đi ăn buổi đầu đến mức xin nghỉ làm cả buổi chiều ở nhà chuẩn bị, tối chạy kiếm nhà đón em còn đi qua đi lại tận 3 lần mới thấy.\n\nNhưng anh cũng nhớ rất rõ có một người ngồi quán steak ngại đỏ cả mặt, không dám nhìn thẳng vào anh đâu nhé 😉',
        btn: 'Cười cái nào 🎉'
      }
    };

    const modal = document.getElementById('capsule-modal');
    const btnClose = document.getElementById('btn-close-capsule');
    const btnAction = document.getElementById('btn-capsule-action');

    function openCapsule(key) {
      const data = capsuleData[key];
      if (!data) return;

      document.getElementById('cm-tag').textContent = data.tag;
      document.getElementById('cm-title').textContent = data.title;
      document.getElementById('cm-body').textContent = data.body;
      if (btnAction) btnAction.textContent = data.btn;

      modal?.classList.remove('hidden');
      document.body.classList.add('modal-open');
    }

    function closeCapsule() {
      modal?.classList.add('hidden');
      document.body.classList.remove('modal-open');
    }

    document.querySelectorAll('#capsules-grid .capsule-card').forEach((card) => {
      card.addEventListener('click', () => {
        openCapsule(card.getAttribute('data-capsule'));
      });
    });

    btnClose?.addEventListener('click', closeCapsule);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeCapsule();
    });

    btnAction?.addEventListener('click', () => {
      fx().launchConfetti(window.innerWidth / 2, window.innerHeight / 2, 55);
      fx().showToast('Chúc Lam Linh luôn vui và thật thoải mái nhé 💙');
      closeCapsule();
    });

    // Global Escape key closes any open modal
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCapsule();
        document.getElementById('wrapped-modal')?.classList.add('hidden');
        document.body.classList.remove('modal-open');
      }
    });
  })();
});
