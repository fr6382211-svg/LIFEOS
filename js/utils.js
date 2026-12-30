import { state } from './state.js';

export function getValidScore(subjectId, sem) {
  const val = state.grades?.[subjectId]?.[sem];
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 && num <= 100 ? num : null;
}

export function getSubjectActiveSems(subject) {
  if (Array.isArray(subject.activeSems) && subject.activeSems.length) return subject.activeSems;
  return subject.category === 'peminatan' ? [3, 4, 5] : [1, 2, 3, 4, 5];
}

export function isSubjectActiveInSem(subject, semNum) {
  return getSubjectActiveSems(subject).includes(Number(semNum));
}

export function isSubjectPeminatanInSem(subject, semNum) {
  if (subject.peminatanFromSem3) return Number(semNum) >= 3;
  return subject.category === 'peminatan' && Number(semNum) >= 3;
}

export function calcSemesterStats(semNum, boostS5 = 0) {
  const all = [];
  const umum = [];
  const peminatan = [];
  const supporting = [];

  state.subjects.forEach((s) => {
    if (!isSubjectActiveInSem(s, semNum)) return;
    let score = getValidScore(s.id, semNum);
    if (score === null) return;
    if (semNum === 5 && boostS5 > 0) score = Math.min(100, score + boostS5);
    all.push(score);
    if (isSubjectPeminatanInSem(s, semNum)) peminatan.push(score);
    else umum.push(score);
    if (s.supporting) supporting.push(score);
  });

  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
  return {
    all: avg(all),
    umum: avg(umum),
    peminatan: avg(peminatan),
    supporting: avg(supporting),
    count: all.length
  };
}

export function calcSubjectStats(subject, boostS5 = 0) {
  const sems = getSubjectActiveSems(subject);
  const vals = [];
  sems.forEach((sem) => {
    let sc = getValidScore(subject.id, sem);
    if (sc !== null) {
      if (sem === 5 && boostS5 > 0) sc = Math.min(100, sc + boostS5);
      vals.push({ sem, val: sc });
    }
  });
  if (!vals.length) return { avg: null, trend: 0, min: null, max: null, count: 0 };
  const avg = vals.reduce((a, b) => a + b.val, 0) / vals.length;
  const trend = vals.length >= 2 ? vals[vals.length - 1].val - vals[0].val : 0;
  const nums = vals.map((v) => v.val);
  return { avg, trend, min: Math.min(...nums), max: Math.max(...nums), count: vals.length };
}

export function calcOverallMetrics(boostS5 = 0) {
  const semStats = [1, 2, 3, 4, 5].map((s) => calcSemesterStats(s, boostS5));
  const allScores = [];
  const peminatanScores = [];
  const supportingScores = [];
  const umumScores = [];

  state.subjects.forEach((subj) => {
    const sems = getSubjectActiveSems(subj);
    sems.forEach((sem) => {
      let sc = getValidScore(subj.id, sem);
      if (sc === null) return;
      if (sem === 5 && boostS5 > 0) sc = Math.min(100, sc + boostS5);
      allScores.push(sc);
      if (isSubjectPeminatanInSem(subj, sem)) peminatanScores.push(sc);
      else umumScores.push(sc);
      if (subj.supporting) supportingScores.push(sc);
    });
  });

  const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
  const overallAvg = mean(allScores);
  const peminatanAvg = mean(peminatanScores);
  const umumAvg = mean(umumScores);
  const supportingAvg = mean(supportingScores);

  const filledSems = semStats.filter((s) => s.all !== null);
  const overallTrend = filledSems.length >= 2 ? filledSems[filledSems.length - 1].all - filledSems[0].all : null;

  const ranked = state.subjects
    .map((s) => ({ ...s, stats: calcSubjectStats(s, boostS5) }))
    .filter((s) => s.stats.avg !== null)
    .sort((a, b) => b.stats.avg - a.stats.avg);

  const wSup = (state.settings.supportingWeight ?? 50) / 100;
  let weightedIndex = null;
  if (overallAvg !== null && supportingAvg !== null) {
    weightedIndex = overallAvg * (1 - wSup) + supportingAvg * wSup;
  } else if (overallAvg !== null) {
    weightedIndex = overallAvg;
  }

  return {
    semStats,
    overallAvg,
    peminatanAvg,
    umumAvg,
    supportingAvg,
    overallTrend,
    ranked,
    weightedIndex,
    totalEntries: allScores.length
  };
}

export function fmt(num) {
  return num === null || num === undefined || Number.isNaN(num) ? '—' : Number(num).toFixed(2);
}

export function getTkaPredikat(val, manualCat = 'auto') {
  const mapStyle = {
    Istimewa: { label: '★ Istimewa', cls: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35' },
    Baik:     { label: 'Baik', cls: 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/35' },
    Memadai:  { label: 'Memadai', cls: 'bg-amber-500/20 text-amber-300 border border-amber-400/35' },
    Kurang:   { label: 'Kurang', cls: 'bg-rose-500/20 text-rose-300 border border-rose-400/35' }
  };
  if (manualCat && manualCat !== 'auto' && mapStyle[manualCat]) return mapStyle[manualCat];
  if (val === null || val === undefined || val === '') {
    return { label: '—', cls: 'bg-slate-800 text-slate-500 border border-slate-700' };
  }
  const n = Number(val);
  if (n >= 725) return mapStyle.Istimewa;
  if (n > 600) return mapStyle.Baik;
  if (n > 400) return mapStyle.Memadai;
  return mapStyle.Kurang;
}

export function calcTkaStats() {
  const valid = (items) =>
    items
      .map((x) => (x.score === '' || x.score === null || x.score === undefined ? null : Number(x.score)))
      .filter((n) => n !== null && Number.isFinite(n));
  const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
  const allVals = valid(state.tka);
  const wajibVals = valid(state.tka.filter((x) => x.type === 'wajib'));
  const pilVals = valid(state.tka.filter((x) => x.type === 'pilihan'));
  return {
    all: mean(allVals),
    wajib: mean(wajibVals),
    pilihan: mean(pilVals),
    filledCount: allVals.length,
    totalCount: state.tka.length
  };
}

export function scoreBadgeClass(val) {
  if (val === null) return 'bg-slate-800 text-slate-500 border border-slate-700';
  if (val >= 90) return 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30';
  if (val >= 82) return 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30';
  if (val >= 75) return 'bg-amber-500/20 text-amber-300 border border-amber-400/30';
  return 'bg-rose-500/20 text-rose-300 border border-rose-400/30';
}

export function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}
