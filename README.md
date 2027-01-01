# Dashboard Kualitas Udara Kota-Kota Besar Indonesia

> Dashboard visualisasi data interaktif berbasis web untuk memantau kualitas udara (US AQI, PM2.5, PM10, dan gas polutan) secara real-time di 10 kota besar Indonesia menggunakan data dari Open-Meteo Air Quality API (Copernicus CAMS).

🌐 **Demo:** https://nama-kelompok.vercel.app *(perbarui dengan URL live setelah deploy ke Vercel)*  
📄 **Dokumentasi Dataset:** Lihat penjelasan lengkap dataset di [README_DATASET.md](./README_DATASET.md)

---

## Tentang Proyek
Proyek ini dibuat untuk memenuhi **Proyek Akhir mata kuliah CAK4XBB3 Visualisasi Data** (Fakultas Informatika, Telkom University). Dashboard dirancang agar masyarakat maupun pengguna awam dapat langsung memahami kondisi polusi udara di berbagai kota besar Indonesia melalui ringkasan KPI, insight otomatis, dan 4 jenis visualisasi interaktif.

## Isi Dashboard
- **Kartu KPI (4 Indikator Utama):** Rata-rata US AQI 10 kota, kota paling berpolusi, kota terbersih, dan rata-rata PM2.5 nasional (dibandingkan dengan ambang batas harian WHO 15 µg/m³).
- **Insight Otomatis:** Ringkasan naratif kondisi udara saat ini yang berubah secara dinamis mengikuti data live terbaru.
- **Chart 1 — Bar Chart:** Perbandingan skor US AQI, PM2.5, atau PM10 di 10 kota besar Indonesia dengan pewarnaan otomatis sesuai kategori status udara.
- **Chart 2 — Doughnut Chart:** Proporsi distribusi kategori kualitas udara (*Baik*, *Sedang*, *Sensitif*, *Tidak Sehat*) dari 10 kota.
- **Chart 3 — Line Chart:** Tren kadar PM2.5 dan PM10 selama 5 hari terakhir untuk kota yang dipilih.
- **Chart 4 — Scatter Plot:** Analisis korelasi antara PM2.5 dan PM10 per jam untuk kota terpilih, dilengkapi perhitungan koefisien korelasi Pearson (*r*).
- **Strip Detail Polutan & Tabel 10 Kota:** Menampilkan konsentrasi 6 polutan (PM2.5, PM10, NO₂, O₃, SO₂, CO) serta tabel ringkasan interaktif.

### Fitur Interaktif
1. **Tooltip Detail saat Hover:** Menampilkan nilai, satuan, waktu, dan kategori status AQI pada seluruh chart.
2. **Dropdown Filter Kota:** Mengubah data pada strip polutan, Line Chart, dan Scatter Plot secara otomatis.
3. **Dropdown Filter Metrik:** Mengganti metrik pada Bar Chart antara US AQI, PM2.5, dan PM10.
4. **Klik Langsung Bar / Baris Tabel:** Memilih kota secara cepat langsung dari grafik batang atau tabel ringkasan.
5. **Toggle Dataset (Legend):** Menyembunyikan atau menampilkan series PM2.5 / PM10 pada Line Chart.
6. **Tombol Refresh:** Mengambil ulang data live terbaru dari API.

### Animasi
1. **Chart.js Entrance Animation:** Transisi animasi halus saat grafik dimuat maupun saat filter diubah.
2. **Count-Up Number:** Angka pada kartu KPI bergerak naik dari `0` menuju nilai akhir saat data termuat.
3. **CSS Fade-In (`@keyframes fadeInUp`):** Kemunculan bertahap setiap bagian halaman dashboard.

---

## Sumber Data
- **Nama dataset:** Open-Meteo Air Quality API (Copernicus Atmosphere Monitoring Service / CAMS)
- **URL sumber:** https://air-quality-api.open-meteo.com/v1/air-quality
- **Dokumentasi resmi:** https://open-meteo.com/en/docs/air-quality-api
- **Rincian variabel & struktur data:** [README_DATASET.md](./README_DATASET.md)

---

## Struktur Folder Project
```text
dashboard-kualitas-udara/
├── index.html         ← Halaman utama dashboard
├── style.css          ← Desain tampilan responsif (HP & laptop) dan animasi CSS
├── app.js             ← Logika fetch API Open-Meteo, 4 chart Chart.js, interaktivitas & animasi
├── README.md          ← Dokumentasi penjelasan proyek (file ini)
└── README_DATASET.md  ← Dokumentasi detail dataset & variabel
```

## Cara Jalankan di Lokal
```bash
# Jalur A (Static HTML — tanpa instalasi):
# Buka file index.html langsung di browser (Chrome/Edge/Firefox)
# atau gunakan ekstensi Live Server di VS Code.
```

## Cara Deploy ke Vercel
1. Upload seluruh isi folder `dashboard-kualitas-udara/` ke repository GitHub publik.
2. Buka https://vercel.com dan login menggunakan akun GitHub.
3. Klik **Add New → Project**, pilih repository GitHub proyek ini, lalu klik **Deploy** (Framework Preset: *Other* / Static).
4. Setelah aktif, salin URL `https://*.vercel.app` dan perbarui link **Demo** di bagian atas file ini.

---

## Teknologi
- **Chart.js 4** (via CDN) — Visualisasi data interaktif
- **HTML5 + CSS3 + JavaScript (ES6+)** — Frontend statis responsif
- **Open-Meteo Air Quality API** — Sumber data live JSON
- **Vercel** — Hosting & deployment publik

## Anggota
- Imam Prasetyo Suherman (1203230043)
- Rio Firman Raharja (1203230001)
- Muhammad Afzal (1203230039)
