// ============================================================
// Dashboard Kualitas Udara Kota-Kota Besar Indonesia
// Sumber Data: Open-Meteo Air Quality API (Copernicus CAMS)
// https://air-quality-api.open-meteo.com/v1/air-quality
// ============================================================

const CITIES = [
  { name: "Jakarta", region: "DKI Jakarta", lat: -6.2088, lon: 106.8456 },
  { name: "Bandung", region: "Jawa Barat", lat: -6.9175, lon: 107.6191 },
  { name: "Surabaya", region: "Jawa Timur", lat: -7.2575, lon: 112.7521 },
  { name: "Medan", region: "Sumatera Utara", lat: 3.5952, lon: 98.6722 },
  { name: "Semarang", region: "Jawa Tengah", lat: -6.9667, lon: 110.4167 },
  { name: "Yogyakarta", region: "DI Yogyakarta", lat: -7.7956, lon: 110.3695 },
  { name: "Makassar", region: "Sulawesi Selatan", lat: -5.1477, lon: 119.4327 },
  { name: "Denpasar", region: "Bali", lat: -8.6705, lon: 115.2126 },
  { name: "Palembang", region: "Sumatera Selatan", lat: -2.9761, lon: 104.7754 },
  { name: "Balikpapan", region: "Kalimantan Timur", lat: -1.2379, lon: 116.8529 }
];

// Global state
let cityDatasets = [];
let selectedCityName = "Jakarta";
let selectedMetric = "us_aqi";

// Chart instances
let barChartInstance = null;
let doughnutChartInstance = null;
let lineChartInstance = null;
let scatterChartInstance = null;

// DOM Elements
const citySelectEl = document.getElementById("citySelect");
const metricSelectEl = document.getElementById("metricSelect");
const refreshBtnEl = document.getElementById("refreshBtn");
const statusBannerEl = document.getElementById("statusBanner");
const lastUpdatedEl = document.getElementById("lastUpdated");

// Helper: Kategori US AQI
function getAqiCategory(aqi) {
  if (aqi <= 50) {
    return { label: "Baik", badgeClass: "badge-good", color: "#10b981" };
  }
  if (aqi <= 100) {
    return { label: "Sedang", badgeClass: "badge-moderate", color: "#f59e0b" };
  }
  if (aqi <= 150) {
    return { label: "Sensitif", badgeClass: "badge-sensitive", color: "#f97316" };
  }
  return { label: "Tidak Sehat", badgeClass: "badge-unhealthy", color: "#ef4444" };
}

// Helper: Ambil nilai non-null terakhir dari array hourly jika current null
function latestValidValue(arr, fallback = 0) {
  if (!Array.isArray(arr)) return fallback;
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i] !== null && arr[i] !== undefined && !Number.isNaN(arr[i])) {
      return Number(arr[i]);
    }
  }
  return fallback;
}

// Helper: Format angka
function fmt(num, decimals = 1) {
  if (num === null || num === undefined || Number.isNaN(num)) return "-";
  return Number(num).toFixed(decimals);
}

// Helper: Animasi Count-Up Number untuk KPI
function animateCountUp(element, targetValue, decimals = 0, duration = 900) {
  const startTime = performance.now();
  const startValue = 0;

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = startValue + (targetValue - startValue) * eased;
    element.textContent = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

// Helper: Hitung korelasi Pearson (r) untuk Scatter Plot
function calculatePearsonR(points) {
  const n = points.length;
  if (n < 2) return 0;

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  let sumY2 = 0;

  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumXY += p.x * p.y;
    sumX2 += p.x * p.x;
    sumY2 += p.y * p.y;
  }

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  if (denominator === 0) return 0;
  return numerator / denominator;
}

// Status Banner
function showBanner(message, type = "info") {
  statusBannerEl.textContent = message;
  statusBannerEl.className = `status-banner ${type}`;
}

function hideBanner() {
  statusBannerEl.className = "status-banner hidden";
}

// Populate Dropdown Kota
function populateCityDropdown() {
  citySelectEl.innerHTML = "";
  CITIES.forEach((city) => {
    const opt = document.createElement("option");
    opt.value = city.name;
    opt.textContent = `${city.name} (${city.region})`;
    if (city.name === selectedCityName) opt.selected = true;
    citySelectEl.appendChild(opt);
  });
}

// Fetch Data Real-Time dari Open-Meteo Air Quality API
async function fetchAirQualityData() {
  refreshBtnEl.classList.add("loading");
  refreshBtnEl.disabled = true;
  showBanner("Mengambil data kualitas udara real-time dari Open-Meteo API...", "info");

  const lats = CITIES.map((c) => c.lat).join(",");
  const lons = CITIES.map((c) => c.lon).join(",");

  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality` +
    `?latitude=${lats}&longitude=${lons}` +
    `&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide` +
    `&hourly=pm2_5,pm10,us_aqi` +
    `&past_days=4&forecast_days=1&timezone=Asia%2FJakarta`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Gagal menghubungi API Open-Meteo`);
    }

    const raw = await response.json();
    const list = Array.isArray(raw) ? raw : [raw];

    cityDatasets = CITIES.map((city, idx) => {
      const item = list[idx] || {};
      const cur = item.current || {};
      const hr = item.hourly || {};

      const usAqi = cur.us_aqi ?? latestValidValue(hr.us_aqi, 0);
      const pm25 = cur.pm2_5 ?? latestValidValue(hr.pm2_5, 0);
      const pm10 = cur.pm10 ?? latestValidValue(hr.pm10, 0);

      // Siapkan pasangan data hourly valid untuk Line Chart & Scatter Plot
      const times = hr.time || [];
      const pm25Arr = hr.pm2_5 || [];
      const pm10Arr = hr.pm10 || [];

      const hourlyPoints = [];
      for (let i = 0; i < times.length; i++) {
        if (pm25Arr[i] !== null && pm10Arr[i] !== null) {
          hourlyPoints.push({
            time: times[i],
            pm25: Number(pm25Arr[i]),
            pm10: Number(pm10Arr[i])
          });
        }
      }

      return {
        ...city,
        current: {
          time: cur.time || "",
          us_aqi: Number(usAqi),
          pm2_5: Number(pm25),
          pm10: Number(pm10),
          nitrogen_dioxide: cur.nitrogen_dioxide ?? 0,
          ozone: cur.ozone ?? 0,
          sulphur_dioxide: cur.sulphur_dioxide ?? 0,
          carbon_monoxide: cur.carbon_monoxide ?? 0
        },
        hourly: hourlyPoints
      };
    });

    const nowStr = new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short"
    });
    lastUpdatedEl.textContent = `Terakhir diperbarui: ${nowStr}`;

    hideBanner();
    renderAll();
  } catch (err) {
    console.error("Fetch error:", err);
    showBanner(
      `Gagal memuat data live (${err.message}). Pastikan perangkat terhubung internet lalu klik Refresh.`,
      "error"
    );
  } finally {
    refreshBtnEl.classList.remove("loading");
    refreshBtnEl.disabled = false;
  }
}

// Render KPI & Insight Otomatis
function renderKpisAndInsight() {
  if (!cityDatasets.length) return;

  const avgAqi =
    cityDatasets.reduce((sum, c) => sum + c.current.us_aqi, 0) / cityDatasets.length;
  const avgPm25 =
    cityDatasets.reduce((sum, c) => sum + c.current.pm2_5, 0) / cityDatasets.length;

  const sortedByAqi = [...cityDatasets].sort((a, b) => b.current.us_aqi - a.current.us_aqi);
  const worst = sortedByAqi[0];
  const best = sortedByAqi[sortedByAqi.length - 1];

  const avgCat = getAqiCategory(avgAqi);
  const worstCat = getAqiCategory(worst.current.us_aqi);
  const bestCat = getAqiCategory(best.current.us_aqi);

  // KPI 1: Rata-rata US AQI
  animateCountUp(document.getElementById("kpiAvgAqi"), avgAqi, 0);
  const avgBadge = document.getElementById("kpiAvgAqiBadge");
  avgBadge.textContent = avgCat.label;
  avgBadge.className = `badge ${avgCat.badgeClass}`;

  // KPI 2: Kota Paling Berpolusi
  animateCountUp(document.getElementById("kpiWorstAqi"), worst.current.us_aqi, 0);
  document.getElementById("kpiWorstCity").textContent = worst.name;
  const worstBadge = document.getElementById("kpiWorstBadge");
  worstBadge.textContent = worstCat.label;
  worstBadge.className = `badge ${worstCat.badgeClass}`;

  // KPI 3: Kota Terbersih
  animateCountUp(document.getElementById("kpiBestAqi"), best.current.us_aqi, 0);
  document.getElementById("kpiBestCity").textContent = best.name;
  const bestBadge = document.getElementById("kpiBestBadge");
  bestBadge.textContent = bestCat.label;
  bestBadge.className = `badge ${bestCat.badgeClass}`;

  // KPI 4: Rata-rata PM2.5
  animateCountUp(document.getElementById("kpiAvgPm25"), avgPm25, 1);

  // Insight Otomatis
  const aboveWhoCount = cityDatasets.filter((c) => c.current.pm2_5 > 15).length;
  document.getElementById("insightText").innerHTML =
    `Saat ini, rata-rata kualitas udara di 10 kota besar Indonesia berada pada kategori <strong>${avgCat.label}</strong> (US AQI <strong>${Math.round(avgAqi)}</strong>). ` +
    `Polusi tertinggi tercatat di <strong>${worst.name}</strong> (AQI ${Math.round(worst.current.us_aqi)} — ${worstCat.label}, PM2.5 ${fmt(worst.current.pm2_5)} µg/m³), ` +
    `sedangkan udara terbersih di <strong>${best.name}</strong> (AQI ${Math.round(best.current.us_aqi)} — ${bestCat.label}). ` +
    `Sebanyak <strong>${aboveWhoCount} dari 10 kota</strong> memiliki kadar PM2.5 di atas ambang batas harian WHO (15 µg/m³).`;
}

// Chart 1: Bar Chart Perbandingan 10 Kota
function renderBarChart() {
  const ctx = document.getElementById("barChart").getContext("2d");

  const metricMeta = {
    us_aqi: { label: "US AQI", unit: "US AQI", title: "Perbandingan US AQI di 10 Kota Besar" },
    pm2_5: { label: "PM2.5", unit: "µg/m³", title: "Perbandingan PM2.5 di 10 Kota Besar" },
    pm10: { label: "PM10", unit: "µg/m³", title: "Perbandingan PM10 di 10 Kota Besar" }
  };

  const meta = metricMeta[selectedMetric];
  document.getElementById("barChartTitle").textContent = meta.title;

  const sorted = [...cityDatasets].sort(
    (a, b) => b.current[selectedMetric] - a.current[selectedMetric]
  );

  const labels = sorted.map((c) => c.name);
  const values = sorted.map((c) => Number(c.current[selectedMetric].toFixed(1)));
  const colors = sorted.map((c) => getAqiCategory(c.current.us_aqi).color);
  const borders = sorted.map((c) =>
    c.name === selectedCityName ? "#0f172a" : "transparent"
  );

  if (barChartInstance) barChartInstance.destroy();

  barChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: meta.label,
          data: values,
          backgroundColor: colors,
          borderColor: borders,
          borderWidth: 2.5,
          borderRadius: 8,
          maxBarThickness: 44
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 800,
        easing: "easeOutQuart"
      },
      onClick: (_evt, elements) => {
        if (elements.length > 0) {
          const clickedIndex = elements[0].index;
          const clickedCity = labels[clickedIndex];
          selectCity(clickedCity);
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#0f172a",
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (context) => {
              const city = sorted[context.dataIndex];
              const cat = getAqiCategory(city.current.us_aqi).label;
              return [
                `${meta.label}: ${context.parsed.y} ${meta.unit}`,
                `Status US AQI: ${Math.round(city.current.us_aqi)} (${cat})`
              ];
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "#e2e8f0" },
          title: {
            display: true,
            text: meta.unit,
            font: { weight: "600" }
          }
        },
        x: {
          grid: { display: false },
          ticks: { font: { weight: "600" } }
        }
      }
    }
  });
}

// Chart 2: Doughnut Chart Distribusi Kategori AQI
function renderDoughnutChart() {
  const ctx = document.getElementById("doughnutChart").getContext("2d");

  const counts = {
    Baik: 0,
    Sedang: 0,
    Sensitif: 0,
    "Tidak Sehat": 0
  };

  cityDatasets.forEach((c) => {
    const label = getAqiCategory(c.current.us_aqi).label;
    counts[label] = (counts[label] || 0) + 1;
  });

  const labels = Object.keys(counts);
  const values = Object.values(counts);
  const colors = ["#10b981", "#f59e0b", "#f97316", "#ef4444"];

  if (doughnutChartInstance) doughnutChartInstance.destroy();

  doughnutChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          borderColor: "#ffffff",
          borderWidth: 3,
          hoverOffset: 8
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      animation: {
        animateRotate: true,
        duration: 900
      },
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            padding: 14,
            usePointStyle: true,
            pointStyle: "circle",
            font: { size: 12, weight: "600" }
          }
        },
        tooltip: {
          backgroundColor: "#0f172a",
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (ctxItem) => {
              const val = ctxItem.parsed;
              const pct = Math.round((val / cityDatasets.length) * 100);
              return ` ${ctxItem.label}: ${val} kota (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

// Render Detail Polutan Kota Terpilih
function renderCityDetailStrip(cityData) {
  const cat = getAqiCategory(cityData.current.us_aqi);
  document.getElementById("selectedCityName").textContent = `${cityData.name}, ${cityData.region}`;

  const badge = document.getElementById("selectedCityBadge");
  badge.textContent = `US AQI ${Math.round(cityData.current.us_aqi)} · ${cat.label}`;
  badge.className = `badge ${cat.badgeClass}`;

  document.getElementById("detailPm25").textContent = fmt(cityData.current.pm2_5, 1);
  document.getElementById("detailPm10").textContent = fmt(cityData.current.pm10, 1);
  document.getElementById("detailNo2").textContent = fmt(cityData.current.nitrogen_dioxide, 1);
  document.getElementById("detailO3").textContent = fmt(cityData.current.ozone, 1);
  document.getElementById("detailSo2").textContent = fmt(cityData.current.sulphur_dioxide, 1);
  document.getElementById("detailCo").textContent = fmt(cityData.current.carbon_monoxide, 0);
}

// Chart 3: Line Chart Tren PM2.5 & PM10 (5 Hari Terakhir)
function renderLineChart(cityData) {
  const ctx = document.getElementById("lineChart").getContext("2d");
  document.getElementById("lineChartCityLabel").textContent = cityData.name;

  // Ambil sampel per 3 jam agar grafik tetap rapi & mudah dibaca
  const sampled = cityData.hourly.filter((_, idx) => idx % 3 === 0);

  const labels = sampled.map((pt) => {
    const d = new Date(pt.time);
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }) +
      " " +
      d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  });

  const pm25Series = sampled.map((pt) => pt.pm25);
  const pm10Series = sampled.map((pt) => pt.pm10);

  if (lineChartInstance) lineChartInstance.destroy();

  lineChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "PM2.5 (µg/m³)",
          data: pm25Series,
          borderColor: "#0284c7",
          backgroundColor: "rgba(2, 132, 199, 0.14)",
          fill: true,
          tension: 0.35,
          pointRadius: 2.5,
          pointHoverRadius: 6,
          borderWidth: 2.5
        },
        {
          label: "PM10 (µg/m³)",
          data: pm10Series,
          borderColor: "#f97316",
          backgroundColor: "rgba(249, 115, 22, 0.08)",
          fill: false,
          tension: 0.35,
          pointRadius: 2.5,
          pointHoverRadius: 6,
          borderWidth: 2.5
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false
      },
      animation: {
        duration: 750
      },
      plugins: {
        legend: {
          position: "top",
          labels: {
            usePointStyle: true,
            font: { weight: "600" }
          }
        },
        tooltip: {
          backgroundColor: "#0f172a",
          padding: 12,
          cornerRadius: 8
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "#e2e8f0" },
          title: {
            display: true,
            text: "Konsentrasi (µg/m³)",
            font: { weight: "600" }
          }
        },
        x: {
          grid: { display: false },
          ticks: {
            maxTicksLimit: 8,
            maxRotation: 0
          }
        }
      }
    }
  });
}

// Chart 4: Scatter Plot Korelasi PM2.5 vs PM10
function renderScatterChart(cityData) {
  const ctx = document.getElementById("scatterChart").getContext("2d");
  document.getElementById("scatterChartCityLabel").textContent = cityData.name;

  const points = cityData.hourly.map((pt) => ({
    x: pt.pm25,
    y: pt.pm10,
    time: pt.time
  }));

  const rValue = calculatePearsonR(points);
  document.getElementById("scatterCorrValue").textContent = rValue.toFixed(2);

  if (scatterChartInstance) scatterChartInstance.destroy();

  scatterChartInstance = new Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [
        {
          label: `Observasi Per Jam (${cityData.name})`,
          data: points,
          backgroundColor: "rgba(14, 165, 233, 0.65)",
          borderColor: "#0369a1",
          borderWidth: 1,
          pointRadius: 4.5,
          pointHoverRadius: 7
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 750
      },
      plugins: {
        legend: {
          position: "top",
          labels: {
            usePointStyle: true,
            font: { weight: "600" }
          }
        },
        tooltip: {
          backgroundColor: "#0f172a",
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (ctxItem) => {
              const rawPt = ctxItem.raw;
              const d = new Date(rawPt.time);
              const tLabel = d.toLocaleString("id-ID", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit"
              });
              return [
                `Waktu: ${tLabel}`,
                `PM2.5: ${rawPt.x.toFixed(1)} µg/m³`,
                `PM10: ${rawPt.y.toFixed(1)} µg/m³`
              ];
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: "#e2e8f0" },
          title: {
            display: true,
            text: "PM2.5 (µg/m³)",
            font: { weight: "600" }
          }
        },
        y: {
          beginAtZero: true,
          grid: { color: "#e2e8f0" },
          title: {
            display: true,
            text: "PM10 (µg/m³)",
            font: { weight: "600" }
          }
        }
      }
    }
  });
}

// Render Tabel Ringkasan 10 Kota
function renderSummaryTable() {
  const tbody = document.getElementById("cityTableBody");
  const sorted = [...cityDatasets].sort((a, b) => b.current.us_aqi - a.current.us_aqi);

  tbody.innerHTML = sorted
    .map((city) => {
      const cat = getAqiCategory(city.current.us_aqi);
      const isActive = city.name === selectedCityName ? "active-row" : "";
      return `
        <tr class="${isActive}" data-city="${city.name}">
          <td><strong>${city.name}</strong></td>
          <td>${city.region}</td>
          <td><strong>${Math.round(city.current.us_aqi)}</strong></td>
          <td><span class="badge ${cat.badgeClass}">${cat.label}</span></td>
          <td>${fmt(city.current.pm2_5, 1)}</td>
          <td>${fmt(city.current.pm10, 1)}</td>
          <td>${fmt(city.current.nitrogen_dioxide, 1)}</td>
          <td>${fmt(city.current.ozone, 1)}</td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("tr[data-city]").forEach((row) => {
    row.addEventListener("click", () => {
      selectCity(row.dataset.city);
    });
  });
}

// Pilih Kota & Update Visualisasi Detail
function selectCity(cityName) {
  selectedCityName = cityName;
  citySelectEl.value = cityName;
  const cityData = cityDatasets.find((c) => c.name === cityName) || cityDatasets[0];
  if (!cityData) return;

  renderBarChart();
  renderCityDetailStrip(cityData);
  renderLineChart(cityData);
  renderScatterChart(cityData);
  renderSummaryTable();
}

// Render Keseluruhan Dashboard
function renderAll() {
  renderKpisAndInsight();
  renderDoughnutChart();
  selectCity(selectedCityName);
}

// Event Listeners
citySelectEl.addEventListener("change", (e) => {
  selectCity(e.target.value);
});

metricSelectEl.addEventListener("change", (e) => {
  selectedMetric = e.target.value;
  renderBarChart();
});

refreshBtnEl.addEventListener("click", () => {
  fetchAirQualityData();
});

// Inisialisasi
populateCityDropdown();
fetchAirQualityData();
