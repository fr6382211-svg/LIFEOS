import { VIEW_TITLES } from './constants.js';
import { state, loadState, saveState } from './state.js';
import {
  applyTheme,
  updateClock,
  initPomodoroTimer,
  initConfirmModal,
  initSpotlight,
  openMobileDrawer,
  closeMobileDrawer,
  openConfirm,
  showToast,
  updateSyncBadges,
  refreshIcons
} from './ui.js';
import { renderDashboard, initDashboardListeners } from './views/dashboard.js';
import { renderRapor, initRaporListeners } from './views/rapor.js';
import { renderAnalisis, initAnalisisListeners } from './views/analisis.js';
import { renderAdvisor, initAdvisorListeners } from './views/advisor.js?v=2.6';
import { renderRoadmap, initRoadmapListeners } from './views/roadmap.js';
import { renderSupabaseView, initSupabaseListeners, pushToSupabase } from './views/supabase.js?v=2.6';
import { printAcademicReport } from './print.js?v=3.0';

export function renderAll() {
  const banner = document.getElementById('sampleBanner');
  if (banner) {
    banner.classList.toggle('hidden', !(state.settings.isSampleData && !state.settings.bannerDismissed));
  }
  updateSyncBadges();
  if (state.ui.activeView === 'dashboard') renderDashboard();
  if (state.ui.activeView === 'rapor') renderRapor();
  if (state.ui.activeView === 'analisis') renderAnalisis();
  if (state.ui.activeView === 'advisor') renderAdvisor();
  if (state.ui.activeView === 'roadmap') renderRoadmap();
  if (state.ui.activeView === 'supabase') renderSupabaseView();
  refreshIcons();
}

export function switchView(viewName) {
  state.ui.activeView = viewName;
  document.getElementById('activeAppSubtitle').textContent = VIEW_TITLES[viewName] || 'Fathur OS';
  document.querySelectorAll('.view-section').forEach((sec) => sec.classList.add('hidden'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.classList.toggle('dock-active', btn.dataset.view === viewName);
  });
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('tab-active', btn.dataset.view === viewName);
  });

  closeMobileDrawer();
  renderAll();
}

function initGlobalListeners() {
  // Navigation
  document.querySelectorAll('.dock-btn, .nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  document.querySelectorAll('.goto-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.goto));
  });
  document.getElementById('mobileMenuBtn').addEventListener('click', openMobileDrawer);
  document.getElementById('closeMobileMenuBtn').addEventListener('click', closeMobileDrawer);
  document.getElementById('mobileDrawerOverlay').addEventListener('click', closeMobileDrawer);

  // Print Academic Report buttons
  document.querySelectorAll('.print-report-btn').forEach((btn) => {
    btn.addEventListener('click', () => printAcademicReport());
  });

  // Theme Switcher
  document.querySelectorAll('.theme-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      applyTheme(dot.dataset.setTheme);
      showToast(`Tema OS diganti ke ${dot.dataset.setTheme.toUpperCase()}`, 'info');
    });
  });

  // Sample Banner
  document.getElementById('bannerDismissBtn').addEventListener('click', () => {
    state.settings.bannerDismissed = true;
    saveState();
    renderAll();
  });
  document.getElementById('bannerClearGradesBtn').addEventListener('click', () => {
    openConfirm(
      'Kosongkan Semua Nilai?',
      'Semua nilai contoh dihapus agar kamu bisa input nilai rapormu sendiri.',
      () => {
        state.grades = {};
        state.settings.isSampleData = false;
        saveState();
        renderAll();
        showToast('Semua nilai dikosongkan.', 'success');
      }
    );
  });
}

function bootstrap() {
  loadState();
  applyTheme(state.settings.theme);

  initGlobalListeners();
  initConfirmModal();
  initPomodoroTimer();
  initSpotlight({ switchView, pushToSupabase });
  initDashboardListeners({ switchView });
  initRaporListeners({ renderAll });
  initAnalisisListeners();
  initAdvisorListeners();
  initRoadmapListeners();
  initSupabaseListeners({ renderAll });

  updateClock();
  setInterval(updateClock, 1000);
  switchView('dashboard');
}

document.addEventListener('DOMContentLoaded', bootstrap);
