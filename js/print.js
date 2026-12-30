import { state } from './state.js';
import { TKA_NAT_AVG_2026 } from './constants.js';
import {
  calcOverallMetrics,
  calcSubjectStats,
  calcTkaStats,
  getTkaPredikat,
  getValidScore,
  isSubjectActiveInSem,
  fmt,
  escapeHtml
} from './utils.js';
import { calcMajorMatches } from './views/advisor.js';

export function printAcademicReport() {
  const m = calcOverallMetrics(0);
  const tka = calcTkaStats();
  const majors = calcMajorMatches().slice(0, 5);
  const nowStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  let totalMs = 0;
  let doneMs = 0;
  state.goals.forEach((g) => {
    totalMs += g.milestones.length;
    doneMs += g.milestones.filter((x) => x.done).length;
  });
  const roadmapPct = totalMs ? Math.round((doneMs / totalMs) * 100) : 0;
  const powerScore = m.overallAvg !== null ? Math.round(m.overallAvg * 0.75 + roadmapPct * 0.25) : roadmapPct;

  const gradeLetter = (v) => (v === null ? '—' : v >= 90 ? 'A' : v >= 82 ? 'B+' : v >= 75 ? 'B' : 'C');

  const subjectRows = state.subjects
    .map((s, idx) => {
      const st = calcSubjectStats(s);
      const cells = [1, 2, 3, 4, 5]
        .map((sem) => {
          if (!isSubjectActiveInSem(s, sem)) return '<td class="center muted">—</td>';
          const v = getValidScore(s.id, sem);
          return `<td class="center mono">${v !== null ? v : '·'}</td>`;
        })
        .join('');
      const tr = st.trend;
      const trStr = st.count >= 2 ? `${tr > 0 ? '+' : ''}${tr.toFixed(1)}` : '—';
      return `
        <tr>
          <td class="center">${idx + 1}</td>
          <td><strong>${escapeHtml(s.name)}</strong> ${s.supporting ? '<span class="star">★</span>' : ''}</td>
          <td class="center">${s.category === 'peminatan' ? 'Peminatan' : 'Umum'}</td>
          ${cells}
          <td class="center mono">${st.min !== null ? `${st.min}–${st.max}` : '—'}</td>
          <td class="center mono ${tr > 0 ? 'pos' : tr < 0 ? 'neg' : ''}">${trStr}</td>
          <td class="right mono"><strong>${fmt(st.avg)}</strong></td>
          <td class="center"><strong>${gradeLetter(st.avg)}</strong></td>
        </tr>`;
    })
    .join('');

  const semCards = m.semStats
    .map(
      (s, idx) => `
      <div class="sem-box">
        <div class="sem-title">Semester ${idx + 1}</div>
        <div class="sem-val">${fmt(s.all)}</div>
        <div class="sem-sub">Umum: ${fmt(s.umum)}${idx >= 2 ? ` • Pem: ${fmt(s.peminatan)}` : ''}</div>
      </div>`
    )
    .join('');

  const tkaRows = state.tka
    .map((item) => {
      const val = item.score === '' || item.score === null || item.score === undefined ? null : Number(item.score);
      const pred = getTkaPredikat(val, item.manualCat || 'auto');
      const nat = TKA_NAT_AVG_2026[item.id] ?? null;
      const diffStr = nat !== null && val !== null ? `${val - nat >= 0 ? '+' : ''}${(val - nat).toFixed(2)}` : '—';
      return `
        <tr>
          <td><strong>${escapeHtml(item.name)}</strong></td>
          <td class="center">${item.type === 'wajib' ? 'Wajib' : 'Pilihan'}</td>
          <td class="right mono"><strong>${val !== null ? val.toFixed(2) : '—'}</strong></td>
          <td class="right mono">${nat !== null ? nat.toFixed(2) : '—'}</td>
          <td class="right mono">${diffStr}</td>
          <td class="center"><strong>${escapeHtml(pred.label.replace('★ ', ''))}</strong></td>
        </tr>`;
    })
    .join('');

  const majorRows = majors
    .map(
      (mj, i) => `
      <tr>
        <td class="center">${i + 1}</td>
        <td><strong>${escapeHtml(mj.name)}</strong><br/><span class="muted">${escapeHtml(mj.cluster)} • ${escapeHtml(mj.supportingLabel)}</span></td>
        <td class="right mono"><strong>${fmt(mj.supAvg)}</strong></td>
        <td class="right mono"><strong>${mj.matchScore}%</strong></td>
        <td class="center">${escapeHtml(mj.tier.label)}</td>
      </tr>`
    )
    .join('');

  const roadmapHtml = state.goals
    .map((g) => {
      const d = g.milestones.filter((x) => x.done).length;
      const t = g.milestones.length;
      const p = t ? Math.round((d / t) * 100) : 0;
      const ms = g.milestones.map((x) => `<li>${x.done ? '☑' : '☐'} ${escapeHtml(x.text)}</li>`).join('');
      return `
        <div class="goal-box">
          <div class="goal-head"><strong>${escapeHtml(g.title)}</strong> <span>${escapeHtml(g.category)} • ${escapeHtml(g.timeline)} (${d}/${t} = ${p}%)</span></div>
          <ul>${ms}</ul>
        </div>`;
    })
    .join('');

  const win = window.open('', '_blank', 'width=960,height=760');
  if (!win) {
    alert('Popup diblokir browser. Izinkan popup untuk mencetak laporan.');
    return;
  }

  win.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan Akademik Lengkap — Muhammad Fathur Rahman</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #0f172a; margin: 0; padding: 24px; background: #fff; font-size: 12px; line-height: 1.45; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
    .header h1 { margin: 0; font-size: 20px; letter-spacing: -0.3px; }
    .header p { margin: 3px 0 0; color: #475569; font-size: 11px; }
    .meta-right { text-align: right; font-size: 11px; color: #334155; }
    .kpi-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 16px; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; background: #f8fafc; }
    .kpi-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; }
    .kpi-val { font-size: 17px; font-weight: 800; margin-top: 2px; font-family: Consolas, monospace; }
    .kpi-sub { font-size: 10px; color: #64748b; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.4px; margin: 18px 0 8px; padding-bottom: 4px; border-bottom: 1px solid #cbd5e1; color: #1e293b; }
    .sem-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 14px; }
    .sem-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 8px; text-align: center; }
    .sem-title { font-size: 10px; font-weight: 700; color: #64748b; }
    .sem-val { font-size: 15px; font-weight: 800; font-family: Consolas, monospace; margin: 2px 0; }
    .sem-sub { font-size: 9.5px; color: #64748b; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 7px; }
    th { background: #f1f5f9; font-weight: 700; color: #1e293b; }
    .center { text-align: center; }
    .right { text-align: right; }
    .mono { font-family: Consolas, monospace; }
    .muted { color: #94a3b8; font-size: 10px; }
    .star { color: #d97706; font-weight: 700; }
    .pos { color: #059669; font-weight: 700; }
    .neg { color: #dc2626; font-weight: 700; }
    .goal-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; break-inside: avoid; }
    .goal-head { display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 4px; }
    .goal-box ul { margin: 0; padding-left: 16px; list-style: none; }
    .goal-box li { font-size: 11px; margin: 2px 0; }
    .print-bar { display: flex; gap: 8px; justify-content: flex-end; margin-bottom: 14px; }
    .btn { padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; cursor: pointer; font-weight: 700; font-size: 12px; }
    .btn-primary { background: #4f46e5; color: #fff; border-color: #4f46e5; }
    @media print {
      body { padding: 10px; }
      .print-bar { display: none; }
      h2 { break-after: avoid; }
      tr { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="btn btn-primary" onclick="window.print()">🖨️ Cetak / Simpan PDF</button>
    <button class="btn" onclick="window.close()">Tutup</button>
  </div>

  <div class="header">
    <div>
      <h1>LAPORAN AKADEMIK & ROADMAP — FATHUR LIFE OS</h1>
      <p><strong>Nama:</strong> Muhammad Fathur Rahman &nbsp;|&nbsp; <strong>Periode:</strong> Rapor Semester 1–5 & TKA</p>
    </div>
    <div class="meta-right">
      <div><strong>Dicetak:</strong> ${escapeHtml(nowStr)}</div>
      <div><strong>Life OS Score:</strong> ${powerScore} / 100</div>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">Rata-Rata Total</div>
      <div class="kpi-val">${fmt(m.overallAvg)}</div>
      <div class="kpi-sub">Tren: ${m.overallTrend !== null ? (m.overallTrend >= 0 ? '+' : '') + m.overallTrend.toFixed(2) : '—'} pts</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Peminatan (S3–S5)</div>
      <div class="kpi-val">${fmt(m.peminatanAvg)}</div>
      <div class="kpi-sub">Umum: ${fmt(m.umumAvg)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Indeks SNBP (★)</div>
      <div class="kpi-val">${fmt(m.weightedIndex)}</div>
      <div class="kpi-sub">Bobot ★ ${state.settings.supportingWeight}% • Target ${Number(state.settings.targetAvg).toFixed(1)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Rata-Rata TKA</div>
      <div class="kpi-val">${fmt(tka.all)}</div>
      <div class="kpi-sub">Wajib ${fmt(tka.wajib)} / Pil ${fmt(tka.pilihan)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Progres Roadmap</div>
      <div class="kpi-val">${roadmapPct}%</div>
      <div class="kpi-sub">${doneMs}/${totalMs} milestone selesai</div>
    </div>
  </div>

  <h2>1. Ringkasan Rata-Rata Per Semester (S1–S5)</h2>
  <div class="sem-grid">${semCards}</div>

  <h2>2. Detail Nilai Lengkap Semua Mata Pelajaran (★ = Mapel Pendukung Seleksi)</h2>
  <table>
    <thead>
      <tr>
        <th class="center">No</th>
        <th>Mata Pelajaran</th>
        <th class="center">Kategori</th>
        <th class="center">S1</th>
        <th class="center">S2</th>
        <th class="center">S3</th>
        <th class="center">S4</th>
        <th class="center">S5</th>
        <th class="center">Rentang</th>
        <th class="center">Tren</th>
        <th class="right">Rata-Rata</th>
        <th class="center">Predikat</th>
      </tr>
    </thead>
    <tbody>${subjectRows}</tbody>
  </table>

  <h2>3. Detail Nilai Tes Kemampuan Akademik (TKA — Skala IRT 200–800)</h2>
  <table>
    <thead>
      <tr>
        <th>Mata Uji TKA</th>
        <th class="center">Jenis</th>
        <th class="right">Skor TKA</th>
        <th class="right">Rerata Nasional 2026</th>
        <th class="right">Selisih</th>
        <th class="center">Predikat</th>
      </tr>
    </thead>
    <tbody>${tkaRows}</tbody>
  </table>

  <h2>4. Top 5 Rekomendasi Jurusan Berdasarkan Nilai</h2>
  <table>
    <thead>
      <tr>
        <th class="center">Rank</th>
        <th>Jurusan & Mapel Pendukung</th>
        <th class="right">Rata-Rata Pendukung</th>
        <th class="right">Kecocokan</th>
        <th class="center">Kategori</th>
      </tr>
    </thead>
    <tbody>${majorRows}</tbody>
  </table>

  <h2>5. Target & Roadmap Kehidupan</h2>
  ${roadmapHtml || '<p class="muted">Belum ada target roadmap.</p>'}
</body>
</html>`);
  win.document.close();
}
