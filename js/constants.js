export const DEFAULT_SUBJECTS = [
  // Mapel Umum S1–S5
  { id: 'pai', name: 'Pendidikan Agama Islam', category: 'umum', activeSems: [1, 2, 3, 4, 5], supporting: false },
  { id: 'pkn', name: 'PKN', category: 'umum', activeSems: [1, 2, 3, 4, 5], supporting: false },
  { id: 'bindo', name: 'Bahasa Indonesia', category: 'umum', activeSems: [1, 2, 3, 4, 5], supporting: false },
  { id: 'bing', name: 'Bahasa Inggris', category: 'umum', activeSems: [1, 2, 3, 4, 5], supporting: true },
  { id: 'mtk', name: 'Matematika', category: 'umum', activeSems: [1, 2, 3, 4, 5], supporting: true },
  { id: 'pjok', name: 'PJOK', category: 'umum', activeSems: [1, 2, 3, 4, 5], supporting: false },
  { id: 'seni_tari', name: 'Seni Tari', category: 'umum', activeSems: [1, 2, 3, 4, 5], supporting: false },
  { id: 'bjawa', name: 'Bahasa Jawa', category: 'umum', activeSems: [1, 2, 3, 4, 5], supporting: false },
  // Mapel Khusus Fase E (Semester 1–2)
  { id: 'ipa', name: 'IPA', category: 'umum', activeSems: [1, 2], supporting: false },
  { id: 'ips', name: 'IPS', category: 'umum', activeSems: [1, 2], supporting: false },
  // Mapel Umum Fase F (Semester 3–5)
  { id: 'sejarah', name: 'Sejarah', category: 'umum', activeSems: [3, 4, 5], supporting: false },
  { id: 'pkwu', name: 'Prakarya dan Kewirausahaan', category: 'umum', activeSems: [3, 4, 5], supporting: false },
  // Mapel Peminatan / Pilihan (Semester 3–5; Informatika juga aktif di S1–S2 sebagai mapel umum)
  { id: 'info', name: 'Informatika', category: 'peminatan', activeSems: [1, 2, 3, 4, 5], peminatanFromSem3: true, supporting: true },
  { id: 'mtk_tl', name: 'Matematika Tingkat Lanjut', category: 'peminatan', activeSems: [3, 4, 5], supporting: true },
  { id: 'bing_tl', name: 'Bahasa Inggris Tingkat Lanjut', category: 'peminatan', activeSems: [3, 4, 5], supporting: true },
  { id: 'fisika', name: 'Fisika', category: 'peminatan', activeSems: [3, 4, 5], supporting: false }
];

export const SAMPLE_GRADES = {
  pai:       { 1: 88, 2: 90, 3: 92 },
  pkn:       { 1: 85, 2: 86, 3: 87, 4: 90 },
  bindo:     { 1: 83, 2: 83, 3: 85, 4: 87 },
  bing:      { 1: 86, 2: 86, 3: 86, 4: 87 },
  mtk:       { 1: 84, 2: 85, 3: 85, 4: 90 },
  pjok:      { 1: 85, 2: 86, 3: 87, 4: 88 },
  seni_tari: { 1: 84, 2: 86, 3: 89, 4: 90 },
  bjawa:     { 1: 89, 2: 89, 3: 89, 4: 89 },
  ipa:       { 1: 87, 2: 87 },
  ips:       { 1: 88, 2: 89 },
  sejarah:   { 3: 90, 4: 93 },
  pkwu:      { 3: 84, 4: 87 },
  info:      { 1: 86, 2: 87, 3: 88, 4: 90 },
  mtk_tl:    { 3: 83, 4: 84 },
  bing_tl:   { 3: 87, 4: 87 },
  fisika:    { 3: 87, 4: 88 }
};

export const DEFAULT_GOALS = [
  {
    id: 'goal-1',
    title: 'Optimasi Nilai Rapor & Persiapan Seleksi Kuliah',
    category: 'Kuliah',
    timeline: 'Q1–Q2 2027',
    milestones: [
      { id: 'm1', text: 'Input & verifikasi seluruh nilai rapor Semester 1–5', done: false },
      { id: 'm2', text: 'Analisis mapel peminatan & pendukung jurusan tujuan', done: false },
      { id: 'm3', text: 'Susun daftar kampus pilihan utama & cadangan', done: true },
      { id: 'm4', text: 'Latihan rutin tryout & evaluasi mingguan', done: false }
    ]
  },
  {
    id: 'goal-2',
    title: 'Portofolio Web & Sistem Informasi Pribadi',
    category: 'Karir',
    timeline: '2027',
    milestones: [
      { id: 'm5', text: 'Bangun Fathur Life OS terhubung ke Supabase', done: true },
      { id: 'm6', text: 'Publikasikan minimal 3 proyek web/aplikasi di GitHub', done: false },
      { id: 'm7', text: 'Pelajari arsitektur database & analisis sistem', done: false }
    ]
  },
  {
    id: 'goal-3',
    title: 'Kebiasaan Produktif & Keseimbangan Diri',
    category: 'Pribadi',
    timeline: 'Berkelanjutan',
    milestones: [
      { id: 'm8', text: 'Review progres mingguan setiap akhir pekan', done: false },
      { id: 'm9', text: 'Jaga konsistensi belajar terfokus minimal 2 jam/hari', done: false }
    ]
  }
];

export const MAJOR_PROFILES = [
  {
    id: 'si',
    name: 'S1 Sistem Informasi',
    cluster: 'Teknologi',
    supportingIds: ['info', 'mtk', 'bing', 'pkwu'],
    supportingLabel: 'Informatika, Matematika, B. Inggris, PKWU',
    careers: 'System Analyst, Product Manager, IT Consultant, Database Admin',
    note: 'Menggabungkan teknologi informasi, analisis sistem, dan manajemen bisnis.'
  },
  {
    id: 'ti',
    name: 'S1 Teknik Informatika / Ilmu Komputer',
    cluster: 'Teknologi',
    supportingIds: ['mtk_tl', 'info', 'fisika', 'mtk'],
    supportingLabel: 'Matematika Tingkat Lanjut, Informatika, Fisika',
    careers: 'Software Engineer, Full-Stack Developer, AI Engineer, Cyber Security',
    note: 'Fokus kuat pada pemrograman, algoritma, struktur data, dan rekayasa perangkat lunak.'
  },
  {
    id: 'ds',
    name: 'S1 Sains Data / Statistika',
    cluster: 'Teknologi',
    supportingIds: ['mtk_tl', 'mtk', 'info'],
    supportingLabel: 'Matematika Tingkat Lanjut, Matematika, Informatika',
    careers: 'Data Scientist, Data Analyst, Machine Learning Engineer',
    note: 'Berbasis pemodelan matematika, statistik, dan pengolahan big data.'
  },
  {
    id: 'kwu',
    name: 'S1 Kewirausahaan / Bisnis Digital',
    cluster: 'Bisnis',
    supportingIds: ['pkwu', 'mtk', 'bing', 'info'],
    supportingLabel: 'PKWU, Matematika, B. Inggris, Informatika',
    careers: 'Founder Startup, Digital Marketing Strategist, Business Developer',
    note: 'Cocok untuk membangun bisnis berbasis teknologi dan strategi pemasaran digital.'
  },
  {
    id: 'te',
    name: 'S1 Teknik Elektro / Teknik Komputer',
    cluster: 'Teknik',
    supportingIds: ['fisika', 'mtk_tl', 'info'],
    supportingLabel: 'Fisika, Matematika Tingkat Lanjut, Informatika',
    careers: 'IoT Engineer, Embedded Systems Engineer, Robotics Specialist',
    note: 'Memadukan elektronika, mikrokontroler/IoT, dan sistem komputasi.'
  },
  {
    id: 'man',
    name: 'S1 Manajemen / Akuntansi',
    cluster: 'Bisnis',
    supportingIds: ['mtk', 'bing', 'sejarah', 'ips'],
    supportingLabel: 'Matematika, B. Inggris, IPS / Sejarah',
    careers: 'Financial Analyst, Operations Manager, Corporate Strategist',
    note: 'Fokus pada pengelolaan organisasi, keuangan, dan pengambilan keputusan bisnis.'
  },
  {
    id: 'hi',
    name: 'S1 Hubungan Internasional / Sastra Inggris',
    cluster: 'Sosial',
    supportingIds: ['bing_tl', 'bing', 'sejarah', 'pkn'],
    supportingLabel: 'B. Inggris Tingkat Lanjut, B. Inggris, Sejarah, PKN',
    careers: 'Diplomat, Global Communications, Content & Localization Lead',
    note: 'Memanfaatkan kekuatan bahasa Inggris, sejarah, dan wawasan global.'
  }
];

export const VIEW_TITLES = {
  dashboard: 'Command Center',
  rapor: 'Rapor Akademik S1–S5',
  analisis: 'Engine Analisis & Simulasi',
  advisor: 'AI Advisor & Rekomendasi Jurusan',
  roadmap: 'Target & Roadmap',
  supabase: 'Cloud Core (Supabase)'
};

export const TKA_NAT_AVG_2026 = {
  tka_bindo: 500.28,
  tka_mtk: 491.47,
  tka_bing: 547.71
};

export const DEFAULT_TKA = [
  { id: 'tka_bindo', name: 'Bahasa Indonesia', type: 'wajib', linkedSubjectId: 'bindo', score: '', manualCat: 'auto' },
  { id: 'tka_mtk', name: 'Matematika', type: 'wajib', linkedSubjectId: 'mtk', score: '', manualCat: 'auto' },
  { id: 'tka_bing', name: 'Bahasa Inggris', type: 'wajib', linkedSubjectId: 'bing', score: '', manualCat: 'auto' },
  { id: 'tka_pil1', name: 'Matematika Tingkat Lanjut', type: 'pilihan', linkedSubjectId: 'mtk_tl', score: '', manualCat: 'auto' },
  { id: 'tka_pil2', name: 'Bahasa Inggris Tingkat Lanjut', type: 'pilihan', linkedSubjectId: 'bing_tl', score: '', manualCat: 'auto' }
];

export const TKA_PILIHAN_OPTIONS = [
  { name: 'Matematika Tingkat Lanjut', linkedSubjectId: 'mtk_tl' },
  { name: 'Bahasa Inggris Tingkat Lanjut', linkedSubjectId: 'bing_tl' },
  { name: 'Fisika', linkedSubjectId: 'fisika' },
  { name: 'Informatika', linkedSubjectId: 'info' },
  { name: 'Kimia', linkedSubjectId: '' },
  { name: 'Biologi', linkedSubjectId: '' },
  { name: 'Ekonomi', linkedSubjectId: '' },
  { name: 'Sosiologi', linkedSubjectId: '' },
  { name: 'Geografi', linkedSubjectId: '' },
  { name: 'Sejarah', linkedSubjectId: 'sejarah' },
  { name: 'PPKn / Pendidikan Pancasila', linkedSubjectId: 'pkn' },
  { name: 'Prakarya dan Kewirausahaan', linkedSubjectId: 'pkwu' }
];
