import { state, charts, saveState } from '../state.js';
import { calcOverallMetrics, scoreBadgeClass, fmt, escapeHtml } from '../utils.js';

export function renderAnalisis() {
  const cur = calcOverallMetrics(0);
  const proj = calcOverallMetrics(state.ui.simBoostS5);
  const target = Number(state.settings.targetAvg);

  document.getElementById('simTargetSlider').value = target;
  document.getElementById('simTargetLabel').textContent = target.toFixed(1);
  document.getElementById('simBoostS5Slider').value = state.ui.simBoostS5;
  document.getElementById('simBoostS5Label').textContent = `+${Number(state.ui.simBoostS5).toFixed(1)} poin`;
  document.getElementById('simWeightSlider').value = state.settings.supportingWeight;
  document.getElementById('simWeightLabel').textContent = `${state.settings.supportingWeight}%`;

  document.getElementById('simCurrentIndex').textContent = fmt(cur.weightedIndex);
  document.getElementById('simProjectedIndex').textContent = fmt(proj.weightedIndex);

  const gapEl = document.getElementById('simGapText');
  const adviceEl = document.getElementById('simAdviceText');
  if (proj.weightedIndex === null) {
    gapEl.textContent = '—';
    adviceEl.textContent = 'Masukkan nilai rapor terlebih dahulu untuk menjalankan simulasi indeks seleksi.';
  } else {
    const diff = proj.weightedIndex - target;
    gapEl.textContent = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}`;
    gapEl.className =
      diff >= 0
        ? 'text-xl font-black font-mono-code text-emerald-400 mt-1'
        : 'text-xl font-black font-mono-code text-amber-300 mt-1';
    adviceEl.innerHTML =
      diff >= 0
        ? `Proyeksi indeks seleksi (<strong class="text-emerald-300">${fmt(proj.weightedIndex)}</strong>) sudah melampaui target <strong class="text-white">${target.toFixed(1)}</strong> dengan bobot pendukung ${state.settings.supportingWeight}%.`
        : `Masih butuh sekitar <strong class="text-amber-300">+${Math.abs(diff).toFixed(2)} poin</strong> untuk menembus target <strong class="text-white">${target.toFixed(1)}</strong>. Prioritaskan mapel bertanda ★ (Pendukung).`;
  }

  const rankEl = document.getElementById('rankingList');
  rankEl.innerHTML = !cur.ranked.length
    ? '<p class="p-5 text-sm text-slate-500">Belum ada data nilai untuk dianalisis.</p>'
    : cur.ranked
        .map((item, i) => {
          const tr = item.stats.trend;
          const trTxt = tr > 0 ? `▲ +${tr.toFixed(1)}` : tr < 0 ? `▼ ${tr.toFixed(1)}` : '• Stabil';
          const trCls = tr > 0 ? 'text-emerald-400' : tr < 0 ? 'text-rose-400' : 'text-slate-500';
          return `
          <div class="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-800/40">
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${i < 3 ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-400/40' : 'bg-slate-800 text-slate-400'}">${i + 1}</span>
              <div class="min-w-0">
                <p class="text-sm font-bold text-slate-100 truncate">${escapeHtml(item.name)} ${item.supporting ? '<span class="text-amber-400">★</span>' : ''}</p>
                <p class="text-[11px] text-slate-400">${item.category === 'peminatan' ? 'Peminatan (S3–S5)' : 'Umum (S1–S5)'} • Rentang ${item.stats.min}–${item.stats.max}</p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <span class="inline-block px-2.5 py-0.5 rounded-lg text-xs font-mono-code font-extrabold ${scoreBadgeClass(item.stats.avg)}">${fmt(item.stats.avg)}</span>
              <p class="text-[11px] font-semibold mt-0.5 ${trCls}">${trTxt}</p>
            </div>
          </div>
        `;
        })
        .join('');

  const weakEl = document.getElementById('weaknessActionList');
  if (cur.ranked.length >= 3) {
    weakEl.innerHTML = cur.ranked
      .slice(-3)
      .reverse()
      .map(
        (b) => `
      <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-between">
        <span class="text-slate-200"><strong>${escapeHtml(b.name)}</strong> ${b.supporting ? '<span class="text-amber-300">(★ Pendukung)</span>' : ''}</span>
        <span class="font-mono-code font-extrabold text-rose-300">${fmt(b.stats.avg)}</span>
      </div>
    `
      )
      .join('');
  } else {
    weakEl.innerHTML = '<p class="text-slate-500">Isi minimal 3 mapel untuk melihat prioritas evaluasi.</p>';
  }

  if (state.ui.activeView === 'analisis' && window.Chart) {
    const radarCtx = document.getElementById('radarChart');
    if (charts.radar) charts.radar.destroy();
    const topForRadar = cur.ranked.slice(0, 8);
    charts.radar = new window.Chart(radarCtx, {
      type: 'radar',
      data: {
        labels: topForRadar.map((x) => (x.name.length > 13 ? x.name.slice(0, 12) + '…' : x.name)),
        datasets: [
          {
            label: 'Rata-Rata Nilai',
            data: topForRadar.map((x) => Number(x.stats.avg.toFixed(2))),
            backgroundColor: 'rgba(192, 132, 252, 0.25)',
            borderColor: '#e879f9',
            pointBackgroundColor: '#38bdf8',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            min: 60,
            max: 100,
            angleLines: { color: 'rgba(148,163,184,0.18)' },
            grid: { color: 'rgba(148,163,184,0.18)' },
            pointLabels: { color: '#cbd5e1', font: { size: 10 } },
            ticks: { display: false }
          }
        }
      }
    });

    const ctx = document.getElementById('categoryCompareChart');
    if (charts.categoryCompare) charts.categoryCompare.destroy();
    charts.categoryCompare = new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Mapel Umum', 'Peminatan (S3–S5)', 'Pendukung (★)', 'Target Akhir'],
        datasets: [
          {
            label: 'Rata-Rata',
            data: [
              cur.umumAvg ? Number(cur.umumAvg.toFixed(2)) : 0,
              cur.peminatanAvg ? Number(cur.peminatanAvg.toFixed(2)) : 0,
              cur.supportingAvg ? Number(cur.supportingAvg.toFixed(2)) : 0,
              target
            ],
            backgroundColor: ['#38bdf8', '#c084fc', '#fbbf24', '#34d399'],
            borderRadius: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 60, max: 100, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.12)' } },
          x: { ticks: { color: '#cbd5e1', font: { size: 11 } }, grid: { display: false } }
        }
      }
    });
  }
}

export function initAnalisisListeners() {
  document.getElementById('simTargetSlider').addEventListener('input', (e) => {
    state.settings.targetAvg = Number(e.target.value);
    saveState();
    renderAnalisis();
  });
  document.getElementById('simBoostS5Slider').addEventListener('input', (e) => {
    state.ui.simBoostS5 = Number(e.target.value);
    renderAnalisis();
  });
  document.getElementById('simWeightSlider').addEventListener('input', (e) => {
    state.settings.supportingWeight = Number(e.target.value);
    saveState();
    renderAnalisis();
  });
}
