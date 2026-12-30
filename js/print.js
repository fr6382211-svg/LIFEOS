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
import { getCampusBenchmarkForMajor } from './campusData.js?v=3.2';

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

  const gradeBadge = (v) => {
    if (v === null) return '<span class="pill pill-muted">—</span>';
    if (v >= 90) return '<span class="pill pill-emerald">A</span>';
    if (v >= 82) return '<span class="pill pill-indigo">B+</span>';
    if (v >= 75) return '<span class="pill pill-amber">B</span>';
    return '<span class="pill pill-rose">C</span>';
  };

  const tkaBadge = (label) => {
    const clean = label.replace('★ ', '');
    if (clean === 'Istimewa') return '<span class="pill pill-emerald">★ Istimewa</span>';
    if (clean === 'Baik') return '<span class="pill pill-cyan">Baik</span>';
    if (clean === 'Memadai') return '<span class="pill pill-amber">Memadai</span>';
    if (clean === 'Kurang') return '<span class="pill pill-rose">Kurang</span>';
    return '<span class="pill pill-muted">—</span>';
  };

  const subjectRows = state.subjects
    .map((s, idx) => {
      const st = calcSubjectStats(s);
      const cells = [1, 2, 3, 4, 5]
        .map((sem) => {
          if (!isSubjectActiveInSem(s, sem)) return '<td class="center muted">—</td>';
          const v = getValidScore(s.id, sem);
          return `<td class="center mono ${v !== null && v >= 90 ? 'score-high' : ''}">${v !== null ? v : '·'}</td>`;
        })
        .join('');
      const tr = st.trend;
      const trStr = st.count >= 2 ? `${tr > 0 ? '+' : ''}${tr.toFixed(1)}` : '—';
      const trCls = tr > 0 ? 'pos' : tr < 0 ? 'neg' : 'muted';
      return `
        <tr>
          <td class="center muted">${idx + 1}</td>
          <td>
            <span class="subj-name">${escapeHtml(s.name)}</span>
            ${s.supporting ? '<span class="star-pill">★ Pendukung</span>' : ''}
          </td>
          <td class="center">
            <span class="pill ${s.category === 'peminatan' ? 'pill-fuchsia' : 'pill-slate'}">
              ${s.category === 'peminatan' ? 'Peminatan' : 'Umum'}
            </span>
          </td>
          ${cells}
          <td class="center mono muted">${st.min !== null ? `${st.min}–${st.max}` : '—'}</td>
          <td class="center mono ${trCls}">${trStr}</td>
          <td class="right mono"><strong>${fmt(st.avg)}</strong></td>
          <td class="center">${gradeBadge(st.avg)}</td>
        </tr>`;
    })
    .join('');

  const semCards = m.semStats
    .map(
      (s, idx) => `
      <div class="sem-card ${idx >= 2 ? 'sem-card-accent' : ''}">
        <div class="sem-top">
          <span class="sem-label">Semester ${idx + 1}</span>
          <span class="sem-tag">${idx >= 2 ? 'Peminatan' : 'Umum'}</span>
        </div>
        <div class="sem-val">${fmt(s.all)}</div>
        <div class="sem-sub">Umum ${fmt(s.umum)}${idx >= 2 ? ` · Pem ${fmt(s.peminatan)}` : ''}</div>
      </div>`
    )
    .join('');

  const tkaRows = state.tka
    .map((item) => {
      const val = item.score === '' || item.score === null || item.score === undefined ? null : Number(item.score);
      const pred = getTkaPredikat(val, item.manualCat || 'auto');
      const nat = TKA_NAT_AVG_2026[item.id] ?? null;
      const diff = nat !== null && val !== null ? val - nat : null;
      const diffStr = diff !== null ? `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}` : '—';
      const diffCls = diff === null ? 'muted' : diff >= 0 ? 'pos' : 'neg';
      return `
        <tr>
          <td><strong>${escapeHtml(item.name)}</strong></td>
          <td class="center">
            <span class="pill ${item.type === 'wajib' ? 'pill-cyan' : 'pill-fuchsia'}">
              ${item.type === 'wajib' ? 'Wajib' : 'Pilihan'}
            </span>
          </td>
          <td class="right mono"><strong>${val !== null ? val.toFixed(2) : '—'}</strong></td>
          <td class="right mono muted">${nat !== null ? nat.toFixed(2) : '—'}</td>
          <td class="right mono ${diffCls}">${diffStr}</td>
          <td class="center">${tkaBadge(pred.label)}</td>
        </tr>`;
    })
    .join('');

  const majorRows = majors
    .map(
      (mj, i) => `
      <tr>
        <td class="center"><span class="rank-dot ${i === 0 ? 'rank-1' : ''}">${i + 1}</span></td>
        <td>
          <strong>${escapeHtml(mj.name)}</strong>
          <div class="muted">${escapeHtml(mj.cluster)} · ${escapeHtml(mj.supportingLabel)}</div>
        </td>
        <td class="right mono"><strong>${fmt(mj.supAvg)}</strong></td>
        <td class="right mono"><strong class="match-pct">${mj.matchScore}%</strong></td>
        <td class="center"><span class="pill ${mj.matchScore >= 88 ? 'pill-emerald' : 'pill-indigo'}">${escapeHtml(mj.tier.label)}</span></td>
      </tr>`
    )
    .join('');

  const userRefScore = m.weightedIndex ?? m.overallAvg ?? 0;

  const parseMinRapor = (rangeStr) => {
    const match = String(rangeStr || '').match(/(\d+(?:\.\d+)?)/);
    return match ? Number(match[1]) : 90;
  };

  const chanceBadge = (rangeStr) => {
    if (!userRefScore) return '<span class="pill pill-muted">—</span>';
    const minReq = parseMinRapor(rangeStr);
    const gap = userRefScore - minReq;
    if (gap >= 0) return '<span class="pill pill-emerald">Peluang Tinggi</span>';
    if (gap >= -2.0) return '<span class="pill pill-amber">Kompetitif</span>';
    return '<span class="pill pill-rose">Sangat Ketat</span>';
  };

  const sortByFit = (list) =>
    [...list].sort((a, b) => {
      const gapA = userRefScore - parseMinRapor(a.rapor);
      const gapB = userRefScore - parseMinRapor(b.rapor);
      // Prioritaskan kampus yang paling realistis/sesuai nilai user terlebih dahulu
      return gapB - gapA;
    });

  const renderCampusRows = (list) =>
    sortByFit(list)
      .map(
        (c, i) => `
      <tr>
        <td class="center"><span class="rank-dot ${i < 3 ? 'rank-1' : ''}">${i + 1}</span></td>
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td class="center mono">${c.tampung}</td>
        <td class="center mono muted">${c.peminat.toLocaleString('id-ID')}</td>
        <td class="center"><span class="pill pill-indigo mono">${escapeHtml(c.rasio)}</span></td>
        <td class="center mono"><strong>${escapeHtml(c.rapor)}</strong></td>
        <td class="center mono muted">${escapeHtml(c.utbk)}</td>
        <td class="center">${chanceBadge(c.rapor)}</td>
      </tr>`
      )
      .join('');

  const allMajorCampusSections = majors
    .map((mj, idx) => {
      const bench = getCampusBenchmarkForMajor(mj.id);
      return `
      <div class="sec-head" style="break-before: page;">
        <span class="sec-num">${5 + idx}</span>
        <h2 class="sec-title">Pemetaan Kampus #${idx + 1}: ${escapeHtml(mj.name)} (Kecocokan ${mj.matchScore}%)</h2>
        <div class="sec-line"></div>
      </div>
      <p class="muted" style="margin: -4px 2px 8px; color: #334155;">Diurutkan dari peluang paling sesuai dengan nilaimu (<strong>Rata-rata Rapor ${fmt(m.overallAvg)}</strong> · <strong>Indeks SNBP ${fmt(m.weightedIndex)}</strong>).</p>

      <div style="font-size:10.5px;font-weight:800;color:#4338ca;margin:8px 0 4px;text-transform:uppercase;letter-spacing:0.4px;">Top 10 Kampus Negeri (PTN)</div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th class="center">No</th>
              <th>Perguruan Tinggi Negeri (PTN)</th>
              <th class="center">Tampung</th>
              <th class="center">Peminat</th>
              <th class="center">Rasio</th>
              <th class="center">Est. Rapor</th>
              <th class="center">Est. UTBK</th>
              <th class="center">Peluangmu</th>
            </tr>
          </thead>
          <tbody>${renderCampusRows(bench.ptn)}</tbody>
        </table>
      </div>

      <div style="font-size:10.5px;font-weight:800;color:#a21caf;margin:12px 0 4px;text-transform:uppercase;letter-spacing:0.4px;">Top 10 Kampus Swasta (PTS)</div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th class="center">No</th>
              <th>Perguruan Tinggi Swasta (PTS)</th>
              <th class="center">Kuota</th>
              <th class="center">Peminat</th>
              <th class="center">Rasio</th>
              <th class="center">Est. Rapor</th>
              <th class="center">Jalur / UTBK</th>
              <th class="center">Peluangmu</th>
            </tr>
          </thead>
          <tbody>${renderCampusRows(bench.pts)}</tbody>
        </table>
      </div>`;
    })
    .join('');

  const win = window.open('', '_blank', 'width=980,height=800');
  if (!win) {
    alert('Popup diblokir browser. Izinkan popup untuk mencetak laporan.');
    return;
  }

  win.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan Akademik — Muhammad Fathur Rahman</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap');
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 28px 32px;
      background: #f8fafc;
      font-size: 11.5px;
      line-height: 1.45;
    }
    .sheet {
      max-width: 900px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 18px;
      padding: 28px 32px;
      box-shadow: 0 12px 40px -12px rgba(15, 23, 42, 0.12);
      border: 1px solid #e2e8f0;
    }
    .print-bar {
      max-width: 900px;
      margin: 0 auto 14px;
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    .btn {
      padding: 8px 16px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      cursor: pointer;
      font-weight: 600;
      font-size: 12px;
      font-family: inherit;
    }
    .btn-primary {
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: #ffffff;
      border: none;
      box-shadow: 0 4px 14px -3px rgba(79, 70, 229, 0.45);
    }

    /* Minimalist Editorial Hero Header */
    .hero {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 18px 22px;
      border-radius: 14px;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%);
      color: #ffffff;
      margin-bottom: 18px;
    }
    .hero-left { display: flex; align-items: center; gap: 14px; }
    .avatar {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: linear-gradient(135deg, #38bdf8, #a855f7);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 17px;
      letter-spacing: -0.5px;
      color: #ffffff;
      flex-shrink: 0;
    }
    .hero-eyebrow {
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 1.4px;
      color: #a5b4fc;
      font-weight: 700;
    }
    .hero h1 {
      margin: 2px 0 0;
      font-size: 19px;
      font-weight: 800;
      letter-spacing: -0.4px;
    }
    .hero-sub {
      margin: 2px 0 0;
      font-size: 11px;
      color: #cbd5e1;
    }
    .hero-right { text-align: right; font-size: 10.5px; color: #cbd5e1; }
    .hero-date { font-weight: 700; color: #ffffff; font-size: 11px; }

    /* 4 Minimalist KPI Cards */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 18px;
    }
    .kpi {
      border: 1px solid #e2e8f0;
      border-top: 3px solid #6366f1;
      border-radius: 12px;
      padding: 10px 12px;
      background: #ffffff;
    }
    .kpi-fuchsia { border-top-color: #a855f7; }
    .kpi-amber { border-top-color: #f59e0b; }
    .kpi-cyan { border-top-color: #06b6d4; }
    .kpi-label { font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; font-weight: 700; }
    .kpi-val { font-size: 20px; font-weight: 800; margin-top: 3px; font-family: 'JetBrains Mono', monospace; color: #0f172a; }
    .kpi-sub { font-size: 10px; color: #64748b; margin-top: 2px; }

    /* Section Headings */
    .sec-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 18px 0 10px;
    }
    .sec-num {
      width: 20px;
      height: 20px;
      border-radius: 6px;
      background: #eef2ff;
      color: #4f46e5;
      font-weight: 800;
      font-size: 10.5px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .sec-title {
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: #1e293b;
      margin: 0;
    }
    .sec-line { flex: 1; height: 1px; background: #e2e8f0; }

    /* Semester Strip */
    .sem-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      margin-bottom: 6px;
    }
    .sem-card {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 8px 10px;
      background: #f8fafc;
    }
    .sem-card-accent {
      background: #faf5ff;
      border-color: #e9d5ff;
    }
    .sem-top { display: flex; justify-content: space-between; align-items: center; }
    .sem-label { font-size: 10px; font-weight: 700; color: #475569; }
    .sem-tag { font-size: 8.5px; font-weight: 700; color: #7c3aed; text-transform: uppercase; }
    .sem-val { font-size: 16px; font-weight: 800; font-family: 'JetBrains Mono', monospace; color: #0f172a; margin: 3px 0 1px; }
    .sem-sub { font-size: 9px; color: #64748b; }

    /* Clean Minimalist Tables */
    .table-wrap {
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 6px;
    }
    table { width: 100%; border-collapse: collapse; font-size: 10.8px; }
    thead th {
      background: #f8fafc;
      color: #475569;
      font-weight: 700;
      font-size: 9.8px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      padding: 7px 8px;
      border-bottom: 1px solid #e2e8f0;
    }
    tbody td {
      padding: 6px 8px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }
    tbody tr:nth-child(even) { background: #fcfcfd; }
    tbody tr:last-child td { border-bottom: none; }
    .center { text-align: center; }
    .right { text-align: right; }
    .mono { font-family: 'JetBrains Mono', monospace; }
    .muted { color: #94a3b8; font-size: 9.8px; }
    .subj-name { font-weight: 600; color: #0f172a; }
    .score-high { color: #059669; font-weight: 700; }
    .pos { color: #059669; font-weight: 700; }
    .neg { color: #e11d48; font-weight: 700; }
    .match-pct { color: #4f46e5; font-size: 12px; }

    /* Minimalist Pills & Badges */
    .pill {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 700;
    }
    .pill-emerald { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .pill-indigo { background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; }
    .pill-fuchsia { background: #fdf4ff; color: #a21caf; border: 1px solid #f0abfc; }
    .pill-cyan { background: #ecfeff; color: #0e7490; border: 1px solid #a5f3fc; }
    .pill-amber { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
    .pill-rose { background: #fff1f2; color: #be123c; border: 1px solid #fecdd3; }
    .pill-slate { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
    .pill-muted { background: #f8fafc; color: #94a3b8; }
    .star-pill {
      display: inline-block;
      margin-left: 4px;
      padding: 1px 5px;
      border-radius: 999px;
      background: #fffbeb;
      color: #b45309;
      border: 1px solid #fde68a;
      font-size: 8.5px;
      font-weight: 700;
    }
    .rank-dot {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: 999px;
      background: #f1f5f9;
      color: #475569;
      font-weight: 800;
      font-size: 10px;
    }
    .rank-1 { background: #4f46e5; color: #ffffff; }

    .footer {
      margin-top: 18px;
      padding-top: 10px;
      border-top: 1px dashed #cbd5e1;
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      color: #64748b;
    }

    @media print {
      body { padding: 0; background: #ffffff; }
      .sheet { box-shadow: none; border: none; padding: 12px 16px; max-width: 100%; border-radius: 0; }
      .print-bar { display: none; }
      .sec-head { break-after: avoid; }
      tr { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="btn btn-primary" onclick="window.print()">🖨️ Cetak / Simpan PDF</button>
    <button class="btn" onclick="window.close()">Tutup</button>
  </div>

  <div class="sheet">
    <div class="hero">
      <div class="hero-left">
        <div class="avatar">FR</div>
        <div>
          <div class="hero-eyebrow">Fathur Life OS v2.0 · Transkrip Akademik</div>
          <h1>Muhammad Fathur Rahman</h1>
          <div class="hero-sub">Laporan Nilai Rapor Semester 1–5, TKA (IRT 200–800) & Pemetaan Jurusan</div>
        </div>
      </div>
      <div class="hero-right">
        <div class="hero-date">${escapeHtml(nowStr)}</div>
        <div>Target: ${Number(state.settings.targetAvg).toFixed(1)} · Bobot ★ ${state.settings.supportingWeight}%</div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">Rata-Rata Total</div>
        <div class="kpi-val">${fmt(m.overallAvg)}</div>
        <div class="kpi-sub">Tren ${m.overallTrend !== null ? (m.overallTrend >= 0 ? '+' : '') + m.overallTrend.toFixed(2) : '—'} pts</div>
      </div>
      <div class="kpi kpi-fuchsia">
        <div class="kpi-label">Peminatan S3–S5</div>
        <div class="kpi-val">${fmt(m.peminatanAvg)}</div>
        <div class="kpi-sub">Mapel Umum: ${fmt(m.umumAvg)}</div>
      </div>
      <div class="kpi kpi-amber">
        <div class="kpi-label">Indeks SNBP (★)</div>
        <div class="kpi-val">${fmt(m.weightedIndex)}</div>
        <div class="kpi-sub">Pendukung: ${fmt(m.supportingAvg)}</div>
      </div>
      <div class="kpi kpi-cyan">
        <div class="kpi-label">Rata-Rata TKA</div>
        <div class="kpi-val">${fmt(tka.all)}</div>
        <div class="kpi-sub">Wajib ${fmt(tka.wajib)} · Pil ${fmt(tka.pilihan)}</div>
      </div>
    </div>

    <div class="sec-head">
      <span class="sec-num">1</span>
      <h2 class="sec-title">Ringkasan Per Semester (S1–S5)</h2>
      <div class="sec-line"></div>
    </div>
    <div class="sem-grid">${semCards}</div>

    <div class="sec-head">
      <span class="sec-num">2</span>
      <h2 class="sec-title">Detail Nilai Semua Mata Pelajaran</h2>
      <div class="sec-line"></div>
    </div>
    <div class="table-wrap">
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
    </div>

    <div class="sec-head">
      <span class="sec-num">3</span>
      <h2 class="sec-title">Detail Nilai TKA (Skala IRT 200–800)</h2>
      <div class="sec-line"></div>
    </div>
    <div class="table-wrap">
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
    </div>

    <div class="sec-head">
      <span class="sec-num">4</span>
      <h2 class="sec-title">Top 5 Rekomendasi Jurusan</h2>
      <div class="sec-line"></div>
    </div>
    <div class="table-wrap">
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
    </div>

    ${allMajorCampusSections}
    <p class="muted" style="margin: 8px 2px 0;">* Sumber acuan daya tampung & tren peminat PTN: <strong>SIDATA SNPMB BPPP (snpmb.bppp.kemdikbud.go.id)</strong> jalur SNBP. Karena SNPMB & PTN secara resmi tidak mempublikasikan nilai rapor minimum (passing grade), kisaran rapor/UTBK di atas merupakan rentang referensi pelamar lolos tahun sebelumnya. Selalu cek kuota final tahun berjalan di portal resmi SNPMB & PMB masing-masing kampus.</p>

    <div class="footer">
      <span>Fathur Life OS v2.0 — Personal Operating System</span>
      <span>Dokumen Laporan Akademik Pribadi · Dicetak ${escapeHtml(nowStr)}</span>
    </div>
  </div>
</body>
</html>`);
  win.document.close();
}
