import "./App.css";

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip
} from "chart.js";
import { Bar } from "react-chartjs-2";

const barLabelsPlugin = {
  id: "barLabels",
  afterDatasetsDraw(chart) {
    const { ctx, data, chartArea } = chart;
    ctx.save();

    const barCount = data.datasets[0].data.length;
    const areaWidth = chartArea.right - chartArea.left;
    const barWidth = areaWidth / barCount;
    const fontSize = barWidth < 50 ? 9 : barWidth < 70 ? 10 : 12;

    ctx.font = `700 ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";

    chart.getDatasetMeta(0).data.forEach((bar, i) => {
      const value = data.datasets[0].data[i];
      if (value == null || value === 0) return;
      const label = "$" + Number(value).toLocaleString("tr-TR");
      ctx.fillStyle = "#f6d479";
      ctx.fillText(label, bar.x, bar.y - 4);
    });

    ctx.restore();
  }
};

const targetLinePlugin = {
  id: "targetLine",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const target = chart.options.plugins?.targetLine?.value;
    if (target == null || !scales.y) return;

    const y = scales.y.getPixelForValue(target);
    if (y < chartArea.top || y > chartArea.bottom) return;

    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(246, 212, 121, .85)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(chartArea.left, y);
    ctx.lineTo(chartArea.right, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = "700 10px Inter, sans-serif";
    ctx.fillStyle = "#f6d479";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("Hedef: $" + Number(target).toLocaleString("tr-TR"), chartArea.right, y - 3);
    ctx.restore();
  }
};

const forecastLinePlugin = {
  id: "forecastLine",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const forecast = chart.options.plugins?.forecastLine?.value;
    if (forecast == null || !scales.y) return;

    const y = scales.y.getPixelForValue(forecast);
    if (y < chartArea.top || y > chartArea.bottom) return;

    ctx.save();
    ctx.setLineDash([2, 4]);
    ctx.strokeStyle = "rgba(159, 196, 255, .9)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(chartArea.left, y);
    ctx.lineTo(chartArea.right, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = "700 10px Inter, sans-serif";
    ctx.fillStyle = "#9fc4ff";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("Ay Sonu Tahmin: $" + Number(forecast).toLocaleString("tr-TR"), chartArea.left, y + 3);
    ctx.restore();
  }
};

import { useState, useEffect, useRef } from "react";
import twemoji from "twemoji";
import Header from "./components/Header";
import KpiCards from "./components/KpiCards";
import LeaderCard from "./components/LeaderCard";
import TopTable from "./components/TopTable";
import SySiralamaTable from "./components/SySiralamaTable";
import CorluDashboard from "./components/CorluDashboard";
import TargetDashboard from "./components/TargetDashboard";
import useMrmExcel from "./hooks/useMrmExcel";
import useCorluExcel from "./hooks/useCorluExcel";
import useBolgeExcel from "./hooks/useBolgeExcel";
import useLiveProduction from "./hooks/useLiveProduction";
import useBolgeSayisiExcel from "./hooks/useBolgeSayisiExcel";
import { normalizeName } from "./services/excelService";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function ViennaDashboard({ rows, hedefTotal = 0, syList = [], sySayilari = {} }) {
  const totalRow = {
    production: rows.reduce((s, r) => s + r.production, 0),
    adet: rows.reduce((s, r) => s + (r.netCount || 0), 0),
    hedef: hedefTotal,
    danismanSayisi: rows.length
  };
  const consultants = rows;
  const leader = consultants.length
    ? [...consultants].sort((a, b) => b.production - a.production)[0]
    : null;
  const chartRows = [...consultants]
    .sort((a, b) => b.production - a.production)
    .slice(0, 8);

  const now = new Date();
  const dayOfMonth = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const projectedTotal = dayOfMonth > 0 ? (totalRow.production / dayOfMonth) * daysInMonth : totalRow.production;
  const projectedPerPerson = consultants.length ? projectedTotal / consultants.length : 0;

  const chartData = {
    labels: chartRows.map(row => row.name),
    datasets: [
      {
        label: "Uretim",
        data: chartRows.map(row => row.production),
        backgroundColor: "#d8b05d",
        borderRadius: 8,
        maxBarThickness: 36
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1200,
      easing: "easeOutQuart"
    },
    plugins: {
      legend: { display: false },
      targetLine: { value: consultants.length ? hedefTotal / consultants.length : 0 },
      forecastLine: { value: projectedPerPerson },
      tooltip: {
        callbacks: {
          label: context => `$ ${Number(context.raw || 0).toLocaleString("tr-TR")}`
        }
      }
    },
    scales: {
      x: {
        ticks: { color: "#cdd9ee", maxRotation: 45, minRotation: 30, font: { size: 10 }, autoSkip: true },
        grid: { display: false }
      },
      y: {
        ticks: {
          color: "#9fb4d6",
          callback: value => `${Number(value).toLocaleString("tr-TR")}`
        },
        grid: { color: "rgba(255,255,255,.1)" }
      }
    }
  };

  return (
    <div className="app">
      <Header title="URETIM PERFORMANSI" badge="1 / 3" />

      <CelebrityToast leader={leader} />

      <KpiCards rows={consultants} total={totalRow} />

      <main className="content">
        <section className="left">
          <TopTable rows={consultants} total={totalRow} />
          <SySiralamaTable rows={consultants} allSys={syList} sySayilari={sySayilari} />
        </section>

        <aside className="right">
          <LeaderCard rows={consultants} />

          <section className="chart-card">
            <h2>Uretim Grafigi</h2>
            <div className="chart-wrap">
              <Bar data={chartData} options={chartOptions} plugins={[barLabelsPlugin, targetLinePlugin, forecastLinePlugin]} />
            </div>
          </section>
        </aside>
      </main>

      <BottomTicker rows={consultants} />

      <footer className="footer">
        <LastUpdated />
        {"  •  "}
        ViennaLife Trakya Dashboard • Son Guncelleme:{" "}
        {new Date().toLocaleDateString("tr-TR")}
      </footer>
    </div>
  );
}

function PageIndicator({ current, total }) {
  return (
    <div style={{
      position: "fixed",
      bottom: 16,
      left: 24,
      display: "flex",
      gap: 10,
      zIndex: 100
    }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={i === current ? "page-dot active" : "page-dot"} style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: i === current ? "#f6d479" : "rgba(255,255,255,.2)",
          boxShadow: i === current ? "0 0 10px rgba(246,212,121,.5)" : "none",
          transition: "all 0.3s"
        }} />
      ))}
    </div>
  );
}

function CelebrityToast({ leader }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!leader) return;
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [leader]);

  if (!visible || !leader) return null;

  return (
    <div className="toast">
      <span className="toast-icon">🎉</span>
      <div>
        <strong>{leader.name}</strong>
        <span>şu an üretim lideri!</span>
      </div>
    </div>
  );
}

function BottomTicker({ rows }) {
  const top3 = [...rows]
    .sort((a, b) => b.production - a.production)
    .slice(0, 3);

  const text = top3
    .map((r, i) => `${["🥇", "🥈", "🥉"][i]} ${r.name} — $${Number(r.production || 0).toLocaleString("tr-TR")}`)
    .join("   •   ");

  if (!text) return null;

  return (
    <div className="ticker">
      <div className="ticker-label">LİDERLER</div>
      <div className="ticker-track">
        <span className="ticker-content">{text}</span>
      </div>
    </div>
  );
}

function LastUpdated() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const label = minutes === 0
    ? `${seconds} sn`
    : seconds === 0
      ? `${minutes} dk`
      : `${minutes} dk ${seconds} sn`;

  return <span className="last-updated">🕒 Son güncelleme: {label} önce</span>;
}

function App() {
  const [page, setPage] = useState(0);
  const mrmRows = useMrmExcel();
  const bolgeMap = useBolgeExcel();
  const liveRows = useLiveProduction();
  const bolgeSayisi = useBolgeSayisiExcel();
  const rows2 = useCorluExcel();
  const rootRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const fit = () => {
      const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
      el.style.width = "1280px";
      el.style.height = "720px";
      el.style.transformOrigin = "top left";
      el.style.transform = `scale(${scale})`;
      el.style.position = "absolute";
      el.style.top = `${(window.innerHeight - 720 * scale) / 2}px`;
      el.style.left = `${(window.innerWidth - 1280 * scale) / 2}px`;
    };

    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [liveRows.length, rows2.length]);

  useEffect(() => {
    if (rootRef.current) {
      twemoji.parse(rootRef.current, {
        folder: "svg",
        ext: ".svg",
        className: "twemoji"
      });
    }
  }, [page, liveRows.length, rows2.length]);

  if (!liveRows.length || !mrmRows.length || !rows2.length || !Object.keys(bolgeMap).length || !Object.keys(bolgeSayisi).length) {
    return <div className="loading">Yukleniyor...</div>;
  }

  const enrRows = mrmRows.map(r => {
    const info = bolgeMap[normalizeName(r.name)] || {};
    const live = liveRows.find(l => normalizeName(l.name) === normalizeName(r.name));
    return { ...r, sy: info.sy || "", bolge: info.bolge || r.bolge, production: live ? live.production : 0 };
  });

  const hedefTotal = mrmRows.reduce((s, r) => s + (r.target || 0), 0);

  const EXCLUDED_SY = ["İLKNUR ÖZDEMİR"];
  const syList = [...new Set(Object.values(bolgeMap).map(x => x.sy).filter(Boolean))]
    .filter(sy => !EXCLUDED_SY.some(e => normalizeName(e) === normalizeName(sy)));

  return (
    <div ref={rootRef}>
      {page === 0 ? <ViennaDashboard rows={liveRows} hedefTotal={hedefTotal} syList={syList} sySayilari={bolgeSayisi} />
        : page === 1 ? <CorluDashboard rows={rows2} />
        : <TargetDashboard rows={enrRows} />}
      <button className="page-switch-btn" onClick={() => setPage(p => (p + 1) % 3)}>
        {page === 0 ? "Aktivite Performansi ->"
          : page === 1 ? "Hedef Takibi ->"
          : "<- Uretim Performansi"}
      </button>
      <PageIndicator current={page} total={3} />
    </div>
  );
}

export default App;
