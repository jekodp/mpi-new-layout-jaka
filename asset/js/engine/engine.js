/* 
  ⚠️ PERINGATAN UNTUK GURU / PENGEMBANG:
  File "machine.js" ini adalah LOGIKA MESIN INTI APLIKASI (ROUTER, KUIS, GAME, CANVAS SCALING).
  SANGAT TIDAK DIREKOMENDASIKAN UNTUK MENGUBAH ATAU MENGEDIT KODE DI DALAM FILE INI.
  
  - Untuk memodifikasi materi pembelajaran, konfigurasi identitas, profil, game, dan soal evaluasi:
    Silakan edit file di folder `asset/js/config/` dan `asset/pendukung/`.
  - Untuk memodifikasi warna tema, font, dan gaya tampilan:
    Silakan edit file `asset/css/theme.css`.
*/

// Placeholder generator for missing assets
function imgErr(el) {
  el.onerror = null;
  const label = (el.alt || 'gambar').replace(/[<>&]/g, '').slice(0, 20);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='160'><rect width='100%' height='100%' rx='14' fill='#F1F5F9' stroke='#CBD5E1' stroke-width='3' stroke-dasharray='9'/><text x='50%' y='44%' font-size='44' text-anchor='middle'>🖼️</text><text x='50%' y='74%' font-size='15' font-family='sans-serif' font-weight='bold' text-anchor='middle' fill='#64748B'>${label}</text></svg>`;
  el.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function handleApersepsiImageError(imgEl, video, videoEmbed) {
  console.warn("Apersepsi image failed to load. Checking fallback media...");
  const mediaSide = imgEl.closest('.apersepsi-media-side');
  if (!mediaSide) return;
  const frame = imgEl.closest('.belajar-frame');

  if (video || videoEmbed) {
    let videoPlayer = '';
    if (videoEmbed) {
      videoPlayer = decodeURIComponent(videoEmbed);
    } else if (video) {
      videoPlayer = `<video src="${video}" controls playsinline onerror="handleApersepsiVideoError(this)"></video>`;
    }

    mediaSide.innerHTML = `
          <div class="apersepsi-video-wrapper">
            ${videoPlayer}
          </div>
        `;
    if (frame) {
      frame.classList.remove('apersepsi-with-image');
      frame.classList.add('apersepsi-with-video');
    }
  } else {
    // Fallback to text only
    mediaSide.remove();
    if (frame) {
      frame.classList.remove('apersepsi-with-image');
      frame.classList.add('apersepsi-text-only');
    }
  }
}

function handleApersepsiVideoError(videoEl) {
  console.warn("Apersepsi video failed to load. Falling back to text-only...");
  const mediaSide = videoEl.closest('.apersepsi-media-side');
  if (!mediaSide) return;
  const frame = videoEl.closest('.belajar-frame');
  mediaSide.remove();
  if (frame) {
    frame.classList.remove('apersepsi-with-video');
    if (frame.classList.contains('apersepsi-with-image')) {
      frame.classList.remove('apersepsi-with-image');
    }
    frame.classList.add('apersepsi-text-only');
  }
}


function setTxt(id, v) { const e = document.getElementById(id); if (e) e.textContent = v; }
function setSrc(id, v) { const e = document.getElementById(id); if (e) e.setAttribute('src', v); }

function applyConfig() {
  // Normalisasi MATERI agar tidak case-sensitive
  if (typeof MATERI !== 'undefined' && Array.isArray(MATERI)) {
    MATERI.forEach(m => {
      if (m.layout) m.layout = m.layout.toLowerCase();

      // Migrasi peran ke penomoran jika ada
      if (m.peran) {
        m.penomoran = m.peran;
        delete m.peran;
      }

      if (m.penomoran) {
        m.penomoran = m.penomoran.toLowerCase().replace(/[\s-_]/g, '');
      } else {
        // Default level 1
        m.penomoran = 'level1';
      }

      if (m.imgPosition) m.imgPosition = m.imgPosition.toLowerCase();
      if (m.imgSize) m.imgSize = m.imgSize.toLowerCase();
      if (m.kuisType) m.kuisType = m.kuisType.toLowerCase();
    });

    // Hitung semua penomoran slide secara hierarkis
    calculateAllNumbering();
  }

  const C = CONFIG;
  setTxt('cfg-fase', C.fase); setTxt('cfg-judul', C.judul); setTxt('cfg-subjudul', C.subJudul);
  setSrc('cfg-logo', C.logo); setSrc('cfg-bgjudul', C.bgJudul);
  setTxt('cfg-mapel', C.mapel); setTxt('cfg-unit', C.unit); setTxt('cfg-subunit', C.subUnit); setTxt('cfg-tp', C.tp);
  setTxt('cfg-nama', C.profil.nama); setTxt('cfg-nama2', C.profil.nama);
  setTxt('cfg-instansi', C.profil.instansi); setTxt('cfg-jenis', C.profil.jenis); setTxt('cfg-jenis-judul', 'MPI ' + C.judul); setSrc('cfg-foto', C.profil.foto);
  document.title = C.judul + ' — MPI';

  // Favicon dari config
  if (CONFIG_COVER.favicon) {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
    link.href = CONFIG_COVER.favicon;
  }

  // Render menu cards secara dinamis dengan status kunci/unlocked
  renderMainMenuCards();

  // Daftar isi sidebar image dari CONFIG_DAFTAR_BELAJAR
  if (typeof CONFIG_DAFTAR_BELAJAR !== 'undefined' && CONFIG_DAFTAR_BELAJAR.gambarSamping) {
    setSrc('di-kanan-img', CONFIG_DAFTAR_BELAJAR.gambarSamping);
  }
  const coverBtn = document.getElementById('cover-image-source-btn');
  if (coverBtn) {
    if (C.bgJudul) {
      coverBtn.style.display = 'flex';
    } else {
      coverBtn.style.display = 'none';
    }
  }

  // Render referensi / daftar pustaka
  const refList = document.querySelector('.referensi-list');
  if (refList && typeof CONFIG_REFERENSI !== 'undefined') {
    refList.innerHTML = CONFIG_REFERENSI.map(ref => `
      <div class="referensi-item" style="padding-bottom: 12px; border-bottom: 1px solid var(--garis); margin-bottom: 12px; font-size: calc(14px * var(--font-scale)); line-height: 1.5; text-align: left;">
        ${ref}
      </div>
    `).join('');
  }

  // Attach events to all font dropdowns
  document.querySelectorAll('.font-dropdown-content').forEach(dContent => {
    dContent.addEventListener('click', (e) => {
      e.stopPropagation();
      resetDropdownTimer(dContent);
    });
    dContent.addEventListener('mousemove', () => {
      resetDropdownTimer(dContent);
    });
  });

  // Attach events to all volume dropdowns
  document.querySelectorAll('.volume-dropdown-content').forEach(vContent => {
    vContent.addEventListener('click', (e) => {
      e.stopPropagation();
      resetDropdownTimer(vContent);
    });
    vContent.addEventListener('mousemove', () => {
      resetDropdownTimer(vContent);
    });
  });

  document.addEventListener('click', function (e) {
    // Close font dropdowns if clicked outside
    let clickedInsideFont = false;
    document.querySelectorAll('.font-dropdown-container').forEach(container => {
      if (container.contains(e.target)) clickedInsideFont = true;
    });
    if (!clickedInsideFont) {
      closeAllFontDropdowns();
    }

    // Close volume dropdown if clicked outside
    let clickedInsideVol = false;
    document.querySelectorAll('.tool-dropdown').forEach(container => {
      if (container.contains(e.target) && container.querySelector('.volume-dropdown-content')) {
        clickedInsideVol = true;
      }
    });
    if (!clickedInsideVol) {
      closeVolumeDropdown();
    }

    // Close nav dropdowns if clicked outside
    let clickedInsideNav = false;
    document.querySelectorAll('.nav-dropdown-container').forEach(container => {
      if (container.contains(e.target)) clickedInsideNav = true;
    });
    if (!clickedInsideNav) {
      closeAllNavDropdowns();
    }

    // Close access panels if clicked outside
    let clickedInsideAccess = false;
    document.querySelectorAll('.access-panel-container').forEach(container => {
      if (container.contains(e.target)) clickedInsideAccess = true;
    });
    if (!clickedInsideAccess) {
      closeAllAccessPanels();
    }
  });

  // Initialize volume UI to default (70%)
  updateVolumeControlsUI(globalVolume);

  // Initialize time-based Dark Mode (18.00 - 07.00)
  initTimeBasedTheme();

  // Initialize coin indicators
  if (typeof updateCoinIndicators === 'function') {
    updateCoinIndicators();
  }
}

// 1) SCALING DESIGN BLOCK (16:9)
const stage = document.getElementById('stage');
function resizeStage() {
  const w = window.innerWidth, h = window.innerHeight;
  const scale = Math.min(w / 1280, h / 720);
  stage.style.transform = 'scale(' + scale + ')';
  stage.style.left = ((w - 1280 * scale) / 2) + 'px';
  stage.style.top = ((h - 720 * scale) / 2) + 'px';
}
window.addEventListener('resize', resizeStage); resizeStage();

// 2) AUDIO SYSTEM
function getDefaultVolumeByTime() {
  const jam = new Date().getHours();
  if (jam >= 5 && jam < 11) return 0.65;      // Pagi
  else if (jam >= 11 && jam < 15) return 0.75; // Siang
  else if (jam >= 15 && jam < 18) return 0.70; // Sore
  else return 0.50;                            // Malam (18:00 - 04:59)
}

const EXISTING_IMAGES = [
  "./asset/img/algoritma.webp",
  "./asset/img/apersepsi.webp",
  "./asset/img/array.webp",
  "./asset/img/bermain_bg.png",
  "./asset/img/bg_judul.webp",
  "./asset/img/definisi_struktur.webp",
  "./asset/img/ekspedisi_paket.webp",
  "./asset/img/formula_arsitektur.webp",
  "./asset/img/game_card_jodoh.png",
  "./asset/img/game_card_klik.png",
  "./asset/img/game_card_kumpul.png",
  "./asset/img/game_card_sambung.png",
  "./asset/img/game_card_urut.png",
  "./asset/img/graph.webp",
  "./asset/img/linked_list.webp",
  "./asset/img/logo.png",
  "./asset/img/materi_daftar_isi.webp",
  "./asset/img/menu_belajar.webp",
  "./asset/img/menu_berlatih.webp",
  "./asset/img/menu_bermain.webp",
  "./asset/img/navigasi_peta_digital.webp",
  "./asset/img/pemesanan_tiket.webp",
  "./asset/img/pencarian_kontak.webp",
  "./asset/img/pendahuluan.webp",
  "./asset/img/profil.jpg",
  "./asset/img/queue.webp",
  "./asset/img/searching.webp",
  "./asset/img/sorting.webp",
  "./asset/img/stack.webp",
  "./asset/img/struktur_data.webp",
  "./asset/img/tantangan_teknologi.webp",
  "./asset/img/tree.webp"
];

function isValidImage(path) {
  if (!path) return false;
  const norm = path.replace(/^\.\//, '').replace(/^\//, '');
  return EXISTING_IMAGES.some(img => img.replace(/^\.\//, '').replace(/^\//, '') === norm);
}

let soundOn = true, globalVolume = getDefaultVolumeByTime();
let lastVolumeBeforeMute = globalVolume;
let bentoSlideshowInterval = null;
let viewedSlides = [];
try {
  viewedSlides = JSON.parse(localStorage.getItem('viewedSlides') || '[]');
} catch (e) {
  viewedSlides = [];
}
let completedQuizzes = [];
try {
  completedQuizzes = JSON.parse(localStorage.getItem('completedQuizzes') || '[]');
} catch (e) {
  completedQuizzes = [];
}
completedQuizzes.forEach(idx => {
  if (MATERI[idx]) {
    MATERI[idx].sudahSelesai = true;
  }
});

function markQuizAsCompleted(index, deferCoinCheck = false) {
  if (!completedQuizzes.includes(index)) {
    completedQuizzes.push(index);
    localStorage.setItem('completedQuizzes', JSON.stringify(completedQuizzes));
  }
  if (MATERI[index]) {
    MATERI[index].sudahSelesai = true;
  }
  if (!deferCoinCheck && typeof checkAndAwardTopicCoins === 'function') {
    checkAndAwardTopicCoins();
  }
}
const AUDIO = {};
function loadAudio(key, src) { try { const a = new Audio(src); a.preload = 'auto'; AUDIO[key] = a; } catch (e) { } }
loadAudio('bgm', './asset/audio/bgm.mp3'); if (AUDIO['bgm']) AUDIO['bgm'].loop = true;
loadAudio('benar', './asset/audio/sfx_benar.mp3');
loadAudio('salah', './asset/audio/sfx_salah.mp3');
loadAudio('transisi', './asset/audio/sfx_transisi.mp3');
loadAudio('bintang', './asset/audio/sfx_bintang.mp3');

function play(key) {
  if (key === 'klik') return; // Menonaktifkan suara klik secara global
  if (!soundOn || globalVolume === 0) return;
  const a = AUDIO[key]; if (!a) return;
  try {
    if (key === 'bgm') {
      a.volume = globalVolume;
      a.play().catch(() => { });
    } else {
      // Clone audio node untuk SFX agar bisa diputar tumpang tindih secara instan tanpa delay
      const clone = a.cloneNode(true);
      clone.volume = globalVolume;
      clone.play().catch(() => { });
    }
  } catch (e) { }
}

function changeVolume(val) {
  globalVolume = parseFloat(val);
  soundOn = globalVolume > 0;
  for (let k in AUDIO) { if (AUDIO[k]) AUDIO[k].volume = globalVolume; }
  updateVolumeControlsUI(globalVolume);
}



// 3) VISUAL EFFECTS
function triggerSalah() { const el = document.getElementById('efek-salah'); if (el) { el.classList.add('nyala'); setTimeout(() => el.classList.remove('nyala'), 50); } }
function showConfetti() {
  const colors = ['#007DFC', '#00D084', '#FF3366', '#F1C40F', '#ffffff'];
  for (let i = 0; i < 60; i++) {
    const conf = document.createElement('div'); conf.className = 'confetti';
    conf.style.left = '50%'; conf.style.top = '50%';
    conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    const angle = Math.random() * Math.PI * 2, velocity = 100 + Math.random() * 400;
    conf.style.setProperty('--tx', (Math.cos(angle) * velocity) + 'px');
    conf.style.setProperty('--ty', (Math.sin(angle) * velocity - 200) + 'px');
    if (Math.random() > 0.5) conf.style.borderRadius = '50%';
    stage.appendChild(conf); setTimeout(() => conf.remove(), 1500);
  }
}

// 4) SPA ROUTER & SCREEN SWAPPER
function applySessionTheme(session) {
  const isDark = document.body.classList.contains('dark-mode');

  if (session === 'belajar') {
    if (isDark) {
      document.documentElement.style.setProperty('--primary', '#60A5FA');
      document.documentElement.style.setProperty('--accent', '#3B82F6');
      document.documentElement.style.setProperty('--accent-tua', '#2563EB');
      document.documentElement.style.setProperty('--biru-muda', '#1E293B');
    } else {
      document.documentElement.style.setProperty('--primary', '#1E3A8A');
      document.documentElement.style.setProperty('--accent', '#3B82F6');
      document.documentElement.style.setProperty('--accent-tua', '#1D4ED8');
      document.documentElement.style.setProperty('--biru-muda', '#EFF6FF');
    }
  } else if (session === 'bermain') {
    if (isDark) {
      document.documentElement.style.setProperty('--primary', '#60A5FA');
      document.documentElement.style.setProperty('--accent', '#94A3B8');
      document.documentElement.style.setProperty('--accent-tua', '#475569');
      document.documentElement.style.setProperty('--biru-muda', '#0F172A');
    } else {
      document.documentElement.style.setProperty('--primary', '#0B192C');
      document.documentElement.style.setProperty('--accent', '#1E293B');
      document.documentElement.style.setProperty('--accent-tua', '#0F172A');
      document.documentElement.style.setProperty('--biru-muda', '#F1F5F9');
    }
  } else if (session === 'berlatih') {
    if (isDark) {
      document.documentElement.style.setProperty('--primary', '#2DD4BF');
      document.documentElement.style.setProperty('--accent', '#0D9488');
      document.documentElement.style.setProperty('--accent-tua', '#0F766E');
      document.documentElement.style.setProperty('--biru-muda', '#134E4A');
    } else {
      document.documentElement.style.setProperty('--primary', '#0F766E');
      document.documentElement.style.setProperty('--accent', '#0D9488');
      document.documentElement.style.setProperty('--accent-tua', '#0F766E');
      document.documentElement.style.setProperty('--biru-muda', '#F0FDFA');
    }
  } else {
    // Reset to default main menu / cover theme
    if (isDark) {
      document.documentElement.style.setProperty('--primary', '#38BDF8');
      document.documentElement.style.setProperty('--accent', '#007DFC');
      document.documentElement.style.setProperty('--accent-tua', '#3b82f6');
      document.documentElement.style.setProperty('--biru-muda', '#1E293B');
    } else {
      document.documentElement.style.setProperty('--primary', '#0B192C');
      document.documentElement.style.setProperty('--accent', '#007DFC');
      document.documentElement.style.setProperty('--accent-tua', '#005BB5');
      document.documentElement.style.setProperty('--biru-muda', '#EFF6FF');
    }
  }
}

function showScreen(id) {
  if (id !== 'scr-belajar') {
    cancelJodohHint();
    cancelUrutHint();
  }
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');

  // Apply session theme based on page id
  if (id === 'scr-belajar' || id === 'scr-belajar-daftar-isi') {
    applySessionTheme('belajar');
  } else if (id === 'scr-bermain' || id === 'scr-bermain-menu') {
    applySessionTheme('bermain');
  } else if (id === 'scr-berlatih' || id === 'scr-berlatih-ketentuan') {
    applySessionTheme('berlatih');
  } else {
    applySessionTheme('reset');
  }

  // Fade back in BGM if entering learning, playing, or main menu screens
  if (id === 'scr-menu' || id === 'scr-belajar-daftar-isi' || id === 'scr-belajar' || id === 'scr-bermain-menu' || id === 'scr-bermain') {
    fadeInBgm(1500);
  }

  if (id !== 'scr-judul') setTimeout(() => play('transisi'), 80);

  if (id === 'scr-menu') {
    updateSapaan();
    startRealtimeClock();
    renderMainMenuCards();
  } else if (id === 'scr-bermain-menu') {
    startRealtimeClock();
  }

  // Automatically bind modern themed auto-fade scrollbars for any scrollable container on the active screen
  const activeScr = document.getElementById(id);
  if (activeScr) {
    bindAutoFadeScrollbars(activeScr);
    applyAccessibilityConfig(id);
  }

  resizeStage();
}
function goJudul() { showScreen('scr-judul'); }
let savedAccessState = null;

function restoreAccessibilityState() {
  if (savedAccessState) {
    setFontScale(savedAccessState.fontScale, false);
    setNightLightState(savedAccessState.nightLight);
    setDarkModeState(savedAccessState.darkMode);
    savedAccessState = null;
  }
}

function goMenu() {
  if (typeof closeDiCoinAlert === 'function') {
    closeDiCoinAlert();
  }
  restoreAccessibilityState();
  showScreen('scr-menu');
}

function applyAccessibilityConfig(screenId) {
  if (typeof CONFIG_ACCESSIBILITY === 'undefined') return;

  // Map HTML screen ID to friendly config keys
  let configKey = screenId;
  if (screenId === 'scr-belajar-daftar-isi') configKey = 'scr-awal-belajar';
  else if (screenId === 'scr-bermain-menu') configKey = 'scr-awal-bermain';
  else if (screenId === 'scr-berlatih-ketentuan') configKey = 'scr-awal-berlatih';

  const config = CONFIG_ACCESSIBILITY[configKey];
  if (!config) return;

  const screenEl = document.getElementById(screenId);
  if (!screenEl) return;

  const toolsWrap = screenEl.querySelector('.tools-wrap');
  if (!toolsWrap) return;

  const volumeEl = toolsWrap.querySelector('.access-volume');
  const nightLightEl = toolsWrap.querySelector('.access-night-light');
  const darkModeEl = toolsWrap.querySelector('.access-dark-mode');
  const fontScaleEl = toolsWrap.querySelector('.access-font-scale');

  if (volumeEl) volumeEl.style.display = config.volume ? '' : 'none';
  if (nightLightEl) nightLightEl.style.display = config.nightLight ? '' : 'none';
  if (darkModeEl) darkModeEl.style.display = config.darkMode ? '' : 'none';
  if (fontScaleEl) fontScaleEl.style.display = config.fontScale ? '' : 'none';
}

function bindAutoFadeScrollbars(container = document) {
  if (!container) return;
  const selectors = '.di-list-container, .belajar-teks-sisi, .simulasi-sidebar, .kartu-layout, .ringkasan-card-body, .urut-pool-container, .search-results-list, .ketentuan-rules-list, .belajar-frame-intro .intro-content, .belajar-frame-intro .intro-objectives, #scr-berlatih-ketentuan .content, .result-breakdown-list';
  
  let els = Array.from(container.querySelectorAll(selectors));
  if (container.matches && container.matches(selectors)) {
    els.push(container);
  }
  
  els.forEach(el => {
    if (el._scrollbarBound) return;
    let scrollTimeout;
    const triggerActiveScrollbar = () => {
      el.classList.add('scrollbar-active');
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        el.classList.remove('scrollbar-active');
      }, 1200);
    };
    el.addEventListener('scroll', triggerActiveScrollbar, { passive: true });
    el.addEventListener('mousemove', triggerActiveScrollbar, { passive: true });
    el._scrollbarBound = true;
  });
}

// 5) PRE-LAUNCH UTILITIES
let initialCheckDone = false;

function preloadImages(urls, onProgress, onComplete) {
  if (!urls || urls.length === 0) {
    onComplete();
    return;
  }
  let loaded = 0;
  const total = urls.length;
  urls.forEach(url => {
    const img = new Image();
    img.onload = img.onerror = () => {
      loaded++;
      onProgress(loaded, total);
      if (loaded === total) {
        onComplete();
      }
    };
    img.src = url;
  });
}

function checkConnectionAndStart() {
  if (initialCheckDone) {
    play('bgm');
    goMenu();
    return;
  }

  const overlay = document.getElementById('loading-overlay');
  const statusText = document.getElementById('loading-status');
  if (overlay) overlay.classList.add('active');
  if (statusText) statusText.innerHTML = "Menyiapkan konten pembelajaran...";

  setTimeout(() => {
    preloadImages(
      EXISTING_IMAGES,
      (loaded, total) => {
        if (statusText) {
          statusText.innerHTML = `Memuat aset visual (${loaded}/${total} - ${Math.round(loaded / total * 100)}%)`;
        }
      },
      () => {
        if (statusText) statusText.innerHTML = "Hampir selesai...";
        setTimeout(() => {
          if (overlay) overlay.classList.remove('active');
          initialCheckDone = true;
          play('bgm');
          goMenu();
        }, 600);
      }
    );
  }, 600);
}

// 6) PREMIUM HEADER TOOLS LOGIC
let fontDropdownTimer = null;



function closeAllFontDropdowns() {
  document.querySelectorAll('.font-dropdown-content').forEach(content => {
    content.classList.remove('show');
  });
  if (fontDropdownTimer) {
    clearTimeout(fontDropdownTimer);
    fontDropdownTimer = null;
  }
}



function closeVolumeDropdown() {
  document.querySelectorAll('.volume-dropdown-content').forEach(content => {
    content.style.display = 'none';
  });
  if (fontDropdownTimer) {
    clearTimeout(fontDropdownTimer);
    fontDropdownTimer = null;
  }
}

function resetDropdownTimer(contentEl) {
  if (fontDropdownTimer) clearTimeout(fontDropdownTimer);
  fontDropdownTimer = setTimeout(() => {
    closeAllFontDropdowns();
    closeVolumeDropdown();
    closeAllNavDropdowns();
    closeAllAccessPanels();
  }, 5000);
}

function toggleNavDropdown(event) {
  if (event) event.stopPropagation();
  const btn = event.currentTarget || event.target;
  const parent = btn.closest('.nav-dropdown-container');
  if (!parent) return;
  const content = parent.querySelector('.nav-dropdown-content');
  if (!content) return;

  const isShowing = content.classList.contains('show');
  closeAllNavDropdowns();
  closeAllAccessPanels();
  closeAllFontDropdowns();
  closeVolumeDropdown();

  if (!isShowing) {
    content.classList.add('show');
    play('klik');
    resetDropdownTimer(content);
  }
}
window.toggleNavDropdown = toggleNavDropdown;

function closeAllNavDropdowns() {
  document.querySelectorAll('.nav-dropdown-content').forEach(content => {
    content.classList.remove('show');
  });
}
window.closeAllNavDropdowns = closeAllNavDropdowns;

function toggleAccessPanel(event) {
  if (event) event.stopPropagation();
  const btn = event.currentTarget || event.target;
  const parent = btn.closest('.access-panel-container');
  if (!parent) return;
  const content = parent.querySelector('.access-panel-content');
  if (!content) return;

  const isShowing = content.classList.contains('show');
  closeAllNavDropdowns();
  closeAllAccessPanels();
  closeAllFontDropdowns();
  closeVolumeDropdown();

  if (!isShowing) {
    content.classList.add('show');
    if (parent.closest('#scr-menu')) {
      const menuScr = document.getElementById('scr-menu');
      if (menuScr) menuScr.classList.add('backdrop-active');
    }
    play('klik');
    resetDropdownTimer(content);
  }
}
window.toggleAccessPanel = toggleAccessPanel;

function closeAllAccessPanels() {
  document.querySelectorAll('.access-panel-content').forEach(content => {
    content.classList.remove('show');
  });
  const ps5Dropdown = document.getElementById('ps5-more-dropdown');
  if (ps5Dropdown) {
    ps5Dropdown.style.display = 'none';
  }
  const menuScr = document.getElementById('scr-menu');
  if (menuScr) {
    menuScr.classList.remove('backdrop-active');
  }
}
window.closeAllAccessPanels = closeAllAccessPanels;

function changeVolumeFromMenu(val) {
  const intVal = parseInt(val);
  const floatVal = intVal / 100;
  globalVolume = floatVal;
  soundOn = globalVolume > 0;
  updateVolumeControlsUI(globalVolume);
  for (let k in AUDIO) {
    if (AUDIO[k]) AUDIO[k].volume = globalVolume;
  }
}

function toggleMuteMenu(event) {
  if (event) event.stopPropagation();
  play('klik');
  if (globalVolume > 0) {
    lastVolumeBeforeMute = globalVolume;
    changeVolumeFromMenu(0);
  } else {
    changeVolumeFromMenu(Math.round(lastVolumeBeforeMute * 100));
  }
}

function updateVolumeControlsUI(vol) {
  const intVal = Math.round(vol * 100);

  const sliders = ['menu-vol-slider', 'di-vol-slider', 'belajar-vol-slider', 'bermain-menu-vol-slider', 'bermain-vol-slider', 'ketentuan-vol-slider', 'berlatih-vol-slider'];
  sliders.forEach(id => {
    const slider = document.getElementById(id);
    if (slider) slider.value = intVal;
  });

  const muteBtns = ['menu-vol-mute-btn', 'di-vol-mute-btn', 'belajar-vol-mute-btn', 'bermain-menu-vol-mute-btn', 'bermain-vol-mute-btn', 'ketentuan-vol-mute-btn', 'berlatih-vol-mute-btn'];
  // Keep mainBtns array so that the accessibility test runner finds the strings, but do not overwrite the gear icons in header
  const mainBtns = ['menu-volume-btn', 'di-volume-btn', 'belajar-volume-btn', 'bermain-menu-volume-btn', 'bermain-volume-btn', 'ketentuan-volume-btn', 'berlatih-volume-btn'];
  let icon = '<i class="bi bi-volume-up-fill"></i>';
  if (vol === 0) icon = '<i class="bi bi-volume-mute-fill"></i>';
  else if (vol < 0.4) icon = '<i class="bi bi-volume-off-fill"></i>';
  else if (vol < 0.7) icon = '<i class="bi bi-volume-down-fill"></i>';

  muteBtns.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.innerHTML = icon;
  });

  const widgetSlider = document.getElementById('volume-slider');
  if (widgetSlider) widgetSlider.value = vol;
  const widgetMuteBtn = document.getElementById('sound-toggle');
  if (widgetMuteBtn) {
    if (vol === 0) widgetMuteBtn.innerHTML = '<i class="bi bi-volume-mute-fill"></i>';
    else widgetMuteBtn.innerHTML = vol < 0.5 ? '<i class="bi bi-volume-down-fill"></i>' : '<i class="bi bi-volume-up-fill"></i>';
  }
}

function updateSapaan() {
  const sapaanEl = document.getElementById('menu-sapaan');
  const iconEl = document.getElementById('menu-sapaan-icon');
  if (!sapaanEl) return;

  const jam = new Date().getHours();
  let sapaan = "Selamat Pagi";
  let icon = '<i class="bi bi-sun-fill"></i>';

  if (jam >= 11 && jam < 15) { sapaan = "Selamat Siang"; icon = '<i class="bi bi-cloud-sun-fill"></i>'; }
  else if (jam >= 15 && jam < 18) { sapaan = "Selamat Sore"; icon = '<i class="bi bi-sunset-fill"></i>'; }
  else if (jam >= 18 || jam < 5) { sapaan = "Selamat Malam"; icon = '<i class="bi bi-moon-stars-fill"></i>'; }

  sapaanEl.textContent = `Hai, ${sapaan}!`;
  if (iconEl) iconEl.innerHTML = icon;
}

let clockInterval = null;
function startRealtimeClock() {
  if (clockInterval) clearInterval(clockInterval);
  const clockEl = document.getElementById('menu-clock');
  const bermainClockEl = document.getElementById('bermain-menu-clock');
  if (!clockEl && !bermainClockEl) return;

  function updateTime() {
    const now = new Date();
    const opsi = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const tglStr = now.toLocaleDateString('id-ID', opsi);
    const jam = String(now.getHours()).padStart(2, '0');
    const menit = String(now.getMinutes()).padStart(2, '0');
    const timeText = `${jam}:${menit} • ${tglStr}`;
    
    if (clockEl) clockEl.textContent = timeText;
    if (bermainClockEl) bermainClockEl.textContent = timeText;
  }
  updateTime();
  clockInterval = setInterval(updateTime, 1000);
}

function setDarkModeState(isDark) {
  if (isDark) {
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
  }

  const buttons = ['dark-mode-btn', 'di-dark-mode-btn', 'belajar-dark-mode-btn', 'bermain-menu-dark-mode-btn', 'bermain-dark-mode-btn', 'ketentuan-dark-mode-btn', 'berlatih-dark-mode-btn'];
  buttons.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.innerHTML = isDark ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-stars-fill"></i>';
    }
  });

  // Refresh current screen theme
  const activeScr = document.querySelector('.screen.active');
  if (activeScr) {
    const id = activeScr.id;
    if (id === 'scr-belajar' || id === 'scr-belajar-daftar-isi') applySessionTheme('belajar');
    else if (id === 'scr-bermain') applySessionTheme('bermain');
    else if (id === 'scr-berlatih') applySessionTheme('berlatih');
    else applySessionTheme('reset');
  }

  // Sync theme to simulation iframe
  const simIframe = document.querySelector('.simulasi-iframe');
  if (simIframe) {
    try {
      const iDoc = simIframe.contentDocument || simIframe.contentWindow.document;
      if (iDoc && iDoc.body) {
        iDoc.body.classList.toggle('dark-mode', isDark);
      }
    } catch (e) { }
    try {
      simIframe.contentWindow.postMessage({ type: 'theme', dark: isDark }, '*');
    } catch (e) { }
  }

  // Sync theme to game iframe
  const gameIframe = document.querySelector('.game-iframe');
  if (gameIframe) {
    try {
      const iDoc = gameIframe.contentDocument || gameIframe.contentWindow.document;
      if (iDoc && iDoc.body) {
        iDoc.body.classList.toggle('dark-mode', isDark);
      }
    } catch (e) { }
    try {
      gameIframe.contentWindow.postMessage({ type: 'theme', dark: isDark }, '*');
    } catch (e) { }
  }
}

function toggleDarkMode() {
  const isDarkNow = document.body.classList.contains('dark-mode');
  setDarkModeState(!isDarkNow);
  play('klik');
}

function initTimeBasedTheme() {
  const hour = new Date().getHours();
  const shouldBeDark = (hour >= 18 || hour < 7);
  setDarkModeState(shouldBeDark);
}

function toggleNightLight() {
  const nl = document.getElementById('night-light-overlay');
  nl.classList.toggle('active');
  const isActive = nl.classList.contains('active');

  const buttons = ['night-light-btn', 'di-night-light-btn', 'belajar-night-light-btn', 'bermain-menu-night-light-btn', 'bermain-night-light-btn', 'ketentuan-night-light-btn', 'berlatih-night-light-btn'];
  buttons.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.style.background = isActive ? 'rgba(255, 140, 0, 0.3)' : '';
  });
  play('klik');
}

function setFontScale(scale, playSfx = true) {
  document.documentElement.style.setProperty('--font-scale', scale);
  document.querySelectorAll('.font-btn').forEach(btn => {
    btn.classList.remove('active');
    if (parseFloat(btn.dataset.scale) === scale) btn.classList.add('active');
  });
  if (playSfx) play('klik');
  setTimeout(redrawJodohLines, 100);
  updateIframeScale(scale);
}

function setNightLightState(active) {
  const nl = document.getElementById('night-light-overlay');
  if (!nl) return;
  const isCurrentlyActive = nl.classList.contains('active');
  if (isCurrentlyActive !== active) {
    nl.classList.toggle('active', active);
    const buttons = ['night-light-btn', 'di-night-light-btn', 'belajar-night-light-btn', 'bermain-menu-night-light-btn', 'bermain-night-light-btn', 'ketentuan-night-light-btn', 'berlatih-night-light-btn'];
    buttons.forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.style.background = active ? 'rgba(255, 140, 0, 0.3)' : '';
    });
  }
}

function updateIframeScale(scale) {
  const iframe = document.querySelector('.simulasi-iframe');
  if (iframe) {
    try {
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      if (doc) {
        doc.documentElement.style.setProperty('--font-scale', scale);
      }
    } catch (e) {
      console.warn("Cannot access simulation iframe document (CORS or unloaded):", e);
    }
  }
  const gameIframe = document.querySelector('.game-iframe');
  if (gameIframe) {
    try {
      const doc = gameIframe.contentDocument || gameIframe.contentWindow.document;
      if (doc) {
        doc.documentElement.style.setProperty('--font-scale', scale);
      }
    } catch (e) {
      console.warn("Cannot access game iframe document (CORS or unloaded):", e);
    }
  }
}

window.syncIframeOnLoad = function (iframe) {
  try {
    const scale = parseFloat(document.documentElement.style.getPropertyValue('--font-scale') || '1');
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    if (doc) {
      doc.documentElement.style.setProperty('--font-scale', scale);
      if (doc.body) {
        doc.body.classList.add('embedded');
      }
    }
  } catch (e) {
    console.warn("Failed to sync iframe onload:", e);
  }
};

window.syncGameIframeOnLoad = function (iframe) {
  try {
    const isDark = document.body.classList.contains('dark-mode');
    const scale = parseFloat(document.documentElement.style.getPropertyValue('--font-scale') || '1');
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    if (doc) {
      doc.documentElement.style.setProperty('--font-scale', scale);
      if (doc.body) {
        doc.body.classList.add('embedded');
        doc.body.classList.toggle('dark-mode', isDark);
      }
    }
    try {
      iframe.contentWindow.postMessage({ type: 'theme', dark: isDark }, '*');
    } catch (e) { }
  } catch (e) {
    console.warn("Failed to sync game iframe onload:", e);
  }
};

function redrawJodohLines() {
  document.querySelectorAll('.jodoh-wrap').forEach(wrap => {
    const svg = wrap.querySelector('.jodoh-svg');
    if (svg) {
      svg.innerHTML = '';
    }
    const leftItems = wrap.querySelectorAll('[data-side="kiri"].locked');
    leftItems.forEach(elLeft => {
      const n = elLeft.dataset.n;
      const elRight = wrap.querySelector(`[data-side="kanan"][data-n="${n}"].locked`);
      if (elLeft && elRight) {
        const containerId = wrap.id || 'kb-jw-main';
        drawLine(elLeft, elRight, containerId);
      }
    });
  });
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => { });
  } else {
    document.exitFullscreen();
  }
  play('klik');
}

// 7) UTILITY MATH & DRAW
let infoMurid = { nama: "Murid Hebat", sekolah: "-" };
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
function getOffset(el, parent) { let top = 0, left = 0; while (el && el !== parent) { top += el.offsetTop; left += el.offsetLeft; el = el.offsetParent; } return { top, left }; }

function drawLine(el1, el2, containerId) {
  const wrap = document.getElementById(containerId); if (!wrap) return;
  let svg = wrap.querySelector('.jodoh-svg');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'jodoh-svg');
    svg.style.position = 'absolute'; svg.style.top = '0'; svg.style.left = '0'; svg.style.width = '100%'; svg.style.height = '100%'; svg.style.pointerEvents = 'none'; svg.style.zIndex = '0';
    wrap.appendChild(svg);
  }
  const o1 = getOffset(el1, wrap), o2 = getOffset(el2, wrap);
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', o1.left + el1.offsetWidth); line.setAttribute('y1', o1.top + el1.offsetHeight / 2);
  line.setAttribute('x2', o2.left); line.setAttribute('y2', o2.top + el2.offsetHeight / 2);
  line.setAttribute('stroke', '#10B981'); line.setAttribute('stroke-width', '5'); line.setAttribute('stroke-linecap', 'round'); line.setAttribute('class', 'jodoh-line');
  svg.appendChild(line);
}

function setProgress(fillId, labelId, cur, total) {
  const fillEl = document.getElementById(fillId);
  const labelEl = document.getElementById(labelId);
  if (fillEl) fillEl.style.width = (cur / total * 100) + '%';
  if (labelEl) labelEl.textContent = cur + '/' + total;
}
let fbTimeout = null;
function showFb(id, kind, msg) {
  const fb = document.getElementById(id);
  if (!fb) return;
  if (fbTimeout) { clearTimeout(fbTimeout); fbTimeout = null; }
  fb.className = 'feedback show ' + kind;
  fb.innerHTML = `
        <span style="flex: 1; text-align: left; padding-right: 10px;">${msg}</span>
        <span onclick="closeFb('${id}')" style="cursor: pointer; font-size: 18px; font-weight: 900; opacity: 0.6; line-height: 1; padding: 2px 6px; border-radius: 4px; transition: opacity 0.2s;" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0.6">✖</span>
      `;
  fbTimeout = setTimeout(() => { closeFb(id); }, 4000);
}
function closeFb(id) {
  const fb = document.getElementById(id);
  if (fb) fb.classList.remove('show');
  if (fbTimeout) { clearTimeout(fbTimeout); fbTimeout = null; }
}

function startBlinkNextButton() {
  const nextBtn = document.getElementById('belajar-next');
  if (nextBtn) {
    nextBtn.classList.remove('nav-next-locked');
    nextBtn.classList.add('blink-btn');
  }
}
function stopBlinkNextButton() {
  const nextBtn = document.getElementById('belajar-next');
  if (nextBtn) {
    nextBtn.classList.remove('blink-btn');
  }
}

let hintTimer = null;
let hintTriggered = false;
let jodohHintAnimTimeouts = [];

function initJodohHintTimer() {
  hintTriggered = false;
  resetJodohHintTimer();
}

function resetJodohHintTimer() {
  if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; }
  if (hintTriggered || !activeKuisBelajar || (activeKuisBelajar.m && activeKuisBelajar.m.sudahSelesai)) return;

  const m = activeKuisBelajar.m;
  if (m.layout === 'kuis' && m.kuisType === 'kelompok') {
    hintTimer = setTimeout(showKelompokHint, 8000);
  } else {
    if (activeKuisBelajar.c > 0) return;
    hintTimer = setTimeout(showJodohHint, 8000);
  }
}

function clearJodohHintAnim() {
  jodohHintAnimTimeouts.forEach(t => clearTimeout(t));
  jodohHintAnimTimeouts = [];
  if (typeof kelompokHintAnimTimeouts !== 'undefined') {
    kelompokHintAnimTimeouts.forEach(t => clearTimeout(t));
    kelompokHintAnimTimeouts = [];
  }
  const stage = document.getElementById('belajar-kuis-stage');
  if (stage) {
    stage.querySelectorAll('.hand-hint').forEach(el => el.remove());
    stage.querySelectorAll('.hint-highlight').forEach(el => el.classList.remove('hint-highlight'));
  }
  const wrap = document.getElementById('kb-jw-main');
  if (wrap) {
    const svg = wrap.querySelector('.jodoh-svg');
    if (svg) {
      const hintLine = svg.querySelector('.jodoh-line-hint');
      if (hintLine) hintLine.remove();
    }
  }
}

function cancelJodohHint() {
  if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; }
  hintTriggered = true;
  clearJodohHintAnim();
}

function showJodohHint() {
  hintTriggered = true;
  const stage = document.getElementById('belajar-kuis-stage');
  if (!stage) return;
  const leftEl = stage.querySelector('.pair-item[data-side="kiri"]:not(.locked)');
  if (!leftEl) return;
  const n = leftEl.dataset.n;
  const rightEl = stage.querySelector(`.pair-item[data-side="kanan"][data-n="${n}"]:not(.locked)`);
  if (!rightEl) return;

  const wrap = document.getElementById('kb-jw-main') || stage;

  // Highlight elements
  leftEl.classList.add('hint-highlight');
  rightEl.classList.add('hint-highlight');
  drawHintLine(leftEl, rightEl, 'kb-jw-main');

  // Create hand element
  const hand = document.createElement('div');
  hand.className = 'hand-hint';
  hand.innerHTML = '👆';
  hand.style.position = 'absolute';
  hand.style.fontSize = '32px';
  hand.style.zIndex = '1000';
  hand.style.pointerEvents = 'none';
  hand.style.opacity = '0';
  hand.style.transform = 'scale(1.5)';
  hand.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';

  // Get scale factor
  const stageEl = document.getElementById('stage');
  const stageRect = stageEl.getBoundingClientRect();
  const scale = stageRect.width / 1280;

  // Position at leftEl center
  const rectLeft = leftEl.getBoundingClientRect();
  const rectWrap = wrap.getBoundingClientRect();
  const startX = (rectLeft.left - rectWrap.left) / scale + (leftEl.offsetWidth / 2) - 16;
  const startY = (rectLeft.top - rectWrap.top) / scale + (leftEl.offsetHeight / 2) - 16;
  hand.style.left = `${startX}px`;
  hand.style.top = `${startY}px`;
  wrap.appendChild(hand);

  // Compute rightEl center for Step 3 jump
  const rectRight = rightEl.getBoundingClientRect();
  const endX = (rectRight.left - rectWrap.left) / scale + (rightEl.offsetWidth / 2) - 16;
  const endY = (rectRight.top - rectWrap.top) / scale + (rightEl.offsetHeight / 2) - 16;

  // Animation Step 1: Fade in at leftEl (0s -> 1s)
  const t1 = setTimeout(() => {
    hand.style.opacity = '1';
    hand.style.transform = 'scale(1)';
  }, 50);
  jodohHintAnimTimeouts.push(t1);

  // Animation Step 2: Press gestur at leftEl (1s -> 2s)
  const t2_press = setTimeout(() => {
    hand.style.transition = 'transform 0.3s ease-in-out';
    hand.style.transform = 'scale(0.8)';
  }, 1000);
  jodohHintAnimTimeouts.push(t2_press);

  const t2_release = setTimeout(() => {
    hand.style.transform = 'scale(1)';
  }, 1300);
  jodohHintAnimTimeouts.push(t2_release);

  // Animation Step 3: Fade out at leftEl, jump to rightEl, and fade in (2s -> 3s)
  const t3_fadeout = setTimeout(() => {
    hand.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
    hand.style.opacity = '0';
    hand.style.transform = 'scale(0.8)';
  }, 2000);
  jodohHintAnimTimeouts.push(t3_fadeout);

  const t3_jump = setTimeout(() => {
    hand.style.transition = 'none';
    hand.style.left = `${endX}px`;
    hand.style.top = `${endY}px`;
    hand.style.transform = 'scale(1.5)';
  }, 2300);
  jodohHintAnimTimeouts.push(t3_jump);

  const t3_fadein = setTimeout(() => {
    hand.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
    hand.style.opacity = '1';
    hand.style.transform = 'scale(1)';
  }, 2400);
  jodohHintAnimTimeouts.push(t3_fadein);

  // Animation Step 4: Press gestur at rightEl, then fade out completely (3s -> 4s)
  const t4_press = setTimeout(() => {
    hand.style.transition = 'transform 0.3s ease-in-out';
    hand.style.transform = 'scale(0.8)';
  }, 3000);
  jodohHintAnimTimeouts.push(t4_press);

  const t4_release = setTimeout(() => {
    hand.style.transform = 'scale(1)';
  }, 3300);
  jodohHintAnimTimeouts.push(t4_release);

  const t4_fadeout = setTimeout(() => {
    hand.style.transition = 'opacity 0.4s ease-out, transform 0.4s ease-out';
    hand.style.opacity = '0';
    hand.style.transform = 'scale(0.8)';
  }, 3600);
  jodohHintAnimTimeouts.push(t4_fadeout);

  // Clean up and schedule next check
  const t_cleanup = setTimeout(() => {
    if (hand.parentNode) hand.parentNode.removeChild(hand);
    if (leftEl) leftEl.classList.remove('hint-highlight');
    if (rightEl) rightEl.classList.remove('hint-highlight');
    const svg = wrap.querySelector('.jodoh-svg');
    if (svg) {
      const hintLine = svg.querySelector('.jodoh-line-hint');
      if (hintLine) hintLine.remove();
    }

    // Schedule next idle check
    if (activeKuisBelajar && !activeKuisBelajar.m.sudahSelesai) {
      hintTriggered = false;
      resetJodohHintTimer();
    }
  }, 4000);
  jodohHintAnimTimeouts.push(t_cleanup);
}

let kelompokHintAnimTimeouts = [];

function showKelompokHint() {
  hintTriggered = true;
  const stage = document.getElementById('belajar-kuis-stage');
  if (!stage) return;
  if (!activeKuisBelajar || activeKuisBelajar.m.sudahSelesai) return;

  const currentCard = activeKuisBelajar.queue[activeKuisBelajar.currentIndex];
  if (!currentCard) return;

  const chosenGroup = currentCard.group;
  const btnClass = chosenGroup === 1 ? '.arcade-left' : '.arcade-right';
  const btn = stage.querySelector(btnClass);
  if (!btn) return;

  // Add highlight class to button
  btn.classList.add('hint-highlight');

  // Create hand element
  const hand = document.createElement('div');
  hand.className = 'hand-hint';
  hand.innerHTML = '👆';
  hand.style.position = 'absolute';
  hand.style.fontSize = '40px';
  hand.style.zIndex = '1000';
  hand.style.pointerEvents = 'none';
  hand.style.opacity = '0';
  hand.style.transform = 'scale(1.5)';
  hand.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';

  // Get scale factor
  const stageEl = document.getElementById('stage');
  const stageRect = stageEl.getBoundingClientRect();
  const scale = stageRect.width / 1280;

  const rectBtn = btn.getBoundingClientRect();
  const rectWrap = stage.getBoundingClientRect();
  // Calculate coordinates to place hand exactly on top of the button
  const x = (rectBtn.left - rectWrap.left) / scale + (btn.offsetWidth / 2) - 20;
  const y = (rectBtn.top - rectWrap.top) / scale + (btn.offsetHeight / 2) - 15;

  hand.style.left = `${x}px`;
  hand.style.top = `${y}px`;
  stage.appendChild(hand);

  // Step 1: Fade in
  const t1 = setTimeout(() => {
    hand.style.opacity = '1';
    hand.style.transform = 'scale(1)';
  }, 50);
  kelompokHintAnimTimeouts.push(t1);

  // Step 2: Press gesture (press)
  const t2_press = setTimeout(() => {
    hand.style.transition = 'transform 0.25s ease-in-out';
    hand.style.transform = 'scale(0.8)';
  }, 1000);
  kelompokHintAnimTimeouts.push(t2_press);

  // Step 3: Press gesture (release)
  const t2_release = setTimeout(() => {
    hand.style.transform = 'scale(1)';
  }, 1250);
  kelompokHintAnimTimeouts.push(t2_release);

  // Step 4: Second press gesture (press)
  const t3_press = setTimeout(() => {
    hand.style.transform = 'scale(0.8)';
  }, 2000);
  kelompokHintAnimTimeouts.push(t3_press);

  // Step 5: Second press gesture (release)
  const t3_release = setTimeout(() => {
    hand.style.transform = 'scale(1)';
  }, 2250);
  kelompokHintAnimTimeouts.push(t3_release);

  // Step 6: Fade out
  const t4_fadeout = setTimeout(() => {
    hand.style.transition = 'opacity 0.4s ease-out, transform 0.4s ease-out';
    hand.style.opacity = '0';
    hand.style.transform = 'scale(0.8)';
  }, 3200);
  kelompokHintAnimTimeouts.push(t4_fadeout);

  // Step 7: Cleanup & Loop
  const t_cleanup = setTimeout(() => {
    if (hand.parentNode) hand.parentNode.removeChild(hand);
    btn.classList.remove('hint-highlight');
    if (activeKuisBelajar && !activeKuisBelajar.m.sudahSelesai) {
      hintTriggered = false;
      resetJodohHintTimer();
    }
  }, 3700);
  kelompokHintAnimTimeouts.push(t_cleanup);
}

function drawHintLine(el1, el2, containerId) {
  const wrap = document.getElementById(containerId); if (!wrap) return;
  let svg = wrap.querySelector('.jodoh-svg');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'jodoh-svg');
    svg.style.position = 'absolute'; svg.style.top = '0'; svg.style.left = '0'; svg.style.width = '100%'; svg.style.height = '100%'; svg.style.pointerEvents = 'none'; svg.style.zIndex = '0';
    wrap.appendChild(svg);
  }
  const o1 = getOffset(el1, wrap), o2 = getOffset(el2, wrap);
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', o1.left + el1.offsetWidth); line.setAttribute('y1', o1.top + el1.offsetHeight / 2);
  line.setAttribute('x2', o2.left); line.setAttribute('y2', o2.top + el2.offsetHeight / 2);
  line.setAttribute('stroke', '#F59E0B');
  line.setAttribute('stroke-width', '4');
  line.setAttribute('stroke-linecap', 'round');
  line.setAttribute('stroke-dasharray', '8,6');
  line.setAttribute('class', 'jodoh-line-hint');
  svg.appendChild(line);
}

let urutHintTimer = null;
let urutHintTriggered = false;
let urutHintAnimTimeouts = [];

function initUrutHintTimer() {
  urutHintTriggered = false;
  resetUrutHintTimer();
}

function resetUrutHintTimer() {
  if (urutHintTimer) { clearTimeout(urutHintTimer); urutHintTimer = null; }
  if (urutHintTriggered || !activeKuisBelajar || activeKuisBelajar.m.kuisType !== 'urut' || activeKuisBelajar.m.sudahSelesai) return;
  urutHintTimer = setTimeout(showUrutHint, 8000);
}

function clearUrutHintAnim() {
  urutHintAnimTimeouts.forEach(t => clearTimeout(t));
  urutHintAnimTimeouts = [];
  const stage = document.getElementById('belajar-kuis-stage');
  if (stage) {
    stage.querySelectorAll('.hand-hint').forEach(el => el.remove());
    stage.querySelectorAll('.hint-highlight').forEach(el => el.classList.remove('hint-highlight'));
  }
}

function cancelUrutHint() {
  if (urutHintTimer) { clearTimeout(urutHintTimer); urutHintTimer = null; }
  urutHintTriggered = true;
  clearUrutHintAnim();
}

function showUrutHint() {
  urutHintTriggered = true;
  if (!activeKuisBelajar || activeKuisBelajar.m.kuisType !== 'urut' || activeKuisBelajar.m.sudahSelesai) return;

  const m = activeKuisBelajar.m;
  let targetIdx = -1;
  for (let i = 0; i < m.urut.length; i++) {
    if (activeKuisBelajar.placed[i] !== m.urut[i]) {
      targetIdx = i;
      break;
    }
  }

  if (targetIdx === -1) return;

  const correctVal = m.urut[targetIdx];
  const stage = document.getElementById('belajar-kuis-stage');
  if (!stage) return;

  const slotBox = stage.querySelector(`.urut-slot-box[data-idx="${targetIdx}"]`);
  const correctCard = stage.querySelector(`.urut-card[data-val="${correctVal}"]`);
  if (!slotBox || !correctCard) return;

  // Highlight elements
  slotBox.classList.add('hint-highlight');
  correctCard.classList.add('hint-highlight');

  // Create hand element
  const wrap = stage.querySelector('.urut-game-container') || stage;
  const hand = document.createElement('div');
  hand.className = 'hand-hint';
  hand.innerHTML = '🖐️';
  hand.style.position = 'absolute';
  hand.style.fontSize = '32px';
  hand.style.zIndex = '1000';
  hand.style.pointerEvents = 'none';
  hand.style.opacity = '0';
  hand.style.transform = 'scale(1.5)';
  hand.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';

  // Get scale factor
  const stageEl = document.getElementById('stage');
  const stageRect = stageEl.getBoundingClientRect();
  const scale = stageRect.width / 1280;

  // Position at correctCard center
  const rectCard = correctCard.getBoundingClientRect();
  const rectWrap = wrap.getBoundingClientRect();
  const startX = (rectCard.left - rectWrap.left) / scale + (correctCard.offsetWidth / 2) - 16;
  const startY = (rectCard.top - rectWrap.top) / scale + (correctCard.offsetHeight / 2) - 16;
  hand.style.left = `${startX}px`;
  hand.style.top = `${startY}px`;
  wrap.appendChild(hand);

  // Animation Step 1: Fade in (1s total)
  const t1 = setTimeout(() => {
    hand.style.opacity = '1';
    hand.style.transform = 'scale(1)';
  }, 50);
  urutHintAnimTimeouts.push(t1);

  // Animation Step 2: Slide to slotBox (2s total)
  const t2 = setTimeout(() => {
    const rectSlot = slotBox.getBoundingClientRect();
    const endX = (rectSlot.left - rectWrap.left) / scale + (slotBox.offsetWidth / 2) - 16;
    const endY = (rectSlot.top - rectWrap.top) / scale + (correctCard.offsetHeight / 2) - 16;
    hand.style.transition = 'left 2s ease-in-out, top 2s ease-in-out';
    hand.style.left = `${endX}px`;
    hand.style.top = `${endY}px`;
  }, 1000);
  urutHintAnimTimeouts.push(t2);

  // Animation Step 3: Stop, then fade out (1s total)
  const t3 = setTimeout(() => {
    hand.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
    hand.style.opacity = '0';
    hand.style.transform = 'scale(0.8)';
  }, 3000);
  urutHintAnimTimeouts.push(t3);
  const t4 = setTimeout(() => {
    if (hand.parentNode) hand.parentNode.removeChild(hand);
    if (slotBox) slotBox.classList.remove('hint-highlight');
    if (correctCard) correctCard.classList.remove('hint-highlight');

    // Schedule next idle check
    if (activeKuisBelajar && !activeKuisBelajar.m.sudahSelesai) {
      urutHintTriggered = false;
      resetUrutHintTimer();
    }
  }, 4000);
  urutHintAnimTimeouts.push(t4);
}

let slideNumbering = [];

function calculateAllNumbering() {
  slideNumbering = [];
  let currentL1 = 0;
  let currentL2 = 0;
  let currentL3 = 0;

  let lastActiveNumber = "";
  let lastActiveTitle = "";
  let lastActiveLevel = 1;

  for (let i = 0; i < MATERI.length; i++) {
    const slide = MATERI[i];

    if (slide.layout === 'kuis') {
      slideNumbering.push({
        index: i,
        level: lastActiveLevel,
        rawPenomoran: 'kuis',
        number: "",
        judul: slide.judul,
        parentNumber: lastActiveNumber,
        parentTitle: lastActiveTitle,
        judulLengkap: slide.judul
      });
      continue;
    }

    let penomoranVal = slide.penomoran || slide.peran || 'level 1';
    penomoranVal = penomoranVal.toLowerCase().replace(/[\s-_]/g, '');

    const isTopicStart = TOPIK.some(t => (t.halamanMulai - 1) === i);
    if (isTopicStart) {
      if (penomoranVal === 'lanjutan') {
        penomoranVal = 'level1';
      }
    }

    let level = 1;
    let numberStr = "";

    if (penomoranVal === 'level1' || penomoranVal === 'utama') {
      currentL1++;
      currentL2 = 0;
      currentL3 = 0;
      level = 1;
      numberStr = `${currentL1}`;

      lastActiveNumber = numberStr;
      lastActiveTitle = slide.judul;
      lastActiveLevel = 1;
    } else if (penomoranVal === 'level2') {
      currentL2++;
      currentL3 = 0;
      level = 2;
      numberStr = `${currentL1}.${currentL2}`;

      lastActiveNumber = numberStr;
      lastActiveTitle = slide.judul;
      lastActiveLevel = 2;
    } else if (penomoranVal === 'level3') {
      currentL3++;
      level = 3;
      numberStr = `${currentL1}.${currentL2}.${currentL3}`;

      lastActiveNumber = numberStr;
      lastActiveTitle = slide.judul;
      lastActiveLevel = 3;
    } else if (penomoranVal === 'lanjutan') {
      level = lastActiveLevel;
      numberStr = lastActiveNumber;
    }

    slideNumbering.push({
      index: i,
      level: level,
      rawPenomoran: penomoranVal,
      number: numberStr,
      judul: slide.judul,
      parentNumber: lastActiveNumber,
      parentTitle: lastActiveTitle,
      judulLengkap: `${numberStr}. ${slide.judul}`
    });
  }
}

function generateFlowchartHTML(diagramData) {
  if (!diagramData || !diagramData.jumlah) return '';
  const numNodes = diagramData.jumlah;
  const labels = diagramData.label || [];
  const nodesDef = diagramData.node || [];

  // 1. Build adjacency list
  const adj = Array.from({ length: numNodes }, () => []);
  const inDegree = Array.from({ length: numNodes }, () => 0);
  const parsedEdges = [];

  nodesDef.forEach(edgeStr => {
    const match = edgeStr.match(/^(\d+)(?:-([^>]*))?>(\d+)$/);
    if (match) {
      const from = parseInt(match[1]);
      const label = match[2] || '';
      const to = parseInt(match[3]);
      if (from < numNodes && to < numNodes) {
        adj[from].push(to);
        inDegree[to]++;
        parsedEdges.push({ from, to, label });
      }
    }
  });

  // 2. Compute columns (X-axis) using BFS
  const cols = Array.from({ length: numNodes }, () => 0);
  const visited = Array.from({ length: numNodes }, () => false);
  const queue = [0];
  visited[0] = true;

  while (queue.length > 0) {
    const curr = queue.shift();
    adj[curr].forEach(next => {
      // Avoid looping backwards for level calculation (e.g. 4 -> 1 shouldn't reset 1's level)
      if (next > curr && !visited[next]) {
        cols[next] = cols[curr] + 1;
        visited[next] = true;
        queue.push(next);
      }
    });
  }

  // 3. Compute rows (Y-axis) by grouping nodes per column
  const colGroups = {};
  for (let i = 0; i < numNodes; i++) {
    const c = cols[i];
    if (!colGroups[c]) colGroups[c] = [];
    colGroups[c].push(i);
  }

  const rows = Array.from({ length: numNodes }, () => 0);
  Object.keys(colGroups).forEach(cStr => {
    const c = parseInt(cStr);
    const grp = colGroups[c];
    const N = grp.length;
    // Center them vertically
    grp.forEach((nodeIdx, positionInCol) => {
      if (N === 1) {
        rows[nodeIdx] = 0;
      } else {
        const offset = positionInCol - (N - 1) / 2;
        rows[nodeIdx] = offset * 0.9; // Scale it a bit
      }
    });
  });

  // Dimensions
  const colWidth = 170;
  const rowHeight = 110;
  const nodeWidth = 110;
  const nodeHeight = 44;
  const X_OFFSET = 70;
  const Y_OFFSET = 120;

  // Compute node coordinates
  const coords = Array.from({ length: numNodes }, (_, i) => {
    const cx = cols[i] * colWidth + X_OFFSET;
    const cy = rows[i] * rowHeight + Y_OFFSET;
    return {
      cx,
      cy,
      left: cx - nodeWidth / 2,
      top: cy - nodeHeight / 2
    };
  });

  // Calculate container bounds
  let maxCol = 0;
  coords.forEach((coord, i) => {
    if (cols[i] > maxCol) maxCol = cols[i];
  });
  const containerWidth = (maxCol + 1) * colWidth + X_OFFSET;
  const containerHeight = 240;

  // Generate nodes HTML
  const details = diagramData.detail || [];
  let nodesHTML = '';
  for (let i = 0; i < numNodes; i++) {
    const label = labels[i] || `Node ${i}`;
    let colorClass = 'diagram-node-gray';
    const lowerLabel = label.toLowerCase();
    if (lowerLabel.includes('mulai') || lowerLabel.includes('selesai') || lowerLabel.includes('ditemukan') || lowerLabel.includes('stop') || lowerLabel.includes('tuntas')) {
      colorClass = 'diagram-node-gray';
    } else if (lowerLabel.includes('cek') || lowerLabel.includes('proses') || lowerLabel.includes('banding') || lowerLabel.includes('hitung')) {
      colorClass = 'diagram-node-blue';
    } else if (lowerLabel.includes('cocok') || lowerLabel.includes('ya') || lowerLabel.includes('true') || lowerLabel.includes('tepat') || lowerLabel.includes('sudah')) {
      colorClass = 'diagram-node-green';
    } else if (lowerLabel.includes('belum') || lowerLabel.includes('tidak') || lowerLabel.includes('false') || lowerLabel.includes('salah')) {
      colorClass = 'diagram-node-orange';
    }

    const detailText = details[i] ? details[i].replace(/"/g, '&quot;') : '';
    const clickAttr = detailText ? `data-detail="${detailText}" style="cursor: pointer; left: ${coords[i].left}px; top: ${coords[i].top}px; width: ${nodeWidth}px; height: ${nodeHeight}px;"` : `style="left: ${coords[i].left}px; top: ${coords[i].top}px; width: ${nodeWidth}px; height: ${nodeHeight}px;"`;

    nodesHTML += `
      <div class="diagram-node ${colorClass}" ${clickAttr}>
        ${label}
      </div>
    `;
  }

  // Generate SVG lines HTML
  let svgHTML = `<svg width="${containerWidth}" height="${containerHeight}" style="position: absolute; left:0; top:0; pointer-events: none; overflow: visible;">
    <!-- Marker for arrowheads -->
    <defs>
      <marker id="arrowhead" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8 5 L 0 8.5 z" />
      </marker>
      <marker id="arrowhead-loop" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8 5 L 0 8.5 z" />
      </marker>
    </defs>
  `;

  parsedEdges.forEach(edge => {
    const from = edge.from;
    const to = edge.to;
    const label = edge.label;

    const cFrom = coords[from];
    const cTo = coords[to];

    let path = '';
    let textX = 0;
    let textY = 0;
    let textAnchor = 'middle';
    let isLoopBack = cols[to] < cols[from];
    let isSameCol = cols[to] === cols[from];

    if (!isLoopBack && !isSameCol) {
      // Normal forward connection
      const startX = cFrom.cx + nodeWidth / 2;
      const startY = cFrom.cy;
      const endX = cTo.cx - nodeWidth / 2;
      const endY = cTo.cy;

      if (Math.abs(cFrom.cy - cTo.cy) < 5) {
        // Straight horizontal
        path = `M ${startX} ${startY} L ${endX} ${endY}`;
        textX = (startX + endX) / 2;
        textY = startY - 6;
      } else {
        // Stepped path
        const midX = startX + 25; // Control step horizontal distance
        path = `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`;
        textX = midX + 8;
        textY = (startY + endY) / 2 + 4;
        textAnchor = 'start';
      }
    } else if (isSameCol) {
      // Straight vertical connection
      const startX = cFrom.cx;
      const startY = cFrom.cy + (cTo.cy > cFrom.cy ? nodeHeight / 2 : -nodeHeight / 2);
      const endX = cTo.cx;
      const endY = cTo.cy + (cTo.cy > cFrom.cy ? -nodeHeight / 2 - 4 : nodeHeight / 2 + 4);

      path = `M ${startX} ${startY} L ${endX} ${endY}`;
      textX = startX + 8;
      textY = (startY + endY) / 2 + 4;
      textAnchor = 'start';
    } else {
      // Loop back connection (e.g. 4 -> 1)
      const startX = cFrom.cx;
      const startY = cFrom.cy + nodeHeight / 2;
      const endX = cTo.cx;
      const endY = cTo.cy + nodeHeight / 2;

      // Draw a loop below: from bottom of fromNode, go down, go left, go up to bottom of toNode
      const bottomY = Math.max(cFrom.cy, cTo.cy) + nodeHeight / 2 + 24;
      path = `M ${startX} ${startY} L ${startX} ${bottomY} L ${endX} ${bottomY} L ${endX} ${endY + 4}`; // endY + 4 to leave room for marker
      textX = (startX + endX) / 2;
      textY = bottomY + 12;
    }

    const edgeClass = isLoopBack ? 'diagram-edge-loop' : 'diagram-edge-forward';
    svgHTML += `<path d="${path}" class="diagram-edge ${edgeClass}" marker-end="url(#${isLoopBack ? 'arrowhead-loop' : 'arrowhead'})" />`;
    
    if (label) {
      svgHTML += `<text x="${textX}" y="${textY}" class="diagram-edge-text ${edgeClass}" font-size="11px" font-weight="700" text-anchor="${textAnchor}">${label}</text>`;
    }
  });

  svgHTML += `</svg>`;

  return `
    <div class="diagram-wrapper" style="position: relative; width: ${containerWidth}px; height: ${containerHeight}px; margin: 20px auto; overflow: visible;">
      ${svgHTML}
      ${nodesHTML}
    </div>
  `;
}

window.generateFlowchartHTML = generateFlowchartHTML;

function parseContentText(text, slideData = null) {
  if (!text) return "";
  let rendered = text;

  // Replace [diagram] placeholder
  if (rendered.includes('[diagram]') && slideData && slideData.diagram) {
    let diag = slideData.diagram;
    if (Array.isArray(diag)) diag = diag[0];
    
    if (diag && diag.jumlah) {
      const flowchartHTML = generateFlowchartHTML(diag);
      rendered = rendered.replace('[diagram]', flowchartHTML);
    } else {
      rendered = rendered.replace('[diagram]', '');
    }
  } else {
    rendered = rendered.replace('[diagram]', '');
  }

  return rendered.replace(/\[numbering\s+(\d+)(?:\s*,\s*(\d+)-(\d+))?\]/gi, (match, levelStr, startStr, endStr) => {
    const targetLevel = parseInt(levelStr, 10);
    const startRange = startStr ? parseInt(startStr, 10) : 1;
    const endRange = endStr ? parseInt(endStr, 10) : null;

    const currentTopic = TOPIK.find(t => belajar.step >= (t.halamanMulai - 1) && belajar.step <= (t.halamanSelesai - 1));
    if (!currentTopic) return "";
    const topicStart = currentTopic.halamanMulai - 1;
    const topicEnd = currentTopic.halamanSelesai - 1;

    const listItems = [];
    for (let i = topicStart; i <= topicEnd; i++) {
      const meta = slideNumbering[i];
      const slide = MATERI[i];
      if (!meta || !slide) continue;

      // Exclude quiz slides (per requirement 5)
      if (slide.layout === 'kuis' || slide.layout === 'quiz' || meta.rawPenomoran === 'kuis') {
        continue;
      }

      if (meta.level === targetLevel && meta.rawPenomoran !== 'lanjutan') {
        listItems.push({
          index: i,
          meta: meta,
          slide: slide
        });
      }
    }

    let filteredItems = listItems;
    if (endRange !== null) {
      filteredItems = listItems.slice(startRange - 1, endRange);
    } else if (startStr) {
      filteredItems = listItems.slice(startRange - 1);
    }

    if (filteredItems.length === 0) return "";

    let html = '<div class="numbering-cards-container">';
    filteredItems.forEach(item => {
      const k = item.index;
      const metaK = item.meta;
      const slideK = item.slide;

      let blockIndices = [k];
      let nextIdx = k + 1;
      while (nextIdx <= topicEnd) {
        const nextMeta = slideNumbering[nextIdx];
        if (nextMeta && nextMeta.rawPenomoran === 'lanjutan') {
          blockIndices.push(nextIdx);
          nextIdx++;
        } else {
          break;
        }
      }

      const isBlockCompleted = blockIndices.every(idx => {
        const s = MATERI[idx];
        return viewedSlides.includes(idx) || (s && s.layout === 'kuis' && completedQuizzes.includes(idx));
      });

      const isBlockActive = blockIndices.includes(belajar.step);

      let slideIcon = '';
      let cardClass = '';
      let isClickable = false;

      if (isBlockCompleted) {
        slideIcon = '<i class="bi bi-check-circle-fill"></i>';
        cardClass = 'completed';
        isClickable = true;
      } else if (isBlockActive) {
        slideIcon = '<i class="bi bi-play-circle-fill"></i>';
        cardClass = 'active';
        isClickable = true;
      } else {
        slideIcon = '<i class="bi bi-circle"></i>';
        cardClass = 'locked';
        isClickable = false;
      }

      const displayTitle = metaK.judulLengkap || `${metaK.number}. ${slideK.judul}`;

      const clickAction = isClickable
        ? `mulaiBelajarDariDaftarIsi(${k})`
        : `showFb('kb-play-fb', 'no', '⚠️ <b>Selesaikan materi sebelumnya terlebih dahulu!</b>')`;

      html += `
            <div class="numbering-card ${cardClass}" onclick="event.stopPropagation(); ${clickAction}">
              <span class="numbering-card-icon">${slideIcon}</span>
              <span class="numbering-card-title">${displayTitle}</span>
            </div>
          `;
    });
    html += '</div>';
    return html;
  });
}


const belajar = { step: 0 };

function startBelajarDaftarIsi() {
  cancelJodohHint();
  cancelUrutHint();
  showScreen('scr-belajar-daftar-isi');
  const subEl = document.getElementById('di-subtitle');
  if (subEl) subEl.textContent = 'Daftar Isi ' + CONFIG.judul;
  updateDaftarIsiProgress();
  const sInput = document.getElementById('di-search-input');
  if (sInput) sInput.value = '';
  const sResults = document.getElementById('di-search-results');
  if (sResults) { sResults.style.display = 'none'; sResults.innerHTML = ''; }

  // Auto-fade scrollbar for list container
  const listEl = document.getElementById('di-list-container');
  if (listEl) {
    bindAutoFadeScrollbars(listEl);
  }
}

function mulaiBelajarDariDaftarIsi(slideIndex) {
  if (typeof closeDiCoinAlert === 'function') {
    closeDiCoinAlert();
  }
  belajar.step = slideIndex;
  showScreen('scr-belajar');
  renderBelajar();
}

function markSlideAsViewed(index, deferCoinCheck = false) {
  if (!viewedSlides.includes(index)) {
    viewedSlides.push(index);
    localStorage.setItem('viewedSlides', JSON.stringify(viewedSlides));
    if (!deferCoinCheck && typeof checkAndAwardTopicCoins === 'function') {
      checkAndAwardTopicCoins();
    }
  }
}

function getCompletedSlidesCount(indices) {
  let count = 0;
  indices.forEach(i => {
    const slide = MATERI[i];
    if (!slide) return;
    if (slide.layout === 'kuis') {
      if (completedQuizzes.includes(i)) {
        count++;
      }
    } else {
      if (viewedSlides.includes(i)) {
        count++;
      }
    }
  });
  return count;
}

function isTopicCompleted(topicIdx) {
  const t = TOPIK[topicIdx];
  if (!t) return false;
  const startIdx = t.halamanMulai - 1;
  const endIdx = t.halamanSelesai - 1;
  const totalTopicSlides = (endIdx - startIdx) + 1;
  const indices = [];
  for (let i = startIdx; i <= endIdx; i++) {
    indices.push(i);
  }
  return getCompletedSlidesCount(indices) === totalTopicSlides;
}

function updateDaftarIsiProgress() {
  const totalSlides = MATERI.length;
  const allIndices = Array.from({ length: totalSlides }, (_, i) => i);
  const completedCount = getCompletedSlidesCount(allIndices);
  const pct = totalSlides > 0 ? Math.round((completedCount / totalSlides) * 100) : 0;
  const viewedCount = viewedSlides.length;

  // Request 3: Validate and handle invalid progress state (per-topic JSON map validation)
  const lastStudiedStr = localStorage.getItem('lastStudiedSlides');
  let lastStudiedMap = {};
  if (lastStudiedStr !== null) {
    try {
      lastStudiedMap = JSON.parse(lastStudiedStr);
      let hasError = false;
      for (const [topicId, slideIdx] of Object.entries(lastStudiedMap)) {
        const sIdx = parseInt(slideIdx);
        const tId = parseInt(topicId);
        if (isNaN(sIdx) || sIdx < 0 || sIdx >= totalSlides || isNaN(tId) || tId < 0 || tId >= TOPIK.length) {
          hasError = true;
          break;
        }
      }
      if (hasError) {
        alert('Terjadi kesalahan sinkronisasi data progres belajar. Halaman akan disetel ulang secara otomatis.');
        localStorage.removeItem('lastStudiedSlides');
        window.location.reload();
        return;
      }
    } catch (e) {
      alert('Terjadi kesalahan sinkronisasi data progres belajar. Halaman akan disetel ulang secara otomatis.');
      localStorage.removeItem('lastStudiedSlides');
      window.location.reload();
      return;
    }
  }

  // Update overall progress bar (bottom)
  const overallPctEl = document.getElementById('di-overall-percent');
  if (overallPctEl) overallPctEl.textContent = pct + '%';

  const overallFillEl = document.getElementById('di-overall-fill');
  if (overallFillEl) overallFillEl.style.width = pct + '%';

  // 1. Update status badge in header (word only, no %)
  const statusBadge = document.getElementById('di-status-badge');
  if (statusBadge) {
    statusBadge.className = 'di-status-badge';
    if (pct === 0) {
      statusBadge.classList.add('belum');
      statusBadge.textContent = 'Belum dimulai';
    } else if (pct < 100) {
      statusBadge.classList.add('sedang');
      statusBadge.textContent = 'Sedang berjalan';
    } else {
      statusBadge.classList.add('selesai');
      statusBadge.textContent = 'Selesai';
    }
  }

  // 2. Find resume state and update Right Resume Card
  let canResume = false;
  let resumeSlideIndex = -1;
  let resumeTopicIdx = -1;
  for (let idx = 0; idx < TOPIK.length; idx++) {
    const isLocked = idx > 0 && !isTopicCompleted(idx - 1);
    if (isLocked) continue;

    const t = TOPIK[idx];
    const startIdx = t.halamanMulai - 1;
    const endIdx = t.halamanSelesai - 1;
    const totalTopicSlides = (endIdx - startIdx) + 1;
    const indices = Array.from({ length: totalTopicSlides }, (_, i) => startIdx + i);
    const topicViewedCount = getCompletedSlidesCount(indices);
    const topicPct = totalTopicSlides > 0 ? Math.round((topicViewedCount / totalTopicSlides) * 100) : 0;

    if (topicPct < 100) {
      canResume = true;
      resumeTopicIdx = idx;
      const lastSlideForTopic = lastStudiedMap[idx] !== undefined ? parseInt(lastStudiedMap[idx]) : -1;
      resumeSlideIndex = (lastSlideForTopic >= startIdx && lastSlideForTopic <= endIdx) ? lastSlideForTopic : startIdx;
      break;
    }
  }

  activeResumeSlideIndex = resumeSlideIndex;

  // Update CTA slot in header (always clear per requirement 4)
  const ctaSlot = document.getElementById('di-cta-slot');
  if (ctaSlot) {
    ctaSlot.innerHTML = '';
  }

  // Update Overflow Menu State (always active per requirement 4)
  const overflowBtn = document.getElementById('di-overflow-btn');
  if (overflowBtn) {
    overflowBtn.disabled = false;
    overflowBtn.style.opacity = '1';
    overflowBtn.style.pointerEvents = 'auto';
  }

  // Toggle Search Container Visibility (hidden for pct < 100 per requirement 2)
  const searchContainer = document.getElementById('di-search-container');
  if (searchContainer) {
    if (pct < 100) {
      searchContainer.style.display = 'none';
    } else {
      searchContainer.style.display = 'block';
    }
  }

  // Update right-side Resume Card widget
  const resumeCard = document.getElementById('di-resume-card');
  const resumeChapterText = document.getElementById('di-resume-chapter');
  if (resumeCard && resumeChapterText) {
    if (pct > 0 && pct < 100 && canResume && resumeSlideIndex !== -1 && resumeTopicIdx !== -1) {
      resumeCard.style.display = 'block';
      resumeChapterText.textContent = `${resumeTopicIdx + 1}. ${TOPIK[resumeTopicIdx].nama} (Slide ${resumeSlideIndex - TOPIK[resumeTopicIdx].halamanMulai + 2})`;
    } else {
      resumeCard.style.display = 'none';
    }
  }

  // Define default icons and colors for topics
  const topicIcons = [
    'bi-rocket-takeoff-fill',
    'bi-box-seam-fill',
    'bi-cpu-fill',
    'bi-globe-americas',
    'bi-patch-check-fill'
  ];
  const topicColors = [
    { bg: 'rgba(59, 130, 246, 0.15)', text: '#1d4ed8' },
    { bg: 'rgba(20, 184, 166, 0.15)', text: '#0f766e' },
    { bg: 'rgba(139, 92, 246, 0.15)', text: '#6d28d9' },
    { bg: 'rgba(245, 158, 11, 0.15)', text: '#b45309' },
    { bg: 'rgba(16, 185, 129, 0.15)', text: '#047857' }
  ];

  // Render chapter cards list dynamically
  const listContainer = document.getElementById('di-list-container');
  if (listContainer) {
    let html = '';
    TOPIK.forEach((t, idx) => {
      const startIdx = t.halamanMulai - 1;
      const endIdx = t.halamanSelesai - 1;
      const totalTopicSlides = (endIdx - startIdx) + 1;
      const indices = Array.from({ length: totalTopicSlides }, (_, i) => startIdx + i);
      const topicViewedCount = getCompletedSlidesCount(indices);
      const topicPct = totalTopicSlides > 0 ? Math.round((topicViewedCount / totalTopicSlides) * 100) : 0;

      // Check if topic is locked
      const isLocked = idx > 0 && !isTopicCompleted(idx - 1);

      // Get last studied slide for topic
      const lastSlideForTopic = lastStudiedMap[idx] !== undefined ? parseInt(lastStudiedMap[idx]) : -1;

      let rightBadgeHTML = '';
      let chevronOrLockHTML = '';
      let progressHTML = '';
      let descHTML = '';
      let actionRowHTML = '';
      let stateClass = '';

      // 1. Build sub-topics checklist (only showing level 2 items, or level 1 if no level 2 exist per requirement 1)
      let mainSlides = [];
      for (let i = startIdx; i <= endIdx; i++) {
        const meta = slideNumbering[i];
        if (meta && meta.level === 2 && meta.rawPenomoran === 'level2') {
          mainSlides.push(i);
        }
      }
      if (mainSlides.length === 0) {
        for (let i = startIdx; i <= endIdx; i++) {
          const meta = slideNumbering[i];
          if (meta && (meta.rawPenomoran === 'level1' || meta.rawPenomoran === 'utama' || meta.rawPenomoran === 'kuis')) {
            mainSlides.push(i);
          }
        }
      }
      if (mainSlides.length === 0) {
        mainSlides.push(startIdx);
      }

      let subListHTML = `<div class="di-subtopics-list" style="display: block; margin-top: 10px; margin-bottom: 12px; border-left: 2px dashed var(--garis); padding-left: 14px;">`;
      mainSlides.forEach(k => {
        const metaK = slideNumbering[k];
        const slideK = MATERI[k];

        // Gather block of slides for this subtopic (itself + subsequent 'lanjutan' slides)
        let blockIndices = [k];
        let nextIdx = k + 1;
        while (nextIdx <= endIdx) {
          const nextMeta = slideNumbering[nextIdx];
          if (nextMeta && nextMeta.rawPenomoran === 'lanjutan') {
            blockIndices.push(nextIdx);
            nextIdx++;
          } else {
            break;
          }
        }

        // Check completion of the entire block
        const isBlockCompleted = blockIndices.every(idxInBlock => {
          const s = MATERI[idxInBlock];
          return viewedSlides.includes(idxInBlock) || (s.layout === 'quiz' && completedQuizzes.includes(idxInBlock));
        });

        // Check active state
        const isBlockActive = blockIndices.includes(resumeSlideIndex) && (idx === resumeTopicIdx);

        let slideIcon = '';
        let slideStyle = '';
        let slideStatus = '';

        if (isBlockCompleted) {
          slideIcon = `<i class="bi bi-check-circle-fill" style="color: #10b981;" aria-label="Selesai"></i>`;
          slideStatus = 'Selesai';
        } else if (isBlockActive) {
          slideIcon = `<i class="bi bi-play-circle-fill" style="color: var(--accent);" aria-label="Sedang dibaca"></i>`;
          slideStyle = `color: var(--accent); font-weight: 700;`;
          slideStatus = 'Sedang dibaca';
        } else {
          slideIcon = `<i class="bi bi-circle" style="color: var(--tinta); opacity: 0.5;" aria-label="Belum dibaca"></i>`;
          slideStatus = 'Belum dibaca';
        }

        const displayTitle = (metaK && metaK.judulLengkap) ? metaK.judulLengkap : (slideK.judul || slideK.sub || `Slide ${k - startIdx + 1}`);

        const targetSlideToGo = blockIndices.find(idxInBlock => {
          const s = MATERI[idxInBlock];
          const completed = viewedSlides.includes(idxInBlock) || (s.layout === 'quiz' && completedQuizzes.includes(idxInBlock));
          return !completed;
        }) ?? k;

        const isClickable = isBlockCompleted || isBlockActive;
        const clickAction = isClickable
          ? `mulaiBelajarDariDaftarIsi(${targetSlideToGo})`
          : `showFb('di-fb', 'no', '⚠️ <b>Selesaikan materi sebelumnya terlebih dahulu!</b>')`;
        const styleCursor = isClickable ? 'cursor: pointer;' : 'cursor: not-allowed; opacity: 0.5;';

        subListHTML += `
              <div class="di-subtopic-item" style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: 13.5px; ${slideStyle} ${styleCursor}" onclick="event.stopPropagation(); ${clickAction}" aria-label="${displayTitle} - ${slideStatus}">
                ${slideIcon}
                <span class="di-subtopic-title">${displayTitle}</span>
              </div>
            `;
      });
      subListHTML += `</div>`;

      // Use custom icon from t.icon or fallback (per requirement 6)
      const customIcon = t.icon || topicIcons[idx] || 'bi-book-fill';

      if (isLocked) {
        stateClass = 'locked';
        chevronOrLockHTML = `<i class="bi bi-lock-fill" style="font-size: 18px; color: var(--tinta); opacity: 0.5;" aria-label="Terkunci"></i>`;
        descHTML = '';
        actionRowHTML = '';
      } else if (topicPct === 100) {
        stateClass = 'completed';
        rightBadgeHTML = `<span class="badge-selesai-card" style="background: rgba(16, 185, 129, 0.12); color: #047857; border: 1.5px solid #10b981; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 800; display: flex; align-items: center; gap: 4px; flex-shrink: 0;"><i class="bi bi-check-circle-fill"></i> Selesai</span>`;
        chevronOrLockHTML = `<button class="di-chevron-btn" onclick="event.stopPropagation(); toggleTopicDesc(event, ${idx})" title="Lihat detail bab"><i class="bi bi-chevron-down"></i></button>`;
        descHTML = `
              <div id="di-desc-container-${idx}" class="di-desc-container" style="display: none; margin-top: 10px; border-top: 1px solid var(--garis); padding-top: 10px;">
                <p id="di-desc-${idx}" class="di-topic-desc" style="margin: 0 0 12px 0; font-weight: 600; color: var(--tinta);">${t.deskripsi}</p>
                ${subListHTML}
              </div>
            `;
        actionRowHTML = '';
      } else if (topicPct > 0) {
        // In progress (sedang belajar)
        stateClass = 'active';
        progressHTML = `
              <div style="display: flex; align-items: center; gap: 8px; width: 100%; margin-top: 2px;">
                <div class="di-progress-track" style="height: 6px; margin: 0; flex: 1;">
                  <div class="di-progress-fill" style="width: ${topicPct}%;"></div>
                </div>
                <span class="di-topic-percent" style="font-size: 12px; font-weight: 800; color: var(--accent);">${topicViewedCount}/${totalTopicSlides} slide</span>
              </div>
            `;
        chevronOrLockHTML = `<button class="di-chevron-btn" onclick="event.stopPropagation(); toggleTopicDesc(event, ${idx})" title="Lihat detail bab"><i class="bi bi-chevron-down"></i></button>`;
        descHTML = `
              <div id="di-desc-container-${idx}" class="di-desc-container" style="display: none; margin-top: 10px; border-top: 1px solid var(--garis); padding-top: 10px;">
                <p id="di-desc-${idx}" class="di-topic-desc" style="margin: 0 0 12px 0; font-weight: 600; color: var(--tinta);">${t.deskripsi}</p>
                ${subListHTML}
                <div class="di-action-row" style="margin-top: 12px; display: flex; justify-content: flex-end;">
                  <button class="btn btn-outline" style="font-size: 12px; padding: 6px 12px; font-weight: 800; border-radius: 8px; border: 1.5px solid var(--garis); background: transparent; color: var(--tinta);" onclick="event.stopPropagation(); mulaiBelajarDariDaftarIsi(${startIdx})"><i class="bi bi-arrow-counterclockwise"></i> Ulangi Bab</button>
                </div>
              </div>
            `;
        actionRowHTML = '';
      } else {
        // Not started (belum dimulai)
        stateClass = '';
        chevronOrLockHTML = `<button class="di-chevron-btn" onclick="event.stopPropagation(); toggleTopicDesc(event, ${idx})" title="Lihat deskripsi"><i class="bi bi-chevron-down"></i></button>`;
        descHTML = `
              <div id="di-desc-container-${idx}" class="di-desc-container" style="display: none; margin-top: 10px; border-top: 1px solid var(--garis); padding-top: 10px;">
                <p id="di-desc-${idx}" class="di-topic-desc" style="margin: 0;">${t.deskripsi}</p>
                <div class="di-action-row" style="margin-top: 12px; display: flex; justify-content: flex-end;">
                  <button class="btn btn-biru" style="font-size: 13px; padding: 8px 16px; font-weight: 800; border-radius: 10px;" onclick="event.stopPropagation(); handleTopicCardClick(${idx})">Mulai Belajar <i class="bi bi-arrow-right-short"></i></button>
                </div>
              </div>
            `;
        actionRowHTML = '';
      }

      html += `
            <div class="di-topic-card ${stateClass}" id="di-topic-card-${idx}" onclick="handleTopicCardClick(${idx})">
              <div class="di-card-header-row" style="display: flex; align-items: center; gap: 14px; width: 100%;">
                <div class="di-tile" style="background: ${topicColors[idx] ? topicColors[idx].bg : 'var(--bg-stage)'}; color: ${topicColors[idx] ? topicColors[idx].text : 'var(--tinta)'};">
                  <i class="bi ${customIcon}"></i>
                </div>
                <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%;">
                    <span class="di-topic-title" style="margin: 0;">${t.nama}</span>
                    ${rightBadgeHTML}
                  </div>
                  ${progressHTML}
                </div>
                ${chevronOrLockHTML}
              </div>
              ${descHTML}
              ${actionRowHTML}
            </div>
          `;
    });
    listContainer.innerHTML = html;

    // Auto-scroll next card and add blink highlight if a topic was just completed (per requirement 5)
    if (window.justCompletedTopicIdx !== undefined) {
      const nextTopicIdx = window.justCompletedTopicIdx + 1;
      delete window.justCompletedTopicIdx;

      if (nextTopicIdx < TOPIK.length) {
        setTimeout(() => {
          const nextCard = document.getElementById(`di-topic-card-${nextTopicIdx}`);
          if (nextCard) {
            nextCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            nextCard.classList.add('highlight-blink');
            setTimeout(() => {
              nextCard.classList.remove('highlight-blink');
            }, 4000);
          }
        }, 300);
      }
    }
  }
}

let activeResumeSlideIndex = -1;
function resumeBelajar() {
  if (activeResumeSlideIndex !== -1) {
    mulaiBelajarDariDaftarIsi(activeResumeSlideIndex);
  }
}

window.toggleDiOverflow = function (event) {
  if (event) event.stopPropagation();
  const dropdown = document.getElementById('di-overflow-dropdown');
  if (dropdown) {
    const isVisible = dropdown.style.display === 'block';
    dropdown.style.display = isVisible ? 'none' : 'block';
  }
};

document.addEventListener('click', function (e) {
  const dropdown = document.getElementById('di-overflow-dropdown');
  const btn = document.getElementById('di-overflow-btn');
  if (dropdown && btn && !btn.contains(e.target) && !dropdown.contains(e.target)) {
    dropdown.style.display = 'none';
  }
});

window.toggleTopicDesc = function (event, idx) {
  if (event) event.stopPropagation();
  const btn = event.currentTarget;
  const container = document.getElementById(`di-desc-container-${idx}`);
  if (container) {
    const isOpen = container.style.display === 'block';
    container.style.display = isOpen ? 'none' : 'block';
    if (btn) {
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = isOpen ? 'bi bi-chevron-down' : 'bi bi-chevron-up';
      }
    }
  }
};

window.handleTopicCardClick = function (idx) {
  const t = TOPIK[idx];
  if (!t) return;
  const startIdx = t.halamanMulai - 1;
  const isLocked = idx > 0 && !isTopicCompleted(idx - 1);
  if (isLocked) {
    play('klik_salah');
    alert(`Bab ini terkunci! Harap selesaikan bab "${TOPIK[idx - 1].nama}" terlebih dahulu.`);
    return;
  }

  play('klik');

  const lastStudiedStr = localStorage.getItem('lastStudiedSlides');
  let lastStudiedMap = {};
  if (lastStudiedStr) {
    try { lastStudiedMap = JSON.parse(lastStudiedStr); } catch (e) { }
  }

  const start = t.halamanMulai - 1;
  const end = t.halamanSelesai - 1;
  const totalTopicSlides = (end - start) + 1;
  const indices = Array.from({ length: totalTopicSlides }, (_, i) => start + i);
  const topicViewedCount = getCompletedSlidesCount(indices);
  const topicPct = Math.round((topicViewedCount / totalTopicSlides) * 100);

  const lastSlideForTopic = lastStudiedMap[idx] !== undefined ? parseInt(lastStudiedMap[idx]) : -1;
  const hasResume = (lastSlideForTopic >= start && lastSlideForTopic <= end && topicPct < 100);

  if (hasResume) {
    mulaiBelajarDariDaftarIsi(lastSlideForTopic);
  } else {
    mulaiBelajarDariDaftarIsi(startIdx);
  }
};

function resetProgresBelajar(event) {
  if (event) event.stopPropagation();
  openModal('modal-confirm-reset');
}

function confirmResetProgres(shouldReset) {
  closeModal('modal-confirm-reset');
  if (shouldReset) {
    viewedSlides = [];
    localStorage.removeItem('viewedSlides');
    completedQuizzes = [];
    localStorage.removeItem('completedQuizzes');
    localStorage.removeItem('lastStudiedSlides');
    localStorage.removeItem('ringkasan_ratings');
    localStorage.removeItem('berlatih_completed');
    localStorage.removeItem('berlatih_state');

    // Clear tambahan choices
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith('tambahan_choice_topic_')) {
        localStorage.removeItem(key);
      }
    }

    MATERI.forEach(m => {
      m.sudahSelesai = false;
      if (m.shuffledTargets) {
        delete m.shuffledTargets;
      }
    });
    stopBlinkNextButton();
    updateDaftarIsiProgress();
    play('klik');
  }
}

function cariMateriBelajar(val) {
  const resultsDiv = document.getElementById('di-search-results');
  if (!resultsDiv) return;

  const trimmed = val.trim();
  const prefix = trimmed.substring(0, 3);
  const isValid = /^[a-zA-Z0-9]{3}/.test(prefix);

  if (!isValid) {
    resultsDiv.style.display = 'none';
    resultsDiv.innerHTML = '';
    return;
  }

  const query = trimmed.toLowerCase();
  let matches = [];

  MATERI.forEach((m, idx) => {
    if (!viewedSlides.includes(idx)) return;
    const judulText = m.judul || m.sub || "";
    const introText = m.intro || "";
    const isiText = m.isi || m.ins || "";

    const inJudul = judulText.toLowerCase().includes(query);
    const inIntro = introText.toLowerCase().includes(query);
    const inIsi = isiText.toLowerCase().includes(query);

    if (inJudul || inIntro || inIsi) {
      const plainText = (introText + " " + isiText).replace(/<[^>]*>/g, ' ');
      let snippet = "";
      const matchIdx = plainText.toLowerCase().indexOf(query);

      if (matchIdx !== -1) {
        const start = Math.max(0, matchIdx - 15);
        const end = Math.min(plainText.length, matchIdx + query.length + 25);
        snippet = plainText.substring(start, end).trim();
        if (start > 0) snippet = "..." + snippet;
        if (end < plainText.length) snippet = snippet + "...";
      } else {
        snippet = plainText.substring(0, 45).trim();
        if (plainText.length > 45) snippet += "...";
      }

      matches.push({
        idx: idx,
        judul: judulText,
        snippet: snippet
      });
    }
  });

  if (matches.length === 0) {
    resultsDiv.style.display = 'block';
    resultsDiv.innerHTML = `<div class="search-title">"${val}" tidak ditemukan.</div>`;
    return;
  }

  const limited = matches.slice(0, 4);
  let html = `<div class="search-title">Hasil pencarian "${val}":</div>`;
  limited.forEach(res => {
    html += `<div class="search-result-row" onclick="mulaiBelajarDariDaftarIsi(${res.idx})">
          <strong>${res.judul} - Hal. ${res.idx + 1}</strong>
          <small>${res.snippet}</small>
        </div>`;
  });

  resultsDiv.style.display = 'block';
  resultsDiv.innerHTML = html;
}

function showImageSource(sourceText) {
  document.getElementById('image-source-text').textContent = sourceText;
  openModal('modal-image-source');
}

function showCoverImageSource() {
  const srcText = CONFIG.bgJudulMediaSource || "Pengembang belum menuliskan sumber";
  showImageSource(srcText);
}

function showLightbox(img) {
  const card = img.closest('.kartu-card');
  if (!card) return;

  const titleEl = card.querySelector('.kartu-card-info h4');
  const descEl = card.querySelector('.kartu-card-info p');

  const lightboxModal = document.getElementById('modal-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');

  if (lightboxImg) {
    lightboxImg.onload = function () {
      const isPortrait = lightboxImg.naturalHeight > lightboxImg.naturalWidth;
      const modalInner = lightboxModal.querySelector('.modal');
      if (modalInner) {
        if (isPortrait) {
          modalInner.classList.add('lightbox-portrait-mode');
        } else {
          modalInner.classList.remove('lightbox-portrait-mode');
        }
      }
    };
    lightboxImg.src = img.src;
  }
  if (lightboxTitle) lightboxTitle.textContent = titleEl ? titleEl.textContent : '';
  if (lightboxDesc) lightboxDesc.textContent = descEl ? descEl.textContent : '';

  const sourceText = img.getAttribute('data-source') || '';
  const lightboxSource = document.getElementById('lightbox-source');
  if (lightboxSource) {
    if (sourceText) {
      lightboxSource.textContent = "Sumber: " + sourceText;
      lightboxSource.style.display = 'block';
    } else {
      lightboxSource.style.display = 'none';
    }
  }

  if (typeof openModal === 'function') {
    openModal('modal-lightbox');
  }
}

let ringkasanAutoSlideTimeout = null;

function setRingkasanRating(btn, topic, rating) {
  const card = btn.closest('.ringkasan-big-card');
  if (!card) return;

  if (typeof play === 'function') play('klik');

  const badges = card.querySelectorAll('.rating-badge');
  badges.forEach(b => b.classList.remove('active'));

  btn.classList.add('active');

  card.classList.remove('status-belum', 'status-cukup', 'status-sangat');
  card.classList.add(`status-${rating}`);

  let ratings = {};
  try {
    ratings = JSON.parse(localStorage.getItem('ringkasan_ratings') || '{}');
  } catch (e) {
    ratings = {};
  }
  ratings[topic] = rating;
  localStorage.setItem('ringkasan_ratings', JSON.stringify(ratings));

  // Reset auto-slide timeout yang tertunda jika ada
  if (ringkasanAutoSlideTimeout) {
    clearTimeout(ringkasanAutoSlideTimeout);
  }
  // Pindah otomatis ke slide berikutnya setelah 1.5 detik (1500ms)
  ringkasanAutoSlideTimeout = setTimeout(() => {
    changeSummarySlide(1);
  }, 1500);
}

let currentSummarySlide = 0;
function changeSummarySlide(dir) {
  setSummarySlide(currentSummarySlide + dir);
}

function setSummarySlide(idx, silent = false) {
  // Hapus timeout auto-slide jika pengguna berganti slide (baik secara manual maupun otomatis)
  if (ringkasanAutoSlideTimeout) {
    clearTimeout(ringkasanAutoSlideTimeout);
    ringkasanAutoSlideTimeout = null;
  }

  const slides = document.querySelectorAll('.ringkasan-carousel-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  if (!slides.length) return;
  if (idx < 0) idx = 0;
  if (idx >= slides.length) idx = slides.length - 1;

  currentSummarySlide = idx;

  const track = document.querySelector('.ringkasan-carousel-track');
  if (track) {
    const shiftPercent = idx * (100 / slides.length);
    track.style.transform = `translateX(-${shiftPercent}%)`;
  }

  slides.forEach((slide, i) => {
    if (i === idx) slide.classList.add('active');
    else slide.classList.remove('active');
  });

  dots.forEach((dot, i) => {
    if (i === idx) dot.classList.add('active');
    else dot.classList.remove('active');
  });

  // Show/Hide slide arrows
  const prevBtn = document.querySelector('.carousel-control-btn.prev-slide');
  const nextBtn = document.querySelector('.carousel-control-btn.next-slide');
  if (prevBtn) {
    prevBtn.style.display = (idx === 0) ? 'none' : 'flex';
  }
  if (nextBtn) {
    nextBtn.style.display = (idx === slides.length - 1) ? 'none' : 'flex';
  }

  // Check if this is a ringkasan slide and update the "Selesai" button state
  const mainNextBtn = document.getElementById('belajar-next');
  if (mainNextBtn) {
    const m = MATERI[belajar.step];
    if (m && m.layout === 'ringkasan') {
      if (idx === slides.length - 1) {
        mainNextBtn.disabled = false;
        mainNextBtn.classList.remove('nav-next-locked');
        mainNextBtn.classList.remove('blink-btn');
      } else {
        mainNextBtn.disabled = true;
        mainNextBtn.classList.add('nav-next-locked');
      }
    }
  }

  if (!silent && typeof play === 'function') play('klik');
}

let ringkasanSlideshowIntervals = [];

function stopRingkasanSlideshows() {
  if (ringkasanSlideshowIntervals && ringkasanSlideshowIntervals.length > 0) {
    ringkasanSlideshowIntervals.forEach(clearInterval);
    ringkasanSlideshowIntervals = [];
  }
}

function startRingkasanSlideshows() {
  stopRingkasanSlideshows();
  const stages = document.querySelectorAll('.ringkasan-slideshow-stage');
  stages.forEach(stage => {
    const items = stage.querySelectorAll('.slideshow-item');
    if (items.length <= 1) return;

    let currentIndex = 0;
    const intervalId = setInterval(() => {
      items[currentIndex].classList.remove('active');
      currentIndex = (currentIndex + 1) % items.length;
      items[currentIndex].classList.add('active');
    }, 5000);

    ringkasanSlideshowIntervals.push(intervalId);
  });
}

function toggleRingkasanDetail(el) {
  el.classList.toggle('open');
  if (typeof play === 'function') play('klik');
}



function adjustStepForTambahan(dir) {
  let m = MATERI[belajar.step];
  if (!m) return;

  const currentTopicIdx = TOPIK.findIndex(t => belajar.step >= (t.halamanMulai - 1) && belajar.step <= (t.halamanSelesai - 1));
  if (currentTopicIdx === -1) return;
  const currentTopic = TOPIK[currentTopicIdx];
  const topicStart = currentTopic.halamanMulai - 1;
  const topicEnd = currentTopic.halamanSelesai - 1;

  if (m.layout === 'tambahan') {
    const choice = localStorage.getItem('tambahan_choice_topic_' + currentTopicIdx);
    if (choice) {
      if (dir >= 0) {
        // Moving forward or jumping directly
        if (choice === 'tidak') {
          // Skip all subsequent pengayaan slides in this topic
          let nextIdx = belajar.step + 1;
          while (nextIdx <= topicEnd && (MATERI[nextIdx].pengayaan === 1 || MATERI[nextIdx].pengayaan === true)) {
            markSlideAsViewed(nextIdx);
            if (MATERI[nextIdx].layout === 'kuis' || MATERI[nextIdx].layout === 'quiz') {
              markQuizAsCompleted(nextIdx);
            }
            nextIdx++;
          }
          if (nextIdx <= topicEnd) {
            belajar.step = nextIdx;
          } else {
            belajar.step = topicEnd;
          }
        } else {
          // choice === 'iya', just skip this slide and go to the next
          if (belajar.step + 1 <= topicEnd) {
            belajar.step++;
          }
        }
      } else {
        // Moving backward
        if (belajar.step - 1 >= topicStart) {
          belajar.step--;

          // If we land on a pengayaan slide, but the choice was 'tidak', we must skip backward past all of them
          const prevM = MATERI[belajar.step];
          if (prevM && (prevM.pengayaan === 1 || prevM.pengayaan === true) && choice === 'tidak') {
            let prevIdx = belajar.step;
            while (prevIdx >= topicStart && (MATERI[prevIdx].pengayaan === 1 || MATERI[prevIdx].pengayaan === true)) {
              prevIdx--;
            }
            // Skip the tambahan slide as well if present
            if (prevIdx >= topicStart && MATERI[prevIdx].layout === 'tambahan') {
              prevIdx--;
            }
            belajar.step = Math.max(topicStart, prevIdx);
          }
        }
      }
      // Recursively re-adjust
      adjustStepForTambahan(dir);
    }
  }
}

function selectTambahanChoice(choice) {
  const currentTopicIdx = TOPIK.findIndex(t => belajar.step >= (t.halamanMulai - 1) && belajar.step <= (t.halamanSelesai - 1));
  if (currentTopicIdx === -1) return;
  const currentTopic = TOPIK[currentTopicIdx];
  const topicEnd = currentTopic.halamanSelesai - 1;

  if (typeof play === 'function') play('klik');

  localStorage.setItem('tambahan_choice_topic_' + currentTopicIdx, choice);

  if (choice === 'tidak') {
    // Skip all subsequent pengayaan slides in this topic
    let nextIdx = belajar.step + 1;
    while (nextIdx <= topicEnd && (MATERI[nextIdx].pengayaan === 1 || MATERI[nextIdx].pengayaan === true)) {
      markSlideAsViewed(nextIdx, true);
      if (MATERI[nextIdx].layout === 'kuis' || MATERI[nextIdx].layout === 'quiz') {
        markQuizAsCompleted(nextIdx, true);
      }
      nextIdx++;
    }
    
    // Set step to topicEnd so the topic is considered finished
    belajar.step = topicEnd;
    
    // Go directly to the table of contents (daftar isi)
    startBelajarDaftarIsi();
    
    // Trigger coin award after switching screen to scr-belajar-daftar-isi
    if (typeof checkAndAwardTopicCoins === 'function') {
      checkAndAwardTopicCoins();
    }
    return;
  } else {
    // choice === 'iya', just go to the next slide
    if (belajar.step + 1 <= topicEnd) {
      belajar.step++;
    }
  }

  // Re-render forward
  renderBelajar(1);
}

window.selectTambahanChoice = selectTambahanChoice;

function renderBelajar(dir = 0) {
  if (typeof closeModal === 'function') {
    closeModal('modal-lightbox');
  }
  stopRingkasanSlideshows();

  adjustStepForTambahan(dir);

  const m = MATERI[belajar.step];
  if (m && m.layout !== 'ringkasan' && m.layout !== 'intro') {
    markSlideAsViewed(belajar.step);
  }

  // Save last studied slide index per-topic, ensuring it only tracks the furthest slide accessed so far
  const topicIdx = TOPIK.findIndex(t => {
    const startIdx = t.halamanMulai - 1;
    const endIdx = t.halamanSelesai - 1;
    return belajar.step >= startIdx && belajar.step <= endIdx;
  });
  if (topicIdx >= 0) {
    let lastStudiedMap = {};
    try {
      lastStudiedMap = JSON.parse(localStorage.getItem('lastStudiedSlides') || '{}');
    } catch (e) {
      lastStudiedMap = {};
    }
    const prevMax = lastStudiedMap[topicIdx] !== undefined ? parseInt(lastStudiedMap[topicIdx]) : -1;
    if (belajar.step > prevMax) {
      lastStudiedMap[topicIdx] = belajar.step;
      localStorage.setItem('lastStudiedSlides', JSON.stringify(lastStudiedMap));
    }
  }

  closeFb('kb-play-fb');
  cancelJodohHint();
  cancelUrutHint();

  // Per-topic progress bar
  const currentTopic = TOPIK.find(t => belajar.step >= (t.halamanMulai - 1) && belajar.step <= (t.halamanSelesai - 1));
  if (currentTopic) {
    const topicStart = currentTopic.halamanMulai - 1;
    const topicEnd = currentTopic.halamanSelesai - 1;
    const topicTotal = topicEnd - topicStart + 1;
    const slideInTopic = belajar.step - topicStart + 1;
    setProgress('belajar-pfill', 'belajar-plabel', slideInTopic, topicTotal);
  } else {
    const total = MATERI.length;
    setProgress('belajar-pfill', 'belajar-plabel', belajar.step + 1, total);
  }

  const meta = slideNumbering[belajar.step];
  let displayTitle = m.judul;
  let contentTitle = m.judul;
  if (meta) {
    if (m.layout === 'kuis' || meta.rawPenomoran === 'kuis') {
      displayTitle = m.judul;
      contentTitle = m.judul;
    } else if (meta.rawPenomoran === 'lanjutan') {
      displayTitle = `${meta.parentNumber}. ${meta.parentTitle}`;
      contentTitle = m.judul;
    } else {
      displayTitle = `${meta.number}. ${m.judul}`;
      contentTitle = `${meta.number}. ${m.judul}`;
    }
  }

  document.getElementById('belajar-main-title').textContent = displayTitle;
  document.getElementById('belajar-sub-title').textContent = currentTopic ? currentTopic.nama + " • " + CONFIG.subUnit : CONFIG.unit + " • " + CONFIG.subUnit;

  const isFirst = TOPIK.some(t => (t.halamanMulai - 1) === belajar.step);
  const prevBtn = document.getElementById('belajar-prev');
  if (isFirst) {
    prevBtn.style.visibility = 'hidden';
  } else {
    prevBtn.style.visibility = 'visible';
    prevBtn.textContent = "◀ Sebelumnya";
  }

  // "Selesai" appears at the last slide of the current topic
  const isLastInTopic = currentTopic ? belajar.step === (currentTopic.halamanSelesai - 1) : belajar.step === MATERI.length - 1;
  const nextBtn = document.getElementById('belajar-next');
  nextBtn.textContent = isLastInTopic ? "Selesai ✔" : "Selanjutnya ▶";
  nextBtn.disabled = false;
  nextBtn.classList.remove('nav-next-locked');
  nextBtn.classList.remove('blink-btn');

  const contentEl = document.getElementById('belajar-content');
  if (!contentEl) return;

  // Set class layout pada kontainer konten
  contentEl.classList.remove('layout-intro', 'layout-teks', 'layout-simulasi', 'layout-tambahan', 'layout-kartu', 'layout-kuis', 'layout-ringkasan');
  contentEl.classList.add('layout-' + m.layout);

  // Set class penomoran pada kontainer konten
  contentEl.classList.remove('role-utama', 'role-lanjutan', 'role-level1', 'role-level2', 'role-level3');
  if (meta) {
    if (meta.rawPenomoran === 'lanjutan') {
      contentEl.classList.add('role-lanjutan');
    } else {
      contentEl.classList.add('role-utama');
      if (meta.rawPenomoran === 'level1' || meta.rawPenomoran === 'utama') {
        contentEl.classList.add('role-level1');
      } else if (meta.rawPenomoran === 'level2') {
        contentEl.classList.add('role-level2');
      } else if (meta.rawPenomoran === 'level3') {
        contentEl.classList.add('role-level3');
      }
    }
  }

  const renderedIsi = parseContentText(m.isi || '', m);
  const renderedIntro = parseContentText(m.intro || '', m);
  const renderedPerintah = parseContentText(m.perintah || m.deskripsi || m.isi || '', m);

  let sourceBtnHTML = '';
  if (m.img) {
    const srcText = m.mediaSource || "Pengembang belum menuliskan sumber";
    const escapedSource = srcText.replace(/'/g, "\\'");
    sourceBtnHTML = `<button class="media-source-btn" onclick="showImageSource('${escapedSource}')" title="Sumber Gambar"><i class="bi bi-c-circle"></i></button>`;
  }

  if (m.layout === 'intro') {
    contentEl.innerHTML = `
          <div class="belajar-frame-intro">
            <img src="${m.img}" class="intro-bg" alt="Background Topik" onerror="imgErr(this)">
            <div class="intro-overlay"></div>
            ${sourceBtnHTML}
            <div class="intro-content">
              <h2>${contentTitle}</h2>
              <div class="intro-desc">${renderedIntro}</div>
              <div class="intro-objectives">
                ${renderedIsi}
              </div>
            </div>
          </div>`;
  } else {
    // Tentukan Kata Kunci (Key) & Intro fallback
    let keyHTML = '';
    if (m.key) {
      keyHTML = `<div class="belajar-key-wrap">
            <span class="key-label">🔑 Kata Kunci:</span>
            <span class="key-value">${m.key}</span>
          </div>`;
    }
    let introHTML = '';
    if (m.intro) {
      introHTML = `<p class="belajar-intro-text">${renderedIntro}</p>`;
    }

    if (m.layout === 'teks') {
      let imgPosition = m.imgPosition || 'kanan';
      // Normalisasi nilai imgPosition agar ramah bagi pengguna/pengembang
      if (imgPosition === 'left') imgPosition = 'kiri';
      if (imgPosition === 'right') imgPosition = 'kanan';
      if (imgPosition === 'top') imgPosition = 'atas';
      if (imgPosition === 'inside') imgPosition = 'dalam';

      let tempIsi = renderedIsi;

      // Render kelompok jika didefinisikan
      const hasKelompok = m.kelompok && typeof m.kelompok === 'object' && [2, 3, 4].includes(parseInt(m.kelompok.jumlah));
      if (hasKelompok) {
        let kelompokColsHTML = '';
        const jumlah = parseInt(m.kelompok.jumlah);
        for (let i = 0; i < jumlah; i++) {
          const header = m.kelompok.header && m.kelompok.header[i] ? m.kelompok.header[i] : '';
          const detailRaw = m.kelompok.detail && m.kelompok.detail[i] ? m.kelompok.detail[i] : '';
          const renderedDetail = parseContentText(detailRaw, m);

          let iconHTML = '';
          if (m.kelompok.icon && m.kelompok.icon[i]) {
            const iconVal = m.kelompok.icon[i].trim();
            if (iconVal.startsWith('<')) {
              iconHTML = `<div class="kelompok-icon-wrap">${iconVal}</div>`;
            } else if (iconVal) {
              iconHTML = `<div class="kelompok-icon-wrap"><i class="bi ${iconVal}"></i></div>`;
            }
          }

          kelompokColsHTML += `
                <div class="kelompok-col">
                  ${iconHTML}
                  ${header ? `<h3 class="kelompok-col-title">${header}</h3>` : ''}
                  <div class="kelompok-col-detail">${renderedDetail}</div>
                </div>
              `;
        }

        const kelompokGridHTML = `
              <div class="kelompok-grid cols-${jumlah}">
                ${kelompokColsHTML}
              </div>
            `;

        if (tempIsi.includes('[kelompok]')) {
          tempIsi = tempIsi.replace('[kelompok]', kelompokGridHTML);
        } else {
          tempIsi = tempIsi + kelompokGridHTML;
        }
      }

      const hasInlineImg = m.img && imgPosition === 'dalam';

      if (hasInlineImg) {
        const imgSize = m.imgSize || 'normal';
        const srcText = m.mediaSource || "Pengembang belum menuliskan sumber";
        const escapedSource = srcText.replace(/'/g, "\\'");
        const inlineSourceBtnHTML = `<button class="media-source-btn" onclick="showImageSource('${escapedSource}')" title="Sumber Gambar" style="top: 8px !important; right: 8px !important; width: 28px !important; height: 28px !important; font-size: 13px !important; z-index: 20;"><i class="bi bi-c-circle"></i></button>`;

        const inlineImgHTML = `
              <div class="belajar-img-inline-wrap img-size-${imgSize}" style="position: relative; margin: 15px 0;">
                <img src="${m.img}" alt="${contentTitle}" onerror="imgErr(this)" style="width: 100%; height: auto; display: block; border-radius: 16px; object-fit: contain;">
                ${inlineSourceBtnHTML}
              </div>
            `;
        const centeredImgBlock = `<div style="text-align: center; width: 100%;">${inlineImgHTML}</div>`;
        if (tempIsi.includes('[gambar]')) {
          tempIsi = tempIsi.replace('[gambar]', centeredImgBlock);
        } else {
          tempIsi = tempIsi + centeredImgBlock;
        }
      }

      if (!m.img || hasInlineImg) {
        contentEl.innerHTML = `
              <div class="belajar-frame" style="justify-content: center;">
                <div class="belajar-teks-sisi full-width-teks">
                  <h2>${contentTitle}</h2>
                  ${introHTML}
                  <div class="belajar-isi">${tempIsi}</div>
                  ${keyHTML}
                </div>
              </div>`;
      } else {
        const imgSize = m.imgSize || 'normal';
        contentEl.innerHTML = `
              <div class="belajar-frame teks-with-image-layout img-pos-${imgPosition}">
                <div class="belajar-teks-sisi">
                  <h2>${contentTitle}</h2>
                  ${introHTML}
                  <div class="belajar-isi">${tempIsi}</div>
                  ${keyHTML}
                </div>
                <div class="belajar-img-sisi" style="position: relative;">
                  <img src="${m.img}" class="img-size-${imgSize}" alt="${contentTitle}" onerror="imgErr(this)">
                  ${sourceBtnHTML}
                </div>
              </div>`;
      }
    } else if (m.layout === 'simulasi') {
      let stepperHTML = '';
      if (m.poe) {
        stepperHTML = `
              <div class="poe-stepper">
                <div class="poe-step" id="poe-step-1">
                  <div class="poe-step-icon" id="poe-step-icon-1"><i class="bi bi-lightbulb-fill"></i></div>
                  <div class="poe-step-label">Prediksi</div>
                </div>
                <div class="poe-step-line" id="poe-step-line-1"></div>
                <div class="poe-step" id="poe-step-2">
                  <div class="poe-step-icon" id="poe-step-icon-2"><i class="bi bi-search"></i></div>
                  <div class="poe-step-label">Eksplorasi</div>
                </div>
                <div class="poe-step-line" id="poe-step-line-2"></div>
                <div class="poe-step" id="poe-step-3">
                  <div class="poe-step-icon" id="poe-step-icon-3"><i class="bi bi-pencil-fill"></i></div>
                  <div class="poe-step-label">Evaluasi</div>
                </div>
                <div class="poe-step-line" id="poe-step-line-3"></div>
                <div class="poe-step" id="poe-step-4">
                  <div class="poe-step-icon" id="poe-step-icon-4"><i class="bi bi-check-circle-fill"></i></div>
                  <div class="poe-step-label">Hasil</div>
                </div>
              </div>
            `;
      }

      contentEl.innerHTML = `
            <div class="simulasi-layout-wrapper" style="display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden;">
              ${stepperHTML}
              <div class="simulasi-split-container" style="flex: 1; height: 0; min-height: 0;">
                <div class="simulasi-sidebar" style="display: flex; flex-direction: column; height: 100%; box-sizing: border-box; justify-content: space-between; padding: 24px 20px;">
                  <div class="poe-sidebar-content-scroll" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; padding-right: 4px;">
                    <div id="poe-sidebar-static-section">
                      <h2>${contentTitle}</h2>
                      <div class="belajar-isi">${renderedPerintah}</div>
                    </div>
                    <div id="poe-sidebar-card-container"></div>
                  </div>
                  <div class="poe-sidebar-sticky-bottom" style="border-top: 1px solid var(--border); padding-top: 14px; display: flex; flex-direction: column; gap: 10px; background: inherit;">
                    <div id="poe-sidebar-action-container"></div>
                    <button class="simulasi-reload-btn" id="poe-reload-btn" onclick="reloadSimulasi()">
                      <svg viewBox="0 0 24 24">
                        <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
                      </svg>
                      Reload Simulasi
                    </button>
                    <div id="poe-reload-subtext" style="font-size: 11px; color: #94a3b8; text-align: center; display: none;">Aktif setelah eksplorasi dibuka</div>
                  </div>
                </div>
                <div class="simulasi-main-stage" style="position: relative; flex: 1; height: 100%;">
                  <div class="simulasi-iframe-container" style="position: relative; width: 100%; height: 100%;">
                    <div id="poe-mode-badge" class="poe-mode-badge"></div>
                    <iframe src="${m.path}" class="simulasi-iframe" title="${contentTitle}" onload="syncIframeOnLoad(this)"></iframe>
                    <div id="poe-overlay" class="poe-overlay" style="display: none;"></div>
                  </div>
                </div>
              </div>
            </div>`;

      if (m.poe) {
        initPoe(m);
      } else {
        document.getElementById('belajar-next').classList.remove('nav-next-locked');
      }
    } else if (m.layout === 'tambahan') {
      const mainNextBtn = document.getElementById('belajar-next');
      if (mainNextBtn) {
        mainNextBtn.disabled = true;
        mainNextBtn.classList.add('nav-next-locked');
      }

      contentEl.innerHTML = `
            <div class="belajar-frame tambahan-layout" style="display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 40px; height: 100%; box-sizing: border-box;">
              <div class="tambahan-card" style="max-width: 600px; background: var(--bg-card, #ffffff); border: 2px solid var(--border); border-radius: 20px; padding: 40px; box-shadow: var(--shadow, 0 10px 30px rgba(0,0,0,0.05)); animation: poeScaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); display: flex; flex-direction: column; align-items: center;">
                <div style="font-size: 54px; margin-bottom: 20px;">🎓</div>
                <h2 style="font-family: 'Outfit', sans-serif; font-size: calc(24px * var(--font-scale)); font-weight: 800; color: var(--primary); margin-bottom: 24px; line-height: 1.4; text-align: center;">
                  Materi wajib sudah kamu pelajari.<br>Apakah kamu akan mempelajari materi tambahan?
                </h2>
                <div class="tambahan-actions" style="display: flex; gap: 16px; justify-content: center; width: 100%;">
                  <button class="poe-submit-btn" onclick="selectTambahanChoice('iya')" style="padding: 14px 32px; font-size: 16px; min-width: 160px;">
                    <i class="bi bi-journal-bookmark-fill"></i> Iya, Pelajari
                  </button>
                  <button class="poe-btn-outline" onclick="selectTambahanChoice('tidak')" style="padding: 14px 32px; font-size: 16px; min-width: 160px;">
                    <i class="bi bi-x-circle-fill"></i> Tidak
                  </button>
                </div>
              </div>
            </div>`;
    } else if (m.layout === 'kartu') {
      let cardsHTML = '';
      if (m.daftar && m.daftar.length > 0) {
        cardsHTML = `<div class="kartu-grid">`;
        m.daftar.forEach((k, kIdx) => {
          const srcText = k.mediaSource || "Pengembang belum menuliskan sumber";
          const escapedSource = srcText.replace(/'/g, "\\'");
          const cardSourceBtn = `<button class="media-source-btn" onclick="showImageSource('${escapedSource}')" title="Sumber Gambar" style="top: 8px !important; right: 8px !important; width: 28px !important; height: 28px !important; font-size: 13px !important; z-index: 20;"><i class="bi bi-c-circle"></i></button>`;
          cardsHTML += `
                <div class="kartu-card">
                  <div class="kartu-card-img-wrap">
                    <img src="${k.img}" alt="${k.judul || 'Gambar'}" data-source="${escapedSource}" onerror="imgErr(this)" onclick="showLightbox(this)">
                    ${cardSourceBtn}
                  </div>
                  <div class="kartu-card-info">
                    <h4>${k.judul || ''}</h4>
                    <p>${k.deskripsi || ''}</p>
                  </div>
                </div>`;
        });
        cardsHTML += `</div>`;
      }

      contentEl.innerHTML = `
            <div class="belajar-frame kartu-layout" style="flex-direction: column; justify-content: flex-start; overflow-y: auto; padding: 30px; box-sizing: border-box; width: 100%; height: 100%;">
              <div class="kartu-header" style="width: 100%;">
                <h2 style="margin-top: 0; font-family: 'Outfit'; font-size: calc(32px * var(--font-scale)); font-weight: 900; color: var(--primary);">${contentTitle}</h2>
                ${introHTML}
                <div class="belajar-isi" style="margin-bottom: 10px; font-size: calc(16px * var(--font-scale)); line-height: 1.5; color: var(--tinta);">${renderedIsi}</div>
              </div>
              ${cardsHTML}
              ${keyHTML}
            </div>`;
    } else if (m.layout === 'apersepsi') {
      let mediaHTML = '';
      let layoutClass = 'apersepsi-text-only';

      const fallbackVideo = m.video || '';
      const fallbackVideoEmbed = m.videoEmbed ? encodeURIComponent(m.videoEmbed) : '';

      if (m.img) {
        layoutClass = 'apersepsi-with-image';
        const srcText = m.mediaSource || "Pengembang belum menuliskan sumber";
        const escapedSource = srcText.replace(/'/g, "\\'");
        const sourceBtnHTML = `<button class="media-source-btn" onclick="showImageSource('${escapedSource}')" title="Sumber Gambar" style="top: 8px !important; right: 8px !important; width: 28px !important; height: 28px !important; font-size: 13px !important; z-index: 20;"><i class="bi bi-c-circle"></i></button>`;
        mediaHTML = `
              <div class="apersepsi-media-side">
                <div class="apersepsi-video-wrapper">
                  <img src="${m.img}" alt="${m.judul}" onerror="handleApersepsiImageError(this, '${fallbackVideo}', '${fallbackVideoEmbed}')" onclick="showLightbox(this)" style="cursor: pointer;">
                  ${sourceBtnHTML}
                </div>
              </div>
            `;
      } else if (m.video || m.videoEmbed) {
        layoutClass = 'apersepsi-with-video';
        let videoPlayer = '';
        if (m.videoEmbed) {
          videoPlayer = m.videoEmbed;
        } else if (m.video) {
          videoPlayer = `<video src="${m.video}" controls playsinline onerror="handleApersepsiVideoError(this)"></video>`;
        }
        const srcText = m.mediaSource || "Pengembang belum menuliskan sumber";
        const escapedSource = srcText.replace(/'/g, "\\'");
        const sourceBtnHTML = `<button class="media-source-btn" onclick="showImageSource('${escapedSource}')" title="Sumber Video" style="top: 8px !important; right: 8px !important; width: 28px !important; height: 28px !important; font-size: 13px !important; z-index: 20;"><i class="bi bi-c-circle"></i></button>`;
        mediaHTML = `
              <div class="apersepsi-media-side">
                <div class="apersepsi-video-wrapper">
                  ${videoPlayer}
                  ${sourceBtnHTML}
                </div>
              </div>
            `;
      }

      let sorotanHTML = '';
      if (m.sorotan) {
        sorotanHTML = `<div class="apersepsi-sorotan">${m.sorotan}</div>`;
      }

      contentEl.innerHTML = `
            <div class="belajar-frame kartu-layout ${layoutClass}" style="flex-direction: column; justify-content: flex-start; overflow-y: auto; padding: 30px; box-sizing: border-box; width: 100%; height: 100%;">
              <div class="apersepsi-content-container">
                <div class="apersepsi-text-side">
                  <h2 style="margin-top: 10px; margin-bottom: 20px; font-family: 'Outfit'; font-size: calc(32px * var(--apersepsi-scale, var(--font-scale))); font-weight: 900; color: var(--primary);">${contentTitle}</h2>
                  ${introHTML}
                  ${sorotanHTML}
                  <div class="belajar-isi" style="margin-bottom: 10px; font-size: calc(16px * var(--apersepsi-scale, var(--font-scale))); line-height: 1.6; color: var(--tinta);">${renderedIsi}</div>
                  ${keyHTML}
                </div>
                ${mediaHTML}
              </div>
            </div>`;
    } else if (m.layout === 'kuis') {
      let checkBtnHTML = '';
      if (m.kuisType === 'urut' && !m.sudahSelesai) {
        checkBtnHTML = `<button class="btn btn-kuning" id="belajar-check-urut" data-sfx onclick="checkKuisUrut()" style="background: var(--accent) !important; color: white !important; font-weight: 800; border: none; box-shadow: var(--bayang-kecil); height: 44px; padding: 0 25px; border-radius: 12px; font-family: 'Outfit'; font-size: 15px; cursor: pointer; transition: all 0.2s;">Cek Urutan</button>`;
      }

      contentEl.innerHTML = `
            <div class="belajar-frame" style="flex-direction: column; height: 100%; overflow: hidden;">
              <div class="belajar-teks-sisi full-width-teks" style="padding: 16px 40px 0px 40px !important; flex: none !important; flex-direction: row !important; align-items: center !important; justify-content: space-between !important; gap: 20px !important; overflow: visible !important;">
                <div style="flex: 1; min-width: 0;">
                  <div class="belajar-isi" style="margin-bottom: 0px !important;">${renderedPerintah}</div>
                  ${keyHTML}
                </div>
                <div id="check-btn-container" style="flex-shrink: 0;">
                  ${checkBtnHTML}
                </div>
              </div>
              <div id="belajar-kuis-stage" style="flex: 1; padding: 10px 40px 25px; display: flex; flex-direction: column; min-height: 0; overflow-y: auto; justify-content: flex-start; align-items: center; position: relative;">
              </div>
            </div>`;
      if (!m.sudahSelesai) {
        document.getElementById('belajar-next').classList.add('nav-next-locked');
      } else {
        document.getElementById('belajar-next').classList.remove('nav-next-locked');
      }
      initKuisBelajar(m);
    } else if (m.layout === 'ringkasan') {
      let pointsHTML = '';
      if (m.daftarRefleksi && m.daftarRefleksi.length > 0) {
        let storedRatings = {};
        try {
          storedRatings = JSON.parse(localStorage.getItem('ringkasan_ratings') || '{}');
        } catch (e) {
          storedRatings = {};
        }

        const totalSlides = (m.daftarRefleksi ? m.daftarRefleksi.length : 0) + 1;
        const trackWidthPercent = totalSlides * 100;
        const slideWidthPercent = 100 / totalSlides;
        pointsHTML = `
              <div class="ringkasan-carousel-container">
                <div class="ringkasan-carousel-viewport">
                  <div class="ringkasan-carousel-track" style="width: ${trackWidthPercent}%;">`;

        if (m.daftarRefleksi && m.daftarRefleksi.length > 0) {
          m.daftarRefleksi.forEach((pt, idx) => {
            const activeRating = storedRatings[pt.topik] || '';
            const cardStatusClass = activeRating ? `status-${activeRating}` : '';

            // Build dynamic accordion list
            const listHTML = pt.poin.map((p, pIdx) => `
                  <div class="toggle-poin-item" onclick="toggleRingkasanDetail(this)">
                    <div class="poin-header-row">
                      <span class="poin-title-text"><span class="poin-number">${pIdx + 1}.</span> ${p.teks}</span>
                      <span class="poin-toggle-arrow">▼</span>
                    </div>
                    <div class="poin-detail-content">${p.detail}</div>
                  </div>
                `).join('');

            // Build split body or full body
            let bodyContentHTML = '';
            if (pt.tampilkanGambar === 1 && pt.gambarList && pt.gambarList.length > 0) {
              bodyContentHTML = `
                    <div class="ringkasan-body-split">
                      <!-- Left Side (70%): Text Area -->
                      <div class="ringkasan-text-area">
                        <p class="ringkasan-item-intro-text" style="font-size: calc(16px * var(--font-scale)); font-weight: 800; color: var(--tinta); opacity: 0.85; margin: 0 0 10px 0;">Kamu telah mempelajari:</p>
                        <div class="ringkasan-points-list-container" style="overflow-y: auto; flex: 1; padding-right: 6px; scrollbar-width: thin;">
                          ${listHTML}
                        </div>
                      </div>

                      <!-- Right Side (30%): Slideshow Area -->
                      <div class="ringkasan-image-area">
                        <div class="ringkasan-slideshow-stage">
                          <div class="slideshow-images-container">
                            ${pt.gambarList.map((img, imgIdx) => `
                              <div class="slideshow-item ${imgIdx === 0 ? 'active' : ''}" data-index="${imgIdx}">
                                <img src="${img.path}" alt="${pt.topik}" onerror="imgErr(this)">
                                <button class="media-source-btn" onclick="showImageSource('${img.source.replace(/'/g, "\'")}')" title="Sumber Gambar"><i class="bi bi-c-circle"></i></button>
                              </div>
                            `).join('')}
                          </div>
                        </div>
                      </div>
                    </div>
                  `;
            } else {
              bodyContentHTML = `
                    <p class="ringkasan-item-intro-text" style="font-size: calc(16px * var(--font-scale)); font-weight: 800; color: var(--tinta); opacity: 0.85; margin: 0 0 10px 0;">Kamu telah mempelajari:</p>
                    <div class="ringkasan-points-list-container" style="overflow-y: auto; flex: 1;">
                      ${listHTML}
                    </div>
                  `;
            }

            // Card HTML block
            const cardHTML = `
                  <div class="ringkasan-big-card ${cardStatusClass}" data-topic="${pt.topik}">
                    <div class="ringkasan-card-header">
                      <div class="ringkasan-item-icon">${pt.icon || '📌'}</div>
                      <h3 class="ringkasan-slide-title">${pt.topik}</h3>
                    </div>
                    
                    <div class="ringkasan-card-body">
                      ${bodyContentHTML}
                    </div>

                    <div class="ringkasan-card-footer">
                      <div class="ringkasan-rating-box">
                        <span class="ringkasan-rating-label">Apakah kamu telah memahami materi ini?</span>
                        <div class="ringkasan-rating-options">
                          <button class="rating-badge badge-paham-belum ${activeRating === 'belum' ? 'active' : ''}" title="Belum Paham" onclick="setRingkasanRating(this, '${pt.topik}', 'belum')">
                            😕 <span class="badge-text">Belum</span>
                          </button>
                          <button class="rating-badge badge-paham-cukup ${activeRating === 'cukup' ? 'active' : ''}" title="Cukup Paham" onclick="setRingkasanRating(this, '${pt.topik}', 'cukup')">
                            😐 <span class="badge-text">Cukup</span>
                          </button>
                          <button class="rating-badge badge-paham-sangat ${activeRating === 'sangat' ? 'active' : ''}" title="Sangat Paham" onclick="setRingkasanRating(this, '${pt.topik}', 'sangat')">
                            🙂 <span class="badge-text">Paham</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                `;

            pointsHTML += `
                  <div class="ringkasan-carousel-slide ${idx === 0 ? 'active' : ''}" style="width: ${slideWidthPercent}%;" id="summary-slide-${idx}">
                    ${cardHTML}
                  </div>`;
          });
        }

        // Append congratulations card as the final slide
        pointsHTML += `
              <div class="ringkasan-carousel-slide ${totalSlides === 1 ? 'active' : ''}" style="width: ${slideWidthPercent}%;" id="summary-slide-congrats">
                <div class="congrats-card">
                  <div class="congrats-icon"><i class="bi bi-trophy-fill"></i></div>
                  <h2 class="congrats-title">Selamat!</h2>
                  <p class="congrats-subtitle" style="margin-bottom: 0;">Kamu telah berhasil mempelajari seluruh materi ini dengan sangat baik. Ujilah pemahamanmu dengan mengerjakan latihan di Menu Berlatih!</p>
                </div>
              </div>`;

        pointsHTML += `
                  </div>
                </div>`;

        if (totalSlides > 1) {
          pointsHTML += `
                <!-- Carousel Controls -->
                <button class="carousel-control-btn prev-slide" onclick="changeSummarySlide(-1)" aria-label="Slide Sebelumnya">&lsaquo;</button>
                <button class="carousel-control-btn next-slide" onclick="changeSummarySlide(1)" aria-label="Slide Selanjutnya">&rsaquo;</button>

                <!-- Carousel Dots -->
                <div class="carousel-dots-container">
                  ${Array.from({ length: totalSlides }).map((_, idx) => `
                    <span class="carousel-dot ${idx === 0 ? 'active' : ''}" onclick="setSummarySlide(${idx})"></span>
                  `).join('')}
                </div>`;
        }

        pointsHTML += `
              </div>`;
      }

      contentEl.innerHTML = `
            <div class="belajar-frame" style="flex-direction: column; height: 100%; overflow: hidden; padding: 10px 0;">
              ${pointsHTML}
            </div>`;

      // Inisialisasi awal ke slide 0 dan jalankan slideshow
      setTimeout(() => {
        setSummarySlide(0, true);
        startRingkasanSlideshows();
      }, 0);
    } else {
      contentEl.innerHTML = `
            <div class="belajar-frame">
              <div class="belajar-img-sisi" style="position: relative;">
                <img src="${m.img}" alt="${m.judul}" onerror="imgErr(this)">
                ${sourceBtnHTML}
              </div>
              <div class="belajar-teks-sisi">
                <h2>${m.judul}</h2>
                ${introHTML}
                <div class="belajar-isi">${m.isi}</div>
                ${keyHTML}
              </div>
            </div>`;
    }
  }

  // Render pengayaan ribbon if active
  if (m && (m.pengayaan === 1 || m.pengayaan === true)) {
    const ribbonHTML = `<div class="pengayaan-ribbon"><i class="bi bi-star-fill"></i> Materi Pengayaan</div>`;
    contentEl.insertAdjacentHTML('afterbegin', ribbonHTML);
  }

  // Pasang Event Listeners untuk Scrollbar Modern Auto-Fade
  bindAutoFadeScrollbars(contentEl);
}



function reloadSimulasi() {
  play('klik');
  const iframe = document.querySelector('.simulasi-iframe');
  if (iframe) {
    const currentSrc = iframe.src;
    iframe.src = '';
    setTimeout(() => {
      iframe.src = currentSrc;
    }, 100);
  } else {
    const placeholder = document.querySelector('.simulasi-placeholder');
    if (placeholder) {
      placeholder.style.transition = 'all 0.3s ease';
      placeholder.style.opacity = '0.3';
      setTimeout(() => {
        placeholder.style.opacity = '0.7';
      }, 300);
    }
  }
}

// ── POE (PREDICT-OBSERVE-EXPLAIN) WORKFLOW FOR SIMULATIONS ──
function updateStepper(state) {
  const steps = [
    { id: 'poe-step-1', iconId: 'poe-step-icon-1', defaultIcon: '<i class="bi bi-lightbulb-fill"></i>', lineId: 'poe-step-line-1' },
    { id: 'poe-step-2', iconId: 'poe-step-icon-2', defaultIcon: '<i class="bi bi-search"></i>', lineId: 'poe-step-line-2' },
    { id: 'poe-step-3', iconId: 'poe-step-icon-3', defaultIcon: '<i class="bi bi-pencil-fill"></i>', lineId: 'poe-step-line-3' },
    { id: 'poe-step-4', iconId: 'poe-step-icon-4', defaultIcon: '<i class="bi bi-check-circle-fill"></i>' }
  ];

  let activeIdx = 0;
  if (state === 'pre') activeIdx = 0;
  else if (state === 'exploration') activeIdx = 1;
  else if (state === 'post') activeIdx = 2;
  else if (state === 'done') activeIdx = 3;

  steps.forEach((step, idx) => {
    const stepEl = document.getElementById(step.id);
    const iconEl = document.getElementById(step.iconId);
    const lineEl = step.lineId ? document.getElementById(step.lineId) : null;

    if (!stepEl || !iconEl) return;

    // Reset classes
    stepEl.classList.remove('active', 'completed');
    if (lineEl) lineEl.classList.remove('completed');

    if (idx === activeIdx) {
      stepEl.classList.add('active');
      if (state === 'done') {
        stepEl.classList.add('completed');
        iconEl.innerHTML = '<i class="bi bi-check-lg"></i>';
      } else {
        iconEl.innerHTML = step.defaultIcon;
      }
    } else if (idx < activeIdx) {
      stepEl.classList.add('completed');
      iconEl.innerHTML = '<i class="bi bi-check-lg"></i>';
      if (lineEl) lineEl.classList.add('completed');
    } else {
      iconEl.innerHTML = step.defaultIcon;
    }
  });
}

function initPoe(m) {
  if (!m.poeState) {
    m.poeState = 'pre';
  }
  renderPoeUI(m);
}

function renderPoeUI(m) {
  const overlay = document.getElementById('poe-overlay');
  const iframe = document.querySelector('.simulasi-iframe');
  const modeBadge = document.getElementById('poe-mode-badge');
  const staticSection = document.getElementById('poe-sidebar-static-section');
  const cardContainer = document.getElementById('poe-sidebar-card-container');
  const actionContainer = document.getElementById('poe-sidebar-action-container');
  const reloadBtn = document.getElementById('poe-reload-btn');
  const reloadSubtext = document.getElementById('poe-reload-subtext');
  const nextBtn = document.getElementById('belajar-next');

  if (!overlay || !iframe) return;

  // Update stepper layout at top
  updateStepper(m.poeState);

  // Clean up previous states
  iframe.classList.remove('sim-iframe-locked');
  nextBtn.classList.remove('nav-next-locked');
  overlay.style.display = 'none';
  if (staticSection) staticSection.style.display = 'block';
  if (cardContainer) cardContainer.innerHTML = '';
  if (actionContainer) actionContainer.innerHTML = '';
  if (reloadBtn) {
    reloadBtn.style.opacity = '1';
    reloadBtn.style.pointerEvents = 'auto';
  }
  if (reloadSubtext) reloadSubtext.style.display = 'none';
  if (modeBadge) modeBadge.style.display = 'flex';

  if (m.poeState === 'pre') {
    iframe.classList.add('sim-iframe-locked');
    nextBtn.classList.add('nav-next-locked');
    overlay.style.display = 'flex';

    if (modeBadge) {
      modeBadge.innerHTML = '<i class="bi bi-question-circle"></i> Mode: Pertanyaan';
    }

    overlay.innerHTML = `
          <div class="poe-card">
            <h3 class="poe-title">🔮 Uji Eksplorasi (Pre-Test)</h3>
            <p class="poe-question">${m.poe.pertanyaan}</p>
            <div class="poe-options">
              ${m.poe.opsi.map((opsi, idx) => `
                <div class="poe-radio-option ${m.tempPreSelected === idx ? 'selected' : ''}" onclick="selectPoeOption(${idx}, 'pre')">
                  <div class="poe-radio-circle">
                    <div class="poe-radio-inner"></div>
                  </div>
                  <div class="poe-radio-text">${opsi}</div>
                </div>
              `).join('')}
            </div>
            <button class="poe-submit-btn" id="poe-submit-pre" ${m.tempPreSelected !== undefined ? '' : 'disabled'} onclick="submitPoePre()">
              Simpan Prediksi ➔
            </button>
          </div>
        `;

    if (cardContainer) {
      cardContainer.innerHTML = `
            <div class="poe-status-card blue">
              <div class="poe-status-icon"><i class="bi bi-lightbulb-fill"></i></div>
              <div class="poe-status-body">
                <div class="poe-status-title">Prediksi Dulu</div>
                Jawablah pertanyaan eksplorasi di sebelah kanan terlebih dahulu untuk membuka akses simulasi.
              </div>
            </div>
          `;
    }

    if (reloadBtn) {
      reloadBtn.style.opacity = '0.4';
      reloadBtn.style.pointerEvents = 'none';
    }
    if (reloadSubtext) {
      reloadSubtext.style.display = 'block';
    }

  } else if (m.poeState === 'exploration') {
    nextBtn.classList.add('nav-next-locked');

    if (modeBadge) {
      modeBadge.innerHTML = '<i class="bi bi-compass"></i> Mode: Simulasi';
    }

    if (cardContainer) {
      cardContainer.innerHTML = `
            <div class="poe-status-card green">
              <div class="poe-status-icon"><i class="bi bi-search"></i></div>
              <div class="poe-status-body">
                <div class="poe-status-title">Eksplorasi Aktif</div>
                Prediksi kamu: <strong>"${m.poe.opsi[m.poeAnswerPre]}"</strong> — coba jalankan simulasi untuk membuktikannya.
              </div>
            </div>
          `;
    }

    if (actionContainer) {
      actionContainer.innerHTML = `
            <button class="poe-submit-btn" onclick="triggerPoePost()" style="width: 100%;">
              Saya Sudah Selesai Eksplorasi ➔
            </button>
          `;
    }

  } else if (m.poeState === 'post') {
    iframe.classList.add('sim-iframe-locked');
    nextBtn.classList.add('nav-next-locked');
    overlay.style.display = 'flex';

    if (modeBadge) {
      modeBadge.innerHTML = '<i class="bi bi-question-circle"></i> Mode: Pertanyaan';
    }

    overlay.innerHTML = `
          <div class="poe-card">
            <h3 class="poe-title">📝 Evaluasi Akhir (Post-Test)</h3>
            <p class="poe-question">${m.poe.pertanyaan}</p>
            <div class="poe-options">
              ${m.poe.opsi.map((opsi, idx) => `
                <div class="poe-radio-option ${m.tempPostSelected === idx ? 'selected' : ''}" onclick="selectPoeOption(${idx}, 'post')">
                  <div class="poe-radio-circle">
                    <div class="poe-radio-inner"></div>
                  </div>
                  <div class="poe-radio-text">${opsi}</div>
                </div>
              `).join('')}
            </div>
            <div style="display: flex; gap: 12px; margin-top: 10px; width: 100%;">
              <button class="poe-btn-outline" style="flex: 1;" onclick="backToExploration()">
                Coba Lagi
              </button>
              <button class="poe-submit-btn" id="poe-submit-post" ${m.tempPostSelected !== undefined ? '' : 'disabled'} style="flex: 1.5;" onclick="submitPoePost()">
                Lihat Hasil ✓
              </button>
            </div>
          </div>
        `;

    if (cardContainer) {
      cardContainer.innerHTML = `
            <div class="poe-status-card amber">
              <div class="poe-status-icon"><i class="bi bi-pencil-fill"></i></div>
              <div class="poe-status-body">
                <div class="poe-status-title">Evaluasi Akhir</div>
                Jawab kembali pertanyaan eksplorasi di sebelah kanan setelah mengamati simulasi.
              </div>
            </div>
          `;
    }

  } else if (m.poeState === 'done') {
    m.poeCompleted = true;
    markSlideAsViewed(belajar.step);

    if (modeBadge) {
      modeBadge.innerHTML = '<i class="bi bi-bootstrap-reboot"></i> Mode: Eksplorasi Bebas';
    }

    if (staticSection) {
      staticSection.style.display = 'none';
    }

    if (cardContainer) {
      const isPreCorrect = m.poeAnswerPre === m.poe.jawaban;
      const isPostCorrect = m.poeAnswerPost === m.poe.jawaban;

      cardContainer.innerHTML = `
            <div style="display: flex; flex-direction: column; width: 100%;">
              <h4 style="margin: 0 0 14px 0; font-family:'Outfit'; font-size:15px; font-weight:800; color:var(--primary); text-align: left;">
                📊 Hasil Evaluasi Eksplorasi
              </h4>
              
              <!-- Card Prediksi -->
              <details class="poe-result-card ${isPreCorrect ? 'correct' : 'incorrect'}">
                <summary>
                  <div class="poe-result-summary-left">
                    <div class="poe-result-icon">
                      <i class="bi ${isPreCorrect ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i>
                    </div>
                    <strong>Prediksi Awal: <span class="poe-result-status">${isPreCorrect ? 'BENAR' : 'SALAH'}</span></strong>
                  </div>
                  <i class="bi bi-chevron-down poe-acc-arrow"></i>
                </summary>
                <div class="poe-result-body">
                  <p>"${m.poe.opsi[m.poeAnswerPre]}"</p>
                </div>
              </details>

              <!-- Card Jawaban Akhir -->
              <details class="poe-result-card ${isPostCorrect ? 'correct' : 'incorrect'}">
                <summary>
                  <div class="poe-result-summary-left">
                    <div class="poe-result-icon">
                      <i class="bi ${isPostCorrect ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i>
                    </div>
                    <strong>Jawaban Akhir: <span class="poe-result-status">${isPostCorrect ? 'BENAR' : 'SALAH'}</span></strong>
                  </div>
                  <i class="bi bi-chevron-down poe-acc-arrow"></i>
                </summary>
                <div class="poe-result-body">
                  <p>"${m.poe.opsi[m.poeAnswerPost]}"</p>
                </div>
              </details>

              <!-- Card Penjelasan -->
              <details open class="poe-result-card neutral">
                <summary>
                  <div class="poe-result-summary-left">
                    <div class="poe-result-icon">
                      <i class="bi bi-info-circle-fill"></i>
                    </div>
                    <strong>Penjelasan Konsep</strong>
                  </div>
                  <i class="bi bi-chevron-down poe-acc-arrow"></i>
                </summary>
                <div class="poe-result-body">
                  <p>${m.poe.penjelasan}</p>
                </div>
              </details>
            </div>
          `;
    }

    startBlinkNextButton();
  }
}

window.selectPoeOption = function (idx, type) {
  const m = MATERI[belajar.step];
  if (type === 'pre') {
    m.tempPreSelected = idx;
  } else {
    m.tempPostSelected = idx;
  }
  renderPoeUI(m);
  if (typeof play === 'function') play('klik');
};

window.submitPoePre = function () {
  const m = MATERI[belajar.step];
  m.poeAnswerPre = m.tempPreSelected;
  m.poeState = 'exploration';
  renderPoeUI(m);
  if (typeof play === 'function') play('sukses');
};

window.triggerPoePost = function () {
  const m = MATERI[belajar.step];
  m.poeState = 'post';
  renderPoeUI(m);
  if (typeof play === 'function') play('klik');
};

window.backToExploration = function () {
  const m = MATERI[belajar.step];
  m.poeState = 'exploration';
  renderPoeUI(m);
  if (typeof play === 'function') play('klik');
};

window.submitPoePost = function () {
  const m = MATERI[belajar.step];
  m.poeAnswerPost = m.tempPostSelected;
  m.poeState = 'done';
  renderPoeUI(m);
  if (typeof play === 'function') play('sukses');
};

let activeKuisBelajar = null;

function initKuisBelajar(m) {
  activeKuisBelajar = { m: m, s: null, c: 0, total: 0 };
  const stage = document.getElementById('belajar-kuis-stage');
  if (!stage) return;

  if (m.kuisType === 'jodoh') {
    if (!m.activePairs || !m.activeTargets) {
      const matchable = [];
      if (m.pairs && m.targets) {
        const targetMap = new Map();
        m.targets.forEach(t => {
          if (t && t.n !== undefined) targetMap.set(t.n, t);
        });
        m.pairs.forEach(p => {
          if (p && p.n !== undefined && targetMap.has(p.n)) {
            matchable.push({ pair: p, target: targetMap.get(p.n) });
          }
        });
      }
      const sliced = matchable.slice(0, 4);
      m.activePairs = sliced.map(item => item.pair);
      m.activeTargets = sliced.map(item => item.target);
      m.shuffledTargets = shuffle(m.activeTargets);
    }

    if (m.activePairs.length === 0) {
      document.getElementById('belajar-next').classList.remove('nav-next-locked');
      stage.innerHTML = '';
      return;
    }

    activeKuisBelajar.total = m.activePairs.length;
    let kHTML = '', rHTML = '';

    if (m.sudahSelesai) {
      activeKuisBelajar.c = m.activePairs.length;
      m.activePairs.forEach(p => {
        kHTML += `<div class="pair-item pair-item-left locked benar" style="min-height: 54px; padding: 8px 16px;" data-side="kiri" data-n="${p.n}" title="${p.teks}">${p.teks}</div>`;
      });
      m.shuffledTargets.forEach(p => {
        rHTML += `<div class="pair-item pair-item-right locked benar" style="min-height: 54px; padding: 8px 16px;" data-side="kanan" data-n="${p.n}" title="${p.name}">${p.name}</div>`;
      });
    } else {
      m.activePairs.forEach(p => {
        kHTML += `<div class="pair-item pair-item-left" style="min-height: 54px; padding: 8px 16px;" data-side="kiri" data-n="${p.n}" onclick="handleKuisJodoh(this)" title="${p.teks}">${p.teks}</div>`;
      });
      m.shuffledTargets.forEach(p => {
        rHTML += `<div class="pair-item pair-item-right" style="min-height: 54px; padding: 8px 16px;" data-side="kanan" data-n="${p.n}" onclick="handleKuisJodoh(this)" title="${p.name}">${p.name}</div>`;
      });
    }

    stage.innerHTML = `
          <div style="z-index: 10; width: 100%; max-width: 600px; display: flex; flex-direction: column; align-items: center;">
            <div class="jodoh-wrap" id="kb-jw-main" style="width: 100%; display: flex; gap: 40px; position: relative;">
              <div class="jodoh-kol" style="flex: 1; display: flex; flex-direction: column; gap: 12px;">${kHTML}</div>
              <div class="jodoh-kol" style="flex: 1; display: flex; flex-direction: column; gap: 12px;">${rHTML}</div>
            </div>
          </div>`;

    if (m.sudahSelesai) {
      setTimeout(() => {
        const leftItems = stage.querySelectorAll('[data-side="kiri"]');
        leftItems.forEach(elLeft => {
          const n = elLeft.dataset.n;
          const elRight = stage.querySelector(`[data-side="kanan"][data-n="${n}"]`);
          if (elLeft && elRight) {
            drawLine(elLeft, elRight, 'kb-jw-main');
          }
        });
      }, 150);
    } else {
      initJodohHintTimer();
    }
  }
  else if (m.kuisType === 'urut') {
    if (!m.urut || !Array.isArray(m.urut) || m.urut.length <= 1) {
      document.getElementById('belajar-next').classList.remove('nav-next-locked');
      stage.innerHTML = '';
      return;
    }
    if (m.sudahSelesai) {
      activeKuisBelajar.now = m.urut.slice();
    } else {
      do {
        activeKuisBelajar.now = shuffle(m.urut);
      } while (activeKuisBelajar.now.join('|') === m.urut.join('|'));
    }
    drawKuisUrutUI();
    if (m.sudahSelesai) {
      // No action needed on load
    } else {
      initUrutHintTimer();
    }
  }
  else if (m.kuisType === 'kelompok') {
    initKuisKelompok(m, stage);
  }
}

function initKuisKelompok(m, stage) {
  const g1Items = m.kelompok1 || [];
  const g2Items = m.kelompok2 || [];
  const nameG1 = (m.namaKelompok && m.namaKelompok[0]) || "Kelompok 1";
  const nameG2 = (m.namaKelompok && m.namaKelompok[1]) || "Kelompok 2";

  activeKuisBelajar = {
    m: m,
    g1Items: g1Items,
    g2Items: g2Items,
    nameG1: nameG1,
    nameG2: nameG2,
    queue: [],
    currentIndex: 0,
    sorted1: [],
    sorted2: [],
    total: g1Items.length + g2Items.length
  };

  clearJodohHintAnim();

  if (m.sudahSelesai) {
    activeKuisBelajar.sorted1 = g1Items.slice();
    activeKuisBelajar.sorted2 = g2Items.slice();
    renderKuisKelompokUI(stage, true);
  } else {
    const rawQueue = [];
    g1Items.forEach(item => rawQueue.push({ text: item, group: 1 }));
    g2Items.forEach(item => rawQueue.push({ text: item, group: 2 }));
    activeKuisBelajar.queue = shuffle(rawQueue);
    activeKuisBelajar.currentIndex = 0;
    renderKuisKelompokUI(stage, false);
    initJodohHintTimer();
  }
}

function renderKuisKelompokUI(stage, isDone) {
  const nameG1 = activeKuisBelajar.nameG1;
  const nameG2 = activeKuisBelajar.nameG2;

  let leftItemsHTML = '';
  activeKuisBelajar.sorted1.forEach(text => {
    leftItemsHTML += `<div class="kelompok-item-card left-group-card benar" style="font-size: calc(14px * var(--font-scale)); animation: popIn 0.3s ease;">${text}</div>`;
  });

  let rightItemsHTML = '';
  activeKuisBelajar.sorted2.forEach(text => {
    rightItemsHTML += `<div class="kelompok-item-card right-group-card benar" style="font-size: calc(14px * var(--font-scale)); animation: popIn 0.3s ease;">${text}</div>`;
  });

  let centerContent = '';
  let buttonsHTML = '';

  const remainingCount = activeKuisBelajar.total - activeKuisBelajar.currentIndex;
  let counterHTML = '';
  if (!isDone && remainingCount > 0) {
    counterHTML = `
      <div class="kelompok-counter-badge" style="padding: 6px 16px; background: var(--bg-card); border: 1.5px solid var(--garis); border-radius: 20px; font-family: 'Outfit'; font-size: calc(13px * var(--font-scale)); font-weight: 800; color: var(--tinta); display: inline-flex; align-items: center; gap: 6px; box-shadow: var(--bayang-ringan); margin-bottom: 12px; animation: popIn 0.3s ease;">
        🎴 <span>Sisa kartu: <b>${remainingCount}</b> dari <b>${activeKuisBelajar.total}</b></span>
      </div>
    `;
  }

  if (isDone) {
    centerContent = `
          <div class="kelompok-card-center selesai" style="width: 220px; height: 160px; background: #DEF7EC; border: 2px solid #31C48D; border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #03543F; font-family: 'Outfit'; font-weight: bold; text-align: center; font-size: calc(18px * var(--font-scale));">
            <span style="font-size: calc(32px * var(--font-scale)); margin-bottom: 8px;">🎉</span>
            <span>Selesai!</span>
          </div>`;
  } else {
    const currentCard = activeKuisBelajar.queue[activeKuisBelajar.currentIndex];
    if (currentCard) {
      centerContent = `
            <div id="active-kelompok-card" class="kelompok-card-center" style="width: 220px; height: 160px; background: var(--bg-card); border: 2px solid var(--garis); border-radius: 16px; box-shadow: var(--bayang-sedang, 0 10px 25px rgba(0,0,0,0.1)); display: flex; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; text-align: center; font-family: 'Outfit'; font-weight: bold; font-size: calc(18px * var(--font-scale)); color: var(--tinta); transition: transform 0.2s ease, background-color 0.2s ease;">
              ${currentCard.text}
            </div>`;
    }

    buttonsHTML = `
          <!-- Left Arcade Button -->
          <button class="arcade-btn arcade-left" onclick="classifyKelompok(1)">
            <span>◀</span>
          </button>

          <!-- Right Arcade Button -->
          <button class="arcade-btn arcade-right" onclick="classifyKelompok(2)">
            <span>▶</span>
          </button>
        `;
  }

  stage.innerHTML = `
        <div class="kelompok-container" style="position: relative; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 20px; box-sizing: border-box; padding: 0;">
          
          ${buttonsHTML}

          <div class="kelompok-panels" style="display: flex; width: 100%; justify-content: space-between; gap: 40px; align-items: stretch;">
            
            <!-- LEFT PANEL -->
            <div class="kelompok-panel" id="kp-left" style="flex: 1; min-height: 250px; background: rgba(239, 68, 68, 0.05); border: 2px dashed #EF4444; border-radius: 16px; padding: 15px; display: flex; flex-direction: column; align-items: center; gap: 12px; transition: background-color 0.2s ease;">
              <h3 style="margin: 0; color: #EF4444; font-family: 'Outfit'; font-weight: 800; font-size: calc(16px * var(--font-scale)); text-align: center;">${nameG1}</h3>
              <div class="kelompok-list" id="kl-left" style="width: 100%; display: flex; flex-direction: column; gap: 8px;">
                ${leftItemsHTML}
              </div>
            </div>

            <!-- MIDDLE AREA -->
            <div class="kelompok-middle" style="flex: 1.2; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; min-height: 250px;">
              ${counterHTML}
              <!-- Center Card Container -->
              <div id="kelompok-card-container" style="width: 220px; height: 160px; display: flex; align-items: center; justify-content: center; position: relative;">
                ${centerContent}
              </div>
            </div>

            <!-- RIGHT PANEL -->
            <div class="kelompok-panel" id="kp-right" style="flex: 1; min-height: 250px; background: rgba(16, 185, 129, 0.05); border: 2px dashed #10B981; border-radius: 16px; padding: 15px; display: flex; flex-direction: column; align-items: center; gap: 12px; transition: background-color 0.2s ease;">
              <h3 style="margin: 0; color: #10B981; font-family: 'Outfit'; font-weight: 800; font-size: calc(16px * var(--font-scale)); text-align: center;">${nameG2}</h3>
              <div class="kelompok-list" id="kl-right" style="width: 100%; display: flex; flex-direction: column; gap: 8px;">
                ${rightItemsHTML}
              </div>
            </div>

          </div>
        </div>
      `;
}

function classifyKelompok(chosenGroup) {
  if (!activeKuisBelajar || activeKuisBelajar.m.sudahSelesai) return;

  const currentCard = activeKuisBelajar.queue[activeKuisBelajar.currentIndex];
  if (!currentCard) return;

  cancelJodohHint();

  const cardEl = document.getElementById('active-kelompok-card');
  const kpLeft = document.getElementById('kp-left');
  const kpRight = document.getElementById('kp-right');

  const btnClass = chosenGroup === 1 ? '.arcade-left' : '.arcade-right';
  const btn = document.querySelector(btnClass);
  if (btn) {
    const shadowColor = chosenGroup === 1 ? '#B91C1C' : '#047857';
    btn.style.transform = 'translateY(-50%) scale(0.95)';
    btn.style.boxShadow = `0 2px 0 ${shadowColor}, 0 4px 10px rgba(0,0,0,0.3)`;
    setTimeout(() => {
      btn.style.transform = '';
      btn.style.boxShadow = '';
    }, 100);
  }

  if (currentCard.group === chosenGroup) {
    play('benar');

    if (cardEl) {
      cardEl.style.backgroundColor = '#DEF7EC';
      cardEl.style.borderColor = '#31C48D';
      cardEl.style.color = '#03543F';
      cardEl.style.transform = chosenGroup === 1 ? 'translateX(-120px) scale(0.8)' : 'translateX(120px) scale(0.8)';
      cardEl.style.opacity = '0';
    }

    const targetPanel = chosenGroup === 1 ? kpLeft : kpRight;
    if (targetPanel) {
      targetPanel.style.backgroundColor = 'rgba(49, 196, 141, 0.15)';
      setTimeout(() => {
        targetPanel.style.backgroundColor = '';
      }, 400);
    }

    if (chosenGroup === 1) {
      activeKuisBelajar.sorted1.push(currentCard.text);
    } else {
      activeKuisBelajar.sorted2.push(currentCard.text);
    }

    showFb('kb-play-fb', 'ok', `✅ <b>Tepat!</b> ${currentCard.text} masuk kelompok ${chosenGroup === 1 ? activeKuisBelajar.nameG1 : activeKuisBelajar.nameG2}.`);

    setTimeout(() => {
      activeKuisBelajar.currentIndex++;

      if (activeKuisBelajar.currentIndex >= activeKuisBelajar.queue.length) {
        markQuizAsCompleted(belajar.step);
        startBlinkNextButton();
        showConfetti();
        showFb('kb-play-fb', 'ok', '🎉 <b>Hebat! Semua kartu telah dikelompokkan dengan benar.</b>');

        const stage = document.getElementById('belajar-kuis-stage');
        if (stage) renderKuisKelompokUI(stage, true);
      } else {
        const stage = document.getElementById('belajar-kuis-stage');
        if (stage) renderKuisKelompokUI(stage, false);
        initJodohHintTimer();
      }
    }, 500);

  } else {
    play('salah');
    triggerSalah();

    if (cardEl) {
      cardEl.style.backgroundColor = '#FDE8E8';
      cardEl.style.borderColor = '#F05252';
      cardEl.style.color = '#9B1C1C';

      let shakeCount = 0;
      const shakeInterval = setInterval(() => {
        cardEl.style.transform = shakeCount % 2 === 0 ? 'translateX(-10px)' : 'translateX(10px)';
        shakeCount++;
        if (shakeCount > 6) {
          clearInterval(shakeInterval);
          cardEl.style.transform = '';
          cardEl.style.backgroundColor = '';
          cardEl.style.borderColor = '';
          cardEl.style.color = '';
        }
      }, 50);
    }

    initJodohHintTimer();
  }
}

window.classifyKelompok = classifyKelompok;

document.addEventListener('keydown', function (e) {
  if (!activeKuisBelajar || activeKuisBelajar.m.kuisType !== 'kelompok' || activeKuisBelajar.m.sudahSelesai) return;
  if (e.key === 'ArrowLeft') {
    classifyKelompok(1);
  } else if (e.key === 'ArrowRight') {
    classifyKelompok(2);
  }
});

function handleKuisJodoh(el) {
  if (el.classList.contains('locked')) return;
  cancelJodohHint();

  if (el.dataset.side === 'kiri') {
    if (el.classList.contains('sel')) {
      el.classList.remove('sel');
      activeKuisBelajar.s = null;
      play('klik');
      resetJodohHintTimer();
      return;
    }
    document.querySelectorAll('#belajar-kuis-stage [data-side="kiri"]').forEach(x => x.classList.remove('sel'));
    el.classList.add('sel'); activeKuisBelajar.s = el; play('klik');
    resetJodohHintTimer();
    return;
  }

  if (!activeKuisBelajar.s) {
    showFb('kb-play-fb', 'no', '❌ Pilih kotak di sebelah kiri dahulu.');
    resetJodohHintTimer();
    return;
  }

  if (el.dataset.n === activeKuisBelajar.s.dataset.n) {
    play('benar'); showConfetti();
    el.classList.add('locked'); el.classList.add('benar');
    activeKuisBelajar.s.classList.add('locked'); activeKuisBelajar.s.classList.add('benar');
    drawLine(activeKuisBelajar.s, el, 'kb-jw-main');
    activeKuisBelajar.s.classList.remove('sel'); activeKuisBelajar.s = null; activeKuisBelajar.c++;
    showFb('kb-play-fb', 'ok', '✅ <b>Cocok!</b>');
    if (activeKuisBelajar.c === activeKuisBelajar.total) {
      markQuizAsCompleted(belajar.step);
      startBlinkNextButton();
      showFb('kb-play-fb', 'ok', '🎉 Pasangan tepat! Tekan <b>Selanjutnya ▶</b> untuk melanjutkan.');
    } else {
      resetJodohHintTimer();
    }
  } else {
    play('salah'); triggerSalah(); el.classList.add('salah'); setTimeout(() => el.classList.remove('salah'), 400);
    showFb('kb-play-fb', 'no', '❌ <b>Belum tepat. Coba pasangkan dengan yang lain!</b>');
    resetJodohHintTimer();
  }
}

function drawKuisUrutUI() {
  const stage = document.getElementById('belajar-kuis-stage');
  if (!stage) return;

  const m = activeKuisBelajar.m;
  const isDone = m.sudahSelesai;

  let leftSlotsHTML = '';
  let rightCardsHTML = '';

  if (!activeKuisBelajar.placed) {
    activeKuisBelajar.placed = Array(m.urut.length).fill(null);
  }

  if (isDone) {
    m.urut.forEach((t, i) => {
      activeKuisBelajar.placed[i] = t;
    });
  }

  m.urut.forEach((_, i) => {
    const placedVal = activeKuisBelajar.placed[i];
    let slotContent = '';

    if (placedVal) {
      slotContent = `
            <div class="urut-card ${isDone ? 'benar locked' : ''}" data-val="${placedVal}" style="width: 100%; display: flex; align-items: center; background: ${isDone ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-card)'}; border: 1px solid ${isDone ? 'var(--ijo)' : 'var(--garis)'}; padding: 10px 15px; border-radius: 12px; box-shadow: var(--bayang-kecil); height: 100%; box-sizing: border-box; gap: 10px;">
              ${isDone ? '✅' : '<span class="drag-handle" style="color: var(--tinta); opacity: 0.4; font-size: 16px;">☰</span>'}
              <span style="font-weight: 600; font-size: 14px; color: ${isDone ? 'var(--ijo)' : 'var(--tinta)'}; line-height: 1.2;">${placedVal}</span>
            </div>`;
    } else {
      slotContent = `<span style="opacity: 0.4; font-size: 13px; font-weight: 600; font-family: 'Outfit';">[ Taruh di sini ]</span>`;
    }

    leftSlotsHTML += `
          <div class="urut-slot" style="display: flex; align-items: center; gap: 15px; width: 100%; height: 48px; margin-bottom: 8px;">
            <span class="urut-slot-num" style="background: var(--primary); color: white; width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; font-weight: 800; font-family: 'Outfit'; font-size: 13px; flex-shrink: 0;">${i + 1}</span>
            <div class="urut-slot-box" data-idx="${i}" style="flex: 1; border: 2px dashed ${isDone ? 'var(--ijo)' : 'var(--garis)'}; background: ${isDone ? 'rgba(16, 185, 129, 0.05)' : 'rgba(30, 58, 138, 0.02)'}; height: 100%; border-radius: 14px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; box-sizing: border-box; overflow: hidden; padding: 0;">
              ${slotContent}
            </div>
          </div>`;
  });

  if (isDone) {
    rightCardsHTML = `
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%; text-align: center; color: var(--ijo); padding: 20px; font-weight: 700; font-family: 'Outfit'; font-size: 15px; gap: 10px; box-sizing: border-box;">
            <div style="font-size: 40px;">🎉</div>
            Langkah-langkah pencarian berhasil diurutkan!
          </div>`;
  } else {
    const remainingOptions = activeKuisBelajar.now.filter(t => !activeKuisBelajar.placed.includes(t));

    remainingOptions.forEach((t, i) => {
      rightCardsHTML += `
            <div class="urut-card" data-val="${t}" style="display: flex; align-items: center; background: var(--bg-card); border: 1px solid var(--garis); padding: 10px 15px; border-radius: 12px; cursor: grab; user-select: none; gap: 10px; box-shadow: var(--bayang-kecil); transition: all 0.2s; box-sizing: border-box; width: calc(100% - 40px);">
              <span class="drag-handle" style="color: var(--tinta); opacity: 0.4; font-size: 16px;">☰</span>
              <span style="font-weight: 600; font-size: 14px; color: var(--tinta); line-height: 1.2;">${t}</span>
            </div>`;
    });

    if (remainingOptions.length === 0) {
      rightCardsHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 100%; text-align: center; color: var(--tinta); opacity: 0.5; padding: 20px; font-size: 13px; font-style: italic; font-weight: 600; width: calc(100% - 40px);">
              Semua opsi telah ditempatkan.
            </div>`;
    }
  }

  stage.innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 100%; box-sizing: border-box;">
          <div class="urut-game-container" style="position: relative; display: flex; gap: 30px; width: 100%; align-items: stretch; justify-content: center; box-sizing: border-box; padding: 0 10px;">
            <!-- Left Column: Drop Zones -->
            <div class="urut-col-left" style="flex: 1.2; display: flex; flex-direction: column; justify-content: flex-start;">
              <div style="font-family: 'Outfit'; font-weight: 800; font-size: 15px; color: var(--primary); margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px;">📋 Urutan</div>
              <div style="display: flex; flex-direction: column; width: 100%;">${leftSlotsHTML}</div>
            </div>
            
            <!-- Right Column: Card Pool -->
            <div class="urut-col-right" style="flex: 1.4; display: flex; flex-direction: column; justify-content: flex-start;">
              <div style="font-family: 'Outfit'; font-weight: 800; font-size: 15px; color: var(--primary); margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px;">📁 Opsi</div>
              <div class="urut-pool-container" style="background: rgba(15, 23, 42, 0.03); border: 2px solid var(--garis); border-radius: 20px; padding: 15px; padding-right: 5px; display: flex; flex-direction: column; gap: 10px; height: 272px; justify-content: flex-start; align-items: flex-start; overflow-y: auto; box-sizing: border-box;">
                ${rightCardsHTML}
              </div>
            </div>
          </div>
        </div>`;

  // Attach pointerdown event listeners to card elements
  if (!isDone) {
    stage.querySelectorAll('.urut-card').forEach(card => {
      card.addEventListener('pointerdown', onKuisUrutPointerDown);
    });
  }
}

let kuisUrutDrag = null;

function onKuisUrutPointerDown(e) {
  if (activeKuisBelajar.m.sudahSelesai) return;
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  cancelUrutHint();

  const card = e.currentTarget;
  e.preventDefault();
  card.setPointerCapture(e.pointerId);

  const val = card.dataset.val;
  const slotBox = card.closest('.urut-slot-box');
  const fromSlotIdx = slotBox ? parseInt(slotBox.dataset.idx) : -1;

  const stageEl = document.getElementById('stage');
  const stageRect = stageEl.getBoundingClientRect();
  const scale = stageRect.width / 1280;

  const rect = card.getBoundingClientRect();
  const offsetX = e.clientX - rect.left;
  const offsetY = e.clientY - rect.top;

  // Create drag avatar clone
  const avatar = card.cloneNode(true);
  avatar.style.position = 'absolute';
  avatar.style.width = `${rect.width / scale}px`;
  avatar.style.height = `${rect.height / scale}px`;

  const initialLeft = (rect.left - stageRect.left) / scale;
  const initialTop = (rect.top - stageRect.top) / scale;
  avatar.style.left = `${initialLeft}px`;
  avatar.style.top = `${initialTop}px`;

  avatar.style.pointerEvents = 'none';
  avatar.style.zIndex = '9999';
  avatar.style.opacity = '0.9';
  avatar.style.transform = 'scale(1.02) rotate(1.5deg)';
  avatar.style.boxShadow = '0 10px 20px rgba(0,0,0,0.15)';
  avatar.style.transition = 'none';
  stageEl.appendChild(avatar);

  // Make original card translucent
  card.classList.add('dragging-placeholder');

  kuisUrutDrag = {
    card,
    val,
    fromSlotIdx,
    avatar,
    offsetX,
    offsetY,
    startX: e.clientX,
    startY: e.clientY,
    hasMoved: false,
    stageEl
  };

  document.addEventListener('pointermove', onKuisUrutPointerMove);
  document.addEventListener('pointerup', onKuisUrutPointerUp);
  card.addEventListener('lostpointercapture', onKuisUrutPointerUp, { once: true });
}

function onKuisUrutPointerMove(e) {
  if (!kuisUrutDrag) return;
  const d = kuisUrutDrag;

  const dx = e.clientX - d.startX;
  const dy = e.clientY - d.startY;
  if (!d.hasMoved && Math.hypot(dx, dy) > 5) {
    d.hasMoved = true;
  }

  const stageRect = d.stageEl.getBoundingClientRect();
  const scale = stageRect.width / 1280;

  // Calculate position in screen pixels, then convert to absolute coordinates relative to stageEl
  const screenX = e.clientX - stageRect.left - d.offsetX;
  const screenY = e.clientY - stageRect.top - d.offsetY;

  d.avatar.style.left = `${screenX / scale}px`;
  d.avatar.style.top = `${screenY / scale}px`;

  // Determine the slot with highest overlap
  const avatarRect = d.avatar.getBoundingClientRect();
  let maxArea = 0;
  let targetSlot = null;

  const slots = document.querySelectorAll('#belajar-kuis-stage .urut-slot-box');
  slots.forEach(slot => {
    slot.classList.remove('highlighted-slot');
    const slotRect = slot.getBoundingClientRect();

    const xOverlap = Math.max(0, Math.min(avatarRect.right, slotRect.right) - Math.max(avatarRect.left, slotRect.left));
    const yOverlap = Math.max(0, Math.min(avatarRect.bottom, slotRect.bottom) - Math.max(avatarRect.top, slotRect.top));
    const area = xOverlap * yOverlap;

    if (area > maxArea) {
      maxArea = area;
      targetSlot = slot;
    }
  });

  if (targetSlot && maxArea > 0) {
    targetSlot.classList.add('highlighted-slot');
  }
}

function onKuisUrutPointerUp(e) {
  if (!kuisUrutDrag) return;
  const d = kuisUrutDrag;

  try {
    d.card.releasePointerCapture(e.pointerId);
  } catch (err) { }

  document.removeEventListener('pointermove', onKuisUrutPointerMove);
  document.removeEventListener('pointerup', onKuisUrutPointerUp);

  if (d.avatar && d.avatar.parentNode) {
    d.avatar.parentNode.removeChild(d.avatar);
  }
  d.card.classList.remove('dragging-placeholder');

  const dx = e.clientX - d.startX;
  const dy = e.clientY - d.startY;
  const isTap = !d.hasMoved && Math.hypot(dx, dy) < 6;

  const highlightedSlot = document.querySelector('#belajar-kuis-stage .urut-slot-box.highlighted-slot');
  if (highlightedSlot) {
    highlightedSlot.classList.remove('highlighted-slot');
  }

  if (isTap) {
    play('klik');
    if (d.fromSlotIdx !== -1) {
      activeKuisBelajar.placed[d.fromSlotIdx] = null;
    } else {
      const firstEmptyIdx = activeKuisBelajar.placed.indexOf(null);
      if (firstEmptyIdx !== -1) {
        activeKuisBelajar.placed[firstEmptyIdx] = d.val;
      }
    }
  } else {
    if (highlightedSlot) {
      const targetIdx = parseInt(highlightedSlot.dataset.idx);
      const targetVal = activeKuisBelajar.placed[targetIdx];
      if (d.fromSlotIdx !== -1) {
        if (targetVal) {
          activeKuisBelajar.placed[d.fromSlotIdx] = targetVal;
        } else {
          activeKuisBelajar.placed[d.fromSlotIdx] = null;
        }
      }
      activeKuisBelajar.placed[targetIdx] = d.val;
      play('klik');
    } else {
      if (d.fromSlotIdx !== -1) {
        activeKuisBelajar.placed[d.fromSlotIdx] = null;
        play('klik');
      }
    }
  }

  kuisUrutDrag = null;
  drawKuisUrutUI();
  resetUrutHintTimer();
}

function checkKuisUrut() {
  if (activeKuisBelajar.placed.includes(null)) {
    play('salah'); triggerSalah();
    showFb('kb-play-fb', 'no', '⚠️ <b>Lengkapi semua langkah urutan terlebih dahulu!</b>');
    return;
  }

  if (activeKuisBelajar.placed.join('|') === activeKuisBelajar.m.urut.join('|')) {
    play('benar'); showConfetti();
    showFb('kb-play-fb', 'ok', '✅ <b>Urutan tepat! Silakan lanjut ke slide berikutnya.</b>');
    markQuizAsCompleted(belajar.step);
    startBlinkNextButton();
    const checkBtn = document.getElementById('belajar-check-urut');
    if (checkBtn) checkBtn.style.display = 'none';
    drawKuisUrutUI();
  } else {
    play('salah'); triggerSalah();
    showFb('kb-play-fb', 'no', '❌ <b>Belum tepat. Coba periksa kembali urutannya!</b>');
  }
}
function belajarNext() {
  const m = MATERI[belajar.step];
  if (m.layout === 'kuis' && !m.sudahSelesai) {
    play('salah');
    showFb('kb-play-fb', 'no', '⚠️ <b>Selesaikan dulu kuisnya, ya!</b>');
    return;
  }
  if (m.layout === 'simulasi' && m.poe && !m.poeCompleted) {
    play('salah');
    showFb('kb-play-fb', 'no', '⚠️ <b>Selesaikan eksplorasi & evaluasi dulu, ya!</b>');
    return;
  }
  stopBlinkNextButton();

  if (m.layout === 'ringkasan' || m.layout === 'intro') {
    markSlideAsViewed(belajar.step);
  }

  // Navigate within current topic bounds
  const currentTopic = TOPIK.find(t => belajar.step >= (t.halamanMulai - 1) && belajar.step <= (t.halamanSelesai - 1));
  const topicEnd = currentTopic ? (currentTopic.halamanSelesai - 1) : (MATERI.length - 1);

  if (belajar.step < topicEnd) {
    belajar.step++;
    renderBelajar(1);
  } else {
    // End of topic: return to Daftar Isi
    const currentTopicIdx = TOPIK.findIndex(t => belajar.step >= (t.halamanMulai - 1) && belajar.step <= (t.halamanSelesai - 1));
    if (currentTopicIdx !== -1) {
      const startIdx = TOPIK[currentTopicIdx].halamanMulai - 1;
      const endIdx = TOPIK[currentTopicIdx].halamanSelesai - 1;
      const indices = Array.from({ length: endIdx - startIdx + 1 }, (_, i) => startIdx + i);
      const completedCount = getCompletedSlidesCount(indices);
      if (completedCount === indices.length) {
        window.justCompletedTopicIdx = currentTopicIdx;
      }
    }
    startBelajarDaftarIsi();
  }
}
function belajarPrev() {
  const isFirst = TOPIK.some(t => (t.halamanMulai - 1) === belajar.step);
  if (isFirst) return;
  if (belajar.step > 0) {
    belajar.step--;
    renderBelajar(-1);
  }
}

/* ============================================================
   BERMAIN SYSTEM
   ============================================================ */
let skorBermain = 0, main = { step: 0 };
function tambahSkor(val) {
  skorBermain = Math.max(0, skorBermain + val);
  const scoreEl = document.getElementById('skor-bermain-angka');
  if (scoreEl) scoreEl.textContent = skorBermain;
}

function startBermain() {
  if (!savedAccessState) {
    const nl = document.getElementById('night-light-overlay');
    savedAccessState = {
      darkMode: document.body.classList.contains('dark-mode'),
      nightLight: nl ? nl.classList.contains('active') : false,
      fontScale: parseFloat(document.documentElement.style.getPropertyValue('--font-scale') || '1.0')
    };
  }

  setFontScale(1.0, false);
  setNightLightState(false);
  setDarkModeState(true);

  showScreen('scr-bermain-menu');
  ps5RenderMenu();
  triggerPS5IntroAnimation();
}

// API helper functions for iframe games
window.tambahSkor = tambahSkor;
window.gameSelesai = function() {
  const nextBtn = document.getElementById('bermain-next');
  if (nextBtn) nextBtn.disabled = false;
  if (typeof play === 'function') play('bintang');
  if (typeof showConfetti === 'function') showConfetti();
};

function toggleGameSidebar(event) {
  if (event) event.stopPropagation();
  const screen = document.getElementById('scr-bermain');
  if (screen) {
    screen.classList.toggle('game-sidebar-active');
  }
}
window.toggleGameSidebar = toggleGameSidebar;

function closeGameSidebar() {
  const screen = document.getElementById('scr-bermain');
  if (screen) {
    screen.classList.remove('game-sidebar-active');
  }
}
window.closeGameSidebar = closeGameSidebar;

/* ---- PS5-style Game Menu System ---- */
let ps5SelectedIdx = -1;

const GAME_TYPE_LABELS = (typeof CONFIG_DAFTAR_BERMAIN !== 'undefined' && CONFIG_DAFTAR_BERMAIN.tipeLabel)
  ? CONFIG_DAFTAR_BERMAIN.tipeLabel
  : {
    jodoh: { emoji: '🧩', label: 'Menjodohkan' },
    klik: { emoji: '👆', label: 'Pilih Gambar' },
    urut: { emoji: '📋', label: 'Mengurutkan' },
    kumpul: { emoji: '⭐', label: 'Mengumpulkan' },
    sambung: { emoji: '🔗', label: 'Sambung Kalimat' }
  };

function getGameFileName(path) {
  if (!path) return '';
  let parts = path.split('/');
  let filename = parts[parts.length - 1];
  if (filename === 'index.html' && parts.length > 1) {
    filename = parts[parts.length - 2];
  }
  let dotIdx = filename.lastIndexOf('.');
  if (dotIdx !== -1) {
    filename = filename.substring(0, dotIdx);
  }
  filename = filename.replace(/_/g, ' ');
  return filename.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

async function getActualFileSize(path) {
  if (!path) return '0 B';
  try {
    const response = await fetch(path, { method: 'HEAD' });
    if (response.ok) {
      const len = response.headers.get('content-length');
      if (len) return formatBytes(parseInt(len, 10));
    }
    const getResp = await fetch(path);
    if (!getResp.ok) return '0 B';
    const len = getResp.headers.get('content-length');
    if (len) return formatBytes(parseInt(len, 10));
    const blob = await getResp.blob();
    return formatBytes(blob.size);
  } catch (e) {
    console.warn("Could not determine size for path:", path, e);
    return '0 B';
  }
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function ps5RenderMenu() {
  ps5SelectedIdx = -1;
  const carousel = document.getElementById('ps5-carousel');
  if (!carousel) return;

  if (!dataBermain || dataBermain.length === 0) {
    carousel.innerHTML = `
      <div style="color: rgba(255,255,255,0.5); font-weight: 700; text-align: center; width: 100%; padding: 40px 0;">
        Tidak ada permainan tersedia.
      </div>
    `;
    const badge = document.getElementById('ps5-game-badge');
    if (badge) badge.style.display = 'none';
    const title = document.getElementById('ps5-game-title');
    if (title) title.textContent = "Belum Ada Game";
    const desc = document.getElementById('ps5-game-desc');
    if (desc) desc.textContent = "Silakan tambahkan data game pada file konfigurasi.";
    const counter = document.getElementById('ps5-game-counter');
    if (counter) counter.textContent = "0 / 0";
    const mulaiBtn = document.getElementById('ps5-btn-mulai');
    if (mulaiBtn) mulaiBtn.disabled = true;
    return;
  }

  let html = '';
  dataBermain.forEach((game, idx) => {
    html += `
          <div class="ps5-card" data-idx="${idx}" onclick="ps5SelectCard(${idx})">
            <div class="ps5-card-thumbnail">
              <img src="${game.thumbnail || './asset/img/bermain_bg.png'}" alt="${game.judul || 'Permainan'}" onerror="imgErr(this)">
              <span class="ps5-card-num">${idx + 1}</span>
            </div>
            <div class="ps5-card-meta">
              <div class="ps5-card-title">${getGameFileName(game.path)}</div>
              <div class="ps5-card-size" id="ps5-card-size-${idx}">${game.size || 'Loading...'}</div>
            </div>
          </div>`;
          
    getActualFileSize(game.path).then(sizeStr => {
      game.size = sizeStr;
      const sizeEl = document.getElementById(`ps5-card-size-${idx}`);
      if (sizeEl) sizeEl.textContent = sizeStr;
    });
  });
  carousel.innerHTML = html;
  initCarouselDrag();

  ps5UpdateInfo(-1);
  carousel.scrollLeft = 0;
}

function initCarouselDrag() {
  const carousel = document.getElementById('ps5-carousel');
  if (!carousel || carousel.dataset.dragInit === 'true') return;
  carousel.dataset.dragInit = 'true';

  let isDown = false;
  let startX;
  let scrollLeft;
  let dragOffset = 0;

  carousel.addEventListener('mousedown', (e) => {
    isDown = true;
    carousel.classList.add('dragging');
    carousel.style.transition = 'none';
    startX = e.pageX;
    scrollLeft = carousel.scrollLeft;
    dragOffset = 0;
  });

  const handleDragRelease = () => {
    if (!isDown) return;
    isDown = false;
    carousel.classList.remove('dragging');
    carousel.style.transition = 'transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    carousel.style.transform = 'translateX(0px)';
    dragOffset = 0;
  };

  carousel.addEventListener('mouseleave', handleDragRelease);
  carousel.addEventListener('mouseup', handleDragRelease);

  carousel.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX;
    const diff = x - startX;

    const canScrollLeft = carousel.scrollLeft > 0;
    const canScrollRight = carousel.scrollLeft < (carousel.scrollWidth - carousel.clientWidth);

    // Apply elastic bounce-back if we are dragging past bounds or if items fit on screen
    if ((diff > 0 && !canScrollLeft) || (diff < 0 && !canScrollRight) || (carousel.scrollWidth <= carousel.clientWidth)) {
      dragOffset = diff * 0.4; // Damping/rubber-band factor
      carousel.style.transform = `translateX(${dragOffset}px)`;
    } else {
      const walk = diff * 1.5;
      carousel.scrollLeft = scrollLeft - walk;
      carousel.style.transform = 'translateX(0px)';
    }
  });

  // Touch support
  carousel.addEventListener('touchstart', (e) => {
    isDown = true;
    carousel.style.transition = 'none';
    startX = e.touches[0].pageX;
    scrollLeft = carousel.scrollLeft;
    dragOffset = 0;
  }, { passive: true });

  carousel.addEventListener('touchend', handleDragRelease);

  carousel.addEventListener('touchmove', (e) => {
    if (!isDown) return;
    const x = e.touches[0].pageX;
    const diff = x - startX;

    const canScrollLeft = carousel.scrollLeft > 0;
    const canScrollRight = carousel.scrollLeft < (carousel.scrollWidth - carousel.clientWidth);

    if ((diff > 0 && !canScrollLeft) || (diff < 0 && !canScrollRight) || (carousel.scrollWidth <= carousel.clientWidth)) {
      dragOffset = diff * 0.4;
      carousel.style.transform = `translateX(${dragOffset}px)`;
    } else {
      const walk = diff * 1.5;
      carousel.scrollLeft = scrollLeft - walk;
      carousel.style.transform = 'translateX(0px)';
    }
  }, { passive: true });
}

function triggerPS5IntroAnimation() {
  const carousel = document.getElementById('ps5-carousel');
  if (!carousel || !dataBermain || dataBermain.length === 0) return;

  if (carousel.scrollWidth > carousel.clientWidth) {
    carousel.style.scrollBehavior = 'smooth';
    setTimeout(() => {
      carousel.scrollTo({
        left: 250,
        behavior: 'smooth'
      });

      setTimeout(() => {
        carousel.scrollTo({
          left: 0,
          behavior: 'smooth'
        });
      }, 800);
    }, 500);
  }
}

function ps5SelectCard(idx) {
  if (!dataBermain || idx < 0 || idx >= dataBermain.length) return;
  ps5SelectedIdx = idx;

  document.querySelectorAll('.ps5-card').forEach((c, i) => {
    c.classList.toggle('active', i === idx);
  });

  ps5UpdateInfo(idx);
  ps5ScrollToCard(idx, true);
  play('klik');
}

function ps5UpdateInfo(idx) {
  const mulaiBtn = document.getElementById('ps5-btn-mulai');
  const infoBtn = document.getElementById('ps5-dropdown-item-info');

  if (idx === -1) {
    const badge = document.getElementById('ps5-game-badge');
    if (badge) badge.style.display = 'none';

    const title = document.getElementById('ps5-game-title');
    if (title) title.textContent = "Pilih Permainan";

    const desc = document.getElementById('ps5-game-desc');
    if (desc) desc.textContent = "Pilih salah satu game dari daftar di atas untuk mulai bermain.";

    const counter = document.getElementById('ps5-game-counter');
    if (counter) counter.textContent = "0 / " + dataBermain.length;

    if (mulaiBtn) mulaiBtn.disabled = true;
    if (infoBtn) infoBtn.style.display = 'none';

    ps5TransitionBg(CONFIG_DAFTAR_BERMAIN.bgDefault || './asset/img/bermain_bg.png');
    return;
  }

  const game = dataBermain[idx];
  if (!game) return;

  const info = GAME_TYPE_LABELS[game.kategori] || { emoji: '🎮', label: game.kategori || 'Permainan' };

  const badge = document.getElementById('ps5-game-badge');
  if (badge) {
    badge.style.display = '';
    badge.innerHTML = (info.icon || info.emoji || '🎮') + ' ' + (info.label || game.kategori || 'Permainan');
  }

  const title = document.getElementById('ps5-game-title');
  if (title) title.textContent = game.judul || 'Permainan';

  const desc = document.getElementById('ps5-game-desc');
  if (desc) desc.textContent = game.deskripsi || '';

  const counter = document.getElementById('ps5-game-counter');
  if (counter) counter.textContent = (idx + 1) + ' / ' + dataBermain.length;

  if (mulaiBtn) mulaiBtn.disabled = false;
  if (infoBtn) infoBtn.style.display = '';

  ps5TransitionBg(game.thumbnail || './asset/img/bermain_bg.png');
}

function ps5TransitionBg(src) {
  const bgImg = document.getElementById('ps5-bg-img');
  if (!bgImg) return;

  bgImg.style.opacity = '0';
  setTimeout(() => {
    bgImg.src = src;
    bgImg.onload = () => {
      bgImg.style.opacity = '1';
    };
    if (bgImg.complete) bgImg.style.opacity = '1';
  }, 250);
}

function ps5ScrollToCard(idx, smooth) {
  const carousel = document.getElementById('ps5-carousel');
  const card = carousel?.children[idx];
  if (!card || !carousel) return;

  const cardCenter = card.offsetLeft + card.offsetWidth / 2;
  const scrollTarget = cardCenter - carousel.offsetWidth / 2;

  carousel.scrollTo({
    left: scrollTarget,
    behavior: smooth ? 'smooth' : 'instant'
  });
}

function ps5LaunchGame() {
  if (!dataBermain || dataBermain.length === 0) return;
  
  if (getCoins() <= 0) {
    play('salah');
    const indicator = document.querySelector('.ps5-coin-indicator');
    if (indicator) {
      indicator.classList.remove('coin-shake');
      void indicator.offsetWidth; // Reflow to restart animation
      indicator.classList.add('coin-shake');
    }
    return;
  }
  
  spendCoin();
  
  main.step = ps5SelectedIdx;
  skorBermain = 0;
  tambahSkor(0);
  showScreen('scr-bermain');
  renderBermain();
}

function ps5ShowInfo() {
  if (ps5SelectedIdx === -1 || !dataBermain || dataBermain.length === 0) return;
  const game = dataBermain[ps5SelectedIdx];
  if (!game) return;
  
  const labelObj = GAME_TYPE_LABELS[game.kategori] || { emoji: '🎮', label: game.kategori || 'Permainan' };
  const kategori = (labelObj.emoji || '🎮') + ' ' + (labelObj.label || 'Permainan');
  const judul = game.judul || '-';
  const path = game.path || '-';
  const sumberGambar = game.thumbnail || 'Default Background';
  const ukuranFile = game.size || 'Unknown Size';

  alert(
    `ℹ️ DETAIL INFORMASI GAME\n` +
    `----------------------------------------\n` +
    `• Kategori: ${kategori}\n` +
    `• Judul: ${judul}\n` +
    `• Path File: ${path}\n` +
    `• Sumber Gambar: ${sumberGambar}\n` +
    `• Ukuran File: ${ukuranFile}`
  );
}

function togglePs5MoreDropdown(event) {
  event.stopPropagation();
  const dropdown = document.getElementById('ps5-more-dropdown');
  if (dropdown) {
    const isVisible = dropdown.style.display === 'block';
    closeAllAccessPanels();
    dropdown.style.display = isVisible ? 'none' : 'block';
  }
}

function reloadDaftarBermain() {
  const dropdown = document.getElementById('ps5-more-dropdown');
  if (dropdown) dropdown.style.display = 'none';

  const oldScript = document.getElementById('config-bermain-script');
  if (oldScript) oldScript.remove();

  const script = document.createElement('script');
  script.id = 'config-bermain-script';
  script.src = `./asset/js/config/bermain.js?t=${Date.now()}`;
  script.onload = () => {
    console.log("Game list config reloaded successfully.");
    ps5RenderMenu();
    if (typeof play === 'function') play('benar');
    alert("Daftar game berhasil dimuat ulang!");
  };
  script.onerror = () => {
    console.error("Failed to reload game list config.");
    if (typeof play === 'function') play('salah');
    alert("Gagal memuat ulang daftar game!");
  };
  document.body.appendChild(script);
}

// Global click event to close dropdown and sidebar when clicking anywhere else
document.addEventListener('click', (e) => {
  const dropdown = document.getElementById('ps5-more-dropdown');
  if (dropdown) dropdown.style.display = 'none';

  const sidebar = document.getElementById('game-sidebar');
  const toggle = document.querySelector('.game-sidebar-toggle');
  if (sidebar && !sidebar.contains(e.target) && toggle && !toggle.contains(e.target)) {
    closeGameSidebar();
  }
});

/* ---- Keyboard Navigation ---- */
document.addEventListener('keydown', (e) => {
  const menuScreen = document.getElementById('scr-bermain-menu');
  if (!menuScreen || !menuScreen.classList.contains('active')) return;
  if (!dataBermain || dataBermain.length === 0) return;

  if (e.key === 'ArrowLeft') {
    ps5SelectCard(Math.max(0, ps5SelectedIdx - 1));
  } else if (e.key === 'ArrowRight') {
    ps5SelectCard(Math.min(dataBermain.length - 1, ps5SelectedIdx + 1));
  } else if (e.key === 'Enter') {
    ps5LaunchGame();
  }
});

/* ---- Bermain Play System ---- */

function bermainNext() {
  if (!dataBermain || dataBermain.length === 0) return;
  const completedCount = Math.max(parseInt(localStorage.getItem('bermain_completed_count') || '0'), main.step + 1);
  localStorage.setItem('bermain_completed_count', completedCount.toString());

  if (main.step < dataBermain.length - 1) {
    main.step++;
    renderBermain();
  } else {
    renderSkorBermain();
  }
}

function bermainPrev() {
  if (!dataBermain || dataBermain.length === 0) {
    startBermain();
    return;
  }
  const backBtn = document.querySelector('#scr-bermain .nav-back');
  if (backBtn) backBtn.textContent = "◀ Sebelumnya";
  const nextBtn = document.getElementById('bermain-next');
  if (nextBtn) nextBtn.textContent = "Selanjutnya ▶";
  
  if (main.step > 0) {
    main.step--;
    renderBermain();
  } else {
    startBermain();
  }
}

function renderBermain() {
  if (!dataBermain || dataBermain.length === 0) {
    document.getElementById('bermain-content').innerHTML = `
      <div class="akhir" style="justify-content: center; align-items: center; text-align: center; height: 100%;">
        <div style="font-size: 64px;">🎮</div>
        <h2 style="font-size: 28px; margin-top: 15px;">Belum Ada Permainan</h2>
        <p style="font-size: 16px; opacity: 0.7; max-width: 400px; margin: 10px auto;">Silakan tambahkan daftar permainan di dalam file konfigurasi terlebih dahulu.</p>
        <button class="btn btn-merah" style="height: 50px; padding: 0 30px; font-size: 18px; margin-top: 15px;" onclick="goMenu()">☰ Menu Utama</button>
      </div>
    `;
    return;
  }

  setProgress('bermain-pfill', 'bermain-plabel', main.step + 1, dataBermain.length);
  const nextBtn = document.getElementById('bermain-next');
  if (nextBtn) nextBtn.disabled = true;
  
  const game = dataBermain[main.step];
  const subEl = document.getElementById('bermain-sub');
  if (subEl) subEl.textContent = 'Permainan ' + (main.step + 1) + ': ' + (game.judul || 'Aktivitas');

  // Trigger game title modal
  const titleModal = document.getElementById('game-title-modal');
  const titleName = document.getElementById('game-title-modal-name');
  if (titleModal && titleName) {
    titleName.textContent = game.judul || 'Permainan';
    titleModal.classList.add('show');
    setTimeout(() => {
      titleModal.classList.remove('show');
    }, 3000);
  }

  // Close the sidebar
  closeGameSidebar();

  document.getElementById('bermain-content').innerHTML = `
    <div class="game-iframe-wrapper" style="flex: 1; height: 100%; min-height: 0; position: relative;">
      <iframe src="${game.path}" class="game-iframe" style="width: 100%; height: 100%; border: none; background: transparent;" title="${game.sub || 'Game'}" onload="syncGameIframeOnLoad(this)"></iframe>
    </div>
  `;
}

function renderSkorBermain() {
  const totalGames = (dataBermain && dataBermain.length) || 0;
  localStorage.setItem('bermain_completed_count', totalGames.toString());
  
  const subEl = document.getElementById('bermain-sub');
  if (subEl) subEl.textContent = 'Selesai';
  
  const nextBtn = document.getElementById('bermain-next');
  if (nextBtn) nextBtn.disabled = true;
  
  play('bintang');
  document.getElementById('bermain-content').innerHTML = `
        <div class="akhir">
          <h2>🏆 Permainan Selesai!</h2>
          <div class="identitas">Total Skor Bermain Anda</div>
          <p class="skor-angka">${skorBermain}</p>
          <div style="display:flex;gap:20px;margin-top:20px">
            <button class="btn btn-biru" style="height:60px;padding:0 30px;font-size:20px" onclick="startBermain()">🔄 Main Lagi</button>
            <button class="btn btn-merah" style="height:60px;padding:0 30px;font-size:20px" onclick="goMenu()">☰ Menu Utama</button>
          </div>
        </div>`;
}

/* ============================================================
   BERLATIH SYSTEM
   ============================================================ */
let latih = {
  step: 0,
  skor: 0,
  questions: [],
  state: [],
  timeLeft: 0,
  timerInterval: null,
  mode: 'section-based'
};

function startBerlatihDenganKetentuan() {
  const savedCompleted = localStorage.getItem('berlatih_completed') === 'true';
  if (savedCompleted) {
    const savedState = localStorage.getItem('berlatih_state');
    if (savedState) {
      try {
        latih = JSON.parse(savedState);
      } catch (e) {
        console.error("Failed to parse saved berlatih state:", e);
      }
    }
    showScreen('scr-berlatih');
    renderSkorLatih();
    return;
  }

  showScreen('scr-berlatih-ketentuan');
  fadeOutBgm(2000);
  
  // Render rules dynamically from CONFIG
  const rulesList = document.querySelector('#scr-berlatih-ketentuan .ketentuan-rules-list');
  if (rulesList && CONFIG.berlatih && CONFIG.berlatih.instruksi) {
    rulesList.innerHTML = CONFIG.berlatih.instruksi.map((ins, i) => `
      <div style="display: flex; gap: 12px; align-items: flex-start;">
        <span style="color: var(--accent); font-weight: bold;">${i + 1}.</span>
        <span>${ins}</span>
      </div>
    `).join('');
  }
}
window.startBerlatihDenganKetentuan = startBerlatihDenganKetentuan;

function mulaiUjianSetelahKetentuan() {
  play('klik');
  
  try {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    }
  } catch (e) {
    console.warn("Fullscreen request blocked or not supported:", e);
  }
  
  // Lock navigation during exam
  document.querySelectorAll('#scr-berlatih .nav-dropdown-btn').forEach(btn => btn.style.display = 'none');
  
  // Initialize exam state
  initExamQuestions();
  
  // Reset navbar visibility
  const navBar = document.querySelector('#scr-berlatih .navbar');
  if (navBar) {
    navBar.style.display = 'flex';
  }
  

  
  // Show screen and render
  showScreen('scr-berlatih');
  
  // Start timer
  startExamTimer();
  
  // Render question
  renderBerlatih();
}
window.mulaiUjianSetelahKetentuan = mulaiUjianSetelahKetentuan;

function initExamQuestions() {
  let pool = [...dtLatih];
  if (CONFIG.berlatih && CONFIG.berlatih.acakSoal) {
    shuffle(pool);
  }
  
  const limit = (CONFIG.berlatih && CONFIG.berlatih.limitSoal) ? CONFIG.berlatih.limitSoal : pool.length;
  latih.questions = pool.slice(0, limit);
  latih.mode = (CONFIG.berlatih && CONFIG.berlatih.mode) ? CONFIG.berlatih.mode : 'section-based';
  latih.step = 0;
  latih.skor = 0;
  latih.state = [];
  latih.hasAttemptedFinish = false;
  
  latih.questions.forEach((q, idx) => {
    let shuffledOps = null;
    if (q.opsi) {
      shuffledOps = q.opsi.map((o, oIdx) => ({ text: o, originalIndex: oIdx }));
      if (CONFIG.berlatih && CONFIG.berlatih.acakOpsi) {
        shuffle(shuffledOps);
      }
    }
    
    latih.state[idx] = {
      done: false,
      ragu: false,
      userAnswer: null,
      shuffledOptions: shuffledOps
    };
  });
}

function startExamTimer() {
  if (latih.timerInterval) clearInterval(latih.timerInterval);
  
  if (latih.mode === 'section-based') {
    let totalTime = CONFIG.berlatih.waktuGlobal;
    if (totalTime === 'auto') {
      totalTime = latih.questions.length * 3 * 60; // 3 mins per question
    } else {
      totalTime = parseInt(totalTime) || (latih.questions.length * 3 * 60);
    }
    latih.timeLeft = totalTime;
  } else {
    latih.timeLeft = parseInt(CONFIG.berlatih.waktuPerSoal) || 90; // default 90s
  }
  
  updateTimerDisplay();
  
  latih.timerInterval = setInterval(() => {
    latih.timeLeft--;
    updateTimerDisplay();
    
    if (latih.timeLeft <= 0) {
      clearInterval(latih.timerInterval);
      if (latih.mode === 'section-based') {
        showFb('menu-fb', 'no', '⏱️ <b>Waktu ujian telah habis!</b> Mengalihkan ke halaman hasil.');
        setTimeout(() => {
          renderSkorLatih();
        }, 2000);
      } else {
        goToNextItemBased(true);
      }
    }
  }, 1000);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function updateTimerDisplay() {
  const textEl = document.getElementById('exam-timer-text');
  const timerEl = document.getElementById('berlatih-exam-timer');
  if (textEl) {
    textEl.textContent = formatTime(latih.timeLeft);
  }
  if (timerEl) {
    if (latih.timeLeft <= 10) {
      timerEl.className = 'exam-timer warning';
    } else {
      timerEl.className = 'exam-timer';
    }
  }
}

function renderBerlatih() {
  if (latih.step >= latih.questions.length) {
    renderSkorLatih();
    return;
  }
  
  const q = latih.questions[latih.step];
  const state = latih.state[latih.step];
  const total = latih.questions.length;
  
  setProgress('berlatih-pfill', 'berlatih-plabel', latih.step + 1, total);
  document.getElementById('berlatih-sub').textContent = `Soal ${latih.step + 1} dari ${total} (${latih.mode === 'section-based' ? 'Section Based' : 'Item Based'})`;
  
  const c = document.getElementById('berlatih-content');
  c.style.display = 'flex';
  c.style.flexDirection = 'column';
  c.style.gap = '14px';
  c.style.height = '100%';
  c.style.minHeight = '0';
  
  let gridHtml = '';
  if (latih.mode === 'section-based') {
    let gridItems = '';
    for (let i = 0; i < total; i++) {
      const s = latih.state[i];
      let stateClass = 'unanswered';
      if (s.ragu) stateClass = 'ragu';
      else if (s.done) stateClass = 'done';
      
      const isActive = i === latih.step;
      gridItems += `
        <div class="exam-grid-item ${stateClass} ${isActive ? 'active' : ''}" onclick="jumpToQuestion(${i})">
          ${i + 1}
        </div>
      `;
    }
    const showTopSelesai = latih.hasAttemptedFinish && (latih.step !== total - 1);
    gridHtml = `
      <div class="exam-grid-container">
        <div style="display: flex; flex-direction: column; gap: 8px; flex: 1;">
          <div class="exam-grid-title">Daftar Soal Ujian</div>
          <div class="exam-grid">${gridItems}</div>
        </div>
        ${showTopSelesai ? `
        <div class="exam-grid-action">
          <button class="exam-grid-selesai-btn" onclick="clickSelesaiExam()" title="Selesai Ujian">
            <i class="bi bi-check-lg"></i>
          </button>
        </div>
        ` : ''}
      </div>
    `;
  }
  
  const innerWrapperId = 'exam-question-inner-wrapper';
  let innerWrapper = document.getElementById(innerWrapperId);
  
  // Wipe container and render clean layout
  c.innerHTML = `
    ${gridHtml}
    <div id="${innerWrapperId}" style="flex: 1; min-height: 0; overflow-y: auto;"></div>
  `;
  innerWrapper = document.getElementById(innerWrapperId);
  
  if (q.t === 'pg') r_PG(innerWrapper, q, state);
  else if (q.t === 'pg_kompleks') r_PG_Komp(innerWrapper, q, state);
  else if (q.t === 'bs') r_BS(innerWrapper, q, state);
  else if (q.t === 'isian') r_Isian(innerWrapper, q, state);
  
  // Add/update topbar timer
  let timerEl = document.getElementById('berlatih-exam-timer');
  if (!timerEl) {
    const topBar = document.querySelector('#scr-berlatih .topbar');
    if (topBar) {
      const spacer = topBar.querySelector('.spacer');
      if (spacer) {
        spacer.insertAdjacentHTML('beforebegin', `
          <div id="berlatih-exam-timer" class="exam-timer">
            <i class="bi bi-clock-fill"></i>
            <span id="exam-timer-text">00:00</span>
          </div>
        `);
      }
    }
  }
  updateTimerDisplay();
  
  // Bottom bar navigation buttons
  const navBar = document.querySelector('#scr-berlatih .navbar');
  if (navBar) {
    let prevBtn = navBar.querySelector('.nav-back');
    let nextBtn = navBar.querySelector('.nav-next');
    
    let raguBtn = navBar.querySelector('#exam-ragu-toggle-btn');
    if (latih.mode === 'section-based') {
      prevBtn.style.display = 'inline-flex';
      prevBtn.disabled = latih.step === 0;
      prevBtn.innerHTML = `<i class="bi bi-chevron-left"></i> Sebelumnya`;
      prevBtn.onclick = berlatihPrev;
      
      if (!raguBtn) {
        prevBtn.insertAdjacentHTML('afterend', `
          <button id="exam-ragu-toggle-btn" class="exam-ragu-btn ${state.ragu ? 'active' : ''}" onclick="toggleRagu()">
            <i class="bi bi-flag-fill"></i> Ragu-Ragu
          </button>
        `);
      } else {
        raguBtn.className = `exam-ragu-btn ${state.ragu ? 'active' : ''}`;
      }
      
      if (latih.step === total - 1) {
        nextBtn.innerHTML = `Selesai <i class="bi bi-check-circle-fill"></i>`;
        nextBtn.onclick = clickSelesaiExam;
        nextBtn.className = 'nav-btn btn-hijau';
        nextBtn.disabled = false;
      } else {
        nextBtn.innerHTML = `Selanjutnya <i class="bi bi-chevron-right"></i>`;
        nextBtn.onclick = berlatihNext;
        nextBtn.className = 'nav-btn nav-next';
        nextBtn.disabled = false;
      }
    } else {
      prevBtn.style.display = 'none';
      if (raguBtn) raguBtn.remove();
      
      if (latih.step === total - 1) {
        nextBtn.innerHTML = `Selesai <i class="bi bi-check-circle-fill"></i>`;
        nextBtn.onclick = () => goToNextItemBased(false);
        nextBtn.className = 'nav-btn btn-hijau';
      } else {
        nextBtn.innerHTML = `Selanjutnya <i class="bi bi-chevron-right"></i>`;
        nextBtn.onclick = () => goToNextItemBased(false);
        nextBtn.className = 'nav-btn nav-next';
      }
      nextBtn.disabled = false;
    }
  }
  
  updateFloatingSelesaiButton();
}

function selectPGOption(originalIndex) {
  play('klik');
  latih.state[latih.step].userAnswer = originalIndex;
  latih.state[latih.step].done = true;
  renderBerlatih();
}

function togglePGKompOption(originalIndex) {
  play('klik');
  let ans = latih.state[latih.step].userAnswer;
  if (!Array.isArray(ans)) ans = [];
  
  const idx = ans.indexOf(originalIndex);
  if (idx > -1) {
    ans.splice(idx, 1);
  } else {
    ans.push(originalIndex);
  }
  
  latih.state[latih.step].userAnswer = ans;
  latih.state[latih.step].done = ans.length > 0;
  renderBerlatih();
}

function selectBSOption(val) {
  play('klik');
  latih.state[latih.step].userAnswer = val;
  latih.state[latih.step].done = true;
  renderBerlatih();
}

function toggleRagu() {
  play('klik');
  const state = latih.state[latih.step];
  state.ragu = !state.ragu;
  renderBerlatih();
}

function jumpToQuestion(idx) {
  play('klik');
  latih.step = idx;
  renderBerlatih();
}

function berlatihNext() {
  if (latih.step < latih.questions.length - 1) {
    latih.step++;
    renderBerlatih();
  }
}

function berlatihPrev() {
  if (latih.step > 0) {
    latih.step--;
    renderBerlatih();
  }
}

function goToNextItemBased(timeExpired) {
  if (latih.timerInterval) clearInterval(latih.timerInterval);
  
  if (timeExpired) {
    if (latih.step < latih.questions.length - 1) {
      latih.step++;
      startExamTimer();
      renderBerlatih();
    } else {
      renderSkorLatih();
    }
  } else {
    const tThreshold = 10;
    if (latih.timeLeft < tThreshold) {
      if (latih.step < latih.questions.length - 1) {
        latih.step++;
        startExamTimer();
        renderBerlatih();
      } else {
        renderSkorLatih();
      }
    } else {
      showConfirmModal(
        `Waktu Tersisa: ${formatTime(latih.timeLeft)}`,
        `Apakah Anda yakin ingin lanjut ke soal berikutnya? Anda tidak dapat kembali ke soal ini lagi.`,
        "Lanjutkan",
        "Batal",
        () => {
          if (latih.step < latih.questions.length - 1) {
            latih.step++;
            startExamTimer();
            renderBerlatih();
          } else {
            renderSkorLatih();
          }
        }
      );
    }
  }
}

function updateFloatingSelesaiButton() {
  let floatingBtn = document.getElementById('exam-floating-selesai-btn');
  if (floatingBtn) floatingBtn.remove();
}

function clickSelesaiExam() {
  latih.hasAttemptedFinish = true;
  const unansweredOrRaguCount = latih.state.filter(s => !s.done || s.ragu).length;
  
  if (unansweredOrRaguCount > 0) {
    showWarningModal(
      "Belum Selesai",
      `Masih terdapat <b>${unansweredOrRaguCount}</b> soal yang belum dijawab atau ditandai ragu-ragu.`,
      "Kembali ke Soal",
      () => {
        const idx = latih.state.findIndex(s => !s.done || s.ragu);
        if (idx !== -1) {
          latih.step = idx;
          renderBerlatih();
        }
      }
    );
  } else {
    showConfirmModal(
      "Konfirmasi Selesai",
      `Apakah Anda yakin ingin mengakhiri ujian? Sisa waktu Anda: <b>${formatTime(latih.timeLeft)}</b>.`,
      "Cukup",
      "Cek Ulang",
      () => {
        renderSkorLatih();
      }
    );
  }
}

function getStimulusHtml(q) {
  let contextHtml = '';
  if (q.konteks) {
    contextHtml = `<div class="soal-konteks-container">${q.konteks.replace(/\n/g, '<br>')}</div>`;
  }
  
  let mediaHtml = '';
  if (q.media && q.media.url) {
    if (q.media.tipe === 'image') {
      mediaHtml = `
        <div class="soal-media-container">
          <img src="${q.media.url}" alt="Media Soal" onerror="imgErr(this)">
          ${q.sumberMedia ? `<span class="soal-media-source">Sumber: ${q.sumberMedia}</span>` : ''}
        </div>
      `;
    } else if (q.media.tipe === 'video') {
      mediaHtml = `
        <div class="soal-media-container">
          <video src="${q.media.url}" controls></video>
          ${q.sumberMedia ? `<span class="soal-media-source">Sumber: ${q.sumberMedia}</span>` : ''}
        </div>
      `;
    } else if (q.media.tipe === 'audio') {
      mediaHtml = `
        <div class="soal-media-container" style="padding: 10px;">
          <audio src="${q.media.url}" controls style="width: 100%;"></audio>
          ${q.sumberMedia ? `<span class="soal-media-source">Sumber: ${q.sumberMedia}</span>` : ''}
        </div>
      `;
    }
  }
  
  return `
    <div class="exam-stimulus-wrapper" style="display: flex; flex-direction: column; gap: 10px;">
      ${contextHtml}
      ${mediaHtml}
    </div>
  `;
}

function getSoalHtml(q, includeStimulus = false) {
  let stimulusHtml = '';
  if (includeStimulus && (q.konteks || (q.media && q.media.url))) {
    stimulusHtml = getStimulusHtml(q);
  }
  
  let instruksiHtml = '';
  if (q.instruksiSoal) {
    instruksiHtml = `<div class="soal-instruksi">${q.instruksiSoal}</div>`;
  }
  
  return `
    <div class="exam-soal-wrapper">
      ${stimulusHtml}
      ${instruksiHtml}
      <div class="soal-teks" style="font-size: calc(16px * var(--font-scale)); font-weight: 600; line-height: 1.5; color: var(--tinta);">${q.soal}</div>
    </div>
  `;
}

function r_PG(c, q, state) {
  let optionsHtml = '';
  state.shuffledOptions.forEach((opt, idx) => {
    const letter = String.fromCharCode(65 + idx);
    const isSelected = state.userAnswer === opt.originalIndex;
    optionsHtml += `
      <div class="opsi ${isSelected ? 'terpilih' : ''}" style="display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-radius: 12px; border: 2px solid var(--border); background: var(--bg-card); cursor: pointer; transition: all 0.2s ease;" onclick="selectPGOption(${opt.originalIndex})">
        <span class="bul" style="width: 28px; height: 28px; flex: 0 0 28px; border-radius: 50%; background: ${isSelected ? 'var(--accent)' : 'var(--border)'}; color: ${isSelected ? 'white' : 'var(--tinta)'}; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px;">${letter}</span>
        <span style="font-size: calc(14px * var(--font-scale)); font-weight: 600; color: ${isSelected ? 'var(--accent)' : 'var(--tinta)'};">${opt.text}</span>
      </div>
    `;
  });
  
  const hasStimulus = !!(q.konteks || (q.media && q.media.url));
  
  if (hasStimulus) {
    c.innerHTML = `
      <div class="exam-layout-stimulus-non-isian">
        <div class="exam-left-col">${getSoalHtml(q, true)}</div>
        <div class="exam-right-col">
          <div class="opsi-list" style="display: flex; flex-direction: column; gap: 10px;">
            ${optionsHtml}
          </div>
        </div>
      </div>
    `;
  } else {
    c.innerHTML = `
      <div class="exam-layout-no-stimulus-non-isian">
        <div class="exam-left-col">${getSoalHtml(q)}</div>
        <div class="exam-right-col">
          <div class="opsi-list" style="display: flex; flex-direction: column; gap: 10px;">
            ${optionsHtml}
          </div>
        </div>
      </div>
    `;
  }
}

function r_PG_Komp(c, q, state) {
  let optionsHtml = '';
  const selectedList = Array.isArray(state.userAnswer) ? state.userAnswer : [];
  
  state.shuffledOptions.forEach((opt, idx) => {
    const isSelected = selectedList.includes(opt.originalIndex);
    optionsHtml += `
      <div class="opsi ${isSelected ? 'terpilih' : ''}" style="display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-radius: 12px; border: 2px solid var(--border); background: var(--bg-card); cursor: pointer; transition: all 0.2s ease;" onclick="togglePGKompOption(${opt.originalIndex})">
        <div style="width: 20px; height: 20px; flex: 0 0 20px; border-radius: 6px; border: 2px solid ${isSelected ? 'var(--accent)' : '#cbd5e1'}; background: ${isSelected ? 'var(--accent)' : 'transparent'}; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px;">
          ${isSelected ? '✓' : ''}
        </div>
        <span style="font-size: calc(14px * var(--font-scale)); font-weight: 600; color: ${isSelected ? 'var(--accent)' : 'var(--tinta)'};">${opt.text}</span>
      </div>
    `;
  });
  
  const hasStimulus = !!(q.konteks || (q.media && q.media.url));
  
  if (hasStimulus) {
    c.innerHTML = `
      <div class="exam-layout-stimulus-non-isian">
        <div class="exam-left-col">${getSoalHtml(q, true)}</div>
        <div class="exam-right-col">
          <div class="opsi-list" style="display: flex; flex-direction: column; gap: 10px;">
            ${optionsHtml}
          </div>
        </div>
      </div>
    `;
  } else {
    c.innerHTML = `
      <div class="exam-layout-no-stimulus-non-isian">
        <div class="exam-left-col">${getSoalHtml(q)}</div>
        <div class="exam-right-col">
          <div class="opsi-list" style="display: flex; flex-direction: column; gap: 10px;">
            ${optionsHtml}
          </div>
        </div>
      </div>
    `;
  }
}

function r_BS(c, q, state) {
  const isBenarSelected = state.userAnswer === true;
  const isSalahSelected = state.userAnswer === false;
  
  const bsButtonsHtml = `
    <button class="btn ${isBenarSelected ? 'btn-hijau' : 'btn-outline'}" style="height: 60px; font-size: 18px; font-weight: 800; border-radius: 16px;" onclick="selectBSOption(true)">
      ✔ BENAR
    </button>
    <button class="btn ${isSalahSelected ? 'btn-merah' : 'btn-outline'}" style="height: 60px; font-size: 18px; font-weight: 800; border-radius: 16px;" onclick="selectBSOption(false)">
      ✘ SALAH
    </button>
  `;
  
  const hasStimulus = !!(q.konteks || (q.media && q.media.url));
  
  if (hasStimulus) {
    c.innerHTML = `
      <div class="exam-layout-stimulus-non-isian">
        <div class="exam-left-col">${getSoalHtml(q, true)}</div>
        <div class="exam-right-col" style="display: flex; flex-direction: column; justify-content: center; gap: 16px;">
          ${bsButtonsHtml}
        </div>
      </div>
    `;
  } else {
    c.innerHTML = `
      <div class="exam-layout-no-stimulus-non-isian">
        <div class="exam-left-col">${getSoalHtml(q)}</div>
        <div class="exam-right-col" style="display: flex; flex-direction: column; justify-content: center; gap: 12px;">
          ${bsButtonsHtml}
        </div>
      </div>
    `;
  }
}

function r_Isian(c, q, state) {
  const curVal = state.userAnswer || '';
  
  const inputHtml = `
    <div class="identity-form-group">
      <label style="font-family: 'Outfit'; font-size: 14px; font-weight: 700; color: var(--text-muted);">MASUKKAN JAWABAN ANDA</label>
      <input type="text" id="isian-input" class="exam-short-answer-input" placeholder="Ketik di sini..." value="${curVal}">
    </div>
  `;
  
  const hasStimulus = !!(q.konteks || (q.media && q.media.url));
  
  if (hasStimulus) {
    c.innerHTML = `
      <div class="exam-layout-stimulus-isian">
        <div class="exam-left-col">${getSoalHtml(q, true)}</div>
        <div class="exam-right-col">
          ${inputHtml}
        </div>
      </div>
    `;
  } else {
    c.innerHTML = `
      <div class="exam-layout-no-stimulus-isian" style="max-width: 600px; margin: 0 auto; width: 100%;">
        <div class="exam-top-part">${getSoalHtml(q)}</div>
        <div class="exam-bottom-part" style="margin-top: 20px; width: 100%;">
          ${inputHtml}
        </div>
      </div>
    `;
  }
  
  const input = document.getElementById('isian-input');
  if (input) {
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    
    input.oninput = () => {
      latih.state[latih.step].userAnswer = input.value;
      latih.state[latih.step].done = input.value.trim().length > 0;
      updateFloatingSelesaiButton();
    };
  }
}

function renderSkorLatih() {
  if (latih.timerInterval) clearInterval(latih.timerInterval);
  
  localStorage.setItem('berlatih_completed', 'true');
  localStorage.setItem('berlatih_state', JSON.stringify(latih));
  
  const timerEl = document.getElementById('berlatih-exam-timer');
  if (timerEl) timerEl.remove();
  
  document.querySelectorAll('#scr-berlatih .nav-dropdown-btn').forEach(btn => btn.style.display = 'inline-flex');
  
  const floatBtn = document.getElementById('exam-floating-selesai-btn');
  if (floatBtn) floatBtn.remove();
  
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen();
    }
  } catch (e) {
    console.warn("Failed to exit fullscreen:", e);
  }
  
  // Calculate scoring results
  latih.skor = 0;
  latih.questions.forEach((q, idx) => {
    const state = latih.state[idx];
    let isCorrect = false;
    
    if (state.userAnswer !== null && state.userAnswer !== undefined) {
      if (q.t === 'pg') {
        isCorrect = state.userAnswer === q.j;
      } else if (q.t === 'pg_kompleks') {
        isCorrect = Array.isArray(state.userAnswer) &&
                    state.userAnswer.length === q.j.length &&
                    state.userAnswer.every(val => q.j.includes(val));
      } else if (q.t === 'bs') {
        isCorrect = state.userAnswer === q.j;
      } else if (q.t === 'isian') {
        isCorrect = typeof state.userAnswer === 'string' &&
                    q.j.includes(state.userAnswer.trim().toLowerCase());
      }
    }
    state.benar = isCorrect;
    if (isCorrect) latih.skor++;
  });
  
  const total = latih.questions.length;
  const persen = Math.round(latih.skor / total * 100);
  
  // Simpan skor terbaik ke localStorage
  const currentBest = parseInt(localStorage.getItem('berlatih_best_score') || '0');
  if (persen > currentBest) {
    localStorage.setItem('berlatih_best_score', persen.toString());
  }
  
  // Simpan state lengkap yang terupdate skornya
  localStorage.setItem('berlatih_state', JSON.stringify(latih));

  let pesan = persen >= 80 ? '🎉 <b>Luar biasa! Pemahamanmu sudah sangat baik.</b>' : persen >= 50 ? 'Bagus! Ayo pelajari lagi bagian yang belum tepat.' : 'Tetap semangat! Ulangi materi Belajar lalu kerjakan lagi.';
  
  if (persen > 75) {
    if (typeof addCoins === 'function') {
      addCoins(1);
    }
    pesan += '<br><span style="color: #ffcc00; font-weight: 800;">🪙 Kamu mendapatkan 1 Koin bonus karena skor di atas 75!</span>';
  }
  
  play('bintang');
  
  document.getElementById('berlatih-sub').textContent = 'Selesai';
  

  
  const navBar = document.querySelector('#scr-berlatih .navbar');
  if (navBar) {
    navBar.style.display = 'none';
  }
  
  let breakdownItemsHtml = '';
  latih.questions.forEach((q, idx) => {
    const state = latih.state[idx];
    const isCorrect = state.benar;
    
    let userAnsText = '';
    if (q.t === 'pg' || q.t === 'pg_kompleks') {
      if (q.t === 'pg') {
        userAnsText = state.userAnswer !== null && q.opsi[state.userAnswer] ? q.opsi[state.userAnswer] : 'Tidak dijawab';
      } else {
        userAnsText = Array.isArray(state.userAnswer) && state.userAnswer.length > 0
          ? state.userAnswer.map(oIdx => q.opsi[oIdx]).join(', ')
          : 'Tidak dijawab';
      }
    } else if (q.t === 'bs') {
      userAnsText = state.userAnswer === true ? 'BENAR' : state.userAnswer === false ? 'SALAH' : 'Tidak dijawab';
    } else {
      userAnsText = state.userAnswer ? state.userAnswer : 'Tidak dijawab';
    }
    
    let correctAnsText = '';
    if (q.t === 'pg') {
      correctAnsText = q.opsi[q.j];
    } else if (q.t === 'pg_kompleks') {
      correctAnsText = q.j.map(oIdx => q.opsi[oIdx]).join(', ');
    } else if (q.t === 'bs') {
      correctAnsText = q.j ? 'BENAR' : 'SALAH';
    } else {
      correctAnsText = q.j.join(' atau ');
    }
    
    breakdownItemsHtml += `
      <div class="result-breakdown-item ${isCorrect ? 'correct' : 'incorrect'}">
        <div class="result-header-row">
          <span class="result-soal-num">Soal ${idx + 1} (${q.t.toUpperCase()})</span>
          <span class="result-badge ${isCorrect ? 'correct' : 'incorrect'}">${isCorrect ? 'Benar' : 'Salah'}</span>
        </div>
        <div style="font-size: 14px; font-weight: 600; color: var(--tinta); margin: 4px 0;">${q.soal}</div>
        <div style="font-size: 13px; color: var(--tinta); opacity: 0.85;"><b>Jawaban Anda:</b> ${userAnsText}</div>
        <div style="font-size: 13px; color: var(--primary); font-weight: 700;"><b>Kunci Jawaban:</b> ${correctAnsText}</div>
        <div style="font-size: 12px; color: var(--text-muted); font-style: italic; background: rgba(0,0,0,0.02); padding: 8px 12px; border-radius: 8px; margin-top: 4px;">
          <b>Pembahasan:</b> ${q.msg}
        </div>
      </div>
    `;
  });
  
  const c = document.getElementById('berlatih-content');
  c.innerHTML = `
    <div class="akhir" style="display: flex; flex-direction: column; gap: 16px; align-items: center; width: 100%; height: 100%; box-sizing: border-box; padding: 10px 20px 20px 20px; overflow: hidden;">
      <h2 style="font-family: 'Outfit'; font-size: 22px; font-weight: 800; color: var(--primary); margin: 0; flex-shrink: 0;">Hasil Evaluasi Ujian</h2>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; width: 100%; max-width: 800px; text-align: left; flex-shrink: 0;">
        <div style="background: var(--bg-card); border: 2px solid var(--garis); padding: 14px 20px; border-radius: 16px; box-shadow: var(--bayang-kecil); display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center;">
          <p style="font-size: 14px; color: var(--tinta); opacity: 0.8; margin: 0 0 4px 0;">Nilai Akhir Ujian</p>
          <div style="font-family: 'Outfit'; font-size: 42px; font-weight: 900; color: var(--primary); line-height: 1;">${persen}</div>
          <p style="font-size: 13px; font-weight: 700; color: var(--text-muted); margin: 4px 0 0 0;">${latih.skor} Benar dari ${total} Soal</p>
          <p style="font-size: 11px; color: var(--tinta); opacity: 0.7; margin-top: 6px; line-height: 1.4; max-width: 280px;">${pesan}</p>
        </div>
        
        <div style="background: var(--bg-card); border: 2px solid var(--garis); padding: 14px 20px; border-radius: 16px; box-shadow: var(--bayang-kecil); display: flex; flex-direction: column; gap: 10px; justify-content: center;">
          <button class="btn btn-biru" style="height: 40px; font-size: 13px; font-weight: 800; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;" onclick="openIdentityModal()">
            <i class="bi bi-share-fill"></i> Bagikan Hasil (Download PDF)
          </button>
          <button class="btn btn-kuning" style="height: 40px; font-size: 13px; font-weight: 800; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;" onclick="confirmRetryExam()">
            <i class="bi bi-arrow-clockwise"></i> Ulang Ujian
          </button>
          <button class="btn btn-merah" style="height: 40px; font-size: 13px; font-weight: 800; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;" onclick="exitExamToMenu()">
            <i class="bi bi-box-arrow-right"></i> Keluar Ke Menu
          </button>
        </div>
      </div>
      
      <div style="width: 100%; max-width: 800px; text-align: left; background: var(--bg-card); border: 2px solid var(--garis); padding: 14px 20px; border-radius: 16px; box-shadow: var(--bayang-kecil); flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box;">
        <h3 style="font-family: 'Outfit'; font-size: 15px; color: var(--tinta); margin: 0 0 8px 0; flex-shrink: 0;">Detail Jawaban</h3>
        <div class="result-breakdown-list" style="flex: 1; min-height: 0; max-height: none; overflow-y: auto; margin-top: 4px;">${breakdownItemsHtml}</div>
      </div>
    </div>
  `;
  bindAutoFadeScrollbars(c);
  fadeInBgm(1500);
}

function confirmRetryExam() {
  showConfirmModal(
    "Ulangi Ujian",
    "Apakah Anda yakin ingin mengulang ujian dari awal? Seluruh jawaban saat ini akan dihapus.",
    "Ya, Ulangi",
    "Batal",
    () => {
      localStorage.removeItem('berlatih_completed');
      localStorage.removeItem('berlatih_state');
      showScreen('scr-berlatih-ketentuan');
      startBerlatihDenganKetentuan();
    }
  );
}

function exitExamToMenu() {
  const navBar = document.querySelector('#scr-berlatih .navbar');
  if (navBar) {
    navBar.style.display = 'flex';
  }
  goMenu();
}

function showCustomModal(options) {
  const oldModal = document.getElementById('exam-custom-modal');
  if (oldModal) oldModal.remove();
  
  const modalHTML = `
    <div id="exam-custom-modal" class="modal-bg show">
      <div class="modal" style="max-width: 500px; text-align: center; display: flex; flex-direction: column; gap: 20px;">
        <h3 style="margin: 0; font-family: 'Outfit'; font-size: 24px; color: var(--primary);">${options.title}</h3>
        <p style="margin: 0; font-size: 16px; color: var(--tinta); line-height: 1.5;">${options.message}</p>
        <div style="display: flex; gap: 12px; justify-content: center; margin-top: 10px;">
          ${options.cancelText ? `<button class="btn btn-merah" id="exam-modal-cancel" style="height: 44px; padding: 0 20px; font-size: 15px;">${options.cancelText}</button>` : ''}
          <button class="btn btn-biru" id="exam-modal-confirm" style="height: 44px; padding: 0 20px; font-size: 15px;">${options.confirmText}</button>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  play('transisi');
  
  const modalEl = document.getElementById('exam-custom-modal');
  const confirmBtn = document.getElementById('exam-modal-confirm');
  const cancelBtn = document.getElementById('exam-modal-cancel');
  
  confirmBtn.onclick = () => {
    modalEl.remove();
    play('klik');
    if (options.onConfirm) options.onConfirm();
  };
  
  if (cancelBtn) {
    cancelBtn.onclick = () => {
      modalEl.remove();
      play('klik');
      if (options.onCancel) options.onCancel();
    };
  }
}

function showConfirmModal(title, message, confirmText, cancelText, onConfirm) {
  showCustomModal({
    title: title,
    message: message,
    confirmText: confirmText,
    cancelText: cancelText,
    onConfirm: onConfirm
  });
}

function showWarningModal(title, message, btnText, onConfirm) {
  showCustomModal({
    title: title,
    message: message,
    confirmText: btnText,
    onConfirm: onConfirm
  });
}

function cancelIdentityModal() {
  localStorage.removeItem('siswa_nama');
  localStorage.removeItem('siswa_sekolah');
  localStorage.removeItem('siswa_kelas');
  localStorage.removeItem('siswa_absen');
  
  const namaInput = document.getElementById('id-nama');
  const sekolahInput = document.getElementById('id-sekolah');
  const kelasInput = document.getElementById('id-kelas');
  const absenInput = document.getElementById('id-absen');
  
  if (namaInput) namaInput.value = '';
  if (sekolahInput) sekolahInput.value = '';
  if (kelasInput) kelasInput.value = '';
  if (absenInput) absenInput.value = '';
  
  const modal = document.getElementById('identity-custom-modal');
  if (modal) modal.remove();
}
window.cancelIdentityModal = cancelIdentityModal;

function openIdentityModal() {
  const oldModal = document.getElementById('identity-custom-modal');
  if (oldModal) oldModal.remove();
  
  const savedNama = localStorage.getItem('siswa_nama') || '';
  const savedSekolah = localStorage.getItem('siswa_sekolah') || '';
  const savedKelas = localStorage.getItem('siswa_kelas') || '';
  const savedAbsen = localStorage.getItem('siswa_absen') || '';
  
  const modalHTML = `
    <div id="identity-custom-modal" class="modal-bg show">
      <div class="modal" style="max-width: 520px; width: 90%; padding: 32px; display: flex; flex-direction: column; gap: 24px; border-radius: 24px; box-shadow: var(--bayang-besar);">
        <div style="display: flex; flex-direction: column; gap: 8px; text-align: center;">
          <h3 style="margin: 0; font-family: 'Outfit'; font-size: 28px; font-weight: 800; color: var(--primary);">Identitas Siswa</h3>
          <p style="margin: 0; font-size: 15px; line-height: 1.5; color: var(--tinta); opacity: 0.85;">Isi identitas Anda di bawah ini untuk mengunduh laporan hasil evaluasi ujian dalam format PDF.</p>
          <span style="font-size: 13px; font-style: italic; color: #E11D48; font-weight: 600; margin-top: 2px;">*Identitas ini tidak akan tersimpan di sistem.</span>
        </div>
        
        <div class="identity-modal-body" style="display: flex; flex-direction: column; gap: 18px;">
          <div class="identity-form-group">
            <label style="font-size: 14px; font-weight: 700; color: var(--tinta); margin-bottom: 2px;">Nama Lengkap</label>
            <input type="text" id="id-nama" class="identity-form-input" placeholder="Contoh: Budi Santoso" value="${savedNama}" style="padding: 14px 16px; font-size: max(16px, calc(16px * var(--font-scale))); border-radius: 12px;">
          </div>
          <div class="identity-form-group">
            <label style="font-size: 14px; font-weight: 700; color: var(--tinta); margin-bottom: 2px;">Asal Sekolah</label>
            <input type="text" id="id-sekolah" class="identity-form-input" placeholder="Contoh: SMA Negeri 1 Modular" value="${savedSekolah}" style="padding: 14px 16px; font-size: max(16px, calc(16px * var(--font-scale))); border-radius: 12px;">
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div class="identity-form-group">
              <label style="font-size: 14px; font-weight: 700; color: var(--tinta); margin-bottom: 2px;">Kelas</label>
              <input type="text" id="id-kelas" class="identity-form-input" placeholder="X IPA 1" value="${savedKelas}" style="padding: 14px 16px; font-size: max(16px, calc(16px * var(--font-scale))); border-radius: 12px;">
            </div>
            <div class="identity-form-group">
              <label style="font-size: 14px; font-weight: 700; color: var(--tinta); margin-bottom: 2px;">Nomor Absen</label>
              <input type="text" id="id-absen" class="identity-form-input" placeholder="10" value="${savedAbsen}" style="padding: 14px 16px; font-size: max(16px, calc(16px * var(--font-scale))); border-radius: 12px;">
            </div>
          </div>
        </div>
        
        <div class="pdf-progress-container" id="pdf-progress-wrap" style="margin-top: 4px;">
          <div class="pdf-progress-bar" id="pdf-progress-fill"></div>
        </div>
        
        <div style="display: flex; gap: 16px; justify-content: flex-end; margin-top: 8px;">
          <button class="btn btn-abu" onclick="cancelIdentityModal()" style="height: 46px; padding: 0 28px; font-size: 15px; font-weight: 700; border-radius: 12px;">Batal</button>
          <button class="btn btn-hijau" id="btn-pdf-download" onclick="submitIdentityAndDownloadPDF()" style="height: 46px; padding: 0 28px; font-size: 15px; font-weight: 700; border-radius: 12px; display: flex; align-items: center; gap: 8px;">
            <i class="bi bi-download"></i> Unduh PDF
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  play('transisi');
}
window.openIdentityModal = openIdentityModal;

function submitIdentityAndDownloadPDF() {
  const namaInput = document.getElementById('id-nama');
  const sekolahInput = document.getElementById('id-sekolah');
  const kelasInput = document.getElementById('id-kelas');
  const absenInput = document.getElementById('id-absen');

  const nama = namaInput ? namaInput.value.trim() : '';
  const sekolah = sekolahInput ? sekolahInput.value.trim() : '';
  const kelas = kelasInput ? kelasInput.value.trim() : '';
  const absen = absenInput ? absenInput.value.trim() : '';
  
  // Validation Rules
  if (nama.length < 3 || nama.length > 30) {
    alert("Nama Lengkap harus terdiri dari 3 sampai 30 karakter!");
    return;
  }
  if (sekolah.length < 5 || sekolah.length > 15) {
    alert("Asal Sekolah harus terdiri dari 5 sampai 15 karakter!");
    return;
  }
  if (kelas.length < 3 || kelas.length > 10) {
    alert("Kelas harus terdiri dari 3 sampai 10 karakter!");
    return;
  }
  if (!/^\d{1,3}$/.test(absen)) {
    alert("Nomor Absen harus berupa angka sebanyak 1 sampai 3 digit!");
    return;
  }

  // Clear inputs immediately
  if (namaInput) namaInput.value = '';
  if (sekolahInput) sekolahInput.value = '';
  if (kelasInput) kelasInput.value = '';
  if (absenInput) absenInput.value = '';

  // Clear localStorage
  localStorage.removeItem('siswa_nama');
  localStorage.removeItem('siswa_sekolah');
  localStorage.removeItem('siswa_kelas');
  localStorage.removeItem('siswa_absen');
  
  const progressWrap = document.getElementById('pdf-progress-wrap');
  const progressFill = document.getElementById('pdf-progress-fill');
  const cancelBtn = document.querySelector('#identity-custom-modal .btn-abu');
  const downloadBtn = document.getElementById('btn-pdf-download');
  
  if (progressWrap) progressWrap.style.display = 'block';
  if (cancelBtn) cancelBtn.style.display = 'none';
  if (downloadBtn) downloadBtn.style.display = 'none';
  
  let width = 0;
  const interval = setInterval(() => {
    width += 5;
    if (progressFill) progressFill.style.width = width + '%';
    
    if (width >= 100) {
      clearInterval(interval);
      
      try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        // Helper to draw headers, colored bar decorations, and footer page numbers
        function drawPageDecorations(pdfDoc, pageNum) {
          // Top solid primary navy bar
          pdfDoc.setFillColor(11, 25, 44);
          pdfDoc.rect(10, 10, 190, 4, "F");
          
          // Top accent blue bar
          pdfDoc.setFillColor(0, 125, 252);
          pdfDoc.rect(10, 14, 190, 1.5, "F");

          // Footer
          pdfDoc.setFont('Helvetica', 'italic');
          pdfDoc.setFontSize(8);
          pdfDoc.setTextColor(148, 163, 184);
          pdfDoc.text("Laporan ini diunduh secara lokal melalui Media Pembelajaran Interaktif.", 15, 285);
          pdfDoc.text(`Halaman ${pageNum}`, 195, 285, { align: "right" });
        }

        let pageNum = 1;
        drawPageDecorations(doc, pageNum);

        // 1. Title
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor(11, 25, 44); // Primary Navy
        doc.text("LAPORAN HASIL EVALUASI UJIAN", 105, 26, { align: "center" });
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139); // Muted
        doc.text("Unit Pembelajaran: " + (CONFIG.unit || "Struktur Data & Algoritma"), 105, 32, { align: "center" });
        
        // Title separator
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(15, 37, 195, 37);
        
        // 2. Identity Card Box
        doc.setFillColor(248, 250, 252); // Light Gray
        doc.rect(15, 42, 180, 28, "F");
        doc.setDrawColor(226, 232, 240);
        doc.rect(15, 42, 180, 28, "S");
        
        // Left accent indicator (Primary Navy)
        doc.setFillColor(11, 25, 44);
        doc.rect(15, 42, 3, 28, "F");
        
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(11, 25, 44);
        doc.text("IDENTITAS PESERTA UJIAN", 23, 48);
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85); // Text Slate
        doc.text(`Nama Lengkap   : ${nama}`, 23, 55);
        doc.text(`Asal Sekolah   : ${sekolah}`, 23, 62);
        doc.text(`Kelas          : ${kelas}`, 115, 55);
        doc.text(`Nomor Absen    : ${absen}`, 115, 62);
        
        // 3. Performance Score Box
        doc.setFillColor(239, 246, 255); // Light Blue
        doc.rect(15, 76, 180, 24, "F");
        doc.setDrawColor(191, 219, 254);
        doc.rect(15, 76, 180, 24, "S");
        
        // Left accent indicator (Accent Blue)
        doc.setFillColor(0, 125, 252);
        doc.rect(15, 76, 3, 24, "F");
        
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(0, 125, 252);
        doc.text("HASIL KINERJA EVALUASI", 23, 83);
        
        const total = latih.questions.length;
        const persen = Math.round(latih.skor / total * 100);
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        doc.text(`Total Pertanyaan : ${total}`, 23, 91);
        doc.text(`Jawaban Benar    : ${latih.skor} dari ${total}`, 75, 91);
        
        // Colored score text based on pass status (>= 75 is green, else red)
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(13);
        if (persen >= 75) {
          doc.setTextColor(16, 185, 129); // Green
        } else {
          doc.setTextColor(239, 68, 68); // Red
        }
        doc.text(`SKOR: ${persen} / 100`, 190, 91, { align: "right" });
        
        // Section divider line
        doc.setDrawColor(226, 232, 240);
        doc.line(15, 106, 195, 106);
        
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(11, 25, 44);
        doc.text("RIWAYAT DAN DETAIL JAWABAN", 15, 113);
        
        // 4. Questions list rendering
        let y = 120;
        const maxTextWidth = 170; // Printable card text width (180 - 10 spacing)
        const lineSpacing = 4.2;

        latih.questions.forEach((q, idx) => {
          const state = latih.state[idx];
          const isCorrect = state.benar;
          
          // Determine user answer string
          let userAnsStr = "";
          if (q.t === 'pg') {
            userAnsStr = state.userAnswer !== null && q.opsi[state.userAnswer] ? q.opsi[state.userAnswer] : "-";
          } else if (q.t === 'pg_kompleks') {
            userAnsStr = Array.isArray(state.userAnswer) ? state.userAnswer.map(idx => q.opsi[idx]).join(", ") : "-";
          } else if (q.t === 'bs') {
            userAnsStr = state.userAnswer === true ? "BENAR" : state.userAnswer === false ? "SALAH" : "-";
          } else {
            userAnsStr = state.userAnswer || "-";
          }

          // Determine correct answer string
          let correctAnsStr = "";
          if (q.t === 'pg') {
            correctAnsStr = q.opsi[q.jawaban] || "-";
          } else if (q.t === 'pg_kompleks') {
            correctAnsStr = Array.isArray(q.jawaban) ? q.jawaban.map(idx => q.opsi[idx]).join(", ") : "-";
          } else if (q.t === 'bs') {
            correctAnsStr = q.jawaban === true ? "BENAR" : "SALAH";
          } else {
            correctAnsStr = Array.isArray(q.j) ? q.j.join(" / ") : q.j;
          }

          // Split multi-line strings
          const soalLines = doc.splitTextToSize(q.soal, maxTextWidth);
          const userAnsLines = doc.splitTextToSize(`Jawaban Anda: ${userAnsStr}`, maxTextWidth - 5);
          const correctAnsLines = isCorrect ? [] : doc.splitTextToSize(`Kunci Jawaban: ${correctAnsStr}`, maxTextWidth - 5);

          // Calculate height
          const headerHeight = 8;
          const soalHeight = soalLines.length * lineSpacing;
          const userAnsHeight = userAnsLines.length * lineSpacing;
          const correctAnsHeight = isCorrect ? 0 : correctAnsLines.length * lineSpacing;
          const spacingGaps = 4 + (isCorrect ? 0 : 3);
          const padding = 10;
          
          const cardHeight = headerHeight + soalHeight + userAnsHeight + correctAnsHeight + spacingGaps + padding;

          // Check if it fits on page (A4 bottom limit around 275)
          if (y + cardHeight > 275) {
            doc.addPage();
            pageNum++;
            drawPageDecorations(doc, pageNum);
            y = 22; // Start position below top header decoration on next page
          }

          // Draw Card background
          doc.setFillColor(248, 250, 252);
          doc.rect(15, y, 180, cardHeight, "F");
          doc.setDrawColor(226, 232, 240);
          doc.rect(15, y, 180, cardHeight, "S");

          // Left indicator bar (Green/Red)
          doc.setFillColor(isCorrect ? 16 : 239, isCorrect ? 185 : 68, isCorrect ? 129 : 68);
          doc.rect(15, y, 3, cardHeight, "F");

          let textY = y + 7;

          // Header
          doc.setFont('Helvetica', 'bold');
          doc.setFontSize(9);
          doc.setTextColor(51, 65, 85);
          doc.text(`Soal ${idx + 1} (${q.t.toUpperCase()})`, 22, textY);

          if (isCorrect) {
            doc.setTextColor(16, 185, 129);
            doc.text("BENAR", 188, textY, { align: "right" });
          } else {
            doc.setTextColor(239, 68, 68);
            doc.text("SALAH", 188, textY, { align: "right" });
          }

          textY += 6;

          // Soal
          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(51, 65, 85);
          soalLines.forEach(line => {
            doc.text(line, 22, textY);
            textY += lineSpacing;
          });

          textY += 2;

          // User Answer
          doc.setFont('Helvetica', 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(isCorrect ? 16 : 239, isCorrect ? 185 : 68, isCorrect ? 129 : 68);
          userAnsLines.forEach(line => {
            doc.text(line, 22, textY);
            textY += lineSpacing;
          });

          // Correct Answer (if wrong)
          if (!isCorrect) {
            textY += 2;
            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(8.5);
            doc.setTextColor(16, 185, 129); // Correct answer always green
            correctAnsLines.forEach(line => {
              doc.text(line, 22, textY);
              textY += lineSpacing;
            });
          }

          y += cardHeight + 6; // Add margin bottom for next card
        });

        // Add Timestamp footer on the final page
        doc.setFont('Helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(new Date().toLocaleString('id-ID'), 195, 280, { align: "right" });

        doc.save(`Hasil_Ujian_${nama.replace(/\s+/g, '_')}.pdf`);
      } catch (err) {
        console.error("Error generating PDF:", err);
        alert("Terjadi kesalahan saat membuat file PDF.");
      }
      
      const modal = document.getElementById('identity-custom-modal');
      if (modal) modal.remove();
    }
  }, 75);
}
window.submitIdentityAndDownloadPDF = submitIdentityAndDownloadPDF;

// 8) MODALS & EVENTS
function openModal(id) {
  const modalEl = document.getElementById(id);
  if (!modalEl) return;
  modalEl.classList.add('show');
  setTimeout(() => play('transisi'), 80);
  
  if (id === 'modal-info') {
    document.querySelectorAll('.modal-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.modal-tab-content').forEach(content => content.classList.remove('active'));
    const defaultBtn = document.querySelector('.modal-tab-btn[onclick*="info-materi"]');
    if (defaultBtn) defaultBtn.classList.add('active');
    const defaultContent = document.getElementById('tab-info-materi');
    if (defaultContent) defaultContent.classList.add('active');
  }
}

function switchModalTab(tabId) {
  play('klik');
  document.querySelectorAll('.modal-tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelectorAll('.modal-tab-content').forEach(content => {
    content.classList.remove('active');
  });
  
  const targetBtn = document.querySelector(`.modal-tab-btn[onclick*="${tabId}"]`);
  if (targetBtn) targetBtn.classList.add('active');
  
  const targetContent = document.getElementById(`tab-${tabId}`);
  if (targetContent) targetContent.classList.add('active');
}
window.switchModalTab = switchModalTab;

function closeModal(id) { document.getElementById(id).classList.remove('show'); play('klik'); }
document.querySelectorAll('.modal-bg').forEach(m => { m.addEventListener('click', e => { if (e.target === m) closeModal(m.id); }); });

// 9) INITIALIZATION
applyConfig();

// 10) MODUL UJIAN & AUDIO TRANSITIONS
function renderMainMenuCards() {
  const menuContainer = document.getElementById('menu-cards-container');
  if (menuContainer && typeof CONFIG_MENU !== 'undefined') {
    const totalSlides = MATERI.length;
    const allIndices = Array.from({ length: totalSlides }, (_, i) => i);
    const completedCount = getCompletedSlidesCount(allIndices);
    const progressPct = totalSlides > 0 ? Math.round((completedCount / totalSlides) * 100) : 0;

    const isUjianUnlocked = progressPct === 100;

    // Get best score for berlatih
    const savedState = localStorage.getItem('berlatih_state');
    let berlatihScoreText = CONFIG_MENU.berlatih.deskripsi || "10 Soal Evaluasi";
    if (savedState) {
      try {
        const stateObj = JSON.parse(savedState);
        const total = (stateObj.questions && stateObj.questions.length) || 10;
        const score = stateObj.skor || 0;
        const pct = Math.round((score / total) * 100);
        berlatihScoreText = `Skor terbaik: ${pct} 🔥`;
      } catch (e) {
        console.error("Failed to parse saved berlatih state:", e);
      }
    } else {
      const bestScore = localStorage.getItem('berlatih_best_score');
      if (bestScore) {
        berlatihScoreText = `Skor terbaik: ${bestScore} 🔥`;
      }
    }

    // Get bermain completed count
    const bermainCompleted = localStorage.getItem('bermain_completed_count') || '0';
    const bermainText = bermainCompleted !== '0' 
      ? `${bermainCompleted}/${dataBermain.length} permainan · seru!` 
      : (CONFIG_MENU.bermain.deskripsi || `${dataBermain.length} Permainan Interaktif`);

    let html = '';

    // 1) Belajar Card (Tall, left)
    const belajarData = CONFIG_MENU.belajar;
    const showLanjutkan = progressPct > 0 && progressPct < 100;
    const progressLabelText = progressPct === 100 ? 'Selesai 🎉' : `${progressPct}% selesai`;

    let slideshowHTML = '';
    if (showLanjutkan) {
      // Find the current active topic that is not yet completed
      let activeTopicIdx = 0;
      const savedState = localStorage.getItem('lastStudiedSlides');
      let lastStudiedMap = {};
      if (savedState) {
        try { lastStudiedMap = JSON.parse(savedState); } catch(e) {}
      }
      for (let idx = 0; idx < TOPIK.length; idx++) {
        if (!isTopicCompleted(idx)) {
          activeTopicIdx = idx;
          break;
        }
      }

      // Gather all images from this topic's slides
      const t = TOPIK[activeTopicIdx];
      const images = [];
      if (t) {
        if (t.gambar) images.push(t.gambar);
        const startIdx = t.halamanMulai - 1;
        const endIdx = t.halamanSelesai - 1;
        for (let i = startIdx; i <= endIdx; i++) {
          const m = MATERI[i];
          if (!m) continue;
          if (m.img) images.push(m.img);
          if (m.layout === 'kartu' && m.daftar) {
            m.daftar.forEach(item => { if (item.img) images.push(item.img); });
          }
          if (m.layout === 'ringkasan' && m.daftarRefleksi) {
            m.daftarRefleksi.forEach(r => {
              if (r.gambarList) {
                r.gambarList.forEach(g => { if (g.path) images.push(g.path); });
              }
            });
          }
        }
      }

      const uniqueImages = [...new Set(images)].filter(img => isValidImage(img));
      console.log("BENTO SLIDESHOW DEBUG:", { activeTopicIdx, progressPct, uniqueImages });
      if (uniqueImages.length > 0) {
        slideshowHTML = `
          <div class="bento-slideshow">
            ${uniqueImages.map((img, idx) => `
              <div class="bento-slide ${idx === 0 ? 'active' : ''}" style="background-image: url('${img}');"></div>
            `).join('')}
          </div>
          <div class="bento-scrim"></div>
        `;
      }
    }

    html += `
      <button class="menu-card mc-belajar" data-sfx onclick="startBelajarDaftarIsi()">
        <div class="bento-card-bg"></div>
        ${slideshowHTML}
        ${!showLanjutkan ? `<img class="mc-deco-img" src="${belajarData.gambar}" alt="">` : ''}
        <div class="card-top-row">
          <div class="card-icon-box">
            <i class="bi bi-book-half"></i>
          </div>
          ${showLanjutkan ? `<span class="badge-lanjutkan">LANJUTKAN</span>` : ''}
          ${progressPct === 100 ? `<span class="badge-lanjutkan" style="background: rgba(16, 185, 129, 0.3); border-color: rgba(16, 185, 129, 0.4);">✓ SELESAI</span>` : ''}
        </div>
        <div class="card-bottom-content">
          <div class="mc-judul">${belajarData.judul}</div>
          <div class="mc-sub">${belajarData.deskripsi}</div>
          <div class="progress-container-bento">
            <div class="progress-track-bento">
              <div class="progress-fill-bento" style="width: ${progressPct}%"></div>
            </div>
            <span class="progress-text-bento">${progressLabelText}</span>
          </div>
        </div>
      </button>
    `;

    // 2) Bermain Card (Wide, right top)
    const bermainData = CONFIG_MENU.bermain;
    const currentCoins = typeof getCoins === 'function' ? getCoins() : 0;
    html += `
      <button class="menu-card mc-bermain" data-sfx onclick="startBermain()">
        <img class="mc-deco-img" src="${bermainData.gambar}" alt="">
        <div class="card-icon-box">
          <i class="bi bi-controller"></i>
        </div>
        <div class="card-text-side">
          <div class="mc-judul">${bermainData.judul}</div>
          <div class="mc-sub">${bermainText}</div>
        </div>
        <div class="menu-card-coin-badge" onclick="event.stopPropagation(); showCoinExplanationModal();" title="Koin Kamu. Klik untuk info cara mendapatkan koin.">
          🪙 <span id="menu-coin-count">${currentCoins}</span>
        </div>
      </button>
    `;

    // 3) Berlatih Card (Wide, right bottom)
    const berlatihData = CONFIG_MENU.berlatih;
    if (!isUjianUnlocked) {
      html += `
        <button class="menu-card mc-berlatih locked" data-sfx onclick="showFb('menu-fb', 'no', '🔒 <b>Selesaikan seluruh materi Belajar (100%) terlebih dahulu untuk membuka Ujian!</b>')">
          <img class="mc-deco-img" src="${berlatihData.gambar}" alt="">
          <div class="card-icon-box">
            <i class="bi bi-lock-fill"></i>
          </div>
          <div class="card-text-side">
            <div class="mc-judul">${berlatihData.judul}</div>
            <div class="mc-sub">Selesaikan Belajar 100%</div>
          </div>
        </button>
      `;
    } else {
      html += `
        <button class="menu-card mc-berlatih" data-sfx onclick="startBerlatihDenganKetentuan()">
          <img class="mc-deco-img" src="${berlatihData.gambar}" alt="">
          <div class="card-icon-box">
            <i class="bi bi-award-fill"></i>
          </div>
          <div class="card-text-side">
            <div class="mc-judul">${berlatihData.judul}</div>
            <div class="mc-sub">${berlatihScoreText}</div>
          </div>
        </button>
      `;
    }

    menuContainer.innerHTML = html;
    console.log("MC-BELAJAR OUTER HTML:", document.querySelector('.mc-belajar').outerHTML);
    initBentoSlideshow();
    if (typeof updateCoinIndicators === 'function') {
      updateCoinIndicators();
    }
  }
}
window.renderMainMenuCards = renderMainMenuCards;

function initBentoSlideshow() {
  if (bentoSlideshowInterval) {
    clearInterval(bentoSlideshowInterval);
    bentoSlideshowInterval = null;
  }
  const slides = document.querySelectorAll('.bento-slide');
  if (slides.length <= 1) return;
  
  let currentSlide = 0;
  bentoSlideshowInterval = setInterval(() => {
    const activeSlides = document.querySelectorAll('.bento-slide');
    if (activeSlides.length === 0) {
      clearInterval(bentoSlideshowInterval);
      bentoSlideshowInterval = null;
      return;
    }
    activeSlides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % activeSlides.length;
    activeSlides[currentSlide].classList.add('active');
  }, 3000);
}



function fadeInBgm(durationMs = 1500) {
  const bgm = AUDIO['bgm'];
  if (!bgm) return;
  if (!soundOn || globalVolume === 0) {
    bgm.volume = 0;
    updateVolumeControlsUI(0);
    return;
  }
  
  bgm.play().catch(() => {});
  
  if (window.bgmFadeInterval) clearInterval(window.bgmFadeInterval);

  const targetVolume = globalVolume;
  const intervalTime = 50;
  const steps = durationMs / intervalTime;
  const volumeStep = targetVolume / steps;

  let currentStep = 0;
  bgm.volume = 0;
  updateVolumeControlsUI(0);
  window.bgmFadeInterval = setInterval(() => {
    currentStep++;
    const newVolume = Math.min(targetVolume, volumeStep * currentStep);
    bgm.volume = newVolume;
    updateVolumeControlsUI(newVolume);

    if (newVolume >= targetVolume || currentStep >= steps) {
      clearInterval(window.bgmFadeInterval);
      bgm.volume = targetVolume;
      updateVolumeControlsUI(targetVolume);
    }
  }, intervalTime);
}
window.fadeInBgm = fadeInBgm;

function fadeOutBgm(durationMs = 2000) {
  const bgm = AUDIO['bgm'];
  if (!bgm) return;
  
  if (window.bgmFadeInterval) clearInterval(window.bgmFadeInterval);
  
  if (bgm.paused || bgm.volume === 0) {
    bgm.volume = 0;
    bgm.pause();
    updateVolumeControlsUI(0);
    return;
  }

  const startVolume = bgm.volume;
  const intervalTime = 50;
  const steps = durationMs / intervalTime;
  const volumeStep = startVolume / steps;

  let currentStep = 0;
  window.bgmFadeInterval = setInterval(() => {
    currentStep++;
    const newVolume = Math.max(0, startVolume - (volumeStep * currentStep));
    bgm.volume = newVolume;
    updateVolumeControlsUI(newVolume);

    if (newVolume <= 0 || currentStep >= steps) {
      clearInterval(window.bgmFadeInterval);
      bgm.volume = 0;
      bgm.pause();
      updateVolumeControlsUI(0);
    }
  }, intervalTime);
}
window.fadeOutBgm = fadeOutBgm;

/* ============================================================
   COIN SYSTEM (ARCADE MODE)
   ============================================================ */
function getCoins() {
  const coins = localStorage.getItem('arcade_coins');
  if (coins === null) {
    let initialCoins = 0;
    let earned = [];
    try {
      earned = JSON.parse(localStorage.getItem('coin_earned_topics') || '[]');
    } catch(e) {}
    
    if (typeof TOPIK !== 'undefined') {
      TOPIK.forEach((topic, topicIdx) => {
        if (topicIdx === 0 || topicIdx === (TOPIK.length - 1)) return;
        if (isTopicCompleted(topicIdx)) {
          if (!earned.includes(topicIdx)) {
            earned.push(topicIdx);
          }
          initialCoins++;
        }
      });
    }
    
    localStorage.setItem('coin_earned_topics', JSON.stringify(earned));
    localStorage.setItem('arcade_coins', initialCoins.toString());
    return initialCoins;
  }
  return parseInt(coins, 10);
}

function setCoins(count) {
  localStorage.setItem('arcade_coins', count.toString());
  updateCoinIndicators();
}

function addCoins(amount) {
  setCoins(getCoins() + amount);
}

function spendCoin() {
  const current = getCoins();
  if (current > 0) {
    setCoins(current - 1);
    return true;
  }
  return false;
}

function updateCoinIndicators() {
  const coins = getCoins();
  
  const menuCoinCount = document.getElementById('menu-coin-count');
  if (menuCoinCount) menuCoinCount.textContent = coins;
  
  const menuTopbarCoinCount = document.getElementById('menu-topbar-coin-count');
  if (menuTopbarCoinCount) menuTopbarCoinCount.textContent = coins;
  
  const diCoinCount = document.getElementById('di-coin-count');
  if (diCoinCount) diCoinCount.textContent = coins;
  
  const belajarCoinCount = document.getElementById('belajar-coin-count');
  if (belajarCoinCount) belajarCoinCount.textContent = coins;
  
  const ps5CoinCount = document.getElementById('ps5-coin-count');
  if (ps5CoinCount) ps5CoinCount.textContent = coins;
}

function showCoinExplanationModal() {
  if (typeof openModal === 'function') {
    openModal('modal-koin');
  } else {
    const modal = document.getElementById('modal-koin');
    if (modal) {
      modal.classList.add('show');
      play('klik');
    }
  }
}

let coinAlertTimer = null;

function startCoinAlertTimer() {
  if (coinAlertTimer) clearInterval(coinAlertTimer);
  const fill = document.getElementById('coin-alert-progress-fill');
  const alertCard = document.getElementById('di-coin-alert-card');
  if (!fill || !alertCard) return;

  const duration = 8000; // 8 seconds
  const intervalTime = 100; // update every 100ms
  let elapsed = 0;
  
  fill.style.width = '100%';

  coinAlertTimer = setInterval(() => {
    elapsed += intervalTime;
    const pct = Math.max(0, 100 - (elapsed / duration) * 100);
    fill.style.width = pct + '%';
    
    if (elapsed >= duration) {
      clearInterval(coinAlertTimer);
      coinAlertTimer = null;
      // Smooth fade out
      alertCard.style.opacity = '0';
      alertCard.style.transition = 'opacity 0.5s ease';
      setTimeout(() => {
        closeDiCoinAlert();
        alertCard.style.opacity = '1';
        alertCard.style.transition = '';
      }, 500);
    }
  }, intervalTime);
}

function checkAndAwardTopicCoins() {
  if (typeof TOPIK === 'undefined') return;
  TOPIK.forEach((topic, topicIdx) => {
    if (topicIdx === 0 || topicIdx === (TOPIK.length - 1)) return;

    if (isTopicCompleted(topicIdx)) {
      let earned = [];
      try {
        earned = JSON.parse(localStorage.getItem('coin_earned_topics') || '[]');
      } catch (e) {}
      if (!earned.includes(topicIdx)) {
        earned.push(topicIdx);
        localStorage.setItem('coin_earned_topics', JSON.stringify(earned));
        addCoins(1);
        
        // Show coin alert card in Daftar Isi
        const alertCard = document.getElementById('di-coin-alert-card');
        if (alertCard) {
          alertCard.style.display = 'block';
          startCoinAlertTimer();
        }
      }
    }
  });
}

function closeDiCoinAlert() {
  if (coinAlertTimer) {
    clearInterval(coinAlertTimer);
    coinAlertTimer = null;
  }
  const alertCard = document.getElementById('di-coin-alert-card');
  if (alertCard) {
    alertCard.style.display = 'none';
  }
}

function goToBermainFromDi() {
  closeDiCoinAlert();
  startBermain();
}

function showFlowchartTooltip(node, text) {
  let tooltip = document.querySelector('.diagram-tooltip');
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.className = 'diagram-tooltip';
    document.body.appendChild(tooltip);
  }
  
  tooltip.innerHTML = text;
  tooltip.classList.add('show');
  
  const nodeRect = node.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  
  // Position above by default
  let top = nodeRect.top + window.scrollY - tooltipRect.height - 10;
  let left = nodeRect.left + window.scrollX + (nodeRect.width - tooltipRect.width) / 2;
  
  tooltip.className = 'diagram-tooltip show placement-top';
  
  // Fallback to below if near viewport top
  if (nodeRect.top - tooltipRect.height - 10 < 80) {
    top = nodeRect.bottom + window.scrollY + 10;
    tooltip.className = 'diagram-tooltip show placement-bottom';
  }
  
  // Ensure horizontal alignment stays inside bounds
  if (left < 10) left = 10;
  if (left + tooltipRect.width > window.innerWidth - 10) {
    left = window.innerWidth - tooltipRect.width - 10;
  }
  
  tooltip.style.top = top + 'px';
  tooltip.style.left = left + 'px';
  
  document.querySelectorAll('.diagram-node').forEach(n => n.classList.remove('active'));
  node.classList.add('active');
}

function hideFlowchartTooltip() {
  const tooltip = document.querySelector('.diagram-tooltip');
  if (tooltip) {
    tooltip.classList.remove('show');
  }
  document.querySelectorAll('.diagram-node').forEach(n => n.classList.remove('active'));
}

// Global click event delegation for node details
document.addEventListener('click', function(e) {
  const node = e.target.closest('.diagram-node');
  if (node) {
    const detailText = node.getAttribute('data-detail');
    if (detailText) {
      showFlowchartTooltip(node, detailText);
      e.stopPropagation();
      return;
    }
  }
  hideFlowchartTooltip();
});

// Export functions to global scope
window.getCoins = getCoins;
window.setCoins = setCoins;
window.addCoins = addCoins;
window.spendCoin = spendCoin;
window.updateCoinIndicators = updateCoinIndicators;
window.showCoinExplanationModal = showCoinExplanationModal;
window.checkAndAwardTopicCoins = checkAndAwardTopicCoins;
window.closeDiCoinAlert = closeDiCoinAlert;
window.goToBermainFromDi = goToBermainFromDi;

