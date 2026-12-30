import { APP_CONFIG } from '../config.js';
import { MAJOR_PROFILES } from '../constants.js';
import { state, saveState, getLocalAiKey, setLocalAiKey } from '../state.js';
import { calcOverallMetrics, calcSubjectStats, calcTkaStats, fmt, escapeHtml } from '../utils.js';
import { showToast } from '../ui.js';

export function calcMajorMatches() {
  const overall = calcOverallMetrics(0).overallAvg || 85;
  return MAJOR_PROFILES.map((mp) => {
    const scores = [];
    const details = [];
    mp.supportingIds.forEach((sid) => {
      const subj = state.subjects.find((s) => s.id === sid);
      if (!subj) return;
      const st = calcSubjectStats(subj);
      if (st.avg !== null) {
        scores.push(st.avg);
        details.push({ name: subj.name, avg: st.avg });
      }
    });
    const supAvg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : overall;
    const matchScore = Math.min(99, Math.round(supAvg * 0.65 + overall * 0.35));
    let tier = { label: 'Alternatif', cls: 'bg-slate-800 text-slate-300 border border-slate-700' };
    if (matchScore >= 88) tier = { label: 'Sangat Cocok', cls: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35' };
    else if (matchScore >= 85) tier = { label: 'Potensial Kuat', cls: 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/35' };
    return { ...mp, supAvg, matchScore, details, tier };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

export function renderAdvisor() {
  const key = getLocalAiKey();
  document.getElementById('aiBaseUrlInput').value = state.settings.aiBaseUrl || APP_CONFIG.defaultAiBaseUrl;
  document.getElementById('aiModelSelect').value = state.settings.aiModel || APP_CONFIG.defaultAiModel;
  document.getElementById('aiApiKeyInput').value = key;
  document.getElementById('aiActiveModelLabel').textContent = state.settings.aiModel || APP_CONFIG.defaultAiModel;

  const badge = document.getElementById('aiKeyStatusBadge');
  if (key) {
    badge.textContent = 'API Key Tersimpan Lokal';
    badge.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30';
  } else {
    badge.textContent = 'Mode Analisis Lokal (API Key Kosong)';
    badge.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30';
  }

  const mf = state.ui.majorFilter;
  document.querySelectorAll('.major-filter-btn').forEach((btn) => {
    if (btn.dataset.majorFilter === mf) {
      btn.className = 'major-filter-btn px-3 py-1.5 rounded-full text-xs font-bold accent-btn text-white';
    } else {
      btn.className = 'major-filter-btn px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-white';
    }
  });

  const matches = calcMajorMatches().filter((m) => mf === 'all' || m.cluster === mf);
  document.getElementById('majorRecommendationsGrid').innerHTML = matches
    .map(
      (m, idx) => `
    <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-3 border-l-4 ${idx === 0 ? 'border-l-emerald-400' : 'border-l-indigo-400/70'}">
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${m.tier.cls}">${m.tier.label}</span>
            <span class="text-[11px] text-slate-400 font-semibold">${escapeHtml(m.cluster)}</span>
          </div>
          <h4 class="font-extrabold text-white text-base mt-1">${escapeHtml(m.name)}</h4>
          <p class="text-xs text-slate-400 mt-0.5">${escapeHtml(m.note)}</p>
        </div>
        <div class="sm:text-right shrink-0">
          <p class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Kecocokan</p>
          <p class="text-2xl font-black font-mono-code text-emerald-300">${m.matchScore}%</p>
        </div>
      </div>

      <div class="flex flex-wrap gap-1.5">
        ${m.details
          .map(
            (d) => `
          <span class="px-2 py-0.5 rounded-lg bg-slate-900/80 border border-slate-700/70 text-[11px] text-slate-300">
            ${escapeHtml(d.name)}: <strong class="font-mono-code text-sky-300">${fmt(d.avg)}</strong>
          </span>
        `
          )
          .join('')}
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
        <p class="text-[11px] text-slate-400"><strong class="text-slate-300">Karir:</strong> ${escapeHtml(m.careers)}</p>
        <button type="button" data-ask-major="${escapeHtml(m.name)}" class="px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/35 text-indigo-200 text-xs font-bold shrink-0 transition-colors">
          Tanya AI →
        </button>
      </div>
    </div>
  `
    )
    .join('');

  renderAiChatMessages();
}

function formatInlineMarkdown(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono-code text-[11px]">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em class="italic text-slate-200">$1</em>');
}

function renderMarkdown(md) {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      html += '<hr class="my-3 border-slate-700/70" />';
      i++;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const parseRow = (r) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2; // skip header & separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      html += `
        <div class="my-2.5 overflow-x-auto rounded-xl border border-slate-700/70">
          <table class="w-full text-left border-collapse text-[11px] sm:text-xs">
            <thead>
              <tr class="bg-slate-800/80 border-b border-slate-700/70 text-indigo-200">
                ${headers.map((h) => `<th class="py-2 px-2.5 font-bold">${formatInlineMarkdown(h)}</th>`).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              ${rows
                .map(
                  (r) =>
                    `<tr class="hover:bg-slate-800/40">${r
                      .map((c) => `<td class="py-1.5 px-2.5 text-slate-200">${formatInlineMarkdown(c)}</td>`)
                      .join('')}</tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>`;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      html += `<h4 class="font-extrabold text-indigo-200 text-xs sm:text-sm mt-3 mb-1">${formatInlineMarkdown(trimmed.slice(4))}</h4>`;
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      html += `<h3 class="font-extrabold text-white text-sm sm:text-base mt-3.5 mb-1.5 pb-1 border-b border-slate-700/60">${formatInlineMarkdown(trimmed.slice(3))}</h3>`;
      i++;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      html += `<h2 class="font-black text-white text-base sm:text-lg mt-2 mb-2">${formatInlineMarkdown(trimmed.slice(2))}</h2>`;
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      html += `<blockquote class="my-2 pl-3 py-1.5 pr-2 border-l-2 border-amber-400 bg-amber-500/10 rounded-r-lg text-amber-100/90 text-xs">${formatInlineMarkdown(trimmed.slice(2))}</blockquote>`;
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      html += '<ul class="list-disc pl-4 my-1.5 space-y-1 text-slate-200">';
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        html += `<li>${formatInlineMarkdown(lines[i].trim().replace(/^[-*•]\s+/, ''))}</li>`;
        i++;
      }
      html += '</ul>';
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      html += '<ol class="list-decimal pl-4 my-1.5 space-y-1 text-slate-200">';
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        html += `<li>${formatInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`;
        i++;
      }
      html += '</ol>';
      continue;
    }

    // Regular paragraph
    html += `<p class="my-1.5 leading-relaxed">${formatInlineMarkdown(trimmed)}</p>`;
    i++;
  }

  return html;
}

export function renderAiChatMessages() {
  const box = document.getElementById('aiChatMessages');
  box.innerHTML = state.ui.aiChat
    .map((msg) => {
      const isUser = msg.role === 'user';
      return `
      <div class="flex ${isUser ? 'justify-end' : 'justify-start'}">
        <div class="max-w-[92%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${isUser ? 'accent-btn text-white font-medium whitespace-pre-line' : 'bg-slate-900/90 border border-slate-700/70 text-slate-200'}">
          ${isUser ? escapeHtml(msg.text) : renderMarkdown(msg.text)}
        </div>
      </div>
    `;
    })
    .join('');

  if (state.ui.aiLoading) {
    box.innerHTML += `
      <div class="flex justify-start">
        <div class="rounded-2xl px-3.5 py-2.5 bg-slate-900/85 border border-slate-700/70 text-indigo-300 text-xs font-mono-code animate-pulse">
          Menganalisis data rapor & jurusan...
        </div>
      </div>
    `;
  }
  box.scrollTop = box.scrollHeight;
}

function buildAcademicContextPrompt() {
  const m = calcOverallMetrics(0);
  const tka = calcTkaStats();
  const majors = calcMajorMatches()
    .map((x) => `  - ${x.name} [${x.cluster}]: kecocokan ${x.matchScore}% (rata-rata pendukung ${fmt(x.supAvg)})`)
    .join('\n');

  const semSummary = m.semStats
    .map((s, idx) => `  - Semester ${idx + 1}: Total ${fmt(s.all)} | Umum ${fmt(s.umum)} | Peminatan ${idx >= 2 ? fmt(s.peminatan) : '—'} (${s.count} mapel)`)
    .join('\n');

  const subjectDetails = state.subjects
    .map((subj) => {
      const st = calcSubjectStats(subj);
      const perSem = [1, 2, 3, 4, 5]
        .map((sem) => {
          const v = state.grades?.[subj.id]?.[sem];
          return v !== undefined && v !== '' && v !== null ? `S${sem}:${v}` : null;
        })
        .filter(Boolean)
        .join(', ');
      return `  - ${subj.name} [${subj.category}${subj.supporting ? ', ★ Pendukung' : ''}]: rata-rata ${fmt(st.avg)} (tren ${st.trend >= 0 ? '+' : ''}${st.trend.toFixed(1)}) | ${perSem || 'belum ada nilai'}`;
    })
    .join('\n');

  const tkaDetails = state.tka
    .map((item) => {
      const val = item.score === '' || item.score === null || item.score === undefined ? 'belum diisi' : item.score;
      return `  - ${item.name} (${item.type}): ${val} (kategori: ${item.manualCat || 'auto'})`;
    })
    .join('\n');

  const roadmapDetails = state.goals.length
    ? state.goals
        .map((g) => {
          const done = g.milestones.filter((ms) => ms.done).length;
          const total = g.milestones.length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          const msList = g.milestones.map((ms) => `    [${ms.done ? 'x' : ' '}] ${ms.text}`).join('\n');
          return `  - ${g.title} (${g.category}, target: ${g.timeline}, progres: ${done}/${total} = ${pct}%)\n${msList}`;
        })
        .join('\n')
    : '  - Belum ada target roadmap.';

  return `Kamu adalah Fathur AI Advisor di dalam Fathur Life OS v2.0. Kamu memiliki akses PENUH ke seluruh data akademik, nilai per semester, TKA, simulasi SNBP, rekomendasi jurusan, dan roadmap milik Muhammad Fathur Rahman.

=== RINGKASAN UTAMA ===
- Rata-rata Rapor S1–S5: ${fmt(m.overallAvg)} (Tren: ${m.overallTrend !== null ? (m.overallTrend >= 0 ? '+' : '') + m.overallTrend.toFixed(2) : '—'})
- Rata-rata Mapel Umum: ${fmt(m.umumAvg)} | Peminatan S3–S5: ${fmt(m.peminatanAvg)} | Pendukung (★): ${fmt(m.supportingAvg)}
- Target Rata-rata: ${Number(state.settings.targetAvg).toFixed(1)} | Bobot Pendukung: ${state.settings.supportingWeight}% | Indeks Seleksi Tertimbang: ${fmt(m.weightedIndex)}

=== RATA-RATA PER SEMESTER ===
${semSummary}

=== DETAIL NILAI SEMUA MATA PELAJARAN (S1–S5) ===
${subjectDetails}

=== NILAI TKA (SKALA IRT 200–800, ISTIMEWA >= 725) ===
- Rata-rata Total: ${fmt(tka.all)} | Wajib: ${fmt(tka.wajib)} | Pilihan: ${fmt(tka.pilihan)}
${tkaDetails}

=== SEMUA REKOMENDASI JURUSAN ===
${majors}

=== TARGET & ROADMAP KEHIDUPAN ===
${roadmapDetails}

Instruksi: Jawab personal untuk Fathur dalam Bahasa Indonesia yang jelas, konkret, terstruktur, dan langsung merujuk pada angka/data aslinya di atas.`;
}

function buildLocalFallbackReply(userText) {
  const m = calcOverallMetrics(0);
  const topMajors = calcMajorMatches().slice(0, 3);
  const best = m.ranked[0];
  const worst = m.ranked[m.ranked.length - 1];
  return (
    `[Analisis Lokal Fathur OS — tempel API key di Pengaturan API AI untuk jawaban langsung dari ${state.settings.aiModel}]\n\n` +
    `Berdasarkan data rapor aslimu (Rata-rata ${fmt(m.overallAvg)}, Peminatan ${fmt(m.peminatanAvg)}):\n` +
    `1. Top 3 Jurusan paling cocok: ${topMajors.map((x) => `${x.name} (${x.matchScore}%)`).join(', ')}.\n` +
    `2. Kekuatan utama: ${best ? `${best.name} (${fmt(best.stats.avg)})` : '—'}. Prioritas perbaikan Semester 5: ${worst ? `${worst.name} (${fmt(worst.stats.avg)})` : '—'}.\n` +
    `3. Untuk pertanyaanmu ("${userText.slice(0, 70)}${userText.length > 70 ? '...' : ''}"), fokuskan menjaga tren naik di Semester 5 terutama pada mapel pendukung ★ serta lengkapi nilai TKA (target Istimewa ≥ 725,00).`
  );
}

export async function sendAiMessage(userText) {
  const text = userText.trim();
  if (!text || state.ui.aiLoading) return;
  state.ui.aiChat.push({ role: 'user', text });
  state.ui.aiLoading = true;
  saveState();
  renderAiChatMessages();

  const key = getLocalAiKey().trim();
  const baseUrl = (state.settings.aiBaseUrl || APP_CONFIG.defaultAiBaseUrl).replace(/\/+$/, '');
  const model = state.settings.aiModel || APP_CONFIG.defaultAiModel;

  if (!key) {
    setTimeout(() => {
      state.ui.aiChat.push({ role: 'assistant', text: buildLocalFallbackReply(text) });
      state.ui.aiLoading = false;
      saveState();
      renderAiChatMessages();
    }, 350);
    return;
  }

  try {
    // Kirim riwayat percakapan terakhir (maks 10 pesan) agar AI ingat konteks chat sebelumnya
    const historyMessages = state.ui.aiChat
      .slice(-10)
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({ role: m.role, content: m.text }));
    // Pastikan pesan pertama ber-role 'user' sesuai spesifikasi Anthropic API
    while (historyMessages.length && historyMessages[0].role !== 'user') {
      historyMessages.shift();
    }

    const res = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        Authorization: `Bearer ${key}`,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model,
        max_tokens: 6000,
        system: buildAcademicContextPrompt(),
        messages: historyMessages.length ? historyMessages : [{ role: 'user', content: text }]
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const textBlock = Array.isArray(data?.content) ? data.content.find((b) => b?.type === 'text' && b?.text) : null;
    const reply =
      textBlock?.text ||
      data?.content?.[0]?.text ||
      data?.choices?.[0]?.message?.content ||
      'Model AI kehabisan batas token saat berpikir. Coba kirim ulang pertanyaan yang lebih singkat atau ganti ke model deepseek-hemat:fast.';
    state.ui.aiChat.push({ role: 'assistant', text: reply });
  } catch (err) {
    state.ui.aiChat.push({
      role: 'assistant',
      text: `Endpoint AI (${baseUrl}) tidak bisa diakses langsung dari browser (${err.message} — biasanya kebijakan CORS atau key tidak valid).\n\n${buildLocalFallbackReply(text)}`
    });
  } finally {
    state.ui.aiLoading = false;
    saveState();
    renderAiChatMessages();
  }
}

export function initAdvisorListeners() {
  document.getElementById('toggleAiConfigBtn').addEventListener('click', () => {
    document.getElementById('aiConfigPanel').classList.toggle('hidden');
  });
  document.getElementById('saveAiConfigBtn').addEventListener('click', () => {
    state.settings.aiBaseUrl = document.getElementById('aiBaseUrlInput').value.trim() || APP_CONFIG.defaultAiBaseUrl;
    state.settings.aiModel = document.getElementById('aiModelSelect').value.trim() || APP_CONFIG.defaultAiModel;
    state.settings.aiModelCustom = true;
    setLocalAiKey(document.getElementById('aiApiKeyInput').value.trim());
    saveState();
    renderAdvisor();
    showToast('Konfigurasi AI disimpan lokal di browser!', 'success');
  });
  document.querySelectorAll('.major-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ui.majorFilter = btn.dataset.majorFilter;
      renderAdvisor();
    });
  });
  document.getElementById('majorRecommendationsGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ask-major]');
    if (!btn) return;
    const majorName = btn.dataset.askMajor;
    sendAiMessage(
      `Analisis peluang dan strategi saya untuk masuk jurusan ${majorName} berdasarkan nilai rapor S1–S5 dan TKA saya.`
    );
  });
  document.querySelectorAll('.ai-quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => sendAiMessage(btn.dataset.quickPrompt));
  });
  document.getElementById('aiChatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('aiChatInput');
    const txt = inp.value;
    inp.value = '';
    sendAiMessage(txt);
  });
  document.getElementById('clearAiChatBtn').addEventListener('click', () => {
    state.ui.aiChat = [
      { role: 'assistant', text: 'Riwayat chat dibersihkan. Silakan tanya strategi jurusan, SNBP, rapor, atau TKA!' }
    ];
    saveState();
    renderAiChatMessages();
  });
}
