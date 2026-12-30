# Fathur Life OS v2.0 — Personal Operating System

Aplikasi web **Personal Operating System** modular berbasis **Vanilla HTML, CSS, & ES Modules (JavaScript)** tanpa build step, siap dijalankan di GitHub Pages, Vercel, maupun server lokal.

## Fitur Utama (6 Modul)

1. **Command Center (Dashboard)** — Life OS Score (Power Ring), KPI rapor & peminatan, ringkasan TKA, grafik tren Semester 1–5, dan distribusi per mapel.
2. **Rapor Akademik (Semester 1–5, TKA, & Matrix)** — Input nilai mapel umum (S1–S5), slot mapel peminatan (S3–S5), kalkulator **TKA skala IRT 200–800 (Kepmendikdasmen 56/2026)**, dan tabel rekap matrix lengkap.
3. **Engine Analisis & Simulasi (SNBP)** — Slider target rata-rata, simulasi boost Semester 5, bobot mapel pendukung (★), Radar Chart kekuatan akademik, dan evaluasi 3 mapel terendah.
4. **AI Advisor & Rekomendasi Jurusan** — Kalkulasi kecocokan jurusan otomatis berdasarkan mapel pendukung + konsol chat AI (kompatibel Anthropic/LingkarMaya API) dengan fallback analisis lokal.
5. **Target & Roadmap** — Manajemen target kuliah, karir, dan pribadi lengkap dengan checklist milestone interaktif.
6. **Cloud Core (Supabase & Backup JSON)** — Sinkronisasi cloud Push/Pull ke Supabase, ekspor/impor JSON lokal, dan generator SQL schema.

**Fitur OS Tambahan:**
- Spotlight Command Palette (`Ctrl + K`)
- Mode Fokus Pomodoro Timer (25m / 5m) dengan audio chime
- 4 Tema Glassmorphism Wallpaper (Nebula, Cyber Emerald, Deep Ocean, Solar Flare)

## Struktur Folder

```text
LIFEOS/
├── index.html
├── .env.example
├── .gitignore
├── vercel.json
├── README.md
├── supabase/
│   └── schema.sql
├── css/
│   └── styles.css
└── js/
    ├── config.js
    ├── constants.js
    ├── state.js
    ├── utils.js
    ├── ui.js
    ├── main.js
    └── views/
        ├── dashboard.js
        ├── rapor.js
        ├── analisis.js
        ├── advisor.js
        ├── roadmap.js
        └── supabase.js
```

## Menjalankan Secara Lokal

Karena aplikasi menggunakan native ES Modules (`<script type="module">`), jalankan melalui HTTP server lokal:

```bash
# Menggunakan Python
python -m http.server 8080

# Atau menggunakan npx serve
npx serve .
```

Lalu buka `http://localhost:8080` di browser.

## Keamanan & Konfigurasi Supabase / AI

- **Tidak ada kredensial yang di-hardcode** di dalam repository ini.
- Masukkan `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` langsung melalui menu **Cloud Core (Supabase)** di aplikasi (tersimpan di `localStorage` browser perangkat Anda).
- Jalankan script SQL di `supabase/schema.sql` pada **Supabase Dashboard → SQL Editor** sebelum melakukan Push/Pull.
- API key untuk **AI Advisor** juga hanya disimpan di `localStorage` lokal dan tidak ikut dikirim saat sinkronisasi cloud atau ekspor JSON.

## Deploy

- **GitHub Pages:** Settings → Pages → Deploy from branch `main` (folder `/ (root)`).
- **Vercel:** Import repository `fr6382211-svg/LIFEOS` dan deploy langsung (tanpa build command).
