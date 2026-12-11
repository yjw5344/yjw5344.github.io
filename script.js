/**
 * Nature Green Wedding Invitation
 * Korean Mobile 청첩장 - Script
 */

(function () {
  'use strict';

  /* ═══════════════════════════════════════════
     Utility Helpers
     ═══════════════════════════════════════════ */

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /** "2027-3-7" / "2027-03-07", "9:30" / "09:30" 모두 허용 (iOS Safari 호환) */
  function parseDateTime(dateStr, timeStr) {
    const [y, mo, d] = String(dateStr).split(/\D+/).map(Number);
    const [h = 0, mi = 0] = String(timeStr || '').split(/\D+/).map(Number);
    return new Date(y, mo - 1, d, h, mi);
  }

  function formatDate(dateStr, timeStr) {
    const d = parseDateTime(dateStr, timeStr);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const date = d.getDate();
    const day = days[d.getDay()];
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const period = hours < 12 ? '오전' : hours === 12 ? '낮' : '오후'; // 12시대는 '낮 12시'로 표기
    const h12 = hours % 12 || 12;
    const minuteStr = minutes > 0 ? ` ${minutes}분` : '';
    return `${year}년 ${month}월 ${date}일 ${day}요일 ${period} ${h12}시${minuteStr}`;
  }

  function getWeddingDateTime() {
    return parseDateTime(CONFIG.wedding.date, CONFIG.wedding.time);
  }

  /* ═══════════════════════════════════════════
     Image Auto-Detection
     ═══════════════════════════════════════════ */

  function loadImagesFromFolder(folder, maxAttempts = 50) {
    return new Promise(resolve => {
        const images = [];
        let current = 1;
        let consecutiveFails = 0;

        function tryNext() {
            if (current > maxAttempts || consecutiveFails >= 3) {
                resolve(images);
                return;
            }
            const img = new Image();
            const path = `images/${folder}/${current}.jpg`;
            img.onload = function() {
                images.push(path);
                consecutiveFails = 0;
                current++;
                tryNext();
            };
            img.onerror = function() {
                consecutiveFails++;
                current++;
                tryNext();
            };
            img.src = path;
        }

        tryNext();
    });
  }

  /* ═══════════════════════════════════════════
     Toast
     ═══════════════════════════════════════════ */

  let toastTimer = null;
  function showToast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2500);
  }

  /* ═══════════════════════════════════════════
     Clipboard
     ═══════════════════════════════════════════ */

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0;left:-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg || '복사되었습니다');
    } catch {
      showToast('복사에 실패했습니다');
    }
  }

  /* ═══════════════════════════════════════════
     OG Meta Tags
     ═══════════════════════════════════════════ */

  function setMetaTags() {
    const m = CONFIG.meta;
    document.title = m.title;
    const setMeta = (attr, val, content) => {
      const el = document.querySelector(`meta[${attr}="${val}"]`);
      if (el) el.setAttribute('content', content);
    };
    setMeta('property', 'og:title', m.title);
    setMeta('property', 'og:description', m.description);
    setMeta('property', 'og:image', 'images/og/1.jpg');
    setMeta('name', 'description', m.description);
  }

  /* ═══════════════════════════════════════════
     Curtain
     ═══════════════════════════════════════════ */

  function initCurtain() {
    const curtain = $('#curtain');
    const btn = $('#curtainBtn');
    const namesEl = $('#curtainNames');

    // If useCurtain is false, skip the curtain entirely
    if (CONFIG.useCurtain === false) {
      curtain.style.display = 'none';
      initFallingLeaves();
      return;
    }

    namesEl.textContent = `${CONFIG.groom.name}  &  ${CONFIG.bride.name}`;

    btn.addEventListener('click', () => {
      curtain.classList.add('is-open');
      document.body.classList.remove('no-scroll');
      setTimeout(() => {
        curtain.classList.add('is-hidden');
        initFallingLeaves();
      }, 1400);
    });

    document.body.classList.add('no-scroll');
  }

  /* ═══════════════════════════════════════════
     Falling Leaves Animation
     ═══════════════════════════════════════════ */

  function initFallingLeaves() {
    const canvas = $('#leafCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    const leaves = [];
    const LEAF_COUNT = 20;

    // Leaf color palette: green and golden tones
    const leafColors = [
      { fill: 'rgba(139, 158, 126, 0.6)', stroke: 'rgba(74, 94, 59, 0.3)' },   // sage green
      { fill: 'rgba(74, 94, 59, 0.5)', stroke: 'rgba(58, 75, 46, 0.3)' },       // forest green
      { fill: 'rgba(168, 184, 158, 0.5)', stroke: 'rgba(139, 158, 126, 0.3)' },  // light sage
      { fill: 'rgba(180, 165, 120, 0.5)', stroke: 'rgba(139, 115, 85, 0.3)' },   // golden
      { fill: 'rgba(160, 175, 130, 0.5)', stroke: 'rgba(100, 120, 70, 0.3)' },   // yellow-green
    ];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener('resize', resize);

    class Leaf {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height * -1 : -30;
        this.size = 10 + Math.random() * 14;
        this.speedY = 0.4 + Math.random() * 0.8;
        this.speedX = -0.2 + Math.random() * 0.4;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.025;
        this.oscillateAmp = 25 + Math.random() * 35;
        this.oscillateSpeed = 0.008 + Math.random() * 0.015;
        this.oscillateOffset = Math.random() * Math.PI * 2;
        this.opacity = 0.15 + Math.random() * 0.35;
        this.t = 0;
        this.colorSet = leafColors[Math.floor(Math.random() * leafColors.length)];
        this.leafType = Math.floor(Math.random() * 3); // 3 leaf shape variants
      }

      update() {
        this.t++;
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.t * this.oscillateSpeed + this.oscillateOffset) * 0.4;
        this.rotation += this.rotSpeed;
        if (this.y > height + 30) this.reset();
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = this.opacity;

        const s = this.size;

        if (this.leafType === 0) {
          // Oval leaf
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.5);
          ctx.bezierCurveTo(s * 0.5, -s * 0.4, s * 0.5, s * 0.4, 0, s * 0.5);
          ctx.bezierCurveTo(-s * 0.5, s * 0.4, -s * 0.5, -s * 0.4, 0, -s * 0.5);
          ctx.fillStyle = this.colorSet.fill;
          ctx.fill();
          // Vein
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.45);
          ctx.lineTo(0, s * 0.45);
          ctx.strokeStyle = this.colorSet.stroke;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        } else if (this.leafType === 1) {
          // Pointed leaf
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.6);
          ctx.bezierCurveTo(s * 0.4, -s * 0.2, s * 0.35, s * 0.3, 0, s * 0.6);
          ctx.bezierCurveTo(-s * 0.35, s * 0.3, -s * 0.4, -s * 0.2, 0, -s * 0.6);
          ctx.fillStyle = this.colorSet.fill;
          ctx.fill();
          // Vein
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.5);
          ctx.lineTo(0, s * 0.5);
          ctx.strokeStyle = this.colorSet.stroke;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        } else {
          // Round leaf
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.35, s * 0.45, 0, 0, Math.PI * 2);
          ctx.fillStyle = this.colorSet.fill;
          ctx.fill();
          // Vein
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.4);
          ctx.lineTo(0, s * 0.4);
          ctx.moveTo(0, -s * 0.1);
          ctx.lineTo(s * 0.2, -s * 0.25);
          ctx.moveTo(0, 0.1);
          ctx.lineTo(-s * 0.2, -s * 0.05);
          ctx.strokeStyle = this.colorSet.stroke;
          ctx.lineWidth = 0.4;
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    for (let i = 0; i < LEAF_COUNT; i++) {
      leaves.push(new Leaf());
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      leaves.forEach(l => {
        l.update();
        l.draw();
      });
      requestAnimationFrame(animate);
    }

    animate();
  }

  /* ═══════════════════════════════════════════
     Hero Section
     ═══════════════════════════════════════════ */

  function initHero() {
    const heroPhoto = $('#heroPhoto');
    // 사진 비율을 CSS(--hero-ratio)에 알려 줘서, 첫 화면 한 장에 맞게 사진 크기를 계산
    heroPhoto.addEventListener('load', () => {
      if (heroPhoto.naturalHeight) {
        $('#hero').style.setProperty('--hero-ratio', heroPhoto.naturalWidth / heroPhoto.naturalHeight);
      }
    });
    heroPhoto.src = 'images/hero/1.jpg';
    $('#heroDate').textContent = formatHeroDate(CONFIG.wedding.date, CONFIG.wedding.time);
    $('#heroVenue').textContent = [CONFIG.wedding.venue, CONFIG.wedding.hall].filter(Boolean).join(' ');
  }

  /** 첫 화면용 날짜: "2027년 3월 7일 일요일 낮 12시" / "… 오전 10시 30분" */
  function formatHeroDate(dateStr, timeStr) {
    const d = parseDateTime(dateStr, timeStr);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const h = d.getHours();
    const period = h < 12 ? '오전' : h === 12 ? '낮' : '오후';
    const min = d.getMinutes() ? ` ${d.getMinutes()}분` : '';
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}요일 ${period} ${h % 12 || 12}시${min}`;
  }

  /* ═══════════════════════════════════════════
     Countdown
     ═══════════════════════════════════════════ */

  function initCountdown() {
    const target = getWeddingDateTime();

    function update() {
      const now = new Date();
      const diff = target - now;

      const labelEl = $('#countdownLabel');

      if (diff <= 0) {
        $('#countDays').textContent = '0';
        $('#countHours').textContent = '0';
        $('#countMinutes').textContent = '0';
        $('#countSeconds').textContent = '0';
        labelEl.textContent = '결혼식이 시작되었습니다';
        return;
      }

      const totalDays = Math.ceil(diff / (1000 * 60 * 60 * 24));
      labelEl.textContent = `결혼식까지 D-${totalDays}`;

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      $('#countDays').textContent = days;
      $('#countHours').textContent = String(hours).padStart(2, '0');
      $('#countMinutes').textContent = String(minutes).padStart(2, '0');
      $('#countSeconds').textContent = String(seconds).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
  }

  /* ═══════════════════════════════════════════
     Greeting Section
     ═══════════════════════════════════════════ */

  function initGreeting() {
    $('#greetingTitle').textContent = CONFIG.greeting.title;
    $('#greetingContent').textContent = CONFIG.greeting.content;

    const g = CONFIG.groom;
    const b = CONFIG.bride;

    function parentLine(father, mother, fatherDeceased, motherDeceased) {
      const fd = fatherDeceased ? ' deceased' : '';
      const md = motherDeceased ? ' deceased' : '';
      return `<span class="parent-name${fd}">${father}</span> · <span class="parent-name${md}">${mother}</span>`;
    }

    const parentsHTML = `
      <div class="parent-row">
        <span class="parent-names">${parentLine(g.father, g.mother, g.fatherDeceased, g.motherDeceased)}</span>
        <span class="parent-of">의</span>
        <span class="parent-rel">아들</span>
        <span class="child-name">${g.firstName || g.name}</span>
      </div>
      <div class="parent-row">
        <span class="parent-names">${parentLine(b.father, b.mother, b.fatherDeceased, b.motherDeceased)}</span>
        <span class="parent-of">의</span>
        <span class="parent-rel">딸</span>
        <span class="child-name">${b.firstName || b.name}</span>
      </div>
    `;

    $('#greetingParents').innerHTML = parentsHTML;
  }

  /* ═══════════════════════════════════════════
     Calendar Section
     ═══════════════════════════════════════════ */

  function initCalendar() {
    $('#scheduleDate').textContent = formatDate(CONFIG.wedding.date, CONFIG.wedding.time);

    const dt = getWeddingDateTime();
    const year = dt.getFullYear();
    const month = dt.getMonth();
    const weddingDay = dt.getDate();

    const grid = $('#calendarGrid');

    // Header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    grid.innerHTML = `<div class="calendar__header">${monthNames[month]} ${year}</div>`;

    // Weekdays
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const wdRow = document.createElement('div');
    wdRow.className = 'calendar__weekdays';
    weekdays.forEach(wd => {
      const el = document.createElement('span');
      el.className = 'calendar__weekday';
      el.textContent = wd;
      wdRow.appendChild(el);
    });
    grid.appendChild(wdRow);

    // Days
    const daysContainer = document.createElement('div');
    daysContainer.className = 'calendar__days';

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('span');
      empty.className = 'calendar__day is-empty';
      daysContainer.appendChild(empty);
    }

    for (let d = 1; d <= lastDate; d++) {
      const dayEl = document.createElement('span');
      dayEl.className = 'calendar__day';
      if (d === weddingDay) dayEl.classList.add('is-today');
      dayEl.textContent = d;
      daysContainer.appendChild(dayEl);
    }

    grid.appendChild(daysContainer);
  }

  /* ═══════════════════════════════════════════
     Gallery Section
     ═══════════════════════════════════════════ */

  const GALLERY_PREVIEW = 9; // 갤러리에 처음 보여줄 사진 수

  function initGallery(galleryImages) {
    const grid = $('#galleryGrid');
    const placeholder = grid.querySelector('.loading-placeholder');
    if (placeholder) placeholder.remove();

    if (galleryImages.length === 0) {
      const gallerySection = $('#gallery');
      if (gallerySection) gallerySection.style.display = 'none';
      return;
    }

    const hiddenItems = [];
    galleryImages.forEach((src, i) => {
      const div = document.createElement('div');
      div.className = 'gallery__item animate-item';
      div.setAttribute('data-animate', 'scale-in');
      div.innerHTML = `<img src="${src}" alt="갤러리 사진 ${i + 1}" loading="lazy">`;
      div.addEventListener('click', () => openPhotoModal(galleryImages, i));
      // 처음에는 GALLERY_PREVIEW장까지만 보이고 나머지는 '더 보기'로 펼침
      if (i >= GALLERY_PREVIEW) { div.hidden = true; hiddenItems.push(div); }
      grid.appendChild(div);
    });

    const moreBtn = $('#galleryMoreBtn');
    if (!moreBtn || hiddenItems.length === 0) return;
    moreBtn.hidden = false;
    const label = moreBtn.querySelector('.gallery__more-label');
    let expanded = false;
    moreBtn.addEventListener('click', () => {
      expanded = !expanded;

      // 접을 때: 사진을 숨기기 '전에' 갤러리 제목 위치로 먼저 즉시 이동.
      // (먼저 숨기면 페이지 높이가 갑자기 줄어드는데, iOS Safari는 스크롤 위치 고정(scroll anchoring)이 없어
      //  화면이 아래쪽 엉뚱한 섹션으로 튀고, 이어지는 부드러운 스크롤도 어긋남.
      //  제목으로 먼저 올라가 있으면 숨겨지는 사진은 모두 화면 아래쪽이라 화면이 움직이지 않음)
      if (!expanded) {
        const gallery = $('#gallery');
        const top = Math.max(0, gallery.getBoundingClientRect().top + window.scrollY);
        const root = document.documentElement;
        const prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto'; // html의 smooth를 잠시 끄고 즉시 이동 (구형 Safari 호환)
        window.scrollTo(0, top);
        root.style.scrollBehavior = prev;
      }

      hiddenItems.forEach((el) => { el.hidden = !expanded; });
      label.textContent = expanded ? '접기' : '더 보기';
      moreBtn.setAttribute('aria-expanded', String(expanded));
      moreBtn.classList.toggle('is-expanded', expanded);
      moreBtn.blur(); // 포커스 표시가 남지 않도록
    });
  }

  /* ═══════════════════════════════════════════
     Photo Modal (with swipe)
     ═══════════════════════════════════════════ */

  let modalImages = [];
  let modalIndex = 0;
  let touchStartX = 0;
  let touchEndX = 0;
  let touchStartY = 0;
  let touchEndY = 0;

  /**
   * @param {object} [opts]
   * @param {boolean} [opts.zoomable] 약도처럼 글씨가 작은 사진: 화면 폭 가득 표시 + 누르면 확대/축소
   */
  function openPhotoModal(images, index, opts = {}) {
    modalImages = images;
    modalIndex = index;
    const modal = $('#photoModal');
    modal.classList.toggle('is-zoomable', !!opts.zoomable);
    modal.classList.remove('is-zoomed');
    showModalImage();
    if (opts.zoomable) $('#modalCounter').textContent = '사진을 누르면 확대돼요';
    modal.classList.add('is-open');
    lockScroll(); // 현재 스크롤 위치를 기억해 두고 배경 스크롤 잠금
  }

  function closePhotoModal() {
    const modal = $('#photoModal');
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open', 'is-zoomed');
    unlockScroll(); // 사진을 열기 전 위치로 복귀
  }

  /** 확대 가능한 사진(약도): 누른 지점을 중심으로 확대 ↔ 원래 크기 */
  function toggleModalZoom(e) {
    const modal = $('#photoModal');
    if (!modal.classList.contains('is-zoomable')) return;
    const container = $('#modalContainer');
    const img = $('#modalImg');
    const r = img.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;   // 누른 위치 (사진 기준 비율)
    const fy = (e.clientY - r.top) / r.height;
    const zoomed = modal.classList.toggle('is-zoomed');
    $('#modalCounter').textContent = zoomed ? '드래그해서 보기 · 다시 누르면 축소' : '사진을 누르면 확대돼요';
    if (zoomed) {
      const z = img.getBoundingClientRect();
      container.scrollLeft = z.width * fx - container.clientWidth / 2;
      container.scrollTop = z.height * fy - container.clientHeight / 2;
    }
  }

  function showModalImage() {
    const img = $('#modalImg');
    img.src = modalImages[modalIndex];
    // 사진이 1장(예: 약도)이면 "1 / 1" 표시는 숨김
    $('#modalCounter').textContent = modalImages.length > 1 ? `${modalIndex + 1} / ${modalImages.length}` : '';

    $('#modalPrev').style.display = modalIndex > 0 ? '' : 'none';
    $('#modalNext').style.display = modalIndex < modalImages.length - 1 ? '' : 'none';
  }

  function modalNavigate(dir) {
    const newIndex = modalIndex + dir;
    if (newIndex >= 0 && newIndex < modalImages.length) {
      modalIndex = newIndex;
      showModalImage();
    }
  }

  function initPhotoModal() {
    $('#modalClose').addEventListener('click', closePhotoModal);
    $('#modalImg').addEventListener('click', toggleModalZoom);
    $('#modalPrev').addEventListener('click', () => modalNavigate(-1));
    $('#modalNext').addEventListener('click', () => modalNavigate(1));

    const modal = $('#photoModal');
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.id === 'modalContainer') {
        closePhotoModal();
      }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closePhotoModal();
      if (e.key === 'ArrowLeft') modalNavigate(-1);
      if (e.key === 'ArrowRight') modalNavigate(1);
    });

    // Swipe support
    const container = $('#modalContainer');

    container.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      handleSwipe();
    }, { passive: true });
  }

  function handleSwipe() {
    if ($('#photoModal').classList.contains('is-zoomable')) return; // 확대 사진은 드래그로 이동
    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;
    const minSwipe = 50;

    if (Math.abs(diffX) < minSwipe || Math.abs(diffX) < Math.abs(diffY)) return;

    if (diffX > 0) {
      modalNavigate(1);  // swipe left -> next
    } else {
      modalNavigate(-1); // swipe right -> prev
    }
  }

  /* ═══════════════════════════════════════════
     Info Section (안내 탭)
     ═══════════════════════════════════════════ */

  function initInfoTabs() {
    const tabs = [...document.querySelectorAll('.info__tab')];
    if (!tabs.length) return;
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus({ preventScroll: true });
    };
    const section = $('#info');

    /** 탭을 바꾸고 안내 섹션 맨 위가 화면 맨 위에 오도록 (하단 메뉴 '안내'와 같은 위치) */
    const selectAndShow = (tab, focus) => {
      // 이미 선택된 탭을 다시 누르면 아무것도 하지 않음 (다른 탭으로 바뀔 때만 섹션으로 이동)
      if (tab.classList.contains('is-active')) {
        if (focus) tab.focus({ preventScroll: true });
        return;
      }
      const top = section.getBoundingClientRect().top;
      if (top < -2) {
        // 이미 섹션 아래쪽까지 내려와 있으면: 먼저 섹션 맨 위로 즉시 이동한 뒤 탭 전환
        // (탭 내용 높이가 바뀌면 iOS Safari는 스크롤 위치 고정이 없어 화면이 튀므로)
        const root = document.documentElement;
        const prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, Math.max(0, top + window.scrollY));
        root.style.scrollBehavior = prev;
        select(tab, focus);
      } else {
        select(tab, focus);
        if (top > 2) scrollToSection(section); // 섹션이 아래에 걸쳐 있으면 부드럽게 올림
      }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectAndShow(tab));
      // 키보드: 좌우 화살표로 탭 이동
      tab.addEventListener('keydown', (e) => {
        const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        selectAndShow(tabs[(i + dir + tabs.length) % tabs.length], true);
      });
    });
  }

  /* ═══════════════════════════════════════════
     Location Section
     ═══════════════════════════════════════════ */

  function initLocation() {
    const w = CONFIG.wedding;
    // 장소명과 홀을 한 줄로 (예: "더파티움 여의도 2층 파티움홀")
    $('#locationVenue').textContent = [w.venue, w.hall].filter(Boolean).join(' ');
    $('#locationAddress').textContent = w.address;
    // 약도: 누르면 사진 보기 창으로 크게 표시
    const mapImg = $('#locationMapImg');
    mapImg.src = 'images/location/1.jpg';
    mapImg.setAttribute('role', 'button');
    mapImg.setAttribute('tabindex', '0');
    mapImg.setAttribute('aria-label', '약도 크게 보기');
    const openMap = () => openPhotoModal([mapImg.src], 0, { zoomable: true });
    mapImg.addEventListener('click', openMap);
    mapImg.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMap(); }
    });
    // 약도 아래 교통 안내 (config.js의 wedding.transport)
    const guide = $('#locationGuide');
    if (Array.isArray(w.transport) && w.transport.length) {
      w.transport.forEach(({ label, text }) => {
        const row = document.createElement('div');
        row.className = 'location__guide-row';
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = text;
        row.append(dt, dd);
        guide.appendChild(row);
      });
      guide.hidden = false;
    }
    $('#kakaoMapBtn').href = w.mapLinks.kakao || '#';
    // 아이폰·아이패드는 네이버지도 앱 전용 주소로 (naver.me는 아이폰에서 '네이버 앱'이 열림)
    const ua = navigator.userAgent;
    const isIOS = !/Android/i.test(ua) && (/iPhone|iPad|iPod/i.test(ua)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)); // 아이패드(데스크톱 모드)
    $('#naverMapBtn').href = (isIOS && w.mapLinks.naverIOS) || w.mapLinks.naver || '#';
    initPressFeedback($$('.location__links .btn'));

    $('#copyAddressBtn').addEventListener('click', () => {
      copyToClipboard(w.address, '주소가 복사되었습니다');
    });
  }

  /**
   * 지도 버튼의 마우스 올림(.is-hover)·눌림(.is-pressed) 표시를 직접 켜고 끔.
   * 브라우저의 :hover/:active는 기기마다 풀리는 시점이 달라(아이폰 탭 후 :hover 유지,
   * 누르는 도중 앱·새 탭으로 넘어가면 :active 유지) 돌아왔을 때 눌린 채로 보이므로 쓰지 않음.
   */
  function initPressFeedback(buttons) {
    const timers = new Map();
    const reset = (btn) => {
      clearTimeout(timers.get(btn));
      btn.classList.remove('is-pressed', 'is-hover');
    };
    const resetAll = () => buttons.forEach(reset);

    buttons.forEach((btn) => {
      const releaseSoon = (ms) => {
        clearTimeout(timers.get(btn));
        timers.set(btn, setTimeout(() => btn.classList.remove('is-pressed'), ms));
      };

      // 마우스를 올린 표시는 실제 마우스일 때만 (터치는 hover 개념이 없음)
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') btn.classList.add('is-hover');
      });
      btn.addEventListener('pointerleave', () => {
        btn.classList.remove('is-hover');
        releaseSoon(0);
      });

      btn.addEventListener('pointerdown', () => {
        btn.classList.add('is-pressed');
        releaseSoon(600); // 손을 뗀 신호가 오지 않아도 0.6초 뒤엔 해제
      });
      btn.addEventListener('pointerup', () => releaseSoon(120)); // 눌린 모습이 잠깐은 보이도록
      btn.addEventListener('pointercancel', () => releaseSoon(0));

      // 클릭하면(지도로 이동) 표시를 모두 끔. 마우스가 버튼 위에 남아 있어도
      // 한 번 벗어났다 다시 올라오기 전까지는 마우스 올림 표시를 다시 붙이지 않음
      btn.addEventListener('click', () => {
        btn.blur();
        setTimeout(() => reset(btn), 120);
      });
    });

    // 지도 앱·새 탭에서 돌아오거나, 뒤로 가기로 돌아오거나, 창을 오갈 때 무조건 원래 모양으로
    document.addEventListener('visibilitychange', resetAll);
    window.addEventListener('pageshow', resetAll);
    window.addEventListener('focus', resetAll);
    window.addEventListener('blur', resetAll);
  }

  /* ═══════════════════════════════════════════
     Account Section (축의금)
     ═══════════════════════════════════════════ */

  function renderAccounts(accounts, containerId) {
    const container = $(`#${containerId}`);
    accounts.forEach((acc) => {
      const item = document.createElement('div');
      item.className = 'account-item';
      item.innerHTML = `
        <div class="account-item__info">
          <div class="account-item__role">${acc.role}</div>
          <div class="account-item__detail">
            <span class="account-item__name">${acc.name || ''}</span>
            ${acc.bank} ${acc.number}
          </div>
        </div>
        <button class="account-item__copy" data-account="${acc.bank} ${acc.number} ${acc.name || ''}">
          복사
        </button>
      `;
      container.appendChild(item);
    });
  }

  function initAccordion(triggerId, panelId) {
    const trigger = $(`#${triggerId}`);
    const panel = $(`#${panelId}`);

    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', !expanded);

      if (!expanded) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = '0';
      }
    });
  }

  function initAccounts() {
    renderAccounts(CONFIG.accounts.groom, 'groomAccountList');
    renderAccounts(CONFIG.accounts.bride, 'brideAccountList');

    initAccordion('groomAccordion', 'groomAccordionPanel');
    initAccordion('brideAccordion', 'brideAccordionPanel');

    // Copy account delegates
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.account-item__copy');
      if (!btn) return;
      const text = btn.dataset.account;
      copyToClipboard(text, '계좌번호가 복사되었습니다');
    });
  }

  /* ═══════════════════════════════════════════
     Loading Placeholders
     ═══════════════════════════════════════════ */

  function showLoadingPlaceholders() {
    const galleryGrid = $('#galleryGrid');

    const placeholderHTML = '<div class="loading-placeholder"><span class="loading-dot"></span><span class="loading-dot"></span><span class="loading-dot"></span></div>';

    if (galleryGrid) galleryGrid.innerHTML = placeholderHTML;
  }

  /* ═══════════════════════════════════════════
     Scroll Animations (IntersectionObserver)
     ═══════════════════════════════════════════ */

  function initScrollAnimations() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    // Observe initial static items
    $$('.animate-item').forEach((el) => observer.observe(el));

    // Re-observe after dynamic content is added (MutationObserver)
    const mutObs = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        m.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.classList && node.classList.contains('animate-item')) {
            observer.observe(node);
          }
          if (node.querySelectorAll) {
            node.querySelectorAll('.animate-item').forEach((el) => observer.observe(el));
          }
        });
      });
    });

    mutObs.observe(document.body, { childList: true, subtree: true });
  }

  /* ═══════════════════════════════════════════
     Scroll Lock (사진 보기 창)
     ═══════════════════════════════════════════ */

  let savedScrollY = 0;
  function lockScroll() {
    savedScrollY = window.scrollY;
    document.body.style.top = `-${savedScrollY}px`;
    document.body.classList.add('no-scroll');
  }

  function unlockScroll() {
    document.body.classList.remove('no-scroll');
    document.body.style.top = '';
    // html의 scroll-behavior: smooth 때문에 맨 위에서 미끄러져 내려오지 않도록 즉시 복귀
    window.scrollTo({ top: savedScrollY, behavior: 'instant' });
  }

  /* ═══════════════════════════════════════════
     Backend (Google Apps Script)
     ═══════════════════════════════════════════ */

  const BACKEND_ERRORS = {
    rate_limited: '요청이 많아요. 잠시 후 다시 시도해 주세요.',
    upload_closed: '지금은 사진을 받을 수 있는 기간이 아니에요.',
    invalid_type: '사진 또는 영상 파일만 올릴 수 있어요.',
    invalid_size: '파일을 읽을 수 없어요.',
    too_large: '파일 크기가 너무 커요.',
    origin_not_allowed: '허용되지 않은 주소에서 접속했어요.',
    drive_error: '저장 공간에 연결하지 못했어요.',
    server_error: '일시적인 오류가 발생했어요.'
  };

  function backendUrl() {
    return (CONFIG.interact && CONFIG.interact.endpoint || '').trim();
  }

  function todayStr() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  async function postToBackend(action, data) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    let res;
    try {
      // text/plain → CORS 사전요청 없이 전송되고, 응답 JSON도 읽을 수 있음
      res = await fetch(backendUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, ...data }),
        signal: ctrl.signal
      });
    } finally {
      clearTimeout(timer);
    }
    let json;
    try {
      json = await res.json();
    } catch {
      throw new Error('server_error');
    }
    if (!json || !json.ok) throw new Error((json && json.error) || 'server_error');
    return json;
  }

  function errorMessage(err, fallback) {
    return BACKEND_ERRORS[err && err.message] || fallback;
  }

  /* ═══════════════════════════════════════════
     Guest Photo / Video Upload
     (원본 그대로 Google Drive 이어올리기 업로드)
     ═══════════════════════════════════════════ */

  const CHUNK_SIZE = 8 * 1024 * 1024;  // 256KB의 배수여야 함
  const MAX_RETRIES = 3;
  const EXT_MIME = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp',
    heic: 'image/heic', heif: 'image/heif', dng: 'image/x-adobe-dng',
    mp4: 'video/mp4', m4v: 'video/x-m4v', mov: 'video/quicktime', '3gp': 'video/3gpp',
    webm: 'video/webm', mkv: 'video/x-matroska', avi: 'video/x-msvideo'
  };

  function mediaMime(file) {
    if (/^(image|video)\//.test(file.type)) return file.type;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    return EXT_MIME[ext] || '';
  }

  function formatBytes(n) {
    if (n >= 1024 ** 3) return `${(n / 1024 ** 3).toFixed(1)}GB`;
    if (n >= 1024 ** 2) return `${(n / 1024 ** 2).toFixed(1)}MB`;
    return `${Math.max(1, Math.round(n / 1024))}KB`;
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /** "bytes=0-1234" → 1235 (다음에 보낼 위치). 헤더를 못 읽으면 null */
  function parseRangeEnd(range) {
    const m = /bytes=\d+-(\d+)/.exec(range || '');
    return m ? Number(m[1]) + 1 : null;
  }

  function sendRange(url, body, contentRange, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', url);
      xhr.setRequestHeader('Content-Range', contentRange);
      if (onProgress) xhr.upload.onprogress = (e) => onProgress(e.loaded);
      xhr.onload = () => {
        let range = null;
        try { range = xhr.getResponseHeader('Range'); } catch { /* 노출되지 않은 헤더 */ }
        resolve({ status: xhr.status, range });
      };
      xhr.onerror = () => reject(new Error('network'));
      xhr.ontimeout = () => reject(new Error('network'));
      xhr.send(body);
    });
  }

  async function uploadToDrive(url, file, onProgress) {
    const size = file.size;
    let offset = 0;
    let retries = 0;

    while (offset < size) {
      const end = Math.min(offset + CHUNK_SIZE, size);
      try {
        const r = await sendRange(
          url,
          file.slice(offset, end),
          `bytes ${offset}-${end - 1}/${size}`,
          (loaded) => onProgress(offset + loaded)
        );
        if (r.status === 200 || r.status === 201) return;
        if (r.status === 308) {
          offset = parseRangeEnd(r.range) ?? end;
          retries = 0;
          onProgress(offset);
          continue;
        }
        if (r.status >= 400 && r.status < 500) {
          throw Object.assign(new Error('drive_error'), { fatal: true });
        }
        throw new Error('network'); // 5xx → 재시도
      } catch (err) {
        if (err.fatal || ++retries > MAX_RETRIES) throw err;
        await sleep(1000 * 2 ** retries);
        // 서버가 실제로 어디까지 받았는지 확인 후 이어서 전송
        try {
          const s = await sendRange(url, null, `bytes */${size}`);
          if (s.status === 200 || s.status === 201) return;
          if (s.status === 308) {
            const got = parseRangeEnd(s.range);
            if (got !== null) offset = got;
          }
        } catch { /* 다음 루프에서 같은 조각 재전송 */ }
      }
    }
  }

  function initUpload() {
    const cfg = CONFIG.interact && CONFIG.interact.upload;
    const form = $('#uploadForm');
    if (!cfg || !cfg.enabled) {
      form.hidden = true;
      $('#uploadDesc').textContent = '사진 받기는 준비 중이에요. 조금만 기다려 주세요.';
      return false;
    }

    const input = $('#uploadInput');
    const pickBtn = $('#uploadPickBtn');
    const pickLabel = $('#uploadPickLabel');
    const status = $('#uploadStatus');
    const list = $('#uploadList');
    const summaryText = $('#uploadSummaryText');
    const summaryPct = $('#uploadSummaryPct');
    const barFill = $('#uploadBarFill');
    const notice = $('#uploadNotice');
    const retryBtn = $('#uploadRetryBtn');
    const maxBytes = (cfg.maxFileMB || 2048) * 1024 * 1024;
    const maxFiles = cfg.maxFiles || 20;

    // 안내 문구를 config 값과 맞춤 (2048MB → 2GB)
    const maxMB = cfg.maxFileMB || 2048;
    const sizeLabel = maxMB >= 1024 ? `${+(maxMB / 1024).toFixed(1)}GB` : `${maxMB}MB`;
    $('#uploadLimit').innerHTML = `한 번에 <b>${maxFiles}개</b>, 파일당 <b>${sizeLabel}</b>까지 보낼 수 있어요`;

    let uploading = false;
    let failed = [];

    const notOpenYet = cfg.openFrom && todayStr() < cfg.openFrom;
    if (notOpenYet) pickBtn.classList.add('is-disabled');

    const pickedBox = $('#pickedBox');
    const pickedGrid = $('#pickedGrid');
    const pickedCount = $('#pickedCount');
    const sendBtn = $('#uploadSendBtn');
    let picked = []; // 보내기 전 고른 파일: { file, mime, key, url }

    function openPicker() {
      if (uploading) return;
      if (!backendUrl()) return showToast('사진 받기는 준비 중이에요.');
      if (notOpenYet) {
        const [, m, d] = cfg.openFrom.split('-').map(Number);
        return showToast(`${m}월 ${d}일부터 보내실 수 있어요.`);
      }
      input.click();
    }

    pickBtn.addEventListener('click', openPicker);

    /** 고른 파일을 목록에 더함 (중복·형식·크기·개수 확인) */
    function addPicked(files) {
      let dup = 0, badType = 0, badSize = 0, over = 0;
      files.forEach((file) => {
        const key = `${file.name}|${file.size}|${file.lastModified}`;
        if (picked.some((p) => p.key === key)) return dup++;
        const mime = mediaMime(file);
        if (!mime) return badType++;
        if (file.size === 0 || file.size > maxBytes) return badSize++;
        if (picked.length >= maxFiles) return over++;
        picked.push({ file, mime, key, url: URL.createObjectURL(file) });
      });
      const msgs = [];
      if (over) msgs.push(`${maxFiles}개까지만 고를 수 있어요.`);
      if (badSize) msgs.push(`${sizeLabel}가 넘는 파일 ${badSize}개는 뺐어요.`);
      if (badType) msgs.push(`사진·동영상이 아닌 파일 ${badType}개는 뺐어요.`);
      if (dup && !msgs.length) msgs.push('이미 고른 파일이에요.');
      if (msgs.length) showToast(msgs.join(' '));
      renderPicked();
    }

    function removePicked(key) {
      const i = picked.findIndex((p) => p.key === key);
      if (i < 0) return;
      URL.revokeObjectURL(picked[i].url);
      picked.splice(i, 1);
      renderPicked();
    }

    function clearPicked() {
      picked.forEach((p) => URL.revokeObjectURL(p.url));
      picked = [];
      renderPicked();
    }

    function renderPicked() {
      pickedGrid.innerHTML = '';
      picked.forEach((p) => {
        const li = document.createElement('li');
        li.className = 'picked__item';

        const isVideo = p.mime.startsWith('video/');
        if (isVideo) {
          const v = document.createElement('video');
          v.src = `${p.url}#t=0.1`; // iOS에서 첫 장면이 보이도록
          v.muted = true;
          v.playsInline = true;
          v.preload = 'metadata';
          li.appendChild(v);
          const badge = document.createElement('span');
          badge.className = 'picked__badge';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = '▶';
          li.appendChild(badge);
        } else {
          const img = document.createElement('img');
          img.src = p.url;
          img.alt = '';
          img.decoding = 'async';
          // HEIC 등 브라우저가 못 그리는 사진은 확장자만 표시
          img.onerror = () => {
            img.remove();
            li.classList.add('is-noimg');
            li.dataset.ext = (p.file.name.split('.').pop() || '').toUpperCase();
          };
          li.appendChild(img);
        }

        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'picked__remove';
        rm.setAttribute('aria-label', `${p.file.name} 빼기`);
        rm.textContent = '×';
        rm.addEventListener('click', () => removePicked(p.key));
        li.appendChild(rm);

        pickedGrid.appendChild(li);
      });

      if (picked.length && picked.length < maxFiles) {
        const li = document.createElement('li');
        const add = document.createElement('button');
        add.type = 'button';
        add.className = 'picked__add';
        add.innerHTML = '<span aria-hidden="true">+</span>추가';
        add.addEventListener('click', openPicker);
        li.appendChild(add);
        pickedGrid.appendChild(li);
      }

      const has = picked.length > 0;
      pickedBox.hidden = !has;
      pickBtn.hidden = has;
      if (has) {
        const total = picked.reduce((sum, p) => sum + p.file.size, 0);
        pickedCount.innerHTML = `<b>${picked.length}</b> / ${maxFiles}개 · ${formatBytes(total)}`;
        sendBtn.textContent = `${picked.length}개 보내기`;
      }
    }

    $('#pickedClear').addEventListener('click', clearPicked);

    sendBtn.addEventListener('click', () => {
      if (uploading || !picked.length) return;
      const files = picked.map((p) => p.file);
      clearPicked();
      run(files);
    });

    retryBtn.addEventListener('click', () => {
      if (!uploading && failed.length) run(failed.map((it) => it.file));
    });

    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };

    input.addEventListener('change', () => {
      const files = Array.from(input.files || []);
      input.value = '';
      if (!files.length) return;
      status.hidden = true; // 지난번 결과는 접고 새로 고른 목록을 보여 줌
      addPicked(files); // 한 번에 보낼 수 있는 개수 제한은 여기서 (많은 하객이 동시에 올릴 때 안정성)
    });

    async function run(files) {
      const items = [];
      list.innerHTML = '';

      files.forEach((file) => {
        const li = document.createElement('li');
        li.className = 'upload__item';
        const name = document.createElement('span');
        name.className = 'upload__name';
        name.textContent = file.name;
        const state = document.createElement('span');
        state.className = 'upload__state';
        li.append(name, state);
        list.appendChild(li);

        const item = { file, mime: mediaMime(file), li, state, loaded: 0, error: null };
        if (!item.mime) item.error = '지원하지 않는 형식';
        else if (file.size === 0) item.error = '빈 파일';
        else if (file.size > maxBytes) item.error = `${formatBytes(maxBytes)} 초과`;
        state.textContent = item.error || `대기 · ${formatBytes(file.size)}`;
        if (item.error) li.classList.add('is-error');
        items.push(item);
      });

      const valid = items.filter((it) => !it.error);
      const totalBytes = valid.reduce((s, it) => s + it.file.size, 0) || 1;
      const render = () => {
        const loaded = valid.reduce((s, it) => s + it.loaded, 0);
        const pct = Math.min(100, Math.floor((loaded / totalBytes) * 100));
        barFill.style.width = `${pct}%`;
        summaryPct.textContent = `${pct}%`;
      };

      status.hidden = false;
      retryBtn.hidden = true;
      notice.textContent = '다 보낼 때까지 이 페이지를 열어 두세요.';
      uploading = true;
      pickBtn.hidden = true; // 보내는 동안은 진행 카드만
      window.addEventListener('beforeunload', onBeforeUnload);
      render();

      const uploader = $('#uploaderName').value.trim();
      let doneCount = 0;

      for (let i = 0; i < valid.length; i++) {
        const it = valid[i];
        summaryText.textContent = `${valid.length}개 중 ${i + 1}번째 보내는 중`;
        it.state.textContent = '준비 중';
        try {
          const { uploadUrl } = await postToBackend('upload_init', {
            name: it.file.name,
            mimeType: it.mime,
            size: it.file.size,
            uploader,
            origin: location.origin
          });
          await uploadToDrive(uploadUrl, it.file, (bytes) => {
            it.loaded = Math.min(bytes, it.file.size);
            it.state.textContent = `${Math.floor((it.loaded / it.file.size) * 100)}%`;
            render();
          });
          it.loaded = it.file.size;
          it.state.textContent = '완료';
          it.li.classList.add('is-done');
          doneCount++;
        } catch (err) {
          console.error('Upload error:', it.file.name, err);
          it.loaded = 0;
          it.error = errorMessage(err, '실패');
          it.state.textContent = it.error;
          it.li.classList.add('is-error');
        }
        render();
      }

      uploading = false;
      pickBtn.hidden = false;
      pickLabel.textContent = '더 보내기';
      window.removeEventListener('beforeunload', onBeforeUnload);

      failed = items.filter((it) => it.error && it.mime && it.file.size > 0 && it.file.size <= maxBytes);
      const failCount = items.length - doneCount;
      summaryText.textContent = failCount
        ? `${doneCount}개 전달 · ${failCount}개 실패`
        : `${doneCount}개 모두 잘 받았어요`;
      notice.textContent = doneCount
        ? '보내 주신 장면, 소중히 간직할게요 🌿'
        : '보내지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.';
      retryBtn.hidden = failed.length === 0;
      if (doneCount) showToast(`${doneCount}개 잘 받았어요. 고맙습니다!`);
    }

    return true;
  }

  function initActionBar() {
    initUpload(); // 업로드가 꺼져 있으면 사진 올리기 탭에 '준비 중'만 표시
    initSectionNav();
    $('#actionBar').hidden = false;
    document.body.classList.add('has-action-bar');
    hideActionBarOnHero();
  }

  /** 첫 화면(히어로)이 화면 대부분을 차지하는 동안 하단 메뉴 숨김 */
  function hideActionBarOnHero() {
    const bar = $('#actionBar');
    const hero = $('#hero');
    if (!hero) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      // 히어로 아래쪽 끝이 화면 높이의 60% 위로 올라오면 메뉴 표시
      const heroBottom = hero.getBoundingClientRect().bottom;
      bar.classList.toggle('is-concealed', heroBottom > window.innerHeight * 0.6);
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /** 섹션 위쪽 여백(padding)을 건너뛰고 내용 시작점이 화면 위에 오도록 이동 */
  let cancelScrollFix = null; // 직전 이동의 '도착 위치 보정' 예약 취소 함수

  function scrollToSection(section) {
    if (cancelScrollFix) cancelScrollFix();

    // 섹션이 한 화면 높이라, 섹션 맨 위를 화면 맨 위에 맞추면 섹션 전체가 한 화면에 보임
    const go = (behavior) => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: Math.max(0, top), behavior }); // 기본은 html의 scroll-behavior: smooth
    };
    go();

    // 이동 중에 위쪽 사진(약도 등)이 늦게 불러와져 높이가 바뀌면 도착 위치가 어긋나므로, 끝난 뒤 한 번 보정.
    // 단, 사용자가 직접 스크롤·터치하면 보정을 취소 (안 그러면 사용자가 스크롤을 멈출 때
    // 섹션 맨 위로 다시 끌려 올라감. iOS는 scrollend가 없어 0.9초 타이머로 보정하므로 특히 잘 생김)
    const USER_INPUT = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let timer;
    const cancel = () => {
      clearTimeout(timer);
      window.removeEventListener('scrollend', fix);
      USER_INPUT.forEach((type) => window.removeEventListener(type, cancel, true));
      if (cancelScrollFix === cancel) cancelScrollFix = null;
    };
    function fix() {
      cancel();
      const off = Math.abs(section.getBoundingClientRect().top);
      if (off > 2 && off < 200) go('instant'); // 조금 어긋난 경우만 (멀리 떨어져 있으면 건드리지 않음)
    }
    USER_INPUT.forEach((type) => window.addEventListener(type, cancel, { capture: true, passive: true }));
    cancelScrollFix = cancel;

    if ('onscrollend' in window) {
      window.addEventListener('scrollend', fix, { once: true });
      timer = setTimeout(cancel, 2000); // 스크롤이 일어나지 않아 scrollend가 안 오면 예약만 정리
    } else {
      timer = setTimeout(fix, 900);
    }
  }

  /** 하단 바의 섹션 이동 버튼 + 현재 보고 있는 섹션 표시 */

  function initSectionNav() {
    const tabs = [...document.querySelectorAll('.action-bar__tab[data-target]')];
    const byId = new Map();

    tabs.forEach((tab) => {
      const section = document.getElementById(tab.dataset.target);
      if (!section) { tab.hidden = true; return; }
      byId.set(section.id, tab);
      tab.addEventListener('click', () => scrollToSection(section));
    });

    if (!('IntersectionObserver' in window)) return;
    const setActive = (id) => tabs.forEach((t) => {
      const on = t.dataset.target === id;
      t.classList.toggle('is-active', on);
      if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    // 화면 가운데 줄에 걸친 섹션을 '현재 섹션'으로 봄
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(byId.has(e.target.id) ? e.target.id : null);
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach((sec) => io.observe(sec));
  }

  /* ═══════════════════════════════════════════
     Init
     ═══════════════════════════════════════════ */

  /* ═══════════════════════════════════════════
     Scroll Position Keep (보던 위치 유지)
     아이폰 Safari는 지도 앱 등으로 넘어간 사이 메모리가 부족하면 뒤에 있는 탭을 내려 두었다가
     돌아올 때 새로 불러옴. 그때 맨 위(첫 화면)로 돌아가지 않도록, 떠날 때 '어느 섹션의 어디쯤'을
     저장해 두고 다시 불러오면 그 위치로 복원 (화면 좌표가 아니라 섹션 기준이라 사진이 늦게 불러와져도 정확)
     ═══════════════════════════════════════════ */

  const SCROLL_KEY = 'invite:scroll';
  const SCROLL_KEEP_MS = 30 * 60 * 1000; // 30분 안에 돌아온 경우만 복원

  function saveScrollPosition() {
    try {
      if (document.body.classList.contains('no-scroll')) return; // 사진 보기 창이 열려 있을 때는 건너뜀
      const sections = [...document.querySelectorAll('main section[id]')];
      // 화면 맨 위에 걸쳐 있는 섹션 (그 섹션 맨 위에서 얼마나 내려와 있는지 함께 저장)
      let current = sections[0];
      sections.forEach((sec) => { if (sec.getBoundingClientRect().top <= 1) current = sec; });
      if (!current) return;
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify({
        id: current.id,
        offset: Math.round(-current.getBoundingClientRect().top),
        t: Date.now()
      }));
    } catch (e) { /* 저장소를 못 쓰는 환경(사생활 보호 모드 등)은 무시 */ }
  }

  /** 복원했으면 이동한 위치(px), 아니면 null */
  function restoreScrollPosition() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || 'null');
      if (!saved || Date.now() - saved.t > SCROLL_KEEP_MS) return null;
      const sec = document.getElementById(saved.id);
      if (!sec) return null;
      const top = sec.getBoundingClientRect().top + window.scrollY + saved.offset;
      const root = document.documentElement;
      const prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto'; // 부드러운 스크롤 없이 바로
      window.scrollTo(0, Math.max(0, top));
      root.style.scrollBehavior = prev;
      return window.scrollY;
    } catch (e) { return null; }
  }

  function initScrollKeep() {
    // 브라우저의 자동 위치 복원은 사진이 늦게 불러와지면 어긋나므로 직접 처리
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') saveScrollPosition();
    });
    window.addEventListener('pagehide', saveScrollPosition);
  }

  async function init() {
    initScrollKeep();
    setMetaTags();
    initCurtain();
    initHero();
    initCountdown();
    initGreeting();
    initCalendar();

    // Show loading placeholders while detecting images
    showLoadingPlaceholders();

    // Init sections that don't depend on image detection
    initPhotoModal();
    initLocation();
    initInfoTabs();
    initAccounts();
    initActionBar();
    initScrollAnimations();
    const restoredY = restoreScrollPosition(); // 새로 불러온 경우 보던 위치로 (1차)

    // Auto-detect gallery images
    const galleryImages = await loadImagesFromFolder('gallery');
    initGallery(galleryImages);
    // 갤러리 사진이 들어와 높이가 바뀐 뒤 한 번 더 맞춤 (그사이 사용자가 직접 스크롤했으면 건드리지 않음)
    if (restoredY !== null && Math.abs(window.scrollY - restoredY) < 2) restoreScrollPosition();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
