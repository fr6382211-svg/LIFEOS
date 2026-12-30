import { state, saveState } from './state.js';
import { escapeHtml } from './utils.js';

let confirmCallback = null;
let timerState = { mode: 'focus', secondsLeft: 25 * 60, running: false, intervalId: null };

export function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

export function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const styles = {
    success: 'bg-emerald-500/90 text-slate-950 border-emerald-300/40',
    error: 'bg-rose-600/95 text-white border-rose-400/40',
    info: 'bg-slate-900/95 text-slate-100 border-slate-600/60'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-2.5 rounded-xl border shadow-xl text-xs sm:text-sm font-bold fade-in backdrop-blur ${styles[type] || styles.info}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 250);
  }, 3000);
}

export function openConfirm(title, msg, onConfirm) {
  document.getElementById('confirmModalTitle').textContent = title;
  document.getElementById('confirmModalMsg').textContent = msg;
  confirmCallback = onConfirm;
  document.getElementById('confirmModal').classList.remove('hidden');
}

export function initConfirmModal() {
  const closeConfirm = () => {
    document.getElementById('confirmModal').classList.add('hidden');
    confirmCallback = null;
  };
  document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirm);
  document.getElementById('confirmOkBtn').addEventListener('click', () => {
    const cb = confirmCallback;
    closeConfirm();
    if (typeof cb === 'function') cb();
  });
}

export function updateSyncBadges() {
  const dot = document.getElementById('sidebarSyncDot');
  const txt = document.getElementById('sidebarSyncText');
  const supaBadge = document.getElementById('supaConnBadge');
  if (!dot || !txt || !supaBadge) return;

  if (state.ui.syncStatus === 'synced') {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
    txt.textContent = 'Tersinkron';
    supaBadge.className = 'text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30';
    supaBadge.textContent = 'Terhubung';
  } else if (state.ui.syncStatus === 'error') {
    dot.className = 'w-2 h-2 rounded-full bg-rose-500';
    txt.textContent = 'Perlu Setup';
    supaBadge.className = 'text-xs font-bold px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30';
    supaBadge.textContent = 'Perlu Setup SQL';
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-amber-400 animate-pulse';
    txt.textContent = 'Lokal';
    supaBadge.className = 'text-xs font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300';
    supaBadge.textContent = 'Belum diuji';
  }
}

export function applyTheme(themeName) {
  state.settings.theme = themeName || 'nebula';
  document.body.setAttribute('data-theme', state.settings.theme);
  document.querySelectorAll('.theme-dot').forEach((dot) => {
    if (dot.dataset.setTheme === state.settings.theme) {
      dot.classList.add('ring-2', 'ring-white', 'opacity-100');
      dot.classList.remove('opacity-70');
    } else {
      dot.classList.remove('ring-2', 'ring-white');
      dot.classList.add('opacity-70');
    }
  });
  saveState();
}

export function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const h = now.getHours();
  const greet =
    h < 11 ? 'Selamat Pagi, Fathur' :
    h < 15 ? 'Selamat Siang, Fathur' :
    h < 18 ? 'Selamat Sore, Fathur' : 'Selamat Malam, Fathur';

  const clk = document.getElementById('osClockText');
  const dt = document.getElementById('osDateText');
  const gr = document.getElementById('osGreetingBadge');
  if (clk) clk.textContent = timeStr;
  if (dt) dt.textContent = dateStr;
  if (gr) gr.textContent = greet;
}

// ==================== POMODORO TIMER ====================
function formatTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function renderTimer() {
  const txt = formatTimer(timerState.secondsLeft);
  document.getElementById('miniTimerDisplay').textContent = txt;
  document.getElementById('bigTimerDisplay').textContent = txt;
  document.getElementById('timerModeLabel').textContent =
    timerState.mode === 'focus' ? 'Sesi Fokus Belajar' : 'Istirahat Singkat';
  document.getElementById('timerStartPauseBtn').textContent = timerState.running ? 'Jeda' : 'Mulai';
}

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    // Ignore audio context restriction errors
  }
}

function toggleTimer() {
  if (timerState.running) {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
    timerState.running = false;
  } else {
    timerState.running = true;
    clearInterval(timerState.intervalId);
    timerState.intervalId = setInterval(() => {
      if (timerState.secondsLeft > 0) {
        timerState.secondsLeft--;
        renderTimer();
      } else {
        clearInterval(timerState.intervalId);
        timerState.intervalId = null;
        timerState.running = false;
        playChime();
        showToast(
          timerState.mode === 'focus'
            ? 'Sesi fokus selesai! Saatnya istirahat.'
            : 'Istirahat selesai! Siap lanjut fokus.',
          'success'
        );
        renderTimer();
      }
    }, 1000);
  }
  renderTimer();
}

export function initPomodoroTimer() {
  document.getElementById('toggleTimerPopoverBtn').addEventListener('click', () => {
    document.getElementById('timerPopover').classList.toggle('hidden');
  });
  document.getElementById('closeTimerPopoverBtn').addEventListener('click', () => {
    document.getElementById('timerPopover').classList.add('hidden');
  });
  document.getElementById('timerModeFocusBtn').addEventListener('click', () => {
    clearInterval(timerState.intervalId);
    timerState = { mode: 'focus', secondsLeft: 25 * 60, running: false, intervalId: null };
    renderTimer();
  });
  document.getElementById('timerModeBreakBtn').addEventListener('click', () => {
    clearInterval(timerState.intervalId);
    timerState = { mode: 'break', secondsLeft: 5 * 60, running: false, intervalId: null };
    renderTimer();
  });
  document.getElementById('timerStartPauseBtn').addEventListener('click', toggleTimer);
  document.getElementById('timerResetBtn').addEventListener('click', () => {
    clearInterval(timerState.intervalId);
    timerState.running = false;
    timerState.intervalId = null;
    timerState.secondsLeft = timerState.mode === 'focus' ? 25 * 60 : 5 * 60;
    renderTimer();
  });
  renderTimer();
}

// ==================== MOBILE DRAWER ====================
export function openMobileDrawer() {
  document.getElementById('mobileDrawer').classList.remove('-translate-x-full');
  document.getElementById('mobileDrawerOverlay').classList.remove('hidden');
}

export function closeMobileDrawer() {
  document.getElementById('mobileDrawer').classList.add('-translate-x-full');
  document.getElementById('mobileDrawerOverlay').classList.add('hidden');
}

// ==================== SPOTLIGHT COMMAND PALETTE ====================
export function initSpotlight({ switchView, pushToSupabase }) {
  const actions = [
    { label: 'Buka Command Center (Dashboard)', desc: 'Ringkasan KPI, Life OS Score & grafik tren', icon: 'layout-dashboard', run: () => switchView('dashboard') },
    { label: 'Input Nilai Rapor Semester 1–5', desc: 'Edit nilai mapel umum & peminatan S3–S5', icon: 'book-open-check', run: () => switchView('rapor') },
    { label: 'Buka Mapel Peminatan (Semester 3)', desc: 'Langsung lompat ke tab Semester 3', icon: 'cpu', run: () => { state.ui.activeSem = '3'; switchView('rapor'); } },
    { label: 'Input Nilai TKA (Wajib & Pilihan)', desc: 'Isi nilai Tes Kemampuan Akademik & bandingkan dengan rapor', icon: 'file-badge', run: () => { state.ui.activeSem = 'tka'; switchView('rapor'); } },
    { label: 'Buka Rekap Matrix S1–S5', desc: 'Lihat seluruh nilai dalam satu tabel', icon: 'table', run: () => { state.ui.activeSem = 'matrix'; switchView('rapor'); } },
    { label: 'Analisis Radar & Simulasi Target SNBP', desc: 'Uji bobot pendukung & skenario Semester 5', icon: 'radar', run: () => switchView('analisis') },
    { label: 'AI Advisor & Rekomendasi Jurusan', desc: 'Cek kecocokan jurusan kuliah & konsultasi AI LingkarMaya', icon: 'bot', run: () => switchView('advisor') },
    { label: 'Target & Roadmap Masa Depan', desc: 'Kelola target kuliah, karir, dan milestone', icon: 'compass', run: () => switchView('roadmap') },
    { label: 'Pengaturan Supabase & Backup JSON', desc: 'Sinkronisasi database cloud & SQL Setup', icon: 'database', run: () => switchView('supabase') },
    { label: 'Tambah Mata Pelajaran Baru', desc: 'Tambah mapel umum atau peminatan', icon: 'plus-circle', run: () => { switchView('rapor'); document.getElementById('openAddSubjectModalBtn').click(); } },
    { label: 'Sinkronkan Data ke Supabase Sekarang', desc: 'Push data rapor & roadmap ke cloud', icon: 'cloud-upload', run: () => pushToSupabase() }
  ];

  const renderSpotlight = (query = '') => {
    const q = query.trim().toLowerCase();
    const filtered = actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q)
    );
    const box = document.getElementById('spotlightResults');
    if (!filtered.length) {
      box.innerHTML = '<p class="p-4 text-center text-xs text-slate-400">Tidak ada perintah yang cocok.</p>';
      return;
    }
    box.innerHTML = filtered
      .map(
        (a) => `
      <button type="button" data-spot-idx="${actions.indexOf(a)}" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-indigo-500/20 text-left transition-colors">
        <div class="p-2 rounded-lg bg-slate-800 text-indigo-300"><i data-lucide="${a.icon}" class="w-4 h-4"></i></div>
        <div>
          <p class="text-xs sm:text-sm font-bold text-white">${escapeHtml(a.label)}</p>
          <p class="text-[11px] text-slate-400">${escapeHtml(a.desc)}</p>
        </div>
      </button>
    `
      )
      .join('');
    refreshIcons();
  };

  const openSpotlight = () => {
    document.getElementById('spotlightModal').classList.remove('hidden');
    const inp = document.getElementById('spotlightInput');
    inp.value = '';
    renderSpotlight('');
    setTimeout(() => inp.focus(), 50);
  };
  const closeSpotlight = () => document.getElementById('spotlightModal').classList.add('hidden');

  document.getElementById('openSpotlightBtn').addEventListener('click', openSpotlight);
  document.getElementById('closeSpotlightBtn').addEventListener('click', closeSpotlight);
  document.getElementById('spotlightInput').addEventListener('input', (e) => renderSpotlight(e.target.value));
  document.getElementById('spotlightResults').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-spot-idx]');
    if (!btn) return;
    const action = actions[Number(btn.dataset.spotIdx)];
    closeSpotlight();
    if (action) action.run();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSpotlight();
    } else if (e.key === 'Escape') {
      closeSpotlight();
    }
  });
}
