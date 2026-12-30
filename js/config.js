/**
 * Konfigurasi aplikasi Fathur Life OS.
 * Kredensial Supabase & AI TIDAK di-hardcode di repository publik.
 * Pengguna dapat mengisinya langsung melalui menu Cloud Core / AI Advisor
 * (tersimpan aman di localStorage browser) atau melalui window.__LIFEOS_ENV__.
 */
const env = (typeof window !== 'undefined' && window.__LIFEOS_ENV__) || {};

export const APP_CONFIG = {
  storageKey: 'fathur_life_os_v2_real',
  aiKeyStorage: 'fathur_life_os_ai_key_local',
  defaultSupabaseUrl: env.SUPABASE_URL || '',
  defaultSupabaseKey: env.SUPABASE_PUBLISHABLE_KEY || '',
  defaultAiBaseUrl: env.AI_BASE_URL || 'https://tokenai.lingkarmaya.id',
  defaultAiModel: env.AI_MODEL || 'deepseek-hemat:v4-flash'
};
