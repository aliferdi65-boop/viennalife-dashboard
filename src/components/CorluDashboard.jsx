import { Bar } from "react-chartjs-2";
import useCountUp from "../hooks/useCountUp";
import Header from "./Header";

const barLabelsPlugin = {
  id: "barLabels",
  afterDatasetsDraw(chart) {
    const { ctx, data, scales } = chart;
    ctx.save();
    ctx.font = "700 13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";

    chart.getDatasetMeta(0).data.forEach((bar, i) => {
      const value = data.datasets[0].data[i];
      if (value == null || value === 0) return;
      const label = Number(value).toFixed(1);
      ctx.fillStyle = "#f6d479";
      ctx.fillText(label, bar.x, bar.y - 6);
    });

    ctx.restore();
  }
};

function AnimatedNumber({ target, delay = 0 }) {
    const value = useCountUp(target || 0, 1400, delay);
    return Math.round(value).toLocaleString("tr-TR");
}

function AnimatedPercent({ target, delay = 0 }) {
    const value = useCountUp(target || 0, 1400, delay);
    return "%" + (value * 100).toFixed(1);
}

function AnimatedDecimal({ target, delay = 0 }) {
    const value = useCountUp(target || 0, 1400, delay);
    return value.toFixed(1);
}

function CorluKpiCards({ rows }) {
    const totalGorusme = rows.reduce((s, r) => s + r.gorusmeHedefi, 0);
    const avgGorusme = rows.length ? rows.reduce((s, r) => s + r.gorusmeOrani, 0) / rows.length : 0;
    const avgOf = region => {
        const list = rows.filter(r => String(r.bolge || "").toUpperCase().includes(region));
        return list.length ? list.reduce((s, r) => s + r.gorusmeOrani, 0) / list.length : 0;
    };

    const cards = [
        { title: "Görüşme Hedefi", target: totalGorusme, format: "number", delay: 0 },
        { title: "Bölgeler Ort. Görüşme Oranı", target: avgGorusme, format: "decimal", delay: 100 },
        { title: "Çorlu Bölge", target: avgOf("ÇORLU"), format: "decimal", delay: 200 },
        { title: "Lüleburgaz Bölge", target: avgOf("LÜLEBURGAZ"), format: "decimal", delay: 300 },
        { title: "Silivri İl Temsilciliği", target: avgOf("SİLİVRİ"), format: "decimal", delay: 400 }
    ];

    return (
        <div className="kpi-grid">
            {cards.map((item, index) => (
                <div className="kpi-card" key={index}>
                    <span>{item.title}</span>
                    <h2>
                        {item.format === "percent" ? (
                            <AnimatedPercent target={item.target} delay={item.delay} />
                        ) : item.format === "decimal" ? (
                            <AnimatedDecimal target={item.target} delay={item.delay} />
                        ) : (
                            <AnimatedNumber target={item.target} delay={item.delay} />
                        )}
                    </h2>
                </div>
            ))}
        </div>
    );
}

function CorluLeaderCard({ rows }) {
    if (!rows.length) return null;

    const leader = [...rows].sort((a, b) => b.adet3 - a.adet3)[0];
    const gorusmeVal = useCountUp(leader.gorusmeOrani, 1600, 200);
    const adet3Val = useCountUp(leader.adet3, 1600, 400);
    const hedefVal = useCountUp(leader.gorusmeHedefi, 1600, 600);

    return (
        <section className="leader-card">
            <h2 className="leader-title">Aktivite Birincisi</h2>
            <div className="leader-name">{leader.adSoyad}</div>
            <div className="leader-rank">{leader.syAdi || leader.bolge}</div>
            <div className="leader-production">
                {adet3Val.toFixed(1)}
            </div>
            <div className="leader-hgo-grid">
                <div>
                    <span>Görüşme Oranı</span>
                    <strong>%{(gorusmeVal * 100).toFixed(1)}</strong>
                </div>
                <div>
                    <span>3 Görüşme Adedi</span>
                    <strong>{adet3Val.toFixed(1)}</strong>
                </div>
            </div>
        </section>
    );
}

function CorluChart({ rows }) {
    const chartRows = [...rows]
        .sort((a, b) => b.adet3 - a.adet3)
        .slice(0, 8);

    const chartData = {
        labels: chartRows.map(r => r.adSoyad.split(" ").slice(0, 2).join(" ")),
        datasets: [
            {
                label: "3 Görüşme Adedi",
                data: chartRows.map(r => r.adet3),
                backgroundColor: "#d8b05d",
                borderRadius: 8,
                maxBarThickness: 42
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1200, easing: "easeOutQuart" },
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: context => Number(context.raw || 0).toFixed(1)
                }
            }
        },
        scales: {
            x: {
                ticks: { color: "#cdd9ee", maxRotation: 30, font: { size: 11 } },
                grid: { display: false }
            },
            y: {
                ticks: {
                    color: "#9fb4d6",
                    callback: value => Number(value).toFixed(1)
                },
                grid: { color: "rgba(255,255,255,.1)" }
            }
        }
    };

    return (
        <section className="chart-card">
            <h2>3 Görüşme Adedi Grafiği</h2>
            <div className="chart-wrap">
                <Bar data={chartData} options={chartOptions} plugins={[barLabelsPlugin]} />
            </div>
        </section>
    );
}

function CorluTopTable({ rows }) {
    const sorted = [...rows].sort((a, b) => b.adet3 - a.adet3).slice(0, 10);

    return (
        <section className="table-card">
            <h2>İlk 10 Görüşme Sıralaması</h2>
            <div className="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Danışman</th>
                            <th>3 Görüşme Adedi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((row, index) => (
                            <tr key={row.adSoyad} className={index < 3 ? "top3" : ""}>
                                <td>
                                    {index === 0 && "🥇"}
                                    {index === 1 && "🥈"}
                                    {index === 2 && "🥉"}
                                    {index > 2 && index + 1}
                                </td>
                                <td style={{textAlign:"left"}}>{row.adSoyad}</td>
                                <td><AnimatedDecimal target={row.adet3} delay={index * 60} /></td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td></td>
                            <td>Genel Toplam</td>
                            <td><AnimatedDecimal target={sorted.reduce((s, r) => s + r.adet3, 0) / sorted.length} delay={600} /></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </section>
    );
}

export default function CorluDashboard({ rows }) {
    if (!rows.length) {
        return <div className="loading">Aktivite Performansı Yükleniyor...</div>;
    }

    return (
        <div className="app">
            <Header title="AKTİVİTE PERFORMANSI" badge="2 / 3" />

            <CorluKpiCards rows={rows} />

            <main className="content">
                <section className="left" style={{gridTemplateColumns:"1fr"}}>
                    <CorluTopTable rows={rows} />
                </section>

                <aside className="right">
                    <CorluLeaderCard rows={rows} />
                    <CorluChart rows={rows} />
                </aside>
            </main>

            <footer className="footer">
                Aktivite Performansı • Son Güncelleme:{" "}
                {new Date().toLocaleDateString("tr-TR")}
            </footer>
        </div>
    );
}
