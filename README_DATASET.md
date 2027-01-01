# Dokumentasi Dataset — Kualitas Udara Kota-Kota Besar Indonesia

Dokumen ini menjelaskan sumber data, cakupan wilayah, daftar variabel, kategori penilaian kualitas udara, serta cara pemrosesan data yang digunakan pada **Dashboard Kualitas Udara Kota-Kota Besar Indonesia**.

---

## 1. Identitas & Sumber Dataset
| Keterangan | Detail |
| :--- | :--- |
| **Nama Sumber** | Open-Meteo Air Quality API |
| **Penyedia Data Induk** | Copernicus Atmosphere Monitoring Service (CAMS) — European Centre for Medium-Range Weather Forecasts (ECMWF) |
| **Endpoint API** | https://air-quality-api.open-meteo.com/v1/air-quality |
| **Dokumentasi Resmi** | https://open-meteo.com/en/docs/air-quality-api |
| **Format Data** | JSON (Real-time & Time-Series per jam) |
| **Autentikasi / Biaya** | Gratis, tanpa registrasi / tanpa API key (maks. 10.000 request/hari untuk non-komersial) |
| **Lisensi** | Creative Commons Attribution 4.0 (CC BY 4.0) |

### Link Data JSON Langsung (Live)
- **Semua 10 Kota (persis yang dipakai dashboard):**  
  https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-6.2088,-6.9175,-7.2575,3.5952,-6.9667,-7.7956,-5.1477,-8.6705,-2.9761,-1.2379&longitude=106.8456,107.6191,112.7521,98.6722,110.4167,110.3695,119.4327,115.2126,104.7754,116.8529&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&hourly=pm2_5,pm10,us_aqi&past_days=4&forecast_days=1&timezone=Asia%2FJakarta
- **Contoh 1 Kota (Jakarta):**  
  https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-6.2088&longitude=106.8456&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&hourly=pm2_5,pm10,us_aqi&past_days=4&forecast_days=1&timezone=Asia%2FJakarta

---

## 2. Cakupan Wilayah (10 Kota Besar Indonesia)
Dataset mengambil data berdasarkan koordinat geografis (WGS84) dari 10 kota besar yang tersebar di berbagai pulau utama Indonesia:

| No | Kota | Provinsi / Wilayah | Latitude | Longitude |
| :-: | :--- | :--- | :-: | :-: |
| 1 | Jakarta | DKI Jakarta | -6.2088 | 106.8456 |
| 2 | Bandung | Jawa Barat | -6.9175 | 107.6191 |
| 3 | Surabaya | Jawa Timur | -7.2575 | 112.7521 |
| 4 | Medan | Sumatera Utara | 3.5952 | 98.6722 |
| 5 | Semarang | Jawa Tengah | -6.9667 | 110.4167 |
| 6 | Yogyakarta | DI Yogyakarta | -7.7956 | 110.3695 |
| 7 | Makassar | Sulawesi Selatan | -5.1477 | 119.4327 |
| 8 | Denpasar | Bali | -8.6705 | 115.2126 |
| 9 | Palembang | Sumatera Selatan | -2.9761 | 104.7754 |
| 10 | Balikpapan | Kalimantan Timur | -1.2379 | 116.8529 |

**Volume Data per Permintaan:**
- **Data Saat Ini (`current`):** 10 baris data kota (masing-masing 7 variabel polutan & AQI).
- **Data Historis Per Jam (`hourly`):** 5 hari (`past_days=4` + `forecast_days=1`) = **120 baris per kota**, atau total **1.200 observasi per jam** untuk 10 kota.

---

## 3. Penjelasan Variabel Dataset
| Nama Parameter API | Nama di Dashboard | Satuan | Penjelasan Singkat |
| :--- | :--- | :--- | :--- |
| `us_aqi` | US AQI | Indeks (0–500) | Indeks standar kualitas udara Amerika Serikat. Semakin tinggi nilainya, semakin buruk kualitas udara. |
| `pm2_5` | PM2.5 | µg/m³ | Partikel debu halus berdiameter ≤ 2,5 mikrometer yang mudah masuk ke paru-paru dan aliran darah. Ambang batas harian WHO: **15 µg/m³**. |
| `pm10` | PM10 | µg/m³ | Partikel debu berdiameter ≤ 10 mikrometer (debu jalanan, konstruksi, asap). |
| `nitrogen_dioxide` | NO₂ | µg/m³ | Gas nitrogen dioksida, umumnya berasal dari emisi kendaraan bermotor dan pembangkit listrik. |
| `ozone` | Ozon (O₃) | µg/m³ | Ozon permukaan tanah yang terbentuk dari reaksi polutan dengan sinar matahari. |
| `sulphur_dioxide` | SO₂ | µg/m³ | Gas sulfur dioksida dari pembakaran bahan bakar fosil dan aktivitas industri. |
| `carbon_monoxide` | CO | µg/m³ | Gas karbon monoksida dari pembakaran tidak sempurna kendaraan dan industri. |
| `time` | Waktu | ISO 8601 (WIB) | Penanda waktu pengamatan dengan zona waktu `Asia/Jakarta`. |

---

## 4. Kategori Standar US AQI yang Digunakan
Dashboard mengelompokkan skor `us_aqi` ke dalam 4 kategori warna agar mudah dibaca secara visual:

| Rentang US AQI | Kategori | Warna di Dashboard | Keterangan |
| :---: | :--- | :--- | :--- |
| **0 – 50** | Baik | Hijau (`#10b981`) | Kualitas udara memuaskan, risiko polusi sangat rendah. |
| **51 – 100** | Sedang | Kuning (`#f59e0b`) | Masih dapat diterima, namun kelompok sangat sensitif perlu waspada. |
| **101 – 150** | Sensitif | Oranye (`#f97316`) | Tidak sehat bagi kelompok sensitif (anak-anak, lansia, penderita asma). |
| **> 150** | Tidak Sehat | Merah (`#ef4444`) | Berdampak pada kesehatan masyarakat umum; disarankan kurangi aktivitas luar ruang. |

---

## 5. Contoh Struktur Respons JSON
API mengembalikan array JSON (satu objek untuk setiap kota sesuai urutan koordinat):

```json
[
  {
    "latitude": -6.2,
    "longitude": 106.85,
    "timezone": "Asia/Jakarta",
    "current": {
      "time": "2027-01-01T15:00",
      "us_aqi": 72,
      "pm2_5": 21.8,
      "pm10": 28.4,
      "nitrogen_dioxide": 18.2,
      "ozone": 64.0,
      "sulphur_dioxide": 9.5,
      "carbon_monoxide": 420.0
    },
    "hourly": {
      "time": ["2026-12-28T00:00", "2026-12-28T01:00", "..."],
      "pm2_5": [19.4, 20.1, "..."],
      "pm10": [24.8, 25.9, "..."],
      "us_aqi": [66, 68, "..."]
    }
  }
]
```

---

## 6. Pemrosesan Data di Aplikasi (`app.js`)
1. **Single Multi-Location Fetch:** Seluruh data 10 kota diambil dalam **1 kali permintaan HTTP** agar pemuatan cepat dan hemat *rate limit*.
2. **Pembersihan Nilai Kosong (`null`):** Jika salah satu nilai `current` bernilai `null`, aplikasi otomatis mengambil nilai valid terakhir dari array `hourly`.
3. **Sampling Line Chart:** Data `hourly` 5 hari (120 titik) disampel setiap 3 jam (~40 titik) agar kurva tren PM2.5 dan PM10 tetap halus dan terbaca jelas.
4. **Korelasi Pearson (*r*):** Seluruh titik pasangan `(PM2.5, PM10)` per jam pada kota terpilih diplot ke Scatter Plot dan dihitung nilai korelasi linear Pearson (*r*) secara otomatis.
5. **Agregasi KPI & Insight:** Rata-rata US AQI, rata-rata PM2.5, kota tertinggi/terendah, serta jumlah kota di atas ambang batas WHO dihitung langsung di sisi klien setiap kali data dimuat.
