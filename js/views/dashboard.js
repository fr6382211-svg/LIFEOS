import { state, charts } from '../state.js';
import {
  calcOverallMetrics,
  calcSubjectStats,
  calcTkaStats,
  getTkaPredikat,
  getValidScore,
  isSubjectActiveInSem,
  fmt,
  escapeHtml
} from '../utils.js';

export function renderDashboard() {
  const m = calcOverallMetrics(0);
  document.getElementById('kpiOverallAvg').textContent = fmt(m.overallAvg);

  const trendEl = document.getElementById('kpiTrendBadge');
  if (m.overallTrend !== null) {
    const sign = m.overallTrend >= 0 ? '+' : '';
    trendEl.textContent = `${sign}${m.overallTrend.toFixed(2)} pts`;
    trendEl.className =
      m.overallTrend >= 0
        ? 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
        : 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30';
  } else {
    trendEl.textContent = 'Belum ada tren';
    trendEl.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400';
  }
  document.getElementById('kpiOverallSub').textContent = `${m.totalEntries} nilai terisi lintas semester`;

  const pemCount = state.subjects.filter((s) => s.category === 'peminatan').length;
  document.getElementById('kpiPeminatanAvg').textContent = fmt(m.peminatanAvg);
  document.getElementById('kpiPeminatanCount').textContent = `${pemCount} mapel`;

  if (m.ranked.length) {
    const best = m.ranked[0];
    const worst = m.ranked[m.ranked.length - 1];
    document.getElementById('kpiBestSubj').textContent = best.name;
    document.getElementById('kpiBestVal').textContent = fmt(best.stats.avg);
    document.getElementById('kpiWorstSubj').textContent = worst.name;
    document.getElementById('kpiWorstVal').textContent = fmt(worst.stats.avg);
  } else {
    document.getElementById('kpiBestSubj').textContent = 'Belum ada data';
    document.getElementById('kpiBestVal').textContent = '—';
    document.getElementById('kpiWorstSubj').textContent = 'Belum ada data';
    document.getElementById('kpiWorstVal').textContent = '—';
  }

  // Roadmap KPI + Power Ring
  let totalMs = 0;
  let doneMs = 0;
  state.goals.forEach((g) => {
    totalMs += g.milestones.length;
    doneMs += g.milestones.filter((x) => x.done).length;
  });
  const pct = totalMs ? Math.round((doneMs / totalMs) * 100) : 0;
  document.getElementById('kpiRoadmapPct').textContent = `${pct}%`;
  document.getElementById('kpiRoadmapCounts').textContent = `${doneMs}/${totalMs} milestone`;
  document.getElementById('kpiRoadmapBar').style.width = `${pct}%`;

  const powerScore = m.overallAvg !== null ? Math.round(m.overallAvg * 0.75 + pct * 0.25) : pct;
  const circ = 2 * Math.PI * 26;
  const offset = circ - (Math.min(100, powerScore) / 100) * circ;
  document.getElementById('powerRingCircle').style.strokeDashoffset = offset;
  document.getElementById('powerRingScore').textContent = m.overallAvg !== null ? powerScore : '—';

  const rankBadge = document.getElementById('osRankBadge');
  if (m.overallAvg === null) rankBadge.textContent = 'Initializing OS';
  else if (m.overallAvg >= 92) rankBadge.textContent = 'S-Tier Elite';
  else if (m.overallAvg >= 88) rankBadge.textContent = 'A-Tier Architect';
  else if (m.overallAvg >= 82) rankBadge.textContent = 'B-Tier Builder';
  else rankBadge.textContent = 'Rising Explorer';

  document.getElementById('chartTargetBadge').textContent = `Target: ${Number(state.settings.targetAvg).toFixed(1)}`;

  // Telemetry Semester Mini Grid
  document.getElementById('dashSemesterGrid').innerHTML = m.semStats
    .map(
      (st, idx) => `
    <div class="p-2.5 rounded-xl border ${idx >= 2 ? 'border-fuchsia-500/35 bg-fuchsia-950/25' : 'border-slate-700/70 bg-slate-900/60'}">
      <p class="text-[11px] font-bold text-slate-400">S${idx + 1}</p>
      <p class="text-sm sm:text-base font-black font-mono-code text-white mt-1">${fmt(st.all)}</p>
      <p class="text-[10px] ${idx >= 2 ? 'text-fuchsia-300 font-semibold' : 'text-slate-500'} mt-0.5">${idx >= 2 ? 'Peminatan' : 'Umum'}</p>
    </div>
  `
    )
    .join('');

  const insightEl = document.getElementById('dashInsightBox');
  if (m.overallAvg === null) {
    insightEl.innerHTML =
      'Sistem siap menerima input. Buka modul <strong class="text-indigo-300">Rapor</strong> untuk mengisi nilai Semester 1–5.';
  } else {
    const diffTarget = m.overallAvg - state.settings.targetAvg;
    const statusTxt =
      diffTarget >= 0
        ? `<span class="text-emerald-300 font-bold">melampaui target (${state.settings.targetAvg}) sebesar +${diffTarget.toFixed(2)} poin</span>`
        : `<span class="text-amber-300 font-bold">terpaut ${Math.abs(diffTarget).toFixed(2)} poin dari target (${state.settings.targetAvg})</span>`;
    const pemTxt =
      m.peminatanAvg !== null
        ? ` Rata-rata peminatan S3–S5: <strong class="text-fuchsia-300">${fmt(m.peminatanAvg)}</strong>.`
        : '';
    insightEl.innerHTML = `Rata-rata rapor keseluruhan <strong class="text-white">${fmt(m.overallAvg)}</strong>, ${statusTxt}.${pemTxt}`;
  }

  const goalsEl = document.getElementById('dashActiveGoals');
  goalsEl.innerHTML = !state.goals.length
    ? '<p class="text-xs text-slate-500">Belum ada target roadmap.</p>'
    : state.goals
        .slice(0, 3)
        .map((g) => {
          const t = g.milestones.length;
          const d = g.milestones.filter((x) => x.done).length;
          const p = t ? Math.round((d / t) * 100) : 0;
          return `
          <div class="p-3 rounded-xl bg-slate-900/70 border border-slate-700/60">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs sm:text-sm font-bold text-slate-100 truncate">${escapeHtml(g.title)}</span>
              <span class="text-xs font-mono-code font-bold text-indigo-300 shrink-0">${p}%</span>
            </div>
            <div class="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-full" style="width:${p}%"></div>
            </div>
            <p class="text-[11px] text-slate-400 mt-1">${escapeHtml(g.category)} • Target: ${escapeHtml(g.timeline)}</p>
          </div>
        `;
        })
        .join('');

  // TKA Strip on Dashboard
  const tkaSt = calcTkaStats();
  document.getElementById('dashTkaAvg').textContent = fmt(tkaSt.all);
  document.getElementById('dashTkaSplit').textContent = `${fmt(tkaSt.wajib)} / ${fmt(tkaSt.pilihan)}`;
  const tkaBadge = document.getElementById('dashTkaPredikatBadge');
  if (tkaSt.all !== null) {
    const pr = getTkaPredikat(tkaSt.all);
    tkaBadge.textContent = `${pr.label} (${tkaSt.filledCount}/${tkaSt.totalCount} mapel)`;
    tkaBadge.className = `text-[11px] font-bold px-2.5 py-0.5 rounded-full ${pr.cls}`;
  } else {
    tkaBadge.textContent = 'Belum Diisi';
    tkaBadge.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400';
  }

  renderDashboardCharts(m);
}

function renderDashboardCharts(m) {
  if (state.ui.activeView !== 'dashboard' || !window.Chart) return;

  const tickColor = '#94a3b8';
  const gridColor = 'rgba(148, 163, 184, 0.12)';

  const trendCtx = document.getElementById('trendChart');
  if (charts.trend) charts.trend.destroy();
  charts.trend = new window.Chart(trendCtx, {
    type: 'line',
    data: {
      labels: ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5'],
      datasets: [
        {
          label: 'Rata-Rata Semua Mapel',
          data: m.semStats.map((s) => (s.all !== null ? Number(s.all.toFixed(2)) : null)),
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(56, 189, 248, 0.15)',
          borderWidth: 3,
          tension: 0.35,
          fill: true,
          pointRadius: 5,
          pointBackgroundColor: '#38bdf8'
        },
        {
          label: 'Mapel Peminatan (S3–S5)',
          data: m.semStats.map((s, idx) => (idx >= 2 && s.peminatan !== null ? Number(s.peminatan.toFixed(2)) : null)),
          borderColor: '#e879f9',
          backgroundColor: 'transparent',
          borderWidth: 2.5,
          borderDash: [6, 4],
          tension: 0.35,
          pointRadius: 5,
          pointBackgroundColor: '#e879f9'
        },
        {
          label: 'Target Nilai',
          data: [1, 2, 3, 4, 5].map(() => Number(state.settings.targetAvg)),
          borderColor: '#fbbf24',
          borderWidth: 1.5,
          borderDash: [4, 4],
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#cbd5e1', boxWidth: 12, font: { size: 11 } } }
      },
      scales: {
        y: { suggestedMin: 70, suggestedMax: 100, ticks: { color: tickColor }, grid: { color: gridColor } },
        x: { ticks: { color: tickColor }, grid: { display: false } }
      }
    }
  });

  const barCtx = document.getElementById('subjectBarChart');
  if (charts.subjectBar) charts.subjectBar.destroy();
  const filter = state.ui.dashBarFilter;
  let items = [];
  if (filter === 'all') {
    items = state.subjects.map((s) => ({ name: s.name, val: calcSubjectStats(s).avg, cat: s.category }));
  } else if (filter === 'peminatan') {
    items = state.subjects
      .filter((s) => s.category === 'peminatan')
      .map((s) => ({ name: s.name, val: calcSubjectStats(s).avg, cat: s.category }));
  } else {
    const semNum = Number(filter);
    items = state.subjects
      .filter((s) => isSubjectActiveInSem(s, semNum))
      .map((s) => ({ name: s.name, val: getValidScore(s.id, semNum), cat: s.category }));
  }
  items = items.filter((x) => x.val !== null).sort((a, b) => b.val - a.val);

  charts.subjectBar = new window.Chart(barCtx, {
    type: 'bar',
    data: {
      labels: items.map((x) => (x.name.length > 16 ? x.name.slice(0, 15) + '…' : x.name)),
      datasets: [
        {
          label: 'Nilai',
          data: items.map((x) => Number(x.val.toFixed(2))),
          backgroundColor: items.map((x) => (x.cat === 'peminatan' ? '#c084fc' : '#38bdf8')),
          borderRadius: 6
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { min: 60, max: 100, ticks: { color: tickColor }, grid: { color: gridColor } },
        y: { ticks: { color: '#cbd5e1', font: { size: 11 } }, grid: { display: false } }
      }
    }
  });
}

export function initDashboardListeners({ switchView }) {
  document.getElementById('dashBarFilter').addEventListener('change', (e) => {
    state.ui.dashBarFilter = e.target.value;
    renderDashboard();
  });
  document.getElementById('heroOpenTkaBtn').addEventListener('click', () => {
    state.ui.activeSem = 'tka';
    switchView('rapor');
  });
  document.getElementById('dashOpenTkaBtn').addEventListener('click', () => {
    state.ui.activeSem = 'tka';
    switchView('rapor');
  });
}
