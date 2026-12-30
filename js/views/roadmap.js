import { state, saveState } from '../state.js';
import { escapeHtml } from '../utils.js';
import { openConfirm, showToast, refreshIcons } from '../ui.js';

export function renderRoadmap() {
  const filter = state.ui.goalFilter;
  document.querySelectorAll('.goal-filter-btn').forEach((btn) => {
    if (btn.dataset.goalFilter === filter) {
      btn.className = 'goal-filter-btn px-3.5 py-1.5 rounded-full text-xs font-bold accent-btn text-white';
    } else {
      btn.className = 'goal-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-white';
    }
  });

  const list = filter === 'all' ? state.goals : state.goals.filter((g) => g.category === filter);
  const grid = document.getElementById('goalsGrid');
  if (!list.length) {
    grid.innerHTML =
      '<div class="col-span-full glass-card rounded-2xl p-8 text-center text-sm text-slate-400">Belum ada target pada kategori ini. Klik <strong>Tambah Target</strong>.</div>';
    return;
  }

  const catColors = {
    Kuliah: 'bg-sky-500/20 text-sky-300 border border-sky-400/30',
    Karir: 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/30',
    Pribadi: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
  };

  grid.innerHTML = list
    .map((g) => {
      const total = g.milestones.length;
      const done = g.milestones.filter((m) => m.done).length;
      const pct = total ? Math.round((done / total) * 100) : 0;

      const msHtml = g.milestones
        .map(
          (ms) => `
        <label class="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-800/50 cursor-pointer text-xs sm:text-sm">
          <input type="checkbox" ${ms.done ? 'checked' : ''} data-toggle-ms="${g.id}::${ms.id}" class="mt-0.5 w-4 h-4 rounded accent-indigo-500" />
          <span class="${ms.done ? 'line-through text-slate-500' : 'text-slate-200'}">${escapeHtml(ms.text)}</span>
        </label>
      `
        )
        .join('');

      return `
      <div class="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${catColors[g.category] || 'bg-slate-800 text-slate-300'}">${escapeHtml(g.category)}</span>
              <h3 class="font-bold text-white text-base mt-2">${escapeHtml(g.title)}</h3>
              <p class="text-xs text-slate-400 mt-0.5">Target Waktu: <strong class="text-slate-200">${escapeHtml(g.timeline)}</strong></p>
            </div>
            <button type="button" data-delete-goal="${g.id}" class="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/15" title="Hapus Target">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
          <div>
            <div class="flex justify-between text-xs font-bold mb-1">
              <span class="text-slate-400">Progres (${done}/${total})</span>
              <span class="font-mono-code text-indigo-300">${pct}%</span>
            </div>
            <div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div class="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-full transition-all duration-300" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="space-y-0.5 pt-1">${msHtml}</div>
        </div>
        <form data-add-ms-form="${g.id}" class="flex gap-2 pt-3 border-t border-slate-800">
          <input type="text" placeholder="Tambah langkah baru..." class="flex-1 px-3 py-1.5 text-xs rounded-xl bg-slate-950/70 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <button type="submit" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-bold transition-colors">Tambah</button>
        </form>
      </div>
    `;
    })
    .join('');

  refreshIcons();
}

export function initRoadmapListeners() {
  document.querySelectorAll('.goal-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ui.goalFilter = btn.dataset.goalFilter;
      renderRoadmap();
    });
  });

  document.getElementById('goalsGrid').addEventListener('change', (e) => {
    const key = e.target.dataset.toggleMs;
    if (!key) return;
    const [gid, mid] = key.split('::');
    const ms = state.goals.find((x) => x.id === gid)?.milestones.find((m) => m.id === mid);
    if (ms) {
      ms.done = e.target.checked;
      saveState();
      renderRoadmap();
    }
  });

  document.getElementById('goalsGrid').addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-delete-goal]');
    if (!delBtn) return;
    const gid = delBtn.dataset.deleteGoal;
    const g = state.goals.find((x) => x.id === gid);
    if (!g) return;
    openConfirm('Hapus Target?', `Target "${g.title}" akan dihapus.`, () => {
      state.goals = state.goals.filter((x) => x.id !== gid);
      saveState();
      renderRoadmap();
      showToast('Target dihapus.', 'info');
    });
  });

  document.getElementById('goalsGrid').addEventListener('submit', (e) => {
    const gid = e.target.dataset.addMsForm;
    if (!gid) return;
    e.preventDefault();
    const input = e.target.querySelector('input');
    const text = input.value.trim();
    if (!text) return;
    const g = state.goals.find((x) => x.id === gid);
    if (g) {
      g.milestones.push({ id: 'ms_' + Date.now(), text, done: false });
      saveState();
      renderRoadmap();
    }
  });

  document.getElementById('openAddGoalModalBtn').addEventListener('click', () => {
    document.getElementById('goalForm').reset();
    document.getElementById('goalModal').classList.remove('hidden');
  });
  const closeGoalModal = () => document.getElementById('goalModal').classList.add('hidden');
  document.getElementById('closeGoalModalBtn').addEventListener('click', closeGoalModal);
  document.getElementById('cancelGoalModalBtn').addEventListener('click', closeGoalModal);

  document.getElementById('goalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('goalTitleInput').value.trim();
    const category = document.getElementById('goalCategorySelect').value;
    const timeline = document.getElementById('goalTimelineInput').value.trim();
    const rawMs = document
      .getElementById('goalMilestonesInput')
      .value.split('\n')
      .map((x) => x.trim())
      .filter(Boolean);
    if (!title) return;
    const milestones = rawMs.length
      ? rawMs.map((t, i) => ({ id: `ms_${Date.now()}_${i}`, text: t, done: false }))
      : [{ id: `ms_${Date.now()}`, text: 'Langkah awal eksekusi target', done: false }];
    state.goals.unshift({ id: 'goal_' + Date.now(), title, category, timeline, milestones });
    saveState();
    closeGoalModal();
    renderRoadmap();
    showToast('Target roadmap baru ditambahkan!', 'success');
  });
}
