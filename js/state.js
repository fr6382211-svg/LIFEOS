import { APP_CONFIG } from './config.js';
import { DEFAULT_SUBJECTS, SAMPLE_GRADES, DEFAULT_GOALS, DEFAULT_TKA } from './constants.js';

const clone = (obj) => JSON.parse(JSON.stringify(obj));

export const state = {
  subjects: [],
  grades: {},
  tka: [],
  goals: [],
  settings: {
    targetAvg: 90.0,
    supportingWeight: 50,
    supabaseUrl: APP_CONFIG.defaultSupabaseUrl,
    supabaseKey: APP_CONFIG.defaultSupabaseKey,
    theme: 'nebula',
    aiBaseUrl: APP_CONFIG.defaultAiBaseUrl,
    aiModel: APP_CONFIG.defaultAiModel,
    isSampleData: true,
    bannerDismissed: false
  },
  ui: {
    activeView: 'dashboard',
    activeSem: '1',
    goalFilter: 'all',
    majorFilter: 'all',
    dashBarFilter: 'all',
    simBoostS5: 0,
    syncStatus: 'local',
    aiChat: [
      {
        role: 'assistant',
        text: 'Halo Fathur! Saya terhubung dengan data rapor S1–S5, mapel peminatan, TKA, dan roadmap-mu. Klik salah satu rekomendasi jurusan di sebelah kiri atau ketik pertanyaanmu untuk mulai analisis.'
      }
    ],
    aiLoading: false
  }
};

export const charts = {
  trend: null,
  subjectBar: null,
  radar: null,
  categoryCompare: null
};

export function loadState() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.subjects = Array.isArray(parsed.subjects) && parsed.subjects.length ? parsed.subjects : clone(DEFAULT_SUBJECTS);
      state.grades = parsed.grades && typeof parsed.grades === 'object' ? parsed.grades : clone(SAMPLE_GRADES);
      state.tka = Array.isArray(parsed.tka) && parsed.tka.length ? parsed.tka : clone(DEFAULT_TKA);
      state.goals = Array.isArray(parsed.goals) ? parsed.goals : clone(DEFAULT_GOALS);
      state.settings = Object.assign({}, state.settings, parsed.settings || {});
      if (Array.isArray(parsed.aiChat) && parsed.aiChat.length) {
        state.ui.aiChat = parsed.aiChat;
      }
      if (!state.settings.aiModelCustom && (state.settings.aiModel === 'claude-sonnet-5' || state.settings.aiModel === 'deepseek-v4-flash')) {
        state.settings.aiModel = APP_CONFIG.defaultAiModel;
      }
      return;
    }
  } catch (e) {
    // Fallback to defaults if localStorage is unavailable or corrupted
  }
  state.subjects = clone(DEFAULT_SUBJECTS);
  state.grades = clone(SAMPLE_GRADES);
  state.tka = clone(DEFAULT_TKA);
  state.goals = clone(DEFAULT_GOALS);
}

export function saveState() {
  try {
    localStorage.setItem(
      APP_CONFIG.storageKey,
      JSON.stringify({
        subjects: state.subjects,
        grades: state.grades,
        tka: state.tka,
        goals: state.goals,
        settings: state.settings,
        aiChat: state.ui.aiChat
      })
    );
  } catch (e) {
    // Ignore storage quota errors
  }
}

export function getLocalAiKey() {
  try {
    return localStorage.getItem(APP_CONFIG.aiKeyStorage) || APP_CONFIG.defaultAiKey || '';
  } catch (e) {
    return APP_CONFIG.defaultAiKey || '';
  }
}

export function setLocalAiKey(key) {
  try {
    localStorage.setItem(APP_CONFIG.aiKeyStorage, key);
  } catch (e) {
    // Ignore storage errors
  }
}
