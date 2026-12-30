import { state, saveState } from '../state.js';
import { TKA_NAT_AVG_2026, TKA_PILIHAN_OPTIONS } from '../constants.js';
import {
  calcSemesterStats,
  calcSubjectStats,
  calcTkaStats,
  getTkaPredikat,
  getValidScore,
  isSubjectActiveInSem,
  isSubjectPeminatanInSem,
  scoreBadgeClass,
  fmt,
  escapeHtml
} from '../utils.js';
import { openConfirm, showToast, refreshIcons } from '../ui.js';

export function renderRapor() {
  const activeSem = state.ui.activeSem;
  document.querySelectorAll('.sem-tab').forEach((btn) => {
    btn.classList.toggle('tab-active', btn.dataset.sem === activeSem);
  });

  const singleBox = document.getElementById('singleSemesterContainer');
  const matrixBox = document.getElementById('matrixContainer');
  const tkaBox = document.getElementById('tkaContainer');
  const summaryBar = document.getElementById('semSummaryBar');

  if (activeSem === 'matrix') {
    singleBox.classList.add('hidden');
    summaryBar.classList.add('hidden');
    tkaBox.classList.add('hidden');
    matrixBox.classList.remove('hidden');
    renderMatrixTable();
    return;
  }

  if (activeSem === 'tka') {
    singleBox.classList.add('hidden');
    summaryBar.classList.add('hidden');
    matrixBox.classList.add('hidden');
    tkaBox.classList.remove('hidden');
    renderTkaView();
    return;
  }

  singleBox.classList.remove('hidden');
  summaryBar.classList.remove('hidden');
  matrixBox.classList.add('hidden');
  tkaBox.classList.add('hidden');

  const semNum = Number(activeSem);
  const st = calcSemesterStats(semNum);
  document.getElementById('semAvgTotal').textContent = fmt(st.all);
  document.getElementById('semAvgUmum').textContent = fmt(st.umum);
  document.getElementById('semAvgPeminatan').textContent = semNum >= 3 ? fmt(st.peminatan) : 'Khusus S3–S5';

  const activeSubjects = state.subjects.filter((s) => isSubjectActiveInSem(s, semNum));
  const umumList = activeSubjects.filter((s) => !isSubjectPeminatanInSem(s, semNum));
  const pemList = activeSubjects.filter((s) => isSubjectPeminatanInSem(s, semNum));

  document.getElementById('umumSubjectsList').innerHTML = umumList.length
    ? umumList.map((s) => renderSubjectRow(s, semNum)).join('')
    : '<p class="p-4 text-xs text-slate-500">Belum ada mapel umum.</p>';

  const pemCard = document.getElementById('peminatanSectionCard');
  const noPem = document.getElementById('noPeminatanNotice');
  if (semNum >= 3) {
    pemCard.classList.remove('hidden');
    noPem.classList.add('hidden');
    document.getElementById('peminatanSubjectsList').innerHTML = pemList.length
      ? pemList.map((s) => renderSubjectRow(s, semNum)).join('')
      : '<p class="p-4 text-xs text-slate-500">Belum ada mapel peminatan. Klik "Tambah Mapel".</p>';
  } else {
    pemCard.classList.add('hidden');
    noPem.classList.remove('hidden');
  }
  refreshIcons();
}

function renderSubjectRow(subject, semNum) {
  const val = getValidScore(subject.id, semNum);
  const avgAll = calcSubjectStats(subject).avg;
  return `
    <div class="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-800/40 transition-colors">
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-bold text-sm text-slate-100">${escapeHtml(subject.name)}</span>
          ${subject.supporting ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">★ Pendukung</span>' : ''}
        </div>
        <p class="text-[11px] text-slate-400 mt-0.5">Rata-rata lintas semester: <strong class="font-mono-code text-slate-200">${fmt(avgAll)}</strong></p>
      </div>
      <div class="flex items-center gap-2.5 shrink-0">
        <input
          type="number"
          min="0"
          max="100"
          step="0.5"
          placeholder="0–100"
          value="${val !== null ? val : ''}"
          data-subject-id="${subject.id}"
          data-sem="${semNum}"
          class="grade-input w-24 px-3 py-1.5 text-center font-mono-code font-bold text-sm rounded-xl bg-slate-950/80 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <span class="w-12 text-center py-1 rounded-lg text-xs font-extrabold ${scoreBadgeClass(val)}">
          ${val === null ? '—' : val >= 90 ? 'A' : val >= 82 ? 'B+' : val >= 75 ? 'B' : 'C'}
        </span>
        <button type="button" data-edit-subject="${subject.id}" class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/20" title="Edit Mapel">
          <i data-lucide="pencil" class="w-4 h-4"></i>
        </button>
        <button type="button" data-delete-subject="${subject.id}" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/20" title="Hapus Mapel">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `;
}

export function renderTkaView() {
  const st = calcTkaStats();
  document.getElementById('tkaAvgTotal').textContent = fmt(st.all);
  document.getElementById('tkaAvgWajib').textContent = fmt(st.wajib);
  document.getElementById('tkaAvgPilihan').textContent = fmt(st.pilihan);

  const renderTkaRow = (item) => {
    const val = item.score === '' || item.score === null || item.score === undefined ? null : Number(item.score);
    const pred = getTkaPredikat(val, item.manualCat || 'auto');
    const natAvg = TKA_NAT_AVG_2026[item.id] ?? null;

    let metaHtml = '';
    if (natAvg !== null) {
      if (val !== null) {
        const d = val - natAvg;
        const dCls = d >= 0 ? 'text-emerald-400' : 'text-amber-300';
        metaHtml = `Rerata Nasional 2026: <strong class="font-mono-code text-slate-300">${natAvg.toFixed(2)}</strong> <span class="font-mono-code font-bold ${dCls}">(${d >= 0 ? '+' : ''}${d.toFixed(2)})</span>`;
      } else {
        metaHtml = `Rerata Nasional 2026: <strong class="font-mono-code text-slate-300">${natAvg.toFixed(2)}</strong> • Batas Istimewa: 725.00`;
      }
    } else if (val !== null) {
      const gapIst = val - 725;
      metaHtml =
        gapIst >= 0
          ? `<span class="text-emerald-400 font-semibold">Memenuhi ambang Istimewa (+${gapIst.toFixed(2)} di atas 725.00)</span>`
          : `Jarak ke ambang Istimewa (725.00): <strong class="font-mono-code text-slate-300">${Math.abs(gapIst).toFixed(2)} pts</strong>`;
    } else {
      metaHtml =
        'Skala IRT 200.00–800.00 • Batas Predikat Istimewa: <strong class="font-mono-code text-emerald-300">725.00</strong>';
    }

    const pctBar = val !== null ? Math.max(0, Math.min(100, ((val - 200) / 600) * 100)) : 0;

    const nameControl =
      item.type === 'pilihan'
        ? `<select data-tka-name="${item.id}" class="tka-name-select bg-slate-900/90 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs sm:text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500">
            ${TKA_PILIHAN_OPTIONS.map((opt) => `<option value="${escapeHtml(opt.name)}" ${opt.name === item.name ? 'selected' : ''}>${escapeHtml(opt.name)}</option>`).join('')}
          </select>`
        : `<span class="font-bold text-sm text-slate-100">${escapeHtml(item.name)}</span>`;

    const curCat = item.manualCat || 'auto';
    return `
      <div class="px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-800/40 transition-colors">
        <div class="min-w-0 flex-1 space-y-1.5">
          <div class="flex items-center gap-2 flex-wrap">
            ${nameControl}
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${item.type === 'wajib' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-fuchsia-500/20 text-fuchsia-300'}">
              ${item.type === 'wajib' ? 'Wajib' : 'Pilihan'}
            </span>
          </div>
          <p class="text-[11px] text-slate-400">${metaHtml}</p>
          <div class="w-full max-w-xs h-1.5 bg-slate-800 rounded-full overflow-hidden relative">
            <div class="h-full bg-gradient-to-r from-cyan-400 to-fuchsia-400 rounded-full transition-all" style="width:${pctBar}%"></div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <input
            type="number"
            min="200"
            max="800"
            step="0.01"
            placeholder="200–800"
            value="${val !== null ? val : ''}"
            data-tka-score="${item.id}"
            class="tka-score-input w-28 px-3 py-1.5 text-center font-mono-code font-bold text-sm rounded-xl bg-slate-950/80 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <select data-tka-cat="${item.id}" class="tka-cat-select bg-slate-900/90 border border-slate-700 rounded-xl px-2 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400" title="Sesuaikan dengan kategori di sertifikat TKA">
            <option value="auto" ${curCat === 'auto' ? 'selected' : ''}>Auto</option>
            <option value="Istimewa" ${curCat === 'Istimewa' ? 'selected' : ''}>Istimewa</option>
            <option value="Baik" ${curCat === 'Baik' ? 'selected' : ''}>Baik</option>
            <option value="Memadai" ${curCat === 'Memadai' ? 'selected' : ''}>Memadai</option>
            <option value="Kurang" ${curCat === 'Kurang' ? 'selected' : ''}>Kurang</option>
          </select>
          <span class="min-w-[86px] text-center px-2.5 py-1 rounded-lg text-xs font-extrabold ${pred.cls}">
            ${pred.label}
          </span>
        </div>
      </div>
    `;
  };

  document.getElementById('tkaWajibList').innerHTML = state.tka
    .filter((x) => x.type === 'wajib')
    .map(renderTkaRow)
    .join('');
  document.getElementById('tkaPilihanList').innerHTML = state.tka
    .filter((x) => x.type === 'pilihan')
    .map(renderTkaRow)
    .join('');
}

function renderMatrixTable() {
  document.getElementById('matrixTableBody').innerHTML = state.subjects
    .map((s) => {
      const st = calcSubjectStats(s);
      const cells = [1, 2, 3, 4, 5]
        .map((sem) => {
          if (!isSubjectActiveInSem(s, sem)) {
            return '<td class="py-2.5 px-3 text-center text-slate-600 bg-slate-950/40">—</td>';
          }
          const v = getValidScore(s.id, sem);
          return `<td class="py-2.5 px-3 text-center font-mono-code font-semibold ${v !== null ? 'text-slate-100' : 'text-slate-600'}">${v !== null ? v : '·'}</td>`;
        })
        .join('');
      return `
      <tr class="hover:bg-slate-800/40">
        <td class="py-2.5 px-4 font-bold text-slate-100">${escapeHtml(s.name)} ${s.supporting ? '<span class="text-amber-400">★</span>' : ''}</td>
        <td class="py-2.5 px-3 text-center">
          <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${s.category === 'peminatan' ? 'bg-fuchsia-500/20 text-fuchsia-300' : 'bg-slate-800 text-slate-300'}">
            ${s.category === 'peminatan' ? 'Peminatan' : 'Umum'}
          </span>
        </td>
        ${cells}
        <td class="py-2.5 px-4 text-right font-mono-code font-extrabold text-sky-300">${fmt(st.avg)}</td>
      </tr>
    `;
    })
    .join('');
}

export function initRaporListeners({ renderAll }) {
  document.querySelectorAll('.sem-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ui.activeSem = btn.dataset.sem;
      renderRapor();
    });
  });

  // TKA inputs & pilihan selector
  document.getElementById('tkaContainer').addEventListener('input', (e) => {
    if (!e.target.classList.contains('tka-score-input')) return;
    const tid = e.target.dataset.tkaScore;
    const item = state.tka.find((x) => x.id === tid);
    if (!item) return;
    const raw = e.target.value.trim();
    if (raw === '') {
      item.score = '';
    } else {
      let num = Number(raw);
      if (num > 800) {
        num = 800;
        e.target.value = 800;
      }
      if (num < 0) {
        num = 0;
        e.target.value = 0;
      }
      item.score = num;
    }
    saveState();
    const st = calcTkaStats();
    document.getElementById('tkaAvgTotal').textContent = fmt(st.all);
    document.getElementById('tkaAvgWajib').textContent = fmt(st.wajib);
    document.getElementById('tkaAvgPilihan').textContent = fmt(st.pilihan);
  });

  document.getElementById('tkaContainer').addEventListener('change', (e) => {
    if (e.target.classList.contains('tka-name-select')) {
      const tid = e.target.dataset.tkaName;
      const item = state.tka.find((x) => x.id === tid);
      if (!item) return;
      const opt = TKA_PILIHAN_OPTIONS.find((o) => o.name === e.target.value);
      item.name = e.target.value;
      item.linkedSubjectId = opt ? opt.linkedSubjectId : '';
      saveState();
      renderTkaView();
    } else if (e.target.classList.contains('tka-cat-select')) {
      const tid = e.target.dataset.tkaCat;
      const item = state.tka.find((x) => x.id === tid);
      if (!item) return;
      item.manualCat = e.target.value;
      saveState();
      renderTkaView();
    } else if (e.target.classList.contains('tka-score-input')) {
      const tid = e.target.dataset.tkaScore;
      const item = state.tka.find((x) => x.id === tid);
      if (item && item.score !== '' && Number(item.score) < 200) {
        item.score = 200;
        saveState();
      }
      renderTkaView();
    }
  });

  document.getElementById('resetTkaBtn').addEventListener('click', () => {
    openConfirm('Kosongkan Nilai TKA?', 'Seluruh angka nilai TKA akan dikosongkan.', () => {
      state.tka.forEach((x) => {
        x.score = '';
      });
      saveState();
      renderAll();
      showToast('Nilai TKA berhasil dikosongkan.', 'info');
    });
  });

  document.getElementById('view-rapor').addEventListener('input', (e) => {
    if (!e.target.classList.contains('grade-input')) return;
    const sid = e.target.dataset.subjectId;
    const sem = Number(e.target.dataset.sem);
    const raw = e.target.value.trim();
    if (!state.grades[sid]) state.grades[sid] = {};
    if (raw === '') {
      delete state.grades[sid][sem];
    } else {
      let num = Number(raw);
      if (num > 100) {
        num = 100;
        e.target.value = 100;
      }
      if (num < 0) {
        num = 0;
        e.target.value = 0;
      }
      state.grades[sid][sem] = num;
    }
    state.settings.isSampleData = false;
    saveState();
    const st = calcSemesterStats(sem);
    document.getElementById('semAvgTotal').textContent = fmt(st.all);
    document.getElementById('semAvgUmum').textContent = fmt(st.umum);
    document.getElementById('semAvgPeminatan').textContent = sem >= 3 ? fmt(st.peminatan) : 'Khusus S3–S5';
  });

  document.getElementById('view-rapor').addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-subject]');
    if (editBtn) {
      const subj = state.subjects.find((s) => s.id === editBtn.dataset.editSubject);
      if (!subj) return;
      document.getElementById('subjectModalTitle').textContent = 'Edit Mata Pelajaran';
      document.getElementById('editSubjectId').value = subj.id;
      document.getElementById('subjectNameInput').value = subj.name;
      document.getElementById('subjectCategorySelect').value = subj.category;
      document.getElementById('subjectSupportingCheck').checked = !!subj.supporting;
      document.getElementById('subjectModal').classList.remove('hidden');
      return;
    }
    const delBtn = e.target.closest('[data-delete-subject]');
    if (delBtn) {
      const sid = delBtn.dataset.deleteSubject;
      const subj = state.subjects.find((s) => s.id === sid);
      if (!subj) return;
      openConfirm('Hapus Mata Pelajaran?', `Mapel "${subj.name}" dan seluruh nilainya akan dihapus.`, () => {
        state.subjects = state.subjects.filter((s) => s.id !== sid);
        delete state.grades[sid];
        saveState();
        renderAll();
        showToast(`Mapel "${subj.name}" dihapus.`, 'info');
      });
    }
  });

  document.getElementById('clearAllGradesBtn').addEventListener('click', () => {
    openConfirm('Reset Semua Nilai?', 'Seluruh angka nilai dari Semester 1–5 akan dikosongkan.', () => {
      state.grades = {};
      state.settings.isSampleData = false;
      saveState();
      renderAll();
      showToast('Semua nilai direset.', 'info');
    });
  });

  // Subject Modal
  document.getElementById('openAddSubjectModalBtn').addEventListener('click', () => {
    document.getElementById('subjectModalTitle').textContent = 'Tambah Mata Pelajaran';
    document.getElementById('editSubjectId').value = '';
    document.getElementById('subjectNameInput').value = '';
    document.getElementById('subjectCategorySelect').value = Number(state.ui.activeSem) >= 3 ? 'peminatan' : 'umum';
    document.getElementById('subjectSupportingCheck').checked = false;
    document.getElementById('subjectModal').classList.remove('hidden');
  });
  const closeSubjModal = () => document.getElementById('subjectModal').classList.add('hidden');
  document.getElementById('closeSubjectModalBtn').addEventListener('click', closeSubjModal);
  document.getElementById('cancelSubjectModalBtn').addEventListener('click', closeSubjModal);
  document.getElementById('subjectForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('editSubjectId').value;
    const name = document.getElementById('subjectNameInput').value.trim();
    const category = document.getElementById('subjectCategorySelect').value;
    const supporting = document.getElementById('subjectSupportingCheck').checked;
    if (!name) return;
    const activeSems = category === 'peminatan' ? [3, 4, 5] : [1, 2, 3, 4, 5];
    if (editId) {
      const s = state.subjects.find((x) => x.id === editId);
      if (s) {
        s.name = name;
        s.category = category;
        s.supporting = supporting;
        if (!Array.isArray(s.activeSems)) s.activeSems = activeSems;
      }
      showToast('Mapel diperbarui.', 'success');
    } else {
      state.subjects.push({ id: 'subj_' + Date.now(), name, category, activeSems, supporting });
      showToast('Mapel ditambahkan.', 'success');
    }
    saveState();
    closeSubjModal();
    renderAll();
  });
}
