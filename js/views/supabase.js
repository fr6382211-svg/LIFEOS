import { state, saveState } from '../state.js';
import { applyTheme, showToast, updateSyncBadges } from '../ui.js';

function getSupabaseClient() {
  if (!window.supabase || !window.supabase.createClient) {
    throw new Error('Library Supabase JS belum termuat.');
  }
  const url = (state.settings.supabaseUrl || '').trim();
  const key = (state.settings.supabaseKey || '').trim();
  if (!url || !key) {
    throw new Error('SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY wajib diisi di menu Cloud Core.');
  }
  return window.supabase.createClient(url, key);
}

function setSupaLog(msg) {
  const el = document.getElementById('supaLogBox');
  if (el) el.textContent = `[${new Date().toLocaleTimeString('id-ID')}] ${msg}`;
}

export function renderSupabaseView() {
  document.getElementById('supaUrlInput').value = state.settings.supabaseUrl || '';
  document.getElementById('supaKeyInput').value = state.settings.supabaseKey || '';
  updateSyncBadges();
}

export async function testSupabaseConnection() {
  try {
    setSupaLog('Menguji koneksi ke public.fathur_life_os...');
    const client = getSupabaseClient();
    const { error } = await client.from('fathur_life_os').select('id').limit(1);
    if (error) {
      state.ui.syncStatus = 'error';
      updateSyncBadges();
      const msg = error.message || String(error);
      const isMissingTable = error.code === '42P01' || /does not exist|could not find the table/i.test(msg);
      if (isMissingTable) {
        setSupaLog(`Tabel belum siap: ${msg}. Jalankan SQL Setup di sebelah kanan.`);
        showToast('Tabel Supabase belum dibuat. Jalankan SQL Setup dulu.', 'error');
      } else {
        setSupaLog(`Koneksi ditolak (${error.code || 'ERROR'}): ${msg}`);
        showToast(`Gagal terhubung: ${msg}`, 'error');
      }
      return;
    }
    state.ui.syncStatus = 'synced';
    updateSyncBadges();
    setSupaLog('Berhasil terhubung ke public.fathur_life_os!');
    showToast('Koneksi Supabase berhasil!', 'success');
  } catch (err) {
    state.ui.syncStatus = 'error';
    updateSyncBadges();
    setSupaLog(`Gagal terhubung: ${err.message}`);
    showToast('Gagal terhubung ke Supabase.', 'error');
  }
}

export async function pushToSupabase() {
  try {
    setSupaLog('Mengirim data Fathur OS ke Supabase...');
    const client = getSupabaseClient();
    const { error } = await client.from('fathur_life_os').upsert(
      {
        id: 'fathur_main',
        subjects: state.subjects,
        grades: state.grades,
        goals: state.goals,
        settings: {
          targetAvg: state.settings.targetAvg,
          supportingWeight: state.settings.supportingWeight,
          theme: state.settings.theme,
          isSampleData: state.settings.isSampleData,
          tka: state.tka,
          aiChat: state.ui.aiChat
        },
        updated_at: new Date().toISOString()
      },
      { onConflict: 'id' }
    );
    if (error) {
      state.ui.syncStatus = 'error';
      updateSyncBadges();
      setSupaLog(`Push gagal: ${error.message}`);
      showToast('Push gagal — pastikan SQL Setup sudah dijalankan.', 'error');
      return;
    }
    state.ui.syncStatus = 'synced';
    updateSyncBadges();
    setSupaLog('Sinkronisasi berhasil disimpan ke Supabase.');
    showToast('Data tersinkron ke Supabase!', 'success');
  } catch (err) {
    state.ui.syncStatus = 'error';
    updateSyncBadges();
    setSupaLog(`Error: ${err.message}`);
    showToast('Terjadi kesalahan saat sinkronisasi.', 'error');
  }
}

export async function pullFromSupabase({ renderAll }) {
  try {
    setSupaLog('Mengambil data terbaru dari Supabase...');
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('fathur_life_os')
      .select('*')
      .eq('id', 'fathur_main')
      .maybeSingle();
    if (error) {
      state.ui.syncStatus = 'error';
      updateSyncBadges();
      setSupaLog(`Pull gagal: ${error.message}`);
      showToast('Gagal mengambil data cloud.', 'error');
      return;
    }
    if (!data) {
      setSupaLog('Cloud masih kosong. Lakukan Push ke Cloud terlebih dahulu.');
      showToast('Cloud masih kosong.', 'info');
      return;
    }
    if (Array.isArray(data.subjects) && data.subjects.length) state.subjects = data.subjects;
    if (data.grades && typeof data.grades === 'object') state.grades = data.grades;
    if (Array.isArray(data.goals)) state.goals = data.goals;
    if (data.settings) {
      state.settings.targetAvg = data.settings.targetAvg ?? state.settings.targetAvg;
      state.settings.supportingWeight = data.settings.supportingWeight ?? state.settings.supportingWeight;
      if (data.settings.theme) applyTheme(data.settings.theme);
      if (Array.isArray(data.settings.tka) && data.settings.tka.length) state.tka = data.settings.tka;
      if (Array.isArray(data.settings.aiChat) && data.settings.aiChat.length) state.ui.aiChat = data.settings.aiChat;
      state.settings.isSampleData = data.settings.isSampleData ?? false;
    }
    state.ui.syncStatus = 'synced';
    saveState();
    renderAll();
    setSupaLog(`Data berhasil ditarik dari cloud (${new Date(data.updated_at).toLocaleString('id-ID')}).`);
    showToast('Data cloud berhasil dimuat!', 'success');
  } catch (err) {
    state.ui.syncStatus = 'error';
    updateSyncBadges();
    setSupaLog(`Error: ${err.message}`);
    showToast('Gagal menarik data cloud.', 'error');
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('SQL berhasil disalin!', 'success');
  } catch (e) {
    showToast('Salin manual dari kotak SQL.', 'error');
  }
  ta.remove();
}

export function initSupabaseListeners({ renderAll }) {
  document.getElementById('quickSyncBtn').addEventListener('click', () => pushToSupabase());

  document.getElementById('saveSupaConfigBtn').addEventListener('click', () => {
    state.settings.supabaseUrl = document.getElementById('supaUrlInput').value.trim();
    state.settings.supabaseKey = document.getElementById('supaKeyInput').value.trim();
    saveState();
    testSupabaseConnection();
  });

  document.getElementById('pushSupaBtn').addEventListener('click', () => pushToSupabase());
  document.getElementById('pullSupaBtn').addEventListener('click', () => pullFromSupabase({ renderAll }));

  document.getElementById('copySqlBtn').addEventListener('click', () => {
    const sql = document.getElementById('sqlSchemaPre').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(sql)
        .then(() => showToast('SQL berhasil disalin!', 'success'))
        .catch(() => fallbackCopy(sql));
    } else {
      fallbackCopy(sql);
    }
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    // Ekspor data tanpa menyertakan kredensial sensitif Supabase Key
    const safeSettings = { ...state.settings };
    delete safeSettings.supabaseKey;
    const blob = new Blob(
      [
        JSON.stringify(
          {
            subjects: state.subjects,
            grades: state.grades,
            tka: state.tka,
            goals: state.goals,
            settings: safeSettings
          },
          null,
          2
        )
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fathur-life-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON berhasil diunduh.', 'success');
  });

  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!Array.isArray(parsed.subjects)) throw new Error('Format JSON tidak valid.');
        state.subjects = parsed.subjects;
        state.grades = parsed.grades || {};
        if (Array.isArray(parsed.tka) && parsed.tka.length) state.tka = parsed.tka;
        state.goals = Array.isArray(parsed.goals) ? parsed.goals : state.goals;
        if (parsed.settings) state.settings = Object.assign({}, state.settings, parsed.settings);
        state.settings.isSampleData = false;
        applyTheme(state.settings.theme);
        saveState();
        renderAll();
        showToast('Backup JSON berhasil diimpor!', 'success');
      } catch (err) {
        showToast('Gagal impor JSON: ' + err.message, 'error');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });
}
